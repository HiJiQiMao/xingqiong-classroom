// Directly exercise the launch file as well as the regular home-page entry.
const {offlineSuite}=require('./offline-suite.cjs')
const assert=require('node:assert/strict')
const flat=process.argv.includes('--flat')
offlineSuite('bay'+(flat?'-flat':''),async({p,loc,wait,hidden,click,settle,run,exitLesson,escape,numbers,catalog})=>{
 const bay='#xq-bay',act=k=>click(bay+' [data-bay-act="'+k+'"]:visible')
 const go=async i=>{
  await act('directory');await wait('.bay-index')
  if(i)await click('.bd-filters [data-bay-subject="'+['','物理','物理','生物','化学','数学','数学','地理','物理','地理','地理','化学','物理','地理','化学'][i]+'"]')
  await click('[data-bay-site="'+i+'"]');await settle()
  assert.equal(await loc(bay).getAttribute('data-status'),'ready','站点未就绪 '+i)
  assert.equal(await loc(bay).getAttribute('data-site'),String(i))
 }
 const enter=async()=>{
  await settle()
  assert.equal(await loc('html').getAttribute('data-bay-intro'),null,'离线版应从首页打开')
  assert.equal(await p.locator('#xq-bay').count(),0,'进入首页时不应自动启动科考站')
  await click('.bay-entrance')
  await wait('#xq-bay[data-status=arrival]')
  await click('.co-entry-actions [data-coast=catalog]')
  await wait('.bay-index')
  assert.equal(await p.locator('.bay-screen canvas').count(),0)
  await click('[data-bay-site="0"]')
  await wait('#xq-bay[data-status='+(flat?'failed':'ready')+']')
  if(!flat)assert.equal(await loc(bay).getAttribute('data-site'),'0')
 }
 const quality=async key=>{
  await act('quality');await wait('#bay-quality')
  await click('#bay-quality [data-quality="'+key+'"]');await settle();await hidden('#bay-quality')
  assert.equal(await loc('#xq-bay').getAttribute('data-quality'),key)
 }
 const mode=async j=>{await click('[data-bay-mode="'+j+'"]');await settle()}
 const drag=async(x,y,u,v)=>{
  await p.mouse.move(x,y);await p.mouse.down()
  await p.mouse.move(u,v,{steps:7});await p.mouse.up();await settle()
 }
 const range=async n=>loc('#bay-value').evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}))},n)
 const get=()=>loc('.bay-data strong').innerText()
 if(flat){
  await run('fallback',async()=>{
   await enter();assert.equal(await p.locator('#bay-alternative option').count(),14)
   await act('diagram');await wait('#lesson12 [data-act=flat][aria-pressed=true]')
   await exitLesson();await hidden(bay)
   await enter();await loc('#bay-alternative').selectOption('10');await act('diagram')
   await wait('#lesson12 [data-act=flat][aria-pressed=true]')
   assert.equal(await loc('#l12-title').textContent(),catalog.find(c=>c.id==='geo-22').title)
   await loc('#lesson12 .l12-axis input').evaluate(e=>{e.value='600';e.dispatchEvent(new Event('input',{bubbles:true}))})
   await click('#lesson12 [data-act=expedition]');await hidden(bay)
   assert.equal(await loc('#lesson12 .l12-axis input').inputValue(),'600')
   await exitLesson();await hidden(bay)
  })
  return
 }
 await run('station-tour',async()=>{
  await enter()
  assert.equal(await p.locator('[data-bay-site]').count(),15)
  if(await p.locator('#xq-bay.bay-revealed').count()){await act('reveal');await settle()}
  await act('reveal');await settle()
  assert.ok(await p.locator('[data-bay-pin]:visible').count()>=3)
  numbers.views=numbers.presets=0
  for(let i=1;i<=14;i++){
   await go(i)
   const views=await p.locator('[data-bay-mode]').count()
   if(i>=8)assert.equal(views,i===12||i===14?4:3)
   for(let j=0;j<views;j++){
    await mode(j)
    assert.equal(await loc('[data-bay-mode="'+j+'"]').getAttribute('aria-pressed'),'true')
    numbers.views++
   }
   for(const button of await p.locator('[data-bay-stop]').all()){
    await button.click();await settle()
    assert.equal(await button.getAttribute('aria-pressed'),'true')
    assert.equal(await loc(bay).getAttribute('data-status'),'ready')
    assert.doesNotMatch(await loc('.bay-panel').innerText(),/NaN|undefined|Infinity/)
    numbers.presets++
   }
   assert.equal(await p.locator('.bay-screen canvas').count(),1)
  }
  assert.equal(numbers.views,40)
  assert.equal(numbers.presets,48)
  await act('clean');await hidden('.bay-panel');await escape();await wait('.bay-panel')
  await act('fold');await hidden('#bay-value');await act('fold');await wait('#bay-value')
  await act('panels');await hidden('.bay-panel');await escape()
  await quality('compat');assert.equal(await loc('[data-bay-act=quality] span').textContent(),'轻量')
  await quality('ultra');assert.equal(await loc('[data-bay-act=quality] span').textContent(),'旗舰')
  await quality('standard');assert.equal(await loc('[data-bay-act=quality] span').textContent(),'标准')
  await quality('auto');await act('exit');await hidden(bay)
 })
 await run('adaptive-quality',async()=>{
  await enter();let n=0
  for(const i of [0,1,6,8,9,10,11,12,13,14]){
   await go(i)
   if(i)await mode(1)
   const old=i?await get():null
   for(const [id,level] of [['compat','0'],['standard','1'],['ultra','2']]){
    await quality(id)
    assert.equal(await loc(bay).getAttribute('data-detail'),level)
    if(i)assert.equal(await get(),old)
    assert.equal(await p.locator('.bay-screen canvas').count(),1)
    if(id==='compat')assert.ok(await p.locator('.bay-screen canvas').evaluate(c=>c.width*c.height<=1500000))
    n++
   }
  }
  await quality('compat');await act('exit');await hidden(bay)
  await enter();assert.equal(await loc(bay).getAttribute('data-quality'),'compat')
  await act('quality');await escape();await hidden('#bay-quality');await wait(bay)
  await act('quality');await act('calibrate')
  assert.equal(await loc(bay).getAttribute('data-quality'),'auto')
  await act('exit');await hidden(bay);numbers.switches=n
 })
 await run('manual-controls',async()=>{
  await enter();await go(1);await mode(3)
  const screen=()=>loc('.bay-screen').screenshot({type:'jpeg',quality:85})
  const split=await screen()
  await drag(514,381,224,381)
  assert.ok(!split.equals(await screen()))
  await mode(1);await drag(484,364,484,280)
  assert.ok(Number(await loc('#bay-value').inputValue())>20)
  await range(30);await act('run')
  await p.waitForFunction(()=>document.querySelector('.bay-data small').textContent.includes('1.00'))
  assert.equal(await get(),'下沉')
  await go(2);await drag(410,334,410,451)
  assert.ok(Number(await loc('#bay-value').inputValue())>50)
  await range(75);assert.equal(await get(),'7.5 kPa')
  await act('study');await wait('.field-view[data-ready=true][data-field="physics-27"]')
  assert.match(await loc('#lesson12 .l12-readout').innerText(),/7\.5/);await exitLesson()
  await enter();await go(6);await range(30);assert.equal(await get(),'角无定义')
  await range(90);assert.equal(await get(),'120°');await range(270);assert.equal(await get(),'60°')
  await go(3);await mode(1);await range(80);assert.equal(await get(),'水净流出')
  await range(15);assert.equal(await get(),'水净流入')
  await escape();await wait('.bay-index');await click('[data-bay-site="0"]')
  await wait('#xq-bay[data-site="0"]');await escape();await hidden(bay)
 })
 await run('field-stations',async()=>{
  // Drag in the centre of the unobscured stage, then hand a non-default
  // value to each original lesson. Refraction opens in the 3D lesson.
  const cases=[
   [8,'physics-11',98,0,30,60,'40.6°'],
   [9,'geoPlus-6',0,98,40,100,'相接成柱'],
   [10,'geo-22',0,-98,2000,3210,'4.7 ℃'],
   [11,'chem-8',0,-98,40,22,'分压下降'],
   [12,'physics-42',98,0,180,428,'做功冲程'],
   [13,'geo-25',98,0,20,50,'降水'],
   [14,'chem-4',0,98,2,3,'2 ∶ 1']
  ]
  numbers.handovers=0
  for(const [i,id,dx,dy,base,value,expected] of cases){
   await enter();await go(i)
   if(i===13)await mode(1)
   await range(base);await settle()
   const max=Number(await loc('#bay-value').getAttribute('max'))
   const x=Math.round((await loc('.bay-panel').boundingBox()).x/2),y=360
   await drag(x,y,x+dx,y+dy)
   assert.ok(Number(await loc('#bay-value').inputValue())>base,id+' 拖动方向')
   await drag(x,y,x-dx,y-dy)
   assert.equal(Number(await loc('#bay-value').inputValue()),base,id+' 拖回初始值')
   await range(value);await settle()
   assert.equal(await get(),expected,id)
   await act('study');await hidden(bay)
   await wait([8,12,14].includes(i)?'#lesson12 .l12-view[data-view="3d"] .l12-model canvas':'.field-view[data-ready=true][data-field="'+id+'"]')
   assert.equal(await loc('#lesson12 #l12-title').textContent(),catalog.find(c=>c.id===id).title)
   const actual=Number(await loc('#lesson12 .l12-axis input').inputValue())
   assert.ok(Math.abs(actual-value/max*1000)<.001,id+' 传入课堂的参数 '+actual)
   await click('#lesson12 [data-act=expedition]')
   await wait('#xq-bay[data-status=ready]')
   assert.equal(await loc(bay).getAttribute('data-site'),String(i))
   assert.equal(Number(await loc('#bay-value').inputValue()),value)
   await range(base);await act('study');await hidden(bay)
   assert.ok(Math.abs(Number(await loc('#lesson12 .l12-axis input').inputValue())-base/max*1000)<.001,id+' 带回参数')
   await exitLesson();await hidden(bay)
   numbers.handovers++
  }
 })
 await run('touch-layout',async()=>{
  await enter()
  for(const [width,height] of [[1920,1080],[1280,720],[844,390],[390,844],[360,780]]){
   await p.setViewportSize({width,height})
   await act('quality')
   const card=await loc('#bay-quality').boundingBox()
   assert.ok(card.x>=0&&card.x+card.width<=width+1&&card.y+card.height<=height+1,'画质菜单溢出 '+width)
   const bounds=await loc('#bay-quality').evaluate(menu=>{
    const rate=menu.querySelector('.bay-rate').getBoundingClientRect()
    const button=menu.querySelector('[data-bay-act=calibrate]').getBoundingClientRect()
    const rect=menu.getBoundingClientRect()
    return menu.scrollWidth<=menu.clientWidth+1&&button.right<=rect.right-4&&rate.left>=rect.left+4&&
      (button.left>=rate.right||button.top>=rate.bottom)
   })
   assert.ok(bounds,'检测读数或按钮超出画质菜单 '+width)
   await escape();await hidden('#bay-quality')
   for(const i of [1,3,6,8,9,10,11,12,13,14]){
    await go(i)
    const bad=await p.evaluate(()=>[...document.querySelectorAll('#xq-bay .bay-header>div,#xq-bay .bay-buttons,#xq-bay .bay-tools,#xq-bay .bay-stops')].filter(e=>{
     const b=e.getBoundingClientRect()
     return b.right>innerWidth+2||b.left< -2||e.scrollWidth>e.clientWidth+2
    }).map(e=>e.className))
    assert.deepEqual(bad,[],width+' '+i+' '+bad)
   }
  }
  await act('directory')
  await click('.bd-filters [data-bay-subject="物理"]')
  await p.locator('[data-bay-site="2"]').tap();await settle()
  assert.equal(await loc(bay).getAttribute('data-site'),'2')
  await act('exit');await hidden(bay)
 })
},{flat}).catch(e=>{console.error(e.message.slice(0,400));process.exitCode=1})
