const status = document.getElementById('offline');
function report(ready) {
  status.textContent = ready ? 'Offline ready' : 'Offline unavailable';
  status.classList.toggle('ready', ready);
}

async function register() {
  if (!window.isSecureContext || !('serviceWorker' in navigator)) return report(false);
  status.textContent = 'Checking offline access…';
  const scope = new URL('../', import.meta.url);
  const registration = await navigator.serviceWorker.register(new URL('service-worker.js', scope), {
    scope: scope.href, updateViaCache: 'none'
  });
  // A broader registration on the same origin may already be ready.
  // Only the worker belonging to this app can confirm its shell is complete.
  const active = registration.active ?? registration.waiting ?? registration.installing;
  if (!active || registration.scope !== scope.href) return report(false);
  if (active.state !== 'activated') {
    await new Promise((resolve, reject) => {
      function check() {
        if (active.state !== 'activated' && active.state !== 'redundant') return;
        active.removeEventListener('statechange', check);
        if (active.state === 'activated') resolve();
        else reject(new Error('Worker installation failed'));
      }
      active.addEventListener('statechange', check);
      check();
    });
  }
  const channel = new MessageChannel();
  const timeout = setTimeout(() => report(false), 8000);
  channel.port1.onmessage = event => {
    clearTimeout(timeout);
    report(event.data === true);
    channel.port1.close();
  };
  active.postMessage('check-cache', [channel.port2]);
}
register().catch(() => report(false));
