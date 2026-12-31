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
 const paper=reference?255:Math.max(145,percentile(hist,n,.9));
 let pr=0,pg=0,pb=0,count=0;
 for(let i=0;i<n;i++)if(gray[i]>=paper-5){const j=i*3;pr+=rgb[j];pg+=rgb[j+1];pb+=rgb[j+2];count++;}
 const base=reference?[255,255,255]:count?[Math.max(130,pr/count),Math.max(130,pg/count),Math.max(130,pb/count)]:[paper,paper,paper];
 const step=48,nx=Math.ceil(w/step),ny=Math.ceil(h/step),tile=new Float32Array(nx*ny).fill(1);
 if(!reference)for(let ty=0;ty<ny;ty++)for(let tx=0;tx<nx;tx++){
  const hst=new Uint32Array(256);let total=0;
  for(let y=ty*step;y<Math.min(h,(ty+1)*step);y++)for(let x=tx*step;x<Math.min(w,(tx+1)*step);x++){hst[gray[y*w+x]]++;total++;}
  // Local bright-paper estimate corrects mild photographed shadows while
  // limiting the correction in dense drawn areas.
  tile[ty*nx+tx]=clamp(percentile(hst,total,.85)/paper,.78,1.04);
 }
 const clean=Buffer.alloc(n*3,255),alpha=Buffer.alloc(n);const rows=new Float64Array(h),cols=new Float64Array(w);let support=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,j=i*3,fx=clamp(x/step-.5,0,nx-1),fy=clamp(y/step-.5,0,ny-1),x0=Math.floor(fx),y0=Math.floor(fy),x1=Math.min(nx-1,x0+1),y1=Math.min(ny-1,y0+1),u=fx-x0,v=fy-y0;
  const local=(tile[y0*nx+x0]*(1-u)+tile[y0*nx+x1]*u)*(1-v)+(tile[y1*nx+x0]*(1-u)+tile[y1*nx+x1]*u)*v;
  const q=[0,1,2].map(c=>clamp(rgb[j+c]*255/(base[c]*local),0,255)),dark=255-Math.min(...q);
  // Light paper and scanners' white borders are entirely transparent.
  const a=reference?dark:clamp((dark-13)*255/242,0,255);
  alpha[i]=Math.round(a);
  for(let c=0;c<3;c++)clean[j+c]=dark?Math.round(255-(255-q[c])*a/dark):255;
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
