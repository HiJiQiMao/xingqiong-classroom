import * as T from 'three'

// A driver may defer binding geometry until its first draw. Prepare the
// immutable position/normal/uv/index arrays in small off-screen batches.
// Meshes are temporary. They share the actual instrument BufferGeometry,
// never an InstancedMesh's live transforms, lights or simulation callbacks.
export function* warmBuffers(renderer,root,stop,cap=13){
 const work=new Set()
 root.traverse(m=>{
  if(m.isMesh&&m.geometry?.attributes?.position&&!m.isSkinnedMesh&&!m.geometry.isInstancedBufferGeometry)
   work.add(m.geometry)
 })
 if(!work.size||stop())return
 const target=new T.WebGLRenderTarget(2,2,{depthBuffer:false,stencilBuffer:false})
 const material=new T.MeshBasicMaterial({colorWrite:false,depthTest:false,depthWrite:false})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,20)
 const list=[...work]
 const scratch=[]
 try{
  for(let i=0;i<Math.min(cap,list.length);i++){
   const mesh=new T.Mesh(list[i],material)
   mesh.frustumCulled=false
   mesh.matrixAutoUpdate=false
   scene.add(mesh);scratch.push(mesh)
  }
  for(let i=0;i<list.length&&!stop();i+=cap){
   const old=renderer.getRenderTarget(),enabled=renderer.shadowMap.enabled
   const state=renderer.shadowMap.needsUpdate
   try{
    for(let j=0;j<scratch.length;j++){
     const item=scratch[j]
     item.visible=i+j<list.length
     if(item.visible)item.geometry=list[i+j]
    }
    renderer.shadowMap.enabled=false
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
   }finally{
    renderer.setRenderTarget(old)
    renderer.shadowMap.enabled=enabled
    renderer.shadowMap.needsUpdate=state
   }
   yield
  }
 }finally{
  scene.clear();material.dispose();target.dispose()
 }
}


// Warm a few real vertex layouts on the canvas immediately before the visible
// frame. Using the same output colour space activates the exact program/VAO
// pairs the teacher needs. A two-pixel scissor is inside the area that the
// very next draw clears. The caller must never yield between these two draws.
export function presentationPass(renderer,scene,base){
 const items=[],lights=[]
 let used=0
 scene.traverseVisible(o=>{
  used|=o.layers.mask
  if(o.isLight)lights.push(o)
  else if(o.isMesh||o.isPoints||o.isLine)items.push([o,o.frustumCulled])
 })
 const unused=~used
 if(!unused)return null
 const slot=31-Math.clz32(unused)
 const camera=base.clone()
 camera.position.set(0,17,48);camera.lookAt(0,3,9);camera.layers.set(slot)
 const viewport=new T.Vector4(),scissor=new T.Vector4()
 const count=items.length,mask=1<<slot
 let cursor=0
 return ()=>{
  if(cursor>=count)return true
  if(renderer.getRenderTarget()!==null)return false
  const test=renderer.getScissorTest()
  const enabled=renderer.shadowMap.enabled,dirty=renderer.shadowMap.needsUpdate
  renderer.getViewport(viewport);renderer.getScissor(scissor)
  const end=Math.min(cursor+14,count)
  try{
   for(const light of lights)light.layers.enable(slot)
   for(let i=cursor;i<end;i++){
    items[i][0].layers.enable(slot);items[i][0].frustumCulled=false
   }
   renderer.shadowMap.enabled=true
   renderer.shadowMap.needsUpdate=false
   renderer.setViewport(0,0,2,2)
   renderer.setScissor(0,0,2,2)
   renderer.setScissorTest(true)
   renderer.render(scene,camera)
  }finally{
   for(const lamp of lights)lamp.layers.mask&=~mask
   for(let i=cursor;i<end;i++){
    items[i][0].layers.mask&=~mask;items[i][0].frustumCulled=items[i][1]
   }
   renderer.shadowMap.enabled=enabled
   renderer.shadowMap.needsUpdate=dirty
   renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(test)
  }
  cursor=end
  return cursor>=count
 }
}
