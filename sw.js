// 화면 파일만 저장해 두고(빨리 열리게), 데이터는 항상 새로 받는다. 바꾸면 VERSION을 올린다.
const VERSION = 'g61-v100';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // 구글 데이터 요청은 건드리지 않음
  // 화면 파일: 새 것을 먼저 받고, 안 되면 저장본
  // cache:'no-cache' → GitHub 쪽 10분 브라우저 캐시를 건너뛰고 항상 서버에 확인
  // 새 판을 올린 직후나 인터넷이 느릴 때 응답이 오래 걸리면 앱이 남색 바탕에서 멈춘 듯 보인다.
  // 그래서 4초 안에 안 오거나 오류 응답(404 등)이면 저장본을 보여 주고, 제대로 받은 것만 저장한다(새 판은 다음에 열 때 보인다)
  const nav = e.request.mode === 'navigate', saved = () => caches.match(e.request, { ignoreSearch: nav }).then((c) => c || (nav ? caches.match('./') : c));
  const net = fetch(e.request, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(VERSION).then((c) => c.put(e.request, copy))); return r; }
    return saved().then((c) => c || r);
  });
  const late = new Promise((ok) => setTimeout(ok, 4000)).then(saved).then((c) => c || net);
  e.waitUntil(net.catch(() => {}));
  e.respondWith(Promise.race([net, late]).catch(() => saved().then((c) => c || net)));
});
