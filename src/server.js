import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {randomInt} from 'node:crypto';
import {LIMITS,makeRoom,newPlayer,active,action,view,error,tick} from './game.js';
const PUBLIC=resolve(dirname(fileURLToPath(import.meta.url)),'../public');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.ico':'image/x-icon'};
const MAX_ROOMS=250, MAX_BODY=400000;
export function createServer({limits=LIMITS,clock=Date.now}={}){
  const rooms=new Map(), throttle=new Map(), origins=(process.env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean);
  function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));}
  async function body(req){
    const chunks=[];let size=0;
    for await(const c of req){size+=c.length;if(size>MAX_BODY)error('Túl nagy kérés.',413);chunks.push(c);}
    try {const b=JSON.parse(Buffer.concat(chunks).toString()||'{}');if(!b||typeof b!=='object'||Array.isArray(b))throw Error();return b;}catch{error('Érvénytelen kérés.');}
  }
  function limit(req){
    // Separate restriction for unauthenticated room creation and joining.
    const ip=req.socket.remoteAddress||'unknown';let v=throttle.get(ip);
    const now=clock();if(!v||now-v.from>60000){v={from:now,count:0};throttle.set(ip,v);}
    if(++v.count>35)error('Túl sok csatlakozási kísérlet. Próbáld újra később.',429);
  }
  function credentials(req,room){
    const token=(req.headers.authorization||'').replace(/^Bearer /,'');
    const p=room.players.find(x=>x.token===token);if(!p)error('Érvénytelen játékosazonosító.',401);
    if(!p.active)error('Már nem vagy a szobában.',403);
    return p;
  }
  const server=http.createServer(async(req,res)=>{
    try{
      const url=new URL(req.url,'http://localhost'),path=url.pathname;
      res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff');
      if(req.headers.origin&&origins.includes(req.headers.origin)){
        res.setHeader('Access-Control-Allow-Origin',req.headers.origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');
      }
      if(req.method==='OPTIONS'){res.writeHead(204);res.end();return;}
      if(path==='/api/health')return json(res,200,{ok:true,version:'0.1.0'});
      if(path==='/api/rooms'&&req.method==='POST'){
        limit(req);if(rooms.size>=MAX_ROOMS)error('A szerver megtelt.',503);
        const b=await body(req),p=newPlayer(b.name,b.avatar);let code;
        do{code=String(randomInt(100000,1000000));}while(rooms.has(code));
        const room=makeRoom(code,p,clock());rooms.set(code,room);return json(res,201,{code,token:p.token,state:view(room,p,clock(),limits)});
      }
      const m=path.match(/^\/api\/rooms\/(\d{6})(?:\/(state|join|action|gallery))?$/);
      if(m){
        const room=rooms.get(m[1]);if(!room)error('Nem található ilyen szoba.',404);
        const now=clock();tick(room,now,limits);
        if(m[2]==='join'&&req.method==='POST'){
          limit(req);if(room.phase!=='lobby')error('A játék már elkezdődött.',409);if(active(room).length>=8)error('A szoba megtelt.',409);
          const b=await body(req),p=newPlayer(b.name,b.avatar);
          if(room.phase!=='lobby'||active(room).length>=8)error('A szoba már nem fogad játékosokat.',409);
          room.players.push(p);if(!room.hostId)room.hostId=p.id;room.touched=now;return json(res,201,{code:room.code,token:p.token,state:view(room,p,now,limits)});
        }
        const p=credentials(req,room);room.touched=now;
        if(m[2]==='state'&&req.method==='GET')return json(res,200,view(room,p,now,limits));
        if(m[2]==='action'&&req.method==='POST'){
          const b=await body(req);action(room,p,b.type,b,clock(),limits);return json(res,200,b.type==='leave'?{ok:true}:view(room,p,clock(),limits));
        }
        if(m[2]==='gallery'&&req.method==='GET'){
          const entries=room.gallery.filter(x=>room.phase!=='reveal'||x.round!==room.roundNo);
          return json(res,200,{entries});
        }
        error('Ismeretlen végpont.',404);
      }
      if(path.startsWith('/api/'))error('Ismeretlen végpont.',404);
      if(req.method!=='GET'&&req.method!=='HEAD')error('Nem támogatott művelet.',405);
      const file=resolve(PUBLIC,'.'+(path==='/'?'/index.html':decodeURIComponent(path)));
      if(!file.startsWith(PUBLIC+sep))error('Nem található.',404);
      let info;try{info=await stat(file);}catch{error('Nem található.',404);}
      if(!info.isFile())error('Nem található.',404);
      res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Frame-Options':'DENY','Permissions-Policy':'camera=(self), microphone=()'});
      res.end(req.method==='HEAD'?undefined:await readFile(file));
    }catch(e){if(!res.headersSent)json(res,e.status||500,{error:e.status?e.message:'Szerverhiba. Próbáld újra.'});else res.end();if(!e.status)console.error(e);}
  });
  const interval=setInterval(()=>{const now=clock();for(const [code,room] of rooms){if(now-room.touched>limits.ttl)rooms.delete(code);else tick(room,now,limits);}for(const [ip,v] of throttle)if(now-v.from>60000)throttle.delete(ip);},250);
  interval.unref();server.on('close',()=>clearInterval(interval));return server;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const port=Number(process.env.PORT)||8080;createServer().listen(port,'0.0.0.0',()=>console.log('Festőműhely: http://localhost:'+port));
}
