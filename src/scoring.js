// Prototype deterministic raster similarity, NOT AI. No visual modifications.
// Both directions penalize missing or extra ink. Tolerant distance match,
// coarse position/ink distribution, and seam checks. Tune on real drawings.
function distances(mask,w,h){
  const dst=new Float32Array(w*h);for(let i=0;i<dst.length;i++)dst[i]=mask[i]?0:1e6;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let i=y*w+x,d=dst[i];
    if(x)d=Math.min(d,dst[i-1]+1);
    if(y)d=Math.min(d,dst[i-w]+1);
    if(x&&y)d=Math.min(d,dst[i-w-1]+1.414);
    if(x+1<w&&y)d=Math.min(d,dst[i-w+1]+1.414);
    dst[i]=d;
  }
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){
    let i=y*w+x,d=dst[i];
    if(x+1<w)d=Math.min(d,dst[i+1]+1);
    if(y+1<h)d=Math.min(d,dst[i+w]+1);
    if(x+1<w&&y+1<h)d=Math.min(d,dst[i+w+1]+1.414);
    if(x&&y+1<h)d=Math.min(d,dst[i+w-1]+1.414);
    dst[i]=d;
  }return dst;
}
const round=n=>Math.round(Math.max(0,Math.min(1,n))*1000)/1000;
export function scoreImages(original,drawing,size,rectangles=[]) {
  if(original.length!==size*size||drawing.length!==original.length)throw Error('Invalid score raster');
  const a=Uint8Array.from(original,x=>x<170?1:0), b=Uint8Array.from(drawing,x=>x<170?1:0);
  let na=0,nb=0;for(let i=0;i<a.length;i++){na+=a[i];nb+=b[i];}
  if(!nb||!na)return {total:0,forms:0,position:0,details:0,seams:0,recognition:0};
  const da=distances(a,size,size),db=distances(b,size,size);
  const close=(d,t)=>Math.exp(-d/t);
  let precision=0,recall=0,wideP=0,wideR=0;
  let ca=new Array(64).fill(0),cb=new Array(64).fill(0);
  let sxA=0,syA=0,sxB=0,syB=0;
  for(let i=0;i<a.length;i++){
    const x=i%size,y=Math.floor(i/size),bin=Math.floor(y*8/size)*8+Math.floor(x*8/size);
    if(a[i]){recall+=close(db[i],size*.023);wideR+=close(db[i],size*.065);ca[bin]++;sxA+=x;syA+=y;}
    if(b[i]){precision+=close(da[i],size*.023);wideP+=close(da[i],size*.065);cb[bin]++;sxB+=x;syB+=y;}
  }
  precision/=nb;recall/=na;wideP/=nb;wideR/=na;
  const harmonic=(x,y)=>(x+y)?2*x*y/(x+y):0;
  const forms=harmonic(precision,recall), recognition=harmonic(wideP,wideR);
  const histogram=ca.reduce((s,x,i)=>s+Math.min(x/na,cb[i]/nb),0);
  const centroid=Math.exp(-Math.hypot(sxA/na-sxB/nb,syA/na-syB/nb)/(size*.16));
  const position=(histogram*.7+centroid*.3);
  const detail=recall*.8+Math.min(na,nb)/Math.max(na,nb)*.2;
  let seamCount=0,seamSum=0;
  for(const t of rectangles){
    const pts=[];
    if(t.x>0)for(let y=t.y;y<t.y+t.h;y++)pts.push([t.x,y]);
    if(t.y>0)for(let x=t.x;x<t.x+t.w;x++)pts.push([x,t.y]);
    for(const [x,y] of pts){const i=y*size+x;if(da[i]<size*.014||db[i]<size*.014){seamCount++;seamSum+=close(Math.abs(da[i]-db[i]),size*.018);}}
  }
  const seams=seamCount?seamSum/seamCount:forms;
  const breakdown={recognition:Math.round(round(recognition)*30),forms:Math.round(round(forms)*25),position:Math.round(round(position)*20),seams:Math.round(round(seams)*15),details:Math.round(round(detail)*10)};
  return {total:Object.values(breakdown).reduce((a,b)=>a+b,0),...breakdown};
}
