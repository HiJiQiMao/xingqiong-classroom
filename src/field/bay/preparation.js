// Break up the largest CPU bursts. Retain the model hierarchy and assembly order.
// Cancellation must work even before the first WebGL frame is attached.
export function classroomSlice(active){
  let began=performance.now();
  return async function checkpoint(force=false){
    if(!active())throw new DOMException('Station closed','AbortError');
    if(!force && !document.hidden && performance.now()-began<8)return;
    if(globalThis.scheduler?.yield) await globalThis.scheduler.yield();
    else await new Promise(resolve=>setTimeout(resolve,0));
    if(document.hidden && active())await new Promise(resolve=>requestAnimationFrame(resolve));
    if(!active())throw new DOMException('Station closed','AbortError');
    began=performance.now();
  };
}

// Group warm-up calls without changing any part of the live scene graph. The
// renderer otherwise traverses the entire scene to gather lights for every mesh.
export function classroomCompile(renderer,camera,scene,water,entries,mirror,first,last){
  const batch={traverseVisible(){},traverse(visit){for(let i=first;i<last;i++)entries[i].traverse(visit)}};
  if(mirror)water.prime(camera,batch);else renderer.compile(batch,camera,scene);
}
