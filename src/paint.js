'use strict';
// Pixel-only processing; original geometry is never redrawn or regenerated.
const clamp=(x,lo=0,hi=255)=>Math.max(lo,Math.min(hi,x));
function morph(src,w,h,r,minimum=false){
 const dst=new Uint8Array(src.length);
 const points=[];for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r)points.push([dx,dy]);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let best=minimum?255:0;
  for(const [dx,dy] of points){const xx=x+dx,yy=y+dy,v=xx<0||yy<0||xx>=w||yy>=h?(minimum?255:0):src[yy*w+xx];best=minimum?Math.min(best,v):Math.max(best,v);if(best===(minimum?0:255))break;}
  dst[y*w+x]=best;
 }
 return dst;
}
function createPaint(scan){
 const {w,h,rgb}=scan,n=w*h,g=new Uint8Array(n),hist=new Uint32Array(256),s=w+1,integral=new Uint32Array(s*(h+1));
 for(let y=0;y<h;y++){let row=0;for(let x=0;x<w;x++){let i=y*w+x,j=i*3;const v=Math.round(rgb[j]*.299+rgb[j+1]*.587+rgb[j+2]*.114);g[i]=v;hist[v]++;row+=v;integral[(y+1)*s+x+1]=integral[y*s+x+1]+row;}}
 let paper=255,count=0;for(let i=255;i>=0;i--){count+=hist[i];if(count>=n*.12){paper=Math.max(155,i);break;}}
 const ink=new Uint8Array(n),r=Math.max(6,Math.round(Math.min(w,h)*.085));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let x0=Math.max(0,x-r),x1=Math.min(w,x+r+1),y0=Math.max(0,y-r),y1=Math.min(h,y+r+1),avg=(integral[y1*s+x1]-integral[y0*s+x1]-integral[y1*s+x0]+integral[y0*s+x0])/((x1-x0)*(y1-y0));let base=Math.max(paper*.78,Math.min(paper,avg+6));ink[y*w+x]=Math.round(clamp((base-g[y*w+x]-12)*2.4));}
 // Expand the actual ink by 1–2 pixels, preserving its original shape.
 const thick=morph(ink,w,h,Math.min(w,h)>=180?2:1);
 const binary=Uint8Array.from(thick,v=>v>=40?255:0);
 // Close small gaps for the color clipping mask only. The visible line is unchanged.
 const gap=Math.min(5,Math.max(2,Math.round(Math.min(w,h)*.018)));
 const closed=morph(morph(binary,w,h,gap),w,h,gap,true);
 const outside=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
 const visit=i=>{if(i>=0&&i<n&&!outside[i]&&!closed[i]){outside[i]=1;queue[tail++]=i;}};
 for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x);}for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1);}
 while(head<tail){const i=queue[head++],x=i%w;if(x>0)visit(i-1);if(x<w-1)visit(i+1);if(i>=w)visit(i-w);if(i<n-w)visit(i+w);}
 const mask=new Uint8Array(n),solid=new Uint8Array(n);let insideCount=0,inkCount=0;
 for(let i=0;i<n;i++){if(binary[i])inkCount++;if(!outside[i]){mask[i]=255;solid[i]=255;insideCount++;}if(thick[i]>5)mask[i]=255;}
 // Open sketches: allow brush color inside overlapping horizontal/vertical
 // spans of the visible ink, but do not make those unpainted regions opaque.
 if(inkCount>0&&insideCount<inkCount*1.65){
  const rowL=new Int32Array(h).fill(w),rowR=new Int32Array(h).fill(-1),colT=new Int32Array(w).fill(h),colB=new Int32Array(w).fill(-1);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(binary[y*w+x]){rowL[y]=Math.min(rowL[y],x);rowR[y]=Math.max(rowR[y],x);colT[x]=Math.min(colT[x],y);colB[x]=Math.max(colB[x],y);}
  for(let y=0;y<h;y++)for(let x=rowL[y];x<=rowR[y];x++)if(y>=colT[x]&&y<=colB[x])mask[y*w+x]=255;
 }
 return {w,h,ink:Buffer.from(thick),mask:Buffer.from(mask),solid:Buffer.from(solid),draft:Buffer.alloc(n*4)};
}
function mergePaint(p,rgba=p.draft){
 const {w,h,ink,mask,solid}=p,n=w*h,rgb=Buffer.alloc(n*3),alpha=Buffer.alloc(n);
 for(let i=0;i<n;i++){
  const at=i*4,stroke=ink[i]/255,a=mask[i]?rgba[at+3]/255:0;
  // Color lives behind the ink. Lock the original outline; lighten dark
  // pigment a little, so painting cannot create new solid-black ink.
  const col=[rgba[at],rgba[at+1],rgba[at+2]],lum=col[0]*.299+col[1]*.587+col[2]*.114;
  const lift=lum<75?(75-lum)/Math.max(1,255-lum):0;
  for(let c=0;c<3;c++){const pigment=col[c]+(255-col[c])*lift;const base=255+(pigment-255)*a;rgb[i*3+c]=Math.round(base*(1-stroke)+[35,28,24][c]*stroke);}
  alpha[i]=solid[i]?255:Math.round(255*(stroke+a*(1-stroke)));
 }
 return {w,h,rgb,alpha};
}
function packedField(b){
 const r=Buffer.alloc(b.length*2);let j=0;
 for(let i=0;i<b.length;){const v=b[i];let count=1;while(count<255&&i+count<b.length&&b[i+count]===v)count++;r[j++]=count;r[j++]=v;i+=count;}
 return j<b.length?{value:r.subarray(0,j).toString('base64'),rle:true}:{value:b.toString('base64'),rle:false};
}
function publicPaint(p){const ink=packedField(p.ink),mask=packedField(p.mask);return {w:p.w,h:p.h,deadline:p.deadline,ink:ink.value,inkRle:ink.rle,mask:mask.value,maskRle:mask.rle,draft:p.seq?p.draft.toString('base64'):'',seq:p.seq||0};}
module.exports={createPaint,mergePaint,publicPaint};
