// A screen lock belongs to the visible document. Never persist a device request.
export function bindWakeLock(input, status, page = document, api = navigator.wakeLock) {
  if (!api?.request) {
    input.disabled = true;
    status.textContent = 'Unavailable in this browser or connection.';
    return;
  }
  let lock;
  let requestId = 0;
  async function sync() {
    const id = ++requestId;
    if (!input.checked || page.visibilityState !== 'visible') {
      status.textContent = input.checked ? 'Paused while hidden' : '';
      const previous = lock;
      lock = null;
      await previous?.release().catch(() => {});
      return;
    }
    if (lock && !lock.released) return;
    status.textContent = 'Requesting screen lock…';
    try {
      const next = await api.request('screen');
      if (id !== requestId) {
        await next.release();
        return;
      }
      lock = next;
      status.textContent = 'Active while this tab is visible.';
      next.addEventListener('release', () => {
        if (next !== lock) return;
        lock = null;
        status.textContent = 'Paused by device. Toggle to retry.';
      });
    } catch {
      if (id !== requestId) return;
      input.checked = false;
      status.textContent = 'The device declined the request. Try again when power saving is off.';
    }
  }
  input.onchange = sync;
  page.addEventListener('visibilitychange', sync);
}
