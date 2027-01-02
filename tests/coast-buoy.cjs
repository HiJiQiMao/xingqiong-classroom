const assert=require('node:assert/strict')
const {offlineSuite}=require('./offline-suite.cjs')
const motion=process.argv.includes('--motion')
offlineSuite('coast-buoy'+(motion?'-motion':''),async({run,p,loc,wait,hidden,click,settle,escape,numbers,shot})=>{
 p.setDefaultTimeout(22000)
 const at=k=>click('[data-point="'+k+'"]:visible')
 const act=k=>click('[data-wave="'+k+'"]:visible')
 const unit=k=>loc('[data-wave-text="'+k+'"]').textContent()
 const set=(k,v)=>loc('[data-swell="'+k+'"]').evaluate((n,v)=>{n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}))},v)
 const stop=()=>p.waitForFunction(()=>document.querySelector('[data-wave=run]')?.textContent==='播放')
 await p.addInitScript(()=>{
  localStorage.setItem('xq-bay-render-classroom-v1',JSON.stringify({mode:'standard'}))
  const proto=WebGL2RenderingContext.prototype,clear=proto.clear
  window.oceanDraws=0
  proto.clear=function(...args){
   if(this.canvas.dataset?.engine==='field-bay')window.oceanDraws++
   return clear.apply(this,args)
  }
 })
 await run('single-wave',async()=>{
  await hidden('#xq-bay')
  await click('.bay-entrance');await click('.co-entry-actions [data-coast=explore]')
  await wait('.co-shore[data-render="3d"]')
  await at('vessel');await wait('.co-aft')
  await settle();await shot('boat')
  // A physical touch on the orange flotation collar must hit real geometry.
  if(motion)await at('buoy')
  else await p.touchscreen.tap(933,669)
  await wait('.co-shore[data-view=buoy] [data-wave=crest]')
  await act('crest');await stop()
  assert.equal(await unit('height'),'+0.42');assert.equal(await unit('span'),'0.84');assert.equal(await unit('time'),'0.90')
  await p.waitForTimeout(motion?1900:400)
  await shot('high')
  await act('trough');await settle()
  assert.equal(await unit('height'),'-0.42')
  assert.equal(await unit('time'),'2.70')
  await set('period',48);assert.equal(await unit('time'),'3.60')
  await set('amplitude',50);assert.equal(await unit('span'),'1.00');assert.equal(await unit('height'),'-0.50')
  await act('step');assert.equal(await unit('time'),'4.20')
  await act('step');assert.equal(await unit('time'),'0.00')
  const path=await loc('[data-swell=phase]').boundingBox()
  await p.mouse.move(path.x+12,path.y+12);await p.mouse.down()
  await p.mouse.move(path.x+path.width/2,path.y+12,{steps:8});await p.mouse.up()
  assert.ok(Math.abs(Number(await unit('time'))-2.4)<.06,'拖动波形应同步时间')
  await set('phase',100);assert.equal(await unit('height'),'+0.50')
  await act('run');await p.waitForFunction(()=>document.querySelector('[data-wave-text=height]').textContent!=='+0.50')
  await click('[data-coast=pause]:visible');await stop()
  await act('trough');await p.waitForTimeout(1100)
  const before=await p.evaluate(()=>window.oceanDraws)
  await p.waitForTimeout(430)
  numbers.idleDraws=await p.evaluate(()=>window.oceanDraws)-before
  assert.equal(numbers.idleDraws,0,'静止后停止绘制')
  if(motion){
   // The offscreen mirror for the next classroom can finish compiling a
   // few seconds later. An idle callback must not restart the GPU then.
   await p.waitForTimeout(3280)
   numbers.lateClears=await p.evaluate(()=>window.oceanDraws)-before
   assert.equal(numbers.lateClears,0,'预热完成后，暂停的浮标不应补绘离屏反射')
  }
  await click('[data-coast=light]:visible');await settle();await act('ruler')
  assert.equal(await loc('[data-wave=ruler]').textContent(),'显示水尺')
  await act('ruler');await set('amplitude',0);assert.equal(await unit('height'),'0.00')
  await act('reset');assert.equal(await unit('height'),'0.00');assert.equal(await unit('span'),'0.84')
  await click('[data-coast=clean]:visible');await hidden('.co-zone');await escape();await wait('.co-zone')
  await act('crest');await escape();await wait('.co-shore[data-view=vessel]')
  await at('sampler');await wait('[data-cable]')
  await escape();await at('buoy');assert.equal(await unit('height'),'+0.42')
  numbers.sizes=0
  for(const [width,height]of [[1920,1080],[1280,720],[1024,768],[844,390],[390,844],[360,740],[320,568]]){
   await p.setViewportSize({width,height});await settle()
   const box=await loc('.co-zone').boundingBox()
   assert.ok(box.x>=-1&&box.x+box.width<=width+1&&box.y>=-1&&box.y+box.height<=height+1,'面板边界 '+width+' '+height)
   assert.ok(await loc('.co-zone').evaluate(el=>el.scrollWidth<=el.clientWidth+2))
   await act('trough');assert.equal(await unit('height'),'-0.42')
   await act('crest');await shot('high-'+width)
   numbers.sizes++
  }
  await escape();await wait('.co-aft')
  const entry=await loc('.co-aft').boundingBox()
  assert.ok(entry.x>=-1&&entry.x+entry.width<=321)
  await escape();await wait('.co-shore[data-view=bay]')
  assert.equal(await p.locator('.bay-screen canvas').count(),1)
 })
},{context:{viewport:{width:1440,height:810},reducedMotion:motion?'no-preference':'reduce'}}).catch(e=>{console.error(e.message.slice(0,510));process.exitCode=1})
