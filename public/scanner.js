/* Four-corner paper scan: proportional polygon crop, no paper-whitening control.
   No drawing reconstruction, generative enhancement, or automatic re-positioning. */
(function(){
 function valid(p){let sign=0;for(let i=0;i<4;i++){let a=p[i],b=p[(i+1)%4],c=p[(i+2)%4],d=(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);if(Math.abs(d)<.005)return false;if(sign&&sign!==Math.sign(d))return false;sign=Math.sign(d);}return sign>0}
 function scan(source,p,w,h){
  if(!valid(p))throw Error('corners');
  const sw=source.width,sh=source.height,points=p.map(({x,y})=>({x:x*sw,y:y*sh}));
  const x0=Math.min(...points.map(v=>v.x)),x1=Math.max(...points.map(v=>v.x)),y0=Math.min(...points.map(v=>v.y)),y1=Math.max(...points.map(v=>v.y));
  // Clip in source coordinates, then scale both axes by the SAME factor.
  // Never warp a quadrilateral into a rectangle.
  const scale=Math.min(w/(x1-x0),h/(y1-y0)),dx=(w-(x1-x0)*scale)/2,dy=(h-(y1-y0)*scale)/2;
  const out=document.createElement('canvas');out.width=w;out.height=h;
  const c=out.getContext('2d',{willReadFrequently:true});c.fillStyle='#fff';c.fillRect(0,0,w,h);
  c.save();c.translate(dx-x0*scale,dy-y0*scale);c.scale(scale,scale);c.beginPath();
  points.forEach((v,i)=>i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.closePath();c.clip();c.drawImage(source,0,0);c.restore();
  return out;
 }
 function payload(canvas){const w=canvas.width,h=canvas.height,rgba=canvas.getContext('2d').getImageData(0,0,w,h).data,rgb=new Uint8Array(w*h*3);for(let i=0,j=0;i<rgba.length;i+=4){rgb[j++]=rgba[i];rgb[j++]=rgba[i+1];rgb[j++]=rgba[i+2];}let s='';for(let i=0;i<rgb.length;i+=8192)s+=String.fromCharCode(...rgb.subarray(i,i+8192));return {w,h,rgb:btoa(s)}}
 async function load(file){let img,cleanup;try{img=await createImageBitmap(file,{imageOrientation:'from-image'});cleanup=()=>img.close()}catch{const url=URL.createObjectURL(file);img=new Image();try{img.src=url;await img.decode()}catch(e){URL.revokeObjectURL(url);throw e;}cleanup=()=>URL.revokeObjectURL(url)}
  const w=img.width||img.naturalWidth,h=img.height||img.naturalHeight;if(!w||!h)throw Error('image');const scale=Math.min(1,1600/Math.max(w,h)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);cleanup();return canvas;}
 function editor(view,source,points,onChange){let active=-1;
  // The grips have a margin outside the photograph, so a corner can reach
  // the very edge without hiding its number or changing the scan geometry.
  const sw=source.width,sh=source.height;
  const radius=Math.max(3,Math.max(sw,sh)*.036),pad=Math.ceil(radius*1.25);
  view.width=sw+pad*2;view.height=sh+pad*2;
  function paint(){
   const ctx=view.getContext('2d');
   ctx.clearRect(0,0,view.width,view.height);ctx.save();ctx.translate(pad,pad);
   ctx.drawImage(source,0,0);
   ctx.beginPath();ctx.rect(0,0,sw,sh);
   points.forEach((v,i)=>i?ctx.lineTo(v.x*sw,v.y*sh):ctx.moveTo(v.x*sw,v.y*sh));
   ctx.closePath();ctx.fillStyle='#190e13aa';ctx.fill('evenodd');
   ctx.lineWidth=Math.max(1,radius*.14);ctx.strokeStyle='#ffcf43';
   ctx.beginPath();
   points.forEach((v,i)=>i?ctx.lineTo(v.x*sw,v.y*sh):ctx.moveTo(v.x*sw,v.y*sh));
   ctx.closePath();ctx.stroke();
   points.forEach((v,i)=>{
    const x=v.x*sw,y=v.y*sh;
    ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle='#ffcf56';ctx.fill();
    ctx.strokeStyle='#632c17';ctx.stroke();ctx.fillStyle='#451729';
    ctx.font='bold '+radius*1.15+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(String(i+1),x,y);
   });
   ctx.restore();
  }
  function loc(e){
   const r=view.getBoundingClientRect();
   const scale=Math.min(r.width/view.width,r.height/view.height);
   const fit=v=>Math.min(1,Math.max(0,v));
   return {
    x:fit(((e.clientX-r.left-(r.width-view.width*scale)/2)/scale-pad)/sw),
    y:fit(((e.clientY-r.top-(r.height-view.height*scale)/2)/scale-pad)/sh)
   };
  }
  view.onpointerdown=e=>{if(!e.isPrimary)return;let p=loc(e),dist=Infinity;for(let i=0;i<4;i++){let d=Math.hypot(p.x-points[i].x,p.y-points[i].y);if(d<dist){dist=d;active=i;}}view.setPointerCapture(e.pointerId);e.preventDefault();};
  view.onpointermove=e=>{if(!e.isPrimary||active<0)return;points[active]=loc(e);paint();onChange?.();};
  view.onpointerup=view.onpointercancel=()=>{active=-1;};paint();
 }
 window.CPScan={load,scan,payload,editor,valid};
})();
