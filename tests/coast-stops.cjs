const {offlineSuite}=require('./offline-suite.cjs')
const assert=require('node:assert/strict')
const flat=process.argv.includes('--flat'),motion=process.argv.includes('--motion')
offlineSuite(flat?'coast-stops-flat':motion?'coast-stops-motion':'coast-stops',async({p,run,loc,wait,click,hidden,settle,shot,escape,numbers})=>{
 p.setDefaultTimeout(20000)
 const act=k=>click('[data-coast="'+k+'"]:visible')
 const view=id=>wait('.co-shore[data-view="'+id+'"]')
 const shelf=id=>click('[data-shelf="'+id+'"]')
 const drawer=async()=>{
  await act('centers')
  await wait('.co-drawer')
  await wait('.co-doors')
  await hidden('.co-shortcuts')
 }
 const route=async(id)=>{
  await drawer();await shelf('devices')
  await loc('[data-stop="'+id+'"]').tap()
  await hidden('.co-drawer')
 }
 await run('instruments',async()=>{
  await click('.bay-entrance');await act('explore')
  if(flat){
   await wait('.co-fallback')
   await drawer()
   await hidden('[data-shelf=devices]')
   await click('.co-doors [data-point=chem]');await view('chem')
   await wait('.co-zone [data-experiment]')
   return
  }
  await wait('.co-shore[data-render="3d"]')
  await drawer()
  assert.equal(await p.locator('.co-doors button').count(),6)
  await p.waitForFunction(()=>[...document.querySelectorAll('.co-doors img')].every(x=>x.naturalWidth>0))
  await shot('research')
  await p.keyboard.press('ArrowRight');await wait('.co-shortcuts')
  await p.waitForFunction(()=>[...document.querySelectorAll('.co-shortcuts img')].every(x=>x.naturalWidth>0))
  const list=await p.locator('.co-shortcuts button').evaluateAll(l=>l.map(e=>e.dataset.stop))
  assert.equal(new Set(list).size,10);numbers.instruments=list.length
  for(const [width,height]of [[1440,810],[1280,720],[844,390],[390,844],[320,568]]){
   await p.setViewportSize({width,height});await settle()
   assert.ok(await loc('.co-drawer').evaluate(d=>{
    const b=d.getBoundingClientRect()
    return b.y>=0&&b.x>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1&&
     [...d.querySelectorAll('button[data-stop]')].every(child=>child.scrollWidth<=child.clientWidth+1)
   }),'入口超出屏幕或卡片 '+width)
   await shot('tiles-'+width)
  }
  await p.keyboard.press('ArrowLeft');await wait('.co-doors')
  await escape();await hidden('.co-drawer')
  await p.setViewportSize({width:1440,height:810})
  for(const id of list){
   await route(id)
   if(['earth','chem','life','power'].includes(id)){
    await wait('.co-workshop[data-desk="'+id+'"] .co-telemetry')
    await escape();await wait('[data-workshop="'+id+'"]')
   }else if(id==='polar'){
    await wait('.co-polar-stage [data-meter=luminance]')
    await escape();await wait('[data-lab=stage]')
   }else if(id==='shadow'){
    await wait('.co-gnomon');await escape();await wait('.co-solar')
   }else if(id==='sampler'){
    await wait('.co-bottles.co-wet-view')
    await wait('[data-coast=seal]')
    await escape();await hidden('.co-samples')
   }else{
    await view(id);await settle()
    if(id==='sub')await wait('[data-coast=motor]')
    if(id==='buoy')await wait('[data-wave]')
    if(id==='optic')await wait('[data-coast=viewer]')
   }
   await settle()
   assert.equal(await p.locator('.bay-screen canvas').count(),1)
  }
  await p.setViewportSize({width:320,height:568});await route('shadow');await wait('.co-gnomon')
  await act('exit');await hidden('#xq-bay')
 })
},{flat,context:{viewport:{width:1440,height:810},reducedMotion:motion?'no-preference':'reduce'}}).catch(e=>{console.error(e.message.slice(0,390));process.exitCode=1})
