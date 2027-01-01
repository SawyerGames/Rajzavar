'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const {Game}=require('../src/game');
const {assignQuote,prizes,roundSeconds}=require('../src/salon');
const I=require('../src/images'),P=require('../src/portrait');

function party(mode,capacity=2){
 let time=0;
 const game=new Game({now:()=>time});
 const opts={name:'Host',capacity,seconds:60,mode};
 const room=game.get(game.create(opts).code);
 for(let i=1;i<capacity;i++)game.join(room.code,{name:'Guest'+i});
 const players=room.players;
 function advance(ms){time+=ms;game.tick(room);}
 function start(){game.action(room,players[0],'start');game.action(room,players[0],'next');players.forEach(u=>game.ready(room,u));advance(3000);}
 return {game,room,players,start,advance};
}
test('the lobby validates modes and limits editing to the host',()=>{
 const {game,room,players,start}=party();
 assert.equal(room.mode,'classic');
 assert.throws(()=>party('unknown'),{code:'settings'});
 assert.throws(()=>game.settings(room,players[0],{name:'B',mode:'fake'}),{code:'settings'});
 game.settings(room,players[0],{name:'Host',mode:'rush'});
 game.settings(room,players[1],{name:'Viewer',mode:'memory',strictness:'mild',seconds:120});
 assert.equal(room.mode,'rush');assert.equal(room.strictness,'normal');assert.equal(room.seconds,60);
 start();
 assert.throws(()=>game.settings(room,players[0],{name:'Host',mode:'classic'}),{code:'phase'});
});
test('all three levels of memory mode have a separate, server-enforced 10-second preview',()=>{
 const {game:g,room:r,players,start,advance}=party('memory');start();
 for(let stage=1;stage<=3;stage++){
  if(stage>1){g.action(r,players[0],'next');players.forEach(p=>g.ready(r,p));advance(3000);}
  const me=players[0];assert.equal(r.phase,'memorize');
  advance(9999);assert.equal(g.reference(r,me),g.part(r,me).ref);
  advance(1);assert.equal(r.phase,'draw');assert.throws(()=>g.reference(r,me),{code:'phase'});
  assert.equal(g.state(r,me).reference.hu,undefined);advance(59999);assert.equal(r.phase,'draw');
  advance(1);assert.equal(r.phase,'scan');
  players.forEach(p=>g.submit(r,p,{blank:true}));
  if(stage===3)advance(10000*r.reviews.length);
  assert.equal(r.phase,'review');advance(r.reviews.length*10000);
 }
 assert.equal(r.phase,'final');assert.deepEqual(r.awards,[]);
});
test('the time pressure schedule shortens each stage without changing the configured base time',()=>{
 const {game:g,room:r,players,start,advance}=party('rush');start();
 for(const [idx,duration] of [60,45,30].entries()){
  if(idx){g.action(r,players[0],'next');players.forEach(p=>g.ready(r,p));advance(3000);}
  const state=g.state(r,players[1]);assert.equal(state.seconds,60);
  assert.equal(state.roundSeconds,duration);assert.equal(state.deadline-state.serverNow,duration*1000);
  advance(duration*1000);assert.equal(r.phase,'scan');
  players.forEach(p=>g.submit(r,p,{blank:true}));if(idx===2)advance(20000);advance(10000*r.reviews.length);
 }
 for(const seconds of [30,60,90,120,150,180]){
  const values=[1,2,3].map(stage=>roundSeconds({seconds,stage,mode:'rush'}));
  assert.ok(values[0]>values[1]&&values[1]>values[2]);assert.equal(values[2],seconds/2);
 }
});
test('upside down rotates every RGB triplet 180 degrees for display only',()=>{
 const {game:g,room:r,players,start,advance}=party('upside',3);start();
 const ref=g.part(r,players[0]).ref,d=g.reference(r,players[0]);
 assert.deepEqual(d.rgb.subarray(0,3),ref.rgb.subarray(-3));assert.deepEqual(I.upsideDown(d),ref);
 advance(60000);players.forEach(p=>g.submit(r,p,{w:ref.w,h:ref.h,rgb:ref.rgb.toString('base64')}));
 assert.equal(r.reviews[0].score,100);assert.deepEqual(g.image(r,1,'p0-ref'),ref);
 assert.deepEqual(g.state(r,players[1]).review,g.state(r,players[0]).review);
});
test('museum has two separate repeat-free decks and seamless full portrait reconstruction',()=>{
 const deck=I.createImageMemory({portrait:{seen:[]}}),works=new Set();
 for(const [stage,length] of [[1,6],[2,5]]){
  let last;
  for(let i=0;i<length;i++){
   const n=i%3+2,r=I.round(stage,n,deck,'museum');assert.ok(!works.has(r.id));works.add(r.id);last=r.id;
   assert.ok(r.credit.hu&&r.credit.en&&r.credit.artist&&r.credit.date);
   assert.equal(r.credit.source,'https://www.metmuseum.org/art/collection/search/'+r.id);
   assert.ok(r.original.rgb.length===r.original.w*r.original.h*3);
   if(stage===1)assert.strictEqual(r.parts[0].ref,r.parts[1].ref);
   if(stage===2){
    assert.equal(r.parts.length,n);
    const dst=I.white(r.original.w,r.original.h);
    P.composePortrait(dst,r.parts.map(part=>({draw:part.ref,part})));assert.deepEqual(dst.rgb,r.original.rgb);
   }
  }
  assert.notEqual(I.round(stage,2,deck,'museum').id,last);
 }
 assert.equal(deck.solo.seen.length,0);assert.equal(deck.portrait.seen.length,0);
 assert.ok(I.round(3,4,deck,'museum').bg);
});
test('museum credit is absent while drawing, available during review and linked to the correct work',()=>{
 const {game:g,room:r,players,start,advance}=party('museum');start();
 assert.equal(g.state(r,players[0]).reference.credit,undefined);
 advance(60000);players.forEach(p=>g.submit(r,p,{blank:true}));
 assert.deepEqual(g.state(r,players[1]).review.credit,r.round.credit);
});
test('each of four moods has 30 unique paired quips, drawn without replacement',()=>{
 const quotes=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../public/quotes.js'),'utf8')+'; CPQuotes');
 const room={quotes:{},round:{}};
 for(const mood of ['angry','unhappy','thinking','happy']){
  const seen=new Set(),phrases=quotes[mood];
  for(let i=0;i<30;i++){
   const c={mood};assignQuote(room,c);assert.ok(phrases[c.quote]?.every(v=>v.length>2));seen.add(c.quote);
  }
  assert.equal(seen.size,30);
  for(const lang of [0,1])assert.equal(new Set(phrases.map(p=>p[lang])).size,30);
 }
});
test('all five medals support ties and empty sheets cannot earn a side prize',()=>{
 const players=[{id:'p',scores:[80,87,68],expression:500},{id:'q',scores:[80,87,68],expression:500},{id:'r',scores:[1,1,1],expression:999}];
 const history=[2,3].map(stage=>({stage,cards:[{type:'team',score:85}]}));
 const awards=prizes({players,history});assert.equal(awards.length,5);
 for(const a of awards.slice(0,4))assert.deepEqual(a.ids,['p','q']);
 assert.deepEqual(awards[4].stages,[2,3]);assert.equal(awards[0].score,235);
 assert.deepEqual(awards[3].stages,[3]);assert.equal(awards[3].score,68);
});
test('photographed blank light-gray paper has no scoring advantage',()=>{
 const {game:g,room:r,players,start,advance}=party('classic');start();advance(60000);
 for(const p of players){
  const {w,h}=g.part(r,p).ref,raw=Buffer.alloc(w*h*3);
  for(let i=0;i<raw.length;i++)raw[i]=185+Math.floor(43*i/raw.length);
  g.submit(r,p,{w,h,rgb:raw.toString('base64')});
 }
 assert.ok(r.reviews.every(c=>c.score===1));
});
test('the last artist leaving releases a finished room and earlier departures leave the gallery open',()=>{
 const {game,room,players}=party('classic');
 room.phase='final';
 for(const [i,p] of players.entries()){
  game.action(room,p,'leave');
  assert.equal(game.rooms.has(room.code),i<players.length-1);
 }
});
test('a bundled studio shell contains every new dependency and no API responses',()=>{
 const base=path.join(__dirname,'../public');
 const worker=fs.readFileSync(path.join(base,'sw.js'),'utf8');
 assert.equal(worker,fs.readFileSync(path.join(base,'service-worker.js'),'utf8'));
 const files=vm.runInNewContext(worker.match(/const CORE=(\[[^;]+\]);/)[1]);
 for(const file of files){
  assert.ok(!file.startsWith('/api/'));assert.ok(fs.existsSync(path.join(base,file==='/'?'index.html':file.split('?')[0])),file);
 }
 const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
 for(const m of html.matchAll(/(?:href|src)="(\/[^"]+)"/g)){
  if(!m[1].endsWith('.mp3'))assert.ok(files.includes(m[1]),m[1]);
 }
});
test('the silhouette score favors a matching outline over an unrelated stroke pattern',()=>{
 const ref=I.white(144,192),outline=I.white(144,192),other=I.white(144,192);
 for(let y=0;y<192;y++)for(let x=0;x<144;x++){
  const i=(y*144+x)*3;
  const radius=Math.hypot((x-70)/50,(y-95)/70);
  if(radius<1)ref.rgb.fill(75,i,i+3);
  if(Math.abs(radius-1)<.04)outline.rgb.fill(15,i,i+3);
  if(x>=17&&x<20||y>=30&&y<33)other.rgb.fill(15,i,i+3);
 }
 assert.ok(I.score(ref,outline)>I.score(ref,other)+10);
});
