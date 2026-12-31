const version = "20261231-horizon-3"
const resources = [
  "atmosphere.js", "celestial-engine.js", "assets/epoch.mp3", "assets/valley-02.webp", "assets/valley-03.webp", "assets/valley-04.webp", "assets/valley-05.webp", "assets/valley-06.webp", "assets/valley-07.webp", "assets/valley-08.webp", "assets/valley-09.webp", "assets/valley-10.webp", "assets/valley-11.webp",
  "helios.js", "assets/valley-12.webp", "assets/valley-01.webp",
  "index.html",
  "nexus.html",
  "manifest.webmanifest",
  "style.css",
  "guide.css",
  "aeon.css",
  "celestial.css",
  "aeon.js", "work.js", "work-core.js", "work.css",
  "work-view.js",
  "connections.js",
  "releases.js",
  "dawn.js",
  "medals.js",
  "signature.js",
  "signature.html",
  "signature-flow.js",
  "evolution.html",
  "film.js",
  "cookbook.js", "cookbook.css",
  "rest-core.js", "rest.js", "rest-album.js", "rest-vinyl.js", "rest.css",
  "assets/haven.webp", "assets/vinyl.webp", "assets/trio.webp",
  "cinema.js", "cinema.css",
  "archive.js",
  "timeline-link.js",
  "link-book.js",
  "link-recap.js",
  "core.js",
  "guide.js",
  "hints.js",
  "rhythm.js",
  "emblems.js",
  "engine.js",
  "main.js",
  "rules.js",
  "space.js",
  "cosmos.js", "aurora.js", "stardust.js", "optics.js", "nexus-demo.js", "nexus-demo.html",
  "ui.js",
  "visual.js",
  "assets/Manrope_400Regular.ttf",
  "assets/Manrope_700Bold.ttf",
  "assets/aeon.svg",
  "assets/mark.svg",
  "assets/dial.svg",
  "assets/engraving.svg",
  "assets/meridians.svg",
  "assets/link-orbit.svg",
  "assets/horizon-0-0.webp",
  "assets/horizon-0-1.webp",
  "assets/horizon-0-2.webp",
  "assets/horizon-0-3.webp",
  "assets/horizon-1-0.webp",
  "assets/horizon-1-1.webp",
  "assets/horizon-1-2.webp",
  "assets/horizon-1-3.webp",
  "assets/horizon-2-0.webp",
  "assets/horizon-2-1.webp",
  "assets/horizon-2-2.webp",
  "assets/horizon-2-3.webp",
  "assets/horizon-3-0.webp",
  "assets/horizon-3-1.webp",
  "assets/horizon-3-2.webp",
  "assets/horizon-3-3.webp",
  "assets/athletics.webp",
  "assets/work.webp",
  "assets/learn.webp",
  "assets/art.webp",
  "assets/money.webp",
  "assets/media.webp",
  "assets/home.webp",
  "assets/rest.webp",
  "assets/veil.webp",
  "assets/sky.webp",
  "assets/gas.webp",
  "assets/dawn.webp",
  "assets/optics.webp",
  "assets/phases.webp",
  "assets/spiral.webp",
  "assets/icon-180.png",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "offline.js"
]
// Version and resource allowlist are prepended by build-app.mjs.
// Only handle this application's files, even on a shared Pages host.
const base = self.registration.scope
const prefix = 'aeon-offline:' + base + ':'
const cacheName = prefix + version
const allowed = new Set(resources.map(path => new URL(path,base).href))

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll([...allowed].map(url => new Request(url, {cache:'reload'})))
  })())
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(key => key.startsWith(prefix) && key !== cacheName)
    await Promise.all(old.map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(base)) return
  const url = new URL(request.url)
  url.search = ''
  url.hash = ''
  const key = url.href === base ? base + 'index.html' : url.href
  if (!allowed.has(key)) return
  event.respondWith(caches.open(cacheName).then(cache => cache.match(key))
    .catch(() => undefined).then(async cached => {
      if (!cached) return fetch(request)
      const range = request.headers.get('range')
      if (!range || key !== base + 'assets/epoch.mp3') return cached
      const match = /^bytes=(\d*)-(\d*)$/i.exec(range)
      if (!match || !(match[1] || match[2])) return cached
      const blob = await cached.blob()
      const size = blob.size
      const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
      const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1
      if (start > end) return new Response(null, {status:416, headers:{'Content-Range':'bytes */'+size}})
      return new Response(blob.slice(start,end+1),{status:206,headers:{
        'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(end-start+1),
        'Content-Range':'bytes '+start+'-'+end+'/'+size
      }})
    }))
})

// Activate early only after an explicit user action.
self.addEventListener('message', event=>{
  if(event.data==='AEON_ACTIVATE')event.waitUntil(self.skipWaiting())
})
