if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').catch((error) => {
      console.error('Datanest offline support could not be enabled.', error);
    });
  });
}

const isHomePage = window.location.pathname === '/' || window.location.pathname === '/index.html';
const installButton = document.querySelector('#installAppButton');
const installMessage = document.querySelector('#installAppMessage');
const isInstalled = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let deferredInstallPrompt = null;

if (isHomePage && installButton && installMessage && !isInstalled) {
  installButton.classList.remove('hidden');

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
  });

  installButton.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (choice.outcome === 'accepted') installButton.classList.add('hidden');
      return;
    }

    const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    installMessage.textContent = isAppleMobile
      ? 'In Safari, tap Share, then choose Add to Home Screen.'
      : 'Open your browser menu and choose Install app or Add to Home screen.';
    installMessage.classList.remove('hidden');
  });

  window.addEventListener('appinstalled', () => {
    installButton.classList.add('hidden');
    installMessage.classList.add('hidden');
  });
}