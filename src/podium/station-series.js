import {stations,solve,refraction,fixed} from '../physics3.js'
import {stationStops} from './station-stops.js'

export function stationSeries(id,original){
  const data=stations[id],variables=data.variables.filter(v=>v[0]!=='g')
  const baseline={...original},presets=stationStops(id)
  let variable,values,results,end,unit
  function evaluate(){
    results=values.map(v=>solve(id,v))
    // One orbit, five swings or the moment a projectile lands. The two clocks
    // share physical time. The other rigs use the same illustrative phase.
    end=results.map(r=>id==='projectile'?r.b:['pendulum','planets'].includes(id)?r.a:1)
    unit=id==='planets'?'min':id==='projectile'||id==='pendulum'?'s':'%'
  }
  function choose(key){
    variable=variables.find(v=>v[0]===key)||variables[0]
    const [name,,[lo,hi]]=variable,base=baseline[name],outside=base>(lo+hi)/2?lo:hi
    let contrast=outside
    if(name===presets[0].key){
      const list=presets.map(p=>p.values[name])
      contrast=list.reduce((a,b)=>Math.abs(b-base)>Math.abs(a-base)?b:a)
      if(id==='bend'&&baseline.n===1.5&&[41,42].includes(base))contrast=83-base
    }
    values=[{...baseline},{...baseline,[name]:contrast}];evaluate()
  }
  function change(i,n){
    if(![0,1].includes(i)||!Number.isFinite(n))return
    const [key,,[lo,hi,step]]=variable
    values[i][key]=Math.min(hi,Math.max(lo,+(lo+step*Math.round((n-lo)/step)).toFixed(5)));evaluate()
  }
  function compareAt(fraction){
    const progress=Math.min(1,Math.max(0,fraction)),time=Math.max(...end)*progress
    const frames=end.map(limit=>id==='planets'?time/limit:Math.min(1,time/limit))
    const label=unit==='%'?`演示 ${Math.round(progress*100)}%`:`${fixed(time,id==='planets'?1:2)} ${unit}`
    return {frames,label,time}
  }
  function reading(i){
    const v=values[i],{a,b}=results[i]
    if(id==='lever')return `左 ${fixed(b,1)} · 右 ${fixed(a,1)} N·cm · ${a>b?'右沉':a<b?'左沉':'平衡'}`
    if(id==='bend'){
      const r=refraction(v)
      return `临界角 ${fixed(a)}° · ${r==null?'全反射':'折射角 '+fixed(r)+'°'}`
    }
    if(id==='ohm'&&v.r2===0)return `电流 ${fixed(a)} A · 功率 ${fixed(b)} W · R₂ 为零`
    return `${data.label} ${fixed(a)} ${data.unit} · ${data.other} ${fixed(b)} ${data.otherUnit}`
  }
  choose(presets[0].key)
  return {variables,change,choose,compareAt,reading,swap(){values.reverse();evaluate()},get variable(){return variable},get values(){return values},get duration(){return results[0].duration}}
}
