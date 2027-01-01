'use strict';
// Make the keepsake entirely on the device. Only the two authorized images
// and built-in studio assets are read. Tokens and room code never go on it.
async function exhibitionPoster(s,c){
 const asset=async src=>{
  const im=new Image();im.src=await src;await im.decode();return im;
 };
 const [reference,work,medals,brand]=await Promise.all([
  asset(imageUrl(imagePath(c.stage,c.refKey))),asset(imageUrl(imagePath(c.stage,c.drawKey))),
  asset('/assets/medals-v26.webp'),asset('/assets/logo.webp'),
  document.fonts?.load('700 36px Lora').catch(()=>{})
 ]);
 const paper=document.createElement('canvas');paper.width=1080;paper.height=1350;
 const g=paper.getContext('2d',{alpha:false});
 g.imageSmoothingQuality='high';g.textAlign='center';g.textBaseline='middle';
 const cream='#fff0c8',ink='#401620',wine='#681629',gold='#eabb65';
 function grad(x1,y1,x2,y2,colors){
  const paint=g.createLinearGradient(x1,y1,x2,y2);
  colors.forEach((v,i)=>paint.addColorStop(i/(colors.length-1),v));return paint;
 }
 function fill(x,y,w,h,paint){g.fillStyle=paint;g.fillRect(x,y,w,h);}
 function outline(x,y,w,h,color,line=2){
  g.strokeStyle=color;g.lineWidth=line;g.strokeRect(x,y,w,h);
 }
 function text(content,x,y,size,color=cream,max=950,face='Lora, Georgia, serif',align='center'){
  g.fillStyle=color;g.textAlign=align;
  do{g.font='700 '+size+'px '+face;size--;}while(g.measureText(content).width>max&&size>19);
  g.fillText(content,x,y,max);
 }
 function sparkle(x,y,r,paint=gold){
  g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x+.1*r,y-.12*r,x+r*.78,y);
  g.quadraticCurveTo(x+.1*r,y+.12*r,x,y+r);g.quadraticCurveTo(x-.1*r,y+.12*r,x-r*.78,y);
  g.quadraticCurveTo(x-.1*r,y-.12*r,x,y-r);g.fillStyle=paint;g.fill();
 }
 function imageFit(im,x,y,w,h){
  const ratio=Math.min(w/im.naturalWidth,h/im.naturalHeight);
  const a=ratio*im.naturalWidth,b=ratio*im.naturalHeight;
  g.drawImage(im,x+(w-a)/2,y+(h-b)/2,a,b);
 }
 const gilt=grad(28,0,1052,145,['#a16a2a','#ffdf8d','#bb792a','#ffecad','#c78337','#f7ca73']);
 const bg=g.createRadialGradient(530,600,0,460,620,930);
 bg.addColorStop(0,'#a3343f');bg.addColorStop(.64,'#641627');bg.addColorStop(1,'#2c101c');
 fill(0,0,1080,1350,bg);
 // Repeating silk diamonds, highlights and gold tooling on the binding.
 g.save();g.globalAlpha=.064;
 for(let row=0;row<21;row++)for(let col=0;col<14;col++){
  const x=col*88+(row%2)*44,y=row*68;sparkle(x,y,18);
  g.beginPath();g.moveTo(x-44,y);g.lineTo(x,y-68);g.lineTo(x+44,y);g.strokeStyle=gold;g.lineWidth=1.5;g.stroke();
 }
 g.restore();
 outline(23,23,1034,1304,gilt,5);outline(34,34,1012,1282,gilt,1.8);
 for(const x of [51,1029])for(const y of [51,1299])sparkle(x,y,25);
 imageFit(brand,340,36,400,153);
 text(t('galleryTitle'),540,214,65);
 for(const x of [144,936]){fill(x-66,214,132,2,gilt);sparkle(x,215,15);}
 text('◆   '+t('level'+c.stage).toLocaleUpperCase(config.lang)+'   ◆',540,281,26,gold);
 const frame=(im,cx,label)=>{
  const w=410,h=548,x=cx-w/2,y=344;
  g.save();g.shadowColor='#21080dae';g.shadowBlur=22;g.shadowOffsetY=14;
  fill(x-19,y-19,w+38,h+38,'#361c12');g.restore();
  fill(x-17,y-17,w+34,h+34,grad(x,y,x+w,y+h,['#f9d77f','#995321','#ffe79b','#a86327','#fcca67']));
  outline(x-12,y-12,w+24,h+24,'#683a16',3);outline(x-7,y-7,w+14,h+14,'#fff2b7',3);
  outline(x-1,y-1,w+2,h+2,'#633614',4);fill(x,y,w,h,'#fff');imageFit(im,x,y,w,h);
  for(const a of [x-10,x+w+10])for(const b of [y-10,y+h+10]){sparkle(a,b,13,'#6a3915');sparkle(a,b,8,'#ffecac');}
  text(label,cx,949,30,cream,395);
 };
 frame(reference,300,t('originalShort'));frame(work,780,t('creationShort'));
 if(c.credit)text(c.credit.artist+' · '+c.credit[config.lang]+' · The Met',540,985,21,gold,900);
 // Brass score plate and an ivory roster, including every tied painter.
 fill(78,1010,924,243,gilt);fill(82,1014,916,235,grad(0,1014,0,1249,['#ffedc3','#f2d19a']));
 outline(90,1022,900,219,'#ad773b',1.8);fill(381,1035,2,193,'#b68348');
 g.drawImage(medals,300,300,300,300,187,1028,92,92);
 text(t('teamScoreShort'),232,1142,25,wine,240);text(c.score+'/100',232,1197,52,wine,245);
 const n=s.ranking.length;
 for(let i=0;i<n;i++){
  const player=s.ranking[i],line=1133+(i-(n-1)/2)*47;
  text(player.name,416,line,31,ink,370,'Lora, Georgia, serif','left');
  text(player.total+'/300',950,line,30,wine,147,'Lora, Georgia, serif','right');
  if(i<n-1)fill(415,line+22,535,1,'#aa754085');
 }
 text('SawyerGames    ·    A game by Zsolnai Tamás',540,1284,21,gold);
 return new Promise((resolve,reject)=>paper.toBlob(blob=>blob?resolve(blob):reject(Error('PNG')),'image/png'));
}

function posterView(s,body){
 const cards=s.gallery.filter(c=>c.type==='team');
 body.innerHTML=`<div class="ex-levels poster-levels">${cards.map(c=>`<button data-poster="${c.stage}">${t('level'+c.stage)}</button>`).join('')}</div>
  <div class="poster-wrap" role="status"></div><p class="score-rule">${t('posterNote')}</p>
  <div class="poster-options"><button class="ex-action" id="posterSave">${t('savePoster')}</button><button class="ex-action" id="posterShare">${t('share')}</button></div>`;
 const wrap=body.querySelector('.poster-wrap'),save=$('#posterSave'),share=$('#posterShare');
 let rev=0,uri=null;
 function release(){rev++;if(uri)URL.revokeObjectURL(uri);uri=null;}
 async function showPoster(c){
  release();const ticket=rev;
  save.disabled=share.disabled=true;share.hidden=true;
  wrap.innerHTML=`<div class="spinner"></div><p>${t('loadingArt')}</p>`;
  for(const b of body.querySelectorAll('[data-poster]'))b.setAttribute('aria-pressed',Number(b.dataset.poster)===c.stage);
  try{
   const blob=await exhibitionPoster(s,c);
   if(ticket!==rev||!wrap.isConnected)return;
   uri=URL.createObjectURL(blob);
   const img=new Image();img.alt=t('poster')+' · '+t('level'+c.stage);img.src=uri;
   wrap.replaceChildren(img);
   const name='Crazy-Painter-'+(c.stage===2?'Portrait':'Finale')+'.png';
   const download=()=>{const a=document.createElement('a');a.href=uri;a.download=name;document.body.appendChild(a);a.click();a.remove();};
   save.disabled=false;save.onclick=download;
   if(typeof File==='function'&&navigator.share&&navigator.canShare){
    const files=[new File([blob],name,{type:'image/png'})];
    if(navigator.canShare({files})){
     share.disabled=share.hidden=false;
     share.onclick=async()=>{try{await navigator.share({files,title:'Crazy Painter'});}catch(e){if(e.name!=='AbortError'){toast(t('noShare'));download();}}};
    }
   }
  }catch{
   if(ticket!==rev||!wrap.isConnected)return;
   wrap.innerHTML=`<p>${t('previewFail')}</p><button class="ex-action">${t('retry')}</button>`;
   wrap.querySelector('button').onclick=()=>showPoster(c);
  }
 }
 for(const b of body.querySelectorAll('[data-poster]'))b.onclick=()=>showPoster(cards.find(c=>c.stage===Number(b.dataset.poster)));
 showPoster(cards.at(-1));
 return release;
}
