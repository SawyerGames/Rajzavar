/* Small procedural non-musical UI effects. */
(function(){
 let ctx;function context(){if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();}if(ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx;}
 function sound(kind,volume=.6){if(volume<=0)return;const ac=context();if(!ac)return;try{
 const curtain=kind==='curtain',paper=kind==='paper',duration=curtain?1.12:paper?.62:.075,len=Math.floor(ac.sampleRate*duration),buffer=ac.createBuffer(1,len,ac.sampleRate),a=buffer.getChannelData(0);let last=0;
 for(let i=0;i<len;i++){let t=i/ac.sampleRate,noise=Math.random()*2-1;
  if(curtain){
   const u=t/duration;
   const env=Math.pow(Math.sin(Math.PI*u),1.6);
   last=.86*last+.14*noise;
   a[i]=last*env*(.55+.18*Math.cos(115*t)+.06*Math.sin(311*t));
  }else if(paper){const u=t/duration,env=Math.pow(Math.sin(Math.PI*u),1.2),flutter=.60+.22*Math.sin(2*Math.PI*13*t)+.18*Math.sin(2*Math.PI*31*t);last=.66*last+.34*noise;const crack=(Math.random()<.006?Math.random()*1.0:0);a[i]=env*(.60*(noise-last)+crack)*flutter;}
  else{const env=Math.exp(-t*65);last=.35*last+.65*noise;a[i]=(last*.60+Math.sin(2*Math.PI*280*t)*.35)*env;}
 }
 const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();src.buffer=buffer;filter.type=paper?'bandpass':'lowpass';filter.frequency.value=curtain?980:paper?2650:1750;filter.Q.value=.65;gain.gain.value=(curtain?.64:paper?.42:.40)*volume;src.connect(filter).connect(gain).connect(ac.destination);src.start();
 }catch{}}
 window.CPSound={sound,unlock:context};
})();
