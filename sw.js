const VERSION = '103'
const prefix = 'tipsylab-' + self.registration.scope + '-'
const cacheName = prefix + VERSION
const files = ['index.html']
const paths = files.map(file => new URL(file, self.registration.scope).href)

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(paths.map(url => new Request(url, {cache:'reload'})))))
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  url.search = ''
  if (url.href === self.registration.scope) url.pathname += 'index.html'
  if (!paths.includes(url.href)) return
  event.respondWith(caches.open(cacheName).then(async cache =>
    await cache.match(url.href) || fetch(req)))
})
