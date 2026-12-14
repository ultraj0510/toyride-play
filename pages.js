(() => {
  const status = document.getElementById('offline');
  const ui = document.getElementById('ui');
  const report = text => { if (status) status.textContent = text; };
  const unavailable = () => report('オフラインの じゅんびが できなかったよ');
  if (!('serviceWorker' in navigator)) return unavailable();
  const sw = navigator.serviceWorker;
  const workerURL = new URL('sw.js', document.currentScript.src);
  const style = document.createElement('style');
  style.textContent = `
    #pagesUpdate{display:flex;align-items:center;gap:10px;margin:auto;width:max-content;max-width:96vw;
      color:#183c60;background:#fffdf4;border:4px solid white;border-radius:28px;padding:10px 16px;
      box-shadow:0 5px #28669955,0 8px 16px #17436026;font-size:clamp(15px,2.6vw,19px);
      line-height:1.3;text-align:center;pointer-events:none}
    #pagesUpdate svg{flex:none;width:40px;height:40px}
    #pagesUpdate small{display:block;font:700 13px/1.3 system-ui,sans-serif;font-variant-numeric:tabular-nums}
    #pagesUpdate progress{display:block;width:100%;height:11px;appearance:none;-webkit-appearance:none;
      border:0;border-radius:9px;overflow:hidden;margin:6px 0 3px;background:#d6e8ee}
    #pagesUpdate progress::-webkit-progress-bar{background:#d6e8ee}
    #pagesUpdate progress::-webkit-progress-value{background:#00ad86;border-radius:9px}
    #pagesUpdate progress:not([value]){background:repeating-linear-gradient(120deg,#b4eede 0 10px,#64d5b8 10px 20px)}
    #pagesUpdate button{display:none;border:0;background:#ffda49;color:inherit;pointer-events:auto;
      min-width:80px;min-height:80px;padding:0 10px;font:inherit;border-radius:24px;box-shadow:0 4px #e89218}
    #pagesUpdate.ready{padding:5px 6px 8px 12px}
    #pagesUpdate.ready button{display:block}
    #pagesUpdate.ready progress,#pagesUpdate.retry progress{display:none}
    .go #pagesUpdate{position:absolute;bottom:calc(100% + 20px);left:50%;transform:translateX(-50%)}
    #pagesUpdate.compact{position:fixed;bottom:env(safe-area-inset-bottom);left:50%;transform:translateX(-50%);
      height:18px;padding:0 6px;border:0;gap:4px;box-shadow:none;font-size:11px;white-space:nowrap}
    #pagesUpdate.compact div{display:flex;align-items:center;gap:5px}
    #pagesUpdate.compact svg{width:15px;height:15px}
    #pagesUpdate.compact progress{width:52px;height:6px;margin:0}
    #pagesUpdate.compact small{font-size:10px}
    #pagesUpdate.compact button{display:none}
    @media(max-width:480px){
      #pagesUpdate.compact progress{width:40px}
      #pagesUpdate.compact:not(.ready):not(.retry) span{display:none}
    }
    #offline[hidden]+#pagesUpdate{margin-top:18px}
    @media(max-width:460px){#pagesUpdate.ready{gap:5px;font-size:14px}#pagesUpdate.ready svg{width:26px}}
  `;
  document.head.append(style);
  const bar = document.createElement('aside');
  bar.id = 'pagesUpdate';
  bar.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor"
    stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path fill="#79dcff" d="M12 36a10 10 0 0 1-1-20 14 14 0 0 1 27 3 9 9 0 0 1-2 17Z"/>
    <path d="M24 13v16m-8-8 8 8 8-8"/></svg>
    <div><span role="status"></span><progress></progress><small></small></div>
    <button type="button">はじめる</button>`;
  const label = bar.querySelector('span');
  const meter = bar.querySelector('progress');
  const count = bar.querySelector('small');
  const button = bar.querySelector('button');
  const go = () => ui && ui.querySelector('.go');
  let reg, waiting, requested, checking = false;
  let visible = false, pendingCache;
  function place() {
    if (!visible) return;
    const home = go();
    bar.classList.toggle('compact', !!ui && !home);
    if (home) home.append(bar);
    else if (ui) ui.before(bar); // 游戏按钮在提示上层，提示不接收触摸。
    else {
      status.hidden = true;
      status.after(bar);
    }
  }
  if (ui) new MutationObserver(place).observe(ui, {childList:true});
  function hide() {
    visible = false;
    pendingCache = null;
    bar.remove();
    if (status) status.hidden = false;
  }
  function show(state, data) {
    const ready = state === 'ready' || state === 'busy';
    label.textContent = state === 'busy' ? 'ほかの がめんを とじてね'
      : ready ? 'あたらしい ばんが できたよ'
      : state === 'retry' ? 'あとで また ためすよ'
      : reg && reg.active ? 'あたらしい ばんを よみこみちゅう' : 'あそぶ じゅんびちゅう';
    bar.classList.toggle('ready', ready);
    bar.classList.toggle('retry', state === 'retry');
    bar.querySelector('svg path:last-child').setAttribute('d', ready ? 'M15 24l7 7 12-14' : 'M24 13v16m-8-8 8 8 8-8');
    if (data && data.total) {
      meter.max = data.size;
      meter.value = data.bytes;
      count.textContent = data.done + ' / ' + data.total + '　' + (data.bytes / 1e6).toFixed(1) + ' / ' + (data.size / 1e6).toFixed(1) + ' MB';
    } else {
      meter.removeAttribute('value');
      count.textContent = '';
    }
    if (!visible) {
      visible = true;
      place();
    }
  }

  function restart(destination) {
    if (!waiting || requested || (ui && !go())) return;
    requested = destination;
    waiting.postMessage('activate');
  }
  button.onclick = event => {
    event.stopPropagation();
    restart(location.href);
  };
  if (ui) ui.addEventListener('click', event => {
    if (requested) event.stopPropagation();
  }, true);
  if (status) document.addEventListener('click', event => {
    const card = event.target.closest('a');
    if (!card || !waiting) return;
    event.preventDefault();
    restart(card.href);
  });
  sw.addEventListener('controllerchange', () => {
    if (!requested) return hide();
    // WebKit 在激活结束前就通知页面，等旧缓存清理完再进入新页面。
    function enter() {
      if (waiting.state !== 'activated') return;
      waiting.removeEventListener('statechange', enter);
      if (requested === location.href) location.reload();
      else location.assign(requested);
    }
    waiting.addEventListener('statechange', enter);
    enter();
  });
  sw.addEventListener('message', event => {
    const data = event.data;
    if (!data || data.type !== 'toyride-update' || !event.source || event.source.scriptURL !== workerURL.href) return;
    if (data.state === 'busy') {
      if (requested && requested !== location.href) location.assign(requested);
      requested = null;
    } else if (event.source.state !== 'installing') return;
    // WebKit 在安装失败、缓存无人持有时会丢弃部分下载。页面保留引用直到重试完成。
    if (data.state === 'downloading' && !pendingCache) {
      pendingCache = caches.open(data.cacheName).catch(() => null);
    }
    show(data.state, data);
  });
  function offer(worker) {
    pendingCache = null;
    waiting = worker;
    show('ready');
  }
  function watch() {
    const worker = reg.installing;
    if (!worker) return;
    waiting = null;
    show('preparing');
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed' && reg.active) offer(worker);
      if (worker.state === 'redundant') {
        if (reg.waiting) offer(reg.waiting);
        else show('retry');
      }
    });
    worker.postMessage('progress');
  }
  async function refresh() {
    if (checking || document.hidden) return;
    checking = true;
    try {
      if (!reg || (!reg.active && !reg.installing)) {
        reg = await sw.register(workerURL.href, {updateViaCache:'none'});
        reg.addEventListener('updatefound', watch);
        watch();
        if (reg.waiting) offer(reg.waiting);
        sw.ready.then(() => report('オフラインでも あそべるよ'));
      }
      if (reg.active && !reg.installing && navigator.onLine) await reg.update();
    } catch {
      // 离线或检查失败时仍然可以玩已缓存的版本。
      if (!sw.controller) unavailable();
    } finally {
      checking = false;
    }
  }
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
  window.addEventListener('online', refresh);
  setInterval(refresh, 30 * 60 * 1000);
  refresh();
})();
