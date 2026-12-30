'use strict';
const crypto=require('node:crypto'), I=require('./images');
const randomId=()=>crypto.randomBytes(12).toString('hex');
const mood=s=>s<=30?'angry':s<=60?'unhappy':s<=80?'thinking':'happy';
class GameError extends Error{constructor(status,code){super(code);this.status=status;this.code=code;}}
const fail=(s,c)=>{throw new GameError(s,c)};
class Game{
 constructor({now=Date.now,reviewMs=10000,countdownMs=3000}={}){this.rooms=new Map();this.now=now;this.reviewMs=reviewMs;this.countdownMs=countdownMs;}
 cleanName(name){if(typeof name!=='string')fail(400,'name');let n=name.trim().slice(0,30);if(!n)fail(400,'name');return n;}
 player(name){return {id:randomId(),token:crypto.randomBytes(24).toString('hex'),name:this.cleanName(name),scores:[]}}
 create(body){const n=Number(body.capacity),seconds=Number(body.seconds);if(![2,3,4].includes(n)||![30,60,90,120].includes(seconds))fail(400,'settings');if(this.rooms.size>=30)fail(503,'busy');let code;do{code=String(crypto.randomInt(1000,10000));}while(this.rooms.has(code));
 const host=this.player(body.name),r={code,capacity:n,seconds,host:host.id,players:[host],phase:'lobby',stage:0,round:null,ready:new Set(),drawings:new Map(),reviews:[],history:[],created:this.now(),touched:this.now(),deadline:null,index:0};this.rooms.set(code,r);return {code,token:host.token,id:host.id};}
 get(code){const r=this.rooms.get(code);if(!r)fail(404,'room');return r}
 join(code,body){const r=this.get(code);if(r.phase!=='lobby')fail(409,'started');if(r.players.length>=r.capacity)fail(409,'full');const p=this.player(body.name);if(r.players.some(u=>u.name.toLocaleLowerCase()===p.name.toLocaleLowerCase()))fail(409,'duplicate');r.players.push(p);r.touched=this.now();return {code,token:p.token,id:p.id}}
 auth(code,token){const r=this.get(code),p=r.players.find(p=>p.token===token);if(!p)fail(401,'session');r.touched=this.now();this.tick(r);return [r,p];}
 requireHost(r,p){if(r.host!==p.id)fail(403,'host');}
 begin(r){r.round=I.round(r.stage,r.capacity);r.phase='prep';r.deadline=null;r.ready=new Set();r.drawings=new Map();r.reviews=[];r.index=0;}
 tick(r){const t=this.now();
 if(r.phase==='countdown'&&t>=r.deadline){r.phase='draw';r.deadline+=r.seconds*1000;}
 if(r.phase==='draw'&&t>=r.deadline){r.phase='scan';r.deadline=null;}
 if(r.phase==='review'&&t>=r.deadline){while(r.phase==='review'&&t>=r.deadline){r.index++;if(r.index>=r.reviews.length){r.phase=r.stage===3?'final':'between';r.deadline=null;}else r.deadline+=this.reviewMs;}}
 }
 ready(r,p){if(r.phase!=='prep')fail(409,'phase');r.ready.add(p.id);if(r.ready.size===r.capacity){r.phase='countdown';r.deadline=this.now()+this.countdownMs;}}
 action(r,p,type){if(type==='start'){this.requireHost(r,p);if(r.phase!=='lobby'||r.players.length!==r.capacity)fail(409,'notReady');r.phase='welcome';}
 else if(type==='next'){this.requireHost(r,p);if(!['welcome','between'].includes(r.phase))fail(409,'phase');r.stage++;this.begin(r);}
 else if(type==='ready')this.ready(r,p);
 else if(type==='leave'){if(r.phase==='lobby'){if(r.host===p.id)this.rooms.delete(r.code);else r.players=r.players.filter(u=>u!==p);}else if(r.phase==='final'){/* end locally */}else fail(409,'active');}
 else if(type==='cancel'){this.requireHost(r,p);this.rooms.delete(r.code);}
 else fail(400,'action');}
 part(r,p){return r.round.parts[r.players.indexOf(p)];}
 reference(r,p){if(r.phase!=='draw')fail(403,'phase');return this.part(r,p).ref}
 submit(r,p,b){if(r.phase!=='scan')fail(409,'phase');if(r.drawings.has(p.id))fail(409,'submitted');const ref=this.part(r,p).ref;let rgb;
 if(b.blank===true)rgb=I.white(ref.w,ref.h).rgb;
 else{if(b.w!==ref.w||b.h!==ref.h||typeof b.rgb!=='string'||b.rgb.length!==4*Math.ceil(ref.w*ref.h*3/3))fail(400,'image');rgb=Buffer.from(b.rgb,'base64');if(rgb.length!==ref.w*ref.h*3)fail(400,'image');}
 r.drawings.set(p.id,{w:ref.w,h:ref.h,rgb});
 if(r.drawings.size===r.capacity)this.evaluate(r);
 }
 evaluate(r){const round=r.round,s=r.stage,items={},individual=[];let combined,fgOriginal,fgDraw;
 if(s===2){combined=I.white(round.original.w,round.original.h);}
 if(s===3){combined=I.copy(round.bg);fgOriginal=I.white(round.original.w,round.original.h);fgDraw=I.white(round.original.w,round.original.h);}
 for(let i=0;i<r.players.length;i++){let p=r.players[i],part=round.parts[i],draw=r.drawings.get(p.id),score=I.score(part.ref,draw);p.scores.push(score);
 const k='p'+i,refKey=k+'-ref',drawKey=k+'-draw';items[refKey]=part.ref;items[drawKey]=draw;
 individual.push({type:'individual',player:p.name,playerId:p.id,hu:part.hu||null,en:part.en||null,score,mood:mood(score),refKey,drawKey});
 if(s===2)I.place(combined,draw,part.x,part.y);
 if(s===3){I.place(combined,draw,part.x,part.y,true);I.place(fgOriginal,part.ref,part.x,part.y,true);I.place(fgDraw,draw,part.x,part.y,true);}
 }
 let cards=[],gallery=[];
 if(s>1){let score=s===2?I.score(round.original,combined):I.score(fgOriginal,fgDraw);items['team-ref']=round.original;items['team-draw']=combined;
 const card={type:'team',score,mood:mood(score),refKey:'team-ref',drawKey:'team-draw'};cards.push(card);gallery.push(card);}
 cards.push(...individual);gallery.push(...individual);
 r.history.push({stage:s,items,cards,gallery});r.reviews=cards;r.index=0;r.phase='review';r.deadline=this.now()+this.reviewMs;
 }
 image(r,stage,key){const h=r.history.find(h=>h.stage===stage);if(!h||!Object.hasOwn(h.items,key))fail(404,'image');
 if(r.phase==='review'&&stage===r.stage){const allowed=r.reviews.slice(0,r.index+1).some(c=>c.refKey===key||c.drawKey===key);if(!allowed)fail(403,'phase');}
 return h.items[key];}
 state(r,p){const self=r.players.indexOf(p),base={code:r.code,capacity:r.capacity,seconds:r.seconds,hostId:r.host,selfId:p.id,phase:r.phase,stage:r.stage,deadline:r.deadline,serverNow:this.now(),players:r.players.map(u=>({id:u.id,name:u.name,ready:r.ready.has(u.id),submitted:r.drawings.has(u.id)})),readyCount:r.ready.size,submittedCount:r.drawings.size,ownSubmitted:r.drawings.has(p.id),ownReady:r.ready.has(p.id)};
 if(r.round&&['prep','countdown','draw','scan'].includes(r.phase)){const ref=r.round.parts[self].ref;base.reference={w:ref.w,h:ref.h};if(r.phase==='draw'){base.reference.hu=r.round.parts[self].hu||null;base.reference.en=r.round.parts[self].en||null;}}
 if(r.phase==='review')Object.assign(base,{review:r.reviews[r.index],reviewIndex:r.index,reviewTotal:r.reviews.length});
 if(r.phase==='final'){base.ranking=r.players.map(p=>({id:p.id,name:p.name,scores:p.scores,total:p.scores.reduce((a,b)=>a+b,0)})).sort((a,b)=>b.total-a.total);base.gallery=r.history.flatMap(h=>h.gallery.map(c=>({...c,stage:h.stage})));}
 return base;}
 sweep(){const now=this.now();for(const [code,r] of this.rooms){if(now-r.touched>6*60*60*1000)this.rooms.delete(code);else this.tick(r);}}
}
module.exports={Game,GameError,mood};
