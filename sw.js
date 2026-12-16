/* 렉시오 365 서비스 워커 v1.5.6 — 앱 화면과 교과서 표지만 저장해 두고, 서버(앱스 스크립트) 요청은 저장하지 않아요. */
const CACHE = 'lexio-1.17.0';
const COVERS = ['art', 'eng', 'kor-1a', 'kor-1b', 'kor-2a', 'kor-2b', 'math-1', 'math-2', 'mathw-1', 'mathw-2', 'moral', 'music', 'pe', 'prac', 'sci-1', 'sci-2', 'scibook-1', 'scibook-2', 'soc-1', 'soc-2', 'socatlas'].map((n) => `covers/${n}.jpg`);
const FILES = ['./', 'index.html', 'app.js', 'geo-data.js', 'tools-more.js', 'tools-plus.js', 'tools.js', 'render.js', 'sample-lesson.js', 'lesson-data.js', 'guide-pages.js', 'guide-units.js', 'guide-lessons.js', 'lesson-extra.js', 'manifest.webmanifest', 'templates/earth-cover.jpg', 'templates/clean-blue.svg', 'templates/soft-green.svg', 'templates/line-orange.svg', 'icon.svg', 'icon-192.png', 'icon-512.png', ...COVERS];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== 'lexio-font').map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // 1.9.0: 글꼴(구글 폰트)은 한 번 받으면 저장해 두고, 인터넷이 끊겨도 같은 글꼴로 보여 줘요
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('lexio-font').then((c) => c.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (u.origin !== location.origin || u.pathname.indexOf('/dev/') >= 0) return; // 1.11.0: 점검용 파일(dev/)은 저장하지 않아요
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); // 1.5.6: 늘 새 파일을 먼저 받아요
});
