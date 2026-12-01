const install = document.querySelector('#installApp');
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredPrompt = event;
  install.hidden = false;
});
window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  install.hidden = true;
});
install.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  const prompt = deferredPrompt;
  deferredPrompt = null;
  install.hidden = true;
  try {
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'dismissed' && deferredPrompt) install.hidden = false;
  } catch {
    // The browser's install menu remains available.
  }
});
if ('serviceWorker' in navigator) {
  const update = document.querySelector('#updateApp');
  navigator.serviceWorker.register('/sw.js').then((registration) => {
    const showUpdate = () => {
      update.hidden = !(navigator.serviceWorker.controller && registration.waiting);
    };
    showUpdate();
    registration.addEventListener('updatefound', () => {
      registration.installing?.addEventListener('statechange', showUpdate);
    });
    update.addEventListener('click', () => {
      if (!registration.waiting) return;
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
      registration.waiting.postMessage('activate-update');
    });
  }).catch((error) => console.warn('Offline support could not start:', error));
}
