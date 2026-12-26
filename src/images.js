import { deflateSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
const dataDir = new URL('../data/', import.meta.url);
export const CATALOG = JSON.parse(readFileSync(new URL('catalog.json', dataDir)));
export const SIZE = 480;
const crcTable = Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
function chunk(type,data) {
  const name=Buffer.from(type), len=Buffer.alloc(4), crc=Buffer.alloc(4);
  len.writeUInt32BE(data.length);let c=0xffffffff;
  for(const byte of Buffer.concat([name,data])) c=crcTable[(c^byte)&255]^(c>>>8);
  crc.writeUInt32BE((c^0xffffffff)>>>0);
  return Buffer.concat([len,name,data,crc]);
}
export function png(gray,w,h) {
  if(gray.length!==w*h) throw new Error('Invalid raster');
  const header=Buffer.alloc(13);header.writeUInt32BE(w);header.writeUInt32BE(h,4);header[8]=8; // grayscale
  const lines=Buffer.alloc((w+1)*h);
  for(let y=0;y<h;y++)Buffer.from(gray.buffer,gray.byteOffset+y*w,w).copy(lines,y*(w+1)+1);
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(lines,{level:6})),chunk('IEND',Buffer.alloc(0))]);
}
export const asImage=(gray,w,h)=>'data:image/png;base64,'+png(gray,w,h).toString('base64');
export function getArt(id){if(!CATALOG.some(a=>a.id===id))throw Error('Unknown art');return readFileSync(new URL(id+'.raw',dataDir));}
export function tiles(n,size=SIZE) {
  const splits={2:[2],3:[3],4:[2,2],5:[2,3],6:[3,3],7:[3,4],8:[4,4]}[n];
  if(!splits)throw Error('Unsupported player count');
  let done=0;const rs=[];
  for(const cols of splits){
    const y0=Math.floor(done*size/n),y1=Math.floor((done+cols)*size/n);
    for(let i=0;i<cols;i++){
      const x0=Math.floor(i*size/cols),x1=Math.floor((i+1)*size/cols);
      rs.push({x:x0,y:y0,w:x1-x0,h:y1-y0});
    }
    done+=cols;
  }
  return rs;
}
export function crop(art,t,size=SIZE) {
  const result=Buffer.alloc(t.w*t.h);
  for(let y=0;y<t.h;y++)art.copy(result,y*t.w,(t.y+y)*size+t.x,(t.y+y)*size+t.x+t.w);
  return result;
}
export function assemble(entries,size=SIZE) {
  const art=Buffer.alloc(size*size,255);
  for(const entry of entries){
    if(!entry.raw)continue;const t=entry.tile;
    if(entry.raw.length!==t.w*t.h)throw Error('Invalid tile');
    for(let y=0;y<t.h;y++)entry.raw.copy(art,(t.y+y)*size+t.x,y*t.w,(y+1)*t.w);
  }
  return art;
}
