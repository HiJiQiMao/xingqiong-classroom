const {offlineSuite}=require('./offline-suite.cjs')
const assert=require('node:assert/strict')
const motion=process.argv.includes('--motion')
offlineSuite(motion?'coast-moon-live':'coast-moon',async({run,p,wait,hidden,click,settle,shot,numbers,escape})=>{
 p.setDefaultTimeout(20000)
 const act=id=>click('[data-coast='+id+']:visible')
 const focus=async()=>{
  await act('centers');await click('.co-doors [data-point=sky]')
  await click('[data-point=optic]:visible');await act('viewer');await wait('[data-lunar]')
  await act('lock');await settle()
  if(motion)await p.waitForTimeout(1350)
 }
 await run('moon-to-tide',async()=>{
  await click('.bay-entrance');await act('explore');await wait('.co-shore[data-render="3d"]')
  await focus()
  const track=p.locator('[data-lunar]'),info=p.locator('[data-lunar-info]')
  const set=async n=>{await track.evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}))},n);await settle()}
  const order=['新月','蛾眉月','上弦','盈凸','满月','亏凸','下弦','残月']
  const illum=[0,15,50,85,100,85,50,15]
  await set(0)
  for(let i=0;i<8;i++){
   assert.equal(await track.inputValue(),String(i*45))
   assert.ok((await p.locator('[data-coast=phase]').textContent()).includes(order[i]))
   assert.ok((await info.textContent()).includes('亮面 '+illum[i]+'%'))
   await settle();await shot('lunar-'+i);await act('phase')
  }
  assert.equal(await track.inputValue(),'0')
  numbers.phases=8
  await set(250)
  await track.focus();await p.keyboard.press('ArrowRight');assert.equal(await track.inputValue(),'251')
  await escape();await hidden('[data-lunar]');await act('viewer');assert.equal(await track.inputValue(),'251')
  await act('lock')
  for(const [width,height]of [[1280,720],[844,390],[390,844],[360,740]]){
   await p.setViewportSize({width,height});await settle()
   const panel=p.locator('.co-zone')
   assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+2),'月相面板 '+width)
   await shot('eye-'+width)
  }
  await p.setViewportSize({width:1366,height:768});await settle()
  await click('.co-eyepiece [data-experiment="7"]')
  await wait('#xq-bay[data-site="7"][data-status=ready]');await wait('#bay-value');await settle()
  assert.equal(await p.locator('#bay-value').inputValue(),'251')
  await shot('tide')
  await click('[data-bay-act=base]:visible')
  await wait('.co-shore[data-view=sky][data-render="3d"]')
  await click('[data-point=optic]:visible');await act('viewer');await set(360)
  await click('.co-eyepiece [data-experiment="7"]');await wait('#bay-value:visible')
  assert.equal(await p.locator('#bay-value').inputValue(),'360')
  numbers.transfers=2
 })
},{context:{viewport:{width:1440,height:810},reducedMotion:motion?'no-preference':'reduce'}}).catch(e=>{console.error(e.message.slice(0,510));process.exitCode=1})
