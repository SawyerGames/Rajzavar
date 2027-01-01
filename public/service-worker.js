'use strict';
// A warm local shell is served immediately, even when Render is waking up.
// The app's own startup screen checks the real health endpoint over the network.
const APP_VERSION='2.6.0';
const VERSION='crazy-painter-v'+APP_VERSION;
const CORE=['/','/boot.css?v=26','/boot.js?v=26','/style.css?v=26','/scanner.js?v=26','/sounds.js?v=26','/app.js?v=26','/quotes.js?v=26','/salon.js?v=26','/poster.js?v=26','/salon.css?v=26','/assets/lora-bold.ttf','/assets/medals-v26.webp','/manifest.webmanifest','/assets/logo.webp','/assets/home.webp','/assets/start.webp','/assets/button.webp','/assets/settings.webp','/assets/icon-192.png','/assets/icon-512.png','/assets/player.webp','/assets/book.webp','/assets/patron-talk.webp','/assets/patron-happy.webp','/assets/patron-thinking.webp','/assets/patron-unhappy.webp','/assets/patron-angry.webp'];
const expectedVersion=r=>r?.headers.get('X-Crazy-Painter-Version');
const validGame=(r,version)=>r?.ok&&expectedVersion(r)===version;
const validShell=r=>r?.ok&&/^\d+\.\d+\.\d+$/.test(expectedVersion(r)||'')&&/text\/html/i.test(r.headers.get('Content-Type')||'');
const CACHE_PREFIX='crazy-painter-v';

// All essential files must be our own version before activating a new cache.
async function installShell(){
 const cache=await caches.open(VERSION);
 const files=await Promise.all(CORE.map(async p=>{
  const response=await fetch(p,{cache:'reload'});
  if(!validGame(response,APP_VERSION))throw new Error('Studio not ready: '+p);
  return [p,response];
 }));
 await Promise.all(files.map(([p,r])=>cache.put(p,r)));
 await self.skipWaiting();
}
self.addEventListener('install',event=>event.waitUntil(installShell()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(CACHE_PREFIX)&&key!==VERSION)await caches.delete(key);
 await self.clients.claim();
})()));

// Last-resort screen if the user cleared the cache while the server is asleep.
// No externally fetched resource is necessary for this fallback.
function fallback(){
 return new Response(`<!doctype html><html lang="hu"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Crazy Painter</title><style>html,body{height:100%;margin:0}body{display:grid;place-items:center;background:radial-gradient(ellipse,#f5e1bd,#bf966a);color:#542b20;font-family:Georgia,serif;text-align:center}main{max-width:330px;padding:24px}.brush{font-size:64px;animation:b 1.4s infinite alternate}h1{font-size:2rem}p{line-height:1.5}@keyframes b{to{transform:translateY(-9px) rotate(-8deg)}}@media(prefers-reduced-motion:reduce){.brush{animation:none}}</style><main><div class="brush">🎨</div><h1>Crazy Painter</h1><p>A műterem ébredezik…<br>Egy kis türelmet, a játék automatikusan elindul.</p><small>SawyerGames</small></main><script>async function wake(){try{const r=await fetch('/healthz',{cache:'no-store'});if(r.ok&&r.headers.get('content-type')?.includes('application/json')&&(await r.json()).ok===true){location.reload();return}}catch{}setTimeout(wake,2500)}wake()</script></html>`,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
async function liveNavigation(request){
 // If cached content is unavailable, or a verified server version has changed,
 // prefer the true game document; never accept Render's intermediary HTML.
 const cache=await caches.open(VERSION),cached=await cache.match('/');
 const url=new URL(request.url),update=url.searchParams.get('update');
 if(cached&&(!update||update===APP_VERSION))return cached;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
 try{
  const result=await fetch(request,{cache:'no-store',signal:controller.signal});
  if(validShell(result)){
   if(expectedVersion(result)===APP_VERSION)await cache.put('/',result.clone());
   return result;
  }
 }catch{}finally{clearTimeout(timer);}
 return cached||fallback();
}
async function coreAsset(request){
 const cache=await caches.open(VERSION),cached=await cache.match(request);if(cached)return cached;
 try{const response=await fetch(request);if(validGame(response,APP_VERSION)){await cache.put(request,response.clone());return response;}if(response.ok&&expectedVersion(response))return response;}catch{}
 // Never cache or run an HTML error response as a stylesheet or script.
 return new Response('',{status:503,headers:{'Cache-Control':'no-store'}});
}
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(u.origin!==location.origin||r.method!=='GET'||u.pathname.startsWith('/api/')||u.pathname==='/healthz'||u.pathname.endsWith('.mp3'))return;
 if(r.mode==='navigate'&&(u.pathname==='/'||u.pathname==='/index.html'))event.respondWith(liveNavigation(r));
 else if(CORE.includes(u.pathname+u.search))event.respondWith(coreAsset(r));
});
