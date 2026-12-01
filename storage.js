import { DatabaseSync } from 'node:sqlite';
import { closeSync, mkdirSync, openSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const dummyHash = '0'.repeat(32) + ':' + '0'.repeat(128);

export class Problem extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export const emailOf = (value) => {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '';
};

export const nameOf = (value) => typeof value === 'string' ? value.trim().slice(0, 101) : '';
export const validPassword = (value) => typeof value === 'string' && value.length >= 8 && value.length <= 128;
export const token = () => randomBytes(32).toString('base64url');
export const digest = (value) => createHash('sha256').update(value).digest('hex');

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + (await derive(password, salt, 64)).toString('hex');
}

export async function checkPassword(password, stored) {
  if (!validPassword(password)) return false;
  const [salt, expected] = (stored || dummyHash).split(':');
  const match = timingSafeEqual(Buffer.from(expected, 'hex'), await derive(password, salt, 64));
  return Boolean(stored && match);
}

export function openStore(path = process.env.DATABASE_PATH || 'data/clinicflow.sqlite') {
  if (path !== ':memory:') {
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    closeSync(openSync(path, 'a', 0o600));
  }
  const db = new DatabaseSync(path);
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS clinics (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE
    ) STRICT;
    CREATE TABLE IF NOT EXISTS clinic_directory (
      clinic_id INTEGER PRIMARY KEY REFERENCES clinics(id), area TEXT NOT NULL,
      latitude REAL, longitude REAL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('patient', 'staff', 'admin')),
      clinic_id INTEGER REFERENCES clinics(id), password_hash TEXT NOT NULL,
      CHECK((role = 'patient') = (clinic_id IS NULL))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS sessions (
      digest TEXT PRIMARY KEY NOT NULL, account_id INTEGER NOT NULL REFERENCES accounts(id),
      expires_at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS sessions_account ON sessions(account_id);
    CREATE TABLE IF NOT EXISTS reset_tokens (
      account_id INTEGER PRIMARY KEY REFERENCES accounts(id),
      digest TEXT NOT NULL UNIQUE, expires_at INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS reset_codes (
      account_id INTEGER PRIMARY KEY REFERENCES accounts(id),
      digest TEXT NOT NULL, expires_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0
    ) STRICT;
    CREATE TABLE IF NOT EXISTS staff_invites (
      email TEXT PRIMARY KEY, clinic_id INTEGER NOT NULL REFERENCES clinics(id),
      digest TEXT NOT NULL, expires_at INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS clinic_links (
      patient_id INTEGER NOT NULL REFERENCES accounts(id), clinic_id INTEGER NOT NULL REFERENCES clinics(id),
      PRIMARY KEY(patient_id, clinic_id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS clinic_invites (
      patient_id INTEGER NOT NULL REFERENCES accounts(id), clinic_id INTEGER NOT NULL REFERENCES clinics(id),
      digest TEXT NOT NULL UNIQUE, expires INTEGER NOT NULL, PRIMARY KEY(patient_id, clinic_id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS portal_messages (
      id INTEGER PRIMARY KEY, recipient_id INTEGER NOT NULL REFERENCES accounts(id),
      clinic_id INTEGER NOT NULL REFERENCES clinics(id), kind TEXT NOT NULL, text TEXT NOT NULL, created_at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS message_recipient ON portal_messages(recipient_id, id);
    CREATE TABLE IF NOT EXISTS attendance (
      appointment_id TEXT PRIMARY KEY REFERENCES appointments(id), status TEXT NOT NULL CHECK(status IN ('attended', 'no-show'))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY NOT NULL, clinic_id INTEGER NOT NULL REFERENCES clinics(id),
      patient_id INTEGER NOT NULL REFERENCES accounts(id),
      date TEXT NOT NULL, time TEXT NOT NULL, reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'booked' CHECK(status IN ('booked', 'canceled'))
    ) STRICT;
    CREATE UNIQUE INDEX IF NOT EXISTS occupied_clinic_slot
      ON appointments(clinic_id, date, time) WHERE status = 'booked';
    CREATE INDEX IF NOT EXISTS patient_appointments ON appointments(patient_id, date, time);
    CREATE INDEX IF NOT EXISTS clinic_appointments ON appointments(clinic_id, date, time);
    CREATE TABLE IF NOT EXISTS appointment_events (
      id INTEGER PRIMARY KEY, appointment_id TEXT NOT NULL REFERENCES appointments(id),
      kind TEXT NOT NULL CHECK(kind IN ('booked', 'rescheduled', 'canceled')),
      date TEXT NOT NULL, time TEXT NOT NULL, created_at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS events_appointment ON appointment_events(appointment_id);
  `);
  return db;
}

export function transaction(db, operation) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = operation();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function publicAccount(account) {
  const { id, email, name, role, clinicId } = account;
  return { id, email, name, role, clinicId };
}

export const accountColumns = 'a.id, a.email, a.name, a.role, a.clinic_id AS clinicId, a.password_hash AS passwordHash';

export async function createAccount(db, { email, name, password, role = 'patient', clinic, staffCode }) {
  email = emailOf(email);
  name = nameOf(name);
  if (!email || !name || name.length > 100 || !validPassword(password)) throw new Problem(400, 'invalid_account');
  const passwordHash = await hashPassword(password);
  return transaction(db, () => {
    if (db.prepare('SELECT 1 FROM accounts WHERE email = ?').get(email)) throw new Problem(409, 'email_taken');
    let clinicId = null;
    if (role === 'staff' && staffCode !== undefined) {
      clinicId = db.prepare('SELECT clinic_id FROM staff_invites WHERE email = ? AND digest = ? AND expires_at > ?')
        .get(email, digest(staffCode), Date.now())?.clinic_id;
      if (!clinicId) throw new Problem(403, 'invalid_invitation');
      db.prepare('DELETE FROM staff_invites WHERE email = ?').run(email);
    } else if (role !== 'patient') {
      if (!['staff', 'admin'].includes(role) || !clinic?.trim() || clinic.trim().length > 100) {
        throw new Problem(400, 'invalid_clinic');
      }
      clinic = clinic.trim();
      if (role === 'admin') db.prepare('INSERT OR IGNORE INTO clinics(name) VALUES (?)').run(clinic);
      clinicId = db.prepare('SELECT id FROM clinics WHERE name = ?').get(clinic)?.id;
      if (!clinicId) throw new Problem(400, 'unknown_clinic');
    }
    const { lastInsertRowid: id } = db.prepare(
      'INSERT INTO accounts(email, name, role, clinic_id, password_hash) VALUES (?, ?, ?, ?, ?)'
    ).run(email, name, role, clinicId, passwordHash);
    return { id, email, name, role, clinicId };
  });
}

export const slots = Array.from({ length: 8 }, (_, hour) => String(hour + 9).padStart(2, '0') + ':00');

export function clinicClock(timeZone, now = () => new Date()) {
  const format = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
  return () => {
    const fields = Object.fromEntries(format.formatToParts(now()).map(({ type, value }) => [type, value]));
    return { date: fields.year + '-' + fields.month + '-' + fields.day, time: fields.hour + ':' + fields.minute + ':' + fields.second };
  };
}

export function validDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date + 'T00:00:00Z');
  return !Number.isNaN(+parsed) && parsed.toISOString().slice(0, 10) === date;
}

export function isFuture(date, time, clock) {
  return date > clock.date || (date === clock.date && time + ':00' > clock.time);
}
