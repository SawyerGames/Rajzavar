/* A brush layer under the immutable scanned ink. No pen, eraser, line editing
   or generative drawing tools. The server independently clips and composites. */
(function(){
 const decode=(s,rle=false,size=0)=>{const b=atob(s||'');if(rle){const a=new Uint8ClampedArray(size);let offset=0;for(let i=0;i<b.length;i+=2){const count=b.charCodeAt(i);a.fill(b.charCodeAt(i+1),offset,offset+count);offset+=count;}if(offset!==size)throw Error('mask');return a;}const a=new Uint8ClampedArray(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;};
 const encode=a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s);};
 const canvasOf=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
 const palette=['#d75449','#e98943','#efc752','#e6c997','#f0a8a4','#ac6754','#8dba56','#399b70','#7bc8c5','#418cb5','#6859ad','#bd78bd','#ac8261','#779099','#e7e0c3','#784e73'];
 function create(canvas,d,callbacks){
  const w=d.w,h=d.h,n=w*h;canvas.width=w;canvas.height=h;
  const color=canvasOf(w,h),mask=canvasOf(w,h),line=canvasOf(w,h);
  const c=color.getContext('2d',{willReadFrequently:true}),m=mask.getContext('2d'),l=line.getContext('2d'),v=canvas.getContext('2d');
  const maskBytes=decode(d.mask,d.maskRle,n),inkBytes=decode(d.ink,d.inkRle,n),draft=decode(d.draft);
  let mi=m.createImageData(w,h),li=l.createImageData(w,h),cd=c.createImageData(w,h);
  if(draft.length===n*4)cd.data.set(draft);c.putImageData(cd,0,0);
  for(let i=0;i<n;i++){let p=i*4;mi.data[p]=mi.data[p+1]=mi.data[p+2]=255;mi.data[p+3]=maskBytes[i];li.data[p]=35;li.data[p+1]=28;li.data[p+2]=24;li.data[p+3]=inkBytes[i];}
  m.putImageData(mi,0,0);l.putImageData(li,0,0);
  let hex=palette[0],size=.11,active=null,last=null,locked=false,history=[];
  const fit=()=>{const r=canvas.parentElement.getBoundingClientRect(),scale=Math.max(.1,Math.min((r.width-4)/w,(r.height-4)/h));canvas.style.width=Math.floor(w*scale)+'px';canvas.style.height=Math.floor(h*scale)+'px';};
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(fit):null;observer?.observe(canvas.parentElement);fit();
  function clip(){c.save();c.globalAlpha=1;c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0);c.restore();}
  function display(){v.clearRect(0,0,w,h);v.fillStyle='#fff';v.fillRect(0,0,w,h);v.drawImage(color,0,0);v.drawImage(line,0,0);}
  function pos(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*w/r.width,y:(e.clientY-r.top)*h/r.height};}
  function stroke(a,b){
   if(locked||!callbacks.canPaint())return;
   const radius=Math.max(7,Math.min(w,h)*size)/2,dist=Math.hypot(a.x-b.x,a.y-b.y),steps=Math.max(1,Math.ceil(dist/Math.max(1,radius*.32)));
   // Soft-edged pigment dabs rather than hard pen/marker outlines.
   c.save();c.globalCompositeOperation='source-over';c.globalAlpha=.72;
   for(let j=dist<.2?0:1;j<=steps;j++){const f=j/steps,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,grad=c.createRadialGradient(x,y,Math.max(.1,radius*.25),x,y,radius);
    grad.addColorStop(0,hex+'e8');grad.addColorStop(.64,hex+'c9');grad.addColorStop(1,hex+'00');c.fillStyle=grad;c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fill();}
   c.restore();clip();display();callbacks.onChange();
  }
  canvas.onpointerdown=e=>{if(locked||!callbacks.canPaint()||active!==null)return;e.preventDefault();active=e.pointerId;canvas.setPointerCapture(e.pointerId);history.push(c.getImageData(0,0,w,h));if(history.length>8)history.shift();last=pos(e);stroke(last,last);};
  canvas.onpointermove=e=>{if(active!==e.pointerId||locked||!callbacks.canPaint())return;e.preventDefault();const p=pos(e);stroke(last,p);last=p;};
  canvas.onpointerup=canvas.onpointercancel=e=>{if(active!==e.pointerId)return;active=null;last=null;callbacks.onEnd?.();};
  clip();display();
  return {setColor(v){if(palette.includes(v))hex=v;},setSize(v){size=Math.max(.045,Math.min(.24,v));},async payload(){const bytes=c.getImageData(0,0,w,h).data;try{if(typeof CompressionStream==='function'){const compressed=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());if(compressed.length<bytes.length)return {rgba:encode(compressed),encoding:'deflate'};}}catch{}return {rgba:encode(bytes),encoding:'raw'};},undo(){if(!history.length||locked||!callbacks.canPaint())return;c.putImageData(history.pop(),0,0);clip();display();callbacks.onChange();callbacks.onEnd?.();},lock(){locked=true;active=null;canvas.classList.add('locked');},destroy(){observer?.disconnect();canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=null;locked=true;history=[];}};
 }
 window.CPColor={create,palette};
})();
