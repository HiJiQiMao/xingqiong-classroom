import { snapTo } from '../library/parameters.js'

export function initialPeer(stops,value){
  const options=stops.map(s=>s.value).filter(n=>Number.isFinite(n)&&n>=0&&n<=1)
  const candidates=options.filter(n=>Math.abs(n-value)>.0005)
  if(!candidates.length)return value>=.5?0:1
  return candidates.reduce((picked,next)=>Math.abs(next-value)>Math.abs(picked-value)?next:picked)
}
// Physical trials advance by the same number of seconds in both views. The
// shorter trial holds its last frame. Non-temporal diagrams instead demonstrate
// a progression to two targets, explicitly labelled as a percentage.
export function pairExperiment(course,initial,peer,trialFor,clocked=false){
  let at=null,targets=[initial,peer],trials,duration,kind
  const clamp=v=>Math.max(0,Math.min(1,v))
  function setup(){
    trials=targets.map(v=>trialFor?.(v))
    kind=trials.every(Boolean)?'trial':clocked?'clock':'sweep'
    duration=kind==='trial'?Math.max(...trials.map(x=>x.duration)):kind==='clock'?8:3
    at=null
  }
  function set(i,n){
    if((i!==0&&i!==1)||!Number.isFinite(n))return
    targets[i]=snapTo(course,clamp(n));setup()
  }
  function seek(time){if(time===null)at=null;else if(Number.isFinite(time))at=Math.min(duration,Math.max(0,time))}
  function swap(){targets.reverse();setup()}
  function sample(){
    const f=at==null?1:clamp(at/duration)
    return targets.map((v,i)=>{
      const t=kind==='sweep'?snapTo(course,v*f):v
      const time=Math.min(at??0,trials[i]?.duration??duration)
      return {t,time,target:v,held:kind==='trial'&&time<at}
    })
  }
  setup()
  return {set,swap,sample,seek,get at(){return at},get kind(){return kind},get duration(){return duration},get unit(){return kind==='trial'&&!trials[0]?.illustration?'s':kind==='sweep'?'%':'示意'}}
}
