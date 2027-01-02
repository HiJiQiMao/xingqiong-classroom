// Driven through Chromium's input dispatcher so the browser handles multitouch,
// capture, pointer cancellation, compositor gestures and focus as it does on a panel.
const assert=require('node:assert/strict')
const {offlineSuite}=require('./offline-suite.cjs')

async function touch({p,ctx,run,loc,wait,hidden,settle,escape,exitLesson,click,numbers}){
 const {halls}=await import('../src/field/courses.js')
 const field='.field-view[data-ready=true]',face='.field-face'
 const value=()=>loc('#lesson12 .l12-axis input').inputValue()
 const action=name=>click('#lesson12 [data-act="'+name+'"]:visible')
 const open=async id=>{
  await click('[data-hall="'+halls.findIndex(h=>h.ids.includes(id))+'"]')
  await click('[data-field-id="'+id+'"]');await wait(field);await settle()
 }
 const cdp=await ctx.newCDPSession(p)
 const gesture=async (first,second,cancelled=false)=>{
  const rect=await loc(face).boundingBox()
  async function send(type,points){
   await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({
    id,x:rect.x+x*rect.width,y:rect.y+y*rect.height,radiusX:5,radiusY:5,force:.65
   }))})
  }
  await send('touchStart',first)
  for(let i=1;i<=8;i++){
   const step=first.map((a,n)=>a.map((v,j)=>v+(second[n][j]-v)*i/8))
   await send('touchMove',step)
  }
  await send(cancelled?'touchCancel':'touchEnd',[]);await settle()
 }
 await run('touch',async()=>{
  // Measure the camera's crop rectangle, not anti-aliased pixels. Chromium can
  // switch between GPU and CPU rasterization when getImageData is called.
  await p.evaluate(()=>{
   const draw=CanvasRenderingContext2D.prototype.drawImage
   CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
    if(this.canvas.classList.contains('field-ground'))window.lastCrop=args
    return draw.call(this,source,...args)
   }
  })
  await open('physics-27')
  await loc('[data-field-stop="0"]').tap()
  await gesture([[.52,.22]],[[.52,.72]])
  const before=await value()
  assert.ok(+before>=700,before)
  const crop=()=>p.evaluate(()=>window.lastCrop)
  const initial=await crop()
  assert.ok(initial?.length===4)
  await gesture([[.42,.45],[.58,.45]],[[.29,.45],[.71,.45]])
  assert.equal(await value(),before,'pinch must leave the reading unchanged')
  assert.ok((await crop())[2]>initial[2]*1.6,'pinch must zoom into the image')
  await escape();await wait(field);assert.deepEqual(await crop(),initial)
  await gesture([[.40,.53],[.59,.53]],[[.31,.53],[.68,.53]],true)
  assert.equal(await value(),before)
  await gesture([[.58,.68]],[[.58,.39]])
  assert.notEqual(await value(),before)
  await exitLesson();await open('physics-31')
  const start=await value()
  await gesture([[.52,.43]],[[.69,.50]])
  assert.equal(await value(),start)
  await escape();await wait(field)
  await loc('[data-field-mode="1"]').tap()
  await loc('[data-field-stop="0.5"]').tap()
  await gesture([[.53,.59]],[[.53,.50]])
  assert.ok(+(await value())>500)
  const load=await value()
  await gesture([[.41,.48],[.59,.48]],[[.34,.48],[.66,.48]])
  assert.equal(await value(),load)
  await escape();await wait(field);await exitLesson()
  numbers.gestures=7
 })
 await run('reuse',async()=>{
  await p.evaluate(()=>{
   const seen=new WeakSet()
   const stats={live:0,peak:0,acquired:0,released:0,visits:0,paints:0}
   window.watchField=()=>{
    const list=document.querySelectorAll('#lesson12 canvas[data-engine]')
    if(list.length!==1)throw Error('unexpected WebGL canvases '+list.length)
    const c=list[0]
    stats.visits++
    if(seen.has(c))return
    seen.add(c)
    stats.acquired++;stats.peak=Math.max(stats.peak,++stats.live)
    c.addEventListener('webglcontextlost',()=>{stats.released++;stats.live--},{once:true})
   }
   const clear=CanvasRenderingContext2D.prototype.clearRect
   CanvasRenderingContext2D.prototype.clearRect=function(...args){
    if(this.canvas.classList.contains('field-face'))stats.paints++
    return clear.apply(this,args)
   }
   window.fieldCounts=stats
  })
  const record=()=>p.evaluate(()=>window.watchField())
  for(let pass=0;pass<3;pass++){
   for(const id of ['physics-31','geoPlus-6','chem-31']){
    await open(id);await record()
    await action('space');await wait('#lesson12 canvas[data-engine]');await record()
    await action('flat');await hidden('#lesson12 .field-view')
    await action('field');await wait(field);await record()
    await click('[data-field-mode="1"]')
    if(pass===2&&id==='physics-31'){
     // A short underwater flourish should not keep the GPU awake in an idle class.
     const count=()=>p.evaluate(()=>fieldCounts.paints)
     const initial=await count()
     await p.waitForTimeout(4950)
     const idle=await count()
     assert.ok(idle>initial,'underwater effects started')
     await p.waitForTimeout(850);assert.equal(await count(),idle,'animation should settle')
     numbers.animationPaints=idle-initial
    }
    await exitLesson()
   }
  }
  await p.waitForFunction(()=>fieldCounts.live===0,null,{timeout:6000})
  const stats=await p.evaluate(()=>({...fieldCounts}))
  assert.equal(stats.visits,27);assert.ok(stats.peak<=2)
  assert.equal(stats.acquired,stats.released);numbers.renderer=stats
 })
 await run('close-during-load',async()=>{
  for(const id of halls.flatMap(h=>h.ids)){
   const n=halls.findIndex(h=>h.ids.includes(id))
   await click('[data-hall="'+n+'"]')
   await loc('[data-field-id="'+id+'"]').evaluate(el=>{
    el.click()
    document.querySelector('#lesson12[open] [data-act="close"]')?.click()
   })
   await hidden('#lesson12')
  }
  await open('geo-25');await wait('[data-field=geo-25]');await exitLesson()
  await settle();assert.equal(await p.locator('.field-view,.field-sequence').count(),0)
  numbers.rapidClosures=18
 })
 await cdp.detach()
}
offlineSuite('field-touch',touch,{context:{reducedMotion:'no-preference',hasTouch:true}})
 .catch(e=>{console.error(e);process.exitCode=1})
