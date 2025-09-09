import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));

// Register service worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

// PWA install prompt
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  console.log('beforeinstallprompt fired');
  e.preventDefault();
  deferredPrompt = e;

  // Show install prompt after a delay
  setTimeout(() => {
    if (deferredPrompt) {
      showInstallPrompt();
    }
  }, 30000); // Show after 30 seconds
});

function showInstallPrompt() {
  const installPrompt = document.createElement('div');
  installPrompt.className = 'install-prompt';
  installPrompt.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between;">
      <div>
        <h4 style="margin: 0 0 4px 0; font-size: 16px;">Install AuraNet</h4>
        <p style="margin: 0; font-size: 14px; opacity: 0.9;">Add to your home screen for quick access</p>
      </div>
      <div style="display: flex; gap: 12px;">
        <button id="install-btn" style="
          background: rgba(255,255,255,0.2); 
          border: 1px solid rgba(255,255,255,0.3); 
          color: white; 
          padding: 8px 16px; 
          border-radius: 6px; 
          font-size: 14px;
          cursor: pointer;
        ">Install</button>
        <button id="dismiss-btn" style="
          background: transparent; 
          border: 1px solid rgba(255,255,255,0.3); 
          color: white; 
          padding: 8px 12px; 
          border-radius: 6px; 
          font-size: 14px;
          cursor: pointer;
        ">✕</button>
      </div>
    </div>
  `;

  document.body.appendChild(installPrompt);

  document.getElementById('install-btn').addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response to the install prompt: ${outcome}`);
      deferredPrompt = null;
    }
    installPrompt.remove();
  });

  document.getElementById('dismiss-btn').addEventListener('click', () => {
    installPrompt.remove();
  });
}

// Handle successful PWA installation
window.addEventListener('appinstalled', (evt) => {
  console.log('AuraNet was installed successfully');
});

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);