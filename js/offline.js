const status = document.getElementById('offline');
function report(ready) {
  status.textContent = ready ? 'Offline ready' : 'Offline unavailable';
  status.classList.toggle('ready', ready);
}

async function register() {
  if (!('serviceWorker' in navigator)) return report(false);
  status.textContent = 'Checking offline access…';
  const registration = await navigator.serviceWorker.register('./service-worker.js');
  const worker = registration.installing;
  worker?.addEventListener('statechange', () => {
    if (worker.state === 'redundant' && !registration.active) report(false);
  });
  const { active } = await navigator.serviceWorker.ready;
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
