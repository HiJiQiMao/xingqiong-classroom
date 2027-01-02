// Start at the normal desktop. Exercise the local file, including hands-on
// controls inside the actual frame, with network disabled in offlineSuite.
const assert=require('node:assert/strict')
const {offlineSuite}=require('./offline-suite.cjs')
const motion=process.argv.includes('--motion')
offlineSuite(motion?'gallery-walk':'gallery',async({p,run,click,wait,hidden,escape,settle,shot,numbers})=>{
 p.setDefaultTimeout(19500)
 const action=k=>click('[data-coast="'+k+'"]:visible')
 const view=k=>click('.co-views [data-point="'+k+'"]')
 const ready=k=>wait('.co-shore[data-view="'+k+'"][data-render="3d"]')
 const open=async()=>{
  await hidden('#xq-bay')
  await click('.bay-entrance');await action('explore')
  await ready('bay');await settle()
 }
 const edit=async(selector,n)=>{
  await p.locator(selector).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},n)
  await settle()
 }
 const text=key=>p.locator('[data-solar-'+key+']').first().innerText()
 const shotAt=async(name)=>{await settle();await shot(name)}
 const ui=async(selector)=>{
  const state=await p.locator(selector).first().evaluate(e=>{
   const r=e.getBoundingClientRect()
   return r.width>0&&r.height>0&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  })
  assert.ok(state,'未能直接触达 '+selector)
 }
 if(motion){
  await run('栈桥 · 行进与停步，抵达大厅后释放行进状态',async()=>{
   await open();await view('pier');await ready('pier')
   await p.waitForTimeout(1250)
   await action('walk')
   await p.waitForFunction(()=>+document.querySelector('.co-path input').value>32)
   await action('walk');await settle()
   const at=await p.locator('.co-path input').inputValue()
   await p.waitForTimeout(225)
   assert.equal(await p.locator('.co-path input').inputValue(),at)
   await edit('.co-path input',933);await action('walk')
   await ready('hall');await hidden('.co-path')
   await p.waitForTimeout(1400)
   await shotAt('walk-arrival')
   await action('solar');await wait('.co-solar');await escape();await hidden('.co-solar')
   await action('exit');await hidden('#xq-bay')
  })
  return
 }
 await run('栈桥 · 同一条路线，寻路、回头、靠近门禁与复位',async()=>{
  await open();await view('pier');await ready('pier')
  await ui('.co-path input')
  await shotAt('arrival')
  await p.locator('.co-touch').focus()
  await p.keyboard.press('ArrowUp')
  assert.ok(+await p.locator('.co-path input').inputValue()>0)
  await edit('.co-path input',168)
  await p.mouse.move(745,351);await p.mouse.down()
  await p.mouse.move(1153,265,{steps:10});await p.mouse.up()
  await shotAt('safety-point')
  await action('reset')
  assert.equal(+await p.locator('.co-path input').inputValue(),0)
  await action('walk')
  assert.ok(+await p.locator('.co-path input').inputValue()>800)
  await shotAt('doors')
  await edit('.co-path input',899);await shotAt('threshold')
  await action('walk');await ready('hall')
  await shotAt('globe')
  const dock=await p.locator('.co-exhibits').boundingBox()
  assert.ok(dock.height<=76&&dock.y>p.viewportSize().height*.68,'展台导航应位于地球下方')
  await action('exit');await hidden('#xq-bay')
 })
 await run('展台 · 同一次触摸只能进入一个研究中心，窄屏也能查看四个展台',async()=>{
  await p.setViewportSize({width:1280,height:720})
  await open()
  for(const [width,height,targets] of [
   [1280,720,[[120,480,'power'],[339,475,'earth'],[945,475,'life'],[1160,484,'chem']]],
   [390,844,[[26,500,'earth'],[362,500,'life']]]
  ]){
   await p.setViewportSize({width,height});await settle()
   for(const [x,y,label] of targets){
    await view('hall');await settle()
    await p.touchscreen.tap(x,y);await settle();await p.waitForTimeout(80)
    const result=await p.locator('.co-shore').evaluate(e=>[e.dataset.state,e.dataset.view,e.dataset.desk||''])
    assert.deepEqual(result,['explore',label,''],label+' @ '+width+' / '+result)
   }
  }
  await view('hall');await settle()
  for(const id of ['life','chem','power','earth','hall']){
   await action('east');await settle()
   assert.equal(await p.locator('.co-shore').getAttribute('data-exhibit'),id)
   await shotAt('cabinet-'+id)
  }
  await action('west');await action('west');await action('solar')
  await ready('power');await ui('[data-workshop="power"]')
  await action('exit');await hidden('#xq-bay')
 })
 await run('连续使用更多后退出只回到当前中心',async()=>{
  await p.setViewportSize({width:844,height:390})
  await open()
  for(const id of ['power','chem','earth','life','power']){
   await action('centers')
   await click('.co-doors [data-point="'+id+'"]')
   await click('[data-workshop="'+id+'"]');await wait('[data-lab=restore]');await settle()
   if(await p.locator('.co-more').isVisible()){
    await p.locator('.co-more').tap();await settle()
    assert.ok(await p.locator('.co-zone').evaluate(el=>el.scrollTop>0))
   }
   await escape();await settle()
   await ready(id)
   assert.equal(await p.locator('.co-shore').getAttribute('data-desk'),null)
  }
  await action('exit');await hidden('#xq-bay')
 })
 await run('展厅 · 球面拾取、纬线读数、分至日与分层退出',async()=>{
  await p.setViewportSize({width:1280,height:720})
  await open();await view('hall');await ready('hall');await settle()
  await p.touchscreen.tap(640,354);await wait('.co-solar')
  assert.equal(await text('lat'),'北纬 40°')
  const long=await text('day'),short=await text('night')
  assert.match(long,/14 时/);assert.match(short,/9 时/)
  await shotAt('solstice')
  await click('[data-sol=reverse]');assert.equal(await text('lat'),'南纬 40°')
  assert.equal(await text('day'),short);assert.equal(await text('night'),long)
  await click('[data-season="0"]');assert.equal(await text('day'),'12 时 00 分')
  await edit('[data-latitude]',72)
  await click('[data-season="1"]');assert.equal(await text('day'),'24 时 00 分')
  await click('[data-season="2"]');assert.equal(await text('day'),'0 时 00 分')
  await shotAt('polar-night')
  await click('[data-sol=grid]');assert.equal(await p.locator('[data-sol=grid]').getAttribute('aria-pressed'),'false')
  await p.touchscreen.tap(489,382);await settle()
  assert.notEqual(await text('lat'),'北纬 72°')
  await click('[data-sol=grid]')
  for(const [width,height] of [[1920,1080],[1280,720],[844,390],[667,375],[390,844],[360,780],[768,1024]]){
   await p.setViewportSize({width,height});await settle();await settle()
   await ui('[data-latitude]');await ui('[data-season="0"]');await ui('[data-sol=reverse]')
   await edit('[data-latitude]',40)
   await shotAt('sun-'+width)
   await click('[data-sol=reverse]');assert.equal(await text('lat'),'南纬 40°')
   const metrics=await p.locator('.co-zone').evaluate(el=>[el.clientHeight,el.scrollHeight])
   numbers['measures-'+width]=metrics
  }
  await escape();await hidden('.co-solar');await ready('hall')
  await escape();await ready('bay')
  await action('exit');await hidden('#xq-bay')
 })
},{context:{reducedMotion:motion?'no-preference':'reduce'}}).catch(e=>{console.error(e);process.exitCode=1})
