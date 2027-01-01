'use strict';
// Level 2: remove photographed paper, register only the visible drawn content,
// and lay it onto a single white canvas. One uniform scale, no stretching,
// rotation, reconstruction, or alteration of the submitted individual photo.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lum=(r,g,b)=>.299*r+.587*g+.114*b;
function percentile(hist,total,q){let count=0;for(let i=0;i<256;i++){count+=hist[i];if(count>=total*q)return i;}return 255;}
function paperLayer(im,reference=false){
 const {w,h,rgb}=im,n=w*h,gray=new Uint8Array(n),hist=new Uint32Array(256);
 for(let i=0;i<n;i++){const j=i*3,v=Math.round(lum(rgb[j],rgb[j+1],rgb[j+2]));gray[i]=v;hist[v]++;}
 let paper=reference?255:Math.max(145,percentile(hist,n,.9)),paddedPaper=false;
 if(!reference&&paper>=250){
  // The crop can contain white padding around a gray photographed sheet.
  // Find a substantial neutral, bright sheet touching that padding, rather
  // than choosing synthetic white canvas pixels as the paper baseline.
  const neutral=new Uint8Array(n),visited=new Uint8Array(n),queue=new Int32Array(n);
  for(let i=0;i<n;i++){const j=i*3,v=gray[i],chroma=Math.max(rgb[j],rgb[j+1],rgb[j+2])-Math.min(rgb[j],rgb[j+1],rgb[j+2]);if(v>=155&&v<=245&&chroma<=23)neutral[i]=1;}
  const touchesWhite=i=>{const x=i%w,y=Math.floor(i/w),isWhite=k=>gray[k]>=250;return x===0||x===w-1||y===0||y===h-1||(x>0&&isWhite(i-1))||(x<w-1&&isWhite(i+1))||(y>0&&isWhite(i-w))||(y<h-1&&isWhite(i+w));};
  let largest=0,candidate=null;
  for(let seed=0;seed<n;seed++){
   if(!neutral[seed]||visited[seed])continue;
   let head=0,tail=0,border=0;const localHist=new Uint32Array(256);
   const visit=i=>{if(neutral[i]&&!visited[i]){visited[i]=1;queue[tail++]=i;}};visit(seed);
   while(head<tail){const i=queue[head++],x=i%w,y=Math.floor(i/w);localHist[gray[i]]++;if(touchesWhite(i))border++;if(x>0)visit(i-1);if(x<w-1)visit(i+1);if(y>0)visit(i-w);if(y<h-1)visit(i+w);}
   if(tail>largest&&tail>=n*.24&&border>Math.sqrt(tail)*.7){largest=tail;candidate=localHist;}
  }
  if(candidate){paper=Math.max(155,percentile(candidate,largest,.88));paddedPaper=true;}
 }
 let pr=0,pg=0,pb=0,count=0;
 for(let i=0;i<n;i++)if(gray[i]>=paper-5&&(!paddedPaper||gray[i]<=paper+10)){const j=i*3;pr+=rgb[j];pg+=rgb[j+1];pb+=rgb[j+2];count++;}
 const base=reference?[255,255,255]:count?[Math.max(130,pr/count),Math.max(130,pg/count),Math.max(130,pb/count)]:[paper,paper,paper];
 const step=clamp(Math.round(Math.min(w,h)/9),16,40),nx=Math.ceil(w/step),ny=Math.ceil(h/step),tile=new Float32Array(nx*ny).fill(1);
 if(!reference)for(let ty=0;ty<ny;ty++)for(let tx=0;tx<nx;tx++){
  const hst=new Uint32Array(256);let total=0;
  for(let y=ty*step;y<Math.min(h,(ty+1)*step);y++)for(let x=tx*step;x<Math.min(w,(tx+1)*step);x++){const value=gray[y*w+x];if(paddedPaper&&value>=250)continue;hst[value]++;total++;}
  // Local bright-paper estimate corrects mild photographed shadows while
  // limiting the correction in dense drawn areas.
  tile[ty*nx+tx]=total?clamp(percentile(hst,total,.85)/paper,.78,1.04):1;
 }
 const clean=Buffer.alloc(n*3,255),alpha=Buffer.alloc(n);const rows=new Float64Array(h),cols=new Float64Array(w);let support=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,j=i*3,fx=clamp(x/step-.5,0,nx-1),fy=clamp(y/step-.5,0,ny-1),x0=Math.floor(fx),y0=Math.floor(fy),x1=Math.min(nx-1,x0+1),y1=Math.min(ny-1,y0+1),u=fx-x0,v=fy-y0;
  const local=(tile[y0*nx+x0]*(1-u)+tile[y0*nx+x1]*u)*(1-v)+(tile[y1*nx+x0]*(1-u)+tile[y1*nx+x1]*u)*v;
  // Near-white cast correction follows both light falloff and hue.
  const q0=clamp(rgb[j]*255/(base[0]*local),0,255),q1=clamp(rgb[j+1]*255/(base[1]*local),0,255),q2=clamp(rgb[j+2]*255/(base[2]*local),0,255);
  const dark=255-Math.min(q0,q1,q2);
  // Light paper and scanners' white borders are entirely transparent.
  const a=reference?dark:clamp((dark-13)*255/242,0,255);
  alpha[i]=Math.round(a);
  if(a>0){
   const f=a/dark;
   clean[j]=Math.round(255-(255-q0)*f);
   clean[j+1]=Math.round(255-(255-q1)*f);
   clean[j+2]=Math.round(255-(255-q2)*f);
  }
  if(a>24){const weight=Math.min(1,a/85);rows[y]+=weight;cols[x]+=weight;support+=weight;}
 }
 // Ignore very isolated dust or specks for placement only, not for rendering.
 function extent(axis){const cutoff=Math.max(.5,support*.004);let a=0,b=axis.length-1,sum=0;for(;a<axis.length-1;a++){sum+=axis[a];if(sum>=cutoff)break;}sum=0;for(;b>0;b--){sum+=axis[b];if(sum>=cutoff)break;}return [a,b+1];}
 let bounds=null;if(support>=5){let [x0,x1]=extent(cols),[y0,y1]=extent(rows);if(x1>x0&&y1>y0)bounds={x0,x1,y0,y1,w:x1-x0,h:y1-y0};}
 return {w,h,rgb:clean,alpha,bounds};
}
function registration(d,r,part){
 if(!d||!r)return {scale:1,x:part.x,y:part.y};
 const rw=Math.max(1,r.w),rh=Math.max(1,r.h),dw=Math.max(1,d.w),dh=Math.max(1,d.h);
 // Match the meaningful extent, not the physical page. If a fragment is
 // effectively a single line, its longer dimension is the reliable anchor.
 const desired=Math.min(dw,dh)<5||Math.min(rw,rh)<5?Math.max(rw,rh)/Math.max(dw,dh):Math.sqrt((rw/dw)*(rh/dh));
 const scale=Math.min(clamp(desired,.4,3.5),part.ref.w*1.25/dw,part.ref.h*1.25/dh);
 return {scale,x:part.x+(r.x0+r.x1)/2-(d.x0+d.x1)/2*scale,y:part.y+(r.y0+r.y1)/2-(d.y0+d.y1)/2*scale};
}
function composePart(dst,draw,part){
 // Perfect copies retain their exact geometry and original colors.
 const exact=draw.rgb.equals(part.ref.rgb),layer=paperLayer(draw,exact),ref=exact?layer:paperLayer(part.ref,true);
 const tf=exact?{scale:1,x:part.x,y:part.y}:registration(layer.bounds,ref.bounds,part);
 renderLayer(dst,layer,tf);
 return tf;
}
function renderLayer(dst,layer,tf){
 if(!layer.bounds)return tf;
 const {scale,x:ox,y:oy}=tf,w=layer.w,h=layer.h;
 // Inverse mapping with linear interpolation of premultiplied white ink.
 // Drawings may overlap each other, and no paper rectangle can hide a stroke.
 const x0=Math.max(0,Math.floor(ox)),x1=Math.min(dst.w,Math.ceil(ox+w*scale)),y0=Math.max(0,Math.floor(oy)),y1=Math.min(dst.h,Math.ceil(oy+h*scale));
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
  const sx=(x+.5-ox)/scale-.5,sy=(y+.5-oy)/scale-.5;
  if(sx<-.5||sx>w-.5||sy<-.5||sy>h-.5)continue;
  const a0=clamp(Math.floor(sx),0,w-1),a1=clamp(Math.ceil(sx),0,w-1),b0=clamp(Math.floor(sy),0,h-1),b1=clamp(Math.ceil(sy),0,h-1),u=clamp(sx-a0,0,1),v=clamp(sy-b0,0,1);
  const ids=[b0*w+a0,b0*w+a1,b1*w+a0,b1*w+a1],weights=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v];
  let alpha=0;for(let k=0;k<4;k++)alpha+=layer.alpha[ids[k]]*weights[k];
  if(alpha<.5)continue;
  const j=(y*dst.w+x)*3;
  for(let c=0;c<3;c++){let light=0;for(let k=0;k<4;k++)light+=layer.rgb[ids[k]*3+c]*weights[k];dst.rgb[j+c]=clamp(Math.round(light+(dst.rgb[j+c]-255)*(1-alpha/255)),0,255);}
 }
 return tf;
}
module.exports={paperLayer,registration,composePart};

// Joint registration: preserve each fragment's aspect ratio and original lines.
// Align only the endpoints of actual strokes close to a shared cut. Small
// translations are preferred to any local warp; never synthesize facial parts.
function seam(a,b){
 const A=a.part,B=b.part,aw=A.ref.w,ah=A.ref.h,bw=B.ref.w,bh=B.ref.h;
 if(A.x+aw===B.x||B.x+bw===A.x){
  const first=A.x<B.x?a:b,second=first===a?b:a,lo=Math.max(A.y,B.y),hi=Math.min(A.y+ah,B.y+bh);
  return hi>lo?{first,second,vertical:true,at:second.part.x,lo,hi}:null;
 }
 if(A.y+ah===B.y||B.y+bh===A.y){
  const first=A.y<B.y?a:b,second=first===a?b:a,lo=Math.max(A.x,B.x),hi=Math.min(A.y+ah,B.y+bh);
  return hi>lo?{first,second,vertical:false,at:second.part.y,lo,hi}:null;
 }
 return null;
}
function seamEndpoints(piece,s,side){
 const {layer,tf}=piece;if(!layer.bounds)return [];
 const band=Math.min(30,Math.max(9,(s.vertical?piece.part.ref.w:piece.part.ref.h)*.14)),best=new Map();
 const bounds=layer.bounds;
 for(let y=bounds.y0;y<bounds.y1;y++)for(let x=bounds.x0;x<bounds.x1;x++){
  const i=y*layer.w+x;if(layer.alpha[i]<40)continue;
  // A pale graphite line should register as a seam, isolated noise should not.
  if(layer.alpha[i]<105&&!(layer.alpha[i-1]>38||layer.alpha[i+1]>38||
     layer.alpha[i-layer.w]>38||layer.alpha[i+layer.w]>38))continue;
  const px=tf.x+(x+.5)*tf.scale,py=tf.y+(y+.5)*tf.scale,n=s.vertical?px:py,t=s.vertical?py:px;
  if(t<s.lo-5||t>s.hi+5||Math.abs(n-s.at)>band)continue;
  const key=Math.round(t),v=best.get(key),dist=Math.abs(n-s.at);
  if(!v||dist<v.dist)best.set(key,{x:px,y:py,t,n,dist,i});
 }
 // Cluster neighboring rows/columns into one endpoint per crossing stroke.
 const points=[...best.values()].sort((a,b)=>a.t-b.t),groups=[];
 for(const point of points){const g=groups.at(-1);if(g&&point.t-g.at(-1).t<=2.1)g.push(point);else groups.push([point]);}
 return groups.filter(g=>g.at(-1).t-g[0].t<=32).map(g=>{
  // A diagonal line has many pixels inside the search band. The
  // crossing is at the tip of the line, not at the middle of that band.
  const nearest=Math.min(...g.map(q=>q.dist));
  const edge=g.filter(p=>p.dist<=nearest+1.25);
  const mid=(edge[0].t+edge.at(-1).t)/2;
  const p=edge.reduce((a,b)=>Math.abs(a.t-mid)+a.dist*.3<=Math.abs(b.t-mid)+b.dist*.3?a:b);
  return {...p,thickness:clamp(edge.at(-1).t-edge[0].t+1,1,5),side};
 });
}
function pairs(s){
 const A=seamEndpoints(s.first,s,-1),B=seamEndpoints(s.second,s,1),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const closest=(p,list)=>list.reduce((best,q)=>!best||dist(p,q)<dist(p,best)?q:best,null);
 return A.flatMap(a=>{const b=closest(a,B);return b&&closest(b,A)===a&&Math.abs(a.t-b.t)<=28&&dist(a,b)<=42?[[a,b]]:[];});
}
function stampLine(dst,a,b,layerA,layerB){
 const len=Math.hypot(a.x-b.x,a.y-b.y);
 // Only seal a genuinely short, mutually matched gap. Leave missing or
 // unrelated strokes missing, rather than inventing parts of a face.
 if(len<1||len>10||a.n>b.n+1)return;
 const steps=Math.ceil(len*2),radius=Math.min(1.7,Math.max(.5,Math.min(a.thickness,b.thickness)/2));
 for(let k=0;k<=steps;k++){
  const t=k/steps,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
  for(let py=Math.floor(y-radius);py<=Math.ceil(y+radius);py++)for(let px=Math.floor(x-radius);px<=Math.ceil(x+radius);px++){
   if(px<0||py<0||px>=dst.w||py>=dst.h||Math.hypot(px+.5-x,py+.5-y)>radius)continue;
   const i=(py*dst.w+px)*3;
   for(let c=0;c<3;c++)dst.rgb[i+c]=Math.min(dst.rgb[i+c],Math.round(layerA.rgb[a.i*3+c]*(1-t)+layerB.rgb[b.i*3+c]*t));
  }
 }
}
function composePortrait(dst,entries){
 const pieces=entries.map(({draw,part})=>{
  const exact=draw.rgb.equals(part.ref.rgb),layer=paperLayer(draw,exact),ref=exact?layer:paperLayer(part.ref,true);
  const tf=exact?{scale:1,x:part.x,y:part.y}:registration(layer.bounds,ref.bounds,part);
  return {part,draw,layer,tf,initial:{...tf},exact};
 });
 const seams=[];
 for(let i=0;i<pieces.length;i++)for(let j=i+1;j<pieces.length;j++){let s=seam(pieces[i],pieces[j]);if(s)seams.push(s);}
 const median=a=>{
  if(!a.length)return 0;
  a.sort((x,y)=>x-y);
  return (a[(a.length-1)>>1]+a[a.length>>1])/2;
 };
 // A handful of simultaneous, constrained updates avoids order-dependent
 // drift across a portrait composed from three or four pieces.
 for(let iteration=0;iteration<3;iteration++){
  const motions=new Map(pieces.map(p=>[p,{x:[],y:[]}]));
  for(const s of seams){
   if(s.first.exact&&s.second.exact)continue;
   for(const [a,b] of pairs(s)){
    const factor=(s.first.exact||s.second.exact) ? .82 : .48,dx=(b.x-a.x)*factor,dy=(b.y-a.y)*factor;
    if(!s.first.exact){motions.get(s.first).x.push(dx);motions.get(s.first).y.push(dy);}
    if(!s.second.exact){motions.get(s.second).x.push(-dx);motions.get(s.second).y.push(-dy);}
   }
  }
  for(const p of pieces){const m=motions.get(p),limit=Math.min(24,Math.max(5,Math.min(p.part.ref.w,p.part.ref.h)*.10));
   p.tf.x=clamp(p.tf.x+median(m.x),p.initial.x-limit,p.initial.x+limit);
   p.tf.y=clamp(p.tf.y+median(m.y),p.initial.y-limit,p.initial.y+limit);
  }
 }
 // Guard the outside border when seam alignment nudges a piece.
 for(const p of pieces){
  const b=p.layer.bounds,t=p.tf;
  if(b&&!p.exact){
   if(b.w*t.scale<=dst.w)t.x=clamp(t.x,-b.x0*t.scale,dst.w-b.x1*t.scale);
   if(b.h*t.scale<=dst.h)t.y=clamp(t.y,-b.y0*t.scale,dst.h-b.y1*t.scale);
  }
  renderLayer(dst,p.layer,t);
 }
 for(const s of seams)if(!s.first.exact||!s.second.exact)for(const [a,b] of pairs(s))stampLine(dst,a,b,s.first.layer,s.second.layer);
 return pieces.map(p=>p.tf);
}
module.exports.composePortrait=composePortrait;
