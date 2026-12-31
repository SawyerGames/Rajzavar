'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),version=require('../package.json').version;
function js(file){return fs.readFileSync(path.join(root,file),'utf8');}
function loadBoot(){
 const ctx={fetch,AbortController,setTimeout,clearTimeout,Date,navigator:{onLine:true},document:{getElementById:()=>null}};
 vm.createContext(ctx);vm.runInContext(js('public/boot.js'),ctx);return ctx.CPBoot;
}
test('readiness rejects Render HTML, even with HTTP 200, and waits for real version JSON',async()=>{
 const b=loadBoot();assert.equal(b.VERSION,version);
 const proxy=new Response('<html>Render starting</html>',{headers:{'Content-Type':'text/html'}});
 assert.equal(await b.probe('/healthz',{fetcher:async()=>proxy}),null);
 assert.equal(await b.probe('/healthz',{fetcher:async()=>new Response('starting',{status:503})}),null);
 assert.equal(await b.probe('/healthz',{fetcher:async()=>new Response('{"ok":true}',{headers:{'Content-Type':'application/json'}})}),null);
 const real={ok:true,version},good=()=>new Response(JSON.stringify(real),{headers:{'Content-Type':'application/json'}});
 assert.deepEqual(await b.probe('/healthz',{fetcher:async()=>good()}),real);
 let attempt=0,phases=[];
 assert.deepEqual(await b.wait({retryMs:2,onStatus:p=>phases.push(p),probeFn:async()=>++attempt>2?real:null}),real);
 assert.equal(attempt,3);assert.deepEqual(phases,['checking','waking','waking']);
});
test('a player may cancel a room readiness check without creating a room',async()=>{
 const b=loadBoot(),cancel=new AbortController();let attempts=0;
 const running=b.wait({retryMs:10000,signal:cancel.signal,probeFn:async()=>{attempts++;return null}});
 setTimeout(()=>cancel.abort(),5);
 await assert.rejects(running,{name:'AbortError'});assert.equal(attempts,1);
});
function mockWorker(network){
 const data=new Map(),handlers={},ctx={
  URL,Response,Request,AbortController,setTimeout,clearTimeout,
  location:{origin:'https://game.example'},
  self:{addEventListener:(type,fn)=>handlers[type]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}},
  caches:{open:async()=>({match:async k=>data.get(typeof k==='string'?k:new URL(k.url).pathname+new URL(k.url).search)||undefined,put:async(k,v)=>data.set(typeof k==='string'?k:new URL(k.url).pathname+new URL(k.url).search,v.clone())}),keys:async()=>[],delete:async()=>true},
  fetch:network
 };
 vm.createContext(ctx);vm.runInContext(js('public/sw.js'),ctx);
 return {ctx,data,handlers,nav:(query='')=>{let response;handlers.fetch({request:{url:'https://game.example/'+query,method:'GET',mode:'navigate'},respondWith:r=>response=r});return response;}};
}
const correct=(text='game',v=version,content='text/html')=>new Response(text,{headers:{'X-Crazy-Painter-Version':v,'Content-Type':content}});
test('cached home loads immediately while the server is asleep; health bypasses the cache',async()=>{
 let requests=0;const w=mockWorker(async()=>{requests++;return new Response('Render loading page',{headers:{'Content-Type':'text/html'}})});
 w.data.set('/',correct('cached Crazy Painter'));
 assert.equal(await (await w.nav()).text(),'cached Crazy Painter');assert.equal(requests,0);
 let intercepted=false;w.handlers.fetch({request:{url:'https://game.example/healthz',method:'GET',mode:'cors'},respondWith:()=>{intercepted=true;}});
 assert.equal(intercepted,false);
});
test('navigation fallback never displays or caches provider intermediary HTML',async()=>{
 const w=mockWorker(async()=>new Response('Render loading page',{headers:{'Content-Type':'text/html'}}));
 const response=await w.nav(),markup=await response.text();
 assert.match(markup,/A műterem ébredezik/);assert.doesNotMatch(markup,/Render loading page/);assert.equal(w.data.has('/'),false);
});
test('new server version can bypass an older cached shell',async()=>{
 const next='9.0.0',w=mockWorker(async()=>correct('new Crazy Painter',next));
 w.data.set('/',correct('cached game'));
 assert.equal(await (await w.nav('?update='+next)).text(),'new Crazy Painter');
 assert.equal(await w.data.get('/').text(),'cached game');
});
test('worker installation only accepts assets from the correct application build',async()=>{
 const bad=mockWorker(async p=>p.endsWith('app.js?v=25')?new Response('Render loading',{headers:{'Content-Type':'text/html'}}):correct('game'));
 await assert.rejects(vm.runInContext('installShell()',bad.ctx),/Studio not ready/);assert.equal(bad.data.has('/'),false);
 const good=mockWorker(async p=>correct('game: '+p));await vm.runInContext('installShell()',good.ctx);
 assert.ok(good.data.has('/'));assert.ok(good.data.has('/boot.js?v=25'));assert.ok(good.data.has('/assets/patron-talk.webp'));
});
test('static loading page shares the same theme and checks the public game status',()=>{
 assert.equal(js('docs/boot.js'),js('public/boot.js'));assert.equal(js('docs/boot.css'),js('public/boot.css'));
 assert.match(js('docs/index.html'),/boot-screen/);assert.match(js('docs/launch.js'),/CPBoot\.wait/);assert.match(js('docs/launch.js'),/location\.replace\(GAME\)/);
 const main=js('public/index.html');assert.match(main,/boot-screen/);assert.match(main,/boot\.js\?v=25/);
});
test('catalog and host can choose strictness; only host controls time; home credits are present',()=>{
 const app={innerHTML:''},music={volume:0,paused:true,load(){},pause(){},play(){return Promise.resolve()}},fake={isConnected:true},saved=new Map(),els=new Map();
 function el(s){if(!els.has(s))els.set(s,{value:'',isConnected:true});return els.get(s);}
 const storage={getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};
 const document={querySelector:s=>s==='#app'?app:s==='#music'?music:el(s),getElementById:s=>el('#'+s),addEventListener(){},documentElement:{}};
 const ctx={document,localStorage:storage,sessionStorage:storage,navigator:{},window:{},setInterval(){},setTimeout(){},clearTimeout(){},console};
 let code=js('public/app.js');code=code.slice(0,code.lastIndexOf('setInterval(tick,120)'));vm.createContext(ctx);vm.runInContext(code,ctx);
 const run=script=>vm.runInContext(script,ctx);
 run('renderHome()');assert.match(app.innerHTML,/SawyerGames/);assert.match(app.innerHTML,/A game by Zsolnai Tamás/);assert.match(app.innerHTML,new RegExp('v'+version.replaceAll('.','\\.')));
 run("openSettings('home')");assert.doesNotMatch(app.innerHTML,/id="seconds"/);assert.doesNotMatch(app.innerHTML,/id="paintSeconds"/);assert.doesNotMatch(app.innerHTML,/id="strictness"/);
 run("state={phase:'lobby',selfId:'b',hostId:'a',players:[{id:'a',name:'A'},{id:'b',name:'B'}],seconds:90,strictness:'strict'};openSettings('game')");
 assert.doesNotMatch(app.innerHTML,/id="seconds"/);assert.doesNotMatch(app.innerHTML,/id="paintSeconds"/);assert.doesNotMatch(app.innerHTML,/id="strictness"/);
 run("state.selfId='a';openSettings('game')");
 assert.match(app.innerHTML,/id="seconds"/);assert.doesNotMatch(app.innerHTML,/id="paintSeconds"/);assert.match(app.innerHTML,/id="strictness"/);assert.match(app.innerHTML,/value="strict" selected/);assert.match(app.innerHTML,/value="90" selected/);
 run('renderCatalog()');assert.match(app.innerHTML,/id="strictness"/);assert.match(app.innerHTML,/Enyhe/);assert.match(app.innerHTML,/Normális/);assert.match(app.innerHTML,/Szigorú/);
});
