'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {Game,mood}=require('../src/game'),I=require('../src/images'),{createApp}=require('../server');
const getPlayer=(g,r,s)=>g.auth(r.code,s.token)[1];
test('patron threshold boundaries',()=>{for(const [score,m] of [[1,'angry'],[30,'angry'],[31,'unhappy'],[60,'unhappy'],[61,'thinking'],[80,'thinking'],[81,'happy'],[100,'happy']])assert.equal(mood(score),m)});
test('equal-area portraits cover the target with no overlap and similar detail',()=>{
 for(const n of [2,3,4]){
   const ranked=I.portraitCandidates(n);assert.equal(ranked.length,30);
   for(const {parts} of ranked){let coverage=new Uint8Array(I.W*I.H),sizes=[];for(const p of parts){sizes.push(p.w*p.h);for(let y=p.y;y<p.y+p.h;y++)for(let x=p.x;x<p.x+p.w;x++)coverage[y*I.W+x]++}assert.equal(coverage.every(v=>v===1),true);assert.ok(Math.max(...sizes)-Math.min(...sizes)<I.W*2);}
 }
});
test('all three levels work independently with 2, 3 and 4 players',()=>{
 for(const n of [2,3,4]) {
  let now=1000;const g=new Game({now:()=>now});const host=g.create({capacity:n,seconds:30,name:'Host'}),r=g.get(host.code);
  assert.throws(()=>g.action(r,r.players[0],'start'),{code:'notReady'});
  const sessions=[host];for(let i=1;i<n;i++)sessions.push(g.join(r.code,{name:'Painter '+i}));
  assert.throws(()=>g.join(r.code,{name:'Extra'}),{code:'full'});
  const p=r.players;
  assert.throws(()=>g.action(r,p[1],'start'),{code:'host'});g.action(r,p[0],'start');assert.equal(r.phase,'welcome');
  for(let stage=1;stage<=3;stage++){
   g.action(r,p[0],'next');assert.equal(r.stage,stage);assert.equal(r.phase,'prep');
   assert.throws(()=>g.reference(r,p[0]),{code:'phase'});
   p.forEach(u=>g.action(r,u,'ready'));assert.equal(r.phase,'countdown');
   now+=3000;g.tick(r);assert.equal(r.phase,'draw');
   if(stage===1)assert.strictEqual(g.reference(r,p[0]),g.reference(r,p[1]));
   if(stage===3)assert.equal(new Set(r.round.parts.map(x=>x.hu)).size,n);
   now+=30000;g.tick(r);assert.equal(r.phase,'scan');assert.throws(()=>g.reference(r,p[0]),{code:'phase'});
   p.forEach((u,i)=>{let {ref}=g.part(r,u);g.submit(r,u,i===n-1?{blank:true}:{w:ref.w,h:ref.h,rgb:ref.rgb.toString('base64')});});
   assert.equal(r.phase,'review');assert.equal(r.reviews.length,n+(stage===1?0:1));
   assert.equal(p[0].scores.at(-1),100);assert.equal(p[n-1].scores.at(-1),1);
   const other=r.reviews[1];assert.throws(()=>g.image(r,stage,other.drawKey),{code:'phase'});
   for(let i=0;i<r.reviews.length;i++){assert.equal(r.index,i);let c=r.reviews[i];assert.ok(g.image(r,stage,c.drawKey).rgb.length>0);now+=10000;g.tick(r);}
   assert.equal(r.phase,stage===3?'final':'between');
  }
  const st=g.state(r,p[0]);assert.equal(st.ranking.length,n);assert.equal(st.ranking[0].total,300);assert.equal(st.ranking.at(-1).total,3);assert.equal(st.gallery.length,3*n+2);
  assert.ok(st.gallery.every(c=>g.image(r,c.stage,c.drawKey).rgb.length>0));
 }
});
test('compositing white paper does not cover background',()=>{const bg=I.white(2,2);bg.rgb.fill(100);let drawing=I.white(1,1);I.place(bg,drawing,1,1,true);assert.ok(bg.rgb.every(x=>x===100));drawing.rgb.fill(0);I.place(bg,drawing,1,1,true);assert.deepEqual([...bg.rgb.subarray(9)],[0,0,0]);});
test('server endpoint security, PNG output, and manifest',async()=>{let now=1000;const {server}=createApp({now:()=>now});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 try{
  let res=await fetch(base+'/manifest.webmanifest');assert.equal((await res.json()).name,'Crazy Painter');
  assert.equal((await fetch(base+'/data/solo.json')).status,404);
  const post=async(path,body,token)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
  let h=await (await post('/api/rooms',{name:'A',capacity:2,seconds:30})).json(),root='/api/rooms/'+h.code;
  let p=await (await post(root+'/join',{name:'B'})).json();
  assert.equal((await fetch(base+root+'/state')).status,401);
  assert.equal((await post(root+'/action',{action:'start'},h.token)).status,200);
  assert.equal((await post(root+'/action',{action:'next'},h.token)).status,200);
  for(const s of [h,p])assert.equal((await post(root+'/action',{action:'ready'},s.token)).status,200);
  now+=3000;res=await fetch(base+root+'/reference',{headers:{Authorization:'Bearer '+h.token}});assert.equal(res.status,200);assert.equal(res.headers.get('content-type'),'image/png');assert.equal(Buffer.from(await res.arrayBuffer()).subarray(1,4).toString(),'PNG');
  now+=30000;assert.equal((await fetch(base+root+'/reference',{headers:{Authorization:'Bearer '+h.token}})).status,403);
  for(const s of [h,p])assert.equal((await post(root+'/submit',{blank:true},s.token)).status,200);
  res=await fetch(base+root+'/state',{headers:{Authorization:'Bearer '+h.token}});const state=await res.json();assert.equal(state.phase,'review');assert.equal(state.review.score,1);
 }finally{server.close();}
});
