(() => {
  const status = document.getElementById('offline');
  function report(text) {
    if (status) status.textContent = text;
  }
  const unavailable = () => report('オフラインの じゅんびが できなかったよ');
  if (!('serviceWorker' in navigator)) return unavailable();
  const sw = navigator.serviceWorker;
  const workerURL = new URL('sw.js', document.currentScript.src);
  let requested = false;
  sw.addEventListener('controllerchange', () => {
    if (requested) location.reload();
  });
  function offer(worker) {
    if (document.getElementById('pagesUpdate')) return;
    const bar = document.createElement('aside');
    bar.id = 'pagesUpdate';
    bar.style.cssText = 'position:fixed;z-index:9999;top:calc(env(safe-area-inset-top) + var(--offset,8px));left:50%;transform:translateX(-50%);display:flex;gap:6px';
    bar.innerHTML = '<button type="button">あたらしい ばんだよ<br>タップで よみなおす</button><button type="button">あとで</button>';
    for (const b of bar.children) {
      b.style.cssText = 'min-width:80px;min-height:80px;padding:8px;border:none;border-radius:24px;white-space:nowrap;background:#173454;color:white;font:bold 15px sans-serif;box-shadow:0 3px 8px #1234';
    }
    bar.firstChild.onclick = () => {
      if (worker.state === 'activated') return location.reload();
      requested = true;
      worker.postMessage('activate');
    };
    bar.lastChild.onclick = () => bar.remove();
    document.body.append(bar);
  }
  sw.register(workerURL.href, {updateViaCache:'none'}).then(reg => {
    function watch() {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && reg.active) offer(worker);
        if (worker.state === 'redundant' && !reg.active) unavailable();
      });
    }
    reg.addEventListener('updatefound', watch);
    watch();
    if (reg.waiting && reg.active) offer(reg.waiting);
    sw.ready.then(() => report('オフラインでも あそべるよ'));
    function refresh() {
      if (!document.hidden && navigator.onLine && !reg.installing && !reg.waiting)
        reg.update().catch(() => {}); // 联网标记不保证能访问服务器，沿用已安装版本。
    }
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('online', refresh);
    setInterval(refresh, 30 * 60 * 1000);
  }).catch(unavailable);
})();
