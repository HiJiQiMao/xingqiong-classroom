import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
test('20 本绘本的插图离线可取，点读位置互不遮盖',()=>{
 let n=0;const src=new Set()
 for(let i=0;i<20;i++){
  const js=readFileSync(`public/subjects/panels/${String(i).padStart(2,'0')}.js`,'utf8')
  runInNewContext(js,{window:{OrbitPanels:(id,pages)=>{
   assert.equal(i,id);assert.equal(pages.length,3)
   for(const [j,{src:url,spots}] of pages.entries()){
    const pos=`${i}-${j}`;assert.ok(url.startsWith('data:image/webp;base64,'),pos)
    const header=Buffer.from(url.split(',')[1],'base64');assert.equal(header.toString('ascii',8,12),'WEBP',pos)
    src.add(url);assert.equal(spots.length,3);assert.equal(new Set(spots.map(s=>s[0])).size,3,pos)
    for(const [k,[en,zh,x,y]] of spots.entries()){
     assert.ok(en&&zh&&x>24&&x<876&&y>24&&y<496,pos);n++
     for(const [,,a,b] of spots.slice(k+1))assert.ok(Math.hypot(x-a,y-b)>100,`邻近标记 ${pos} ${en}`)
    }
   }
  }}})
 }
 assert.equal(src.size,60);assert.equal(n,180)
})
