(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const dash = $('#dashboard');
  const auth = $('#authView');
  const translations = {
    "Skip to main content": "Aller au contenu principal",
    "Search clinics": "Rechercher des cliniques",
    "Home": "Accueil",
    "Appointments": "Rendez-vous",
    "Notifications": "Notifications",
    "Help": "Aide",
    "Sign in": "Se connecter",
    "Sign out": "Se déconnecter",
    "Profile": "Profil",
    "Update app": "Mettre à jour l’application",
    "Install app": "Installer l’application",
    "YOUR CARE, ALL IN ONE PLACE": "VOS SOINS AU MÊME ENDROIT",
    "Your care, all in one place": "Vos soins, tout en un seul endroit",
    "Welcome to ClinicFlow": "Bienvenue sur ClinicFlow",
    "Sign in or create an account to continue to your care portal.": "Connectez-vous ou créez un compte pour accéder à votre portail de soins.",
    "Sign in as": "Type de compte",
    "Main navigation": "Navigation principale",
    "Choose your account type to get started.": "Choisissez votre type de compte pour commencer.",
    "Private & secure access": "Accès privé et sécurisé",
    "Create an account": "Créer un compte",
    "Set up your secure ClinicFlow access.": "Configurez votre accès sécurisé à ClinicFlow.",
    "Patient": "Patient",
    "Clinic staff": "Personnel de la clinique",
    "Administration": "Administration",
    "Email address": "Adresse courriel",
    "Password": "Mot de passe",
    "Remember me": "Se souvenir de moi",
    "Forgot password?": "Mot de passe oublié?",
    "Full name": "Nom complet",
    "Create password": "Créer un mot de passe",
    "Create patient account": "Créer un compte patient",
    "NEED HELP?": "BESOIN D’AIDE?",
    "Visit help center": "Visiter le centre d’aide",
    "Contact your clinic": "Contacter votre clinique",
    "Easy access": "Accès facile",
    "Care updates": "Suivi des soins",
    "One secure portal": "Un portail sécurisé",
    "Clinic staff and administrators receive their accounts from their clinic.": "La clinique fournit les comptes du personnel et des administrateurs.",
    "Your full name": "Votre nom complet",
    "Enter your password": "Entrez votre mot de passe",
    "At least 8 characters": "Au moins 8 caractères",
    "Show password": "Afficher le mot de passe",
    "Hide password": "Masquer le mot de passe",
    "Loading…": "Chargement…",
    "Try again": "Réessayer",
    "Welcome": "Bienvenue",
    "PATIENT PORTAL": "PORTAIL PATIENT",
    "CLINIC PORTAL": "PORTAIL CLINIQUE",
    "Your care at a glance": "Vos soins en un coup d’œil",
    "Clinic overview": "Aperçu de la clinique",
    "Upcoming visits": "Visites à venir",
    "Next steps": "Prochaines étapes",
    "Book an appointment": "Prendre rendez-vous",
    "Manage appointments": "Gérer les rendez-vous",
    "Review clinic schedule": "Consulter l’horaire de la clinique",
    "Account settings": "Paramètres du compte",
    "Profile settings": "Paramètres du profil",
    "Current password": "Mot de passe actuel",
    "New password": "Nouveau mot de passe",
    "Confirm new password": "Confirmer le nouveau mot de passe",
    "Save changes": "Enregistrer",
    "Profile settings saved.": "Paramètres enregistrés.",
    "Required to change your email address or password.": "Requis pour changer votre adresse courriel ou votre mot de passe.",
    "Back to dashboard": "Retour au tableau de bord",
    "Choose a clinic": "Choisir une clinique",
    "No clinics found.": "Aucune clinique trouvée.",
    "Find a clinic": "Trouver une clinique",
    "Choose a date": "Choisir une date",
    "Available times": "Heures disponibles",
    "Select a date to see available times.": "Sélectionnez une date pour voir les heures disponibles.",
    "No times are available on this date.": "Aucune heure disponible à cette date.",
    "Please enter a reason for the visit.": "Indiquez le motif de la visite.",
    "Clinic time zone": "Fuseau horaire de la clinique",
    "Previous month": "Mois précédent",
    "Next month": "Mois suivant",
    "Choose a day and time for your visit.": "Choisissez une date et une heure pour votre visite.",
    "Visit details": "Détails de la visite",
    "Reason for visit": "Motif de la visite",
    "Back": "Retour",
    "Continue": "Continuer",
    "Review your appointment": "Vérifiez votre rendez-vous",
    "Complete booking": "Terminer la réservation",
    "Appointment confirmed.": "Rendez-vous confirmé.",
    "Upcoming": "À venir",
    "Past and canceled": "Passés et annulés",
    "No appointments to show.": "Aucun rendez-vous à afficher.",
    "Reschedule": "Reporter",
    "Cancel appointment": "Annuler le rendez-vous",
    "Cancel this appointment?": "Annuler ce rendez-vous?",
    "Save new time": "Enregistrer la nouvelle heure",
    "Keep current time": "Garder l’heure actuelle",
    "All dates": "Toutes les dates",
    "Appointment rescheduled.": "Rendez-vous reporté.",
    "Appointment canceled.": "Rendez-vous annulé.",
    "Booked": "Réservés",
    "Canceled": "Annulés",
    "Past": "Passé",
    "Appointment booked": "Rendez-vous réservé",
    "Appointment rescheduled": "Rendez-vous reporté",
    "Appointment canceled": "Rendez-vous annulé",
    "No appointment updates yet.": "Aucune mise à jour de rendez-vous.",
    "Help center": "Centre d’aide",
    "Back to sign in": "Retour à la connexion",
    "Create a patient account to book a visit. Use Manage appointments to move or cancel an upcoming visit.": "Créez un compte patient pour réserver une visite. Utilisez Gérer les rendez-vous pour reporter ou annuler une visite.",
    "Contact your clinic for help with clinic access or scheduling.": "Contactez votre clinique pour obtenir de l’aide concernant votre accès ou vos rendez-vous.",
    "Send reset link": "Envoyer le lien de réinitialisation",
    "Reset password": "Réinitialiser le mot de passe",
    "If an account exists, a reset link will be sent to that email address.": "Si un compte existe, un lien sera envoyé à cette adresse.",
    "Password reset. Please sign in.": "Mot de passe réinitialisé. Veuillez vous connecter.",
    "Online password reset is unavailable. Contact your clinic for help.": "La réinitialisation en ligne est indisponible. Contactez votre clinique.",
    "You’re offline. Reconnect to sign in or manage appointments.": "Vous êtes hors ligne. Reconnectez-vous pour vous connecter ou gérer vos rendez-vous.",
    "ClinicFlow can’t reach the server. Try again in a moment.": "ClinicFlow ne peut pas joindre le serveur. Réessayez dans un instant.",
    "invalid_credentials": "Adresse courriel, mot de passe ou type de compte incorrect.",
    "invalid_account": "Vérifiez votre nom, votre courriel et votre mot de passe (8 à 128 caractères).",
    "email_taken": "Cette adresse courriel est déjà utilisée.",
    "invalid_current_password": "Le mot de passe actuel est incorrect.",
    "invalid_reset": "La demande de réinitialisation a expiré ou les renseignements sont incorrects.",
    "past_slot": "Cette heure est passée. Choisissez une autre heure.",
    "slot_taken": "Cette heure vient d’être réservée. Choisissez une autre heure.",
    "appointment_closed": "Ce rendez-vous ne peut plus être modifié.",
    "retry_later": "Trop de tentatives. Réessayez plus tard.",
    "sign_in_required": "Votre session a expiré. Veuillez vous reconnecter.",
    "passwords_differ": "Les mots de passe ne correspondent pas.",
    "Linked profiles": "Profils liés",
    "Reminders": "Rappels",
    "Search ClinicFlow": "Rechercher dans ClinicFlow",
    "Search": "Rechercher",
    "Notification": "Notification",
    "Manage connections between patients and clinic staff.": "Gérez les liens entre les patients et le personnel de la clinique.",
    "Create staff account": "Créer un compte du personnel",
    "Create administration account": "Créer un compte d’administration",
    "Staff accounts are for authorized clinic team members.": "Les comptes du personnel sont réservés aux membres autorisés de l’équipe de la clinique.",
    "you@example.com": "vous@exemple.com",
    "CLINIC STAFF PORTAL": "PORTAIL DU PERSONNEL",
    "ADMINISTRATION PORTAL": "PORTAIL D’ADMINISTRATION",
    "Your care dashboard is ready.": "Votre tableau de bord est prêt.",
    "Your clinic workspace is ready.": "Votre espace de travail est prêt.",
    "Keep track of your care and upcoming visits.": "Suivez vos soins et vos prochaines visites.",
    "Care team": "Équipe de soins",
    "Portal status": "État du portail",
    "Active": "Actif",
    "Everything you need to stay connected.": "Tout ce qu’il faut pour rester connecté.",
    "Connect with your care team": "Communiquez avec votre équipe de soins",
    "GET STARTED": "COMMENCER",
    "Your account": "Votre compte",
    "Manage your profile and preferences": "Gérez votre profil et vos préférences",
    "PROFILE": "PROFIL",
    "View all": "Tout voir",
    "Appointment confirmed": "Rendez-vous confirmé",
    "Your latest clinic and team notifications.": "Vos dernières notifications sur la clinique et l’équipe.",
    "Message everyone": "Écrire à tout le monde",
    "A quick view of your clinic workspace.": "Un aperçu rapide de votre espace de travail.",
    "Today": "Aujourd’hui",
    "Clinic schedule": "Horaire de la clinique",
    "Team": "Équipe",
    "Staff workspace": "Espace du personnel",
    "Ready": "Prêt",
    "Account status": "État du compte",
    "Your workspace": "Votre espace de travail",
    "Tools and updates for your clinic.": "Outils et mises à jour pour votre clinique.",
    "Clinic updates": "Nouvelles de la clinique",
    "OPEN": "OUVRIR",
    "UPDATES": "MISES À JOUR",
    "Clinic analytics": "Statistiques de la clinique",
    "All": "Tous",
    "Attended": "Présent",
    "No-show": "Absent",
    "Confirm Timeslot": "Confirmer l’heure",
    "Tell us what you would like help with.": "Dites-nous en quoi nous pouvons vous aider.",
    "Tell us what you would like help with": "Dites-nous en quoi nous pouvons vous aider",
    "Date & time": "Date et heure",
    "Confirmation": "Confirmation",
    "Previous Step": "Étape précédente",
    "Continue to confirmation": "Continuer vers la confirmation",
    "Check your details before confirming your booking.": "Vérifiez vos renseignements avant de confirmer.",
    "Appointment details": "Détails du rendez-vous",
    "SELECTED TIMESLOT": "HEURE CHOISIE",
    "DATE & TIME": "DATE ET HEURE",
    "Cancel": "Annuler",
    "Highlighted days have booked appointments.": "Les jours en surbrillance ont des rendez-vous.",
    "Review the clinic schedule and appointment details.": "Consultez l’horaire de la clinique et les détails des rendez-vous.",
    "Mon": "lun",
    "Find answers and quick steps for your ClinicFlow account.": "Trouvez des réponses et des étapes rapides pour votre compte ClinicFlow.",
    "Common tasks": "Tâches courantes",
    "Signing in": "Connexion",
    "Booking an appointment": "Prendre un rendez-vous",
    "Managing appointments": "Gérer les rendez-vous",
    "Need support?": "Besoin d’aide?",
    "Forgot password": "Mot de passe oublié",
    "Security": "Sécurité",
    "Use my location": "Utiliser ma position",
    "Send reminder": "Envoyer un rappel",
    "View your team’s upcoming day": "Consultez la journée à venir de votre équipe",
    "Keep up with clinic news": "Restez au courant des nouvelles de la clinique",
    "Admin": "Administration"
  };
  const errors = {
    invalid_credentials: 'Email, password, or account type is incorrect.',
    invalid_account: 'Check your name, email, and password (8 to 128 characters).',
    email_taken: 'This email address already has an account.',
    invalid_current_password: 'Current password is incorrect.',
    invalid_reset: 'This password reset has expired or the information is incorrect.',
    past_slot: 'That time has passed. Choose another time.',
    slot_taken: 'That time was just booked. Choose another time.',
    appointment_closed: 'This appointment can no longer be changed.',
    retry_later: 'Too many attempts. Please try again later.',
    sign_in_required: 'Your session has expired. Please sign in again.',
    invitation_pending: 'Another clinic already invited this email address.',
    clinic_name_taken: 'That clinic name is already taken.',
    invalid_clinic: 'Enter a valid clinic name.',
    invalid_invitation: 'That invitation is invalid, expired, or belongs to another account.',
    patient_missing: 'No patient account was found for that email.',
    invalid_message: 'Enter a message of at most 2000 characters.',
    forbidden: 'You do not have access to this action.',
    passwords_differ: 'The new passwords do not match.',
    backend_missing: 'This site is missing the ClinicFlow server. Sign-in and bookings are unavailable.',
    reset_unavailable: 'Online password reset is unavailable. Contact your clinic for help.',
    network: 'ClinicFlow can’t reach the server. Try again in a moment.'
  };
  let lang = 'en';
  try { if ((localStorage.getItem('clinicflow.language') || localStorage.getItem('clinicflow.lang.v1')) === 'fr') lang = 'fr'; } catch {}
  const lookup = (dict, text) => Object.hasOwn(dict, text) ? dict[text] : undefined;
  const tr = (text) => typeof text !== 'string' ? text : (lang === 'fr' ? lookup(translations, text) : undefined) ?? lookup(errors, text) ?? text;
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
  const t = (text) => esc(tr(text));
  const fail = (code) => Object.assign(new Error(code), { code });
  let user = null, config = null, loginRole = 'patient', view = 'home', version = 0, slotRequest = 0, online = true;
  let resetToken = location.hash.startsWith('#reset=') ? location.hash.slice(7) : '';
  if (resetToken) history.replaceState(null, '', location.pathname + location.search);
  let authPending = false, signupRole = 'patient';
  let missingBackend = false;
  let notificationHistory = false, currentNotes = [], resetEmail = '';
  let appointments = [], clinics = [], visit = null, tab = 'upcoming', filterDate = '', search = '', month, today;
  const patient = () => user?.role === 'patient';

  async function api(path, { method = 'GET', data } = {}) {
    let res;
    try {
      res = await fetch('/api/' + path, {
        method, cache: 'no-store', ...(method === 'GET' ? {} : {
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data || {})
        })
      });
      if (['config','session'].includes(path) && res.status === 404 && !res.headers.get('content-type')?.includes('application/json')) throw fail('backend_missing');
      const result = await res.json();
      if (!res.ok) throw fail(result.error || 'network');
      return result;
    } catch (error) {
      throw error.code ? error : fail('network');
    }
  }

  function message(target, key, isError = true) {
    if (!target?.isConnected) return;
    target.textContent = key ? tr(key) : '';
    target.dataset.error = String(isError);
    target.classList.toggle('success', !isError);
  }

  function toast(key) {
    const el = $('#toast');
    el.textContent = tr(key);
    el.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove('show'), 3500);
  }

  function syncHeader() {
    const connection = $('#connectionNotice');
    connection.hidden = online;
    $('[role=status]', connection).textContent = tr(navigator.onLine ? missingBackend ? 'backend_missing' : 'network' : 'You’re offline. Reconnect to sign in or manage appointments.');
    $('#retryConnection').textContent = tr('Try again');
    $('#retryConnection').hidden = !navigator.onLine || missingBackend;
    $('#headerActionText').textContent = tr(user ? 'Profile' : 'Sign in');
    $('#headerSignOut').textContent = tr('Sign out');
    $('#headerSignOut').hidden = !user;
    $('#appointmentsTab').hidden = !user;
    $('#notificationsTab').hidden = !user;
    for (const btn of $$('[data-view=links],[data-view=reminders]')) btn.hidden = !user;
    for (const btn of $$('.rail-btn')) {
      const selected = btn.dataset.view === view || (btn.dataset.view === 'appointments' && view === 'booking');
      btn.classList.toggle('active', selected);
      if (selected) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    }
    for (const btn of $$('#loginForm button[type=submit],#signupForm button[type=submit]')) btn.disabled = !online || authPending;
  }

  const staticNodes = new Map();
  const attributes = new Map();
  for (const root of [auth, $('.rail'), $('.search'), $('#installApp'), $('#updateApp'), $('.skip-link')]) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeValue.trim()) staticNodes.set(node, node.nodeValue);
    }
    for (const el of [root, ...$$('[placeholder],[title],[aria-label]', root)]) {
      const labels = ['placeholder', 'title', 'aria-label'].filter((key) => el.hasAttribute(key)).map((key) => [key, el.getAttribute(key)]);
      if (labels.length) attributes.set(el, labels);
    }
  }

  function localize() {
    document.documentElement.lang = lang;
    for (const [node, text] of staticNodes) node.nodeValue = text.replace(text.trim(), tr(text.trim()));
    for (const [el, labels] of attributes) for (const [key, original] of labels) el.setAttribute(key, tr(original));
    const signup = $('#signupForm button[type=submit]');
    signup.textContent = tr(signupRole === 'patient' ? 'Create patient account' : signupRole === 'staff' ? 'Create staff account' : 'Create administration account');
    $('#language').textContent = lang === 'fr' ? 'EN' : 'FR';
    $('#language').setAttribute('aria-label', lang === 'fr' ? 'Switch to English' : 'Passer au français');
    syncHeader();
  }

  function button(label, action, kind = 'logout') {
    return `<button type="button" class="${kind}" data-action="${action}">${t(label)}</button>`;
  }

  function heading(title, subtitle = '', back = true) {
    const key = user ? 'Back to dashboard' : 'Back to sign in';
    return `<div class="dash-top"><div><h1 tabindex="-1">${t(title)}</h1>${subtitle ? `<p>${t(subtitle)}</p>` : ''}</div>
      ${back ? button(key, 'home') : ''}</div>`;
  }

  function show(markup) {
    auth.classList.add('hidden');
    dash.classList.add('active');
    dash.innerHTML = markup;
  }

  function focusHeading() { $('h1', dash)?.focus({ preventScroll: true }); }
  function dateLabel(date) {
    return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z'));
  }
  function timeLabel(time) {
    return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date('2000-01-01T' + time + ':00Z'));
  }

  function appointmentCard(title, detail, badge, action) {
    return `<button type="button" class="appointment search-result" data-action="${action}">
      <span><strong>${t(title)}</strong><small>${t(detail)}</small></span><span class="appt-date">${t(badge)}</span></button>`;
  }

  function renderHome() {
    $('#loginForm').hidden = false;
    $('#passwordResetPanel').hidden = true;
    resetEmail = '';
    $('#resetRequestForm').reset();
    $('#resetPasswordForm').reset();
    if (!user) {
      dash.classList.remove('active');
      dash.replaceChildren();
      auth.classList.remove('hidden');
      return;
    }
    const isPatient = patient();
    show(`<div class="dash-top"><div><span class="tag">${t(isPatient ? 'PATIENT PORTAL' : user.role === 'admin' ? 'ADMINISTRATION PORTAL' : 'CLINIC STAFF PORTAL')}</span>
      <h1 tabindex="-1">${t('Welcome')}, ${esc(user.name.split(/\s/)[0])}</h1>
      <p>${t(isPatient ? 'Your care dashboard is ready.' : 'Your clinic workspace is ready.')}</p></div></div>
      <div class="dash-grid"><div class="patient-main-column">
      <section class="dash-card"><h2>${t(isPatient ? 'Your care at a glance' : 'Clinic overview')}</h2>
      <p>${t(isPatient ? 'Keep track of your care and upcoming visits.' : 'A quick view of your clinic workspace.')}</p>
      <div class="stat-row">${(isPatient ? [[0,'Upcoming visits'],['—','Care team'],['Active','Portal status']]
        : [['Today','Clinic schedule'],['Team','Staff workspace'],['Ready','Account status']]).map(([value,label]) =>
          `<div class="stat"><strong>${t(value)}</strong><span>${t(label)}</span></div>`).join('')}</div><div style="margin-top:12px">${button(isPatient ? 'Link to a clinic' : user.role === 'admin' ? 'Link patients/staff to your clinic' : 'Link a patient to your clinic', 'links')}</div></section>
      <section class="dash-card"><h2>${t(isPatient ? 'Next steps' : 'Your workspace')}</h2>
      <p>${t(isPatient ? 'Everything you need to stay connected.' : 'Tools and updates for your clinic.')}</p>
      ${isPatient ? appointmentCard('Book an appointment','Connect with your care team','GET STARTED','new-booking')
        + appointmentCard('Your account','Manage your profile and preferences','PROFILE','profile')
        + button('Manage appointments','appointments')
        : appointmentCard('Review clinic schedule','View your team’s upcoming day','OPEN','appointments')
        + appointmentCard('Clinic updates','Keep up with clinic news','UPDATES','notifications') + button('Send a notification','compose','primary') + button('Message everyone','mass-compose')}
      </section></div>
      <section class="dash-card patient-notifications-card"><h2>${t('Notifications')}</h2>
      <p>${t(isPatient ? 'Your latest appointment and care updates.' : 'Your latest clinic and team notifications.')}</p>
      <div id="dashboardNotifications"></div><div class="notification-tab-head">${button('View all','notifications','text-btn')}</div></section>
      </div>`);
  }

  function steps(current) {
    return `<ol class="booking-steps" aria-label="${t('Booking progress')}">${['Date & time', 'Visit details', 'Confirmation'].map((label, index) =>
      `<li class="${index + 1 < current ? 'complete' : index + 1 === current ? 'current' : ''}" ${index + 1 === current ? 'aria-current="step"' : ''}>
      <span class="booking-step-circle" aria-hidden="true">${index + 1}</span><span>${t(label)}</span></li>`).join('')}</ol>`;
  }

  function renderAppointments(key = '', error = false) {
    const useStatus = patient() ? (a) => tab === 'upcoming' ? a.upcoming : !a.upcoming
      : (a) => tab === 'upcoming' ? a.status === 'booked' : tab === 'past' ? a.status === 'canceled' : true;
    const selected = appointments.filter(a => useStatus(a) && (!filterDate || filterDate === a.date));
    const staffControls = !patient() ? `<div class="cf-tabs">${button('Booked','upcoming','cf-tab')}${button('Canceled','past','cf-tab')}${button('All','all','cf-tab')}</div>` : '';
    show(heading(patient() ? 'Manage appointments' : 'Appointments', patient() ? 'Review and update your visits.' : 'Review the clinic schedule and appointment details.') + `
      <div class="booking-layout"><section class="dash-card booking-calendar">${calendar(visit?.date || filterDate, true)}
      <p>${t('Highlighted days have booked appointments.')}</p>${button('All dates', 'clear-date')}</section><section class="dash-card">
        <div class="row-actions">${patient() ? button('Book an appointment', 'new-booking', 'primary') : ''}
          ${patient() ? button('Upcoming', 'upcoming') + button('Past and canceled', 'past') : ''}</div>
        ${staffControls}<h2 style="margin-top:16px">${filterDate ? esc(dateLabel(filterDate)) : t(patient() ? tab === 'upcoming' ? 'Upcoming' : 'Past and canceled' : 'Appointments')}</h2>
        ${selected.map((a) => `<article class="manage-appointment"><div>
          <strong>${esc(dateLabel(a.date))} · ${esc(timeLabel(a.time))}</strong>
          <small>${esc(patient() ? a.clinicName : a.patientName)} · ${t(a.status === 'canceled' ? 'Canceled' : a.upcoming ? 'Booked' : 'Past')}</small>
          <small>${t('Reason for visit')}: ${esc(a.reason)}</small></div>
          ${!patient() && a.status === 'booked' ? `<div class="cf-att">${['attended','no-show'].map(value =>
            `<button type="button" class="logout" data-attendance="${value}" data-id="${a.id}" aria-pressed="${a.attendance === value}">${t(value === 'attended' ? 'Attended' : 'No-show')}</button>`).join('')}</div>` : ''}
          ${a.upcoming ? `<div class="manage-actions"><button type="button" class="logout" data-edit="${esc(a.id)}">${t('Reschedule')}</button>
            <button type="button" class="logout" data-cancel="${esc(a.id)}">${t('Cancel appointment')}</button></div>` : ''}</article>`
        ).join('') || `<p>${t('No appointments to show.')}</p>`}
        ${visit?.id ? `<div class="manage-editor"><h3>${t('Reschedule appointment')}</h3>
          <p class="booking-selected-date">${visit.date ? esc(dateLabel(visit.date)) : t('Select a date to see available times.')}</p>
          <div id="slots" class="booking-slots" aria-live="polite"></div>
          <div class="manage-editor-actions">${button('Save new time','commit-booking','primary')}${button('Keep current time','close-editor')}</div>
          <p id="bookingStatus" class="status-text" role="status"></p></div>` : ''}
        <p id="appointmentStatus" class="status-text" role="status"></p>
      </section></div>`);
    message($('#appointmentStatus'), key, error);
    if (visit?.id) renderSlots();
    for (const action of ['upcoming', 'past', 'all']) {
      const control = $("[data-action='" + action + "']", dash);
      control?.setAttribute('aria-pressed', String(tab === action));
      control?.classList.toggle('selected', tab === action);
    }
  }

  function calendar(dateSelected = visit?.date, schedule = false) {
    const y = month.getUTCFullYear(), m = month.getUTCMonth();
    const prefix = y + '-' + String(m + 1).padStart(2, '0') + '-';
    const blanks = '<span aria-hidden="true"></span>'.repeat(month.getUTCDay());
    const days = Array.from({ length: new Date(Date.UTC(y, m + 1, 0)).getUTCDate() }, (_, i) => {
      const date = prefix + String(i + 1).padStart(2, '0');
      return `<button type="button" class="booking-day${date === dateSelected ? ' selected' : ''}${date === today ? ' today' : ''}${appointments.some(a => a.date === date && a.status === 'booked') ? ' has-appointment' : ''}"
        aria-label="${esc(dateLabel(date))}" aria-pressed="${date === dateSelected}" ${!schedule && date < today ? 'disabled' : ''} data-day="${date}">${i + 1}</button>`;
    }).join('');
    const weekday = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', { weekday: 'short', timeZone: 'UTC' });
    const weekdays = Array.from({ length: 7 }, (_, i) => `<span>${esc(weekday.format(new Date(Date.UTC(2024, 8, i + 1))))}</span>`).join('');
    return `<div class="booking-month"><h2>${esc(new Intl.DateTimeFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', {
      month: 'long', year: 'numeric', timeZone: 'UTC'
    }).format(month))}</h2>
      <div class="booking-month-controls"><button type="button" data-month="-1" aria-label="${t('Previous month')}"
        ${!schedule && prefix <= today.slice(0, 8) ? 'disabled' : ''}>‹</button>
      <button type="button" data-month="1" aria-label="${t('Next month')}">›</button></div></div>
      <div class="booking-weekdays" aria-hidden="true">${weekdays}</div><div class="booking-days">${blanks}${days}</div>`;
  }

  function renderBooking(key = '') {
    if (!visit) return;
    const { clinicId, date, time, reason, step } = visit;
    if (step === 2) {
      show(heading('Visit details', 'Tell us what you would like help with.') + `<section class="dash-card">${steps(2)}<div class="booking-review"><div class="appointment"><div><strong>${esc(dateLabel(date))}</strong><small>${esc(timeLabel(time))}</small></div><span class="appt-date">${t('SELECTED TIMESLOT')}</span></div><form id="visitDetails">
        <div class="field"><label for="bookingReason">${t('Reason for visit')}</label><textarea id="bookingReason" name="reason" maxlength="1000" rows="3" required placeholder="${t('Tell us what you would like help with')}">${esc(reason)}</textarea></div>
        <div class="manage-editor-actions">${button('Previous Step', 'booking-back')}<button class="primary">${t('Continue to confirmation')}</button></div>
        <p id="bookingStatus" class="status-text" role="status"></p></form></div></section>`);
    } else if (step === 3) {
      const clinicName = clinics.find((clinic) => clinic.id === clinicId)?.name;
      show(heading('Review your appointment', 'Check your details before confirming your booking.') + `<section class="dash-card">${steps(3)}<div class="booking-review">
        <h2>${t('Appointment details')}</h2><div class="appointment"><div><strong>${esc(dateLabel(date))}</strong><small>${esc(timeLabel(time))} · ${esc(clinicName)}</small></div><span class="appt-date">${t('DATE & TIME')}</span></div>
        <p>${t('Reason for visit')}: ${esc(reason)}</p><div class="row-actions">
        ${button('Previous Step', 'booking-back')}${button('Complete booking', 'commit-booking', 'primary')}</div>
        <p id="bookingStatus" class="status-text" role="status"></p></div></section>`);
    } else {
      show(heading('Book an appointment', 'Choose a day and an available time for your visit.') +
        (!clinics.length ? `<section class="dash-card"><p>${t('No clinics found.')}</p></section>` :
          `<div class="booking-layout"><section class="dash-card booking-calendar">
          <div class="field"><label for="bookingClinic">${t('Choose a clinic')}</label>
            <select id="bookingClinic">${clinics.map((clinic) => `<option value="${clinic.id}" ${clinic.id === clinicId ? 'selected' : ''}>${esc(clinic.name)}</option>`).join('')}</select></div>
          ${calendar()}</section><section class="dash-card booking-availability"><h2>${t('Available times')}</h2>
          <p class="booking-selected-date">${date ? esc(dateLabel(date)) : t('Select a date to see available times.')}</p>
          <p class="notice">${t('Clinic time zone')}: ${esc(config?.timeZone)}</p>
          <div id="slots" class="booking-slots" aria-live="polite"></div>
          <div class="row-actions booking-confirm">
            ${button('Manage appointments', 'appointments')}
            ${button('Confirm Timeslot', 'booking-next', 'primary')}</div>
          <p id="bookingStatus" class="status-text" role="status"></p></section></div>`));
      renderSlots();
    }
    if (key) message($('#bookingStatus'), key);
  }

  function renderSlots() {
    const list = $('#slots');
    if (!list || !visit) return;
    const { slots, time, date } = visit;
    list.innerHTML = !date ? '' : slots === null ? `<span>${t('Loading…')}</span>`
      : slots.some((s) => s.available) ? slots.map((s) => `<button type="button" class="${visit.id ? 'manage-slot' : 'booking-slot'} ${s.time === time ? 'selected' : ''}"
        data-time="${s.time}" aria-pressed="${s.time === time}" ${s.available ? '' : 'disabled'}>${esc(timeLabel(s.time))}</button>`).join('')
      : `<span>${t('No times are available on this date.')}</span>`;
    const next = $('[data-action="booking-next"],[data-action="commit-booking"]', dash);
    if (next) { next.disabled = !time; if (!visit.id) next.hidden = !time; }
  }

  async function loadSlots() {
    if (!visit?.date || !visit.clinicId) return;
    const request = ++slotRequest, active = visit;
    const params = new URLSearchParams({ date: visit.date, clinic: visit.clinicId });
    if (visit.id) params.set('appointment', visit.id);
    try {
      const { slots } = await api('availability?' + params);
      if (request !== slotRequest || active !== visit || !['booking','appointments'].includes(view)) return;
      visit.slots = slots;
      renderSlots();
    } catch (error) {
      if (request !== slotRequest || active !== visit || !['booking','appointments'].includes(view)) return;
      if (handleExpired(error)) return;
      $('#slots').replaceChildren();
      message($('#bookingStatus'), error.code);
    }
  }

  async function startBooking(clinicId) {
    const attempt = ++version;
    view = 'booking';
    syncHeader();
    show(heading('Loading…'));
    try {
      const { today: currentDate } = await api('config');
      if (attempt !== version) return;
      today = currentDate;
      const result = await api('clinics');
      if (attempt !== version) return;
      clinics = result.clinics;
      month = new Date(today.slice(0, 7) + '-01T00:00:00Z');
      visit = { clinicId: clinicId || clinics[0]?.id, date: '', time: '', reason: '', slots: null, step: 1 };
      renderBooking();
      focusHeading();
      void loadSlots();
    } catch (error) {
      if (attempt === version && !handleExpired(error)) showError(error.code, 'home');
    }
  }

  function input(id, label, { type = 'text', value = '', auto = '', rules = 'required' } = {}) {
    return `<div class="field"><label for="${id}">${t(label)}</label>
      <input id="${id}" name="${id}" type="${type}" value="${esc(value)}" autocomplete="${auto}" ${rules}></div>`;
  }

  const passwordInput = (id, label, rules = 'required') => input(id, label, {
    type: 'password', auto: id === 'currentPassword' ? 'current-password' : 'new-password',
    rules: `${rules} maxlength="128"${id === 'currentPassword' ? '' : ' minlength="8"'}`
  });

  function renderProfile() {
    show(heading('Profile settings') + `<section class="dash-card booking-review"><form id="profileForm">
      ${input('name', 'Full name', { value: user.name, auto: 'name', rules: 'required maxlength="100"' })}
      ${input('email', 'Email address', { type: 'email', value: user.email, auto: 'email' })}
      ${passwordInput('currentPassword', 'Current password', '')}
      <p>${t('Required to change your email address or password.')}</p>
      ${passwordInput('newPassword', 'New password', '')}
      ${passwordInput('confirmPassword', 'Confirm new password', '')}
      <button class="primary">${t('Save changes')}</button><p class="status-text" role="status"></p></form></section>`);
  }

  function notificationRow(note) {
    const kinds = { booked: 'Appointment booked', rescheduled: 'Appointment rescheduled', canceled: 'Appointment canceled', reminder: 'Appointment reminder', message: 'Clinic notification' };
    const detail = note.date ? dateLabel(note.date) + ' · ' + timeLabel(note.time) : note.text;
    return `<div class="notification-item"><span class="notification-dot" aria-hidden="true"></span><div><strong>${t(kinds[note.kind])}</strong>
      <small>${esc(note.clinicName)} · ${esc(detail)}</small></div></div>`;
  }

  function updateNotificationBadge(notes, markViewed = false) {
    const alert = $('#notificationAlert');
    if (!user) { alert.hidden = true; return; }
    const key = 'clinicflow.seen.' + user.id;
    const ids = notes.map(note => note.id);
    let seen = [];
    try {
      seen = JSON.parse(localStorage.getItem(key)) || [];
      if (!Array.isArray(seen)) seen = [];
      if (markViewed) localStorage.setItem(key, JSON.stringify(ids));
    } catch {}
    alert.hidden = markViewed || !ids.some(id => !seen.includes(id));
  }

  function renderNotifications() {
    const shown = notificationHistory ? currentNotes : currentNotes.slice(0, 7);
    const resources = !patient() ? `<aside class="dash-card"><h2>${t('Clinic resources')}</h2>
      <p>${t('Quick reminders and tools for your staff workspace.')}</p>
      ${appointmentCard('Schedule',"Review today's clinic schedule and manage appointments.",'OPEN','appointments')}
      ${appointmentCard('Patients and profiles','View linked patients or manage clinic connections.','MANAGE','links')}
      ${appointmentCard('Team updates','Send a clinic announcement to staff members.','SEND','compose')}
      ${appointmentCard('Account settings','Update your profile and account details.','EDIT','profile')}</aside>` : '';
    show(heading('Notifications') + `<div class="${resources ? 'dash-grid' : ''}"><section class="dash-card">
      <h2>${t(notificationHistory ? 'Full notification history' : 'Recent updates')}</h2>
      ${shown.map(notificationRow).join('') || `<p>${t('No appointment updates yet.')}</p>`}
      ${currentNotes.length ? button(notificationHistory ? 'Show recent notifications' : 'View full history','notification-history') : ''}
      </section>${resources}</div>`);
  }

  function renderAnalytics() {
    const stats = [
      ['Booked', a => a.status === 'booked'], ['Canceled', a => a.status === 'canceled'],
      ['Attended', a => a.attendance === 'attended'], ['No-show', a => a.attendance === 'no-show']
    ];
    $('.dash-grid', dash).insertAdjacentHTML('beforeend', `<section class="dash-card"><h2>${t('Clinic analytics')}</h2>
      <p>${t('Appointment totals for the whole clinic.')}</p><div class="stat-row">${stats.map(([label, count]) =>
      `<div class="stat"><strong>${appointments.filter(count).length}</strong><span>${t(label)}</span></div>`).join('')}</div></section>`);
  }

  function renderReminders() {
    show(heading('Reminders', patient() ? 'Your upcoming visits at a glance.' : 'Send a reminder to a patient about an upcoming visit.') +
      `<section class="dash-card">${appointments.filter(a => a.upcoming).map(a =>
        `<article class="appointment"><div><strong>${esc(dateLabel(a.date))} · ${esc(timeLabel(a.time))}</strong>
          <small>${esc(patient() ? a.clinicName : a.patientName)} · ${esc(a.reason)}</small></div>
          ${patient() ? '' : `<button type="button" class="logout" data-remind="${a.id}">${t('Send reminder')}</button>`}</article>`
      ).join('') || `<p>${t('No upcoming appointments to remind about.')}</p>`}<p class="status-text" role="status"></p></section>`);
  }

  function renderLinks(links, clinic, staff) {
    const isPatient = patient();
    show(heading('Linked profiles', isPatient ? 'Connect with clinic staff or administration using an invitation code.' : 'Manage connections between patients and clinic staff.') +
      `<div class="dash-grid"><section class="dash-card"><h2>${t(isPatient ? 'Linked profiles' : 'Linked patients')}</h2>
        ${clinic ? `<h3>${t('Linked clinic')}</h3><p>${esc(clinic.name)}</p>` : ''}
        ${user.role === 'admin' ? `<h3>${t('Clinic staff')}</h3>${staff.map(member => `<p><strong>${esc(member.name)}</strong> · ${esc(member.email)}</p>`).join('') || `<p>${t('No clinic staff are linked yet.')}</p>`}<h3>${t('Clinic patients')}</h3>` : ''}
        ${links.map(item => `<article class="appointment"><div><strong>${esc(item.name)}</strong>${item.email ? `<small>${esc(item.email)}</small>` : ''}</div>
          <button type="button" class="logout" data-unlink="${item.id}">${t('Unlink')}</button></article>`).join('') || `<p>${t('No profiles are linked yet.')}</p>`}</section>
      <section class="dash-card"><form id="linksForm">
        ${isPatient ? input('code','Invitation code from your clinic',{ auto: 'one-time-code', rules: 'required inputmode="numeric" pattern="[0-9]{6}" maxlength="6"' })
          : input('email','Patient email address',{ type: 'email', auto: 'email' })}
        <button class="primary">${t(isPatient ? 'Review and link clinic' : 'Generate or reset patient code')}</button>
        <p class="status-text" role="status"></p></form>
        ${user.role === 'admin' ? `<form id="staffInviteForm">
          ${input('staffEmail','Staff email address',{ type: 'email', auto: 'email' })}
          <button class="primary">${t('Generate staff invitation code')}</button><p class="status-text" role="status"></p></form>
          <form id="clinicNameForm"><h3>${t('Clinic name')}</h3>
          ${input('name',"Your clinic's name",{ value: clinic?.name, rules: 'required maxlength="80"' })}
          <button class="primary">${t('Save clinic name')}</button><p class="status-text" role="status"></p></form>` : ''}
        </section></div>`);
  }

  async function openComposer(group = 'staff') {
    const attempt = version;
    let staff = [];
    try {
      if (group === 'staff') ({ staff } = await api('links'));
    } catch (error) {
      if (!handleExpired(error)) toast('network');
      return;
    }
    if (attempt !== version || $('dialog.notification-dialog')) return;
    staff = staff.filter(member => member.email !== user.email);
    const dialog = document.createElement('dialog');
    dialog.className = 'notification-dialog';
    dialog.innerHTML = `<h2>${t(group === 'staff' ? 'Send a notification' : 'Message everyone')}</h2>
      <form id="composeForm"><div class="field"><label for="composeGroup">${t('Send to')}</label><select id="composeGroup" name="recipient">
      ${(group === 'staff' ? [['staff','All clinic staff'], ...staff.map(member => ['staff:' + member.email, member.name + ' · ' + member.email])] : [['patient','All patients'],['staff','All clinic staff'],['all','Everyone']]).map(([value, label]) =>
        `<option value="${esc(value)}" ${value === group ? 'selected' : ''}>${t(label)}</option>`).join('')}</select></div>
      <div class="field"><label for="composeMessage">${t('Message')}</label><textarea id="composeMessage" name="message" required maxlength="2000"></textarea></div>
      <p class="status-text" role="status"></p><div class="dialog-actions">
      <button type="button" class="logout" data-action="close-composer">${t('Cancel')}</button><button class="primary">${t('Send')}</button></div></form>`;
    document.body.append(dialog);
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    dialog.showModal();
  }

  function showSearch(query, records) {
    const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const terms = normalize(query).split(/\s+/);
    const matches = (...values) => terms.every(term => normalize(values.join(' ')).includes(term));
    const pages = [
      [patient() ? 'Manage appointments' : 'Clinic schedule', 'appointments'],
      ['Profile settings', 'profile'], ['Reminders', 'reminders'], ['Notifications', 'notifications'],
      ['Linked profiles', 'links'], ['Help center', 'help'], ['Find a clinic', 'search']
    ];
    if (patient()) pages.unshift(['Book an appointment', 'new-booking']);
    const cards = pages.filter(([label]) => matches(label, tr(label))).map(([label, action]) => appointmentCard(label, '', 'OPEN', action));
    const bookings = records.filter(a => matches(a.date, a.time, a.patientName, a.reason, a.clinicName, a.status, 'appointment rendez-vous')).map(a =>
      `<button type="button" class="appointment search-result" data-result="${a.id}"><span><strong>${esc(dateLabel(a.date))} · ${esc(timeLabel(a.time))}</strong>
      <small>${esc(a.reason)}</small></span><span class="appt-date">${t(a.status === 'booked' ? 'Booked' : 'Canceled')}</span></button>`);
    show(heading('Search results') + `<p>${esc(query)}</p>` + `<section class="dash-card">${[...cards, ...bookings].join('') || `<p>${t('No results found.')}</p>`}</section>`);
  }

  let myLocation;
  function renderDirectory() {
    const target = $('#clinicRows');
    if (!target) return;
    const radians = n => n * Math.PI / 180;
    const distance = clinic => {
      if (!myLocation || clinic.latitude === null || clinic.longitude === null) return Infinity;
      const a = Math.sin(radians(clinic.latitude - myLocation.latitude) / 2) ** 2 +
        Math.cos(radians(myLocation.latitude)) * Math.cos(radians(clinic.latitude)) *
        Math.sin(radians(clinic.longitude - myLocation.longitude) / 2) ** 2;
      return 12742 * Math.asin(Math.sqrt(Math.min(1, a)));
    };
    const filtered = clinics.filter(clinic => [clinic.name, clinic.area].some(value =>
      value?.toLocaleLowerCase().includes(search.toLocaleLowerCase())))
      .map(clinic => ({ ...clinic, distance: distance(clinic) })).sort((a, b) => a.distance - b.distance);
    target.innerHTML = filtered.map(clinic => `<article class="appointment"><div><strong>${esc(clinic.name)}</strong>
      ${clinic.area ? `<small>${esc(clinic.area)}</small>` : ''}</div>
      ${Number.isFinite(clinic.distance) ? `<span class="appt-date">${clinic.distance.toFixed(1)} km</span>` : ''}
      ${patient() ? `<button type="button" class="logout" data-clinic="${clinic.id}">${t('Book an appointment')}</button>` : ''}</article>`
    ).join('') || `<p>${t('No clinics found.')}</p>`;
  }

  function renderHelp() {
    show(heading('Help center', 'Find answers and quick steps for your ClinicFlow account.') + `<div class="help-grid">
						<section class="dash-card help-card">
							<h2>${t('Common tasks')}</h2>
							<ul class="help-list">
								<li><strong>${t('Signing in')}</strong><span>${t('Use your email and password with the correct account type.')}</span></li>
								<li><strong>${t('Booking an appointment')}</strong><span>${t('Open the Appointments tab, choose a date, pick a time, and add a short reason for your visit.')}</span></li>
								<li><strong>${t('Managing appointments')}</strong><span>${t('Use the Manage appointments view to reschedule or cancel upcoming visits.')}</span></li>
								<li><strong>${t('Linked profiles')}</strong><span>${t('Patients use an invitation code to connect to clinic staff or admins. Staff and admins can send a link request.')}</span></li>
							</ul>
						</section>
						<section class="dash-card help-card">
							<h2>${t('Need support?')}</h2>
							<ul class="help-list">
								<li><strong>${t('Contact your clinic')}</strong><span>${t('Reach the front desk or clinic team for account, scheduling, or access questions.')}</span></li>
								<li><strong>${t('Forgot password')}</strong><span>${t('Use the Forgot password link on the sign-in page, then follow the reset steps in your email.')}</span></li>
								<li><strong>${t('Security')}</strong><span>${t('Keep your password private.')}</span></li>
							</ul>
							<div class="help-inline">
								<span class="help-pill">${t(patient() || !user ? 'Patient portal' : 'Clinic portal')}</span>
								<span class="help-pill">${t('Appointments')}</span>
								<span class="help-pill">${t('Profile support')}</span>
							</div>
						</section>
					</div>`);
  }

  function renderReset() {
    if (resetToken) show(heading('Reset password') + `<section class="dash-card booking-review"><form id="resetConfirm">
      ${passwordInput('newPassword', 'New password')}${passwordInput('confirmPassword', 'Confirm new password')}
      <button class="primary">${t('Reset password')}</button><p class="status-text" role="status"></p></form></section>`);
    else {
      dash.classList.remove('active');
      dash.replaceChildren();
      auth.classList.remove('hidden');
      $('#loginForm').hidden = true;
      $('#passwordResetPanel').hidden = false;
      $('#resetRequestForm').hidden = !config?.passwordReset || Boolean(resetEmail);
      $('#resetPasswordForm').hidden = !config?.passwordReset || !resetEmail;
      $('#resetUnavailable').hidden = Boolean(config?.passwordReset);
      if (!$('#resetRequestEmail').value) $('#resetRequestEmail').value = $('#loginEmail').value;
      $('#resetEmail').value = resetEmail;
    }
  }

  function showError(code, retry) {
    show(heading('Try again') + `<section class="dash-card"><p>${t(errors[code] ? code : 'network')}</p>
      ${button('Try again', retry)}</section>`);
    focusHeading();
  }

  function handleExpired(error) {
    if (error.code !== 'sign_in_required') return false;
    setUser(null);
    void navigate('home', false);
    message($('#loginMessage'), error.code);
    return true;
  }

  function setUser(account) {
    user = account;
    appointments = [];
    currentNotes = [];
    $('#notificationAlert').hidden = true;
    notificationHistory = false;
    visit = null;
    tab = 'upcoming';
    filterDate = '';
  }

  async function navigate(next, focus = true) {
    const attempt = ++version;
    view = next;
    visit = null;
    syncHeader();
    try {
      if (next === 'home') {
        renderHome();
        if (user) {
          const [{ appointments: result }, { notifications }] = await Promise.all([api('appointments'), api('notifications')]);
          if (version !== attempt) return;
          appointments = result;
          const stat = $('.stat strong', dash);
          if (stat && patient()) stat.textContent = appointments.filter((a) => a.upcoming).length;
          updateNotificationBadge(notifications);
          $('#dashboardNotifications').innerHTML = notifications.slice(0, 2).map(note => notificationRow(note)).join('');
          if (user.role === 'admin') renderAnalytics();
        }
      } else if (next === 'help') renderHelp();
      else if (next === 'reset') renderReset();
      else if (next === 'portal-search' && user) {
        show(heading('Loading…'));
        const { appointments: result } = await api('appointments');
        if (version !== attempt) return;
        appointments = result;
        showSearch($('#clinicSearch input').value.trim(), result);
      } else if (next === 'search') {
        show(heading('Loading…'));
        const { clinics: result } = await api('clinics');
        if (version !== attempt) return;
        clinics = result;
        show(heading('Find a clinic', 'Search by name or area, or sort by distance.') + `<section class="dash-card">
          ${input('directorySearch','Search clinics',{ type: 'search', value: search, rules: 'maxlength="100"' })}
          ${button('Use my location','locate')}<p id="locationStatus" class="status-text" role="status"></p><div id="clinicRows"></div></section>`);
        renderDirectory();
      } else if (!user) return navigate('home', focus);
      else if (next === 'profile') renderProfile();
      else if (next === 'appointments' || next === 'reminders') {
        show(heading('Loading…'));
        const { appointments: result } = await api('appointments');
        if (version !== attempt) return;
        appointments = result;
        if (next === 'reminders') renderReminders();
        else {
          today = config.today;
          if (!patient() && !filterDate) filterDate = today;
          month = new Date((filterDate || today).slice(0, 7) + '-01T00:00:00Z');
          renderAppointments();
        }
      } else if (next === 'links') {
        show(heading('Loading…'));
        const { links, clinic, staff } = await api('links');
        if (version !== attempt) return;
        renderLinks(links, clinic, staff);
      } else if (next === 'notifications') {
        show(heading('Loading…'));
        const { notifications } = await api('notifications');
        if (version !== attempt) return;
        currentNotes = notifications;
        updateNotificationBadge(notifications, true);
        renderNotifications();
      }
      if (focus && attempt === version) {
        window.scrollTo(0, 0);
        focusHeading();
      }
    } catch (error) {
      if (version === attempt && !handleExpired(error)) showError(error.code, next);
    }
  }

  async function bootstrap() {
    const attempt = ++version;
    try {
      const [configuration, session] = await Promise.all([api('config'), api('session')]);
      if (attempt !== version) return;
      config = configuration;
      online = true;
      missingBackend = false;
      setUser(session.user);
      void navigate(resetToken ? 'reset' : 'home', false);
    } catch (error) {
      if (attempt !== version) return;
      online = false;
      missingBackend = error.code === 'backend_missing';
      setUser(null);
      void navigate(resetToken ? 'reset' : 'home', false);
    }
  }

  async function withButton(btn, operation, target) {
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    try { await operation(); }
    catch (error) {
      if (!handleExpired(error)) {
        const key = errors[error.code] ? error.code : 'network';
        if (target?.isConnected) message(target, key);
        else toast(key);
      }
    } finally { if (btn.isConnected) btn.disabled = false; }
  }

  async function commitBooking(btn) {
    const active = visit;
    if (!active?.time || !active.date) return;
    await withButton(btn, async () => {
      try {
        if (active.id) await api('appointments/' + active.id, { method: 'PATCH', data: { action: 'reschedule', date: active.date, time: active.time } });
        else await api('appointments', { method: 'POST', data: { clinicId: active.clinicId, date: active.date, time: active.time, reason: active.reason } });
        if (active !== visit) return;
        tab = 'upcoming';
        filterDate = active.id ? active.date : '';
        await navigate('appointments');
        toast(active.id ? 'Appointment rescheduled.' : 'Appointment confirmed.');
      } catch (error) {
        if (active === visit && ['slot_taken', 'past_slot'].includes(error.code)) {
          visit.time = '';
          visit.step = 1;
          visit.slots = null;
          if (active.id) { renderAppointments(); message($('#bookingStatus'), error.code); }
          else renderBooking(error.code);
          focusHeading();
          void loadSlots();
          return;
        }
        throw error;
      }
    }, $('#bookingStatus'));
  }

  $('#clinicFlowHome').addEventListener('click', () => { void navigate('home'); });
  $('#headerSignIn').addEventListener('click', () => {
    void navigate(user ? 'profile' : 'home');
    if (!user) $('#loginEmail').focus();
  });
  $('#headerSignOut').addEventListener('click', (event) => {
    void withButton(event.currentTarget, async () => {
      await api('logout', { method: 'POST' });
      setUser(null);
      resetToken = '';
      $('#toast').classList.remove('show');
      await navigate('home');
      $('#loginEmail').focus();
    });
  });
  $('#language').addEventListener('click', () => {
    lang = lang === 'fr' ? 'en' : 'fr';
    try { localStorage.setItem('clinicflow.language', lang); } catch {}
    localize();
    if (view === 'booking' && visit) {
      if ($('#bookingReason')) visit.reason = $('#bookingReason').value;
      renderBooking();
      if (visit.slots === null) void loadSlots();
    } else void navigate(view === 'booking' ? 'home' : view, false);
  });
  $('#retryConnection').addEventListener('click', () => { void bootstrap(); });
  $('#forgotBtn').addEventListener('click', () => { void navigate('reset'); });
  $('#helpBtn').addEventListener('click', () => { void navigate('help'); });
  $('#contactBtn').addEventListener('click', () => { void navigate('help'); });
  for (const btn of $$('[data-signin-role]')) btn.addEventListener('click', () => {
    loginRole = btn.dataset.signinRole;
    for (const option of $$('[data-signin-role]')) {
      const selected = option === btn;
      option.classList.toggle('selected', selected);
      option.setAttribute('aria-pressed', String(selected));
    }
  });

  for (const btn of $$('[data-signup-role]')) btn.addEventListener('click', () => {
    signupRole = btn.dataset.signupRole;
    for (const option of $$('[data-signup-role]')) {
      option.classList.toggle('selected', option === btn);
      option.setAttribute('aria-pressed', String(option === btn));
    }
    $('#signupForm button[type=submit]').textContent = tr(signupRole === 'patient' ? 'Create patient account' :
      signupRole === 'staff' ? 'Create staff account' : 'Create administration account');
    $('#staffCodeField').hidden = signupRole !== 'staff';
    $('#staffCode').required = signupRole === 'staff';
    message($('#signupMessage'), signupRole === 'admin' ? 'Contact your clinic for administrator access.' : '');
  });

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('button');
    if (!btn || btn.disabled) return;
    if (btn.dataset.toggle) {
      const field = document.getElementById(btn.dataset.toggle);
      field.type = field.type === 'password' ? 'text' : 'password';
      const label = field.type === 'password' ? 'Show password' : 'Hide password';
      btn.setAttribute('aria-label', tr(label));
      attributes.set(btn, [['aria-label', label]]);
    }
    if (btn.dataset.view === 'appointments' && patient()) void startBooking();
    else if (btn.dataset.view) void navigate(btn.dataset.view);
    if (btn.dataset.clinic && patient()) void startBooking(Number(btn.dataset.clinic));
    if (btn.dataset.edit) {
      const appointment = appointments.find((a) => a.id === btn.dataset.edit && a.upcoming);
      if (appointment) {
        visit = { id: appointment.id, clinicId: appointment.clinicId, date: appointment.date, time: '', slots: null };
        month = new Date(appointment.date.slice(0, 7) + '-01T00:00:00Z');
        renderAppointments();
        $('.manage-editor h3')?.scrollIntoView({ block: 'nearest' });
        void loadSlots();
      }
    }
    if (btn.dataset.cancel && confirm(tr('Cancel this appointment?'))) {
      void withButton(btn, async () => {
        const attempt = version;
        await api('appointments/' + btn.dataset.cancel, { method: 'PATCH', data: { action: 'cancel' } });
        if (version !== attempt) return;
        tab = 'past';
        await navigate('appointments');
        toast('Appointment canceled.');
      }, $('#appointmentStatus'));
    }
    const { action, day, time } = btn.dataset;
    if (['home', 'profile', 'search', 'notifications', 'appointments', 'links', 'reminders'].includes(action)) void navigate(action);
    if (action === 'notification-history') {
      notificationHistory = !notificationHistory;
      renderNotifications();
      $('[data-action=notification-history]', dash)?.focus();
    }
    if (action === 'new-booking' && patient()) void startBooking();
    if (action === 'locate') {
      const target = $('#locationStatus');
      if (!navigator.geolocation) message(target, 'Location is not supported in this browser.');
      else {
        message(target, 'Asking for your location...', false);
        navigator.geolocation.getCurrentPosition(({ coords }) => {
          if (!target.isConnected) return;
          myLocation = coords;
          renderDirectory();
          message(target, 'Sorted by distance from you.', false);
        }, () => message(target, 'Location was not allowed. Showing all clinics.'));
      }
    }
    if (action === 'close-composer') btn.closest('dialog').close();
    if (['compose','mass-compose'].includes(action) && user && !patient()) void openComposer(action === 'compose' ? 'staff' : 'all');
    if (btn.dataset.result) {
      const a = appointments.find(item => item.id === btn.dataset.result);
      if (a) {
        filterDate = a.date;
        tab = (patient() ? a.upcoming : a.status === 'booked') ? 'upcoming' : 'past';
        void navigate('appointments');
      }
    }
    if (btn.dataset.unlink) void withButton(btn, async () => {
      await api('links/unlink', { method: 'POST', data: { id: Number(btn.dataset.unlink) } });
      await navigate('links');
    });
    if (btn.dataset.attendance || btn.dataset.remind) void withButton(btn, async () => {
      const item = appointments.find(a => a.id === (btn.dataset.id || btn.dataset.remind));
      if (!item) return;
      const attempt = version;
      await api('appointments/' + item.id, { method: 'PATCH', data: btn.dataset.remind ? { action: 'remind' } :
        { action: 'attendance', value: item.attendance === btn.dataset.attendance ? '' : btn.dataset.attendance } });
      if (attempt !== version) return;
      if (btn.dataset.remind) toast('Reminder sent.');
      else await navigate('appointments', false);
    });
    if (view === 'appointments' && (btn.dataset.month || day)) {
      if (btn.dataset.month) month = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + Number(btn.dataset.month), 1));
      if (day && visit?.id) {
        visit.date = day;
        visit.time = '';
        visit.slots = null;
        void loadSlots();
      } else if (day) filterDate = day;
      renderAppointments();
      $(day ? '[data-day="' + day + '"]' : '[data-month="' + btn.dataset.month + '"]')?.focus();
    }
    if (action === 'upcoming' || action === 'past' || action === 'all' || action === 'clear-date') {
      if (action === 'clear-date') filterDate = '';
      else { tab = action; visit = null; }
      renderAppointments();
      focusHeading();
    }
    if (view === 'appointments' && visit?.id) {
      if (action === 'close-editor') {
        const id = visit.id;
        visit = null;
        renderAppointments();
        $('[data-edit="' + id + '"]')?.focus();
      } else if (action === 'commit-booking') void commitBooking(btn);
      else if (time) {
        visit.time = time;
        renderSlots();
        $('[data-time="' + time + '"]')?.focus();
      }
      return;
    }
    if (!visit || view !== 'booking') return;
    if (btn.dataset.month) {
      month = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + Number(btn.dataset.month), 1));
      renderBooking();
      ($('[data-month="' + btn.dataset.month + '"]:not(:disabled)') || $('[data-day]:not(:disabled)'))?.focus();
    }
    if (day) {
      visit.date = day;
      visit.time = '';
      visit.slots = null;
      renderBooking();
      $('[data-day="' + day + '"]').focus();
      void loadSlots();
    }
    if (time) {
      visit.time = time;
      renderSlots();
      $('[data-time="' + time + '"]')?.focus();
    }
    if (action === 'commit-booking') void commitBooking(btn);
    if (action === 'booking-next' && visit.time) {
      visit.step = 2;
      renderBooking();
      $('#bookingReason').focus();
    }
    if (action === 'booking-back') {
      if ($('#bookingReason')) visit.reason = $('#bookingReason').value;
      visit.step--;
      renderBooking();
      focusHeading();
    }
  });

  document.addEventListener('input', event => {
    if (event.target.id === 'directorySearch') {
      search = event.target.value.trim();
      renderDirectory();
    }
  });

  document.addEventListener('change', (event) => {
    if (event.target.id === 'bookingClinic' && visit) {
      visit.clinicId = Number(event.target.value);
      visit.time = '';
      visit.slots = null;
      renderBooking();
      $('#bookingClinic').focus();
      void loadSlots();
    }
  });

  document.addEventListener('submit', (event) => {
    const form = event.target;
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(form));
    if (form.id === 'clinicSearch') {
      if (!user) { toast('Sign in to search.'); return; }
      if (!fields.query.trim()) { toast('Type something to search.'); return; }
      void navigate('portal-search');
    }
    if (form.id === 'visitDetails' && visit) {
      visit.reason = fields.reason.trim();
      if (!visit.reason) {
        message($('#bookingStatus'), 'Please enter a reason for the visit.');
        return;
      }
      visit.step = 3;
      renderBooking();
      focusHeading();
    }
    const btn = $('button:not([type=button])', form) || $('button[type=submit]', form);
    if (form.id === 'loginForm' || form.id === 'signupForm') {
      const login = form.id === 'loginForm';
      const target = $(login ? '#loginMessage' : '#signupMessage');
      if (authPending || !online) return;
      if (!login && signupRole === 'admin') { message(target, 'Contact your clinic for administrator access.'); return; }
      void withButton(btn, async () => {
        authPending = true;
        syncHeader();
        message(target, '');
        const result = await api(login ? 'login' : 'signup', { method: 'POST', data: login
          ? { email: $('#loginEmail').value, password: $('#loginPassword').value, role: loginRole, remember: $('#rememberMe').checked }
          : { name: $('#signupName').value, email: $('#signupEmail').value, password: $('#signupPassword').value, role: signupRole, code: $('#staffCode').value } });
        form.reset();
        $('#loginPassword').value = '';
        $('#signupPassword').value = '';
        resetToken = '';
        setUser(result.user);
        await navigate('home');
      }, target).finally(() => { authPending = false; syncHeader(); });
    }
    if (['staffInviteForm', 'clinicNameForm', 'resetRequestForm', 'resetPasswordForm'].includes(form.id)) {
      const status = form.id === 'resetRequestForm' ? $('#resetRequestMessage') :
        form.id === 'resetPasswordForm' ? $('#resetPasswordMessage') : $('.status-text', form);
      void withButton(btn, async () => {
        if (form.id === 'staffInviteForm') {
          const { code } = await api('links/staff-invite', { method: 'POST', data: { email: fields.staffEmail } });
          message(status, tr('Invitation code') + ': ' + code, false);
        } else if (form.id === 'clinicNameForm') {
          await api('clinic', { method: 'PATCH', data: fields });
          await navigate('links', false);
          toast('Clinic name saved.');
        } else if (form.id === 'resetRequestForm') {
          await api('reset/request', { method: 'POST', data: { email: fields.email, mode: 'code' } });
          resetEmail = fields.email;
          renderReset();
          message(status, 'If an account exists, a reset code was sent.', false);
          $('#resetCode').focus();
        } else {
          if (fields.password !== fields.confirmation) throw fail('passwords_differ');
          await api('reset/confirm', { method: 'POST', data: fields });
          form.reset();
          message($('#resetRequestMessage'), '');
          message(status, '');
          await navigate('home');
          message($('#loginMessage'), 'Password reset. Please sign in.', false);
        }
      }, status);
    }
    if (form.id === 'linksForm' || form.id === 'composeForm') {
      const target = $('.status-text', form);
      void withButton(btn, async () => {
        if (form.id === 'composeForm') {
          const individual = fields.recipient.startsWith('staff:');
          const { count } = await api('messages', { method: 'POST', data: {
            group: individual ? 'individual' : fields.recipient, staffEmail: individual ? fields.recipient.slice(6) : undefined,
            message: fields.message
          } });
          if (!count) { message(target, 'No accounts found for that group.'); return; }
          form.closest('dialog').close();
          toast('Notification sent.');
        } else if (patient()) {
          await api('links/accept', { method: 'POST', data: fields });
          await navigate('links');
          toast('Clinic profile linked successfully.');
        } else {
          const { code } = await api('links/invite', { method: 'POST', data: fields });
          message(target, tr('Invitation code') + ': ' + code, false);
        }
      }, target);
    }
    if (['profileForm', 'resetRequest', 'resetConfirm'].includes(form.id)) {
      const target = $('.status-text', form);
      void withButton(btn, async () => {
        if (form.id !== 'resetRequest' && fields.newPassword !== fields.confirmPassword) throw fail('passwords_differ');
        if (form.id === 'profileForm') {
          const result = await api('profile', { method: 'PATCH', data: fields });
          user = result.user;
          $('#headerActionText').textContent = tr('Profile');
          for (const input of $$('input[type=password]', form)) input.value = '';
          message(target, 'Profile settings saved.', false);
        } else if (form.id === 'resetRequest') {
          await api('reset/request', { method: 'POST', data: fields });
          message(target, 'If an account exists, a reset link will be sent to that email address.', false);
        } else {
          await api('reset/confirm', { method: 'POST', data: { token: resetToken, password: fields.newPassword } });
          resetToken = '';
          await bootstrap();
          toast('Password reset. Please sign in.');
        }
      }, target);
    }
  });

  localize();
  window.addEventListener('online', () => { void bootstrap(); });
  window.addEventListener('offline', () => {
    online = false;
    setUser(null);
    void navigate('home', false);
  });
  void bootstrap();
})();
