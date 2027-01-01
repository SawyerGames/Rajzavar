'use strict';
const {randomInt}=require('node:crypto');
const modes=['classic','memory','upside','museum','rush'];
const roundSeconds=(room)=>room.mode==='rush'
 ? Math.round(room.seconds*[1,1,.75,.5][room.stage])
 : room.seconds;

function assignQuote(room,card){
 // Draw once, so every player hears the same verdict, even after reloading.
 let bag=room.quotes[card.mood];
 if(!bag?.length)bag=room.quotes[card.mood]=Array.from({length:30},(_,i)=>i);
 card.quote=bag.splice(randomInt(bag.length),1)[0];
 if(room.round.credit)card.credit=room.round.credit;
}

function prizes(r){
 const results=[];
 function award(key,entries,select,reduce=Math.max){
  if(!entries.length)return;
  const score=reduce(...entries.map(select));
  const winners=entries.filter(item=>select(item)===score);
  results.push({key,score,ids:winners.map(p=>p.id),stages:[...new Set(winners.map(p=>p.stage).filter(Boolean))]});
 }
 const artists=r.players.filter(p=>p.scores.some(v=>v>1));
 award('winnerAward',artists,p=>p.scores.reduce((a,b)=>a+b,0));
 award('portraitAward',artists.filter(p=>p.scores[1]>1),p=>p.scores[1]);
 award('creativeAward',artists.filter(p=>p.scores[0]>1),p=>p.expression);
 const works=artists.flatMap(p=>p.scores.map((score,i)=>({id:p.id,stage:i+1,score}))).filter(w=>w.score>1);
 const lowest=Math.min(...works.map(w=>w.score));
 // A side award for the artwork, even when an artist has several tied pieces.
 if(works.length){
  const tied=works.filter(w=>w.score===lowest);
  results.push({key:'disasterAward',score:lowest,ids:[...new Set(tied.map(w=>w.id))],stages:[...new Set(tied.map(w=>w.stage))]});
 }
 const groups=r.history.flatMap(h=>h.cards.filter(c=>c.type==='team'&&c.score>1).map(c=>({...c,stage:h.stage})));
 const best=Math.max(...groups.map(c=>c.score));
 if(groups.length)results.push({key:'teamAward',score:best,stages:groups.filter(c=>c.score===best).map(c=>c.stage),ids:r.players.map(p=>p.id)});
 return results;
}
module.exports={modes,roundSeconds,assignQuote,prizes};
