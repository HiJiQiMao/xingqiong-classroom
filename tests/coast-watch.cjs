// Live field station on a single, fully offline classroom file.
const {offlineSuite}=require('./offline-suite.cjs')
const assert=require('node:assert/strict')
const flat=process.argv.includes('--flat')
const reduced=process.argv.includes('--reduced')
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
offlineSuite(flat?'coast-watch-map':reduced?'coast-watch-reduced':'coast-watch',async({run,p,ctx,loc,wait,hidden,click,escape,shot,numbers,settle})=>{
 p.setDefaultTimeout(20000)
 const ops=k=>click('[data-ops="'+k+'"]:visible'),act=k=>click('[data-coast="'+k+'"]:visible')
 const setSize=async(width,height)=>{await p.setViewportSize({width,height});await settle()}
 const loaded=async()=>p.waitForFunction(()=>document.querySelector('.bay-shortcut img')?.naturalWidth>0)
 const status=k=>wait('.co-shore[data-state="'+k+'"]')
 const closed=()=>hidden('#xq-bay')
 const homeReady=async()=>{
  await hidden('.v11-hero.sq-coast-view')
  if(flat){
   await wait('.v11-view.gl-unavailable')
   await hidden('.v11-pad')
   assert.ok(await shown('.bay-shortcut'))
  }else await wait('.v11-pad')
 }
 const live=()=>wait('.co-shore[data-render="3d"]')
 const shown=async s=>loc(s).evaluate(el=>{
  const r=el.getBoundingClientRect()
  return r.width>1&&r.height>1&&r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
 })
 const capture=s=>loc(s).screenshot({animations:'disabled'})
 const actualTouch=async(sel,start,stop)=>{
  const r=await loc(sel).boundingBox(),session=await ctx.newCDPSession(p)
  try{
   const slide=(type,u)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:u===null?[]:[{x:r.x+10+u*(r.width-20),y:r.y+r.height/2,id:3,radiusX:3,radiusY:3}]})
   await slide('touchStart',start)
   for(let i=1;i<=7;i++)await slide('touchMove',start+(stop-start)*i/7)
   await slide('touchEnd',null)
  }finally{await session.detach()}
 }
 const track='[data-ops=autoCut]'
 await run('home-and-cancel',async()=>{
  await loaded()
  assert.equal(await loc('#xq-bay').isVisible(),false)
  for(const [width,height] of [[390,844],[320,568],[552,320],[568,320],[667,375],[844,390],[768,1024],[960,540],[1024,768],[1280,720],[1920,1080],[1366,768]]){
   await setSize(width,height)
   assert.ok(await shown('.bay-shortcut'),'入口被挡 '+width)
   const delta=await p.evaluate(()=>{
    const r=s=>document.querySelector(s).getBoundingClientRect()
    return [r('.v11-slider').top-r('.bay-shortcut').bottom,r('.v11-kicker').top-r('.v11-hero').top,innerWidth-document.body.scrollWidth]
   })
   assert.ok(delta.every(n=>n>=-1),'首页布局 '+width+' '+delta)
  }
  const src=await loc('.bay-shortcut img').getAttribute('data-preview')
  assert.equal(src,reduced?'coast-arrival.webp':'coast-window.webp')
  if(!reduced){
   const a=await capture('.bay-shortcut img')
   await sleep(600)
   const b=await capture('.bay-shortcut img')
   assert.ok(!a.equals(b),'首页缩略画面静止')
  }
  await loc('.v11-actions .v11-save-full').focus()
  await p.keyboard.press('Tab')
  await wait('.v11-hero.sq-coast-view')
  await hidden('.v11-pad')
  await escape()
  await homeReady()
  assert.equal(await loc('.v11-view').evaluate(el=>el.inert),false)
  await loc('.bay-shortcut').hover()
  await wait('.v11-hero.sq-coast-view')
  await sleep(335)
  await shot('home-bay')
  const [from,to]=await Promise.all(['.bay-shortcut','.bay-theater'].map(s=>loc(s).boundingBox()))
  const x=from.x+from.width/2,y=from.y+from.height/2
  for(let j=1;j<=26;j++){
   const px=x+(to.x+to.width/2-x)*j/26,py=y+(to.y+to.height/2-y)*j/26
   await p.mouse.move(px,py)
   await sleep(66)
   assert.ok(await loc('.v11-hero.sq-coast-view').count(),'慢移时大图提前收起 '+j)
  }
  // No reload or focus reset. Dropping focus on the card must not
  // dismiss the preview between pointerdown and the corresponding click.
  await p.mouse.down();await p.mouse.up()
  await status(flat&&!reduced?'map':'arrival')
  await act('exit')
  await closed()
  await sleep(620)
  await homeReady()
  assert.equal(await p.locator('#xq-bay canvas').count(),0)
 })
 if(reduced||flat){
  await run('manual-and-map',async()=>{
   await loaded()
   await loc('.bay-shortcut').tap()
   if(reduced){await status('arrival');await sleep(650);await act('explore')}
   if(flat){
    await status('map');await hidden('.co-met')
    assert.equal(await p.locator('.co-pins button:visible').count(),6)
    assert.equal(await p.locator('.bay-screen canvas').count(),0)
    await act('centers');await click('.co-doors [data-point=chem]')
    await wait('.co-zone [data-experiment]')
   }else{
    await live()
    await wait('[data-coast=pause][title="恢复环境"]')
    await ops('film');await ops('chem')
    await ops('high')
    assert.equal(await loc('[data-rate]').textContent(),'68 转/分')
   }
   await act('exit');await closed()
  })
  return
 }
 await run('single-click-and-weather',async()=>{
  await loaded()
  await setSize(1366,768)
  const start=Date.now()
  await loc('.bay-shortcut').tap()
  await live();numbers.enterMs=Date.now()-start
  await wait('.co-flying')
  await shot('approach')
  assert.equal(await p.locator('.bay-screen canvas').count(),1)
  await p.waitForFunction(()=>document.querySelector('.co-place')?.textContent.includes('动力工程'),null,{timeout:17000})
  await sleep(1155)
  await shot('flywheel')
  await actualTouch('.co-met-speed input',.65,.06)
  await hidden('.co-takeover')
  await wait('.co-response')
  await hidden('.co-pins')
  await act('pause')
  await ops('weather');await ops('calm')
  await ops('snapshot')
  await ops('east');await ops('gust');await ops('snapshot')
  assert.equal(await loc('[data-power]').textContent(),'100%')
  assert.equal(await p.locator('[data-comparison] div').count(),2)
  const [A,B]=await p.locator('[data-comparison] div').allTextContents()
  assert.ok(A.includes('2.6 m/s')&&B.includes('13.4 m/s'))
  await ops('snow')
  await shot('compare')
  await ops('erase');await hidden('[data-comparison]')
  await escape();await hidden('.co-wx')
  await act('pause')
  await act('reset')
  await wait('.co-pins')
  await act('exit');await closed()
 })
 await run('tracking-and-touch',async()=>{
  await setSize(1366,768)
  await loaded()
  await loc('.bay-shortcut').tap()
  await live()
  await ops('film')
  await wait('.co-track')
  await wait(track+'[aria-pressed=true]')
  for(const id of ['launch','scout','wind','rover','power','relay','wide','chem']){
   await ops(id)
   await wait('[data-ops='+id+'][aria-pressed=true]')
   await wait(track+'[aria-pressed=false]')
   await sleep(505)
   await shot('follow-'+id)
  }
  await wait('#co-rpm')
  await setSize(390,844);await settle()
  await actualTouch('#co-rpm',.82,.02)
  await p.waitForFunction(()=>parseInt(document.querySelector('[data-rate]').textContent)<13)
  await actualTouch('#co-rpm',.02,1)
  await p.waitForFunction(()=>parseInt(document.querySelector('[data-rate]').textContent)>=62)
  assert.ok(parseFloat(await loc('#co-rpm').evaluate(n=>n.style.getPropertyValue('--pct')))>=96)
  for(const [w,h]of [[844,390],[390,844],[320,568],[960,540],[1024,768],[1366,768]]){
   await setSize(w,h);await sleep(130)
   assert.ok(await shown('[data-ops=chem]'),'跟拍机位不可见 '+w)
   assert.ok(await shown('#co-rpm'),'无法调速 '+w)
   await shot('mixer-'+w)
  }
  await act('light');await sleep(740);await shot('night-mixer')
  await act('pause')
  await sleep(970)
  const before=await capture('.bay-screen')
  await sleep(510)
  const after=await capture('.bay-screen')
  assert.ok(before.equals(after),'暂停后画面仍在变化')
  await act('pause');await sleep(450)
  assert.ok(!before.equals(await capture('.bay-screen')),'恢复后设备没有运转')
  await ops('weather')
  await escape();await hidden('.co-wx');await wait('#co-rpm')
  await escape();await hidden('.co-track')
  await wait('.co-foot')
  await act('exit');await closed()
 })
},{flat,context:{reducedMotion:reduced?'reduce':'no-preference',viewport:{width:1366,height:768}}}).catch(e=>{console.error(e.message.slice(0,483));process.exitCode=1})
