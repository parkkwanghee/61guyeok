// 화면 파일만 저장해 두고(빨리 열리게), 데이터는 항상 새로 받는다. 바꾸면 VERSION을 올린다.
// v101: 화면을 가로채지 않는다(fetch 처리 없음). PC 크롬에서 도우미가 화면을 붙잡아 남색 창에서 멈추던 일 때문 (12월 24일).
// 브라우저가 GitHub에서 바로 받으므로 Ctrl+Shift+R로 열 때와 같다. 예전 판이 남긴 저장본은 지운다.
const VERSION = 'g61-v117';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.indexOf('g61-') === 0).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
