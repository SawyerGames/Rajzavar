'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),I=require('../src/images'),Q=require('../src/portrait'),C=require('../src/colorize');
const fs=require('node:fs'),path=require('node:path');
function rect(im,x,y,w,h,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)im.rgb.set(c,(j*im.w+i)*3);}
const lum=(im,x,y)=>im.rgb[(y*im.w+x)*3];
test('portrait automatically matches short seam gaps without stretching or changing individual scans',()=>{
 const ref=I.white(200,120);rect(ref,20,60,160,3,[0,0,0]);rect(ref,25,20,10,40,[0,0,0]);rect(ref,165,60,10,40,[0,0,0]);
 const A={x:0,y:0,ref:I.crop(ref,0,0,100,120)},B={x:100,y:0,ref:I.crop(ref,100,0,100,120)};
 const a=I.copy(A.ref),b=I.white(100,120);rect(b,0,48,80,3,[0,0,0]);rect(b,65,58,10,42,[0,0,0]);
 const before=Buffer.from(b.rgb),old=I.white(200,120),out=I.white(200,120);
 Q.composePart(old,a,A);const oldB=Q.composePart(old,b,B);
 const [tfA,tfB]=Q.composePortrait(out,[{draw:a,part:A},{draw:b,part:B}]);
 assert.equal(tfA.scale,1);assert.equal(tfB.scale,oldB.scale);assert.ok(Math.abs(tfB.y-oldB.y)<=10);
 assert.deepEqual(b.rgb,before);assert.ok(lum(old,102,61)>220);assert.ok(lum(out,102,61)<150);
 assert.equal(lum(out,5,5),255);
});
test('automatic coloring keeps exact locations of outline features before whole-character scaling; adds only region color',()=>{
 const w=120,h=120,raw=I.white(w,h),ref=I.white(w,h);
 const border=[15,15,90,90];
 for(const im of [raw,ref]){rect(im,border[0],15,90,1,[0,0,0]);rect(im,15,104,90,1,[0,0,0]);rect(im,15,15,1,90,[0,0,0]);rect(im,104,15,1,90,[0,0,0]);rect(im,60,15,1,90,[0,0,0]);rect(im,25,40,16,1,[0,0,0]);}
 rect(ref,16,16,44,88,[205,56,47]);rect(ref,61,16,43,88,[62,100,161]);rect(ref,25,40,16,1,[0,0,0]);
 const immutable=Buffer.from(raw.rgb),color=C.erasePaper(raw,ref);
 assert.deepEqual(raw.rgb,immutable);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(lum(raw,x,y)===0)assert.ok(lum(color,x,y)<25,`stroke at ${x},${y}`);
 }
 assert.equal(color.alpha[0],0);assert.equal(color.alpha[20*w+20],255);
 const left=(65*w+36)*3,right=(65*w+85)*3;
 assert.ok(color.rgb[left]>color.rgb[left+2]+40);assert.ok(color.rgb[right+2]>color.rgb[right]+40);
 const placed=C.colorize(raw,ref);assert.equal(I.png(placed)[25],6);
 const bg=I.white(w,h);bg.rgb.fill(77);I.place(bg,placed,0,0,true);assert.equal(bg.rgb[0],77);assert.notEqual(bg.rgb[left],77);
});
test('character uses one uniform fit for every feature, keeping even a detached small accessory inside the cutout',()=>{
 const raw=I.white(120,160),ref=I.white(120,160);rect(raw,12,20,70,115,[0,0,0]);rect(raw,106,10,3,7,[0,0,0]);rect(ref,20,25,75,120,[175,70,40]);
 const p=C.erasePaper(raw,ref),out=C.colorize(raw,ref),tf=p.transform;
 assert.equal(tf.scale,out.transform.scale);
 const x=Math.floor(tf.x+107*tf.scale),y=Math.floor(tf.y+13*tf.scale);
 assert.ok(x>=0&&x<120&&y>=0&&y<160);assert.ok(out.alpha[y*120+x]>0);
 assert.equal(out.alpha[0],0);
});
test('blank white and slightly gray paper remain transparent; no character is invented',()=>{
 const ref=I.white(100,100);rect(ref,20,20,60,60,[170,70,35]);
 for(const value of [255,238,205]){const raw=I.white(100,100);raw.rgb.fill(value);const out=C.colorize(raw,ref);assert.ok(out.alpha.every(v=>v===0));}
});
test('the client has no manual coloring or whitening UI, and both commissioner animations exist',()=>{
 const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),js=read('public/app.js'),css=read('public/style.css');
 assert.doesNotMatch(js,/id="normalize"|id="paintSeconds"|route\('paint-start'\)|id="paintCanvas"|id="finishPaint"/);
 assert.doesNotMatch(read('public/index.html'),/painting\.js/);
 assert.doesNotMatch(read('public/scanner.js'),/normalize|whitening.*enabled/);
 assert.doesNotMatch(css,/\.speech-tail/);assert.match(css,/@keyframes patron-enter\{from\{transform:translateX\(110vw\)/);assert.match(css,/@keyframes patron-exit\{from\{transform:var\(--patron-exit-start,translateX\(0\)\)\}to\{transform:translateX\(-110vw\)/);
 assert.match(js,/await leavePatron\(\);[\s\S]*?await action\(type\)/);
});
test('a gray sheet surrounded by white crop padding does not turn into a gray rectangle in the combined art',()=>{
 const raw=I.white(140,160);rect(raw,15,20,110,120,[216,214,211]);
 rect(raw,40,50,45,2,[10,10,10]);rect(raw,40,90,45,2,[10,10,10]);rect(raw,40,50,2,42,[10,10,10]);rect(raw,83,50,2,42,[10,10,10]);
 const layer=Q.paperLayer(raw);
 assert.equal(layer.alpha[30*raw.w+25],0);assert.equal(layer.alpha[75*raw.w+60],0);
 assert.ok(layer.alpha[50*raw.w+60]>180);
});
