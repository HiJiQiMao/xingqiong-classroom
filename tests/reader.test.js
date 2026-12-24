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

test('绘本每一幕都有完整的单句、重点词和点读录音，重复词发音一致',()=>{
 let books
 runInNewContext(readFileSync('public/subjects/core/english.js','utf8'),{window:{OrbitSubject:(_,rows)=>{books=rows}}})
 const clips=new Map()
 let sentences=0
 for(const [index,row] of books.entries()){
  const file='public/subjects/panels/'+String(index).padStart(2,'0')+'.js'
  runInNewContext(readFileSync(file,'utf8'),{window:{OrbitPanels:(id,frames)=>{
   for(const [j,frame] of frames.entries()){
    const [paragraph,,word]=row[11].lines[j]
    const parts=paragraph.match(/[^.!?]+[.!?]+[”’]?|[^.!?]+$/gu).map(s=>s.trim())
    sentences+=parts.length
    const required=[...new Set([...parts,word,...frame.spots.map(s=>s[0])])]
    assert.deepEqual(Object.keys(frame.audio).sort(),required.sort())
    for(const key of required){
     const url=frame.audio[key]
     assert.ok(url.startsWith('data:audio/mpeg;base64,'),key)
     const bytes=Buffer.from(url.split(',')[1],'base64')
     assert.ok(bytes.length>900&&bytes.length<128000,key)
     if(clips.has(key))assert.ok(clips.get(key)===url,key)
     clips.set(key,url)
    }
   }
  }}})
 }
 assert.equal(sentences,123)
 assert.equal(clips.size,299)
})
