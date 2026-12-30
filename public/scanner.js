/* Four-corner paper scan: perspective correction, optional white-paper normalization.
   No drawing reconstruction, generative enhancement, or automatic re-positioning. */
(function(){
 function homography(p){
  const coords=[[0,0],[1,0],[1,1],[0,1]], A=[];
  for(let i=0;i<4;i++){const [u,v]=coords[i],{x,y}=p[i];A.push([u,v,1,0,0,0,-x*u,-x*v,x]);A.push([0,0,0,u,v,1,-y*u,-y*v,y]);}
  for(let i=0;i<8;i++){let b=i;for(let j=i+1;j<8;j++)if(Math.abs(A[j][i])>Math.abs(A[b][i]))b=j;[A[i],A[b]]=[A[b],A[i]];let d=A[i][i];if(Math.abs(d)<1e-10)throw Error('corners');for(let j=i;j<9;j++)A[i][j]/=d;for(let k=0;k<8;k++)if(k!==i){let f=A[k][i];for(let j=i;j<9;j++)A[k][j]-=f*A[i][j];}}
  return A.map(x=>x[8]);
 }
 function valid(p){let sign=0;for(let i=0;i<4;i++){let a=p[i],b=p[(i+1)%4],c=p[(i+2)%4],d=(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);if(Math.abs(d)<.005)return false;if(sign&&sign!==Math.sign(d))return false;sign=Math.sign(d);}return sign>0}
 function scan(source,p,w,h,normalize){
  if(!valid(p))throw Error('corners');
  const ctx=source.getContext('2d',{willReadFrequently:true}),src=ctx.getImageData(0,0,source.width,source.height).data, sw=source.width,sh=source.height;
  const H=homography(p),out=document.createElement('canvas');out.width=w;out.height=h;
  const c=out.getContext('2d'),im=c.createImageData(w,h),a=im.data,hist=new Uint32Array(256);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=(x+.5)/w,v=(y+.5)/h,z=H[6]*u+H[7]*v+1;
   let sx=Math.max(0,Math.min(sw-1,((H[0]*u+H[1]*v+H[2])/z)*(sw-1))),sy=Math.max(0,Math.min(sh-1,((H[3]*u+H[4]*v+H[5])/z)*(sh-1)));
   const x0=Math.floor(sx),y0=Math.floor(sy),x1=Math.min(sw-1,x0+1),y1=Math.min(sh-1,y0+1),fx=sx-x0,fy=sy-y0, o=(y*w+x)*4;
   for(let q=0;q<3;q++){let t=src[(y0*sw+x0)*4+q]*(1-fx)+src[(y0*sw+x1)*4+q]*fx,b=src[(y1*sw+x0)*4+q]*(1-fx)+src[(y1*sw+x1)*4+q]*fx;a[o+q]=Math.round(t*(1-fy)+b*fy);}a[o+3]=255;hist[Math.min(a[o],a[o+1],a[o+2])]++;
  }
  if(normalize){let count=0,white=255;for(let i=255;i>=0;i--){count+=hist[i];if(count>=w*h*.12){white=Math.max(145,i);break;}}white=Math.min(250,white);const factor=255/white;for(let i=0;i<a.length;i+=4){for(let q=0;q<3;q++)a[i+q]=Math.min(255,Math.round(a[i+q]*factor));if(Math.min(a[i],a[i+1],a[i+2])>247)a[i]=a[i+1]=a[i+2]=255;}}
  c.putImageData(im,0,0);return out;
 }
 function payload(canvas){const w=canvas.width,h=canvas.height,rgba=canvas.getContext('2d').getImageData(0,0,w,h).data,rgb=new Uint8Array(w*h*3);for(let i=0,j=0;i<rgba.length;i+=4){rgb[j++]=rgba[i];rgb[j++]=rgba[i+1];rgb[j++]=rgba[i+2];}let s='';for(let i=0;i<rgb.length;i+=8192)s+=String.fromCharCode(...rgb.subarray(i,i+8192));return {w,h,rgb:btoa(s)}}
 async function load(file){let img,cleanup;try{img=await createImageBitmap(file,{imageOrientation:'from-image'});cleanup=()=>img.close()}catch{const url=URL.createObjectURL(file);img=new Image();try{img.src=url;await img.decode()}catch(e){URL.revokeObjectURL(url);throw e;}cleanup=()=>URL.revokeObjectURL(url)}
  const w=img.width||img.naturalWidth,h=img.height||img.naturalHeight;if(!w||!h)throw Error('image');const scale=Math.min(1,1600/Math.max(w,h)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);cleanup();return canvas;}
 function editor(view,source,points,onChange){let active=-1;
  function paint(){view.width=source.width;view.height=source.height;const ctx=view.getContext('2d');ctx.drawImage(source,0,0);const line=Math.max(3,view.width/170),radius=Math.max(10,Math.min(view.width,view.height)*.035);ctx.beginPath();points.forEach((v,i)=>{const x=v.x*view.width,y=v.y*view.height;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.lineWidth=line;ctx.strokeStyle='#ffcf43';ctx.stroke();for(let i=0;i<4;i++){const v=points[i],x=v.x*view.width,y=v.y*view.height;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fillStyle='#ffcf43';ctx.fill();ctx.lineWidth=line;ctx.strokeStyle='#632c17';ctx.stroke();ctx.fillStyle='#632c17';ctx.font='bold '+radius+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),x,y);}}
  function loc(e){const r=view.getBoundingClientRect();const ratio=view.width/view.height;let w=r.width,h=r.height,ox=0,oy=0;if(w/h>ratio){let nw=h*ratio;ox=(w-nw)/2;w=nw}else{let nh=w/ratio;oy=(h-nh)/2;h=nh;}return {x:Math.min(1,Math.max(0,(e.clientX-r.left-ox)/w)),y:Math.min(1,Math.max(0,(e.clientY-r.top-oy)/h))};}
  view.onpointerdown=e=>{let p=loc(e),dist=Infinity;for(let i=0;i<4;i++){let d=Math.hypot(p.x-points[i].x,p.y-points[i].y);if(d<dist){dist=d;active=i;}}view.setPointerCapture(e.pointerId);e.preventDefault();};
  view.onpointermove=e=>{if(active<0)return;points[active]=loc(e);paint();onChange?.();};
  view.onpointerup=view.onpointercancel=()=>{active=-1;};paint();
 }
 window.CPScan={load,scan,payload,editor,valid};
})();
