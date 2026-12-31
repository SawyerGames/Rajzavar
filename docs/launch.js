'use strict';
// This page runs on GitHub Pages, even when the game server is sleeping.
// Only request the public health endpoint; do not send player/session data.
const GAME='https://rajzavar.onrender.com/';
const lang=(navigator.language||'hu').toLowerCase().startsWith('hu')?'hu':'en';
CPBoot.show(lang);
CPBoot.wait({endpoint:GAME+'healthz',onStatus:phase=>CPBoot.status(lang,phase)})
 .then(()=>location.replace(GAME))
 .catch(()=>CPBoot.status(lang,'offline'));
