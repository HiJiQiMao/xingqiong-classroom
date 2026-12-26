import {makeModel} from '../model3.js'
import {makeStationDiagram} from './station-diagram.js'

// The view can be lost midway through a comparison or a prediction. Keep the
// last two *numerical* states here, never a screenshot or a second GL canvas.
export function stationDisplay(host,slide,saveView,studio,onFallback){
  let renderer,density,scene=null,closed=false
  const controller=new AbortController()
  function flat(event){
    if(closed||renderer?.flat)return
    event?.preventDefault()
    controller.abort();renderer?.dispose()
    renderer=makeStationDiagram(host)
    if(density)renderer.setDensity(density)
    if(scene){renderer[scene.name](...scene.args);onFallback?.()}
  }
  try{
    renderer=makeModel(host,slide,saveView,studio)
    renderer.canvas.addEventListener('webglcontextlost',flat,{once:true,signal:controller.signal})
  }catch{flat()}
  function show(name,args){
    scene={name,args}
    renderer[name](...args)
  }
  return {
    get canvas(){return renderer.canvas},get flat(){return renderer.flat===true},
    build(...args){show('build',args)},
    both(...args){show('both',args)},
    setDensity(value){density=value;renderer.setDensity(value)},
    compare(enabled){if(!enabled)scene=null;renderer.compare(enabled)},
    render(p,guide){
      if(scene?.name==='build'){
        if(p!=null)scene.args[3]=p
        if(guide!=null)scene.args[4]=guide
      }
      renderer.render(p,guide)
    },
    pairProgress(a,b){if(scene?.name==='both'){scene.args[3]=a;scene.args[4]=b}renderer.pairProgress(a,b)},
    dispose(){if(closed)return;closed=true;controller.abort();scene=null;renderer.dispose()},
  }
}
