import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { randomInt, randomUUID } from 'node:crypto';
import nodemailer from 'nodemailer';
import {
  openStore, transaction, accountColumns, publicAccount, createAccount, emailOf, nameOf,
  validPassword, token, digest, checkPassword, hashPassword, slots, clinicClock, validDate, isFuture, Problem
} from './storage.js';

const sessionCookie = 'clinicflow_session';
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
const day = 86_400_000;
const assets = new Map(Object.entries({
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['public/app.js', 'text/javascript; charset=utf-8'],
  '/pwa.js': ['public/pwa.js', 'text/javascript; charset=utf-8'],
  '/sw.js': ['public/sw.js', 'text/javascript; charset=utf-8'],
  '/manifest.webmanifest': ['public/manifest.webmanifest', 'application/manifest+json'],
  '/icons/icon-192.png': ['public/icons/icon-192.png', 'image/png'],
  '/icons/icon-512.png': ['public/icons/icon-512.png', 'image/png'],
  '/icons/maskable.png': ['public/icons/maskable.png', 'image/png']
}));
const appointmentColumns = `p.id, p.clinic_id AS clinicId, c.name AS clinicName,
  p.date, p.time, p.reason, p.status, a.name AS patientName, (SELECT status FROM attendance WHERE appointment_id = p.id) AS attendance`;
const appointmentRows = `FROM appointments p JOIN accounts a ON a.id = p.patient_id JOIN clinics c ON c.id = p.clinic_id`;

function reply(res, status, body, headers = {}) {
  const json = JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(json);
}

async function jsonBody(req) {
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new Problem(415, 'json_required');
  }
  const chunks = [];
  let length = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    if ((length += chunk.length) > 8192) {
      req.resume();
      throw new Problem(413, 'request_too_large');
    }
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return value;
  } catch {
    throw new Problem(400, 'invalid_json');
  }
}

function getCookie(req) {
  return (req.headers.cookie || '').split(';').map((part) => part.trim()).find((part) => part.startsWith(sessionCookie + '='))?.slice(sessionCookie.length + 1) || '';
}

function createLimiter() {
  const buckets = new Map();
  return (key, max, ms) => {
    const now = Date.now();
    if (buckets.size >= 4000) {
      for (const [k, value] of buckets) if (value.until <= now) buckets.delete(k);
      if (buckets.size >= 4000 && !buckets.has(key)) throw new Problem(429, 'retry_later');
    }
    let bucket = buckets.get(key);
    if (!bucket || bucket.until <= now) {
      bucket = { count: 0, until: now + ms };
      buckets.set(key, bucket);
    }
    if (++bucket.count > max) throw new Problem(429, 'retry_later');
  };
}

export function makeServer({
  db = openStore(), timeZone = 'America/Toronto', now, publicOrigin,
  resetMail, appointmentMail, logger = console
} = {}) {
  const clock = clinicClock(timeZone, now);
  const limit = createLimiter();
  const secure = publicOrigin?.startsWith('https://') ? '; Secure' : '';
  const cookie = (value, age) => sessionCookie + '=' + value + '; Path=/; HttpOnly; SameSite=Lax' + secure
    + (age === undefined ? '' : '; Max-Age=' + age);
  const accountByEmail = db.prepare('SELECT ' + accountColumns + ' FROM accounts a WHERE a.email = ?');
  const accountBySession = db.prepare(`SELECT ${accountColumns}, s.expires_at AS sessionExpires
    FROM accounts a JOIN sessions s ON s.account_id = a.id WHERE s.digest = ? AND s.expires_at > ?`);
  const deleteSession = db.prepare('DELETE FROM sessions WHERE digest = ?');
  const insertSession = db.prepare('INSERT INTO sessions(digest, account_id, expires_at) VALUES (?, ?, ?)');
  const appointmentById = db.prepare('SELECT ' + appointmentColumns + ', p.patient_id AS patientId ' + appointmentRows + ' WHERE p.id = ?');
  const insertEvent = db.prepare('INSERT INTO appointment_events(appointment_id, kind, date, time, created_at) VALUES (?, ?, ?, ?, ?)');
  const findSlot = db.prepare("SELECT id FROM appointments WHERE clinic_id = ? AND date = ? AND time = ? AND status = 'booked'");
  const cleanup = db.prepare('DELETE FROM sessions WHERE expires_at <= ?');

  function sendAppointmentEmail(patientId, kind, date, time) {
    if (!appointmentMail) return;
    const { email } = db.prepare('SELECT email FROM accounts WHERE id = ?').get(patientId);
    Promise.resolve().then(() => appointmentMail(email, { kind, date, time, timeZone }))
      .catch(() => logger.error('Appointment email delivery failed.'));
  }

  function createSession(req, res, account, remember) {
    const value = token();
    const previous = getCookie(req);
    const expires = remember === true ? 30 * day : day / 2;
    transaction(db, () => {
      cleanup.run(Date.now());
      if (tokenPattern.test(previous)) deleteSession.run(digest(previous));
      insertSession.run(digest(value), account.id, Date.now() + expires);
    });
    reply(res, 200, { user: publicAccount(account) }, { 'Set-Cookie': cookie(value, remember === true ? expires / 1000 : undefined) });
  }

  function canRead(appointment, user) {
    return user.role === 'patient' ? appointment.patientId === user.id : appointment.clinicId === user.clinicId;
  }

  function checkSlot(date, time, clinicId, current = null) {
    if (!validDate(date) || !slots.includes(time)) throw new Problem(400, 'invalid_slot');
    if (!isFuture(date, time, clock())) throw new Problem(409, 'past_slot');
    const used = findSlot.get(clinicId, date, time);
    if (used && used.id !== current) throw new Problem(409, 'slot_taken');
  }

  async function api(req, res, url) {
    const { pathname, searchParams } = url;
    const method = req.method;
    const mutating = method === 'POST' || method === 'PATCH';
    if (method !== 'GET' && !mutating) throw new Problem(405, 'method_not_allowed');
    if (mutating && (req.headers['sec-fetch-site'] === 'cross-site'
      || (req.headers.origin && (publicOrigin
        ? req.headers.origin !== publicOrigin
        : req.headers['sec-fetch-site'] !== 'same-origin' && req.headers.origin !== 'http://' + req.headers.host)))) {
      throw new Problem(403, 'origin_denied');
    }
    const sessionValue = getCookie(req);
    const sessionDigest = tokenPattern.test(sessionValue) ? digest(sessionValue) : '';
    const user = sessionDigest && accountBySession.get(sessionDigest, Date.now());
    const route = method + ' ' + pathname;
    const source = req.socket.remoteAddress;
    if (route === 'GET /api/health') {
      db.prepare('SELECT 1').get();
      return reply(res, 200, { ok: true });
    }
    if (route === 'GET /api/config') return reply(res, 200, { timeZone, today: clock().date, passwordReset: Boolean(resetMail) });
    if (route === 'GET /api/clinics') {
      return reply(res, 200, { clinics: db.prepare('SELECT c.id, c.name, d.area, d.latitude, d.longitude FROM clinics c LEFT JOIN clinic_directory d ON d.clinic_id = c.id ORDER BY c.name COLLATE NOCASE').all() });
    }
    if (route === 'GET /api/session') return reply(res, 200, { user: user ? publicAccount(user) : null });

    if (route === 'POST /api/signup') {
      limit('signup:' + source, 60, 15 * 60_000);
      const body = await jsonBody(req);
      const role = body.role ?? 'patient';
      if (!['patient', 'staff'].includes(role)) throw new Problem(403, 'patient_signup_only');
      if (role === 'staff' && (typeof body.code !== 'string' || !/^\d{6}$/.test(body.code))) throw new Problem(403, 'invalid_invitation');
      if (role === 'staff') limit('staff:signup:' + emailOf(body.email), 8, 15 * 60_000);
      const account = await createAccount(db, { email: body.email, name: body.name, password: body.password,
        role, staffCode: role === 'staff' ? body.code : undefined });
      return createSession(req, res, account, false);
    }
    if (route === 'POST /api/login') {
      limit('login:' + source, 100, 15 * 60_000);
      const body = await jsonBody(req);
      const email = emailOf(body.email);
      if (email) limit('login:account:' + email, 10, 15 * 60_000);
      const account = accountByEmail.get(email);
      const valid = await checkPassword(body.password, account?.passwordHash);
      // A password reset may have completed while scrypt was running.
      if (!valid || account.role !== body.role || accountByEmail.get(email)?.passwordHash !== account.passwordHash) {
        throw new Problem(401, 'invalid_credentials');
      }
      return createSession(req, res, account, body.remember);
    }
    if (route === 'POST /api/logout') {
      await jsonBody(req);
      if (sessionDigest) deleteSession.run(sessionDigest);
      return reply(res, 200, { ok: true }, { 'Set-Cookie': cookie('', 0) });
    }
    if (route === 'POST /api/reset/request') {
      if (!resetMail) throw new Problem(503, 'reset_unavailable');
      limit('reset:' + source, 40, 15 * 60_000);
      const body = await jsonBody(req);
      const email = emailOf(body.email);
      if (!email) throw new Problem(400, 'invalid_account');
      limit('reset:account:' + email, 3, 15 * 60_000);
      const account = accountByEmail.get(email);
      if (account) {
        const byCode = body.mode === 'code';
        const value = byCode ? String(randomInt(1_000_000)).padStart(6, '0') : token();
        transaction(db, () => {
          db.prepare('DELETE FROM reset_codes WHERE account_id = ?').run(account.id);
          db.prepare('DELETE FROM reset_tokens WHERE account_id = ?').run(account.id);
          if (byCode) db.prepare('INSERT INTO reset_codes(account_id, digest, expires_at) VALUES (?, ?, ?)')
            .run(account.id, digest(email + ':' + value), Date.now() + 20 * 60_000);
          else db.prepare(`INSERT INTO reset_tokens(account_id, digest, expires_at) VALUES (?, ?, ?)
          ON CONFLICT(account_id) DO UPDATE SET digest = excluded.digest, expires_at = excluded.expires_at`)
          .run(account.id, digest(value), Date.now() + 20 * 60_000);
        });
        Promise.resolve().then(() => resetMail(email, value, byCode)).catch(() => logger.error('Password reset email delivery failed.'));
      }
      return reply(res, 202, { ok: true });
    }
    if (route === 'POST /api/reset/confirm') {
      limit('reset:confirm:' + source, 40, 15 * 60_000);
      const body = await jsonBody(req);
      if (body.code !== undefined) {
        const email = emailOf(body.email);
        if (!email || typeof body.code !== 'string' || !/^\d{6}$/.test(body.code) || !validPassword(body.password)) {
          throw new Problem(400, 'invalid_reset');
        }
        const key = digest(email + ':' + body.code);
        const account = accountByEmail.get(email);
        if (!account) throw new Problem(400, 'invalid_reset');
        const lookupCode = db.prepare('SELECT digest FROM reset_codes WHERE account_id = ? AND expires_at > ? AND attempts < 5');
        const candidate = lookupCode.get(account.id, Date.now());
        if (candidate?.digest !== key) {
          if (candidate) db.prepare('UPDATE reset_codes SET attempts = attempts + 1 WHERE account_id = ?').run(account.id);
          throw new Problem(400, 'invalid_reset');
        }
        const hashed = await hashPassword(body.password);
        transaction(db, () => {
          if (accountByEmail.get(email)?.id !== account.id || lookupCode.get(account.id, Date.now())?.digest !== key) {
            throw new Problem(400, 'invalid_reset');
          }
          db.prepare('UPDATE accounts SET password_hash = ? WHERE id = ?').run(hashed, account.id);
          db.prepare('DELETE FROM sessions WHERE account_id = ?').run(account.id);
          db.prepare('DELETE FROM reset_codes WHERE account_id = ?').run(account.id);
        });
        return reply(res, 200, { ok: true });
      }
      if (typeof body.token !== 'string' || !tokenPattern.test(body.token) || !validPassword(body.password)) {
        throw new Problem(400, 'invalid_reset');
      }
      const key = digest(body.token);
      const lookup = db.prepare('SELECT account_id FROM reset_tokens WHERE digest = ? AND expires_at > ?');
      if (!lookup.get(key, Date.now())) throw new Problem(400, 'invalid_reset');
      const hashed = await hashPassword(body.password);
      transaction(db, () => {
        const reset = lookup.get(key, Date.now());
        if (!reset) throw new Problem(400, 'invalid_reset');
        db.prepare('UPDATE accounts SET password_hash = ? WHERE id = ?').run(hashed, reset.account_id);
        db.prepare('DELETE FROM sessions WHERE account_id = ?').run(reset.account_id);
        db.prepare('DELETE FROM reset_tokens WHERE account_id = ?').run(reset.account_id);
      });
      return reply(res, 200, { ok: true });
    }
    if (!user) throw new Problem(401, 'sign_in_required');
    if (route === 'PATCH /api/profile') {
      const body = await jsonBody(req);
      const email = emailOf(body.email), name = nameOf(body.name);
      if (!email || !name || name.length > 100) throw new Problem(400, 'invalid_account');
      let hashed = user.passwordHash;
      if (email !== user.email || body.newPassword) {
        limit('profile:' + user.id, 12, 15 * 60_000);
        if (!await checkPassword(body.currentPassword, user.passwordHash)) throw new Problem(403, 'invalid_current_password');
        if (body.newPassword) {
          if (!validPassword(body.newPassword)) throw new Problem(400, 'invalid_account');
          hashed = await hashPassword(body.newPassword);
        }
      }
      transaction(db, () => {
        const current = accountBySession.get(sessionDigest, Date.now());
        if (!current || current.passwordHash !== user.passwordHash || current.email !== user.email) {
          throw new Problem(401, 'sign_in_required');
        }
        const duplicate = accountByEmail.get(email);
        if (duplicate && duplicate.id !== user.id) throw new Problem(409, 'email_taken');
        db.prepare('UPDATE accounts SET email = ?, name = ?, password_hash = ? WHERE id = ?')
          .run(email, name, hashed, user.id);
        if (email !== user.email || hashed !== user.passwordHash) {
          db.prepare('DELETE FROM reset_tokens WHERE account_id = ?').run(user.id);
          db.prepare('DELETE FROM reset_codes WHERE account_id = ?').run(user.id);
          db.prepare('DELETE FROM sessions WHERE account_id = ? AND digest <> ?').run(user.id, sessionDigest);
        }
      });
      return reply(res, 200, { user: publicAccount({ ...user, email, name }) });
    }
    if (route === 'GET /api/links') {
      const links = user.role === 'patient'
        ? db.prepare('SELECT c.id, c.name FROM clinic_links l JOIN clinics c ON c.id = l.clinic_id WHERE l.patient_id = ? ORDER BY c.name').all(user.id)
        : db.prepare('SELECT a.id, a.name, a.email FROM clinic_links l JOIN accounts a ON a.id = l.patient_id WHERE l.clinic_id = ? ORDER BY a.name').all(user.clinicId);
      const clinic = user.clinicId ? db.prepare('SELECT name FROM clinics WHERE id = ?').get(user.clinicId) : null;
      const staff = user.role !== 'patient' ? db.prepare("SELECT name, email FROM accounts WHERE clinic_id = ? AND role = 'staff' ORDER BY name").all(user.clinicId) : [];
      return reply(res, 200, { links, clinic, staff });
    }
    if (route === 'POST /api/links/staff-invite') {
      if (user.role !== 'admin') throw new Problem(403, 'forbidden');
      limit('staff:invite:' + user.id, 25, 15 * 60_000);
      const { email: rawEmail } = await jsonBody(req);
      if (!accountBySession.get(sessionDigest, Date.now())) throw new Problem(401, 'sign_in_required');
      const email = emailOf(rawEmail);
      if (!email) throw new Problem(400, 'invalid_account');
      if (accountByEmail.get(email)) throw new Problem(409, 'email_taken');
      const code = String(randomInt(1_000_000)).padStart(6, '0');
      const { changes } = db.prepare(`INSERT INTO staff_invites VALUES (?, ?, ?, ?)
        ON CONFLICT(email) DO UPDATE SET clinic_id = excluded.clinic_id, digest = excluded.digest, expires_at = excluded.expires_at
        WHERE staff_invites.clinic_id = excluded.clinic_id OR staff_invites.expires_at <= ?`)
        .run(email, user.clinicId, digest(code), Date.now() + day, Date.now());
      if (!changes) throw new Problem(409, 'invitation_pending');
      return reply(res, 200, { code });
    }
    if (route === 'PATCH /api/clinic') {
      if (user.role !== 'admin') throw new Problem(403, 'forbidden');
      const { name: rawName } = await jsonBody(req);
      if (!accountBySession.get(sessionDigest, Date.now())) throw new Problem(401, 'sign_in_required');
      const name = nameOf(rawName);
      if (!name || name.length > 80) throw new Problem(400, 'invalid_clinic');
      transaction(db, () => {
        if (db.prepare('SELECT 1 FROM clinics WHERE name = ? AND id <> ?').get(name, user.clinicId)) {
          throw new Problem(409, 'clinic_name_taken');
        }
        db.prepare('UPDATE clinics SET name = ? WHERE id = ?').run(name, user.clinicId);
      });
      return reply(res, 200, { name });
    }
    if (route === 'POST /api/links/invite') {
      if (user.role === 'patient') throw new Problem(403, 'forbidden');
      limit('invite:' + user.id, 25, 15 * 60_000);
      const { email } = await jsonBody(req);
      if (!accountBySession.get(sessionDigest, Date.now())) throw new Problem(401, 'sign_in_required');
      const account = accountByEmail.get(emailOf(email));
      if (account?.role !== 'patient') throw new Problem(404, 'patient_missing');
      const code = transaction(db, () => {
        db.prepare('DELETE FROM clinic_invites WHERE expires <= ?').run(Date.now());
        let code, hash;
        do {
          code = String(randomInt(1_000_000)).padStart(6, '0');
          hash = digest(code);
        } while (db.prepare('SELECT 1 FROM clinic_invites WHERE digest = ?').get(hash));
        db.prepare(`INSERT INTO clinic_invites VALUES (?, ?, ?, ?)
          ON CONFLICT(patient_id, clinic_id) DO UPDATE SET digest = excluded.digest, expires = excluded.expires`)
          .run(account.id, user.clinicId, hash, Date.now() + day);
        return code;
      });
      return reply(res, 200, { code });
    }
    if (route === 'POST /api/links/accept') {
      if (user.role !== 'patient') throw new Problem(403, 'forbidden');
      limit('accept:' + user.id, 8, 15 * 60_000);
      const { code } = await jsonBody(req);
      if (!accountBySession.get(sessionDigest, Date.now())) throw new Problem(401, 'sign_in_required');
      if (typeof code !== 'string' || !/^\d{6}$/.test(code)) throw new Problem(400, 'invalid_invitation');
      transaction(db, () => {
        const invite = db.prepare('SELECT clinic_id FROM clinic_invites WHERE patient_id = ? AND digest = ? AND expires > ?')
          .get(user.id, digest(code), Date.now());
        if (!invite) throw new Problem(400, 'invalid_invitation');
        db.prepare('INSERT OR IGNORE INTO clinic_links VALUES (?, ?)').run(user.id, invite.clinic_id);
        db.prepare('DELETE FROM clinic_invites WHERE patient_id = ? AND clinic_id = ?').run(user.id, invite.clinic_id);
      });
      return reply(res, 200, { ok: true });
    }
    if (route === 'POST /api/links/unlink') {
      const { id } = await jsonBody(req);
      if (!accountBySession.get(sessionDigest, Date.now())) throw new Problem(401, 'sign_in_required');
      if (!Number.isSafeInteger(id) || id < 1) throw new Problem(400, 'invalid_account');
      db.prepare('DELETE FROM clinic_links WHERE patient_id = ? AND clinic_id = ?')
        .run(user.role === 'patient' ? user.id : id, user.role === 'patient' ? id : user.clinicId);
      return reply(res, 200, { ok: true });
    }
    if (route === 'POST /api/messages') {
      if (user.role === 'patient') throw new Problem(403, 'forbidden');
      limit('messages:' + user.id, 25, 15 * 60_000);
      const { group, message, staffEmail } = await jsonBody(req);
      if (!accountBySession.get(sessionDigest, Date.now())) throw new Problem(401, 'sign_in_required');
      if (!['patient', 'staff', 'all', 'individual'].includes(group) || typeof message !== 'string' || !message.trim() || message.length > 2000) {
        throw new Problem(400, 'invalid_message');
      }
      const add = db.prepare('INSERT INTO portal_messages(recipient_id, clinic_id, kind, text, created_at) VALUES (?, ?, ?, ?, ?)');
      const count = transaction(db, () => {
        const patients = ['patient', 'all'].includes(group) ? db.prepare(`
          SELECT patient_id AS id FROM clinic_links WHERE clinic_id = ?
          UNION SELECT patient_id AS id FROM appointments WHERE clinic_id = ?`).all(user.clinicId, user.clinicId) : [];
        const staff = group === 'individual'
          ? db.prepare("SELECT id FROM accounts WHERE clinic_id = ? AND id <> ? AND role = 'staff' AND email = ?")
              .all(user.clinicId, user.id, emailOf(staffEmail))
          : ['staff', 'all'].includes(group)
            ? db.prepare("SELECT id FROM accounts WHERE clinic_id = ? AND id <> ?").all(user.clinicId, user.id) : [];
        for (const { id } of [...patients, ...staff]) add.run(id, user.clinicId, 'message', message.trim(), Date.now());
        return patients.length + staff.length;
      });
      return reply(res, 200, { count });
    }
    if (route === 'GET /api/appointments') {
      const byPatient = user.role === 'patient';
      const appointments = db.prepare(`SELECT ${appointmentColumns} ${appointmentRows}
        WHERE ${byPatient ? 'p.patient_id' : 'p.clinic_id'} = ? ORDER BY p.date, p.time, p.id`)
        .all(byPatient ? user.id : user.clinicId);
      const current = clock();
      return reply(res, 200, { appointments: appointments.map((a) => ({ ...a, upcoming: a.status === 'booked' && isFuture(a.date, a.time, current) })) });
    }
    if (route === 'GET /api/availability') {
      const date = searchParams.get('date');
      const clinicId = Number(searchParams.get('clinic'));
      const editingId = searchParams.get('appointment');
      if (!validDate(date) || !Number.isSafeInteger(clinicId) || clinicId < 1) throw new Problem(400, 'invalid_slot');
      if (user.role !== 'patient' && user.clinicId !== clinicId) throw new Problem(403, 'forbidden');
      if (!db.prepare('SELECT 1 FROM clinics WHERE id = ?').get(clinicId)) throw new Problem(404, 'unknown_clinic');
      if (editingId) {
        const editing = appointmentById.get(editingId);
        if (!editing || !canRead(editing, user) || editing.clinicId !== clinicId) throw new Problem(404, 'appointment_missing');
      }
      const current = clock();
      return reply(res, 200, { slots: slots.map((time) => {
        const used = findSlot.get(clinicId, date, time);
        return { time, available: isFuture(date, time, current) && (!used || used.id === editingId) };
      }) });
    }
    if (route === 'GET /api/notifications') {
      const byPatient = user.role === 'patient';
      const notifications = db.prepare(`SELECT 'event-' || e.id AS id, e.kind, e.date, e.time, e.created_at AS createdAt, c.name AS clinicName
        FROM appointment_events e JOIN appointments p ON p.id = e.appointment_id JOIN clinics c ON c.id = p.clinic_id
        WHERE ${byPatient ? 'p.patient_id' : 'p.clinic_id'} = ? ORDER BY e.id DESC LIMIT 50`)
        .all(byPatient ? user.id : user.clinicId);
      const messages = db.prepare(`SELECT 'message-' || m.id AS id, m.kind, m.text, m.created_at AS createdAt, c.name AS clinicName
        FROM portal_messages m JOIN clinics c ON c.id = m.clinic_id WHERE m.recipient_id = ? ORDER BY m.id DESC LIMIT 50`).all(user.id);
      return reply(res, 200, { notifications: [...notifications, ...messages].sort((a, b) => b.createdAt - a.createdAt).slice(0, 50) });
    }
    if (route === 'POST /api/appointments') {
      if (user.role !== 'patient') throw new Problem(403, 'forbidden');
      const { clinicId, date, time, reason: rawReason } = await jsonBody(req);
      const reason = typeof rawReason === 'string' ? rawReason.trim() : '';
      if (!Number.isSafeInteger(clinicId) || !reason || reason.length > 1000) throw new Problem(400, 'invalid_appointment');
      const id = randomUUID();
      transaction(db, () => {
        if (!accountBySession.get(sessionDigest, Date.now())) throw new Problem(401, 'sign_in_required');
        if (!db.prepare('SELECT 1 FROM clinics WHERE id = ?').get(clinicId)) throw new Problem(404, 'unknown_clinic');
        checkSlot(date, time, clinicId);
        db.prepare('INSERT INTO appointments(id, clinic_id, patient_id, date, time, reason) VALUES (?, ?, ?, ?, ?, ?)')
          .run(id, clinicId, user.id, date, time, reason);
        insertEvent.run(id, 'booked', date, time, Date.now());
      });
      sendAppointmentEmail(user.id, 'booked', date, time);
      return reply(res, 201, { id });
    }
    const appointmentId = /^\/api\/appointments\/([a-f0-9-]{36})$/.exec(pathname)?.[1];
    if (method === 'PATCH' && appointmentId) {
      const { action, date, time, value } = await jsonBody(req);
      const emailEvent = transaction(db, () => {
        if (!accountBySession.get(sessionDigest, Date.now())) throw new Problem(401, 'sign_in_required');
        const appointment = appointmentById.get(appointmentId);
        if (!appointment || !canRead(appointment, user)) throw new Problem(404, 'appointment_missing');
        if (action === 'attendance' || action === 'remind') {
          if (user.role === 'patient') throw new Problem(403, 'forbidden');
          if (appointment.status !== 'booked') throw new Problem(409, 'appointment_closed');
          if (action === 'attendance') {
            if (!['attended', 'no-show', ''].includes(value)) throw new Problem(400, 'invalid_action');
            if (value) db.prepare('INSERT OR REPLACE INTO attendance VALUES (?, ?)').run(appointmentId, value);
            else db.prepare('DELETE FROM attendance WHERE appointment_id = ?').run(appointmentId);
          } else {
            if (!isFuture(appointment.date, appointment.time, clock())) throw new Problem(409, 'appointment_closed');
            limit('remind:' + user.id + ':' + appointmentId, 2, day);
            db.prepare('INSERT INTO portal_messages(recipient_id, clinic_id, kind, text, created_at) VALUES (?, ?, ?, ?, ?)')
              .run(appointment.patientId, user.clinicId, 'reminder', appointment.date + ' · ' + appointment.time, Date.now());
            return [appointment.patientId, 'reminder', appointment.date, appointment.time];
          }
          return;
        }
        if (appointment.status !== 'booked'  || !isFuture(appointment.date, appointment.time, clock())) {
          throw new Problem(409, 'appointment_closed');
        }
        if (action === 'cancel') {
          db.prepare("UPDATE appointments SET status = 'canceled' WHERE id = ?").run(appointmentId);
          insertEvent.run(appointmentId, 'canceled', appointment.date, appointment.time, Date.now());
          return [appointment.patientId, 'canceled', appointment.date, appointment.time];
        } else if (action === 'reschedule') {
          checkSlot(date, time, appointment.clinicId, appointmentId);
          if (date === appointment.date && time === appointment.time) return;
          db.prepare('UPDATE appointments SET date = ?, time = ? WHERE id = ?').run(date, time, appointmentId);
          insertEvent.run(appointmentId, 'rescheduled', date, time, Date.now());
          return [appointment.patientId, 'rescheduled', date, time];
        } else {
          throw new Problem(400, 'invalid_action');
        }
      });
      if (emailEvent) sendAppointmentEmail(...emailEvent);
      return reply(res, 200, { ok: true });
    }
    throw new Problem(404, 'not_found');
  }

  return createServer({ requestTimeout: 30_000 }, async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'; base-uri 'none'; form-action 'self'");
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname.startsWith('/api/')) return await api(req, res, url);
      const asset = assets.get(url.pathname) ?? (url.pathname.startsWith('/public/') && url.pathname !== '/public/index.html'
        ? assets.get(url.pathname.slice('/public'.length)) : undefined);
      if (!asset || !['GET', 'HEAD'].includes(req.method)) throw new Problem(404, 'not_found');
      const content = readFileSync(new URL(asset[0], import.meta.url));
      res.writeHead(200, { 'Content-Type': asset[1], 'Content-Length': content.length, 'Cache-Control': 'no-cache' });
      res.end(req.method === 'HEAD' ? undefined : content);
    } catch (error) {
      if (error instanceof Problem) return reply(res, error.status, { error: error.code });
      logger.error('Request failed:', error.name, error.code || '');
      if (!res.headersSent) reply(res, 500, { error: 'server_error' });
      else res.destroy();
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const configuredOrigin = process.env.PUBLIC_ORIGIN && new URL(process.env.PUBLIC_ORIGIN);
  if (configuredOrigin && (configuredOrigin.href !== configuredOrigin.origin + '/' || !['https:', 'http:'].includes(configuredOrigin.protocol))) {
    throw new Error('PUBLIC_ORIGIN must be a bare HTTP or HTTPS origin.');
  }
  if (process.env.NODE_ENV === 'production' && configuredOrigin?.protocol !== 'https:') {
    throw new Error('Production requires an HTTPS PUBLIC_ORIGIN.');
  }
  if (process.env.SMTP_URL && (!configuredOrigin || !process.env.MAIL_FROM)) {
    throw new Error('Password reset email requires PUBLIC_ORIGIN and MAIL_FROM.');
  }
  const transport = process.env.SMTP_URL && nodemailer.createTransport(process.env.SMTP_URL);
  const resetMail = transport ? (email, value, byCode) => transport.sendMail({
    from: process.env.MAIL_FROM, to: email, subject: 'ClinicFlow password reset',
    text: byCode ? 'Your ClinicFlow reset code is ' + value + '. It expires in 20 minutes.' : 'Use this link within 20 minutes to reset your ClinicFlow password:\n\n'
      + configuredOrigin.origin + '/#reset=' + value
  }) : undefined;
  const appointmentMail = transport ? (email, { kind, date, time, timeZone }) => transport.sendMail({
    from: process.env.MAIL_FROM, to: email, subject: 'ClinicFlow appointment update',
    text: 'ClinicFlow appointment ' + kind + ': ' + date + ' at ' + time + ' (' + timeZone + ').\n'
      + 'Sign in at ' + configuredOrigin.origin + ' for details.'
  }) : undefined;
  const host = process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PORT || 3000);
  makeServer({ timeZone: process.env.CLINIC_TIME_ZONE, publicOrigin: configuredOrigin?.origin, resetMail, appointmentMail })
    .listen(port, host, () => console.log('ClinicFlow listening on http://' + host + ':' + port));
}
