'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
test('dialogue markup uses a shared large character and speech bubble in each phase',()=>{
 // Exercise the real render functions without a browser dependency. Visual
 // layout still needs a device check; this verifies content and mood selection.
 const app={innerHTML:''},music={volume:0,paused:true,load(){},pause(){},play(){return Promise.resolve()}},fake={isConnected:false},saved=new Map();
 const storage={getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};
 const document={querySelector:s=>s==='#app'?app:s==='#music'?music:fake,getElementById:()=>fake,addEventListener(){},documentElement:{}};
 const ctx={document,localStorage:storage,sessionStorage:storage,navigator:{},window:{},setInterval(){},setTimeout(){},clearTimeout(){},fetch:async()=>{throw Error('offline')},console};
 let code=fs.readFileSync(path.join(__dirname,'../public/app.js'),'utf8');
 // Omit boot initialization, but execute the production renderer declarations.
 code=code.slice(0,code.lastIndexOf('setInterval(tick,120)'));
 vm.createContext(ctx);vm.runInContext(code,ctx);
 const run=script=>vm.runInContext(script,ctx);
 run(`state={stage:1,selfId:'a',hostId:'a',capacity:2,players:[{id:'a',name:'A',ready:false},{id:'b',name:'B',ready:false}],reference:{w:384,h:512},seconds:30,paintSeconds:60}; session={code:'1234'};renderWelcome();`);
 assert.match(app.innerHTML,/patron-bubble/);assert.match(app.innerHTML,/patron-talk\.webp/);assert.doesNotMatch(app.innerHTML,/1\. Szint –/);assert.doesNotMatch(app.innerHTML,/2\. Szint –/);
 for(const stage of [1,2,3]){run(`state.stage=${stage};renderPrep();`);assert.match(app.innerHTML,/patron-prep/);assert.match(app.innerHTML,/patron-bubble/);assert.match(app.innerHTML,/id="ready"/);}
 for(const mood of ['angry','unhappy','thinking','happy']){
  run(`state.review={type:'individual',player:'A',mood:'${mood}',score:75,refKey:'p0-ref',drawKey:'p0-draw'};state.reviewIndex=0;state.reviewTotal=3;renderReview();`);
  assert.match(app.innerHTML,new RegExp('patron-'+mood+'\\.webp'));assert.match(app.innerHTML,/dialogue-score">75/);assert.match(app.innerHTML,/id="refReview"/);assert.match(app.innerHTML,/id="drawReview"/);
 }
 run('renderBetween()');assert.match(app.innerHTML,/patron-bubble/);assert.match(app.innerHTML,/id="nextLevel"/);
});
