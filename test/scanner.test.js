import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeScan} from '../public/scanner.js';
test('Scanner maps full rectangle with white and ink, rejects disordered corners',()=>{
  const width=100,height=100,data=new Uint8ClampedArray(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=(y*width+x)*4,v=x>42&&x<58&&y>20&&y<80?30:230;
    data[i]=data[i+1]=data[i+2]=v;data[i+3]=255;
  }
  const src={width,height,getContext:()=>({getImageData:()=>({data})})};
  const corners=[{x:0,y:0},{x:99,y:0},{x:99,y:99},{x:0,y:99}];
  const result=normalizeScan(src,corners,100,100);
  assert.equal(result.length,10000);
  assert.equal(result[2],255);assert(result[50*100+50]<50);
  assert.equal(result[50*100+10],255);
  assert.throws(()=>normalizeScan(src,[corners[1],corners[3],corners[2],corners[0]],100,100));
});
