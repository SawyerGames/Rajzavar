'use strict';
// The scan is immutable. Morphology is used ONLY to estimate the silhouette,
// never to change the displayed drawing or strengthen any lines.
function morph(src,w,h,r,minimum=false){
 const dst=new Uint8Array(src.length),points=[];
 for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r)points.push([dx,dy]);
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
 const binary=new Uint8Array(n),ink=new Uint8Array(n),r=Math.max(6,Math.round(Math.min(w,h)*.085));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,j=i*3,x0=Math.max(0,x-r),x1=Math.min(w,x+r+1),y0=Math.max(0,y-r),y1=Math.min(h,y+r+1),avg=(integral[y1*s+x1]-integral[y0*s+x1]-integral[y1*s+x0]+integral[y0*s+x0])/((x1-x0)*(y1-y0));
  const base=Math.max(paper*.78,Math.min(paper,avg+6)),contrast=base-g[i],chroma=Math.max(rgb[j],rgb[j+1],rgb[j+2])-Math.min(rgb[j],rgb[j+1],rgb[j+2]);
  if(contrast>10||g[i]<paper*.78||chroma>32)ink[i]=255;
  if(contrast>17||g[i]<paper*.72||chroma>42)binary[i]=255;
 }
 const gap=Math.min(5,Math.max(2,Math.round(Math.min(w,h)*.018)));
 const closed=morph(morph(binary,w,h,gap),w,h,gap,true);
 const outside=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
 const visit=i=>{if(i>=0&&i<n&&!outside[i]&&!closed[i]){outside[i]=1;queue[tail++]=i;}};
 for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x);}for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1);}
 while(head<tail){const i=queue[head++],x=i%w;if(x>0)visit(i-1);if(x<w-1)visit(i+1);if(i>=w)visit(i-w);if(i<n-w)visit(i+w);}
 const mask=new Uint8Array(n);
 // Every enclosed region must be opaque, including uncolored paper.
 for(let i=0;i<n;i++)if(!outside[i]||ink[i])mask[i]=255;
 // Estimate larger gaps independently for each connected contour. Closed
 // silhouettes already have exact interior coverage; do not fill exterior
 // concavities between multiple distinct characters or objects.
 const seen=new Uint8Array(n);
 for(let seed=0;seed<n;seed++){
  if(!closed[seed]||seen[seed])continue;
  head=0;tail=0;seen[seed]=1;queue[tail++]=seed;
  let left=w,right=-1,top=h,bottom=-1;
  const add=i=>{if(closed[i]&&!seen[i]){seen[i]=1;queue[tail++]=i;}};
  while(head<tail){
   const i=queue[head++],x=i%w,y=Math.floor(i/w);left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<w&&yy>=0&&yy<h)add(yy*w+xx);}
  }
  if(tail<8)continue;
  const rowL=new Int32Array(bottom-top+1).fill(w),rowR=new Int32Array(bottom-top+1).fill(-1),colT=new Int32Array(right-left+1).fill(h),colB=new Int32Array(right-left+1).fill(-1);
  for(let k=0;k<tail;k++){const i=queue[k],x=i%w,y=Math.floor(i/w);rowL[y-top]=Math.min(rowL[y-top],x);rowR[y-top]=Math.max(rowR[y-top],x);colT[x-left]=Math.min(colT[x-left],y);colB[x-left]=Math.max(colB[x-left],y);}
  let candidate=0,enclosed=0;
  for(let y=top;y<=bottom;y++)for(let x=rowL[y-top];x<=rowR[y-top];x++)if(y>=colT[x-left]&&y<=colB[x-left]){candidate++;if(mask[y*w+x])enclosed++;}
  // Use span fill only for genuinely open contours, not a closed outline
  // with a natural concavity. Unpainted estimated interior is still white.
  if(candidate>tail*1.25&&enclosed<candidate*.75)
   for(let y=top;y<=bottom;y++)for(let x=rowL[y-top];x<=rowR[y-top];x++)if(y>=colT[x-left]&&y<=colB[x-left])mask[y*w+x]=255;
 }
 return {w,h,scan:Buffer.from(rgb),ink:Buffer.from(ink),mask:Buffer.from(mask),draft:Buffer.alloc(n*4)};
}
function mergePaint(p,rgba=p.draft){
 const {w,h,scan,ink,mask}=p,n=w*h,rgb=Buffer.alloc(n*3,255),alpha=Buffer.alloc(n);
 for(let i=0;i<n;i++){
  if(!mask[i])continue;
  alpha[i]=255;
  const at=i*4,a=rgba[at+3]/255;
  for(let c=0;c<3;c++){
   const base=255+(rgba[at+c]-255)*a;
   // White paper is opaque within the silhouette. Actual scanned ink pixels
   // remain in their exact original positions, thickness and color.
   rgb[i*3+c]=Math.round(base*(ink[i]?scan[i*3+c]/255:1));
  }
 }
 return {w,h,rgb,alpha};
}
function packedField(b){
 const r=Buffer.alloc(b.length*2);let j=0;
 for(let i=0;i<b.length;){const v=b[i];let count=1;while(count<255&&i+count<b.length&&b[i+count]===v)count++;r[j++]=count;r[j++]=v;i+=count;}
 return j<b.length?{value:r.subarray(0,j).toString('base64'),rle:true}:{value:b.toString('base64'),rle:false};
}
function publicPaint(p){const scan=packedField(p.scan);return {w:p.w,h:p.h,deadline:p.deadline,scan:scan.value,scanRle:scan.rle,draft:p.seq?p.draft.toString('base64'):'',seq:p.seq||0};}
module.exports={createPaint,mergePaint,publicPaint};
