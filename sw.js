// 앱 파일을 아이패드에 저장해 두고 바로 열어요. 새 버전은 뒤에서 받아 두었다가 다음에 열 때 보여 줘요.
const VERSION = "suryeon-v2";
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/apple-touch-icon.png", "icons/icon-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!same && !font) return;               // 그 밖의 주소는 그냥 인터넷으로
  if (same && /words\.xlsx$/.test(url.pathname)) return; // 단어 엑셀은 항상 새로
  const net = caches.open(VERSION).then(c => fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }));
  e.waitUntil(net.then(() => {}, () => {}));
  e.respondWith(caches.match(req, { ignoreSearch: same }).then(hit => hit || net.catch(() => caches.match("index.html"))));  // 저장된 것 먼저, 뒤에서 새로 받기
});
