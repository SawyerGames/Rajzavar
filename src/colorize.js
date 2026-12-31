'use strict';
// Deterministic, reference-palette coloring. The reference supplies colors,
// NOT shapes, textures or body parts. Region boundaries come only from the
// uploaded scan. No external service, AI fee or photo transfer.
const {paperLayer}=require('./portrait'),{createPaint}=require('./paint');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const luma=(r,g,b)=>.299*r+.587*g+.114*b;
function characterTransform(drawBounds,refBounds,w,h){
 if(!drawBounds||!refBounds)return {scale:1,x:0,y:0};
 const d=drawBounds,r=refBounds;
 // Uniform scale fits the drawn silhouette into the original character's
 // position; no stretch, rotation or alteration of individual features.
 const scale=Math.min(r.w/d.w,r.h/d.h,w/d.w,h/d.h);
 const x=clamp((r.x0+r.x1)/2-(d.x0+d.x1)*scale/2,-d.x0*scale,w-d.x1*scale);
 const y=clamp((r.y0+r.y1)/2-(d.y0+d.y1)*scale/2,-d.y0*scale,h-d.y1*scale);
 return {scale,x,y};
}
function erasePaper(scan,ref){
 const layer=paperLayer(scan,scan.rgb.equals(ref.rgb)),refLayer=paperLayer(ref,true),{w,h}=scan,n=w*h;
 if(!layer.bounds)return {w,h,rgb:Buffer.alloc(n*3,255),alpha:Buffer.alloc(n),transform:{scale:1,x:0,y:0}};
 const {mask}=createPaint({w,h,rgb:layer.rgb});
 const ink=layer.alpha,blocked=new Uint8Array(n),labels=new Int32Array(n).fill(-1),q=new Int32Array(n);
 // Close tiny gaps only in the segmentation barriers. Actual line pixels
 // are never dilated, redrawn or otherwise geometrically modified.
 for(let i=0;i<n;i++)if(ink[i]>83)blocked[i]=1;
 const barrier=Uint8Array.from(blocked);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;
  if(!blocked[i]&&((blocked[i-1]&&blocked[i+1])||(blocked[i-w]&&blocked[i+w])))barrier[i]=1;
 }
 // Include all actual cutout pixels, including small detached accessories
 // such as ears, teeth or a held object, when calculating the whole-image fit.
 let x0=w,x1=0,y0=h,y1=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(mask[i]||ink[i]>=18){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);}}
 const fullBounds=x1>x0&&y1>y0?{x0,x1,y0,y1,w:x1-x0,h:y1-y0}:layer.bounds;
 const tf=characterTransform(fullBounds,refLayer.bounds,w,h);
 // One color per actual region, chosen by a weighted palette vote from
 // mapped positions in the reference. The reference pixels themselves
 // are never painted into the drawing or copied as texture.
 const palette=[],global=new Map();
 function sample(x,y){
  const X=clamp(Math.round(tf.x+x*tf.scale),0,ref.w-1),Y=clamp(Math.round(tf.y+y*tf.scale),0,ref.h-1),i=(Y*ref.w+X)*3;
  const r=ref.rgb[i],g=ref.rgb[i+1],b=ref.rgb[i+2];
  return {r,g,b,white:Math.min(r,g,b)>239,black:luma(r,g,b)<43};
 }
 function vote(hist,c,weight=1){
  if(c.black)return;
  // Quantized palette groups antialiasing and closely related tones.
  const key=c.white?'paper':[c.r,c.g,c.b].map(v=>Math.round(v/48)).join('/');
  let p=hist.get(key);if(!p)hist.set(key,p={n:0,r:0,g:0,b:0,key});
  p.n+=weight;p.r+=c.r*weight;p.g+=c.g*weight;p.b+=c.b*weight;
 }
 for(let y=0;y<ref.h;y+=2)for(let x=0;x<ref.w;x+=2){const i=(y*ref.w+x)*3,r=ref.rgb[i],g=ref.rgb[i+1],b=ref.rgb[i+2];if(Math.min(r,g,b)<235)vote(global,{r,g,b,white:false,black:luma(r,g,b)<43});}
 const choose=(hist,allowWhite=true)=>{
  const candidates=[...hist.values()].filter(p=>allowWhite||p.key!=='paper').sort((a,b)=>b.n-a.n);
  const p=candidates[0];return p?[p.r/p.n,p.g/p.n,p.b/p.n]:null;
 };
 const fallback=choose(global,false)||[223,190,144];
 let id=0;
 for(let seed=0;seed<n;seed++){
  if(!mask[seed]||barrier[seed]||labels[seed]!==-1)continue;
  let head=0,tail=0;const votes=new Map();let minY=h,maxY=0;
  const visit=i=>{if(mask[i]&&!barrier[i]&&labels[i]===-1){labels[i]=id;q[tail++]=i;}};
  visit(seed);
  while(head<tail){
   const i=q[head++],x=i%w,y=Math.floor(i/w);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
   if(head%2===1)vote(votes,sample(x,y));
   if(x>0)visit(i-1);if(x<w-1)visit(i+1);if(y>0)visit(i-w);if(y<h-1)visit(i+w);
  }
  // White is a valid color (eyes, teeth, clothing). For a large region
  // accidentally aligned with empty paper, favor the reference palette.
  let color=choose(votes);
  if(!color||(tail>n*.04&&Math.min(...color)>239&&[...votes.values()].filter(p=>p.key!=='paper').reduce((s,p)=>s+p.n,0)>tail*.12))color=choose(votes,false)||fallback;
  if(tail<=10&&Math.min(...(color||fallback))>200)color=[250,246,234];
  palette.push({color:color||fallback,minY,maxY});id++;
 }
 // Extend region colors underneath original strokes, without adding any
 // lines. Boundary pixels use the nearest segmented neighbor.
 const rgb=Buffer.alloc(n*3,255),alpha=Buffer.alloc(n);
 const depth=new Uint16Array(n).fill(1000);
 // Distance from the actual region boundary, used for a subtle painted
 // edge shadow. This changes colors only, never the region boundary.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!mask[i]||barrier[i]||x===0||y===0||x===w-1||y===h-1)depth[i]=0;else depth[i]=Math.min(depth[i-1]+1,depth[i-w]+1);}
 for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(x<w-1)depth[i]=Math.min(depth[i],depth[i+1]+1);if(y<h-1)depth[i]=Math.min(depth[i],depth[i+w]+1);}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,j=i*3;
  if(!mask[i]&&ink[i]<18)continue;
  alpha[i]=255;let label=labels[i];
  if(label<0){for(let radius=1;radius<=3&&label<0;radius++)for(let dy=-radius;dy<=radius&&label<0;dy++)for(let dx=-radius;dx<=radius;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<w&&yy>=0&&yy<h&&labels[yy*w+xx]>=0){label=labels[yy*w+xx];break;}}}
  const p=palette[label],color=p?.color||fallback;
  // A subtle painterly light-to-shadow gradient, based exclusively on
  // the extent of this drawn region; no new anatomical details.
  const grain=((Math.imul(x+31,374761393)^Math.imul(y+17,668265263))>>>0)%17/800-.01;
  const shade=Math.min(1,depth[i]/7);
  const light=p?1.065-.1*(y-p.minY)/Math.max(1,p.maxY-p.minY)-.075*(1-shade)+grain:1;
  for(let c=0;c<3;c++){
   const base=clamp(Math.round(color[c]*light),0,255);
   // Strong original strokes remain original; pale strokes retain their
   // intensity and position by compositing the scan over the region color.
   const v=layer.rgb[j+c];
   rgb[j+c]=ink[i]>200?v:Math.round(base*(1-ink[i]/255)+v*(ink[i]/255));
  }
 }
 return {w,h,rgb,alpha,transform:tf};
}
function colorize(scan,ref){
 const src=erasePaper(scan,ref),{scale,x:ox,y:oy}=src.transform,{w,h}=ref;
 const rgb=Buffer.alloc(w*h*3,255),alpha=Buffer.alloc(w*h);
 if(!src.alpha.some(Boolean))return {w,h,rgb,alpha};
 // One uniform scale for the entire character. For downsizing, integrate
 // source pixel coverage so fine lines and little accessories do not vanish.
 for(let y=Math.max(0,Math.floor(oy));y<Math.min(h,Math.ceil(oy+src.h*scale));y++)for(let x=Math.max(0,Math.floor(ox));x<Math.min(w,Math.ceil(ox+src.w*scale));x++){
  const b=y*w+x;let weight=0,aTotal=0,r=0,g=0,blue=0;
  const add=(sx,sy,area)=>{
   weight+=area;
   if(sx<0||sy<0||sx>=src.w||sy>=src.h||area<=0)return;
   const i=sy*src.w+sx,a=src.alpha[i]/255*area;
   aTotal+=a;r+=src.rgb[3*i]*a;g+=src.rgb[3*i+1]*a;blue+=src.rgb[3*i+2]*a;
  };
  if(scale<1){
   const x0=(x-ox)/scale,x1=(x+1-ox)/scale,y0=(y-oy)/scale,y1=(y+1-oy)/scale;
   for(let j=Math.floor(y0);j<Math.ceil(y1);j++)for(let i=Math.floor(x0);i<Math.ceil(x1);i++)add(i,j,Math.max(0,Math.min(i+1,x1)-Math.max(i,x0))*Math.max(0,Math.min(j+1,y1)-Math.max(j,y0)));
  }else{
   const sx=(x+.5-ox)/scale-.5,sy=(y+.5-oy)/scale-.5,i=Math.floor(sx),j=Math.floor(sy),u=sx-i,v=sy-j;
   add(i,j,(1-u)*(1-v));add(i+1,j,u*(1-v));add(i,j+1,(1-u)*v);add(i+1,j+1,u*v);
  }
  if(aTotal>0&&weight>0){alpha[b]=Math.round(255*aTotal/weight);rgb[b*3]=Math.round(r/aTotal);rgb[b*3+1]=Math.round(g/aTotal);rgb[b*3+2]=Math.round(blue/aTotal);}
 }
 return {w,h,rgb,alpha,transform:src.transform};
}
module.exports={colorize,erasePaper,characterTransform};
