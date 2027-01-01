const prefix='reverie-pwa-',version=prefix+'0.7.0'
const files=['cut.js','studio.js','atlas0.webp','atlas1.webp','atlas2.webp','atlas3.webp','atlas4.webp','index.html','app.js','pwa.js','manifest.webmanifest','icons/180.png','icons/192.png','icons/512.png','icons/icon.svg','photos.webp']
const url=path=>new URL(path,self.registration.scope).href
const staticFiles=new Set(files.map(url))
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(files.map(path=>new Request(url(path),{cache:'reload'})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 let u=new URL(e.request.url)
 u.search='';u.hash=''
 const key=u.href===url('./')?url('index.html'):u.href
 if(!staticFiles.has(key))return
 e.respondWith((async()=>{
 const cache=await caches.open(version)
 const hit=await cache.match(key)
 if(hit)return hit
 const response=await fetch(key)
 if(response.ok)await cache.put(key,response.clone())
 return response
 })())
})
self.addEventListener('message',event=>{
 if(event.data==='REVERIE_VERSION')event.ports[0]?.postMessage(version.slice(prefix.length))
 if(event.data==='REVERIE_APPLY')event.waitUntil(self.skipWaiting())
})
