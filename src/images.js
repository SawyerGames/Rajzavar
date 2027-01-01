'use strict';
const zlib=require('node:zlib');
const fs=require('node:fs');
const path=require('node:path');
const W=384,H=512;
const cache=new WeakMap();
const decodeJPEG = require('./vendor/jpeg-js/decoder');
function unpack(x) {
 const prior=cache.get(x);
 if (prior) return prior;
 const { w, h } = x;
 let rgb;
 if (x.jpeg) {
  // Only decode the game's own reference catalogue, never player input.
  const image=decodeJPEG(Buffer.from(x.jpeg,'base64'),{
   formatAsRGBA:false, tolerantDecoding:false, maxResolutionInMP:1, maxMemoryUsageInMB:24
  });
  if (image.width!==w || image.height!==h) throw Error('Invalid catalogue dimensions');
  rgb=image.data;
  if (x.paper) {
   // Keep the clean white margins exact, including small enclosed cut-outs.
   const bytes=Math.ceil(w*h/8);
   const paper=zlib.inflateSync(Buffer.from(x.paper,'base64'), {maxOutputLength:bytes});
   if(paper.length!==bytes) throw Error('Invalid paper mask');
   for(let i=0;i<w*h;i++) if(paper[i>>3]&(1<<(i&7))){
    const j=i*3;
    rgb[j]=rgb[j+1]=rgb[j+2]=255;
   }
  }
 } else {
  // Read the original, lossless catalogues as well.
  rgb=zlib.inflateSync(Buffer.from(x.rgb,'base64'),{maxOutputLength:w*h*3});
 }
 if(rgb.length!==w*h*3)throw Error('Invalid catalogue image');
 const im={w,h,rgb};
 cache.set(x,im);
 return im;
}
function white(w,h){return {w,h,rgb:Buffer.alloc(w*h*3,255)}}
function crop(im,x,y,w,h){const dst=white(w,h);for(let i=0;i<h;i++)im.rgb.copy(dst.rgb,i*w*3,((y+i)*im.w+x)*3,((y+i)*im.w+x+w)*3);return dst}
function place(dst,im,x,y,overlay=false){for(let j=0;j<im.h;j++)for(let i=0;i<im.w;i++){if(x+i<0||y+j<0||x+i>=dst.w||y+j>=dst.h)continue;const a=(j*im.w+i)*3,b=((y+j)*dst.w+x+i)*3;if(!overlay){im.rgb.copy(dst.rgb,b,a,a+3);continue;}if(im.alpha){const alpha=im.alpha[j*im.w+i]/255;for(let c=0;c<3;c++)dst.rgb[b+c]=Math.round(im.rgb[a+c]*alpha+dst.rgb[b+c]*(1-alpha));continue;}const light=Math.min(im.rgb[a],im.rgb[a+1],im.rgb[a+2])/255;for(let c=0;c<3;c++)dst.rgb[b+c]=Math.max(0,Math.min(255,Math.round(im.rgb[a+c]+(dst.rgb[b+c]-255)*light)));}}
function copy(im){return {w:im.w,h:im.h,rgb:Buffer.from(im.rgb)}}
let crcTable=Array.from({length:256},(_,i)=>{let c=i;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc(b){let v=0xffffffff;for(let i=0;i<b.length;i++)v=crcTable[(v^b[i])&255]^(v>>>8);return (v^0xffffffff)>>>0}
function chunk(t,b){const type=Buffer.from(t),out=Buffer.alloc(b.length+12);out.writeUInt32BE(b.length,0);type.copy(out,4);b.copy(out,8);out.writeUInt32BE(crc(out.subarray(4,b.length+8)),b.length+8);return out}
const pngCache=new WeakMap();
function png(im){
 if(pngCache.has(im))return pngCache.get(im);
 const channels=im.alpha?4:3,head=Buffer.alloc(13);head.writeUInt32BE(im.w,0);head.writeUInt32BE(im.h,4);head[8]=8;head[9]=im.alpha?6:2;
 const row=im.w*channels,raw=Buffer.alloc((row+1)*im.h),pixels=im.alpha?Buffer.alloc(im.w*im.h*4):im.rgb;
 if(im.alpha)for(let i=0;i<im.w*im.h;i++){im.rgb.copy(pixels,i*4,i*3,i*3+3);pixels[i*4+3]=im.alpha[i];}
 for(let y=0;y<im.h;y++){const p=y*(row+1);raw[p]=1;for(let i=0;i<row;i++)raw[p+i+1]=(pixels[y*row+i]-(i>=channels?pixels[y*row+i-channels]:0)+256)&255;}
 const result=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',zlib.deflateSync(raw,{level:4})),chunk('IEND',Buffer.alloc(0))]);pngCache.set(im,result);return result;
}
function resizeGray(im,w,h){let a=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let x0=Math.floor(x*im.w/w),x1=Math.max(x0+1,Math.floor((x+1)*im.w/w)),y0=Math.floor(y*im.h/h),y1=Math.max(y0+1,Math.floor((y+1)*im.h/h)),sum=0,n=0;for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){let p=(j*im.w+i)*3;sum+=(im.rgb[p]*.299+im.rgb[p+1]*.587+im.rgb[p+2]*.114)/255;n++;}a[y*w+x]=sum/n;}return a}
function features(im,w=72,h=96){
 const g=resizeGray(im,w,h), ink=new Float32Array(w*h),edge=new Float32Array(w*h),hist=new Float32Array(48);
 let amount=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x;ink[k]=Math.max(0,Math.min(1,(.96-g[k])*2.2));amount+=ink[k];let left=g[y*w+Math.max(0,x-1)],right=g[y*w+Math.min(w-1,x+1)],up=g[Math.max(0,y-1)*w+x],down=g[Math.min(h-1,y+1)*w+x];edge[k]=Math.min(1,Math.hypot(right-left,down-up)*2.5);hist[Math.min(7,Math.floor(y*8/h))*6+Math.min(5,Math.floor(x*6/w))]+=ink[k]+edge[k]*2;}
 return {g,ink,edge,hist,amount,w,h};
}
// Reuse distance weights across images instead of calling hypot for every
// pair of pixels. The server shares a CPU between all active rooms.
const kernels=new Map();
function tolerant(a,b,w,h,r=3){
 if(!kernels.has(r)){
  const weights=[];
  for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)weights.push(1-.55*Math.hypot(dx,dy)/(r*1.42));
  kernels.set(r,weights);
 }
 const weights=kernels.get(r),side=2*r+1;
 let support=0,match=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const v=a[y*w+x];if(v<.075)continue;
  const left=Math.max(x-r,0),right=Math.min(x+r,w-1),bottom=Math.min(y+r,h-1);
  let best=0;
  for(let yy=Math.max(0,y-r);yy<=bottom;yy++){
   let k=(yy-y+r)*side+left-x+r,ptr=yy*w+left;
   for(let xx=left;xx<=right;xx++)best=Math.max(best,b[ptr++]*weights[k++]);
  }
  support+=v;match+=v*Math.min(1,best/(v+.05));
 }
 return support?match/support:0;
}
// Compare the outer reach of the drawing by rows and columns. A filled
// illustration and a pencil outline can share the same outside shape.
function silhouette(a,b){
 let total=0,near=0;
 for(const vertical of [false,true]){
  const outer=vertical?a.w:a.h,inner=vertical?a.h:a.w;
  for(let y=0;y<outer;y++){
   let la=inner,lb=inner,ra=-1,rb=-1;
   for(let x=0;x<inner;x++){
    const i=vertical?x*a.w+y:y*a.w+x;
    if(a.ink[i]>.15){la=Math.min(x,la);ra=x;}
    if(b.ink[i]>.15){lb=Math.min(x,lb);rb=x;}
   }
   if(ra===-1&&rb===-1)continue;
   total++;
   if(ra<0||rb<0)continue;
   const deviation=(Math.abs(la-lb)+Math.abs(ra-rb))/(inner*.30);
   near+=Math.max(0,1-deviation);
  }
 }
 return total?near/total:0;
}
function score(ref,draw){
 if(ref.w===draw.w&&ref.h===draw.h&&ref.rgb.equals(draw.rgb))return 100;
 const a=features(ref),b=features(draw);
 if(b.amount<4)return 1;
 const edge=(tolerant(a.edge,b.edge,a.w,a.h,4)+tolerant(b.edge,a.edge,a.w,a.h,4))/2;
 const shape=(tolerant(a.ink,b.ink,a.w,a.h,4)+tolerant(b.ink,a.ink,a.w,a.h,4))/2;
 const sumA=a.hist.reduce((s,v)=>s+v,0)||1,sumB=b.hist.reduce((s,v)=>s+v,0)||1;
 let spatial=0;for(let i=0;i<a.hist.length;i++)spatial+=Math.min(a.hist[i]/sumA,b.hist[i]/sumB);
 const density=Math.min(a.amount,b.amount)/Math.max(a.amount,b.amount,1);
 const limits=silhouette(a,b);
 const similarity=Math.max(0,Math.min(1,.36*edge+.17*shape+.22*spatial+.05*density+.20*limits));
 // A forgiving curve for quick, imperfect pencil drawings; blank pages remain 1.
 return Math.max(1,Math.min(100,Math.round(1+99*Math.pow(similarity,.52))));
}
// Keep the familiar forgiving shape score, but include a modest actual
// color match for the final painting. Hue is measured only on chromatic pixels.
function colorProfile(im){
 const hue=new Float64Array(12);let amount=0;
 for(let i=0;i<im.rgb.length;i+=3){const r=im.rgb[i]/255,g=im.rgb[i+1]/255,b=im.rgb[i+2]/255,max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;if(d<.08||max<.1)continue;let h=max===r?(g-b)/d:max===g?2+(b-r)/d:4+(r-g)/d;h=(h+6)%6*2;const bin=Math.floor(h),f=h-bin;hue[bin]+=d*(1-f);hue[(bin+1)%12]+=d*f;amount+=d;}
 return {hue,amount:amount/(im.w*im.h)};
}
function scorePainted(ref,draw,shape=score(ref,draw)){
 if(shape===1||ref.rgb.equals(draw.rgb))return shape;
 const a=colorProfile(ref),b=colorProfile(draw);if(a.amount<.012)return shape;
 const aa=a.hue.reduce((s,v)=>s+v,0)||1,bb=b.hue.reduce((s,v)=>s+v,0)||1;
 let match=0;for(let i=0;i<12;i++)match+=Math.min(a.hue[i]/aa,b.hue[i]/bb);
 const coverage=Math.min(1,b.amount/(a.amount*.65));
 const color=100*Math.sqrt(match*coverage);
 return Math.max(1,Math.min(100,Math.round(shape*.85+color*.15)));
}
function makeLayouts(w,h,n){
 const recurse=(x,y,w,h,n)=>{
  if(n===1)return [[{x,y,w,h}]];
  let result=[];
  for(let a=1;a<n;a++){
   let left=Math.round(w*a/n),top=Math.round(h*a/n);
   for(const A of recurse(x,y,left,h,a))for(const B of recurse(x+left,y,w-left,h,n-a))result.push([...A,...B]);
   for(const A of recurse(x,y,w,top,a))for(const B of recurse(x,y+top,w,h-top,n-a))result.push([...A,...B]);
  }
  return result;
 };
 const unique=new Map();
 for(const parts of recurse(0,0,w,h,n)){
  const key=parts.map(p=>[p.x,p.y,p.w,p.h].join(',')).sort().join(';');
  if(!unique.has(key))unique.set(key,parts);
 }
 return [...unique.values()];
}
function complexityMap(im){const g=resizeGray(im,im.w,im.h),map=new Float32Array(im.w*im.h),p=new Float64Array((im.w+1)*(im.h+1));for(let y=0;y<im.h;y++)for(let x=0;x<im.w;x++){let i=y*im.w+x;const dx=Math.abs(g[i]-g[y*im.w+Math.min(x+1,im.w-1)]),dy=Math.abs(g[i]-g[Math.min(y+1,im.h-1)*im.w+x]);map[i]=Math.min(1,(dx+dy)*6)+.12*Math.max(0,(.96-g[i])*1.5);let q=(y+1)*(im.w+1)+x+1;p[q]=map[i]+p[q-1]+p[q-im.w-1]-p[q-im.w-2];}return r=>{let s=im.w+1,a=r.y*s+r.x,b=(r.y+r.h)*s+r.x;return (p[b+r.w]-p[b]-p[a+r.w]+p[a])/(r.w*r.h)};}
const catalog={solo:JSON.parse(fs.readFileSync(path.join(__dirname,'../data/solo.json'))),portraits:JSON.parse(fs.readFileSync(path.join(__dirname,'../data/portraits.json'))),scenes:JSON.parse(fs.readFileSync(path.join(__dirname,'../data/scenes.json')))};

const museum=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/museum.json')));
catalog.museumSolo=museum.filter(m=>m.group==='solo');
catalog.museumPortrait=museum.filter(m=>m.group==='portrait');
const balanced=new Map();
function portraitCandidates(n,masters=false){
 const key=(masters?'masters':'classic')+n;
 if(balanced.has(key))return balanced.get(key);
 let list=(masters?catalog.museumPortrait:catalog.portraits).map(p=>{const im=unpack(p),m=complexityMap(im);const layouts=makeLayouts(im.w,im.h,n).map(parts=>{const v=parts.map(m),avg=v.reduce((s,x)=>s+x,0)/n;return {parts,balance:Math.min(...v)/(Math.max(...v)||1)-.2*(Math.max(...v)-Math.min(...v))/(avg||1)};}).sort((a,b)=>b.balance-a.balance);return {p,...layouts[0]};}).sort((a,b)=>b.balance-a.balance);balanced.set(key,list);return list}
function shuffle(xs){const a=[...xs];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// A shuffled deck is exhausted before a new cycle starts; on rollover
// the last image cannot immediately repeat. Separate decks for level 3 sizes.
// Only validated catalog IDs are saved; no references or image bytes are public.
const poolIds={solo:catalog.solo.map(x=>String(x.id)),portrait:catalog.portraits.map(x=>String(x.id))};
for(const key of ['museumSolo','museumPortrait'])poolIds[key]=catalog[key].map(x=>String(x.id));
for(const n of [2,3,4])poolIds['scene'+n]=catalog.scenes.filter(s=>s.n===n).map(x=>String(x.id));
function createImageMemory(input){
 const out={};
 for(const [key,ids] of Object.entries(poolIds)){
  const d=input?.[key],seen=Array.isArray(d?.seen)?[...new Set(d.seen.filter(x=>typeof x==='string'&&ids.includes(x)))]:[];
  out[key]={seen,last:typeof d?.last==='string'&&ids.includes(d.last)?d.last:null};
 }
 return out;
}
const defaultMemory=createImageMemory();
function nextImage(key,memory=defaultMemory,random=Math.random){
 const ids=poolIds[key],deck=memory[key];
 let available=ids.filter(id=>!deck.seen.includes(id));
 if(!available.length){deck.seen=[];available=ids.length>1?ids.filter(id=>id!==deck.last):ids.slice();}
 const id=available[Math.min(available.length-1,Math.floor(random()*available.length))];
 deck.seen.push(id);deck.last=id;return id;
}
function round(stage,n,memory=defaultMemory,mode='classic'){
 const masters=mode==='museum';
 if(stage===1){const key=masters?'museumSolo':'solo',id=nextImage(key,memory),x=catalog[key].find(p=>String(p.id)===id),im=unpack(x);return {id,credit:x.credit,original:im,parts:Array.from({length:n},()=>({x:0,y:0,ref:im}))};}
 if(stage===2){const id=nextImage(masters?'museumPortrait':'portrait',memory),{p,parts}=portraitCandidates(n,masters).find(x=>String(x.p.id)===id),original=unpack(p);return {id,credit:p.credit,original,parts:shuffle(parts.map(r=>({...r,ref:crop(original,r.x,r.y,r.w,r.h)})))};}
 const id=nextImage('scene'+n,memory),x=catalog.scenes.find(s=>s.n===n&&String(s.id)===id);return {id,original:unpack(x.original),bg:unpack(x.bg),parts:shuffle(x.parts.map((p,order)=>({x:p.x,y:p.y,order,hu:p.hu,en:p.en,ref:unpack(p)})))};
}
// A presentation transform only. All comparison and composition stays upright.
function upsideDown(im){
 const out=white(im.w,im.h);
 for(let i=0,j=im.rgb.length-3;i<im.rgb.length;i+=3,j-=3){
  out.rgb[i]=im.rgb[j];out.rgb[i+1]=im.rgb[j+1];out.rgb[i+2]=im.rgb[j+2];
 }
 return out;
}
// Variation in local line weight, direction and spatial coverage. Used only
// to grant a lighthearted side award, never to change the score.
function expressiveness(im){
 const f=features(im),bins=new Float64Array(8),weights=new Float64Array(6);
 for(let y=1;y<f.h-1;y++)for(let x=1;x<f.w-1;x++){
  const i=y*f.w+x,weight=f.edge[i];
  if(weight<.075)continue;
  const dir=Math.atan2(f.g[i+f.w]-f.g[i-f.w],f.g[i+1]-f.g[i-1]);
  bins[(Math.round(dir*8/Math.PI)+8)%8]+=weight;
  weights[Math.round(f.ink[i]*5)]+=weight;
 }
 const entropy=arr=>{
  const sum=arr.reduce((a,b)=>a+b,0)||1;
  return arr.reduce((e,v)=>v?e-(v/sum)*Math.log(v/sum):e,0)/Math.log(arr.length);
 };
 return Math.round(1000*(.5*entropy(bins)+.25*entropy(weights)+.25*entropy(f.hist)));
}
module.exports={W,H,upsideDown,expressiveness,white,crop,place,copy,png,score,scorePainted,round,makeLayouts,portraitCandidates,createImageMemory,nextImage};
