const VERSION='crazy-painter-v2.0.0';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key!==VERSION)await caches.delete(key);await self.clients.claim();})()));
// The game requires the server. Never cache room data or drawings.
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(url.origin!==location.origin||event.request.method!=='GET'||url.pathname.startsWith('/api/'))return;
 if(event.request.mode==='navigate')event.respondWith(fetch(event.request).catch(()=>new Response('<html lang="hu"><meta name="viewport" content="width=device-width"><body><h2>Crazy Painter</h2><p>Internetkapcsolat szükséges a játékhoz. / Connect to the internet to play.</p><button onclick="location.reload()">Újra / Retry</button></body></html>',{headers:{'Content-Type':'text/html; charset=utf-8'}})));});
