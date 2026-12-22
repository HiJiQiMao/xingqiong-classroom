import {point} from './kit.js'
// Orthographic view. Project displacement into the plane facing the camera, so
// grabbing a handle away from its centre does not make the first frame jump.
export function dragPath(l,target,hint,at){
 const track=Array.from({length:1001},(_,j)=>point(...at(j/1000)))
 const d=point(),q=point()
 l.drag(target,hint,(delta,start,pos,origin,memo)=>{
  q.copy(track[Math.round(start*1000)]).add(delta)
  let best=memo.last??start,minimum=Infinity
  for(let j=0;j<=1000;j++){
   d.subVectors(track[j],q).projectOnPlane(memo.normal)
   const score=d.lengthSq()+.001*(j/1000-(memo.last??start))**2
   if(score<minimum){minimum=score;best=j/1000}
  }
  return memo.last=best
 },'screen')
}
