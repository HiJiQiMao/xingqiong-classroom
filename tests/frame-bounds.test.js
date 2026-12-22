import test from 'node:test'
import assert from 'node:assert/strict'
import {comparisonRows} from '../src/library/frame-bounds.js'
function scan(w,h,...ys){const pixels=new Uint8ClampedArray(4*w*h);ys.forEach((y,j)=>{pixels[(y*w+(j%2?w-1:0))*4+3]=255});return comparisonRows(pixels,w,h)}
test('portrait comparisons retain upper annotations and low-lying equipment',()=>{
 for(const [y,z] of [[1,181],[0,0],[33,143],[98,178],[197,199],[199,199]]){const box=scan(100,200,y,z);assert(box.top<=y&&box.top+box.height>z&&box.height>=80&&box.top+box.height<=200)}
})
test('comparison crops only empty rows in portrait images',()=>{
 assert.deepEqual(scan(100,200,98,101),{top:60,height:80});assert.deepEqual(scan(180,80,1,17),{top:0,height:80});assert.deepEqual(scan(100,200),{top:0,height:200})
})
