import {T,kit} from './rigs/kit.js'
import {placeLights} from './daylight.js'

// Each specimen has its own object tree. The lighting texture belongs to the
// canvas lease. Named shells let a teacher see inside without changing the
// material of a screw, lens or another object using the same cached paint.
export function specimen({renderer,environment},spec,course,art,invalidate){
  const scene=new T.Scene(),base=new T.Group(),lab=kit(base)
  lab.art=art;lab.invalidate=invalidate
  scene.add(base);scene.environment=environment
  let instance,releaseLighting,disposed=false
  let reveal=false
  const ghosts=new Map()
  function translucent(source,opacity){
    let copy=ghosts.get(source)
    if(!copy){
      copy=source.clone();copy.transparent=true;copy.depthWrite=false
      // A single front face is enough for a ghost shell. Keep double-sided
      // membrane surfaces where the original is an open, curved sheet.
      copy.forceSinglePass=true;ghosts.set(source,copy)
    }
    copy.opacity=Math.min(.22,source.opacity*opacity)
    if(copy.color&&source.color)copy.color.copy(source.color)
    return copy
  }
  function render(camera){
    if(!reveal){renderer.render(scene,camera);return}
    const saved=[]
    try{
      for(const [object,opacity] of lab.shells){
        const material=object.material
        if(!material||Array.isArray(material))continue
        saved.push([object,material,object.castShadow])
        object.material=translucent(material,opacity);object.castShadow=false
      }
      renderer.render(scene,camera)
    }finally{for(const [object,material,cast] of saved){object.material=material;object.castShadow=cast}}
  }
  function dispose(){
    if(disposed)return
    disposed=true;lab.invalidate=()=>{}
    try{instance?.dispose?.()}
    finally{
      for(const material of ghosts.values())material.dispose()
      ghosts.clear();releaseLighting?.();lab.dispose();scene.environment=null;scene.clear()
    }
  }
  try{
    instance=spec(lab,course)
    releaseLighting=placeLights(renderer,scene,base,course)
    return {lab,instance,render,dispose,setReveal(on){reveal=!!on;lab.cutaway=reveal},get reveal(){return reveal}}
  }catch(error){dispose();throw error}
}
