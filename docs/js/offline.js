// Keeps the game on the device for playing without a connection. A newer version downloads quietly and is used from the next start.
const sw = window.claude ? null : navigator.serviceWorker, say = t => { const e = document.getElementById('offline'); if (e) e.textContent = t; };
if (sw) {
  const had = await sw.getRegistration('./').catch(() => null);
  if (had?.waiting) { sw.addEventListener('controllerchange', () => location.reload(), { once: true }); had.waiting.postMessage('update'); } // nobody is playing yet, so now is the time to switch
  else {
    if (had?.active) say('Ready to play without a connection.');
    const start = () => sw.register('sw.js').then(reg => {
      if (reg.active) return; say('Saving the game for offline play…'); const w = reg.installing ?? reg.waiting; w?.addEventListener('statechange', () => { if (w.state === 'activated') say('Ready to play without a connection.'); else if (w.state === 'redundant') say('Not saved for offline play yet. It will try again next time.'); });
    }, () => { });
    // the beach first, then the copy
    const go = document.getElementById('go'), ready = () => !go.hidden; if (ready()) start(); else new MutationObserver((_, o) => { if (ready()) { o.disconnect(); start(); } }).observe(go, { attributes: true, attributeFilter: ['hidden'] });
  }
}
