/* 指尖小铺 · 离线外壳（QA D04）
   页面/脚本走网络优先，拿不到网络就用缓存里那份；图片这类不变的文件缓存优先。
   版本号改了以后新 SW 直接接管，老缓存清掉。 */
const CACHE = 'nailgame-v20261226a';
const SHELL = ['./', './index.html', './style.css?v=20261226a', './app.js?v=20261226a', './hand.png', './nails_mask.png'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // 逐个装：某个文件 404 不要整包失败
    await Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  const isDoc = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isDoc) {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const c = await caches.open(CACHE);
        c.put('./index.html', fresh.clone()).catch(() => {});
        return fresh;
      } catch (err) {
        const c = await caches.open(CACHE);
        const hit = (await c.match('./index.html')) || (await c.match('./'));
        if (hit) return hit;
        return new Response(
          '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
          '<title>指尖小铺</title><body style="font:16px -apple-system,PingFang SC,sans-serif;background:#fbf7f3;color:#1c1815;display:flex;align-items:center;justify-content:center;height:100vh;margin:0">' +
          '<div style="text-align:center;padding:24px"><div style="font-size:15px">网络不给力，页面没取到</div>' +
          '<div style="font-size:12.5px;color:#6b5f55;margin-top:8px">连上网络后点下面重试</div>' +
          '<button onclick="location.reload()" style="margin-top:16px;padding:12px 22px;border:0;border-radius:12px;background:#1c1815;color:#fff;font-size:14px">重试</button></div></body>',
          { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
        );
      }
    })());
    return;
  }

  // 静态资源：缓存优先，后台顺手更新
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) {
      fetch(req).then((r) => { if (r && r.ok) c.put(req, r.clone()).catch(() => {}); }).catch(() => {});
      return hit;
    }
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok) c.put(req, fresh.clone()).catch(() => {});
      return fresh;
    } catch (err) {
      return new Response('', { status: 504 });
    }
  })());
});
