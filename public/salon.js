'use strict';
// A single card and quote are selected by the server, including for a reconnect.
function verdict(c){
 return CPQuotes[c.mood]?.[c.quote]?.[config.lang==='en'?1:0]||t(c.mood);
}
function creditLine(c){
 if(!c.credit)return '';
 const work=c.credit;
 return esc(work.artist+' · '+work[config.lang]+' ('+work.date+')');
}
function artName(c){
 if(c.type==='team')return t('level'+c.stage);
 return c.player+' · '+t(c.kind==='sketch'?'sketchShort':c.kind==='painted'?'paintShort':'level'+c.stage);
}
function framed(id,label,cls=''){
 return `<figure class="easel ${cls}"><button type="button" class="gilt" aria-label="${esc(label)} · ${t('framed')}" disabled><img id="${id}" alt="${esc(label)}" draggable="false"></button><figcaption>${esc(label)}</figcaption></figure>`;
}
function renderExhibit(s){
 const c=s.review,part=c[config.lang];
 const label=t(c.kind==='sketch'?'sketchShort':c.kind==='painted'?'paintShort':'reviewShort');
 const artLabel=t(c.kind==='sketch'?'sketchShort':c.kind==='painted'?'paintShort':'creationShort');
 const title=c.type==='team'?t('level'+s.stage):cardTitle(c);
 app.innerHTML=`<section class="patron-screen patron-review premiere">
  <div class="network" id="network" ${online?'hidden':''}>${esc(t('network'))}</div>
  <div class="patron-review-layout">
   <div class="patron-comparison">
    <div class="review-header">
     <div><div class="review-label">${stageTitle()} · ${label} ${s.reviewIndex+1}/${s.reviewTotal}${part?' · '+esc(part):''}</div><h1>${esc(title)}</h1></div>
     <div class="timer" id="timer" aria-live="off">10</div>
    </div>
    <div class="review-progress"><span id="reviewProgress"></span></div>
    <div class="ex-stage">
     <div class="works">${framed('refReview',t('originalShort'))}${framed('drawReview',artLabel,'hero-work')}</div>
     <div class="drape drape-left" aria-hidden="true"></div><div class="drape drape-right" aria-hidden="true"></div>
     <div class="seal">${medal(c.type==='team'?4:c.kind==='painted'?2:5)}<small>${t('loadingArt')}</small></div>
    </div>
    ${c.credit?`<div class="credit-line">${creditLine(c)}</div>`:''}
   </div>
   <div class="patron-stage">${speechBubble(`<div class="dialogue-rating"><div class="dialogue-score">${c.score}<small>/100</small></div><p>${esc(verdict(c))}</p>${c.sketchScore!==undefined?`<div class="previous-score">${t('sketchScore')} · ${c.sketchScore}/100</div>`:''}</div>`)}${patronArt(c.mood)}</div>
  </div>
 </section>`;
 const scene=app.querySelector?.('.premiere');
 if(!scene)return;
 const targets=[[$('#refReview'),c.refKey],[$('#drawReview'),c.drawKey]];
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const score=scene.querySelector('.dialogue-score');
 const remaining=()=>s.deadline-Date.now()-clockOffset;
 let opened=false;
 const unveil=()=>{
  if(!scene.isConnected||opened)return;
  opened=true;
  const animate=motion&&remaining()>2800;
  if(!animate)scene.classList.add('instant');
  scene.classList.add('revealed');
  if(!animate)return;
  CPSound.sound('curtain',config.effects);
  const started=performance.now()+820;
  const count=now=>{
   if(!scene.isConnected)return;
   const f=Math.min(1,Math.max(0,(now-started)/850));
   score.firstChild.data=String(Math.round(c.score*(1-Math.pow(1-f,3))));
   if(f<1&&remaining()>250)requestAnimationFrame(count);
   else score.firstChild.data=String(c.score);
  };
  requestAnimationFrame(count);
 };
 // Never leave a curtain covering the only picture that loaded on a slow link.
 const limit=setTimeout(unveil,Math.min(2300,Math.max(0,remaining()-2900)));
 Promise.all(targets.map(async([img,key])=>{
  for(let n=0;n<3&&scene.isConnected;n++){
   try{
    const path=imagePath(s.stage,key);
    img.src=await imageUrl(path);await img.decode();
    if(!scene.isConnected)return;
    const btn=img.parentNode;btn.disabled=false;
    btn.onclick=()=>viewArt({...c,stage:s.stage},key===c.refKey,true);
    return;
   }catch{
    img.alt=t('previewFail');
    if(remaining()<900)return;
    await new Promise(resolve=>setTimeout(resolve,350*(n+1)));
   }
  }
 })).then(()=>{clearTimeout(limit);unveil();});
}
function salonDialog(title){
 const d=document.createElement('dialog');d.className='ex-dialog';d.setAttribute('aria-label',title);
 d.innerHTML=`<div class="ex-head"><h2>${esc(title)}</h2><button class="x-close" aria-label="${t('close')}">×</button></div><div class="dialog-body"></div>`;
 app.append(d);d.showModal();d.onclose=()=>d.remove();
 d.querySelector('.x-close').onclick=()=>d.close();
 return d;
}
function viewArt(c,original=false,timed=false){
 const dialog=salonDialog(artName(c));
 const body=dialog.querySelector('.dialog-body');
 body.innerHTML=`<div class="compare-toggle"><button id="compRef">${t('originalShort')}</button><button id="compArt">${t('creationShort')}</button></div>
 <div class="art-large"><img alt=""></div>
 <div class="art-verdict"><strong>${c.score}/100</strong><span>${esc(verdict(c))}</span></div>
 ${c.credit?`<p class="credit-line">${creditLine(c)} · The Met${timed?'':` · <a target="_blank" rel="noopener noreferrer" href="${esc(c.credit.source)}">${t('museumSource')}</a>`}</p>`:''}
 ${timed?'':`<button class="ex-action" id="saveSingle">${t('saveImage')}</button>`}`;
 const load=isRef=>{
  // A fresh element prevents network races on rapid toggles.
  const img=new Image();img.alt=t(isRef?'originalShort':'creationShort');
  body.querySelector('.art-large').replaceChildren(img);
  loadImg(img,imagePath(c.stage,isRef?c.refKey:c.drawKey));
  $('#compRef').setAttribute('aria-pressed',isRef);
  $('#compArt').setAttribute('aria-pressed',!isRef);
  if(!timed)$('#saveSingle').hidden=isRef;
 };
 listen('compRef',()=>load(true));listen('compArt',()=>load(false));
 listen('saveSingle',()=>saveImage(imagePath(c.stage,c.drawKey),c));load(original);
}
function artistRows(s){
 let total=null,rank=0;
 return s.ranking.map((p,i)=>{
  if(total!==p.total){rank=i+1;total=p.total;}
  const self=p.id===s.selfId;
  return `<div class="artist-row ${rank===1&&s.awards?.some(a=>a.key==='winnerAward')?'champion':''}"><span class="rank-medal">${rank}.</span>
  <div><strong>${esc(p.name)}${self?`<em> · ${t('you')}</em>`:''}</strong><small>${p.scores.map((n,j)=>`${['I','II','III'][j]} <b>${n}</b>`).join(' &nbsp;·&nbsp; ')}</small>
  <small>${t('sketchShort')} ${p.sketchScore} · ${t('paintShort')} ${p.paintScore}</small></div>
  <strong class="row-total">${p.total}<small>/300</small></strong></div>`;
 }).join('');
}
function awardList(s){
 const types=['winnerAward','portraitAward','creativeAward','disasterAward','teamAward'];
 return s.awards?.map(a=>{
  const names=a.ids.map(id=>s.players.find(p=>p.id===id)?.name);
  const stageNames=a.stages.map(i=>t('level'+i)).join(' · ');
  const metric=a.key==='creativeAward'?'':` · ${a.score}/${a.key==='winnerAward'?300:100}`;
  return `<div class="prize">${medal(types.indexOf(a.key))}<div><h3>${t(a.key)}</h3><b>${esc(names.join(' • '))}</b>
  <small>${stageNames?esc(stageNames)+' · ':''}${t(a.key+'Rule')}${metric}</small></div></div>`;
 }).join('')||`<p class="sub">${t('noAwards')}</p>`;
}
function displayGallery(s,stage){
 const list=$('#artList');
 for(const b of app.querySelectorAll('[data-stage]'))b.setAttribute('aria-pressed',Number(b.dataset.stage)===stage);
 const cards=s.gallery.filter(c=>c.stage===stage).sort((a,b)=>(b.type==='team')-(a.type==='team'));
 list.innerHTML=cards.map((c,i)=>{
  const label=c.type==='team'?t('joint'):c.player;
  return `<article class="art-card ${c.type==='team'?'group-piece':''}">
   <button id="openArt${i}" class="art-thumb" aria-label="${t('compare')} · ${esc(artName(c))}"><img id="gallery${i}" alt="${esc(artName(c))}" loading="lazy"><span>${t('compare')} ›</span></button>
   <div class="art-meta"><strong>${esc(label)}</strong><b>${c.score}/100</b></div>
   ${c.kind&&c.type!=='team'?`<small>${t(c.kind==='sketch'?'sketchShort':'paintShort')}${c[config.lang]?' · '+esc(c[config.lang]):''}</small>`:''}
   <button id="save${i}" class="art-save">${t('saveImage')}</button></article>`;
 }).join('');
 cards.forEach((c,i)=>{
  const path=imagePath(c.stage,c.drawKey);loadImg($('#gallery'+i),path);
  listen('save'+i,()=>saveImage(path,c));listen('openArt'+i,()=>viewArt(c));
 });
}
function renderSalon(s){
 app.innerHTML=`<section class="exhibition">
  <div class="network" id="network" ${online?'hidden':''}>${esc(t('network'))}</div>
  <div class="ex-wrap">
   <div class="ex-brand">${logo}</div>
   <div class="ex-sheet">
    <div class="ex-label">◆ &nbsp; ${t(s.mode||'classic')} &nbsp; ◆</div><h1>${t('galleryTitle')}</h1>
    <nav class="ex-tabs" aria-label="${t('galleryTitle')}">
    ${['podium','awards','galleryTab','posterTab'].map(k=>`<button data-tab="${k}">${t(k)}</button>`).join('')}</nav>
    <div id="tabContent"></div>
   </div>
   <div class="ex-bottom"><button id="newGame">‹ &nbsp; ${t('newGame')}</button></div>
  </div></section>`;
 let release=()=>{};
 function openTab(tab){
  release();release=()=>{};
  for(const b of app.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',b.dataset.tab===tab);
  const body=$('#tabContent');
  if(tab==='podium'){
   body.innerHTML=`<div class="artist-list">${artistRows(s)}</div><p class="score-rule">${t('scoreRule')}</p>
    <button class="ex-action" id="toAwards">${t('awards')} &nbsp; ›</button>`;
   listen('toAwards',()=>openTab('awards'));
  }else if(tab==='awards'){
   body.innerHTML=`<div class="prize-list">${awardList(s)}</div><button class="ex-action" id="toGallery">${t('galleryTab')} &nbsp; ›</button>`;
   listen('toGallery',()=>openTab('galleryTab'));
  }else if(tab==='galleryTab'){
   body.innerHTML=`<div class="ex-levels">${[1,2,3].map(i=>`<button data-stage="${i}">${i}. ${t('level')}</button>`).join('')}</div>
    <div id="artList"></div><button class="ex-action" id="toPoster">${t('openPoster')} &nbsp; ›</button>`;
   for(const b of body.querySelectorAll('[data-stage]'))b.onclick=()=>displayGallery(s,Number(b.dataset.stage));
   displayGallery(s,3);listen('toPoster',()=>openTab('posterTab'));
  }else release=posterView(s,body);
  window.scrollTo(0,0);
 }
 for(const b of app.querySelectorAll('[data-tab]'))b.onclick=()=>openTab(b.dataset.tab);
 listen('newGame',()=>confirmModal(t('goHome'),()=>{
  // Best effort, including when a phone has lost its connection.
  api(route('action'),{action:'leave'}).catch(()=>{});
  release();reset();
 }));
 openTab('podium');
 if(s.awards?.find(a=>a.key==='winnerAward')?.ids.includes(s.selfId))celebrateWinner(s);
}
