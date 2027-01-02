// Touch the enamel panels themselves, through the actual standalone renderer.
// Fixed screen points catch mismatches between physical bearings and ray casting.
const assert=require('node:assert/strict')
const {offlineSuite}=require('./offline-suite.cjs')
offlineSuite('wayfinding',async({p,run,wait,click,settle,shot,hidden,escape})=>{
 p.setDefaultTimeout(22000)
 const action=k=>click('[data-coast="'+k+'"]:visible')
 const hall=()=>click('.co-views [data-point="hall"]')
 const motion=async(x,y,dx,dy)=>{
  await p.mouse.move(x,y);await p.mouse.down()
  await p.mouse.move(x+dx,y+dy,{steps:8});await p.mouse.up();await settle()
 }
 const ready=id=>wait('.co-shore[data-view="'+id+'"][data-render="3d"]')
 await run('展厅环视 · 转动地球、抬头、复位、点选六块实体馆牌',async()=>{
  await hidden('#xq-bay')
  await click('.bay-entrance');await action('explore');await ready('bay')
  await hall();await ready('hall');await settle()
  await motion(640,355,-344,0)
  await shot('drag-earth');await ready('hall')
  await p.touchscreen.tap(640,355);await wait('.co-solar');await escape()
  await hidden('.co-solar')
  await motion(960,123,0,455);await shot('look-up')
  await action('reset');await settle();await shot('signs')
  for(const [id,dx,x,y] of [
   ['earth',0,285,338],['power',480,455,256],['ocean',480,659,336],
   ['chem',-480,825,256],['sky',0,928,349],['life',0,1093,317]
  ]){
   await hall();await ready('hall');await settle()
   if(dx)await motion(dx<0?1050:230,191,dx,0)
   if(['power','chem'].includes(id))await shot('turn-'+id)
   await p.touchscreen.tap(x,y);await settle();await p.waitForTimeout(75)
   const state=await p.locator('.co-shore').evaluate(el=>[el.dataset.state,el.dataset.view,el.dataset.desk||''])
   assert.deepEqual(state,['explore',id,''],'馆牌 '+id+' ('+x+','+y+') '+state)
  }
  await action('exit');await hidden('#xq-bay')
 })
}).catch(e=>{console.error(e);process.exitCode=1})
