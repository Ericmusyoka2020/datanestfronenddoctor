if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').catch((error) => {
      console.error('Datanest offline support could not be enabled.', error);
    });
  });
}

const isHomePage = window.location.pathname === '/' || window.location.pathname === '/index.html';
const installDialog = document.querySelector('#installPrompt');
const installButton = document.querySelector('#installAppButton');
const dismissButton = document.querySelector('#dismissInstallPrompt');
const installMessage = document.querySelector('#installPromptMessage');
const isInstalled = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let deferredInstallPrompt = null;
let showingInstallInstructions = false;

if (isHomePage && installDialog && !isInstalled && !sessionStorage.getItem('datanest-install-dismissed')) {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
  });

  installButton.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      installDialog.close();
      return;
    }

    if (showingInstallInstructions) {
      installDialog.close();
      return;
    }

    const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    installMessage.textContent = isAppleMobile
      ? 'In Safari, tap Share, then choose Add to Home Screen.'
      : 'Open your browser menu and choose Install app or Add to Home screen.';
    installButton.textContent = 'Close';
    showingInstallInstructions = true;
  });

  dismissButton.addEventListener('click', () => {
    sessionStorage.setItem('datanest-install-dismissed', 'true');
    installDialog.close();
  });

  installDialog.addEventListener('cancel', () => {
    sessionStorage.setItem('datanest-install-dismissed', 'true');
  });

  window.addEventListener('appinstalled', () => installDialog.close());

  window.setTimeout(() => {
    if (!installDialog.open) installDialog.showModal();
  }, 700);
}