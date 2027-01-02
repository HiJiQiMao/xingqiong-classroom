// Exercise the packed page, including real raycasts. Keep the viewport fixed
// for the physical control tests, then test the fallback controls after resize.
const {offlineSuite}=require('./offline-suite.cjs')
const assert=require('node:assert/strict')
const motion=process.argv.includes('--motion'),legacy=process.argv.includes('--legacy')
offlineSuite('coast-desks'+(motion?'-motion':'')+(legacy?'-legacy':''),async({p,run,click,wait,hidden,escape,settle,shot,numbers})=>{
 p.setDefaultTimeout(16000)
 if(legacy)await p.addInitScript(()=>Object.defineProperty(window,'DecompressionStream',{value:undefined,configurable:true}))
 const action=k=>click('[data-coast="'+k+'"]:visible')
 const lab=k=>click('[data-lab="'+k+'"]:visible')
 const pressed=(k,on=true)=>wait('[data-lab="'+k+'"][aria-pressed="'+on+'"]')
 const meter=k=>p.locator('[data-meter="'+k+'"]').innerText()
 const read=(k,v)=>p.waitForFunction(([k,v])=>document.querySelector('[data-meter="'+k+'"]')?.textContent===v,[k,String(v)])
 const set=(k,v)=>p.locator('[data-track="'+k+'"]').evaluate((n,v)=>{n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}))},v)
 const visit=async id=>{
  await action('centers')
  await click('.co-doors [data-point="'+id+'"]')
  await click('[data-workshop="'+id+'"]')
  await wait('.co-workshop[data-desk="'+id+'"] .co-telemetry');await settle()
  assert.equal(await p.locator('.bay-screen canvas').count(),1)
 }
 const leave=async id=>{await lab('return');await wait('[data-workshop="'+id+'"]');await hidden('.co-telemetry')}
 const open=async()=>{
  await p.setViewportSize({width:1440,height:810})
  await hidden('#xq-bay');await click('.bay-entrance')
  await click('.co-entry-actions [data-coast=explore]');await wait('.co-shore[data-render="3d"]')
 }
 await run('handwheel',async()=>{
  await open();await visit('power');await read('emf','0.00');await shot('generator')
  const initial=await meter('angle')
  await p.mouse.move(551,354);await p.mouse.down()
  await p.mouse.move(579,437,{steps:9});await p.mouse.move(546,514,{steps:9});await p.mouse.up()
  await settle();assert.notEqual(await meter('angle'),initial,'实体手轮应可拖动')
  await lab('load');await pressed('load');await set('rate',-50)
  await pressed('run');await p.waitForFunction(()=>Math.abs(+document.querySelector('[data-meter=emf]').textContent)>.3)
  await read('load',0);await lab('field');await lab('lens');await pressed('lens');await shot('coil')
  await lab('load');await p.waitForFunction(()=>+document.querySelector('[data-meter=load]').textContent>8)
  await lab('run');await read('emf','0.00');await read('load',0)
  await action('clean');await hidden('.co-head');await escape();await wait('.co-head')
  await lab('restore');await read('angle',initial);await pressed('lens',false)
  await leave('power')
 })
 await run('crystallization',async()=>{
  await open();await visit('chem');await set('cool',100)
  await read('solid','60.0');await read('solution','40.0')
  await lab('lens');await lab('seeds');await lab('polar');await pressed('seeds');await pressed('polar')
  await shot('crystals');await leave('chem')
  await click('[data-workshop=chem]');await read('solid','60.0');await pressed('polar')
  await lab('melt');await p.waitForFunction(()=>+document.querySelector('[data-meter=solid]').textContent<55)
  await set('cool',0);await read('solution','100.0');await read('solid','0.0')
  await lab('grow');await p.waitForFunction(()=>+document.querySelector('[data-meter=solid]').textContent>2)
  await lab('grow');await pressed('grow',false)
  await set('cool',67);await read('solid','40.2');await read('solution','59.8');await leave('chem')
 })
 await run('wind-and-probe',async()=>{
  await open();await visit('earth');await read('slope','迎风坡')
  const h=await meter('high');assert.ok(+h>0)
  await lab('east');await read('slope','背风坡');await read('high',h)
  await set('moisture',0);await read('precip','无雨')
  await set('moisture',93);await lab('contour');await pressed('contour')
  await set('probe',73);await settle()
  const a=await meter('high')
  await p.touchscreen.tap(513,426);await settle()
  assert.notEqual(await meter('high'),a,'点击山坡应移动实物探针')
  await pressed('weather',!motion);await lab('weather');await pressed('weather',motion)
  await shot('ridge');await leave('earth')
 })
 await run('microscope',async()=>{
  await open();await visit('life');await read('zoom',100)
  await p.touchscreen.tap(463,149);await pressed('micro')
  await lab('obj0');await read('zoom',40);await lab('center');await read('clear','清晰')
  await lab('obj2');await read('zoom',400);await set('focus',1);await read('clear','失焦')
  await lab('sharp');await read('clear','清晰');await lab('pore');await pressed('pore')
  await p.mouse.move(550,420);await p.mouse.down();await p.mouse.move(392,450,{steps:7});await p.mouse.up()
  await p.mouse.wheel(0,-160);await settle();await read('zoom',400)
  await lab('center');await shot('guard-cells')
  await escape();await pressed('micro',false)
  await escape();await wait('[data-workshop=life]');await escape();await wait('.co-shore[data-view=bay]')
 })
 await run('layouts-and-switching',async()=>{
  await open();let count=0
  for(const id of ['power','chem','earth','life']){
   await visit(id)
   for(const [width,height]of [[1920,1080],[1280,720],[844,390],[390,844],[360,780]]){
    await p.setViewportSize({width,height});await settle()
    const bounds=await p.locator('.co-zone').evaluate(el=>{
     const {x,y,bottom,right}=el.getBoundingClientRect()
     return {x,y,bottom,right,overflow:el.scrollWidth-el.clientWidth}
    })
    assert.ok(bounds.x>=-1&&bounds.y>=-1&&bounds.right<=width+1&&bounds.bottom<=height+1&&bounds.overflow<=2,
     id+' '+width+' '+JSON.stringify(bounds))
    assert.equal(await p.locator('.bay-screen canvas').count(),1)
    count++
   }
   await p.setViewportSize({width:1440,height:810});await settle()
  }
  numbers.layouts=count
  await lab('return');await action('centers');await click('.co-doors [data-point=power]')
  await click('[data-workshop=power]');await wait('[data-meter=emf]');await lab('run')
  await visit('chem');await lab('grow');await visit('earth');await visit('life');await lab('center');await escape()
  await leave('life');await escape();await wait('.co-shore[data-view=bay]')
 })
},{context:{viewport:{width:1440,height:810},reducedMotion:motion?'no-preference':'reduce'}}).catch(e=>{console.error(e.message.slice(0,700));process.exitCode=1})
