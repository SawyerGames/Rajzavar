/* The Render machine may be asleep. Wait for our real JSON health endpoint,
   never for an arbitrary HTTP 200 response (Render can return an HTML page). */
(function(root){
 'use strict';
 const VERSION='2.5.0';
 const messages={
  hu:{title:'A műterem ébredezik…',checking:'Előkészítjük a vásznakat és az ecseteket.',waking:'Hamarosan beengedünk a műterembe. Egy kis türelmet!',long:'Az első indítás akár egy percig is tarthat. Automatikusan próbálkozunk.',offline:'Nincs internetkapcsolat. Várunk az újracsatlakozásra.',updating:'A játék új verziója töltődik…',cancel:'Mégsem'},
  en:{title:'The studio is waking up…',checking:'Getting the canvases and brushes ready.',waking:'The studio doors will open shortly. Please wait!',long:'The first launch can take about a minute. We keep trying automatically.',offline:'No internet connection. Waiting to reconnect.',updating:'Loading the new version of the game…',cancel:'Cancel'}
 };
 const language=lang=>messages[lang==='en'?'en':'hu'];
 function status(lang,phase){const el=document.getElementById('boot-text');if(el)el.textContent=language(lang)[phase]||language(lang).checking;}
 function show(lang,onCancel){
  const screen=document.getElementById('boot-screen');if(!screen)return;
  const title=document.getElementById('boot-title'),cancel=document.getElementById('boot-cancel');
  screen.hidden=false;if(title)title.textContent=language(lang).title;status(lang,'checking');
  if(cancel){cancel.textContent=language(lang).cancel;cancel.hidden=!onCancel;cancel.onclick=onCancel||null;}
 }
 function hide(){const screen=document.getElementById('boot-screen');if(screen)screen.hidden=true;const cancel=document.getElementById('boot-cancel');if(cancel)cancel.onclick=null;}
 const aborted=()=>Object.assign(new Error('cancelled'),{name:'AbortError'});
 async function probe(endpoint='/healthz',{signal,timeout=14000,fetcher=root.fetch.bind(root)}={}){
  if(signal?.aborted)throw aborted();
  const controller=new AbortController(),cancel=()=>controller.abort();
  signal?.addEventListener('abort',cancel,{once:true});const timer=setTimeout(cancel,timeout);
  try{
   const response=await fetcher(endpoint,{method:'GET',cache:'no-store',credentials:'omit',signal:controller.signal});
   if(!response.ok||!/(?:application\/json|\+json)/i.test(response.headers.get('content-type')||''))return null;
   const data=await response.json();
   if(data?.ok===true&&typeof data.version==='string'&&/^\d+\.\d+\.\d+$/.test(data.version))return data;
   return null;
  }catch(e){if(signal?.aborted)throw aborted();return null;}
  finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}
 }
 function delay(ms,signal){return new Promise((resolve,reject)=>{
  if(signal?.aborted){reject(aborted());return;}const cancel=()=>{clearTimeout(timer);signal?.removeEventListener('abort',cancel);reject(aborted());};
  const timer=setTimeout(()=>{signal?.removeEventListener('abort',cancel);resolve();},ms);signal?.addEventListener('abort',cancel,{once:true});
 });}
 async function wait({endpoint='/healthz',signal,onStatus=()=>{},retryMs=2300,probeFn=probe,now=Date.now}={}){
  const start=now();onStatus('checking');
  while(!signal?.aborted){
   const result=await probeFn(endpoint,{signal});
   if(signal?.aborted)throw aborted();
   if(result)return result;
   onStatus(root.navigator?.onLine===false?'offline':now()-start>=25000?'long':'waking');
   await delay(retryMs,signal);
  }
  throw aborted();
 }
 root.CPBoot={VERSION,show,hide,status,probe,wait};
})(typeof window==='undefined'?globalThis:window);
