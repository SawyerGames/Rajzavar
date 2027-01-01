'use strict';
const $=s=>document.querySelector(s),app=$('#app'),music=$('#music');
const HU={
 start:'Játék indítása',settings:'Beállítások',back:'Vissza',saveSettings:'Mentés',name:'Festő neve',namePlaceholder:'Írd be a neved',language:'Nyelv',seconds:'Rajzolási idő',sec:'mp',music:'Háttérzene hangereje',musicOff:'Néma',musicOn:'Zene',recruit:'Csapat toborzása',join:'Csapathoz csatlakozás',selectTeam:'Festőcsapat létszáma',painters:'festő',team:'Csapat',choose:'Ezt a csapatot választom',create:'Csapat létrehozása',joinTitle:'Csatlakozás a csapathoz',joinCode:'4 jegyű csapatkód',joinButton:'Csatlakozás',room:'Csapatkód',copyCode:'Kód másolása',copied:'Kód másolva!',shareCode:'Oszd meg a kódot a csapattal!',waitingPlayers:'Várakozás a festőkre',host:'Csapatvezető',you:'te',connected:'Csatlakozott',emptySeat:'Szabad hely',readyToStart:'A teljes csapat megérkezett!',waitHost:'A csapatvezető indítja a játékot.',exit:'Kilépés',cancel:'Játék megszakítása',confirmCancel:'Biztosan megszakítod a játékot? A szobában lévő játékosok is kilépnek.',confirmLeave:'Biztosan kilépsz a csapatból?',yes:'Igen',no:'Mégsem',welcome:'Üdvözletem, kedves festők!',welcomeText:'Köszönöm, hogy elvállalták a megrendeléseimet! Három különböző feladat vár Önökre. Lássuk, ki lesz a legügyesebb festő!',welcome1:'1. Szint – Mindenki önállóan alkotja meg ugyanazt a képet. Egyenként értékelem a műveiket.',welcome2:'2. Szint – Közösen készítenek portrét. Minden festő más részletet kap, amelyet a végén összeillesztünk.',welcome3:'3. Szint – Fejezzék be a festményemet! Mindenki külön szereplőt rajzol, majd a műterem automatikusan kiszínezi. A végén a szereplők a festmény hátterére kerülnek.',begin:'Kezdjük!',level:'szint',level1:'Önálló remekmű',level2:'Közös portré',level3:'A nagy festmény',prep1:'Mindannyian ugyanazt a mintát kapjátok. Rajzoljátok le külön-külön, a lehető legpontosabban!',prep2:'Mindenki a portré egy saját darabját kapja. Csak azt rajzold le – ne nézzétek egymás munkáját!',prep3:'Külön szereplőt kapsz az eredeti jelenetből. Rajzold le a saját részletedet fehér papírra!',paper:'Készíts elő fehér papírt és rajzeszközt. Ne mutassátok meg egymásnak a rajzaitokat!',paperShape:'A rajzodhoz ilyen arányú területet használj:',portrait:'Álló',landscape:'Fekvő',square:'Négyzetes',ready:'Készen állok',readyWait:'Várjuk a többi festőt…',countdown:'Kezdődik a rajzolás!',draw:'Rajzolj!',ownPart:'Csak a saját részletedet rajzold.',drawOnly:'Ne nézd a többiek rajzát!',stop:'Letelt az idő!',stopText:'Fejezd be a rajzolást, és fotózd le a fehér papíron lévő művedet.',photo:'Rajz fotózása',file:'Kép kiválasztása',scanHint:'Húzd a négy arany jelölőt a rajzhoz használt téglalap sarkaira, bal felsőtől óramutató szerint.',preview:'Előnézet',retake:'Másik fotó',usePhoto:'Rajz feltöltése',adjust:'Sarkok igazítása',blank:'Üres lap beküldése',confirmBlank:'Biztos, hogy üres lapot küldesz be?',uploadWait:'A rajzod megérkezett!',uploadWaitText:'Várunk, amíg minden festő feltölti a rajzát.',uploading:'Feltöltés…',readyCount:'készen áll',submittedCount:'feltöltve',original:'Eredeti elképzelés',creation:'Elkészült alkotás',teamWork:'A csapat alkotása',personalWork:'festő alkotása',detail:'részlete',angry:'Felháborító!',unhappy:'Nem egészen ezt képzeltem.',thinking:'Hmm… van benne valami.',happy:'Nagyszerű munka!',review:'Értékelés',levelDone:'szint teljesítve!',nextLevel:'Következő szint',nextWait:'A csapatvezető indítja a következő szintet.',finished:'A megrendelés elkészült!',ranking:'A festők rangsora',gallery:'Elkészült alkotások',saveImage:'Kép mentése',newGame:'Vissza a főmenübe',network:'Megszakadt a kapcsolat, újracsatlakozás…',loading:'Betöltés…',score:'pont',round:'Szint',installHelp:'A játék telefonról is használható. A böngésző menüjében add a kezdőképernyőhöz.',timeInfo:'A csapatvezető által beállított idő minden játékosra vonatkozik.',saveFail:'A mentés itt nem érhető el. Készíthetsz képernyőfotót.',saved:'A kép megnyitva mentésre.',corners:'A négy sarok sorrendje vagy helye nem megfelelő.',imageFail:'Nem sikerült megnyitni a fotót. Próbálj JPG vagy PNG képet.',image:'Érvénytelen kép. Próbáld újra.',nameError:'Adj meg egy festőnevet a beállításokban.',codeError:'Adj meg egy 4 jegyű kódot.',roomError:'Ez a szoba nem található vagy megszűnt.',fullError:'A csapat már megtelt.',startedError:'A játék már elkezdődött.',duplicateError:'Ezzel a névvel már van játékos. Válassz másikat.',notReadyError:'Még nem érkezett meg minden festő.',phaseError:'Ez a művelet most nem elérhető.',sessionError:'A játékmenet lejárt. Csatlakozz újra.',activeError:'A játék már folyamatban van.',serverError:'Hiba történt. Próbáld újra.',submittedError:'A rajzod már feltöltődött.',busyError:'A szerver megtelt. Próbáld később.',connectionError:'Nem sikerült kapcsolódni. Ellenőrizd az internetet.',photoLoading:'Fotó betöltése…',scanPreview:'Ellenőrizd a kivágott rajzot. Minden vonalnak látszania kell.',close:'Bezárás',endGame:'Befejezés',notSaved:'A játék szobái ideiglenesek; szerver-újraindításkor elvesznek.',drawLoading:'A saját képed betöltése…',retry:'Újra'};
const EN={
 start:'Start game',settings:'Settings',back:'Back',saveSettings:'Save',name:'Painter name',namePlaceholder:'Enter your name',language:'Language',seconds:'Drawing time',sec:'sec',music:'Background music volume',musicOff:'Muted',musicOn:'Music',recruit:'Recruit a team',join:'Join a team',selectTeam:'Team size',painters:'painters',team:'Team',choose:'Choose this team',create:'Create team',joinTitle:'Join a team',joinCode:'4-digit team code',joinButton:'Join',room:'Team code',copyCode:'Copy code',copied:'Code copied!',shareCode:'Share this code with your team!',waitingPlayers:'Waiting for painters',host:'Team leader',you:'you',connected:'Joined',emptySeat:'Empty seat',readyToStart:'The whole team is here!',waitHost:'The team leader starts the game.',exit:'Leave',cancel:'Cancel game',confirmCancel:'Cancel the game for everyone in this room?',confirmLeave:'Leave this team?',yes:'Yes',no:'No',welcome:'Greetings, dear painters!',welcomeText:'Thank you for accepting my commissions! Three different tasks await you. Let us see who is the finest painter!',welcome1:'Level 1 – Each painter creates the same picture alone. I will judge every creation.',welcome2:'Level 2 – Paint a portrait together. Each player receives a different piece, and we will combine them.',welcome3:'Level 3 – Finish my painting! Each painter draws a character, the studio automatically colors it, and we place them together on the background.',begin:'Let us begin!',level:'Level',level1:'Solo masterpiece',level2:'Shared portrait',level3:'The grand painting',prep1:'Everyone gets the same picture. Draw it on your own as accurately as you can!',prep2:'Each painter gets a different piece of the portrait. Draw only your part – do not look at the others!',prep3:'You will get one character from the original scene. Draw only your part on white paper!',paper:'Prepare white paper and a drawing tool. Do not show your drawings to one another!',paperShape:'Use a drawing area with these proportions:',portrait:'Portrait',landscape:'Landscape',square:'Square',ready:'I am ready',readyWait:'Waiting for other painters…',countdown:'Drawing starts!',draw:'Draw!',ownPart:'Draw only your own part.',drawOnly:'Do not look at other drawings!',stop:'Time is up!',stopText:'Stop drawing and photograph your creation on white paper.',photo:'Photograph drawing',file:'Choose a picture',scanHint:'Move the four gold markers to the corners of your drawing area, clockwise from the top left.',preview:'Preview',retake:'Choose another photo',usePhoto:'Upload drawing',adjust:'Adjust corners',blank:'Submit blank page',confirmBlank:'Are you sure you want to submit a blank page?',uploadWait:'Your drawing has arrived!',uploadWaitText:'Waiting for every painter to upload their drawing.',uploading:'Uploading…',readyCount:'ready',submittedCount:'uploaded',original:'Original vision',creation:'Your creation',teamWork:'Team creation',personalWork:'’s creation',detail:'’s detail',angry:'Outrageous!',unhappy:'Not quite what I imagined.',thinking:'Hmm… interesting.',happy:'Magnificent work!',review:'Judging',levelDone:'complete!',nextLevel:'Next level',nextWait:'The team leader starts the next level.',finished:'The commission is complete!',ranking:'Painter leaderboard',gallery:'Finished creations',saveImage:'Save picture',newGame:'Back to main menu',network:'Connection lost, reconnecting…',loading:'Loading…',score:'points',round:'Level',installHelp:'You can use the game on your phone. Add it to the home screen from your browser menu.',timeInfo:'The team leader’s drawing time applies to all players.',saveFail:'Saving is unavailable here. You can take a screenshot.',saved:'Picture opened for saving.',corners:'The four corners are invalid or out of order.',imageFail:'Could not open the photo. Try a JPG or PNG file.',image:'Invalid picture. Try again.',nameError:'Enter a painter name in settings.',codeError:'Enter a four-digit code.',roomError:'This room does not exist or has expired.',fullError:'The team is full.',startedError:'The game has already started.',duplicateError:'That name is already in use. Choose another.',notReadyError:'Not all painters have arrived.',phaseError:'This action is not available now.',sessionError:'Your session has expired. Join again.',activeError:'The game is already in progress.',serverError:'Something went wrong. Please try again.',submittedError:'Your drawing has already been uploaded.',busyError:'The server is busy. Try again later.',connectionError:'Could not connect. Check your internet.',photoLoading:'Loading photo…',scanPreview:'Check the cropped drawing. Every stroke should be visible.',close:'Close',endGame:'Finish',notSaved:'Game rooms are temporary and reset if the server restarts.',drawLoading:'Loading your private picture…',retry:'Retry'};
Object.assign(HU,{effects:'Hangeffektek hangereje',nextPage:'Következő oldal',previousPage:'Előző oldal',sketchReview:'Rajz értékelése',paintReview:'Kiszínezett alkotás értékelése',sketchScore:'Rajz',paintScore:'Kiszínezett alkotás',winner:'Gratulálunk!',winnerText:'Te vagy a legjobb festő!',scoreRule:'A 3. szint pontja a rajz és az automatikusan kiszínezett alkotás pontszámának kerekített átlaga.',scanPreview:'Ellenőrizd a kivágott rajzot. Az eredeti képarány megmarad.',welcomeText:'Köszönöm, hogy elvállaltátok a megrendeléseimet! Remélem, nagyszerű alkotásokat készítetek. Lássunk munkához!',prep1:'Az első megrendelésnél ugyanazt a képet kapjátok. Rajzoljátok le külön-külön, a lehető legpontosabban!',prep2:'Most egy közös portrét készítetek. Mindenki más részletet kap. Rajzold le a sajátodat, a végén pedig összeillesztjük őket!',prep3:'Fejezzétek be a festményemet! Mindenki megrajzol egy szereplőt. Először a rajzot értékelem, majd a műterem automatikusan kiszínezi és a háttérre illeszti a szereplőket. Az eredeti arányaitok megmaradnak.',paper:'Készítsetek elő fehér papírt és rajzeszközt. Ne mutassátok meg egymásnak a rajzaitokat!',betweenSpeech:'Elkészült az alkotás! Lássuk a következő megrendelésemet.',portraitMerge:'A program eltávolítja a papír hátterét, és arányosan összeilleszti a részleteket.',hostOnlyTimes:'A rajzolási időt a csapat létrehozása után kizárólag a csapatvezető állíthatja be.',guestTimeInfo:'Az időt és a megrendelő szigorúságát a csapatvezető állítja be.',strictness:'A megrendelő szigorúsága',mild:'Enyhe',normal:'Normális',strict:'Szigorú',scanPaintWait:'Várunk a többi rajzra. A rajzok értékelése után automatikusan elkészül a színes festmény.'});
Object.assign(EN,{effects:'Sound effects volume',nextPage:'Next page',previousPage:'Previous page',sketchReview:'Drawing evaluation',paintReview:'Colored artwork evaluation',sketchScore:'Drawing',paintScore:'Colored artwork',winner:'Congratulations!',winnerText:'You are the best painter!',scoreRule:'The level 3 score is the rounded average of the drawing and automatically colored artwork scores.',scanPreview:'Check the cropped drawing. The original aspect ratio is preserved.',welcomeText:'Thank you for taking on my commissions! I hope you create magnificent works. Let us get to work!',prep1:'For my first commission, everyone gets the same picture. Draw it separately, as accurately as you can!',prep2:'Now we will create a portrait together. Each painter gets a different piece. Draw yours, and we will put the parts together!',prep3:'Finish my painting! Each painter draws one character. I judge the drawing first, then the studio automatically colors and places the characters on the background, preserving their proportions.',paper:'Prepare white paper and a drawing tool. Do not show your drawings to one another!',betweenSpeech:'The creation is finished! Let us move on to my next commission.',portraitMerge:'The program removes paper backgrounds and assembles the details proportionally.',hostOnlyTimes:'Only the team leader can set drawing time after creating the team.',guestTimeInfo:'The team leader sets the time and judging strictness.',strictness:'Judging strictness',mild:'Lenient',normal:'Normal',strict:'Strict',scanPaintWait:'Waiting for all drawings. After judging the sketches, the colored painting is created automatically.'});
Object.assign(HU,{
 mode:'Játékmód',classic:'Klasszikus',memory:'Vakfestő',upside:'Fordított világ',museum:'Remekmű vagy katasztrófa',rush:'Időnyomás',
 classicInfo:'Egyéni rajz, közös portré és egy nagy közös festmény.',
 memoryInfo:'10 másodpercig nézheted a mintát. Utána emlékezetből rajzolsz.',
 upsideInfo:'A minta fejjel lefelé jelenik meg. Rajzold le a helyes irányban!',
 museumInfo:'Két híres festmény után a játék saját jelenetét készítitek el.',
 rushInfo:'Szintenként egyre kevesebb időd marad. A végére megfeleződik az idő.',
 memorize:'Jegyezd meg!',observe:'Még ne rajzolj! Figyeld meg a részleteket.',recall:'Rajzolj emlékezetből!',recallTip:'Most rajzold le, amit megjegyeztél!',
 upsideTip:'A rajzod a helyes irányba nézzen!',modeTitle:'Válassz játékmódot',shortStrict:'A megrendelő szigorúsága',
 prep1:'Mind ugyanazt a képet kapjátok. Rajzoljátok le külön-külön, amilyen pontosan csak tudjátok!',
 prep2:'Mindenki más részletet kap a portréból. Rajzold le a sajátodat, én pedig a végén összeillesztem őket!',
 prep3:'Mindenki egy szereplőt rajzol. Először a vázlatot pontozom, utána megnézzük a kiszínezett figurákat a festményen!',
 paper:'Fehér lapot és ceruzát elő! Egymás rajzát titokban tartjuk.',
 paperShape:'A lapod legyen',portrait:'álló',landscape:'fekvő',square:'négyzetes',
 hostOnlyTimes:'A játékmódot, az időt és a szigorúságot a csapatvezető állíthatja be a váróban.',
 guestTimeInfo:'A játékmódot, az időt és a szigorúságot a csapatvezető állítja be.',
 winnerAward:'Az év festője',portraitAward:'A portrékirály',creativeAward:'A legkreatívabb művész',disasterAward:'A legnagyobb művészeti katasztrófa',teamAward:'A legjobb csapatalkotás',
 winnerAwardRule:'A legmagasabb összpontszám',portraitAwardRule:'A legpontosabb portrérészlet',creativeAwardRule:'A legváltozatosabb vonalvezetés az első szinten',disasterAwardRule:'A legmerészebb eltérés a mintától',teamAwardRule:'A legerősebb közös munka',
 awards:'Díjátadó',galleryTab:'Képtár',podium:'Rangsor',posterTab:'Plakát',winnerTie:'Holtversenyben az első helyen végeztél!',galleryTitle:'A nagy kiállítás',poster:'Kiállítási plakát',openPoster:'Plakát készítése',savePoster:'Plakát mentése',share:'Megosztás',byTeam:'A festőcsapat',noAwards:'Üres lapokért most nem osztok érmet. Újabb próbát kérek!',sketchShort:'Vázlat',paintShort:'Színes változat',originalShort:'A minta',creationShort:'Az alkotás',compare:'Összehasonlítás',showRef:'Mutasd a mintát',showDraw:'Mutasd a rajzot',framed:'Nagyítás',loadingArt:'Az utolsó ecsetvonások…',drawing:'A rajz',joint:'Közös alkotás',teamScore:'Közös pontszám',posterNote:'A plakáton a játékosok neve és pontszáma is látszik.',noShare:'A mentett képet a telefonod galériájából oszthatod meg.',museumSource:'Múzeumi adatlap',titleWork:'alkotása',personalWork:'alkotása',reviewShort:'Értékelés',savePng:'PNG mentése',newGame:'Vissza a főmenübe',goHome:'Kilépsz a kiállításból? Előtte mentsd el, amit meg szeretnél tartani.',scanPaintWait:'Még várunk a többiekre. Először a rajzokat nézzük meg, aztán lehull a lepel a kész festményről.',modeChange:'Játékmód módosítása',drawNow:'Most rajzolj!',previewFail:'Nem sikerült betölteni a képet.',teamScoreShort:'Csapat',reveal:'Leleplezés',shareDrawing:'Az alkotás megosztása',roundTimes:'Rajzolási idők'
});
Object.assign(EN,{
 mode:'Game mode',classic:'Classic',memory:'Blind painter',upside:'Upside down',museum:'Masterpiece or disaster',rush:'Time pressure',
 classicInfo:'A solo sketch, a shared portrait and a grand finale.',
 memoryInfo:'Study the picture for 10 seconds, then draw from memory.',
 upsideInfo:'The picture is upside down. Draw it the right way up!',
 museumInfo:'Draw two museum pieces, then complete an original game scene.',
 rushInfo:'Less time at every level. The final round gives you half the time.',
 memorize:'Memorize it!',observe:'Look closely. Wait before you start drawing.',recall:'Draw from memory!',recallTip:'The picture is gone. It is your turn now!',
 upsideTip:'Draw it the right way up!',modeTitle:'Choose a game mode',shortStrict:'Judging strictness',
 prep1:'You all get the same picture. Draw it independently as accurately as you can!',
 prep2:'You each get one part of a portrait. Draw your own part and I will put them all together!',
 prep3:'Draw one character each. I will judge your sketches first. Then we will see the colored characters in the painting!',
 paper:'Get white paper and a pencil. Keep your work a secret!',
 paperShape:'Paper shape',hostOnlyTimes:'The host sets the mode, timing and judging strictness in the lobby.',guestTimeInfo:'The host controls mode, time and judging strictness.',
 winnerAward:'Painter of the year',portraitAward:'Portrait royalty',creativeAward:'Most creative artist',disasterAward:'Greatest artistic disaster',teamAward:'Best team artwork',
 winnerAwardRule:'Highest total score',portraitAwardRule:'Most accurate portrait detail',creativeAwardRule:'Most varied line work in the first round',disasterAwardRule:'Boldest departure from the reference',teamAwardRule:'Highest scoring group artwork',
 awards:'Awards',galleryTab:'Gallery',podium:'Ranking',posterTab:'Poster',winnerTie:'You tied for first place!',galleryTitle:'The grand exhibition',poster:'Exhibition poster',openPoster:'Create poster',savePoster:'Save poster',share:'Share',byTeam:'The artists',noAwards:'No medals for blank pages. Let us try again!',sketchShort:'Sketch',paintShort:'In color',originalShort:'Reference',creationShort:'Artwork',compare:'Compare',showRef:'Show reference',showDraw:'Show artwork',framed:'Enlarge',loadingArt:'The finishing touches…',drawing:'Drawing',joint:'Group artwork',teamScore:'Team score',posterNote:'The poster includes player names and scores.',noShare:'Share the saved picture from your gallery.',museumSource:'Museum record',titleWork:'artwork',reviewShort:'Verdict',savePng:'Save PNG',goHome:'Leave the exhibition? Save the pictures you want to keep first.',modeChange:'Change game mode',drawNow:'Draw now!',previewFail:'Could not load the picture.',teamScoreShort:'Team',reveal:'Reveal',shareDrawing:'Share artwork',roundTimes:'Drawing times'
});
const MODES=['classic','memory','upside','museum','rush'];
function medal(index){
 return `<span aria-hidden="true" class="medal" style="background-position:${(index%3)*50}% ${index>2?100:0}%"></span>`;
}
function modeIcon(mode){
 if(mode==='museum')return medal(5);
 const paths={
  classic:'M6 22 17 10l5 4-10 13-7 2Z M17 10l4-5q1-1 3 0l4 3q1 1 0 3l-5 5 M6 22l6 5 M18 25h10',
  memory:'M3 16Q16 0 29 16Q16 32 3 16Z M21 16a5 5 0 1 0-10 0a5 5 0 1 0 10 0 M16 5V2M6 9 4 6M26 9l2-3',
  upside:'M4 13V5h8 M4 13A12 12 0 0 1 28 15 M28 19v8h-8 M28 19A12 12 0 0 1 4 17 M11 12h10l-5 8Z',
  rush:'M7 4h18M7 28h18M9 4Q9 12 16 16Q23 20 23 28H9Q9 20 16 16Q23 12 23 4 M11 10h10 M12 24h8'
 };
 return `<span class="mode-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[mode]||paths.classic}"/></svg></span>`;
}
function modeField(value){
 const mode=MODES.includes(value)?value:'classic';
 return `<button type="button" class="mode-pick" id="modePick" aria-haspopup="dialog" aria-label="${t('modeChange')} · ${t(mode)}">${modeIcon(mode)}<span><small>${t('mode')}</small><strong>${t(mode)}</strong></span><i>›</i></button>`;
}
function bindModes(draft,save=false){
 listen('modePick',()=>{
  const dialog=document.createElement('dialog');
  dialog.className='mode-dialog';dialog.setAttribute('aria-label',t('modeTitle'));
  dialog.innerHTML=`<div class="ex-head"><h2>${t('modeTitle')}</h2><button class="x-close" aria-label="${t('close')}">×</button></div>
   ${MODES.map(m=>`<button class="mode-choice" data-mode="${m}" aria-pressed="${draft.mode===m}">${modeIcon(m)}<span><strong>${t(m)}</strong><small>${t(m+'Info')}</small></span><b>${draft.mode===m?'✓':'›'}</b></button>`).join('')}`;
  app.appendChild(dialog);dialog.onclose=()=>dialog.remove();dialog.querySelector('.x-close').onclick=()=>dialog.close();
  for(const choice of dialog.querySelectorAll('[data-mode]'))choice.onclick=()=>{
   draft.mode=choice.dataset.mode;if(save)storeSettings();
   dialog.close();$('#modePick').outerHTML=modeField(draft.mode);bindModes(draft,save);$('#modePick').focus();
  };
  dialog.showModal();
 });
}
function roomOptions(s){
 const times=s.mode==='rush'?[s.seconds,Math.round(s.seconds*.75),Math.round(s.seconds*.5)].join(' → '):s.seconds;
 return `<div class="lobby-mode">${modeIcon(s.mode)}<span><b>${t(s.mode||'classic')}</b><small>${times} ${t('sec')} · ${t(s.strictness)}</small></span></div>`;
}

const APP_VERSION='2.6.0';
const TIMES=[30,60,90,120,150,180],STRICTNESS=['mild','normal','strict'];
const defaults={mode:'classic',name:'',lang:'hu',seconds:30,strictness:'normal',volume:.45,effects:.65};
let config={...defaults};try{config={...defaults,...JSON.parse(localStorage.getItem('cp-settings')||'{}')}}catch{}
if(!MODES.includes(config.mode))config.mode='classic';
if(!['hu','en'].includes(config.lang))config.lang='hu';if(!TIMES.includes(Number(config.seconds)))config.seconds=30;if(!STRICTNESS.includes(config.strictness))config.strictness='normal';delete config.paintSeconds;config.volume=Math.max(0,Math.min(1,Number(config.volume)||0));config.effects=Math.max(0,Math.min(1,Number(config.effects)||0));
const t=k=>(config.lang==='en'?EN:HU)[k]||HU[k]||k;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(id,label,cls='')=>`<button id="${id}" type="button" class="btn ${cls}">${esc(label)}</button>`;
const logo='<img class="top-logo" src="/assets/logo.webp" alt="Crazy Painter">';
let session=null;try{session=JSON.parse(sessionStorage.getItem('cp-session')||'null')}catch{}
let appBooted=false;
let state=null,view='home',lastKey='',polling=false,online=true,clockOffset=0,toastTimer,bookIndex=0,turnTimer,scan=null,busy=false,resumeEpoch=0;
const images=new Map();

function toast(message){const el=$('#toast');el.textContent=message;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,4200)}
function storeSettings(){localStorage.setItem('cp-settings',JSON.stringify(config));document.documentElement.lang=config.lang;music.volume=config.volume;if(config.volume===0)music.pause();else playMusic();}
function playMusic(){const volume=view==='settings'&&settingsDraft?settingsDraft.volume:config.volume;if(volume>0){music.volume=volume;if(music.paused)music.play().catch(()=>{});}else music.pause();}
function uiSound(e){const control=e.target.closest?.('button,select,input:not([type=file]),label[for]');if(!control||control.disabled)return;CPSound.sound(['prev','nextPage'].includes(control.id)?'paper':'click',config.effects);}
document.addEventListener('click',e=>{if(e.detail===0)uiSound(e);playMusic();},true);
document.addEventListener('pointerdown',e=>{uiSound(e);playMusic();},true);
document.addEventListener('keydown',playMusic);document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){playMusic();if(appBooted&&session){tick();poll();}}
});
document.documentElement.lang=config.lang;music.volume=config.volume;music.load();playMusic();
function listen(id,fn){const el=document.getElementById(id);if(el)el.onclick=fn;return el}
function header(back,extra=''){return `<header class="topbar">${back?'<button id="back" class="back" type="button" aria-label="'+esc(t('back'))+'">‹</button>':'<div style="width:42px"></div>'}${logo}<div class="top-label">${extra}</div></header>`}
function shell(content,{back=true,extra='',cls='',transparent=false}={}){app.innerHTML=`<section class="shell ${cls}">${header(back,extra)}<div class="network" id="network" ${online?'hidden':''}>${esc(t('network'))}</div><div class="panel ${transparent?'transparent':''} ${cls==='review-shell'?'review-panel':''}">${content}</div></section>`;}
function show(v){view=v;lastKey='';if(v==='home')renderHome();else if(v==='mode')renderMode();else if(v==='catalog')renderCatalog();else if(v==='join')renderJoin();else if(v==='settings')renderSettings();else if(v==='game'&&state)renderState(true);}
function renderHome(){app.innerHTML=`<section class="home"><img class="home-logo" src="/assets/logo.webp" alt="Crazy Painter"><div class="home-actions">${button('start',t('start'),'home-start')}<button id="settings" class="settings-button" aria-label="${esc(t('settings'))}" title="${esc(t('settings'))}"></button></div><footer class="home-credits"><strong>SawyerGames</strong><span>A game by Zsolnai Tamás</span><small>v${APP_VERSION}</small></footer></section>`;listen('start',()=>{playMusic();show('mode')});listen('settings',()=>openSettings('home'));}
let settingsBack='home',settingsCallback=null,settingsDraft=null;
function openSettings(back,callback=null){
 settingsBack=back;settingsCallback=callback;
 settingsDraft={...config};
 if(back==='game'&&state?.phase==='lobby'){settingsDraft.name=state.players.find(p=>p.id===state.selfId)?.name||config.name;settingsDraft.seconds=state.seconds;settingsDraft.strictness=state.strictness;settingsDraft.mode=state.mode||'classic';}
 show('settings');
}
function strictnessField(value){return `<label class="field strictness-field">${t('strictness')}<select id="strictness">${STRICTNESS.map(v=>`<option value="${v}" ${value===v?'selected':''}>${t(v)}</option>`).join('')}</select></label>`;}
function renderSettings(){
 const d=settingsDraft||{...config},room=settingsBack==='game'&&state?.phase==='lobby',canSetTimes=room&&host();
 const opts=(value)=>TIMES.map(v=>`<option value="${v}" ${Number(value)===v?'selected':''}>${v} ${t('sec')}</option>`).join('');
 shell(`<h1>${t('settings')}</h1><label class="field">${t('name')}<input id="pname" maxlength="30" autocomplete="nickname" value="${esc(d.name)}" placeholder="${esc(t('namePlaceholder'))}"></label><label class="field">${t('language')}<select id="lang"><option value="hu" ${d.lang==='hu'?'selected':''}>Magyar</option><option value="en" ${d.lang==='en'?'selected':''}>English</option></select></label>${canSetTimes?`${modeField(d.mode)}<label class="field">${t('seconds')}<select id="seconds">${opts(d.seconds)}</select></label>${strictnessField(d.strictness)}<p class="note">${t('timeInfo')}</p>`:`<p class="note">${t(room?'guestTimeInfo':'hostOnlyTimes')}</p>`}<label class="field"><span class="range-label">${t('music')} <span id="volumeValue">${Math.round(d.volume*100)}%</span></span><input id="volume" type="range" min="0" max="100" step="5" value="${Math.round(d.volume*100)}"></label><label class="field"><span class="range-label">${t('effects')} <span id="effectsValue">${Math.round(d.effects*100)}%</span></span><input id="effects" type="range" min="0" max="100" step="5" value="${Math.round(d.effects*100)}"></label>${button('saveSettings',t('saveSettings'))}${room?'':`<p class="note">${t('installHelp')}</p>`}`);
 if(canSetTimes)bindModes(d);
 const capture=()=>{Object.assign(d,{name:$('#pname').value.trim().slice(0,30),...(canSetTimes?{seconds:Number($('#seconds').value),strictness:$('#strictness').value}:{}),volume:Number($('#volume').value)/100,effects:Number($('#effects').value)/100,lang:$('#lang').value});settingsDraft=d;};
 $('#volume').oninput=e=>{d.volume=Number(e.target.value)/100;$('#volumeValue').textContent=e.target.value+'%';music.volume=d.volume;if(!d.volume)music.pause();else music.play().catch(()=>{});};
 $('#effects').oninput=e=>{d.effects=Number(e.target.value)/100;$('#effectsValue').textContent=e.target.value+'%';};
 $('#effects').onchange=()=>CPSound.sound('click',d.effects);
 $('#lang').onchange=()=>{capture();config.lang=d.lang;document.documentElement.lang=d.lang;renderSettings();};
 listen('saveSettings',async()=>{
  if(busy)return;capture();if(room){if(!d.name){toast(t('nameError'));return}busy=true;$('#saveSettings').disabled=true;try{await api(route('settings'),{name:d.name,...(canSetTimes?{seconds:d.seconds,strictness:d.strictness,mode:d.mode}:{})});}catch(e){toast(errText(e));const b=$('#saveSettings');if(b)b.disabled=false;busy=false;return;}finally{busy=false;}}
  if(!canSetTimes){d.seconds=config.seconds;d.strictness=config.strictness;d.mode=config.mode;}
  Object.assign(config,d);storeSettings();const cb=settingsCallback;settingsCallback=null;settingsDraft=null;show(settingsBack);if(room)poll();if(cb)cb();
 });
 listen('back',()=>{settingsCallback=null;settingsDraft=null;storeSettings();show(settingsBack);});
}
function renderMode(){shell(`<h1>${t('start')}</h1>${button('recruit',t('recruit'))}${button('join',t('join'))}`,{transparent:true});listen('back',()=>show('home'));listen('recruit',()=>{bookIndex=0;show('catalog')});listen('join',()=>show('join'));}
function iconPage(index){return `<div class="book-painters count-${index+2}">${Array.from({length:index+2},()=>'<img src="/assets/player.webp" alt="">').join('')}</div>`;}
function textPage(index){return `<div class="book-team-text"><strong id="bookCount">${index+2}</strong><span>${t('painters')}</span></div>`;}
function spread(left,right,turn=0){return `<div class="book-spread"><div class="book-page left-page">${iconPage(left)}</div><div class="book-page right-page">${textPage(right)}</div></div>`;}
function renderCatalog(){
 shell(`<h1>${t('selectTeam')}</h1><div class="book animated-book" id="book">${spread(bookIndex,bookIndex)}</div><div class="paging"><button class="arrow" id="prev" aria-label="${t('previousPage')}" ${bookIndex===0?'disabled':''}>‹</button><div class="page-dots">${[0,1,2].map(x=>'<span class="'+(x===bookIndex?'active':'')+'"></span>').join('')}</div><button class="arrow" id="nextPage" aria-label="${t('nextPage')}" ${bookIndex===2?'disabled':''}>›</button></div><div class="catalog-options">${modeField(config.mode)}${strictnessField(config.strictness)}</div>${button('choose',t('choose'))}`,{transparent:true,cls:'catalog-shell'});
 bindModes(config,true);
 $('#strictness').onchange=e=>{config.strictness=e.target.value;storeSettings();};listen('back',()=>show('mode'));listen('prev',()=>flip(-1));listen('nextPage',()=>flip(1));listen('choose',()=>withName('catalog',createRoom));
}
function flip(dir){
 const n=bookIndex+dir,book=$('#book');if(n<0||n>2||!book||book.classList.contains('flipping'))return;
 for(const id of ['prev','nextPage','choose'])$('#'+id).disabled=true;
 book.classList.add('flipping');book.innerHTML=dir>0?spread(bookIndex,n):spread(n,bookIndex);
 const leaf=document.createElement('div');leaf.className='page-leaf '+(dir>0?'forward':'backward');leaf.setAttribute('aria-hidden','true');
 leaf.innerHTML=`<div class="leaf-face leaf-front">${dir>0?textPage(bookIndex):iconPage(bookIndex)}</div><div class="leaf-face leaf-back">${dir>0?iconPage(n):textPage(n)}</div>`;book.appendChild(leaf);
 // A real two-sided page: the next text is physically occluded until
 // the page turns away. The reverse side is hidden until it faces up.
 let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(turnTimer);if(view==='catalog'&&$('#book')===book){bookIndex=n;renderCatalog();}};
 leaf.addEventListener('animationend',finish,{once:true});turnTimer=setTimeout(finish,1050);
}
function renderJoin(){shell(`<h1>${t('joinTitle')}</h1><label class="field" style="text-align:center">${t('joinCode')}<input id="code" class="code-input" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" placeholder="0000"></label>${button('joinButton',t('joinButton'))}`);listen('back',()=>show('mode'));$('#code').oninput=e=>e.target.value=e.target.value.replace(/\D/g,'').slice(0,4);listen('joinButton',()=>{const code=$('#code').value;if(!/^\d{4}$/.test(code)){toast(t('codeError'));return}withName('join',()=>joinRoom(code));});$('#code').onkeydown=e=>{if(e.key==='Enter')$('#joinButton').click()};}
function withName(back,fn){if(config.name.trim())fn();else{toast(t('nameError'));openSettings(back,()=>{if(config.name.trim())fn();else toast(t('nameError'))})}}
const errors={room:'roomError',full:'fullError',started:'startedError',duplicate:'duplicateError',notReady:'notReadyError',phase:'phaseError',session:'sessionError',active:'activeError',submitted:'submittedError',busy:'busyError',name:'nameError',image:'image',host:'phaseError',settings:'phaseError'};
function errText(e){return t(errors[e.code]||(e.code==='network'?'connectionError':'serverError'))}
async function request(path,body=null,token=session?.token){let r;try{r=await fetch(path,{method:body===null?'GET':'POST',headers:{...(body===null?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})},...(body===null?{}:{body:JSON.stringify(body)}),cache:'no-store'});}catch{throw Object.assign(Error('network'),{code:'network'})}
 if(!r.ok){let d={};try{d=await r.json()}catch{}throw Object.assign(Error(d.error||'server'),{code:d.error||'server',status:r.status})}
 return r;
}
async function api(path,body,token){return (await request(path,body,token)).json();}
const route=(op)=>'/api/rooms/'+session.code+'/'+op;
function loadImageMemory(){try{return JSON.parse(localStorage.getItem('cp-image-memory-v23')||'null')}catch{return null}}
function rememberImages(s){if(s.stage<1||!s.imageMemory)return;try{const value=JSON.stringify(s.imageMemory);if(localStorage.getItem('cp-image-memory-v23')!==value)localStorage.setItem('cp-image-memory-v23',value);}catch{}}
async function createRoom(){if(busy)return;busy=true;const el=$('#choose');if(el)el.disabled=true;try{if(!await ensureServer(false))return;const result=await api('/api/rooms',{name:config.name,capacity:bookIndex+2,seconds:Number(config.seconds),strictness:config.strictness,mode:config.mode,imageMemory:loadImageMemory()},null);await attach(result)}catch(e){toast(errText(e));if(el)el.disabled=false}finally{busy=false;if(el&&el.isConnected)el.disabled=false}}
async function joinRoom(code){if(busy)return;busy=true;const el=$('#joinButton');if(el)el.disabled=true;try{if(!await ensureServer(false))return;const result=await api('/api/rooms/'+code+'/join',{name:config.name},null);await attach(result)}catch(e){toast(errText(e));if(el)el.disabled=false}finally{busy=false;if(el&&el.isConnected)el.disabled=false}}
async function attach(s){session=s;sessionStorage.setItem('cp-session',JSON.stringify(s));resumeEpoch++;view='game';lastKey='';state=null;scan=null;clearImages();shell(`<div class="spinner"></div><p class="sub">${t('loading')}</p>`,{back:false});await poll();}
function clearImages(){for(const url of images.values())URL.revokeObjectURL(url);images.clear()}
function reset(){resumeEpoch++;session=null;state=null;scan=null;sessionStorage.removeItem('cp-session');clearImages();show('home');}
async function poll(){if(!session||polling)return;polling=true;const epoch=resumeEpoch,token=session.token;
 try{const before=Date.now(),s=await api(route('state'),null,token);if(epoch!==resumeEpoch)return;clockOffset=s.serverNow-(before+Date.now())/2;state=s;rememberImages(s);online=true;if(view==='settings'&&settingsBack==='game'&&s.phase==='lobby'){const el=$('#network');if(el)el.hidden=true;return;}view='game';renderState();}
 catch(e){if(epoch!==resumeEpoch)return;if(e.status===401||e.status===404){toast(errText(e));reset()}else{online=false;const el=$('#network');if(el)el.hidden=false;}}
 finally{polling=false;}
}
// The final exhibition is static. A light heartbeat replaces rapid polling.
let lastGalleryPing=0;
setInterval(()=>{
 if(!appBooted||!session)return;
 if(state?.phase==='final'){
  if(document.hidden||Date.now()-lastGalleryPing<30000)return;
  lastGalleryPing=Date.now();
 }
 poll();
},850);
function host(){return state?.hostId===state?.selfId}
async function action(a){if(busy||!session)return false;busy=true;try{await api(route('action'),{action:a});if(a==='cancel'||a==='leave'){reset();return true}await poll();return true;}catch(e){toast(errText(e));return false;}finally{busy=false}}
function confirmModal(message,ok){const overlay=document.createElement('div');overlay.className='overlay';overlay.innerHTML=`<div class="panel"><p>${esc(message)}</p>${button('modalYes',t('yes'))}${button('modalNo',t('no'))}</div>`;document.body.append(overlay);listen('modalNo',()=>overlay.remove());listen('modalYes',()=>{overlay.remove();ok()});}
function endRoom(){confirmModal(t(host()?'confirmCancel':'confirmLeave'),()=>host()?action('cancel'):state.phase==='lobby'?action('leave'):reset());}
function gameKey(){const s=state;return [s.phase,s.stage,['review','sketchReview'].includes(s.phase)?s.reviewIndex:'',s.ownReady,s.ownSubmitted,s.phase==='lobby'?[s.seconds,s.mode,s.strictness,...s.players.map(p=>p.name)].join(','):''].join('|')}
function leavePatron(){
 const art=app.querySelector?.('.patron-art img');
 if(!art)return Promise.resolve();
 if(art.exitPromise)return art.exitPromise;
 const transform=window.getComputedStyle?.(art)?.transform;if(transform&&transform!=='none')art.style?.setProperty('--patron-exit-start',transform);
 art.classList.add('patron-leaving');
 art.exitPromise=new Promise(resolve=>{
  let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(timer);art.removeEventListener('animationend',onEnd);resolve();};
  const onEnd=e=>{if(e.animationName==='patron-exit')finish();};
  const timer=setTimeout(finish,490);art.addEventListener('animationend',onEnd);
 });
 return art.exitPromise;
}
let patronPending=false,patronTransition=false;
async function patronAction(type){
 if(patronPending||busy)return;patronPending=true;
 const epoch=resumeEpoch,art=app.querySelector?.('.patron-art img'),button=app.querySelector?.('.patron-controls .btn');
 if(button)button.disabled=true;
 const previous=gameKey();
 await leavePatron();
 if(epoch!==resumeEpoch){patronPending=false;return;}
 const accepted=await action(type);
 // On a failed request, return to the same dialogue with a usable button.
 if(!accepted&&state&&gameKey()===previous&&art?.isConnected){art.classList.remove('patron-leaving');art.exitPromise=null;if(button)button.disabled=false;}
 patronPending=false;
}
function renderState(force=false,skipExit=false){if(!state)return;const k=gameKey();if(!force&&k===lastKey){dynamic();return;}
 if(!skipExit&&app.querySelector?.('.patron-art img')){
  if(!patronTransition){patronTransition=true;const epoch=resumeEpoch;
   leavePatron().then(()=>{patronTransition=false;if(epoch===resumeEpoch&&view==='game')renderState(true,true);});
  }
  return;
 }
 lastKey=k;const s=state;
 window.scrollTo?.(0,0);
 if(s.phase!=='scan')scan=null;
 switch(s.phase){case 'lobby':renderLobby();break;case 'welcome':renderWelcome();break;case 'prep':renderPrep();break;case 'countdown':renderCountdown();break;case 'memorize':case 'draw':renderDraw();break;case 'scan':renderScan();break;case 'sketchReview':case 'review':renderReview();break;case 'between':renderBetween();break;case 'final':renderFinal();break;default:break;}dynamic();
}
function playerAvatar(empty=false){return `<img class="player-avatar${empty?' empty':''}" src="/assets/player.webp" alt="">`;}
function playerList(mode){const s=state;return `<ul class="players" id="playerList">${s.players.map(p=>`<li><span class="player-name">${playerAvatar()}<span><b>${esc(p.name)}</b>${p.id===s.selfId?' · '+t('you'):''}${p.id===s.hostId?' · '+t('host'):''}</span></span><span class="status ${(mode==='ready'?p.ready:mode==='scan'?p.submitted:true)?'good':'wait'}">${mode==='ready'?(p.ready?'✓':'…'):mode==='scan'?(p.submitted?'✓':'…'):t('connected')}</span></li>`).join('')}${mode==='lobby'?Array.from({length:s.capacity-s.players.length},()=>`<li><span class="player-name">${playerAvatar(true)}<span>${t('emptySeat')}</span></span><span class="status wait">…</span></li>`).join(''):''}</ul>`;}
function renderLobby(){
 const s=state,full=s.players.length===s.capacity;
 shell(`<h1>${t('room')}</h1><div class="code">${s.code}</div><p class="sub">${t('shareCode')}</p><div style="text-align:center"><button class="small-plain" id="copy">${t('copyCode')}</button></div><p class="meter">${s.players.length} / ${s.capacity}</p>${playerList('lobby')}${roomOptions(s)}<p class="sub">${full?t('readyToStart'):t('waitingPlayers')}</p>${host()?button('launch',t('start')):`<p class="sub">${t('waitHost')}</p>`}`,{back:true,cls:'lobby-shell'});
 const settings=document.createElement('button');settings.id='lobbySettings';settings.className='settings-button lobby-settings';settings.type='button';settings.setAttribute('aria-label',t('settings'));settings.title=t('settings');app.querySelector('.shell').appendChild(settings);
 listen('lobbySettings',()=>openSettings('game'));listen('back',endRoom);listen('copy',async()=>{try{await navigator.clipboard.writeText(s.code);toast(t('copied'))}catch{toast(s.code)}});const btn=listen('launch',()=>action('start'));if(btn)btn.disabled=!full;
}
// One illustrated dialogue treatment for every appearance of the commissioner.
function patronArt(mood='talk'){return `<div class="patron-art"><img src="/assets/patron-${mood}.webp" alt="" draggable="false"></div>`;}
function speechBubble(content){return `<div class="patron-bubble">${content}</div>`;}
function patronScreen({content,controls='',mood='talk',label='',back=true,kind=''}) {
 app.innerHTML=`<section class="patron-screen ${kind}"><div class="patron-nav">${back?'<button id="back" class="back" type="button" aria-label="'+esc(t('back'))+'">‹</button>':''}<span>${esc(label)}</span></div><div class="network" id="network" ${online?'hidden':''}>${esc(t('network'))}</div><div class="patron-stage">${speechBubble(content)}${patronArt(mood)}</div>${controls?`<div class="patron-controls">${controls}</div>`:''}</section>`;
 if(back)listen('back',endRoom);
}
function renderWelcome(){
 patronScreen({content:`<h1>${t('welcome')}</h1><p>${t('welcomeText')}</p>`,controls:host()?button('begin',t('begin')):`<p class="sub">${t('waitHost')}</p>`,kind:'patron-welcome'});
 listen('begin',()=>patronAction('next'));
}
function stageTitle(){return `${state.stage}. ${t('level')}`}
function renderPrep(){
 const s=state;if(s.ownReady){shell(`<h1>${t('readyWait')}</h1><p id="countText" class="meter"></p><div id="readyList">${playerList('ready')}</div>`,{back:true});listen('back',endRoom);return;}
 const r=s.reference,ratio=r.w/r.h,shape=ratio>.95?(ratio<1.05?t('square'):t('landscape')):t('portrait');
 const w=ratio>=1?46:Math.max(14,Math.round(46*ratio)),h=ratio>=1?Math.max(14,Math.round(46/ratio)):46;
 patronScreen({label:stageTitle(),kind:'patron-prep',content:`<h1>${t('level'+s.stage)}</h1><p>${t('prep'+s.stage)}</p><p class="patron-paper">${s.mode&&s.mode!=='classic'&&!(s.mode==='museum'&&s.stage===3)?'<b>'+t(s.mode)+'</b> · '+t(s.mode+'Info'):t('paper')}</p><div class="dialogue-paper"><span class="paper-icon" style="width:${w}px;height:${h}px" aria-hidden="true"></span><span>${t('paperShape')} <strong>${shape}</strong><br><b>${t('seconds')} · ${s.roundSeconds??s.seconds} ${t('sec')}</b></span></div>`,controls:`<div class="readiness-line"><span id="countText" class="meter"></span><div id="readyList">${playerList('ready')}</div></div>${s.ownReady?`<p class="sub">${t('readyWait')}</p>`:button('ready',t('ready'))}`});
 listen('ready',()=>patronAction('ready'));
}
function renderCountdown(){shell(`<div class="stage-overline">${stageTitle()}</div><h1>${t(state.mode==='memory'?'memorize':'countdown')}</h1><div class="number-huge" id="countdown">3</div>`,{back:false});}
async function imageUrl(path,cache=true){let key=session?.code+':'+path;if(cache&&images.has(key))return images.get(key);const epoch=resumeEpoch,r=await request(path),b=await r.blob();if(epoch!==resumeEpoch)throw Error('session');const url=URL.createObjectURL(b);if(cache)images.set(key,url);return url}
async function loadImg(el,path,cache=true){try{let src=await imageUrl(path,cache);if(el.isConnected){el.src=src;if(!cache)el.addEventListener('load',()=>URL.revokeObjectURL(src),{once:true});}else if(!cache)URL.revokeObjectURL(src);}catch(e){if(el.isConnected){el.alt=t('connectionError');if(['draw','memorize'].includes(state?.phase)&&state.deadline>Date.now()+clockOffset)setTimeout(()=>{if(el.isConnected)loadImg(el,path,cache)},900);}}}
function renderDraw(){
 const s=state,part=s.reference[config.lang],study=s.phase==='memorize',recall=s.mode==='memory'&&!study;
 const prompt=study?t('observe'):s.mode==='upside'?t('upsideTip'):t('drawOnly');
 app.innerHTML=`<section class="shell drawing-shell"><div class="draw-header"><div class="draw-info">${stageTitle()} · ${t(study?'memorize':'draw')}${part?'<br>'+esc(part):''}</div><div class="timer" id="timer">--</div></div>
  <div class="draw-area${recall?' recall-area':''}">${recall?`<div>${modeIcon('memory')}<h1>${t('recall')}</h1><p>${t('recallTip')}</p></div>`:`<img id="reference" alt="${t('drawLoading')}" draggable="false">`}</div>
  <div class="draw-caption">${prompt}</div></section>`;
 if(!recall)loadImg($('#reference'),route('reference'),false);
}
function renderScan(){const s=state;if(s.ownSubmitted){shell(`<h1>${t('uploadWait')}</h1><div class="spinner"></div><p class="sub">${t(s.stage===3?'scanPaintWait':'uploadWaitText')}</p><p id="countText" class="meter"></p><div id="readyList">${playerList('scan')}</div>`,{back:true});listen('back',endRoom);return;}
 shell(`<div class="stage-overline">${stageTitle()}</div><h1>${t('stop')}</h1><p class="sub">${t('stopText')}</p><div id="scanBox" class="scanner"></div><p id="countText" class="sub"></p>`,{back:true});listen('back',endRoom);if(!scan)scan={source:null,points:[{x:.02,y:.02},{x:.98,y:.02},{x:.98,y:.98},{x:.02,y:.98}],preview:null,mode:'choose'};renderScanBox();
}
function renderScanBox(){const el=$('#scanBox');if(!el||!scan)return;let sc=scan;
 if(sc.mode==='choose'){el.innerHTML=`${button('photo',t('photo'))}<input type="file" id="cameraInput" accept="image/*" capture="environment" hidden><label class="small-plain" style="text-align:center;cursor:pointer;margin:auto" for="fileInput">${t('file')}</label><input type="file" id="fileInput" accept="image/*" hidden><button class="small-plain" id="sendBlank" style="margin:12px auto 0;background:transparent;color:#7a4125">${t('blank')}</button>`;listen('photo',()=>$('#cameraInput').click());$('#cameraInput').onchange=e=>selectPhoto(e.target.files[0]);$('#fileInput').onchange=e=>selectPhoto(e.target.files[0]);listen('sendBlank',()=>confirmModal(t('confirmBlank'),()=>submitDrawing({blank:true})));return;}
 if(sc.mode==='preparing'){el.innerHTML=`<div class="spinner"></div><p class="sub">${t('paintPreparing')}</p>`;return;}
 if(sc.mode==='loading'){el.innerHTML=`<div class="spinner"></div><p class="sub">${t('photoLoading')}</p>`;return}
 if(sc.mode==='editing'){el.innerHTML=`<p class="scan-help">${t('scanHint')}</p><div class="scan-img-wrap"><canvas id="editCanvas"></canvas></div>${button('preview',t('preview'))}<div class="scan-controls"><button class="small-plain" id="retake">${t('retake')}</button></div>`;CPScan.editor($('#editCanvas'),sc.source,sc.points);listen('preview',()=>{try{sc.preview=CPScan.scan(sc.source,sc.points,state.reference.w,state.reference.h);sc.mode='preview';renderScanBox();}catch{toast(t('corners'))}});listen('retake',retake);return;}
 if(sc.mode==='preview'){el.innerHTML=`<p class="scan-help">${t('scanPreview')}</p><div id="previewWrap" style="text-align:center"></div>${button('upload',t('usePhoto'))}<div class="scan-controls"><button class="small-plain" id="adjust">${t('adjust')}</button><button class="small-plain" id="retake">${t('retake')}</button></div>`;sc.preview.className='scan-preview';$('#previewWrap').append(sc.preview);listen('adjust',()=>{sc.mode='editing';renderScanBox()});listen('retake',retake);listen('upload',()=>submitDrawing(CPScan.payload(sc.preview)));return;}
}
async function selectPhoto(file){if(!file||!scan)return;const sc=scan;sc.mode='loading';renderScanBox();try{const source=await CPScan.load(file);if(scan!==sc)return;sc.source=source;sc.mode='editing';sc.points=[{x:.02,y:.02},{x:.98,y:.02},{x:.98,y:.98},{x:.02,y:.98}];renderScanBox()}catch{if(scan!==sc)return;sc.mode='choose';renderScanBox();toast(t('imageFail'))}}
function retake(){if(!scan)return;scan.source=null;scan.preview=null;scan.mode='choose';renderScanBox();}
async function submitDrawing(body){if(busy||!session)return;busy=true;let control=$('#scanBox');if(control){for(const b of control.querySelectorAll('button'))b.disabled=true;const upload=$('#upload');if(upload)upload.textContent=t('uploading');}try{await api(route('submit'),body);await poll();}catch(e){toast(errText(e));if(scan)renderScanBox();}finally{busy=false}}
function cardTitle(c){if(c.type==='team')return t('teamWork');return config.lang==='en'?c.player+((c.stage??state.stage)===1?t('personalWork'):t('detail')):c.player+' '+((c.stage??state.stage)===1?t('personalWork'):t('detail'));}
function imagePath(stage,key){return route('image/'+stage+'/'+key);}
function renderReview(){renderExhibit(state);}
function renderBetween(){
 patronScreen({label:stageTitle(),content:`<h1>${state.stage}. ${t('level')} – ${t('levelDone')}</h1><p>${t('betweenSpeech')}</p>`,controls:host()?button('nextLevel',t('nextLevel')):`<p class="sub">${t('nextWait')}</p>`});
 listen('nextLevel',()=>patronAction('next'));
}
function renderFinal(){renderSalon(state);}
function celebrateWinner(s){
 const key='cp-winner-'+s.selfId;if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,'1');
 const overlay=document.createElement('div');overlay.className='winner-celebration';overlay.setAttribute('role','status');overlay.innerHTML=`<canvas aria-hidden="true"></canvas><div class="winner-message">${medal(0)}<h1>${t('winner')}</h1><p>${t(s.ranking[0].total===s.ranking[1]?.total?'winnerTie':'winnerText')}</p><strong>${s.ranking[0].total}/300</strong><button type="button" class="small-plain">${t('close')}</button></div>`;document.body.appendChild(overlay);
 const canvas=overlay.querySelector('canvas'),ctx=canvas.getContext('2d'),colors=['#e7b647','#ffe5a0','#ec4667','#f2f2ff','#54dabe','#a989ff','#f49847'],particles=[];
 let w=0,h=0,frame=0,last=0,burstAt=0,finished=false;const start=performance.now();
 function resize(){w=overlay.clientWidth;h=overlay.clientHeight;const d=Math.min(2,devicePixelRatio||1);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);}
 resize();window.addEventListener('resize',resize);
 function burst(x,y){for(let i=0;i<55;i++){const a=Math.random()*Math.PI*2,v=1.5+Math.random()*5;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,decay:.010+Math.random()*.01,color:colors[i%colors.length],size:1+Math.random()*2,confetti:false});}}
 for(let i=0;i<80;i++)particles.push({x:Math.random()*w,y:-Math.random()*h,vx:(Math.random()-.5)*1.5,vy:1+Math.random()*3,life:1,decay:.001,color:colors[i%colors.length],size:3+Math.random()*5,confetti:true});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function close(){if(finished)return;finished=true;cancelAnimationFrame(frame);clearTimeout(timer);window.removeEventListener('resize',resize);overlay.remove();}
 function animate(now){if(finished)return;const dt=Math.min(2,(now-(last||now))/16.67);last=now;ctx.clearRect(0,0,w,h);if(now-burstAt>480){burstAt=now;burst(w*(.15+Math.random()*.7),h*(.12+Math.random()*.52));}for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.confetti?.012:.045)*dt;p.life-=p.decay*dt;if(p.life<=0||p.y>h+30){particles.splice(i,1);continue;}ctx.globalAlpha=Math.min(1,p.life);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.confetti?p.size*1.6:p.size);}ctx.globalAlpha=1;if(now-start<6000)frame=requestAnimationFrame(animate);}
 const timer=setTimeout(close,6000);overlay.querySelector('button').onclick=close;if(!reduced){burst(w*.23,h*.3);burst(w*.77,h*.3);frame=requestAnimationFrame(animate);}
}
async function saveImage(path,c){try{const url=await imageUrl(path);const filename='Crazy-Painter-'+c.stage+'-'+(c.kind||'result')+'-'+(c.player||'team').replace(/[^\p{L}\p{N}_-]/gu,'_')+'.png';const blob=await (await fetch(url)).blob();const file=new File([blob],filename,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'Crazy Painter'});return}catch(e){if(e.name==='AbortError')return;}}const a=document.createElement('a');a.href=url;a.download=filename;a.click();toast(t('saved'));}catch{toast(t('saveFail'))}}
function dynamic(){if(!state)return;const s=state,network=$('#network');if(network)network.hidden=online;const count=$('#countText');if(count)count.textContent=s.phase==='prep'?`${s.readyCount}/${s.capacity} ${t('readyCount')}`:`${s.submittedCount}/${s.capacity} ${t('submittedCount')}`;const list=$('#readyList');if(list)list.innerHTML=playerList(s.phase==='prep'?'ready':'scan');tick();}
function tick(){if(!state)return;const s=state,remaining=s.deadline?Math.max(0,s.deadline-(Date.now()+clockOffset)):0,secs=Math.ceil(remaining/1000);let timer=$('#timer');if(timer){timer.textContent=secs+' '+t('sec');timer.classList.toggle('urgent',secs<=5&&s.phase==='draw');}let cd=$('#countdown');if(cd)cd.textContent=Math.max(1,secs);let progress=$('#reviewProgress');if(progress)progress.style.width=Math.max(0,Math.min(100,100*remaining/(s.reviewMs||10000)))+'%';
 // Hide the reference exactly when the client clock reaches the server deadline, even
 // when the next state poll has not completed yet.
 if(['draw','memorize'].includes(s.phase)&&remaining<=0){
  if(s._expired)return;s._expired=true;
  const img=$('#reference');if(img)img.remove();const area=$('.draw-area');if(area){area.style.background='#f5dfb6';area.innerHTML='<h1 style="padding:18px">'+esc(t(s.phase==='memorize'?'drawNow':'stop'))+'</h1>';}poll();}
}
async function registerShell(){
 if(!('serviceWorker' in navigator))return;
 try{await navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'});}catch{}
}
async function ensureServer(initial=false){
 const controller=new AbortController();let redirected=false;
 const reveal=()=>CPBoot.show(config.lang,initial?null:()=>controller.abort());
 if(initial)reveal();
 const timer=initial?null:setTimeout(reveal,350);
 try{
  const health=await CPBoot.wait({signal:controller.signal,onStatus:phase=>CPBoot.status(config.lang,phase)});
  // An installed cached shell can be older than a newly deployed server.
  // Request the verified live shell once, not an unbounded reload loop.
  if(health.version!==APP_VERSION){
   const url=new URL(location.href);
   if(url.searchParams.get('update')!==health.version){
    redirected=true;CPBoot.show(config.lang);CPBoot.status(config.lang,'updating');registerShell();
    location.replace('/?update='+encodeURIComponent(health.version));return null;
   }
  }
  return health;
 }catch(e){if(e.name!=='AbortError')toast(t('connectionError'));return null;}
 finally{clearTimeout(timer);if(!redirected)CPBoot.hide();}
}
async function bootGame(){
 const health=await ensureServer(true);if(!health)return;
 registerShell();appBooted=true;
 // Strip the update marker only after the new version has actually booted.
 if(new URL(location.href).searchParams.get('update')===APP_VERSION){try{history.replaceState(null,'','/');}catch{}}
 if(session){view='game';shell(`<div class="spinner"></div><p class="sub">${t('loading')}</p>`,{back:false});await poll();}
 else renderHome();
}
setInterval(tick,120);
bootGame();
