'use strict';
const http=require('node:http'), fs=require('node:fs'),path=require('node:path');
const {Game,GameError}=require('./src/game'),{png}=require('./src/images');
const publicDir=path.join(__dirname,'public');
const VERSION=require('./package.json').version;
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json'};
function json(res,status,body){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
function read(req,max=1100000){return new Promise((resolve,reject)=>{let n=0,buf=[],tooLarge=false;req.on('data',d=>{n+=d.length;if(n>max)tooLarge=true;else if(!tooLarge)buf.push(d)});req.on('end',()=>{if(tooLarge)return reject(new GameError(413,'image'));try{resolve(JSON.parse(Buffer.concat(buf).toString()||'{}'))}catch{reject(new GameError(400,'invalid'))}});req.on('error',reject);});}
function picture(res,im){const b=png(im);res.writeHead(200,{'Content-Type':'image/png','Content-Length':b.length,'Cache-Control':'private, no-store'});res.end(b)}
function staticFile(req,res,url){let file;
 try{const p=decodeURIComponent(url.pathname);file=path.resolve(publicDir,'.'+(p==='/'?'/index.html':p));}catch{return json(res,400,{error:'invalid'})}
 if(!file.startsWith(publicDir+path.sep))return json(res,404,{error:'notFound'});
 let stat;try{stat=fs.statSync(file);if(!stat.isFile())throw Error()}catch{return json(res,404,{error:'notFound'})}
 const type=mime[path.extname(file)]||'application/octet-stream';
 const headers={'X-Crazy-Painter-Version':VERSION,'Content-Type':type,'Cache-Control':file.includes(path.sep+'assets'+path.sep)?'public, max-age=86400':'no-cache','Accept-Ranges':'bytes','Content-Length':stat.size};
 if(req.headers.range){let m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);if(m){let start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),stat.size-1):stat.size-1;if(start<stat.size&&end>=start){res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${stat.size}`,'Content-Length':end-start+1});if(req.method==='HEAD')return res.end();return fs.createReadStream(file,{start,end}).pipe(res)}}}
 res.writeHead(200,headers);if(req.method==='HEAD')return res.end();fs.createReadStream(file).pipe(res);
}
function createApp(options={}){const game=new Game(options),server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');res.setHeader('Permissions-Policy','camera=(self), microphone=()');
 try{
 const u=new URL(req.url,'http://localhost'),p=u.pathname;
 if(p==='/healthz'){// The public health check is safe for the optional static launcher.
 res.setHeader('Access-Control-Allow-Origin','*');return json(res,200,{ok:true,version:VERSION});}
 if(p==='/api/rooms'&&req.method==='POST')return json(res,201,game.create(await read(req,4096)));
 const m=/^\/api\/rooms\/(\d{4})\/(join|state|action|settings|reference|submit|paint-start|paint-data|paint-update|image)(?:\/(\d)\/([a-z0-9-]+))?$/.exec(p);
 if(m){let [,code,op,stage,key]=m;
 if(op==='join'&&req.method==='POST')return json(res,201,game.join(code,await read(req,4096)));
 const token=(req.headers.authorization||'').replace(/^Bearer /,'');const [r,player]=game.auth(code,token);
 if(op==='state'&&req.method==='GET')return json(res,200,game.state(r,player));
 if(op==='action'&&req.method==='POST'){let b=await read(req,4096);game.action(r,player,b.action);return json(res,200,{ok:true});}
 if(op==='settings'&&req.method==='POST'){game.settings(r,player,await read(req,4096));return json(res,200,{ok:true});}
 if(op==='paint-start'&&req.method==='POST'){const b=await read(req);return json(res,200,game.startPaint(r,player,b));}
 if(op==='paint-data'&&req.method==='GET')return json(res,200,game.paintData(r,player));
 if(op==='paint-update'&&req.method==='POST'){const b=await read(req,2100000);game.paintUpdate(r,player,b);return json(res,200,{ok:true});}
 if(op==='reference'&&req.method==='GET')return picture(res,game.reference(r,player));
 if(op==='submit'&&req.method==='POST'){let b=await read(req);game.tick(r);game.submit(r,player,b);return json(res,200,{ok:true});}
 if(op==='image'&&req.method==='GET'&&stage&&key)return picture(res,game.image(r,Number(stage),key));
 return json(res,405,{error:'method'});}
 if(p.startsWith('/api/'))return json(res,404,{error:'notFound'});
 if(!['GET','HEAD'].includes(req.method))return json(res,405,{error:'method'});return staticFile(req,res,u);
 }catch(e){if(!(e instanceof GameError))console.error(e);if(!res.headersSent)json(res,e.status||500,{error:e.code||'server'});else res.end();}
 });const interval=setInterval(()=>game.sweep(),1000);interval.unref();server.on('close',()=>clearInterval(interval));return {server,game};}
if(require.main===module){let port=Number(process.env.PORT)||10000;createApp().server.listen(port,'0.0.0.0',()=>console.log('Crazy Painter '+VERSION+' – listening on '+port));}
module.exports={createApp};
