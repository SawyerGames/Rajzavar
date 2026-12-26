import {randomBytes,randomInt} from 'node:crypto';
import {CATALOG,SIZE,asImage,getArt,tiles,crop,assemble} from './images.js';
import {scoreImages} from './scoring.js';
export const LIMITS={min:2,max:8,countdown:3000,draw:30000,scan:30000,reveal:5000,ttl:3*60*60*1000};
export const PATRONS=[
  {name:'Gróf Piktor',icon:'🎩',line:'A művészet nem ismer határokat. Remélem, önök sem!'},
  {name:'Madame Ecset',icon:'👑',line:'Kérem, valami egészen kivételeset alkossanak nekem!'},
  {name:'Báró Vázlat',icon:'🧐',line:'A részletek nagyon fontosak, kedves festőim.'},
  {name:'Signora Paletta',icon:'🌹',line:'Bízom a rendkívüli tehetségükben!'},
  {name:'Mr. Képkeret',icon:'🎨',line:'Már előkészítettem a helyet a falon.'}
];
export const randomToken=()=>randomBytes(24).toString('hex');
export const publicPlayer=p=>({id:p.id,name:p.name,avatar:p.avatar,ready:p.ready,submitted:p.submitted,active:p.active});
export function error(msg,status=400){const e=new Error(msg);e.status=status;throw e;}
export function newPlayer(name,avatar){
  name=String(name??'').trim();if(!name||name.length>24)error('A név 1–24 karakter lehet.');
  return {id:randomBytes(7).toString('hex'),token:randomToken(),name,avatar:Math.min(7,Math.max(0,Number.isInteger(avatar)?avatar:0)),ready:false,submitted:false,active:true};
}
export function makeRoom(code,player,now=Date.now()){
  return {code,players:[player],hostId:player.id,phase:'lobby',roundNo:0,deadline:null,lives:3,coins:0,successes:0,failures:0,level:1,used:new Set(),gallery:[],round:null,touched:now,startedCount:0,changedCount:false,endReason:null};
}
export function active(room){return room.players.filter(p=>p.active);}
const shuffle=list=>{for(let i=list.length-1;i>0;i--){const j=randomInt(i+1);[list[i],list[j]]=[list[j],list[i]];}return list;};
function resetPlayers(room){for(const p of active(room)){p.ready=false;p.submitted=false;}}
function finish(room,reason){room.phase='over';room.endReason=reason;room.deadline=null;}
export function startRound(room,now=Date.now()){
  const players=active(room);if(players.length<2){finish(room,'Túl kevés játékos maradt.');return;}
  if(room.lives<=0){finish(room,'Elfogytak a műhely életei.');return;}
  const options=CATALOG.filter(x=>x.level===room.level&&!room.used.has(x.id));
  if(!options.length){finish(room,'Ezen a szinten elfogytak az új megrendelések.');return;}
  const art=options[randomInt(options.length)];room.used.add(art.id);room.roundNo++;
  const raw=getArt(art.id), rects=shuffle(tiles(players.length));
  room.round={art,raw,patron:PATRONS[randomInt(PATRONS.length)],entries:players.map((p,i)=>({playerId:p.id,playerName:p.name,tile:rects[i],fragment:asImage(crop(raw,rects[i]),rects[i].w,rects[i].h),raw:null})),result:null};
  resetPlayers(room);room.phase='prepare';room.deadline=null;room.touched=now;
}
export function reward(total,level,lives){
  const base=total===100?500:total>=95?300:total>=80?200:total>=60?100:0;
  return {success:total>=60,earned:base*[1,1.5,2,3,5][level-1],lives:Math.max(0,Math.min(3,lives+(total>=95?1:total<60?-1:0)))};
}
export function evaluate(room,now){
  if(room.phase!=='scan')return;
  const r=room.round,combined=assemble(r.entries), score=scoreImages(r.raw,combined,SIZE,r.entries.map(x=>x.tile)),bonus=reward(score.total,room.level,room.lives);
  const oldLives=room.lives;room.coins+=bonus.earned;room.lives=bonus.lives;
  if(bonus.success)room.successes++;else room.failures++;
  const result={round:room.roundNo,title:r.art.title,level:room.level,score:score.total,breakdown:score,earned:bonus.earned,success:bonus.success,lifeChange:room.lives-oldLives,original:asImage(r.raw,SIZE,SIZE),drawing:asImage(combined,SIZE,SIZE),patron:r.patron,players:r.entries.map(x=>({name:x.playerName,tile:x.tile,submitted:!!x.raw}))};
  r.result=result;room.gallery.push(result);room.level=Math.min(5,1+Math.floor(room.successes/3));
  resetPlayers(room);room.phase='reveal';room.deadline=now+LIMITS.reveal;
}
export function tick(room,now=Date.now(),limits=LIMITS){
  const players=active(room);
  if(room.phase==='prepare'&&players.length>=2&&players.every(p=>p.ready)){room.phase='countdown';room.deadline=now+limits.countdown;}
  if(room.phase==='countdown'&&now>=room.deadline){room.phase='draw';room.deadline+=limits.draw;}
  if(room.phase==='draw'&&now>=room.deadline){room.phase='scan';room.deadline+=limits.scan;}
  if(room.phase==='scan'&&(now>=room.deadline||players.every(p=>p.submitted)))evaluate(room,now);
  if(room.phase==='reveal'&&now>=room.deadline){room.phase='result';room.deadline=null;}
  if(room.phase==='result'&&players.filter(p=>p.active).length&&players.every(p=>p.ready)){
    if(room.lives<=0)finish(room,'Elfogytak a műhely életei.');else startRound(room,now);
  }
}
export function action(room,p,act,body,now=Date.now(),limits=LIMITS){
  tick(room,now,limits);
  if(!p.active)error('Kiléptél a játékból.',403);
  if(act==='ready'){
    if(!['lobby','prepare','result'].includes(room.phase))error('Most nem lehet készenlétet jelölni.',409);
    p.ready=body.ready!==false;
  }else if(act==='start'){
    if(room.phase!=='lobby'||room.hostId!==p.id)error('Csak a szobavezető indíthatja a játékot.',403);
    if(active(room).length<2||!active(room).every(x=>x.ready))error('Legalább két kész játékos szükséges.');
    room.startedCount=active(room).length;startRound(room,now);
  }else if(act==='submit'){
    if(room.phase!=='scan')error('A szkennelési idő lejárt vagy még nem kezdődött meg.',409);
    if(body.round!==room.roundNo)error('Ez a rajz egy másik fordulóhoz tartozik.',409);
    const entry=room.round.entries.find(e=>e.playerId===p.id);
    if(!entry)error('Nincs kiosztott képrészleted.',409);
    if(p.submitted)return;
    if(typeof body.raster!=='string'||!/^[A-Za-z0-9+/]*={0,2}$/.test(body.raster))error('Érvénytelen rajz.');
    const raw=Buffer.from(body.raster,'base64');if(raw.length!==entry.tile.w*entry.tile.h)error('Helytelen rajzméret.');
    entry.raw=raw;p.submitted=true;
  }else if(act==='leave'){
    p.active=false;p.ready=false;room.changedCount=true;
    if(room.hostId===p.id)room.hostId=active(room)[0]?.id??null;
    if(active(room).length<2&&room.phase!=='lobby')finish(room,'Túl kevés játékos maradt.');
  }else if(act==='kick'){
    if(room.phase!=='lobby'||room.hostId!==p.id)error('Csak a váróteremben lehet eltávolítani játékost.',403);
    const target=room.players.find(x=>x.id===body.id&&x.id!==p.id);if(target){target.active=false;target.ready=false;}
  }else if(act==='restart'){
    if(room.phase!=='over'||room.hostId!==p.id||active(room).length<2)error('Most nem indítható új játék.',409);
    Object.assign(room,{phase:'lobby',roundNo:0,deadline:null,lives:3,coins:0,successes:0,failures:0,level:1,used:new Set(),gallery:[],round:null,startedCount:0,changedCount:false,endReason:null});resetPlayers(room);
  }else error('Ismeretlen művelet.',404);
  room.touched=now;tick(room,now,limits);
}
export function view(room,p,now=Date.now(),limits=LIMITS){
  tick(room,now,limits);
  if(!p.active)error('Már nem vagy a szobában.',403);
  const r=room.round,entry=r?.entries.find(e=>e.playerId===p.id);
  return {code:room.code,me:p.id,hostId:room.hostId,phase:room.phase,deadline:room.deadline,serverNow:now,players:active(room).map(publicPlayer),lives:room.lives,coins:room.coins,successes:room.successes,failures:room.failures,level:room.level,round:room.roundNo,patron:r?.patron??null,aspect:entry?{w:entry.tile.w,h:entry.tile.h}:null,fragment:room.phase==='draw'?entry?.fragment:null,submitted:!!p.submitted,result:room.phase==='reveal'?{drawing:r.result.drawing}:['result','over'].includes(room.phase)?r?.result:null,history:room.gallery.filter(x=>room.phase!=='reveal'||x.round!==room.roundNo).map(({round,title,score,level,earned,success})=>({round,title,score,level,earned,success})),endReason:room.endReason,changedCount:room.changedCount};
}
