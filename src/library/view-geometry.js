// Both views use CSS pixels. Divide an odd drawing buffer at a single boundary
// rather than rounding the width and the offset independently.
export function splitRects(width,height,paired){
  if(!paired)return [{x:0,y:0,width,height}]
  if(width<height*.97){
    const first=Math.floor(height/2)
    return [{x:0,y:0,width,height:first},{x:0,y:first,width,height:height-first}]
  }
  const first=Math.floor(width/2)
  return [{x:0,y:0,width:first,height},{x:first,y:0,width:width-first,height}]
}
export function viewBetween(from,to,fraction){
  const t=Math.max(0,Math.min(1,fraction)),k=t*t*(3-2*t)
  const delta=to[0]-from[0],turn=Math.atan2(Math.sin(delta),Math.cos(delta))
  return [from[0]+turn*k,from[1]+(to[1]-from[1])*k,from[2]*Math.pow(to[2]/from[2],k)]
}

// The first finger may be on a draggable part. As soon as a second finger
// lands, neither finger can edit the parameter or trigger a tap until all lift.
export function pointerSession(){
  const points=new Map()
  let start,moved=false,pinch=false,distance=0
  function gap(){
    if(points.size!==2)return 0
    const [a,b]=points.values()
    return Math.hypot(a.x-b.x,a.y-b.y)
  }
  function down(id,x,y){
    points.set(id,{x,y})
    if(points.size===1){start={x,y};pinch=false;moved=false;return true}
    moved=true;pinch=true;distance=gap();return false
  }
  function move(id,x,y,threshold=3){
    const last=points.get(id)
    if(!last)return {type:points.size?'ignore':'hover'}
    points.set(id,{x,y})
    if(pinch){
      const next=gap(),previous=distance;distance=next
      return previous>=10&&next>=10?{type:'pinch',ratio:next/previous}:{type:'ignore'}
    }
    if(!moved&&Math.hypot(x-start.x,y-start.y)<threshold)return {type:'ignore'}
    const from=moved?last:start;moved=true
    return {type:'drag',dx:x-from.x,dy:y-from.y}
  }
  function up(id){
    if(!points.delete(id))return null
    distance=gap()
    return {tap:!moved&&!pinch,last:!points.size}
  }
  return {down,move,up,clear(){points.clear();start=null;pinch=false;moved=false;distance=0},get count(){return points.size}}
}
