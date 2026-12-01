import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { makeServer } from '../server.js';
import { createAccount, openStore } from '../storage.js';

const email = 'patient@example.test';
const password = 'ClinicFlow-synthetic-password';
const secondPassword = 'ClinicFlow-next-password';
const date = '2030-05-02';
const currentDay = '2030-05-01';
const events = [];
const appointmentEmails = [];
let directory, path, db, server, base;

async function start() {
  db = openStore(path);
  server = makeServer({
    db,
    now: () => new Date('2030-05-01T14:15:00Z'),
    resetMail: async (to, token) => { events.push({ to, token }); },
    appointmentMail: async (to, detail) => { appointmentEmails.push({ to, ...detail }); }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
}

async function stop() {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  db.close();
}

before(async () => {
  directory = await mkdtemp(join(tmpdir(), 'clinicflow-test-'));
  path = join(directory, 'app.sqlite');
  await start();
  for (const [role, clinic, address] of [
    ['admin', 'Maple Clinic', 'admin@maple.test'], ['staff', 'Maple Clinic', 'staff@maple.test'],
    ['admin', 'Birch Clinic', 'admin@birch.test']
  ]) await createAccount(db, { email: address, name: role, role, clinic, password });
});

after(async () => {
  if (server?.listening) await stop();
  if (directory) await rm(directory, { recursive: true });
});

async function req(path, { method = 'GET', cookie, data, headers } = {}) {
  const res = await fetch(base + '/api/' + path, {
    method,
    headers: {
      ...(cookie ? { cookie } : {}), ...(data !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers
    },
    ...(data !== undefined ? { body: JSON.stringify(data) } : {})
  });
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
  return { status: res.status, body: await res.json(), cookie: res.headers.get('Set-Cookie') };
}

function login(email, role = 'patient', pass = password) {
  return req('login', { method: 'POST', data: { email, role, password: pass, remember: true } });
}

function signup(email, data = {}) {
  return req('signup', { method: 'POST', data: { name: 'Test patient', email, password, ...data } });
}

function session(response) {
  assert.equal(response.status, 200);
  assert.match(response.cookie, /HttpOnly; SameSite=Lax/);
  assert.equal('passwordHash' in response.body.user, false);
  return response.cookie.split(';')[0];
}

test('account authentication, profile changes, and sessions survive a backend restart', async () => {
  assert.equal((await req('appointments')).status, 401);
  assert.equal((await signup('unauthorized@example.test', { role: 'admin' })).status, 403);
  const registered = await signup('PATIENT@example.test');
  const cookie = session(registered);
  assert.doesNotMatch(registered.cookie, /Max-Age/);
  assert.equal(registered.body.user.role, 'patient');
  assert.equal((await signup(email)).status, 409);
  assert.equal((await login(email, 'staff')).status, 401);
  const remembered = await login(email);
  assert.match(remembered.cookie, /Max-Age=2592000/);
  const rememberedCookie = session(remembered);

  const changed = { name: 'Updated name', email: 'updated@example.test', newPassword: secondPassword };
  assert.equal((await req('profile', { method: 'PATCH', cookie, data: changed })).status, 403);
  assert.equal((await req('profile', { method: 'PATCH', cookie, data: { ...changed, currentPassword: password } })).body.user.email, changed.email);
  assert.equal((await req('session', { cookie: rememberedCookie })).body.user, null);
  const account = db.prepare('SELECT password_hash FROM accounts WHERE email = ?').get(changed.email);
  assert.match(account.password_hash, /^[0-9a-f]{32}:[0-9a-f]{128}$/);
  assert.equal(db.prepare('SELECT digest FROM sessions').all().some((row) => cookie.includes(row.digest)), false);
  await stop();
  await start();
  assert.equal((await req('session', { cookie })).body.user.name, 'Updated name');
  assert.equal((await login(changed.email)).status, 401);
  assert.equal((await login(changed.email, 'patient', secondPassword)).status, 200);
  assert.equal((await req('logout', { method: 'POST', cookie, data: {} })).status, 200);
  assert.equal((await req('session', { cookie })).body.user, null);
});

test('shared slots, patient privacy, clinic access, rescheduling and cancellation', async () => {
  const [first, second, staff, otherClinic] = [
    await signup('first@example.test'), await signup('second@example.test'),
    await login('staff@maple.test', 'staff'), await login('admin@birch.test', 'admin')
  ].map(session);
  const clinics = (await req('clinics')).body.clinics;
  const clinicId = clinics.find(({ name }) => name === 'Maple Clinic').id;
  const birch = clinics.find(({ name }) => name === 'Birch Clinic').id;
  const body = { clinicId, date, time: '09:00', reason: 'Synthetic reason' };
  const book = (cookie, data) => req('appointments', { method: 'POST', cookie, data: { ...body, ...data } });
  const modify = (cookie, id, data) => req('appointments/' + id, { method: 'PATCH', cookie, data });
  const availability = (cookie, id = clinicId) => req('availability?date=' + date + '&clinic=' + id, { cookie });

  assert.equal((await book(first, { date: currentDay })).body.error, 'past_slot');
  assert.equal((await book(first, { date: '2030-02-30' })).body.error, 'invalid_slot');
  assert.equal((await book(first, { time: '09:30' })).body.error, 'invalid_slot');
  assert.equal((await book(first, { reason: '   ' })).body.error, 'invalid_appointment');
  assert.equal((await book(staff)).status, 403);
  assert.equal((await availability(otherClinic)).status, 403);

  const results = await Promise.all([book(first), book(second)]);
  assert.deepEqual(results.map((result) => result.status).sort(), [201, 409]);
  const winnerIndex = results.findIndex((result) => result.status === 201);
  const owner = [first, second][winnerIndex], stranger = [second, first][winnerIndex];
  const { id } = results[winnerIndex].body;
  assert.equal((await availability(stranger)).body.slots.find((slot) => slot.time === '09:00').available, false);
  assert.deepEqual((await req('appointments', { cookie: stranger })).body.appointments, []);
  assert.deepEqual((await req('appointments', { cookie: otherClinic })).body.appointments, []);
  assert.equal((await req('appointments', { cookie: staff })).body.appointments[0].reason, body.reason);
  assert.equal((await modify(stranger, id, { action: 'cancel' })).status, 404);
  assert.equal((await modify(otherClinic, id, { action: 'cancel' })).status, 404);
  assert.equal((await book(stranger, { clinicId: birch })).status, 201);
  assert.equal((await book(stranger, { time: '10:00' })).status, 201);
  assert.equal((await modify(owner, id, { action: 'reschedule', date, time: '10:00' })).body.error, 'slot_taken');
  assert.equal((await modify(staff, id, { action: 'reschedule', date, time: '11:00' })).status, 200);
  assert.equal((await availability(stranger)).body.slots.find((slot) => slot.time === '09:00').available, true);

  await stop();
  await start();
  assert.equal((await req('appointments', { cookie: owner })).body.appointments[0].time, '11:00');
  assert.equal((await modify(owner, id, { action: 'cancel' })).status, 200);
  assert.equal((await modify(owner, id, { action: 'reschedule', date, time: '12:00' })).body.error, 'appointment_closed');
  assert.equal((await book(stranger, { time: '11:00' })).status, 201);
  const list = (await req('notifications', { cookie: owner })).body.notifications;
  assert.deepEqual(list.map((entry) => entry.kind), ['canceled', 'rescheduled', 'booked']);
});

test('reset link is private, single use, and revokes the old sessions', async () => {
  const address = 'reset@example.test';
  const cookie = session(await signup(address));
  const request = (email) => req('reset/request', { method: 'POST', data: { email } });
  const result = await request(address);
  assert.equal(result.status, 202);
  assert.deepEqual(result.body, (await request('missing@example.test')).body);
  assert.equal(events.length, 1);
  assert.equal(events[0].to, address);
  assert.match(events[0].token, /^[A-Za-z0-9_-]{43}$/);
  const confirm = () => req('reset/confirm', { method: 'POST', data: { token: events[0].token, password: secondPassword } });
  const resets = await Promise.all([confirm(), confirm()]);
  assert.deepEqual(resets.map((item) => item.status).sort(), [200, 400]);
  assert.equal((await req('session', { cookie })).body.user, null);
  assert.equal((await login(address)).status, 401);
  assert.equal((await login(address, 'patient', secondPassword)).status, 200);
});

test('mutations require same-origin JSON requests', async () => {
  assert.equal((await req('logout', { method: 'POST', data: {}, headers: { Origin: 'https://other.example' } })).status, 403);
  assert.equal((await req('logout', { method: 'POST', data: {}, headers: { Origin: base } })).status, 200);
  assert.equal((await req('logout', { method: 'POST' })).status, 415);
});

test('PWA shell, manifest and all icon URLs are served without a session', async () => {
  const manifest = await (await fetch(base + '/manifest.webmanifest')).json();
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, '/');
  const shell = await fetch(base + '/');
  assert.equal(shell.status, 200);
  const html = await shell.text();
  for (const [url, type] of [
    ['/public/app.js', /javascript/], ['/public/pwa.js', /javascript/],
    ['/public/manifest.webmanifest', /manifest/], ['/public/icons/icon-192.png', /image\/png/]
  ]) {
    assert.ok(html.includes(url));
    const asset = await fetch(base + url);
    assert.equal(asset.status, 200);
    assert.match(asset.headers.get('Content-Type'), type);
  }
  for (const icon of manifest.icons) {
    const response = await fetch(base + icon.src);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Content-Type'), 'image/png');
  }
  for (const name of ['app.js', 'pwa.js', 'sw.js']) {
    assert.match((await fetch(base + '/' + name)).headers.get('Content-Type'), /javascript/);
  }
  assert.equal((await fetch(base + '/storage.js')).status, 404);
  assert.equal((await fetch(base + '/public/storage.js')).status, 404);
});

test('links, messages, reminders and attendance stay within the clinic', async () => {
  const patientAddress = 'linked@example.test';
  const linked = session(await signup(patientAddress));
  const unrelated = session(await signup('unlinked@example.test'));
  const staff = session(await login('staff@maple.test', 'staff'));
  const other = session(await login('admin@birch.test', 'admin'));
  const post = (path, cookie, data) => req(path, { method: 'POST', cookie, data });
  const invite = await post('links/invite', staff, { email: patientAddress });
  assert.match(invite.body.code, /^\d{6}$/);
  assert.equal((await post('links/accept', unrelated, invite.body)).status, 400);
  assert.equal((await post('links/accept', linked, invite.body)).status, 200);
  assert.equal((await post('links/accept', linked, invite.body)).status, 400);
  const { links } = (await req('links', { cookie: linked })).body;
  assert.equal(links[0].name, 'Maple Clinic');
  assert.deepEqual((await req('links', { cookie: other })).body.links, []);
  await post('messages', staff, { group: 'patient', message: 'Clinic-only update' });
  assert.ok((await req('notifications', { cookie: linked })).body.notifications.some(n => n.text === 'Clinic-only update'));
  assert.deepEqual((await req('notifications', { cookie: unrelated })).body.notifications, []);

  const booking = await post('appointments', linked, { clinicId: links[0].id, date, time: '15:00', reason: 'Example reason' });
  assert.equal(booking.status, 201);
  const edit = (cookie, data) => req('appointments/' + booking.body.id, { method: 'PATCH', cookie, data });
  assert.equal((await edit(other, { action: 'remind' })).status, 404);
  assert.equal((await edit(linked, { action: 'attendance', value: 'attended' })).status, 403);
  assert.equal((await edit(staff, { action: 'attendance', value: 'attended' })).status, 200);
  assert.equal((await edit(staff, { action: 'remind' })).status, 200);
  assert.equal((await edit(staff, { action: 'reschedule', date, time: '16:00' })).status, 200);
  assert.equal((await edit(linked, { action: 'cancel' })).status, 200);
  const delivered = appointmentEmails.filter(({ to }) => to === patientAddress);
  assert.deepEqual(delivered.map(({ kind, time }) => [kind, time]), [
    ['booked', '15:00'], ['reminder', '15:00'], ['rescheduled', '16:00'], ['canceled', '16:00']
  ]);
  assert.ok(delivered.every(mail => !Object.hasOwn(mail, 'reason')));
  assert.ok((await req('appointments', { cookie: staff })).body.appointments.some(a => a.id === booking.body.id && a.attendance === 'attended'));
  assert.ok((await req('notifications', { cookie: linked })).body.notifications.some(n => n.kind === 'reminder'));
  assert.equal((await post('links/unlink', linked, { id: links[0].id })).status, 200);
  assert.deepEqual((await req('links', { cookie: linked })).body.links, []);
});

test('administrator invitations gate staff signup and clinic editing', async () => {
  const address = 'incoming@maple.test';
  const admin = session(await login('admin@maple.test', 'admin'));
  const other = session(await login('admin@birch.test', 'admin'));
  const staff = session(await login('staff@maple.test', 'staff'));
  const invite = (cookie) => req('links/staff-invite', { method: 'POST', cookie, data: { email: address } });
  assert.equal((await invite(staff)).status, 403);
  const created = await invite(admin);
  assert.equal(created.status, 200);
  assert.equal((await invite(other)).status, 409);
  assert.equal((await signup('different@maple.test', { role: 'staff', code: created.body.code })).status, 403);
  const newStaff = await signup(address, { role: 'staff', code: created.body.code });
  assert.equal(newStaff.status, 200);
  assert.equal(newStaff.body.user.clinicId, (await req('session', { cookie: admin })).body.user.clinicId);
  assert.equal(db.prepare('SELECT 1 FROM staff_invites WHERE email = ?').get(address), undefined);
  const rename = (cookie, name) => req('clinic', { method: 'PATCH', cookie, data: { name } });
  assert.equal((await rename(staff, 'Unauthorized')).status, 403);
  assert.equal((await rename(admin, 'Birch Clinic')).status, 409);
  assert.equal((await rename(admin, 'Maple Family Clinic')).status, 200);
  assert.ok((await req('clinics')).body.clinics.some(({ name }) => name === 'Maple Family Clinic'));
  assert.ok((await req('links', { cookie: admin })).body.staff.some(({ email }) => email === address));
  assert.ok(!(await req('links', { cookie: other })).body.staff.some(({ email }) => email === address));
  const message = (cookie) => req('messages', { method: 'POST', cookie,
    data: { group: 'individual', staffEmail: address, message: 'Individual clinic update' } });
  assert.equal((await message(other)).body.count, 0);
  assert.equal((await message(admin)).body.count, 1);
  const staffNews = await req('notifications', { cookie: session(newStaff) });
  assert.equal(staffNews.body.notifications.filter(({ text }) => text === 'Individual clinic update').length, 1);

});

test('email recovery codes are limited, account bound, and single use', async () => {
  const email = 'recover-by-code@example.test';
  const oldCookie = session(await signup(email));
  const request = () => req('reset/request', { method: 'POST', data: { email, mode: 'code' } });
  const confirm = (code, address = email) => req('reset/confirm', { method: 'POST',
    data: { email: address, code, password: secondPassword } });
  assert.equal((await request()).status, 202);
  const initialCode = events.at(-1).token;
  assert.match(initialCode, /^\d{6}$/);
  assert.equal((await confirm(initialCode, 'different@example.test')).status, 400);
  const wrong = initialCode === '000000' ? '000001' : '000000';
  for (let i = 0; i < 5; i++) assert.equal((await confirm(wrong)).status, 400);
  await stop();
  await start();
  assert.equal((await confirm(initialCode)).status, 400);
  assert.equal((await request()).status, 202);
  const code = events.at(-1).token;
  const results = await Promise.all([confirm(code), confirm(code)]);
  assert.deepEqual(results.map(({ status }) => status).sort(), [200, 400]);
  assert.equal((await req('session', { cookie: oldCookie })).body.user, null);
  assert.equal((await login(email, 'patient', secondPassword)).status, 200);
});
