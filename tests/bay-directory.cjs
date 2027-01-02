// Exercise the user-facing picker, a returned lesson, and all fourteen tasks.
const assert=require('node:assert/strict')
const {offlineSuite}=require('./offline-suite.cjs')
const flat=process.argv.includes('--flat')
offlineSuite(flat?'bay-choice-flat':'bay-choice',async({p,run,wait,hidden,settle,escape,exitLesson,numbers,catalog})=>{
 const root='#xq-bay',picker='.bay-index'
 const act=k=>p.locator(root+' [data-bay-act="'+k+'"]:visible').first().click()
 const enter=async()=>{await p.click('.bay-entrance');await wait('#xq-bay[data-status=arrival]');await p.click('.co-entry-actions [data-coast=catalog]');await wait(picker)}
 const select=async name=>{await p.click('.bd-filters [data-bay-subject="'+name+'"]');await settle()}
 const choose=async i=>{
  await p.click('[data-bay-site="'+i+'"]')
  if(!flat){await wait('#xq-bay[data-site="'+i+'"][data-status=ready]');await settle()}
 }
 const visible=()=>p.locator('.bd-card:visible').evaluateAll(cards=>cards.map(c=>+c.dataset.baySite))
 const close=async()=>{await act('exit');await hidden(root)}
 if(flat){
  await run('named-fallback',async()=>{
   for(const [i,id] of [[12,'physics-42'],[13,'geo-25'],[14,'chem-4']]){
    await enter();await choose(i);await hidden(root)
    await wait('#lesson12 [data-act=flat][aria-pressed=true]')
    assert.equal(await p.locator('#l12-title').innerText(),catalog.find(c=>c.id===id).title)
    await exitLesson()
   }
  })
  return
 }
 await run('browse',async()=>{
  await enter()
  assert.deepEqual(await visible(),[12,13,14])
  assert.equal(await p.locator('.bay-screen canvas').count(),0)
  const search=p.locator('.bd-heading input')
  for(const [name,n] of [['物理',4],['地理',4],['化学',3],['数学',2],['生物',1]]){
   await select(name);assert.equal((await visible()).length,n)
   await p.waitForFunction(()=>[...document.querySelectorAll('.bd-card:not([hidden]) img')].every(e=>e.naturalWidth>0))
  }
  for(const [q,i] of [['活塞',12],['电极',14],['水循环',13],['小丑鱼',8]]){
   await search.fill(q);assert.deepEqual(await visible(),[i])
  }
  await search.fill('无匹配内容');await wait('.bd-empty')
  await escape();assert.deepEqual(await visible(),[12,13,14])
  for(const [width,height] of [[1920,1080],[1280,720],[844,390],[390,844],[360,780]]){
   await p.setViewportSize({width,height})
   for(const n of ['物理','精选']){
    await select(n)
    assert.ok(await p.locator('.bay-index').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&[...el.querySelectorAll('.bd-card:not([hidden])')].every(c=>{
     const r=c.getBoundingClientRect()
     return r.width>0&&r.left>=0&&r.right<=innerWidth+1&&c.scrollWidth<=c.clientWidth+1
    })),n+' '+width)
   }
  }
  await close()
 })
 await run('quick-look',async()=>{
  await p.setViewportSize({width:1440,height:900})
  await enter()
  for(const i of [12,13,14]){
   await choose(i)
   for(const key of [1,2]){
    const label=p.locator('.bay-focus [data-observe="'+key+'"] span')
    await label.click()
    await wait('[data-bay-mode="'+key+'"][aria-pressed=true]')
    await p.click('[data-bay-mode="0"]');await settle()
   }
   await act('directory');await wait(picker)
   await act('resume');await hidden(picker)
   assert.equal(await p.locator(root).getAttribute('data-site'),String(i))
   await act('directory')
  }
  await close()
 })
 await run('complete-tasks',async()=>{
  await enter()
  const correct=[null,20,75,90,100,2,90,90,45,100,2500,65,428,50,3]
  const groups=['','物理','物理','生物','化学','数学','数学','地理','物理','地理','地理','化学','物理','地理','化学']
  numbers.tasks=0
  for(let i=1;i<=14;i++){
   await select(groups[i]);await choose(i)
   await act('challenge');await wait('.bay-quest')
   assert.equal(await p.locator('.bay-solved').count(),0,'初始不应已完成 '+i)
   await p.locator('#bay-value').evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}))},correct[i])
   await wait('.bay-quest.bay-solved')
   await act('dismiss');await hidden('.bay-quest')
   await act('directory')
   assert.equal(await p.locator('.bd-filters [aria-pressed=true]').getAttribute('data-bay-subject'),groups[i])
   numbers.tasks++
  }
  await close()
 })
 await run('direct-manipulation',async()=>{
  const {Vector3,PerspectiveCamera}=await import('three')
  const {enginePin,enginePose}=await import('../src/field/bay/engine.js')
  const {cyclePoint,watercyclePose}=await import('../src/field/bay/watercycle.js')
  const size={width:1440,height:810}
  await p.setViewportSize(size)
  const path=async(points,pose)=>{
   const {width:w,height:h}=size
   const r=await p.locator('.bay-panel').boundingBox()
   const c=new PerspectiveCamera(pose.fov,w/h,.047,430)
   c.position.fromArray(pose.eye)
   c.setViewOffset(w,h,(w-r.x-30)*.5,0,w,h)
   c.lookAt(...pose.focus);c.updateMatrixWorld()
   for(let j=0;j<points.length;j++){
    const v=new Vector3(...points[j]).project(c)
    await p.mouse.move((1+v.x)*w*.5,(1-v.y)*h*.5)
    if(!j)await p.mouse.down()
   }
   await p.mouse.up();await settle()
  }
  await enter();await choose(12)
  await p.click('[data-bay-mode="2"]')
  await p.click('[data-bay-stop="0.125"]');await settle()
  await path(Array.from({length:33},(_,j)=>enginePin(.125+j/64)),enginePose({mode:2}))
  const angle=Number(await p.locator('#bay-value').inputValue())
  assert.ok(Math.abs(angle-450)<4,'曲柄应从 90° 转到 450°，当前 '+angle)
  await p.click('[data-bay-mode="3"]')
  const split=p.locator('#bay-spread')
  assert.equal(await split.inputValue(),'100')
  await split.focus();await p.keyboard.press('Home');await settle()
  assert.equal(await split.inputValue(),'0')
  assert.equal(Number(await p.locator('#bay-value').inputValue()),angle)
  await p.keyboard.press('End');await settle()
  assert.equal(await split.inputValue(),'100')
  await act('directory');await choose(13)
  await path(Array.from({length:30},(_,j)=>cyclePoint(.31+.19*j/29)),watercyclePose({mode:0}))
  const rain=Number(await p.locator('#bay-value').inputValue())
  assert.ok(Math.abs(rain-50)<1,'金色标记未到降水环节 '+rain)
  await act('directory');await choose(14)
  await p.click('[data-bay-mode="3"]')
  await p.click('[data-bay-stop="0"]')
  assert.equal(await p.locator('.bay-data strong').innerText(),'2 H₂O')
  await p.click('[data-bay-stop="1"]')
  assert.equal(await p.locator('.bay-data strong').innerText(),'2 H₂ + O₂')
  numbers.crank=angle;numbers.rain=rain
  await close()
 })
 await run('featured-tour',async()=>{
  await enter();await act('cruise')
  await wait('#xq-bay[data-status=ready][data-site="12"].bay-touring')
  await act('tour');await hidden('#xq-bay.bay-touring')
  await act('next');await wait('#xq-bay[data-site="13"]')
  await act('next');await wait('#xq-bay[data-site="14"]')
  await act('next');await wait('#xq-bay[data-site="12"]')
  await close()
 })
},{flat}).catch(e=>{console.error(e.message.slice(0,390));process.exitCode=1})
