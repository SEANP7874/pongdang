const CACHE = 'pongdang-v7';
const FILES = [
  '/pongdang/',
  '/pongdang/index.html',
  '/pongdang/manifest.json',
  '/pongdang/icon192.png',
  '/pongdang/icon512.png',
  '/pongdang/fonts/ko-t.woff2?v=7',
  '/pongdang/fonts/ko-b.woff2?v=7',
  '/pongdang/fonts/en-t.woff2?v=7'
];

// 설치: 파일 캐시 저장
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(FILES))
  );
  self.skipWaiting();
});

// 활성화: 구버전 캐시 삭제
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// 요청 가로채기: 네트워크 우선(항상 최신 버전), 오프라인이면 캐시
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request))
  );
});
