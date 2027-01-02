// Track native WebGL handles across repeats of the same lessons, then
// require the classroom to relinquish the station context on close.
const {offlineSuite}=require('./offline-suite.cjs')
const assert=require('node:assert/strict')
offlineSuite('station-life',async({p,run,wait,click,hidden,escape,settle,numbers})=>{
 p.setDefaultTimeout(22000)
 await p.addInitScript(()=>{
  const ctx=new WeakMap(),records=[]
  window.readStationGPU=()=>records.map(({gl,counts})=>({...counts,lost:gl.isContextLost()}))
  const proto=WebGL2RenderingContext.prototype
  for(const key of ['Buffer','Texture','Program','Renderbuffer','VertexArray','Framebuffer']){
   for(const action of ['create','delete']){
    const name=action+key,fn=proto[name]
    proto[name]=function(...args){
     const val=fn.apply(this,args)
     if(this.canvas.dataset.engine!=='field-bay')return val
     if(!ctx.has(this)){const r={gl:this,counts:{},seen:new WeakSet()};ctx.set(this,r);records.push(r)}
     const {seen,counts}=ctx.get(this)
     if(action==='create'&&val){seen.add(val);counts[key]=(counts[key]||0)+1}
     if(action==='delete'&&args[0]&&seen.delete(args[0]))counts[key]--
     return val
    }
   }
  }
 })
 const act=name=>click('[data-coast="'+name+'"]:visible')
 const pt=name=>click('[data-point="'+name+'"]:visible')
 const open=async()=>{
  await click('.bay-entrance');await act('explore')
  await wait('.co-shore[data-render="3d"]')
 }
 const close=async()=>{
  await act('exit');await hidden('#xq-bay');await settle()
  await p.waitForFunction(()=>window.readStationGPU().every(gl=>gl.lost))
 }
 const read=()=>p.evaluate(()=>window.readStationGPU())
 await run('reuse-and-release',async()=>{
  await open()
  const rounds=[]
  for(let i=0;i<4;i++){
   await pt('vessel');await pt('sampler')
   await act('dive');await wait('.co-wet-view');await act('bottles')
   await click('[data-bottle="'+i+'"]');await settle();await act('seal')
   await act('gauges');await act('dive');await pt('bay')
   await pt('vessel');await pt('buoy');await wait('.co-shore[data-view="buoy"]')
   await settle();await pt('bay')
   await pt('hall');await act('solar');await click('[data-sol=bench]');await wait('.co-gnomon')
   await escape();await escape();await pt('bay')
   await act('centers');await click('.co-doors [data-point=sky]');await pt('optic');await act('viewer');await act('lock')
   await wait('[data-lunar]');await escape();await pt('bay')
   for(const id of ['life','earth','power','chem']){
    await act('centers');await click('.co-doors [data-point="'+id+'"]')
    await click('[data-workshop="'+id+'"]');await wait('.co-telemetry');await settle()
    await click('[data-lab=return]');await hidden('.co-telemetry')
   }
   await pt('bay');await settle()
   const gl=await read()
   assert.equal(gl.length,1);assert.equal(gl[0].lost,false)
   assert.equal(await p.locator('.bay-screen canvas').count(),1)
   rounds.push(gl[0]);console.log('round',i+1,JSON.stringify(gl[0]))
  }
  numbers.rounds=rounds
  await close()
  await open();await pt('vessel');await pt('sampler');await act('dive');await wait('.co-wet-view')
  await close()
  const contexts=await read()
  assert.equal(contexts.length,2)
  assert.ok(contexts.every(x=>x.lost));numbers.released=contexts.length
  for(const k of ['Buffer','Texture','Program','Renderbuffer','VertexArray','Framebuffer']){
   assert.ok(rounds[3][k]<=rounds[1][k]+1,'重复进入场景后资源持续增长 '+k)
  }
 })
}).catch(e=>{console.error(e.message.slice(0,250));process.exitCode=1})
