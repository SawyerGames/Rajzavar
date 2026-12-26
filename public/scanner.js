// Four-point perspective correction; no repositioning, retouching or redraw.
function solve(a,b){
  const n=b.length;for(let i=0;i<n;i++){
    let p=i;for(let k=i+1;k<n;k++)if(Math.abs(a[k][i])>Math.abs(a[p][i]))p=k;
    if(Math.abs(a[p][i])<1e-10)throw Error('A kiválasztott sarkok nem megfelelőek.');
    [a[i],a[p]]=[a[p],a[i]];[b[i],b[p]]=[b[p],b[i]];
    const d=a[i][i];for(let j=i;j<n;j++)a[i][j]/=d;b[i]/=d;
    for(let k=0;k<n;k++)if(k!==i){const f=a[k][i];for(let j=i;j<n;j++)a[k][j]-=f*a[i][j];b[k]-=f*b[i];}
  }return b;
}
function homography(corners){
  const matrix=[],rhs=[];const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=0;i<4;i++){const [u,v]=uv[i],{x,y}=corners[i];matrix.push([u,v,1,0,0,0,-u*x,-v*x],[0,0,0,u,v,1,-u*y,-v*y]);rhs.push(x,y);}
  return solve(matrix,rhs);
}
function validCorners(p){
  if(p.length!==4)return false;
  const cross=(a,b,c)=>(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);
  return p.every((a,i)=>cross(a,p[(i+1)%4],p[(i+2)%4])>30);
}
export function normalizeScan(src,corners,w,h){
  if(!validCorners(corners))throw Error('Jelöld sorban a négy sarkot, bal felülről indulva, az óramutató irányában.');
  const q=homography(corners),sw=src.width,sh=src.height,pixels=src.getContext('2d',{willReadFrequently:true}).getImageData(0,0,sw,sh).data;
  const raw=new Uint8Array(w*h),hist=new Uint32Array(256);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=(x+.5)/w,v=(y+.5)/h,z=q[6]*u+q[7]*v+1;
    const px=Math.max(0,Math.min(sw-1,(q[0]*u+q[1]*v+q[2])/z)),py=Math.max(0,Math.min(sh-1,(q[3]*u+q[4]*v+q[5])/z));
    const x0=Math.floor(px),x1=Math.min(x0+1,sw-1),y0=Math.floor(py),y1=Math.min(y0+1,sh-1),fx=px-x0,fy=py-y0;
    const lum=(xx,yy)=>{const i=(yy*sw+xx)*4;return .2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2];};
    const val=Math.round((1-fy)*((1-fx)*lum(x0,y0)+fx*lum(x1,y0))+fy*((1-fx)*lum(x0,y1)+fx*lum(x1,y1)));raw[y*w+x]=val;hist[val]++;
  }
  // Estimate white paper from its bright pixels. No hard threshold or ink movement.
  let count=0,white=255;for(let i=255;i>=0;i--){count+=hist[i];if(count>=raw.length*.15){white=Math.max(110,i);break;}}
  for(let i=0;i<raw.length;i++)raw[i]=Math.round(Math.min(255,raw[i]*255/white));
  return raw;
}
export function renderRaster(raw,w,h,canvas){canvas.width=w;canvas.height=h;const c=canvas.getContext('2d'),im=c.createImageData(w,h);for(let i=0;i<raw.length;i++){im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=raw[i];im.data[i*4+3]=255;}c.putImageData(im,0,0);}
export function b64(raw){let result='';for(let i=0;i<raw.length;i+=8192)result+=String.fromCharCode(...raw.subarray(i,i+8192));return btoa(result);}
export function mountScanner(root,aspect,onSubmit,notify){
  let stream=null,source=null,points=[],raw=null,disposed=false,capturePending=false;
  root.innerHTML=`<div class="stack"><div class="scan-frame" id="scan-frame"><div class="empty" id="scan-empty">Helyezd a rajzot jól megvilágított, sík felületre.</div><video id="camera" autoplay playsinline muted hidden></video><canvas id="photo" class="selecting" hidden></canvas></div>
  <div id="camera-actions" class="grid2"><button class="button" id="camera-start">Kamera</button><button class="button secondary" id="native-camera">Fotó készítése</button><input id="camera-file" type="file" accept="image/*" capture="environment" hidden></div>
  <button class="button primary full" id="capture" hidden>Fotózás</button><p class="scan-tip" id="corner-tip" hidden>Jelöld meg a teljes rajzterület négy sarkát, bal felső saroktól az óramutató járásával megegyezően.</p>
  <div id="corner-actions" class="grid2" hidden><button class="button secondary" id="reset-corners">Sarkok újra</button><button class="button" id="crop" disabled>Előnézet</button></div>
  <div id="preview" class="preview" hidden><p class="input-label">Feltöltendő rajz</p><canvas id="normalized"></canvas><div class="grid2"><button class="button secondary" id="retake">Újra</button><button class="button primary" id="accept">Elfogadás</button></div></div></div>`;
  const $=id=>root.querySelector('#'+id),video=$('camera'),photo=$('photo'),native=$('camera-file');
  function stop(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;}
  function showPhoto(canvas){
    if(disposed)return;stop();source=canvas;points=[];raw=null;
    photo.width=source.width;photo.height=source.height;$('scan-empty').hidden=true;video.hidden=true;photo.hidden=false;$('capture').hidden=true;$('camera-actions').hidden=true;$('corner-tip').hidden=false;$('corner-actions').hidden=false;$('preview').hidden=true;paint();
  }
  function fromImage(img){
    const sw=img.videoWidth||img.naturalWidth||img.width,sh=img.videoHeight||img.naturalHeight||img.height;
    if(!sw||!sh)throw Error('Nem sikerült beolvasni a képet.');
    const ratio=Math.min(1,1400/Math.max(sw,sh));const c=document.createElement('canvas');c.width=Math.round(sw*ratio);c.height=Math.round(sh*ratio);c.getContext('2d',{willReadFrequently:true}).drawImage(img,0,0,c.width,c.height);showPhoto(c);
  }
  function paint(){
    if(!source)return;
    const ctx=photo.getContext('2d');ctx.drawImage(source,0,0);const r=Math.max(9,photo.width*.019);
    ctx.strokeStyle='#ffcb6b';ctx.lineWidth=r*.38;
    if(points.length){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));if(points.length===4)ctx.closePath();ctx.stroke();}
    points.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle='#dd6248';ctx.fill();ctx.fillStyle='#fff';ctx.font='bold '+r+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),p.x,p.y);});
    $('crop').disabled=!validCorners(points);$('corner-tip').textContent=points.length===4?'A négy sarok kijelölve. Ellenőrizd az előnézetet.':'Következő sarok: '+['bal felső','jobb felső','jobb alsó','bal alsó'][points.length]+'. A teljes rajzterületet jelöld ki!';
  }
  photo.addEventListener('pointerdown',e=>{if(points.length===4)return;const b=photo.getBoundingClientRect();points.push({x:(e.clientX-b.left)*photo.width/b.width,y:(e.clientY-b.top)*photo.height/b.height});paint();if(points.length===4&&!validCorners(points))notify('A sarkok sorrendje hibás. Jelöld ki újra!');});
  $('reset-corners').onclick=()=>{points=[];paint();};
  $('camera-start').onclick=async()=>{
    if(capturePending)return;capturePending=true;
    try{if(!navigator.mediaDevices?.getUserMedia)throw Error('A kamera HTTPS-en vagy localhoston használható. Próbáld a Fotó készítése gombot.');
      const next=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1600}},audio:false});
      if(disposed){next.getTracks().forEach(t=>t.stop());return;}stop();stream=next;video.srcObject=stream;video.hidden=false;$('scan-empty').hidden=true;$('camera-actions').hidden=true;$('capture').hidden=false;await video.play();
    }catch(e){notify(e.message||'Kamera nem elérhető.');}finally{capturePending=false;}
  };
  $('native-camera').onclick=()=>native.click();
  native.onchange=async()=>{if(!native.files?.[0])return;const url=URL.createObjectURL(native.files[0]);try{const img=new Image();img.src=url;await img.decode();if(!disposed)fromImage(img);}catch{notify('Nem sikerült a fotó beolvasása.');}finally{URL.revokeObjectURL(url);native.value='';}};
  $('capture').onclick=()=>{try{fromImage(video);}catch(e){notify(e.message);}};
  $('crop').onclick=()=>{try{raw=normalizeScan(source,points,aspect.w,aspect.h);renderRaster(raw,aspect.w,aspect.h,$('normalized'));$('preview').hidden=false;$('corner-actions').hidden=true;$('corner-tip').hidden=true;photo.hidden=true;$('scan-empty').hidden=true;$('scan-frame').hidden=true;}catch(e){notify(e.message);}};
  $('retake').onclick=()=>{source=null;raw=null;points=[];$('scan-frame').hidden=false;$('preview').hidden=true;$('camera-actions').hidden=false;photo.hidden=true;$('scan-empty').hidden=false;};
  $('accept').onclick=async()=>{if(!raw)return;$('accept').disabled=true;try{await onSubmit(b64(raw));}catch(e){notify(e.message);if(!disposed)$('accept').disabled=false;}};
  return ()=>{disposed=true;stop();};
}
