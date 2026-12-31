'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),zlib=require('node:zlib');
const {Game,mood}=require('../src/game'),I=require('../src/images'),P=require('../src/paint'),{createApp}=require('../server');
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
   p.forEach((u,i)=>{let {ref}=g.part(r,u),body={w:ref.w,h:ref.h,rgb:ref.rgb.toString('base64')};
    if(i===n-1)g.submit(r,u,{blank:true});
    else if(stage!==3)g.submit(r,u,body);
    else{assert.throws(()=>g.submit(r,u,body),{code:'paintRequired'});
     assert.deepEqual(g.startPaint(r,u,body),{ok:true});assert.equal(g.state(r,u).ownPaint,undefined);
    }});
   if(stage===3){
    assert.equal(r.phase,'sketchReview');assert.equal(r.sketchCards.length,n);assert.equal(r.sketchCards[0].score,100);assert.equal(p[0].scores.length,2);
    assert.throws(()=>g.paintData(r,p[0]),{code:'phase'});
    assert.throws(()=>g.image(r,3,r.sketchCards[1].drawKey),{code:'phase'});
    for(let i=0;i<n;i++){assert.equal(r.index,i);assert.ok(g.image(r,3,r.reviews[i].drawKey).rgb.length);now+=10000;g.tick(r);}
    assert.equal(r.phase,'paint');
    for(let i=0;i<n-1;i++){const paint=g.paintData(r,p[i]);assert.equal(paint.deadline,now+60000);const rgba=Buffer.alloc(paint.w*paint.h*4);for(let z=0;z<rgba.length;z+=4){rgba[z]=240;rgba[z+1]=130;rgba[z+2]=60;rgba[z+3]=180;}g.paintUpdate(r,p[i],{rgba:rgba.toString('base64'),seq:1,finish:false});}
    now+=63500;g.tick(r);
   }
   assert.equal(r.phase,'review');assert.equal(r.reviews.length,n+(stage===1?0:1));
   if(stage!==3)assert.equal(p[0].scores.at(-1),100);else assert.ok(p[0].scores.at(-1)>1);
   assert.equal(p[n-1].scores.at(-1),1);
   const other=r.reviews[1];assert.throws(()=>g.image(r,stage,other.drawKey),{code:'phase'});
   for(let i=0;i<r.reviews.length;i++){assert.equal(r.index,i);let c=r.reviews[i];assert.ok(g.image(r,stage,c.drawKey).rgb.length>0);now+=10000;g.tick(r);}
   assert.equal(r.phase,stage===3?'final':'between');
  }
  const st=g.state(r,p[0]);assert.equal(st.ranking.length,n);assert.ok(st.ranking[0].total>200&&st.ranking[0].total<=300);assert.equal(st.ranking.at(-1).total,3);assert.equal(st.gallery.length,4*n+2);
  assert.ok(st.gallery.every(c=>g.image(r,c.stage,c.drawKey).rgb.length>0));
 }
});
test('compositing white paper does not cover background',()=>{const bg=I.white(2,2);bg.rgb.fill(100);let drawing=I.white(1,1);I.place(bg,drawing,1,1,true);assert.ok(bg.rgb.every(x=>x===100));drawing.rgb.fill(0);I.place(bg,drawing,1,1,true);assert.deepEqual([...bg.rgb.subarray(9)],[0,0,0]);});
test('server endpoint security, PNG output, and manifest',async()=>{let now=1000;const {server}=createApp({now:()=>now});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 try{
  let res=await fetch(base+'/healthz');assert.equal(res.headers.get('access-control-allow-origin'),'*');assert.equal((await res.json()).version,'2.4.0');
  res=await fetch(base+'/');assert.equal(res.headers.get('x-crazy-painter-version'),'2.4.0');assert.match(await res.text(),/boot-screen/);
  res=await fetch(base+'/boot.js?v=24');assert.equal(res.headers.get('x-crazy-painter-version'),'2.4.0');assert.equal(res.status,200);
  res=await fetch(base+'/manifest.webmanifest');assert.equal((await res.json()).name,'Crazy Painter');
  assert.equal((await fetch(base+'/data/solo.json')).status,404);
  const post=async(path,body,token)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
  let h=await (await post('/api/rooms',{name:'A',capacity:2,seconds:30})).json(),root='/api/rooms/'+h.code;
  let p=await (await post(root+'/join',{name:'B'})).json();
  assert.equal((await post(root+'/settings',{name:'A',seconds:30,paintSeconds:150},h.token)).status,200);
  assert.equal((await post(root+'/settings',{name:'B2',seconds:180,paintSeconds:180},p.token)).status,200);
  let lobby=await (await fetch(base+root+'/state',{headers:{Authorization:'Bearer '+h.token}})).json();assert.equal(lobby.seconds,30);assert.equal(lobby.paintSeconds,150);assert.equal(lobby.players[1].name,'B2');
  assert.equal((await fetch(base+root+'/state')).status,401);
  assert.equal((await post(root+'/action',{action:'start'},h.token)).status,200);
  assert.equal((await post(root+'/action',{action:'next'},h.token)).status,200);
  for(const s of [h,p])assert.equal((await post(root+'/action',{action:'ready'},s.token)).status,200);
  now+=3000;res=await fetch(base+root+'/reference',{headers:{Authorization:'Bearer '+h.token}});assert.equal(res.status,200);assert.equal(res.headers.get('content-type'),'image/png');assert.equal(Buffer.from(await res.arrayBuffer()).subarray(1,4).toString(),'PNG');
  now+=30000;assert.equal((await fetch(base+root+'/reference',{headers:{Authorization:'Bearer '+h.token}})).status,403);
  for(const s of [h,p])assert.equal((await post(root+'/submit',{blank:true},s.token)).status,200);
  res=await fetch(base+root+'/state',{headers:{Authorization:'Bearer '+h.token}});const state=await res.json();assert.equal(state.phase,'review');assert.equal(state.review.score,1);
  // Complete the first two levels and enter the new third-level coloring API.
  now+=20000;await post(root+'/action',{action:'next'},h.token);
  for(const s of [h,p])await post(root+'/action',{action:'ready'},s.token);
  now+=33000;for(const s of [h,p])assert.equal((await post(root+'/submit',{blank:true},s.token)).status,200);
  now+=30000;assert.equal((await post(root+'/action',{action:'next'},h.token)).status,200);
  for(const s of [h,p])await post(root+'/action',{action:'ready'},s.token);
  now+=33000;const prep=await (await fetch(base+root+'/state',{headers:{Authorization:'Bearer '+h.token}})).json();
  assert.equal(prep.stage,3);assert.equal(prep.phase,'scan');
  const drawing=I.white(prep.reference.w,prep.reference.h);
  for(let y=10;y<drawing.h-10;y++)for(let x=10;x<drawing.w-10;x++)if(x===10||x===drawing.w-11||y===10||y===drawing.h-11)drawing.rgb.fill(20,(y*drawing.w+x)*3,(y*drawing.w+x)*3+3);
  const started=await post(root+'/paint-start',{w:drawing.w,h:drawing.h,rgb:drawing.rgb.toString('base64')},h.token);assert.equal(started.status,200);const paint=await started.json();
  assert.deepEqual(paint,{ok:true});
  assert.equal((await fetch(base+root+'/paint-data',{headers:{Authorization:'Bearer '+h.token}})).status,409);
  assert.equal((await post(root+'/submit',{blank:true},p.token)).status,200);
  const sketch=await (await fetch(base+root+'/state',{headers:{Authorization:'Bearer '+h.token}})).json();assert.equal(sketch.phase,'sketchReview');assert.equal(sketch.review.kind,'sketch');
  now+=20000;
  const data=await (await fetch(base+root+'/paint-data',{headers:{Authorization:'Bearer '+h.token}})).json();assert.equal(data.deadline,now+150000);
  assert.equal((await post(root+'/paint-update',{rgba:zlib.deflateSync(Buffer.alloc(data.w*data.h*4)).toString('base64'),encoding:'deflate',seq:1,finish:true},h.token)).status,200);
  const review=await (await fetch(base+root+'/state',{headers:{Authorization:'Bearer '+h.token}})).json();assert.equal(review.phase,'review');assert.equal(review.stage,3);
 }finally{server.close();}
});

test('lobby accepts 30–180 seconds and only the host controls shared timers',()=>{
 const g=new Game(),h=g.create({capacity:2,seconds:180,paintSeconds:150,name:'Host'}),r=g.get(h.code),b=g.join(r.code,{name:'Guest'});
 const p=r.players;assert.equal(r.seconds,180);assert.equal(r.paintSeconds,150);
 g.settings(r,p[1],{name:'Guest two',seconds:30,paintSeconds:30});assert.equal(r.seconds,180);assert.equal(r.paintSeconds,150);assert.equal(p[1].name,'Guest two');
 assert.throws(()=>g.settings(r,p[1],{name:'Host',seconds:30,paintSeconds:30}),{code:'duplicate'});
 g.settings(r,p[0],{name:'Host',seconds:150,paintSeconds:180});assert.equal(r.seconds,150);assert.equal(r.paintSeconds,180);
 assert.throws(()=>g.settings(r,p[0],{name:'Host',seconds:20,paintSeconds:60}),{code:'settings'});
});
test('original strokes are unmodified; final cutout is opaque inside and transparent outside',()=>{
 const w=120,h=120,raw=I.white(w,h);
 for(let y=20;y<=100;y++)for(let x=20;x<=100;x++)if(x===20||x===100||y===20||y===100)raw.rgb.fill(0,(y*w+x)*3,(y*w+x)*3+3);
 const p=P.createPaint(raw),start=P.mergePaint(p);
 assert.ok(p.ink[20*w+60]>200);assert.equal(p.ink[21*w+60],0);assert.deepEqual(p.scan,raw.rgb);assert.equal(start.rgb[(21*w+60)*3],255);assert.equal(start.alpha[60*w+60],255);assert.equal(start.rgb[(60*w+60)*3],255);assert.equal(p.ink[60*w+60],0);
 assert.equal(p.mask[60*w+60],255);assert.equal(p.mask[5*w+5],0);
 const rgba=Buffer.alloc(w*h*4);for(let i=0;i<rgba.length;i+=4){rgba[i]=205;rgba[i+1]=40;rgba[i+2]=55;rgba[i+3]=255;}
 const finished=P.mergePaint(p,rgba);assert.equal(finished.alpha[5*w+5],0);assert.deepEqual([...finished.rgb.subarray((5*w+5)*3,(5*w+5)*3+3)],[255,255,255]);
 assert.deepEqual([...finished.rgb.subarray((20*w+60)*3,(20*w+60)*3+3)],[...start.rgb.subarray((20*w+60)*3,(20*w+60)*3+3)]);
 assert.equal(finished.alpha[60*w+60],255);assert.ok(finished.rgb[(60*w+60)*3]>finished.rgb[(60*w+60)*3+1]);
 const bg=I.white(w,h);bg.rgb.fill(100);I.place(bg,finished,0,0,true);assert.equal(bg.rgb[(5*w+5)*3],100);assert.ok(bg.rgb[(60*w+60)*3]>100);
});
test('forgiving scores remain ordered for identical, approximate and blank drawings',()=>{
 const ref=I.white(100,100),near=I.white(100,100),blank=I.white(100,100);
 for(let y=20;y<80;y++)for(let x=20;x<80;x++)if(x===20||x===79||y===20||y===79){ref.rgb.fill(0,(y*100+x)*3,(y*100+x)*3+3);near.rgb.fill(0,((y+2)*100+(x+3))*3,((y+2)*100+(x+3))*3+3);}
 assert.equal(I.score(ref,ref),100);assert.equal(I.score(ref,blank),1);assert.ok(I.score(ref,near)>=70);assert.ok(I.score(ref,near)<100);
});

test('each painter receives their own full coloring deadline and last draft is committed',()=>{
 let now=100;const g=new Game({now:()=>now});const h=g.create({capacity:2,seconds:30,paintSeconds:60,name:'A'}),r=g.get(h.code);g.join(r.code,{name:'B'});
 r.stage=3;g.begin(r);for(const p of r.players)g.ready(r,p);now+=33000;g.tick(r);
 assert.equal(r.phase,'scan');
 const p1=r.players[0],p2=r.players[1],make=p=>{const {ref}=g.part(r,p);return {w:ref.w,h:ref.h,rgb:ref.rgb.toString('base64')}};
 g.startPaint(r,p1,make(p1));now+=28000;g.startPaint(r,p2,make(p2));
 assert.equal(r.phase,'sketchReview');now+=20000;g.tick(r);assert.equal(r.phase,'paint');
 const a=g.paintData(r,p1);now+=28000;const b=g.paintData(r,p2);assert.equal(b.deadline-a.deadline,28000);
 const draft=Buffer.alloc(a.w*a.h*4,170);g.paintUpdate(r,p1,{rgba:zlib.deflateSync(draft).toString('base64'),encoding:'deflate',seq:2,finish:false});
 // A delayed older autosave must never replace a newer draft.
 g.paintUpdate(r,p1,{rgba:Buffer.alloc(draft.length).toString('base64'),seq:1,finish:false});assert.equal(r.paints.get(p1.id).seq,2);
 now=a.deadline+3500;g.tick(r);assert.equal(r.phase,'paint');assert.ok(r.drawings.has(p1.id));assert.ok(!r.drawings.has(p2.id));assert.equal(g.state(r,p2).ownPaint.deadline,b.deadline);
 now=b.deadline+3500;g.tick(r);assert.equal(r.phase,'review');assert.equal(r.drawings.size,2);
});

test('uncolored interiors are white despite slightly gray paper; exterior stays transparent',()=>{
 const w=120,h=120,raw=I.white(w,h);raw.rgb.fill(241);
 for(let y=20;y<=100;y++)for(let x=20;x<=100;x++)if(x===20||x===100||y===100||(y===20&&Math.abs(x-60)>2))raw.rgb.fill(45,(y*w+x)*3,(y*w+x)*3+3);
 const p=P.createPaint(raw),rgba=Buffer.alloc(w*h*4);
 // Paint outside the shape, then paint only one inside location.
 rgba.set([210,40,60,255],(5*w+5)*4);rgba.set([210,40,60,255],(55*w+55)*4);
 const final=P.mergePaint(p,rgba);assert.equal(final.alpha[5*w+5],0);assert.equal(final.alpha[70*w+70],255);
 assert.deepEqual([...final.rgb.subarray((70*w+70)*3,(70*w+70)*3+3)],[255,255,255]);
 assert.deepEqual([...final.rgb.subarray((55*w+55)*3,(55*w+55)*3+3)],[210,40,60]);
 const bg=I.white(w,h);bg.rgb.fill(70);I.place(bg,final,0,0,true);assert.equal(bg.rgb[(70*w+70)*3],255);assert.equal(bg.rgb[(5*w+5)*3],70);
});
test('painted evaluation rewards matching colors, while the drawing score is separate',()=>{
 const ref=I.white(100,100),correct=I.white(100,100),wrong=I.white(100,100);
 for(let y=20;y<80;y++)for(let x=20;x<80;x++){const i=(y*100+x)*3;ref.rgb.set([210,45,36],i);correct.rgb.set([205,50,45],i);wrong.rgb.set([35,92,230],i);}
 assert.equal(I.scorePainted(ref,ref),100);assert.ok(I.scorePainted(ref,correct)>I.scorePainted(ref,wrong));assert.equal(I.scorePainted(ref,I.white(100,100)),1);
});

test('every deck uses all eligible images before repeating, including all 30 portraits',()=>{
 const memory=I.createImageMemory();
 for(const [key,count] of [['solo',20],['portrait',30],['scene2',4],['scene3',3],['scene4',3]]){
  const first=Array.from({length:count},()=>I.nextImage(key,memory));assert.equal(new Set(first).size,count);
  // Serialize and restore the same memory as the phone does across reloads/deploys.
  const restored=I.createImageMemory(JSON.parse(JSON.stringify(memory))),next=I.nextImage(key,restored);
  assert.notEqual(next,first.at(-1));assert.equal(restored[key].seen.length,1);
  const second=[next,...Array.from({length:count-1},()=>I.nextImage(key,restored))];assert.equal(new Set(second).size,count);
 }
 const clean=I.createImageMemory({solo:{seen:['31','31','not-an-id',1],last:'bad'}});assert.deepEqual(clean.solo,{seen:['31'],last:null});
 const all=I.createImageMemory();const ids=new Set();
 for(let i=0;i<30;i++)ids.add(I.round(2,2+i%3,all).id);
 assert.equal(ids.size,30);
});
test('image memory is shared with the team and persists through a fresh server instance',()=>{
 let g=new Game(),h=g.create({capacity:2,name:'A',seconds:30}),r=g.get(h.code);g.join(r.code,{name:'B'});
 r.stage=1;g.begin(r);const first=r.round.id,memory=JSON.parse(JSON.stringify(g.state(r,r.players[1]).imageMemory));assert.deepEqual(memory.solo.seen,[first]);
 g=new Game();h=g.create({capacity:2,name:'B',seconds:30,imageMemory:memory});r=g.get(h.code);g.join(r.code,{name:'A'});r.stage=1;g.begin(r);
 assert.notEqual(r.round.id,first);assert.equal(r.imageMemory.solo.seen.length,2);
});
test('portrait layer removes pale gray paper and scales content proportionally without altering the scan',()=>{
 const Q=require('../src/portrait'),ref=I.white(100,120),draw=I.white(100,120);
 // Lightly tinted paper and a significantly smaller, displaced drawing.
 for(let i=0;i<draw.rgb.length;i+=3)draw.rgb.set([236,231,224],i);
 const rect=(im,x,y,w,h,rgb)=>{for(let k=y;k<y+h;k++)for(let j=x;j<x+w;j++)im.rgb.set(rgb,(k*im.w+j)*3)};
 rect(ref,20,30,60,60,[0,0,0]);rect(draw,40,50,30,30,[0,0,0]);
 const original=Buffer.from(draw.rgb),out=I.white(180,160),part={x:35,y:15,ref};
 const layer=Q.paperLayer(draw);assert.equal(layer.alpha[0],0);assert.ok(layer.alpha[60*100+50]>240);
 const transform=Q.composePart(out,draw,part);
 assert.ok(Math.abs(transform.scale-2)<.15);assert.deepEqual(draw.rgb,original);
 assert.ok(out.rgb[(60*out.w+75)*3]<25);assert.equal(out.rgb[(5*out.w+5)*3],255);
 const visible=Q.paperLayer(out,true).bounds;assert.ok(Math.abs(visible.w-visible.h)<=1);assert.ok(Math.abs(visible.w-60)<4);
 // A second overlapping blank sheet does not wipe the first painter's strokes.
 const blank=I.white(100,120);blank.rgb.fill(233);const before=Buffer.from(out.rgb);Q.composePart(out,blank,part);assert.deepEqual(out.rgb,before);
});
test('a perfect portrait composed from all source parts has no seams',()=>{
 const Q=require('../src/portrait'),r=I.round(2,4,I.createImageMemory()),out=I.white(r.original.w,r.original.h);
 for(const p of r.parts)Q.composePart(out,p.ref,p);
 assert.deepEqual(out.rgb,r.original.rgb);
});
