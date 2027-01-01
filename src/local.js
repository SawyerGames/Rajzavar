'use strict';
// A single-computer rehearsal, separate from the public Render listener.
const {execFile}=require('node:child_process');
const {createApp}=require('../server.js');
const {server}=createApp();
const host='127.0.0.1';
function open(){
 const url='http://'+host+':'+server.address().port+'/';
 console.log('Crazy Painter '+require('../package.json').version+'\n'+url);
 console.log('Két játékoshoz nyisd meg a címet két külön böngészőlapon.');
 console.log('A leállításhoz nyomd meg a Ctrl+C billentyűket.');
 if(process.platform==='win32'){
  execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],err=>{
   if(err)console.log('Nyisd meg a fenti címet a böngésződben.');
  });
 }
}
server.once('error',error=>{
 if(error.code!=='EADDRINUSE')throw error;
 server.listen(0,host);
});
server.once('listening',open);
server.listen(10000,host);
