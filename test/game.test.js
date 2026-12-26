import test from 'node:test';
import assert from 'node:assert/strict';
import {tiles,getArt,crop,assemble,SIZE} from '../src/images.js';
import {scoreImages} from '../src/scoring.js';
import {createServer} from '../src/server.js';
import {LIMITS,reward} from '../src/game.js';
test('Every 2–8-player grid covers the complete image exactly once',()=>{
  const art=getArt('L1-01');
  for(let n=2;n<=8;n++){
    const ts=tiles(n);assert.equal(ts.length,n);
    const marked=new Uint8Array(SIZE*SIZE);
    for(const t of ts)for(let y=t.y;y<t.y+t.h;y++)for(let x=t.x;x<t.x+t.w;x++)marked[y*SIZE+x]++;
    assert(marked.every(v=>v===1));
    assert.deepEqual(assemble(ts.map(tile=>({tile,raw:crop(art,tile)}))),art);
  }
});
test('Identical/empty/mismatched image scores',()=>{
  const a=getArt('L1-01'),b=getArt('L1-04'),ts=tiles(4);
  assert.equal(scoreImages(a,a,SIZE,ts).total,100);
  assert.equal(scoreImages(a,Buffer.alloc(SIZE*SIZE,255),SIZE,ts).total,0);
  assert(scoreImages(a,b,SIZE,ts).total<65);
  assert.deepEqual(reward(95,4,2),{success:true,earned:900,lives:3});
});
test('Actual HTTP two-client session: authorization, secret tiles, synchronized deadlines, scan, reveal, points, next round',async()=>{
  let now=1000;const server=createServer({clock:()=>now,limits:LIMITS});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const root='http://127.0.0.1:'+server.address().port;
  const call=async(path,method='GET',body,token)=>{
    const res=await fetch(root+'/api'+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
    return {status:res.status,data:await res.json()};
  };
  try{
    assert.equal((await fetch(root+'/')).status,200);
    assert.equal((await fetch(root+'/manifest.webmanifest')).status,200);
    assert.equal((await fetch(root+'/data/catalog.json')).status,404);
    const a=(await call('/rooms','POST',{name:'Anna',avatar:0})).data;
    const prefix='/rooms/'+a.code;
    const b=(await call(prefix+'/join','POST',{name:'Béla',avatar:1})).data;
    const act=(p,type,more={})=>call(prefix+'/action','POST',{type,...more},p.token);
    const state=async p=>(await call(prefix+'/state','GET',undefined,p.token)).data;
    assert.equal((await call(prefix+'/state')).status,401);
    assert.equal((await act(b,'start')).status,403);
    await act(a,'ready');await act(b,'ready');await act(a,'start');
    assert.equal((await state(a)).phase,'prepare');
    assert.equal((await state(a)).fragment,null);
    assert.equal((await call(prefix+'/join','POST',{name:'Csaba'})).status,409);
    await act(a,'ready');await act(b,'ready');
    const countdown=await state(a);assert.equal(countdown.phase,'countdown');
    assert.equal(countdown.deadline,(await state(b)).deadline);
    now=countdown.deadline;
    const ad=await state(a),bd=await state(b);
    assert.equal(ad.phase,'draw');assert.equal(bd.phase,'draw');
    assert(ad.fragment.startsWith('data:image/png;base64,'));
    assert.notEqual(ad.fragment,bd.fragment);
    assert.equal(ad.result,null);
    assert.equal((await act(a,'submit',{round:1,raster:''})).status,409);
    now=ad.deadline;
    const as=await state(a),bs=await state(b);assert.equal(as.phase,'scan');assert.equal(as.fragment,null);
    const blank=p=>Buffer.alloc(p.aspect.w*p.aspect.h,255).toString('base64');
    assert.equal((await act(a,'submit',{round:1,raster:'AAAA'})).status,400);
    assert.equal((await act(a,'submit',{round:1,raster:blank(as)})).status,200);
    assert.equal((await act(b,'submit',{round:1,raster:blank(bs)})).data.phase,'reveal');
    const ra=await state(a);assert(ra.result.drawing);assert.equal(ra.result.original,undefined);
    assert.equal((await call(prefix+'/gallery','GET',undefined,a.token)).data.entries.length,0);
    now=ra.deadline;const result=await state(a);assert.equal(result.phase,'result');assert.equal(result.result.score,0);assert.equal(result.lives,2);assert.equal(result.failures,1);
    assert.equal(result.result.drawing,(await state(b)).result.drawing);
    await act(a,'ready');await act(b,'ready');
    const next=await state(a);assert.equal(next.phase,'prepare');assert.equal(next.round,2);assert.equal(next.lives,2);
    assert.equal((await call(prefix+'/gallery','GET',undefined,a.token)).data.entries.length,1);
  }finally{await new Promise(resolve=>server.close(resolve));}
});
