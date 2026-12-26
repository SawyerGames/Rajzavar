import {mountScanner} from './scanner.js';
const $=s=>document.querySelector(s), app=$('#app');
const avatars=['🎨','🖌️','✏️','🖍️','🧑‍🎨','🖼️','🐈','👑'];
const apiBase=(window.FESTOMUHELY_API||'').replace(/\/$/,'');
const sessionKey='festomuhely-session-v1';
let session=null,state=null,phaseKey='',clockOffset=0,pollTimer,scannerCleanup,busy=false,notifyTimer,viewMode='game',requestSerial=0,lastApplied=0;
let savedName=sessionStorage.getItem('festomuhely-name')||'',savedAvatar=0;
try{session=JSON.parse(sessionStorage.getItem(sessionKey));}catch{}
const inviteCode=new URLSearchParams(location.search).get('room')||'';
function safe(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function notify(text){const el=$('#toast');el.textContent=text;el.hidden=false;clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>el.hidden=true,4200);}
function connection(ok){const el=$('#connection');el.className='connection '+(ok?'online':'offline');el.innerHTML='<i></i> '+(ok?'Online':'Kapcsolati hiba');}
async function request(path,method='GET',data=null,token=session?.token){
  const opts={method,headers:{},cache:'no-store'};if(token)opts.headers.Authorization='Bearer '+token;if(data!==null){opts.headers['Content-Type']='application/json';opts.body=JSON.stringify(data);}
  const res=await fetch(apiBase+'/api'+path,opts);let value;try{value=await res.json();}catch{throw Error('A többjátékos szerver nem elérhető.');}if(!res.ok){const e=new Error(value.error||'Hiba történt.');e.status=res.status;throw e;}return value;
}
const el=id=>document.getElementById(id);
function saveSession(value){session=value;if(value)sessionStorage.setItem(sessionKey,JSON.stringify(value));else sessionStorage.removeItem(sessionKey);}
function clearGame(){if(scannerCleanup){scannerCleanup();scannerCleanup=null;}state=null;phaseKey='';viewMode='game';saveSession(null);requestSerial++;lastApplied=requestSerial;home();}
function setState(next,serial=++requestSerial){
  if(serial<lastApplied)return;
  lastApplied=serial;state=next;clockOffset=next.serverNow-Date.now();connection(true);
  if(viewMode==='gallery')return;
  render();
}
async function join(create){
  if(busy)return;
  const name=el('name').value.trim(),code=el('code').value.trim();const avatar=Number(el('avatar').value);
  if(!name){notify('Add meg a neved!');return;}if(!create&&!/^\d{6}$/.test(code)){notify('Add meg a hatjegyű szobakódot!');return;}
  savedName=name;savedAvatar=avatar;sessionStorage.setItem('festomuhely-name',name);busy=true;
  el('create').disabled=true;el('join').disabled=true;
  try{const response=await request(create?'/rooms':'/rooms/'+code+'/join','POST',{name,avatar},null);saveSession({code:response.code,token:response.token});viewMode='game';phaseKey='';setState(response.state);}
  catch(e){notify(e.message);connection(false);}finally{busy=false;if(el('create'))el('create').disabled=false;if(el('join'))el('join').disabled=false;}
}
async function act(type,data={}){
  if(!session)throw Error('Nincs aktív szoba.');
  const serial=++requestSerial;const s=session;
  const next=await request('/rooms/'+s.code+'/action','POST',{type,...data},s.token);
  if(s!==session)return;
  if(type==='leave'){clearGame();return;}
  setState(next,serial);
}
async function runAction(type,data={}){if(busy)return;busy=true;try{await act(type,data);}catch(e){notify(e.message);}finally{busy=false;}}
async function poll(){
  if(!session){try{await request('/health','GET',null,null);connection(true);}catch{connection(false);}return;}
  const s=session,serial=++requestSerial;
  try{const next=await request('/rooms/'+s.code+'/state','GET',null,s.token);if(s===session)setState(next,serial);}
  catch(e){if(s!==session)return;connection(false);if([401,403,404].includes(e.status)){notify(e.message);clearGame();}}
}
function home(){
  app.innerHTML=`<section class="hero"><div><div class="kicker">SawyerGames</div><h1>Rajzolj külön.<br>Alkossatok együtt.</h1><p>Egy megrendelés, több művész és harminc másodperc. Vajon mi sül ki belőle?</p></div><img src="./cover.png" alt="Négy részre osztott macskarajz"></section>
  <section class="panel"><h2>Kezdődjön a festés!</h2><div class="stack"><div><label class="input-label" for="name">Játékosneved</label><div class="row"><input id="name" maxlength="24" autocomplete="nickname" placeholder="pl. Tamás" value="${safe(savedName)}"><select id="avatar" aria-label="Profilkép" style="width:72px">${avatars.map((a,i)=>`<option value="${i}" ${i===savedAvatar?'selected':''}>${a}</option>`).join('')}</select></div></div>
  <button class="button primary full" id="create">+ Új műhely létrehozása</button><div class="row" style="color:var(--muted);justify-content:center;font-size:12px">vagy csatlakozz a barátaidhoz</div>
  <div class="row"><input id="code" class="code-input" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="Szobakód" value="${safe(inviteCode)}" aria-label="Hatjegyű szobakód"><button class="button" id="join">Csatlakozás</button></div></div></section>
  <div class="steps"><div class="step"><b>01</b>Kapj egy titkos képrészletet</div><div class="step"><b>02</b>Rajzolj papírra 30 mp alatt</div><div class="step"><b>03</b>Szereljétek össze a művet</div></div>
  <section class="panel compact"><div class="row between"><div><strong>Telepítés telefonra</strong><p class="muted" style="margin:3px 0;font-size:12px">Android: böngésző menüje · iPhone: Megosztás → Főképernyőhöz adás.</p></div><button id="install" class="button small ghost" hidden>Telepítés</button></div></section>`;
  el('create').onclick=()=>join(true);el('join').onclick=()=>join(false);el('code').oninput=e=>e.target.value=e.target.value.replace(/\D/g,'');el('name').addEventListener('keydown',e=>{if(e.key==='Enter')join(!!(!el('code').value));});if(installPrompt){el('install').hidden=false;el('install').onclick=install;}
}
function stats(){return `<div class="stats"><div class="stat"><strong style="color:#d95445">${'♥'.repeat(state.lives)}${'♡'.repeat(3-state.lives)}</strong><span>Életek</span></div><div class="stat"><strong>${state.coins.toLocaleString('hu')}</strong><span>Arany</span></div><div class="stat"><strong>${state.level}.</strong><span>Szint</span></div></div>`;}
function title(text,sub=''){return `<div class="row between"><div><div class="kicker">${state.phase==='lobby'?'Váróterem':state.round+'. megrendelés'}</div><h1>${text}</h1></div><button class="button ghost small" data-leave>‑ Kilépés</button></div>${sub?`<p class="muted">${sub}</p>`:''}`;}
function players(){return state.players.map(p=>`<div class="player"><span class="avatar">${avatars[p.avatar]||avatars[0]}</span><span class="name">${safe(p.name)}${p.id===state.me?' (te)':''}${p.id===state.hostId?' <span title="Szobavezető">♛</span>':''}</span><span class="status ${p.ready||p.submitted?'ok':''}">${p.submitted?'Feltöltve':p.ready?'Kész':'Várakozik'}</span>${state.phase==='lobby'&&state.me===state.hostId&&p.id!==state.me?`<button class="button ghost small warn" data-kick="${p.id}" aria-label="Játékos eltávolítása">×</button>`:''}</div>`).join('');}
function customer(){return `<div class="customer"><span class="customer-icon">${state.patron?.icon||'🎩'}</span><div><h2 style="margin-bottom:5px">${safe(state.patron?.name||'Megrendelő')}</h2><p class="muted" style="margin:0">„${safe(state.patron?.line)}”</p></div></div>`;}
function timer(label){return `<div class="panel compact"><div class="timer-wrap"><div><div class="kicker">${label}</div><div class="timer" id="timer">00:00</div></div><span class="status" id="progress-label"></span></div><div class="meter"><div id="timebar" style="width:100%"></div></div></div>`;}
function me(){return state.players.find(p=>p.id===state.me);}
function readyBtn(label){return `<button class="button primary full" data-ready ${me()?.ready?'disabled':''}>${me()?.ready?'Várakozás a többiekre…':label}</button>`;}
function render(){
  if(!state)return;
  const s=state;
  const key=s.phase==='scan'?s.phase+':'+s.round+':'+s.submitted:JSON.stringify([s.phase,s.round,s.players.map(p=>[p.id,p.ready,p.submitted]),s.lives,s.coins,s.hostId,s.result?.score,s.endReason]);
  if(key===phaseKey){updateTimer();return;}
  phaseKey=key;
  if(scannerCleanup){scannerCleanup();scannerCleanup=null;}
  if(s.phase==='lobby'){
    const canStart=s.players.length>=2&&s.players.every(p=>p.ready)&&s.hostId===s.me;
    app.innerHTML=title('A ti műhelyetek','Oszd meg a kódot a többiekkel. Minimum 2, maximum 8 játékos.')+`<section class="room-share"><div class="kicker">Szobakód</div><div class="room-code">${s.code}</div><div class="grid2" style="margin-top:12px"><button class="button small" id="copy-code">Kód másolása</button><button class="button small secondary" id="share-room">Meghívó megosztása</button></div></section><section class="panel"><div class="row between"><h2>Játékosok</h2><span class="status">${s.players.length}/8</span></div>${players()}</section><div class="panel stack">${readyBtn('Készen állok')}${s.me===s.hostId?`<button class="button full" id="start" ${canStart?'':'disabled'}>Játék indítása</button>`:'<p class="muted center" style="margin:4px 0">A szobavezető indítja a játékot.</p>'}</div>`;
    el('copy-code').onclick=()=>copy(s.code);
    el('share-room').onclick=async()=>{const url=new URL(location.href);url.searchParams.set('room',s.code);url.hash='';try{if(navigator.share)await navigator.share({title:'Festőműhely',text:'Csatlakozz a műhelyünkhöz! Kód: '+s.code,url:url.href});else await copy(url.href);}catch(e){if(e.name!=='AbortError')notify('Megosztás nem sikerült.');}};
    if(el('start'))el('start').onclick=()=>runAction('start');
  }else if(s.phase==='prepare'){
    const ratio=s.aspect?s.aspect.w/s.aspect.h:1;
    app.innerHTML=stats()+title('Új megrendelés')+`<div class="panel">${customer()}</div><div class="panel"><h2>Készítsd elő a papírt!</h2><p class="muted">Jelölj ki ekkora arányú, üres téglalapot. A teljes területet rajzold és olvasd be.</p><div style="width:min(100%,${Math.round(Math.min(300,190*ratio))}px);aspect-ratio:${s.aspect?.w||1}/${s.aspect?.h||1};margin:12px auto;border:2px dashed #b1aa91;background:#fff;border-radius:3px"></div><p class="notice">Fehér papír, fekete toll vagy ceruza. Ne nézd mások részletét!</p>${readyBtn('Papír előkészítve')}</div><div class="panel">${players()}</div>`;
  }else if(s.phase==='countdown'){
    app.innerHTML=stats()+title('Készülj fel!')+'<section class="panel center"><p>Mindjárt megjelenik a titkos képrészleted.</p>'+timer('Rajt')+'</section>';
  }else if(s.phase==='draw'){
    app.innerHTML=title('Rajzolj!','Mások képét ne nézd meg.')+timer('Rajzolási idő')+`<div class="drawing-card">${s.fragment?`<img src="${s.fragment}" alt="A saját titkos képrészleted">`:'<p>Kép betöltése…</p>'}</div><p class="notice">A papír teljes kijelölt területére rajzolj, tartsd meg a képarányt!</p>`;
  }else if(s.phase==='scan'){
    app.innerHTML=title('Tedd le a ceruzát!','Olvasd be az elkészült rajzrészletedet.')+timer('Szkennelési idő')+`<section class="panel">${s.submitted?'<div class="center"><h2>✓ Rajz feltöltve</h2><p class="muted">Várjuk a többi művészt.</p></div>':'<div id="scanner"></div>'}</section><p class="notice">A papír teljes kijelölt rajzterületét fényképezd le, ne csak a megrajzolt vonalakat.</p>`;
    if(!s.submitted&&el('scanner')&&s.aspect){scannerCleanup=mountScanner(el('scanner'),s.aspect,async raster=>{await act('submit',{round:s.round,raster});},notify);}
  }else if(s.phase==='reveal'){
    app.innerHTML=title('Elkészült a mű!')+`<div class="drawing-card"><img src="${s.result.drawing}" alt="Közös alkotás"></div><p class="center muted">Az eredeti megrendelés mindjárt megjelenik.</p>`+timer('Leleplezés');
  }else if(s.phase==='result'){
    const r=s.result;const reaction=r.score<20?['Felháborodott','Ez festmény vagy katasztrófa?']:r.score<40?['Mérges','Biztosan nem ezt rendeltem!']:r.score<60?['Csalódott','Legalább megpróbálták…']:r.score<80?['Elégedett','Egész elfogadható munka!']:r.score<95?['Lenyűgözött','Igazi tehetségek!']:['Elragadtatott','Ez egy valódi mestermű!'];
    app.innerHTML=stats()+title('Íme az eredmény!')+`<div class="panel"><div class="comparison"><figure><img src="${r.original}" alt="Eredeti"><figcaption>Eredeti • ${safe(r.title)}</figcaption></figure><figure><img src="${r.drawing}" alt="A csapat rajza"><figcaption>A művetek</figcaption></figure></div></div><div class="panel center"><div class="kicker">Megrendelő elégedettsége</div><div class="score ${r.success?'':'fail'}">${r.score}<small>/100</small></div><h2>${reaction[0]}</h2><div class="customer" style="justify-content:center"><span class="customer-icon">${r.patron.icon}</span><div style="text-align:left"><strong>${safe(r.patron.name)}</strong><p class="muted" style="margin:3px 0">„${reaction[1]}”</p></div></div><p class="notice" style="margin-top:15px">${r.success?'+ '+r.earned+' arany':'−1 élet'}${r.lifeChange===1?' · +1 élet':''}</p><p class="muted" style="font-size:11px">Kísérleti képhasonlósági pontozás, nem AI.</p><details style="text-align:left"><summary style="font-size:13px;font-weight:750;cursor:pointer">Pontszám részletei</summary><div style="font-size:13px;margin-top:8px">Felismerhetőség (becslés): ${r.breakdown.recognition}/30<br>Formák: ${r.breakdown.forms}/25<br>Arányok és elhelyezkedés: ${r.breakdown.position}/20<br>Illeszkedés: ${r.breakdown.seams}/15<br>Részletek: ${r.breakdown.details}/10</div></details><details style="text-align:left;margin-top:9px"><summary style="font-size:13px;font-weight:750;cursor:pointer">A részletek alkotói</summary><div style="position:relative;aspect-ratio:1;margin-top:8px;background:#fff;border-radius:8px;overflow:hidden"><img src="${r.drawing}" alt="Közös alkotás" style="display:block;width:100%;height:100%;">${r.players.map(p=>`<div style="position:absolute;left:${p.tile.x/480*100}%;top:${p.tile.y/480*100}%;width:${p.tile.w/480*100}%;height:${p.tile.h/480*100}%;border:1px dashed #dd6248;display:flex;align-items:flex-end;justify-content:center;overflow:hidden"><span style="font-size:10px;background:#193c39;color:white;padding:2px 4px;max-width:100%;text-overflow:ellipsis;overflow:hidden;white-space:nowrap">${safe(p.name)}${p.submitted?"":" · üres"}</span></div>`).join("")}</div></details></div><div class="panel stack">${readyBtn(s.lives?'Következő megrendelés':'Eredmények összesítése')}<div class="grid2"><button class="button secondary" id="save-art">Kép mentése</button><button class="button ghost" id="gallery">Galéria</button></div></div>`;
    el('save-art').onclick=()=>saveComparison(r);el('gallery').onclick=gallery;
  }else if(s.phase==='over'){
    const avg=s.history.length?Math.round(s.history.reduce((a,r)=>a+r.score,0)/s.history.length):0;
    app.innerHTML=title('A műhely bezárt!')+`<div class="panel center"><div style="font-size:52px">🏆</div><p class="muted">${safe(s.endReason)}</p><div class="score">${s.coins.toLocaleString('hu')}</div><p>Összes aranyérme</p><div class="stats"><div class="stat"><strong>${s.successes}</strong><span>Sikeres</span></div><div class="stat"><strong>${s.failures}</strong><span>Sikertelen</span></div><div class="stat"><strong>${avg}</strong><span>Átlagpont</span></div></div></div><div class="panel stack"><button class="button" id="gallery">A műhely galériája</button>${s.me===s.hostId&&s.players.length>=2?'<button class="button primary" id="restart">Új játék</button>':''}</div>`;
    el('gallery').onclick=gallery;if(el('restart'))el('restart').onclick=()=>runAction('restart');
  }
  app.querySelectorAll('[data-leave]').forEach(b=>b.onclick=()=>{if(confirm('Biztosan kilépsz a műhelyből?'))runAction('leave');});
  app.querySelectorAll('[data-ready]').forEach(b=>b.onclick=()=>runAction('ready',{ready:true}));
  app.querySelectorAll('[data-kick]').forEach(b=>b.onclick=()=>runAction('kick',{id:b.dataset.kick}));
  updateTimer();
}
function updateTimer(){
  if(!state||!state.deadline||!el('timer'))return;const ms=Math.max(0,state.deadline-(Date.now()+clockOffset)),seconds=Math.ceil(ms/1000);el('timer').textContent='00:'+String(seconds).padStart(2,'0');el('timer').classList.toggle('urgent',seconds<=5);
  if(seconds===0&&state.phase==='draw'){const img=app.querySelector('.drawing-card img');if(img)img.hidden=true;}
  if(seconds===0&&state.phase==='scan'){const scan=el('scanner');if(scan){scan.hidden=true;if(scannerCleanup){scannerCleanup();scannerCleanup=null;}}}
  const duration={countdown:3000,draw:30000,scan:30000,reveal:5000}[state.phase]||30000;
  el('timebar').style.width=Math.min(100,ms/duration*100)+'%';
  el('progress-label').textContent=state.phase==='scan'?state.players.filter(x=>x.submitted).length+'/'+state.players.length+' kész':'';
}
async function copy(text){try{await navigator.clipboard.writeText(text);notify('Másolva!');}catch{prompt('Másold ki:',text);}}
async function gallery(){
  const s=session;if(!s)return;viewMode='gallery';
  app.innerHTML='<h1>A műhely galériája</h1><div class="spinner"></div>';
  try{const data=await request('/rooms/'+s.code+'/gallery');if(session!==s||viewMode!=='gallery')return;
    app.innerHTML=`<div class="row between"><h1>Galéria</h1><button class="button ghost small" id="back">Vissza</button></div><div class="gallery">${data.entries.map((r,i)=>`<article><img src="${r.drawing}" alt="${safe(r.title)}"><p><strong>${safe(r.title)}</strong> · ${r.score}/100</p><button class="button small secondary full" data-save="${i}">Mentés</button></article>`).join('')||'<p>Még nincs elkészült alkotás.</p>'}</div>`;
    el('back').onclick=()=>{viewMode='game';phaseKey='';render();};app.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>saveComparison(data.entries[Number(b.dataset.save)]));
  }catch(e){notify(e.message);viewMode='game';phaseKey='';render();}
}
async function saveComparison(r){
  const [a,b]=await Promise.all([r.original,r.drawing].map(src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src;})));
  const c=document.createElement('canvas');c.width=1040;c.height=620;const ctx=c.getContext('2d');ctx.fillStyle='#f8f2e7';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#193c39';ctx.font='bold 30px sans-serif';ctx.fillText('Festőműhely · '+r.score+'/100',24,42);ctx.drawImage(a,20,70,480,480);ctx.drawImage(b,540,70,480,480);ctx.font='20px sans-serif';ctx.fillText('Eredeti',20,586);ctx.fillText('Közös alkotás',540,586);c.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='festomuhely-'+r.round+'.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);},'image/png');
}
let installPrompt=null;
async function install(){if(installPrompt){await installPrompt.prompt();installPrompt=null;if(el('install'))el('install').hidden=true;}}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(el('install')){el('install').hidden=false;el('install').onclick=install;}});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
if(session){app.innerHTML='<div class="panel center"><div class="spinner"></div><p>Visszacsatlakozás…</p><button class="button ghost" id="forget">Vissza a főmenübe</button></div>';el('forget').onclick=clearGame;}else home();
let polling=false;const safePoll=async()=>{if(polling)return;polling=true;try{await poll();}finally{polling=false;}};
safePoll();pollTimer=setInterval(safePoll,800);setInterval(updateTimer,100);
window.addEventListener('pagehide',()=>{if(scannerCleanup)scannerCleanup();});
window.addEventListener('pageshow',e=>{if(e.persisted){phaseKey='';render();safePoll();}});
