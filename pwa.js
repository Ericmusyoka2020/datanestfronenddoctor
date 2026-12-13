if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').catch((error) => {
      console.error('Datanest offline support could not be enabled.', error);
    });
  });
}

const isHomePage = window.location.pathname === '/' || window.location.pathname === '/index.html';
const installButton = document.querySelector('#installAppButton');
const isInstalled = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let deferredInstallPrompt = null;

if (isHomePage && installButton && !isInstalled) {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installButton.classList.remove('hidden');
  });

  installButton.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    const prompt = deferredInstallPrompt;
    deferredInstallPrompt = null;
    installButton.classList.add('hidden');
    prompt.prompt();
    await prompt.userChoice;
  });

  window.addEventListener('appinstalled', () => {
    installButton.classList.add('hidden');
  });
}