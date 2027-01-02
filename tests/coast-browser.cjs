// Exercise the actual file URL with all browser networking disabled.
const {offlineSuite}=require('./offline-suite.cjs')
const assert=require('node:assert/strict')
const flat=process.argv.includes('--flat'),motion=process.argv.includes('--motion')
const lab=['power','ocean','earth','sky','life','chem']
const expected=[[12,5],[8,1,2,6],[13,9,10],[7],[3],[14,4,11]]
offlineSuite(flat?'coast-map':motion?'coast-motion':'coast',async({p,run,click,wait,hidden,escape,exitLesson,settle,numbers,shot})=>{
 p.setDefaultTimeout(17500)
 const shell='#xq-bay',root='.co-shore'
 const act=k=>click('[data-coast="'+k+'"]:visible')
 const select=k=>click('[data-point="'+k+'"]:visible')
 const status=k=>wait(shell+'[data-status="'+k+'"]')
 const open=async()=>{
  await p.click('.bay-entrance');await status('arrival')
  await p.waitForFunction(()=>document.querySelector('.co-photo img')?.naturalWidth)
  assert.equal(await p.locator('#xq-bay canvas').count(),0)
  assert.equal(await p.locator('.co-entry-actions button:visible').count(),3)
 }
 const visit=async()=>{
  await act('explore')
  if(flat)return status('map')
  await status('explore');await wait(root+'[data-render="3d"]');await settle()
  assert.equal(await p.locator('.bay-screen canvas').count(),1)
 }
 const stop=async()=>{await act('exit');await hidden(shell)}
 const tapCenter=async id=>{
  await act('centers');await click('.co-doors [data-point="'+id+'"]')
  await wait(root+'[data-view="'+id+'"]');await settle()
 }
 const zone=async(k,withImages)=>{
  const list=p.locator('.co-zone [data-experiment]')
  assert.deepEqual(await list.evaluateAll(els=>els.map(e=>+e.dataset.experiment)),expected[k])
  if(withImages)await p.waitForFunction(()=>[...document.querySelectorAll('.co-sites img')].every(i=>i.naturalWidth>0))
 }
 if(flat){
  await run('map-to-class',async()=>{
   await open();await visit()
   assert.equal(await p.locator('.co-pins button:visible').count(),6)
   assert.equal(await p.locator('.co-gl:visible').count(),0)
   await shot('map')
   for(const [i,id]of lab.entries()){
    await tapCenter(id);await zone(i,true);await act('overview')
   }
   await select('chem');await click('[data-experiment="14"]')
   await hidden(shell);await wait('#lesson12 [data-act=flat][aria-pressed=true]');await exitLesson()
   await open();await act('cruise');await status('map')
   await act('catalog');await status('directory');await click('[data-bay-site="13"]')
   await hidden(shell);await wait('#lesson12 [data-act=flat][aria-pressed=true]');await exitLesson()
  })
  return
 }
 if(motion){
  await run('movement',async()=>{
   await open();await act('cruise');await wait(root+'[data-render="3d"]');await wait('.co-film')
   await p.waitForFunction(()=>document.querySelector('.co-ticks button i').style.transform!=='scaleX(0)')
   await act('play')
   await p.waitForTimeout(270)
   const scale=()=>p.locator('.co-ticks button i').first().evaluate(e=>e.style.transform)
   const a=await scale();await p.waitForTimeout(330);assert.equal(await scale(),a)
   await act('play');await p.waitForTimeout(530);assert.notEqual(await scale(),a)
   await act('next');await wait('[data-view=pier]')
   await p.waitForFunction(()=>document.querySelector('[data-view=hall]'),null,{timeout:42000})
   await act('take');await select('vessel');await p.waitForTimeout(1084)
   await select('sampler');await act('dive')
   await wait('.co-undersea')
   await p.waitForFunction(()=>document.querySelector('[data-cable]').value==='100',null,{timeout:33000})
   assert.match(await p.locator('.co-gauge strong').innerText(),/水下/)
   await wait('.co-wet-view');await act('dive');await hidden('.co-undersea')
   await tapCenter('ocean');await select('sub')
   await click('.co-optics [data-detail="hand"]');await p.waitForTimeout(137)
   await click('.co-optics [data-detail="screw"]');await p.waitForTimeout(879)
   await act('motor');await p.waitForTimeout(289);await act('motor')
   await escape();await wait('.co-optics [data-detail="wide"][aria-pressed=true]')
   await tapCenter('sky');await select('optic')
   await act('shutter');await p.waitForTimeout(1320)
   await act('shutter');await p.waitForTimeout(1572)
   await stop()
  })
  return
 }
 await run('entry',async()=>{
  await open();await shot('arrival')
  await act('catalog');await status('directory')
  assert.equal(await p.locator('.bd-card:visible').count(),3)
  await escape();await status('arrival');await visit()
  await shot('bay')
  await act('quality');await click('#bay-quality [data-quality=standard]');await hidden('#bay-quality')
  assert.equal(await p.locator(shell).getAttribute('data-quality'),'standard')
  await act('clean');await hidden('.co-head');await escape();await wait('.co-head')
  await act('light');await settle();await shot('dusk');await act('light')
  for(const id of ['pier','hall','deck','vessel','bay']){
   await select(id);await settle()
   assert.equal(await p.locator(root).getAttribute('data-view'),id)
  }
  await act('catalog');await status('directory');await escape();await status('explore')
  await escape();await status('arrival');await escape();await hidden(shell)
 })
 await run('all-buildings',async()=>{
  await open();await visit()
  const pins=p.locator('.co-pins button:visible')
  assert.equal(await pins.count(),6)
  const handle=await p.locator('.bay-screen canvas').elementHandle()
  numbers.centers=0;numbers.courses=0
  for(const [i,id]of lab.entries()){
   await select(id);await zone(i,true)
   for(const site of expected[i]){
    await click('.co-zone [data-experiment="'+site+'"]');await status('ready')
    await wait(shell+'[data-site="'+site+'"]')
    await wait('.bay-panel')
    await click('.bay-header [data-bay-act=base]');await status('explore')
    await settle()
    assert.equal(await p.locator(root).getAttribute('data-view'),id)
    assert.ok(await handle.evaluate(e=>e===document.querySelector('.bay-screen canvas')))
    numbers.courses++
   }
   await act('overview');await settle();numbers.centers++
  }
  await stop()
 })
 await run('vehicles',async()=>{
  await open();await visit();await select('ocean');await select('sub')
  await settle();await shot('sub')
  const macro=k=>click('.co-optics [data-detail="'+k+'"]')
  for(const key of ['dome','hand','screw']){
   await macro(key);await settle()
   assert.equal(await p.locator('.co-optics [aria-pressed=true]').getAttribute('data-detail'),key)
   await shot('detail-'+key)
  }
  await escape();await wait('.co-optics [data-detail=wide][aria-pressed=true]')
  await macro('hand')
  await p.locator('[data-hoist]').focus();await p.keyboard.press('Home')
  await wait('.co-optics [data-detail=wide][aria-pressed=true]')
  assert.equal(await p.locator('.co-hoist output').innerText(),'0%')
  await macro('dome');assert.equal(await p.locator('.co-hoist output').innerText(),'71%')
  await macro('wide')
  await act('grip');await act('motor')
  assert.equal(await p.locator('[data-coast="grip"]').getAttribute('aria-pressed'),'true')
  await p.mouse.move(561,347);await p.mouse.down()
  await p.mouse.move(992,315,{steps:6});await p.mouse.up()
  await shot('stern')
  await act('motor');await act('reset')
  await p.locator('[data-hoist]').focus();await p.keyboard.press('Home')
  assert.equal(await p.locator('.co-hoist output').innerText(),'0%')
  await p.keyboard.press('ArrowRight')
  assert.equal(await p.locator('.co-hoist output').innerText(),'1%')
  await escape();await wait('.co-shore[data-view=ocean]')
  await select('vessel');await select('sampler');await settle();await shot('sampler')
  assert.match(await p.locator('.co-gauge strong').innerText(),/水上/)
  await act('lower');await settle()
  assert.match(await p.locator('.co-gauge strong').innerText(),/水下/)
  assert.equal(await p.locator('.co-hoist output').innerText(),'7.00 m')
  const pressure=()=>p.locator('.co-pressure output').innerText()
  const sample=await pressure()
  assert.ok(Math.abs(parseFloat(sample)-27)<3)
  const handle=await p.locator('.bay-screen canvas').elementHandle()
  await act('dive');await wait('.co-undersea');await settle();await shot('underwater')
  assert.ok(await handle.evaluate(e=>e===document.querySelector('.bay-screen canvas')))
  assert.equal(await pressure(),sample)
  await act('zoom-in');await act('reset')
  await escape();await hidden('.co-undersea')
  assert.equal(await pressure(),sample)
  await act('lift');await settle()
  assert.equal(await pressure(),'0.0 kPa')
  await act('dive');await settle()
  assert.equal(await pressure(),sample)
  await act('lift');await settle();await hidden('.co-undersea');await hidden('.co-wet-view')
  assert.equal(await p.locator('.co-hoist output').innerText(),'1.60 m')
  await escape();await wait('.co-shore[data-view=vessel]')
  await tapCenter('sky');await select('optic')
  await act('angle');await settle()
  const alt=p.locator('[data-optic=altitude]')
  assert.equal(await alt.inputValue(),'45')
  await act('shutter');assert.ok(await alt.isDisabled())
  await shot('sealed');await act('shutter');assert.ok(await alt.isEnabled())
  await act('guide')
  assert.equal(await p.locator('[data-coast=guide]').getAttribute('aria-pressed'),'false')
  await escape();await wait('.co-shore[data-view=sky]');await stop()
 })
 await run('touch-parts',async()=>{
  await p.setViewportSize({width:1440,height:810})
  await open();await visit();await select('ocean');await select('sub')
  const at=async(x,y)=>{await settle();await p.touchscreen.tap(x,y);await settle()}
  const selected=async(key)=>assert.equal(await p.locator('.co-optics [aria-pressed=true]').getAttribute('data-detail'),key)
  await at(747,409);await selected('dome');await escape()
  await at(754,544);await selected('hand')
  await at(581,408);assert.equal(await p.locator('[data-coast=grip]').getAttribute('aria-pressed'),'true')
  await click('.co-optics [data-detail=screw]')
  await at(728,424);assert.equal(await p.locator('[data-coast=motor]').getAttribute('aria-pressed'),'true')
  await stop()
 })
 await run('voyage',async()=>{
  await open();await act('cruise');await wait(root+'[data-render="3d"]')
  for(let n=0;n<10;n++){
   await click('[data-shot="'+n+'"]');await settle()
   assert.equal(await p.locator('.co-film [aria-current=true]').getAttribute('data-shot'),String(n))
  }
  await act('next');await hidden('.co-film')
  await act('cruise');await click('[data-shot="3"]');await click('.co-film [data-experiment="12"]')
  await status('ready');await wait(shell+'[data-site="12"]')
  await escape();await wait('.co-shore[data-view=power]')
  await act('landing');await stop()
 })
 await run('breakpoints',async()=>{
  await open();await visit()
  numbers.sizes=0
  for(const [width,height] of [[1920,1080],[1280,720],[844,390],[667,375],[390,844],[360,780]]){
   await p.setViewportSize({width,height});await settle()
   const check=async sel=>{
    const overflow=await p.locator(sel).evaluateAll(buttons=>buttons.filter(b=>{
     const r=b.getBoundingClientRect()
     return r.width>0&&(r.left<-.6||r.right>innerWidth+.6||r.top<-.6||r.bottom>innerHeight+.6)
    }).map(b=>b.outerHTML.slice(0,100)))
    assert.deepEqual(overflow,[],width+' '+sel)
   }
   await check('.co-head button:visible,.co-foot button:visible')
   await tapCenter('ocean');await check('.co-zone:visible')
   await select('sub');await check('.co-zone:visible')
   await click('.co-optics [data-detail=hand]');await check('.co-optics button:visible')
   await act('overview');await select('vessel');await select('sampler')
   await check('.co-zone:visible')
   await act('dive');await check('.co-depth:visible')
   await tapCenter('sky');await select('optic');await check('.co-zone:visible')
   await act('overview')
   await act('landing');await check('.co-welcome button:visible');await visit()
   numbers.sizes++
  }
  await stop()
 })
 await run('cancel',async()=>{
  for(let i=0;i<3;i++){
   await open()
   await p.locator('.co-entry-actions [data-coast=explore]').evaluate(b=>{b.click();document.querySelector('.co-brow [data-coast=exit]').click()})
   await hidden(shell);await settle()
  }
  await open();await visit();await stop()
 })
},{flat,context:motion?{reducedMotion:'no-preference'}:{}}).catch(e=>{console.error(e.message.slice(0,450));process.exitCode=1})
