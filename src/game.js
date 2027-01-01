'use strict';
const crypto=require('node:crypto'), I=require('./images'), Portrait=require('./portrait'), Color=require('./colorize');
const {modes,roundSeconds,assignQuote,prizes}=require('./salon');
const TIMES=[30,60,90,120,150,180];
const STRICTNESS=['mild','normal','strict'];
const adjustScore=(score,strictness='normal')=>score===1||score===100?score:Math.max(1,Math.min(100,Math.round(1+99*Math.pow((score-1)/99,strictness==='mild' ? .72 : strictness==='strict' ? 1.65 : 1))));
const randomId=()=>crypto.randomBytes(12).toString('hex');
const mood=s=>s<=30?'angry':s<=60?'unhappy':s<=80?'thinking':'happy';
class GameError extends Error{constructor(status,code){super(code);this.status=status;this.code=code;}}
const fail=(s,c)=>{throw new GameError(s,c)};
class Game{
 constructor({now=Date.now,reviewMs=10000,countdownMs=3000}={}){this.rooms=new Map();this.imageMemory=I.createImageMemory();this.now=now;this.reviewMs=reviewMs;this.countdownMs=countdownMs;}
 cleanName(name){if(typeof name!=='string')fail(400,'name');let n=name.trim().slice(0,30);if(!n)fail(400,'name');return n;}
 player(name){return {id:randomId(),token:crypto.randomBytes(24).toString('hex'),name:this.cleanName(name),scores:[]}}
 create(body){const n=Number(body.capacity),seconds=Number(body.seconds),strictness=body.strictness??'normal',mode=body.mode??'classic';if(!modes.includes(mode)||![2,3,4].includes(n)||!TIMES.includes(seconds)||!STRICTNESS.includes(strictness))fail(400,'settings');if(this.rooms.size>=30)fail(503,'busy');let code;do{code=String(crypto.randomInt(1000,10000));}while(this.rooms.has(code));
 const host=this.player(body.name),r={code,capacity:n,seconds,strictness,mode,quotes:{},imageMemory:body.imageMemory&&typeof body.imageMemory==='object'?I.createImageMemory(body.imageMemory):this.imageMemory,host:host.id,players:[host],phase:'lobby',stage:0,round:null,ready:new Set(),drawings:new Map(),reviews:[],history:[],created:this.now(),touched:this.now(),deadline:null,index:0};this.rooms.set(code,r);return {code,token:host.token,id:host.id};}
 get(code){const r=this.rooms.get(code);if(!r)fail(404,'room');return r}
 join(code,body){const r=this.get(code);if(r.phase!=='lobby')fail(409,'started');if(r.players.length>=r.capacity)fail(409,'full');const p=this.player(body.name);if(r.players.some(u=>u.name.toLocaleLowerCase()===p.name.toLocaleLowerCase()))fail(409,'duplicate');r.players.push(p);r.touched=this.now();return {code,token:p.token,id:p.id}}
 auth(code,token){const r=this.get(code),p=r.players.find(p=>p.token===token);if(!p)fail(401,'session');r.touched=this.now();this.tick(r);return [r,p];}
 requireHost(r,p){if(r.host!==p.id)fail(403,'host');}
 begin(r){r.round=I.round(r.stage,r.capacity,r.imageMemory,r.mode);r.phase='prep';r.deadline=null;r.ready=new Set();r.drawings=new Map();r.colored=new Map();r.sketchItems={};r.sketchCards=[];r.reviews=[];r.index=0;}
 tick(r){const t=this.now();
 if(r.phase==='countdown'&&t>=r.deadline){
  if(r.mode==='memory'){r.phase='memorize';r.deadline+=10000;}
  else{r.phase='draw';r.deadline+=roundSeconds(r)*1000;}
 }
 if(r.phase==='memorize'&&t>=r.deadline){r.phase='draw';r.deadline+=roundSeconds(r)*1000;}
 if(r.phase==='draw'&&t>=r.deadline){r.phase='scan';r.deadline=null;}
 if(r.phase==='sketchReview'&&t>=r.deadline){while(r.phase==='sketchReview'&&t>=r.deadline){r.index++;if(r.index>=r.reviews.length)this.evaluate(r);else r.deadline+=this.reviewMs;}}
 if(r.phase==='review'&&t>=r.deadline){while(r.phase==='review'&&t>=r.deadline){r.index++;if(r.index>=r.reviews.length){r.phase=r.stage===3?'final':'between';r.deadline=null;if(r.phase==='final')r.awards=prizes(r);}else r.deadline+=this.reviewMs;}}
 }
 ready(r,p){if(r.phase!=='prep')fail(409,'phase');r.ready.add(p.id);if(r.ready.size===r.capacity){r.phase='countdown';r.deadline=this.now()+this.countdownMs;}}
 action(r,p,type){if(type==='start'){this.requireHost(r,p);if(r.phase!=='lobby'||r.players.length!==r.capacity)fail(409,'notReady');r.phase='welcome';}
 else if(type==='next'){this.requireHost(r,p);if(!['welcome','between'].includes(r.phase))fail(409,'phase');r.stage++;this.begin(r);}
 else if(type==='ready')this.ready(r,p);
 else if(type==='leave'){if(r.phase==='lobby'){if(r.host===p.id)this.rooms.delete(r.code);else r.players=r.players.filter(u=>u!==p);}else if(r.phase==='final'){
   // Keep the gallery available for everyone who is still saving pictures.
   p.finished=true;if(r.players.every(u=>u.finished))this.rooms.delete(r.code);
  }else fail(409,'active');}
 else if(type==='cancel'){this.requireHost(r,p);this.rooms.delete(r.code);}
 else fail(400,'action');}
 part(r,p){return r.round.parts[r.players.indexOf(p)];}
 reference(r,p){
  if(r.phase!==(r.mode==='memory'?'memorize':'draw'))fail(403,'phase');
  const part=this.part(r,p);
  if(r.mode==='upside')return part.rotated??=I.upsideDown(part.ref);
  return part.ref;
 }
 settings(r,p,b){
  if(r.phase!=='lobby')fail(409,'phase');
  const name=this.cleanName(b.name);
  if(r.players.some(o=>o.id!==p.id&&o.name.toLocaleLowerCase()===name.toLocaleLowerCase()))fail(409,'duplicate');
  if(r.host===p.id){const seconds=Number(b.seconds??r.seconds),strictness=b.strictness??r.strictness,mode=b.mode??r.mode;
   if(!TIMES.includes(seconds)||!STRICTNESS.includes(strictness)||!modes.includes(mode))fail(400,'settings');
   r.seconds=seconds;r.strictness=strictness;r.mode=mode;}
  p.name=name;
 }
 decodeDrawing(r,p,b){
  const ref=this.part(r,p).ref;let rgb;
  if(b.blank===true)rgb=I.white(ref.w,ref.h).rgb;
  else{if(b.w!==ref.w||b.h!==ref.h||typeof b.rgb!=='string'||b.rgb.length!==4*Math.ceil(ref.w*ref.h*3/3))fail(400,'image');rgb=Buffer.from(b.rgb,'base64');if(rgb.length!==ref.w*ref.h*3)fail(400,'image');}
  return {w:ref.w,h:ref.h,rgb};
 }
 submit(r,p,b){
  if(r.phase!=='scan')fail(409,'phase');if(r.drawings.has(p.id))fail(409,'submitted');
  const drawing=this.decodeDrawing(r,p,b);
  const ref=this.part(r,p).ref;
  // Assess a paper-corrected copy. Keep the uploaded pixels for display.
  const layer=Portrait.paperLayer(drawing,drawing.rgb.equals(ref.rgb));
  p.lineScore=I.score(ref,layer);
  if(r.stage===1)p.expression=I.expressiveness(layer);
  if(r.stage===3)r.colored.set(p.id,Color.colorize(drawing,ref,layer));
  r.drawings.set(p.id,drawing);if(r.drawings.size===r.capacity){if(r.stage===3)this.beginSketchReview(r);else this.evaluate(r);}
 }
 beginSketchReview(r){
  for(let i=0;i<r.players.length;i++){
   const p=r.players[i],part=r.round.parts[i],drawing=r.drawings.get(p.id),score=adjustScore(p.lineScore,r.strictness),k='sketch-p'+i,refKey=k+'-ref',drawKey=k+'-draw';
   p.sketchScore=score;r.sketchItems[refKey]=part.ref;r.sketchItems[drawKey]=drawing;
   r.sketchCards.push({type:'individual',kind:'sketch',player:p.name,playerId:p.id,hu:part.hu||null,en:part.en||null,score,mood:mood(score),refKey,drawKey});
  }
  for(const c of r.sketchCards)assignQuote(r,c);
  r.reviews=r.sketchCards;r.index=0;r.phase='sketchReview';r.deadline=this.now()+this.reviewMs;
 }
 evaluate(r){const round=r.round,s=r.stage,items={},individual=[],entries=[],sceneLayers=[];let combined,fgOriginal,fgDraw;
 if(s===2)combined=I.white(round.original.w,round.original.h);
 if(s===3){combined=I.copy(round.bg);fgOriginal=I.white(round.original.w,round.original.h);fgDraw=I.white(round.original.w,round.original.h);}
 for(let i=0;i<r.players.length;i++){
  const p=r.players[i],part=round.parts[i],scan=r.drawings.get(p.id),draw=s===3?r.colored.get(p.id):scan;
  // Color is generated by the game. Keep shape fidelity the main criterion,
  // so a player cannot earn points merely from the automatic palette.
  const sketch=p.lineScore,flattened=s===3?I.white(draw.w,draw.h):null;
  if(flattened)I.place(flattened,draw,0,0,true);
  const shape=s===3&&sketch>1?I.score(part.ref,flattened):sketch;
  const rawScore=s===3&&sketch>1?Math.round(.8*shape+.2*I.scorePainted(part.ref,flattened,shape)):sketch;
  const score=adjustScore(rawScore,r.strictness);
  if(s===3){p.paintScore=score;p.scores.push(Math.round((p.sketchScore+score)/2));}else p.scores.push(score);
  const k='p'+i,refKey=k+'-ref',drawKey=k+'-draw';items[refKey]=part.ref;items[drawKey]=draw;
  individual.push({type:'individual',...(s===3?{kind:'painted',sketchScore:p.sketchScore}:{}),player:p.name,playerId:p.id,hu:part.hu||null,en:part.en||null,score,mood:mood(score),refKey,drawKey});
  if(s===2)entries.push({part,draw});
  if(s===3)sceneLayers.push({part,draw});
 }
 if(s===2)Portrait.composePortrait(combined,entries);
 if(s===3)for(const {part,draw} of sceneLayers.sort((a,b)=>a.part.order-b.part.order)){I.place(combined,draw,part.x,part.y,true);I.place(fgOriginal,part.ref,part.x,part.y,true);I.place(fgDraw,draw,part.x,part.y,true);}
 let cards=[],gallery=[];
 if(s>1){let score=adjustScore(I.score(s===2?round.original:fgOriginal,s===2?combined:fgDraw),r.strictness);items['team-ref']=round.original;items['team-draw']=combined;
 const card={type:'team',...(s===3?{kind:'painted'}:{}),score,mood:mood(score),refKey:'team-ref',drawKey:'team-draw'};cards.push(card);gallery.push(card);}
 cards.push(...individual);gallery.push(...individual);
 for(const c of cards)assignQuote(r,c);
 if(s===3){Object.assign(items,r.sketchItems);gallery.unshift(...r.sketchCards);r.colored.clear();}r.history.push({stage:s,items,cards,gallery});r.reviews=cards;r.index=0;r.phase='review';r.deadline=this.now()+this.reviewMs;
 }
 image(r,stage,key){
 if(stage===3&&key.startsWith('sketch-')&&r.sketchItems&&Object.hasOwn(r.sketchItems,key)){
  if(r.phase==='sketchReview'&&!r.sketchCards.slice(0,r.index+1).some(c=>c.refKey===key||c.drawKey===key))fail(403,'phase');
  if(!['sketchReview','review','final'].includes(r.phase))fail(403,'phase');return r.sketchItems[key];
 }
 const h=r.history.find(h=>h.stage===stage);if(!h||!Object.hasOwn(h.items,key))fail(404,'image');
 if(r.phase==='review'&&stage===r.stage){const allowed=r.reviews.slice(0,r.index+1).some(c=>c.refKey===key||c.drawKey===key);if(!allowed)fail(403,'phase');}
 return h.items[key];}
 state(r,p){const self=r.players.indexOf(p),submissions=r.drawings,base={code:r.code,capacity:r.capacity,mode:r.mode,seconds:r.seconds,roundSeconds:roundSeconds(r),strictness:r.strictness,hostId:r.host,selfId:p.id,phase:r.phase,stage:r.stage,deadline:r.deadline,serverNow:this.now(),players:r.players.map(u=>({id:u.id,name:u.name,ready:r.ready.has(u.id),submitted:submissions.has(u.id)})),readyCount:r.ready.size,submittedCount:submissions.size,ownSubmitted:submissions.has(p.id),ownReady:r.ready.has(p.id)};
 if(r.round&&['prep','countdown','memorize','draw','scan'].includes(r.phase)){const ref=r.round.parts[self].ref;base.reference={w:ref.w,h:ref.h};if(r.phase===(r.mode==='memory'?'memorize':'draw')){base.reference.hu=r.round.parts[self].hu||null;base.reference.en=r.round.parts[self].en||null;}}
 if(['review','sketchReview'].includes(r.phase))Object.assign(base,{review:r.reviews[r.index],reviewMs:this.reviewMs,reviewIndex:r.index,reviewTotal:r.reviews.length});
 if(r.stage>0||r.host===p.id)base.imageMemory=r.imageMemory;
 if(r.phase==='final'){base.awards=r.awards;base.ranking=r.players.map(p=>({id:p.id,name:p.name,scores:p.scores,sketchScore:p.sketchScore,paintScore:p.paintScore,total:p.scores.reduce((a,b)=>a+b,0)})).sort((a,b)=>b.total-a.total);base.gallery=r.history.flatMap(h=>h.gallery.map(c=>({...c,stage:h.stage})));}
 return base;}
 sweep(){const now=this.now();for(const [code,r] of this.rooms){if(now-r.touched>(r.phase==='final'?30*60*1000:6*60*60*1000))this.rooms.delete(code);else this.tick(r);}}
}
module.exports={Game,GameError,mood,adjustScore};
