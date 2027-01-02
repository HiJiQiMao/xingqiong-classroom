// Exercise the shipped, fully disconnected page and real user input.
const {offlineSuite}=require('./offline-suite.cjs')
const assert=require('node:assert/strict')
const flat=process.argv.includes('--flat')
async function field({p,ctx,out,loc,click,wait,hidden,settle,run,escape,exitLesson,nav,shot,numbers,learn}){
 const {halls,fields}=await import('../src/field/courses.js')
 const {variations}=await import('../src/field/inquiry.js')
 const ready='.field-view[data-ready=true]',readout='#lesson12 .l12-readout',axis='#lesson12 .l12-axis input'
 const act=a=>click('#lesson12 [data-act="'+a+'"]:visible')
 const mode=i=>click('[data-field-mode="'+i+'"]')
 const stop=i=>p.locator('[data-field-stop]').nth(i).click()
 const open=async id=>{
  const n=halls.findIndex(h=>h.ids.includes(id))
  await click('[data-hall="'+n+'"]');await click('[data-field-id="'+id+'"]')
  const fallback=flat&&['physics-31','geoPlus-6','chem-31'].includes(id)
  await wait(id.startsWith('english')?'.r12-points [data-spot]':fallback?'#lesson12 [data-act=flat][aria-pressed=true]':ready)
  await settle()
 }
 const drag=async(s,x1,y1,x2,y2)=>{
  const b=await loc(s).boundingBox();assert.ok(b&&b.width>90)
  await p.mouse.move(b.x+x1*b.width,b.y+y1*b.height);await p.mouse.down()
  await p.mouse.move(b.x+x2*b.width,b.y+y2*b.height,{steps:8});await p.mouse.up();await settle()
 }
 const reading=()=>loc(readout).textContent()
 p.on('dialog',d=>d.accept())
 await run('routes',async()=>{
  await nav('courses')
  const search=loc('[data-o12-search]')
  await search.fill('实景探索')
  await p.waitForFunction(()=>document.querySelectorAll('.o12-grid [data-study]').length===18)
  await click('[data-study="math-7"]');await wait(ready)
  await exitLesson();assert.equal(await search.inputValue(),'实景探索')
  const base=p.url().split('#')[0]
  await p.goto(base+'#field/geo-22');await p.reload();await wait(ready)
  assert.equal(await loc(ready).getAttribute('data-field'),'geo-22')
  await exitLesson()
  assert.equal(await loc('[data-hall="0"]').getAttribute('aria-pressed'),'true')
 })
 await run('halls',async()=>{
  assert.equal(await p.locator('[data-hall]').count(),5)
  await wait('.field-gallery img')
  await loc('.field-gallery').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  const covers=await p.locator('[data-hall] img').evaluateAll(list=>Promise.all(list.map(async img=>{await img.decode();return img.naturalWidth})))
  assert.ok(covers.every(x=>x>=480))
  let views=0,states=0
  for(const [id,spec] of Object.entries(fields)){
   await open(id)
   if(flat&&['physics-31','geoPlus-6','chem-31'].includes(id)){
    assert.ok(await loc('#lesson12 .l12-canvas').isVisible())
    await hidden('.field-view');await exitLesson();continue
   }
   assert.equal(await loc(ready).getAttribute('data-field'),id)
   assert.equal(await p.locator('.field-web').count(),['physics-31','geoPlus-6','chem-31'].includes(id)?1:0)
   const values=new Set()
   for(let i=0;i<spec.stops.length;i++){
    await stop(i)
    const label=await reading()
    assert.ok(label&& !/NaN|undefined|Infinity/.test(label),id)
    values.add(label);states++
   }
   assert.ok(values.size>=2,id+' 应可改变读数')
   for(let i=0;i<spec.modes.length;i++){
    await mode(i);await wait('[data-field-mode="'+i+'"][aria-pressed=true]');views++
   }
   if(id==='chem-31'){
    await stop(1);await wait('[data-field-mode="0"][aria-pressed=true]')
   }
   const before=await loc(axis).inputValue()
   if(!flat){
    await act('space');await wait('#lesson12 [data-act=space][aria-pressed=true]')
    assert.equal(await loc(axis).inputValue(),before)
   }
   await act('flat');await wait('#lesson12 .l12-canvas')
   assert.equal(await loc(axis).inputValue(),before);await hidden('.field-view')
   await act('field');await wait(ready)
   assert.equal(await loc(axis).inputValue(),before)
   await exitLesson();await hidden('.field-web')
  }
  numbers.views=views;numbers.stops=states
 })
 await run('books',async()=>{
  let cues=0
  for(const id of halls[4].ids){
   await open(id)
   await wait('[data-story=photo][aria-pressed=true]')
   for(let j=0;j<3;j++){
    await click('#lesson12 .l12-parts [data-value="'+j/2+'"]')
    for(let i=0;i<3;i++){
     const s='.r12-points [data-spot="'+i+'"]',label=await loc(s).getAttribute('aria-label')
     await loc(s).tap();await wait('.field-lens:visible')
     assert.ok(label.includes(await loc('.r12-feedback strong').textContent()),label)
     assert.ok(await loc('.field-lens canvas').evaluate(c=>c.getContext('2d').getImageData(241,241,1,1).data[3]>0))
     await click('.field-lens');await hidden('.field-lens');cues++
    }
   }
   const spot=()=>loc('.r12-points [data-spot]').evaluate(b=>[b.offsetLeft,b.offsetTop])
   const before=await spot()
   await click('[data-story=photo]');await wait('[data-story=photo][aria-pressed=false]')
   assert.notDeepEqual(await spot(),before)
   await click('[data-story=photo]');assert.deepEqual(await spot(),before)
   await click('.r12-tools [data-story=find]');await wait('.r12-feedback [data-story=hint]')
   await click('.r12-tools [data-story=find]')
   await exitLesson()
  }
  numbers.cues=cues;assert.equal(cues,54)
  await learn('english-0',false);await hidden('[data-story=photo]');await click('[data-story=lens]')
  await click('.r12-points [data-spot]');await wait('.field-lens');await exitLesson()
 })
 await run('sequence',async()=>{
  await p.evaluate(()=>{
   window.heard=[]
   for(const name of ['speechSynthesis','SpeechSynthesisUtterance'])Object.defineProperty(window,name,{get(){return undefined}})
   const play=HTMLMediaElement.prototype.play
   HTMLMediaElement.prototype.play=function(){
    const clip=this.src
    this.addEventListener('playing',()=>window.heard.push(clip.startsWith('data:audio/')),{once:true})
    return play.call(this)
   }
  })
  const waitClip=async from=>p.waitForFunction(n=>window.heard.length>n,from)
  const length=()=>p.evaluate(()=>window.heard.length)
  const turn=async n=>{
   const before=await length()
   await click('.field-sequence [data-frame="'+n+'"]')
   if(n!==2)await waitClip(before)
  }
  for(let j=0;j<20;j++){
   const id='english-'+j
   await learn(id,false)
   const before=await length(),current=await loc('#lesson12 .r12-label').textContent()
   await click('[data-story=sequence]');await wait('.field-sequence[open]')
   await waitClip(before)
   assert.equal(await p.locator('.field-sequence [data-frame]').count(),3)
   await click('[data-seq=caption]');await wait('.fs-line:visible')
   assert.ok((await loc('.fs-line').textContent()).length>10)
   if(j===5)await shot('sequence')
   await click('.field-sequence [data-frame="2"]')
   assert.match(await loc('.fs-status').textContent(),/再听/)
   for(const k of [0,1,2])await turn(k)
   assert.match(await loc('.field-sequence h2').textContent(),/正确/)
   assert.deepEqual(await p.locator('.field-sequence [data-frame]').evaluateAll(list=>list.map(b=>b.dataset.frame)),['0','1','2'])
   await click('[data-seq=restart]');await hidden('.fs-line')
   if(j%2)await escape()
   else await click('[data-seq=close]')
   await hidden('.field-sequence');await wait('#lesson12[open]')
   assert.equal(await loc('#lesson12 .r12-label').textContent(),current)
   assert.equal(await p.evaluate(id=>JSON.parse(localStorage.getItem('orbit-v12-progress'))[id].sequenceDone,id),true)
   await exitLesson()
  }
  assert.ok(await p.evaluate(()=>heard.length>=60&&heard.every(Boolean)))
  numbers.books=20
 })
 await run('lenses',async()=>{
  for(const id of flat?['bio-0','physics-15']:['bio-0','chem-31','physics-15']){
   await open(id);await mode(1)
   const before=await loc(axis).inputValue()
   const signature=()=>p.evaluate(()=>Array.from(document.querySelectorAll('.field-face,.field-ground'),c=>{
    const context=c.getContext('2d'),a=context.getImageData(0,0,c.width,c.height).data
    let sum=0;for(let i=0;i<a.length;i+=436)sum+=a[i]*19+a[i+2]*23
    return sum
   }).join(' '))
   const frame=await signature()
   await drag('.field-face',.55,.46,.38,.58)
   assert.equal(await loc(axis).inputValue(),before)
   assert.notEqual(await signature(),frame,id)
   await escape();await wait(ready);await exitLesson()
  }
 })
 await run('gestures',async()=>{
  await open('physics-27');await stop(0)
  await drag('.field-face',.50,.23,.50,.73)
  assert.ok(Number(await loc(axis).inputValue())>=700)
  await loc('.field-face').press('ArrowRight')
  await act('compare');await wait('.l12-before img')
  const width=await loc('.l12-before img').evaluate(async img=>{await img.decode();return img.naturalWidth})
  assert.ok(width>230);await act('compare');await exitLesson()
  await open('math-6');await mode(1)
  await drag('.field-face',.5,.63,.5,.29);assert.match(await reading(),/短弧/)
  await stop(2);assert.match(await reading(),/无定义/);await exitLesson()
  await open('math-7');await drag('.field-face',.41,.37,.62,.42)
  assert.ok(Number(await loc(axis).inputValue())>600)
  await exitLesson()
  if(!flat){
   await open('physics-31');await mode(1);await stop(2)
   const initial=Number(await loc(axis).inputValue())
   await drag('.field-face',.52,.54,.64,.59)
   assert.ok(Number(await loc(axis).inputValue())<initial);await stop(2)
   await act('play');await p.waitForFunction(()=>document.querySelector('.l12-readout')?.innerText.includes('下沉'))
   await exitLesson()
  }
 })
 if(flat)return
 await run('missions',async()=>{
  const answer={'geo-25':[0,2,4],'geoPlus-6':[2,3],'geo-22':[1,2],'geo-26':[1,2],'bio-0':[1,2],
   'physics-15':[0,2],'physics-31':[1,2],'physics-27':[2,3],'chem-31':[0,1,3],'chem-8':[0,2],
   'math-6':[0,1],'math-7':[1,2]}
  const check=()=>click('[data-check=verify]')
  const current=id=>p.evaluate(id=>JSON.parse(localStorage.getItem('orbit-v12-progress')||'{}')[id]?.samples||[],id)
  let done=0
  for(const [id,steps] of Object.entries(answer)){
   await open(id)
   await click('[data-field-task]');await wait('.field-mission:visible')
   await stop(steps.at(-1));await check()
   await wait('.field-signal[data-kind=try]')
   const old=await current(id)
   for(const [i,st] of steps.entries()){
    await stop(st)
    if(id==='physics-31'){
     await check();await p.waitForFunction(()=>document.querySelector('#lesson12 [data-act=play]')?.getAttribute('aria-pressed')==='false')
    }
    await check();done++
    const n=i+2
    if(i+1<steps.length)assert.equal(await loc('.field-mission-title span').textContent(),n+' / '+steps.length,id)
    if(id==='geo-25'&&i===0){
     await act('flat');await hidden('.field-view')
     await act('field');await wait(ready);await wait('.field-mission:visible')
     assert.equal(await loc('.field-mission-title span').textContent(),'2 / 3')
    }
   }
   await wait('.field-solved')
   assert.equal(await p.locator('.field-mission li').count(),steps.length)
   const end=await reading()
   await click('[data-review="0"]');assert.notEqual(await reading(),end)
   assert.equal(await loc('[data-review="0"]').getAttribute('aria-pressed'),'true')
   if(id==='physics-31')assert.match(await reading(),/悬浮/)
   await click('[data-review="'+(steps.length-1)+'"]');assert.equal(await reading(),end)
   const challenge=variations[id]
   for(const correct of [false,true]){
    await click('[data-check=vary]');await wait('.field-transfer:visible')
    assert.match(await loc('.field-mission-title span').textContent(),/先预测/)
    await click('[data-pick="'+(correct?challenge.answer:1-challenge.answer)+'"]')
    await wait('.field-transfer p:visible')
    assert.match(await loc('.field-mission-title span').textContent(),correct?/预测正确/:/再看读数/)
    assert.equal(await loc('[data-outcome=right]').textContent(),challenge.choices[challenge.answer])
    await wait('[data-field-mode="'+challenge.mode+'"][aria-pressed=true]')
    const result=await reading()
    await click('[data-check=inspect]');assert.equal(await reading(),result,id)
    if(correct)await escape()
    else await click('[data-check=return]')
    await hidden('.field-transfer')
    assert.equal(await reading(),end,'return '+id)
   }
   assert.deepEqual(await current(id),old)
   await check();await wait('[data-check=verify]:disabled')
   if(id==='chem-31'){
    await act('space');await hidden('.field-view')
    await act('field');await wait(ready);await wait('[data-check=verify]:disabled')
    await click('[data-review="1"]');assert.notEqual(await reading(),end)
   }
   const saved=await current(id)
   assert.ok(saved.length>=steps.length&&saved.length<=6,id)
   assert.ok(saved.slice(-steps.length).every(entry=>entry.reading&&entry.caption))
   await click('[data-check=hint]');await hidden('.field-solved');await escape();await hidden('.field-mission')
   await exitLesson()
  }
  assert.equal(done,26);numbers.tasks=done;numbers.variations=Object.keys(answer).length
 })
 await run('notes',async()=>{
  await open('physics-31');await mode(2)
  await click('#lesson12 .l12-header [data-act=focus]');await settle()
  await click('#lesson12 [data-podium=board]:visible');await wait('.pd-ink-tools:visible')
  await drag('.pd-ink-surface:visible',.3,.45,.57,.31)
  await click('.pd-ink-tools:visible [data-podium=save]');await wait('.pd-ink-message:visible')
  assert.match(await loc('.pd-ink-message:visible').textContent(),/已存入/)
  await click('.pd-ink-tools:visible [data-podium=pictures]');await wait('.pd-album img')
  const pixels=await loc('.pd-album img').evaluate(async img=>{
   await img.decode()
   const c=document.createElement('canvas');c.width=400;c.height=200
   const g=c.getContext('2d');g.drawImage(img,0,0,400,200)
   const a=g.getImageData(0,0,400,200).data
   let blue=0,yellow=0,red=0
   for(let i=0;i<a.length;i+=4){
    const [r,g,b]=[a[i],a[i+1],a[i+2]]
    if(b>r+60)blue++
    if(r>165&&g>110&&b<95)yellow++
    if(r>170&&g<80&&b<130)red++
   }
   return {blue,yellow,red}
  })
  numbers.ink=pixels;assert.ok(pixels.blue>1500&&pixels.yellow>250&&pixels.red>10)
  await shot('board');await escape();await escape();await exitLesson()
 })
 await run('fallback',async()=>{
  await open('physics-31')
  await loc('.field-web').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await wait('#lesson12 [data-act=flat][aria-pressed=true]');await hidden('.field-view')
  await act('field');await wait(ready);await exitLesson()
  await p.reload();await wait('.field-gallery');await p.evaluate(()=>window.OrbitPending)
  await p.evaluate(()=>{delete window.media['field-water.webp'];delete window.media['field-bee2.webp']})
  await click('[data-hall="0"]');await click('[data-field-id="geo-25"]')
  await wait('#lesson12 [data-act=flat][aria-pressed=true]');await hidden('.field-view');await exitLesson()
  await open('english-8');await hidden('[data-story=photo]');await click('.r12-points [data-spot]');await exitLesson()
 })
 await run('deck',async()=>{
  const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
  const add=async()=>{
   await click('#sq-edge .sq-opener');await click('#sq-edge [data-sq=addStep]');await wait('.sd-notice')
   await exitLesson()
  }
  await open('geo-25');await mode(1);await stop(2)
  const label=await reading();await add()
  await open('english-8');await click('.l12-parts [data-value="0.5"]');await click('[data-story=photo]');await add()
  await open('english-12');await add()
  await open('physics-31');await mode(1);await stop(1);await add()
  await nav('plans');await click('[data-sequence=open]')
  await click('#sq-deck [data-deck=play]');await wait('#sq-slides[data-step="0"]')
  await wait(ready);await wait('[data-field-mode="1"][aria-pressed=true]')
  assert.equal(await reading(),label);await click('#sq-slides [data-turn=end]');await wait('#sq-deck[open]')
  const [d]=await Promise.all([p.waitForEvent('download',{timeout:25000}),click('#sq-deck [data-deck=pack]')])
  const file=path.join(out,'field-deck.html')
  await d.saveAs(file)
  const player=await ctx.newPage()
  try{
   await player.goto(pathToFileURL(file).href)
   await player.waitForSelector('.field-view[data-field="geo-25"][data-ready=true]')
   assert.equal(await player.locator(readout).first().textContent(),label)
   for(const picture of ['false','true']){
    await player.keyboard.press('PageDown')
    await player.waitForSelector('[data-story=photo][aria-pressed="'+picture+'"]')
    await player.locator('[data-story=photo]').click()
    await player.waitForSelector('[data-story=photo][aria-pressed="'+(picture==='true'?'false':'true')+'"]')
   }
   await player.keyboard.press('PageDown')
   await player.waitForSelector('.field-view[data-field="physics-31"][data-ready=true]')
   await player.waitForSelector('[data-field-mode="1"][aria-pressed=true]')
   assert.match(await player.locator(readout).first().innerText(),/100 t/)
   numbers.deckBytes=fs.statSync(file).size
  }finally{await player.close();fs.unlinkSync(file)}
 })
}
offlineSuite('field'+(flat?'-flat':''),field,{flat}).catch(e=>{console.error(e);process.exitCode=1})
