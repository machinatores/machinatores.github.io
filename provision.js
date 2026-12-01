import { openStore, createAccount } from './storage.js';

const [role, clinic, email, name] = process.argv.slice(2);
if (!['staff', 'admin'].includes(role) || !clinic || !email || !name || !process.env.ACCOUNT_PASSWORD) {
  console.error('Usage: set ACCOUNT_PASSWORD, then run npm run provision -- <admin|staff> "<clinic>" <email> "<name>"');
  process.exitCode = 1;
} else {
  const db = openStore();
  try {
    const account = await createAccount(db, { role, clinic, email, name, password: process.env.ACCOUNT_PASSWORD });
    if (role === 'admin' && process.env.CLINIC_AREA) {
      const latitude = process.env.CLINIC_LATITUDE ? Number(process.env.CLINIC_LATITUDE) : null;
      const longitude = process.env.CLINIC_LONGITUDE ? Number(process.env.CLINIC_LONGITUDE) : null;
      db.prepare(`INSERT OR REPLACE INTO clinic_directory VALUES (?, ?, ?, ?)`).run(account.clinicId,
        process.env.CLINIC_AREA.slice(0, 100), Math.abs(latitude) <= 90 ? latitude : null, Math.abs(longitude) <= 180 ? longitude : null);
    }
    console.log('Created ' + account.role + ' account ' + account.email + ' for ' + clinic + '.');
  } catch (error) {
    console.error('Account could not be created:', error.code || error.message);
    process.exitCode = 1;
  } finally {
    db.close();
  }
}
