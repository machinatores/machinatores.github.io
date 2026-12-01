<!-- coderabbit-ai-generated:v1 -->

# ClinicFlow

ClinicFlow is an installable web app for finding clinics and booking appointments. The same Node server serves the web app and its JSON API. It stores accounts, sign-in sessions, clinics, appointments, and appointment updates in SQLite.

## Run locally

Use Node 24 and npm:

```sh
npm ci
npm start
```

Open <http://127.0.0.1:3000/>. Patients can create their own accounts. Before booking, provision an administrator to add the first clinic. In a Bash shell, set the password without putting it in shell history:

```sh
read -rsp 'Initial admin password: ' ACCOUNT_PASSWORD; echo
export ACCOUNT_PASSWORD
npm run provision -- admin "Maple Family Clinic" admin@example.test "Maple Administrator"
unset ACCOUNT_PASSWORD
```

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:51d8351eed990daacbcb0d1699363db9f73c5c7462fa94a2a64a2cd188059f57 -->

Use the same command with `staff` to create a staff account for an existing clinic. Administrators and staff can view and change only their own clinic's appointments. Patients can book at any listed clinic and can view or change only their own appointments.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:857c3659899b54a7aa6031a672fdff9181d05937cce440551d68ff51932b50cb -->

Administrators can rename their clinic and generate a one-time staff code under Linked profiles. Give the code to the intended staff member, who enters it with the invited email address on the Clinic staff signup form. The code expires after 24 hours. Administrators still use operator provisioning.

Clinic staff can generate a one-time patient invitation from Linked profiles, send reminders or messages within their clinic, and record attendance from the appointment schedule. Administrators can see clinic totals. To include a clinic in area and distance searches, supply `CLINIC_AREA` and optionally `CLINIC_LATITUDE` and `CLINIC_LONGITUDE` when provisioning its administrator.

Configure `SMTP_URL`, `MAIL_FROM`, and `PUBLIC_ORIGIN` to enable emailed password reset codes and appointment confirmations, changes, cancellations, and reminders. Appointment emails omit the reason for the visit.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

Each clinic offers one appointment per hour, from 09:00 through 16:00, every day. All clinics on this deployment use `CLINIC_TIME_ZONE` (default `America/Toronto`). Rescheduling or canceling a future booking releases its previous slot, and the action appears under Notifications.

### Install and offline use

Open ClinicFlow over HTTPS (or localhost during development). Use **Install app** when it appears, or the browser's install menu. On iOS, use Safari's **Add to Home Screen**. The public shell can open offline after the first online visit. Signing in, viewing private data, and changing bookings require a network connection. Only static app files are cached by the service worker.

The prototype's old browser records are not imported. The live app uses the server database, so patients with prototype accounts need to register again.

## Deploy

GitHub Pages serves static files. Deploy this repository to a host that can run a long-lived Node process and mount a persistent volume. Run one application instance and serve it at the root of an HTTPS origin. If moving the existing site, point its domain to that host. Use the host's TLS proxy to forward requests to the Node service.

| Setting | Purpose |
| --- | --- |
| `NODE_ENV=production` | Requires an HTTPS public origin. |
| `PUBLIC_ORIGIN` | Exact HTTPS origin, such as `https://appointments.example.com`. The server checks this origin on write requests and sets secure cookies. |
| `HOST`, `PORT` | Defaults to `127.0.0.1` and `3000`. Set `HOST=0.0.0.0` if your host needs it. |
| `DATABASE_PATH` | Defaults to `data/clinicflow.sqlite`. Set this to a path on the persistent volume, writable by the service user. Mount the directory rather than the single file so SQLite can write its journal. |
| `CLINIC_TIME_ZONE` | IANA time zone for all clinics on this installation. Set it before accepting bookings. |
| `SMTP_URL`, `MAIL_FROM` | Optional SMTP connection and sending address for password reset links. Supply them through the host's secret settings. Without them, the app directs users to their clinic for password assistance. |

The included Dockerfile sets the port and data directory. For a TLS proxy running on the same host:

```sh
docker build -t clinicflow .
docker volume create clinicflow-data
docker run -d --name clinicflow --restart unless-stopped \
  -e PUBLIC_ORIGIN=https://appointments.example.com \
  -v clinicflow-data:/data -p 127.0.0.1:3000:3000 clinicflow
```

To provision staff inside that container, set `ACCOUNT_PASSWORD` as above and run `docker exec -e ACCOUNT_PASSWORD clinicflow npm run provision -- staff "Maple Family Clinic" staff@example.test "Staff Member"`, then unset it. Provision an admin first.

Use `GET /api/health` as the readiness check. Back up the data volume with the app stopped or use a SQLite online backup tool. Keep backups private and periodically test restoring them.

## Verify

```sh
npm test
```

The tests cover authentication, role and clinic boundaries, password reset delivery through a local test double, booking conflicts, cancellations, rescheduling, and persistence across a server restart. When updating the web shell, bump the cache version in `public/sw.js` so existing installations refresh their offline files.
