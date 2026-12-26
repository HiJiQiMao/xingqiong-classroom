import {scaleReading} from './rigs/scales.js'

export const meterRanges=[2.5,10,50]
export function measurementStory(id,t,range=10){
  const x=scaleReading(id,t,range)
  const steps={
    1:()=>[['看起点','2.00 cm'],['看终点',`${x.right.toFixed(2)} cm`],['两端相减',`${x.formula} = ${x.reading}`]],
    18:()=>[['平视凹液面','原水面 40 mL'],['完全浸没',`${x.total} mL`],['排开体积',`${x.formula} = ${x.reading}`]],
    80:()=>[['主尺整数','12 mm'],['游标对齐',`第 ${x.tick} 格 × 0.1 mm`],['合并读数',x.caption]],
    81:()=>[['固定刻度','3.5 mm'],['微分筒',`${x.tick} × 0.01 mm`],['合并读数',x.caption]],
    83:()=>[['紧密排列','20 匝'],['总宽度',`${x.total.toFixed(1)} mm`],['单根直径',x.caption]],
    84:()=>[['每格电压',`${range} V ÷ 100 = ${range/100} V`],['指针偏转',`${x.tick} 格`],['换算电压',x.caption]],
  }
  return steps[id]()
}
export function numberKey(raw,key,start=raw.length,end=start){
  const wrap=(value,cursor)=>({value,cursor})
  if(key==='clear')return wrap('',0)
  if(key==='back'){
    const position=start===end?Math.max(0,start-1):start
    return wrap(raw.slice(0,position)+raw.slice(end),position)
  }
  if(!/^[0-9.]$/.test(key))return wrap(raw,start)
  const insert=key==='.'&&start===0?'0.':key
  const value=raw.slice(0,start)+insert+raw.slice(end)
  if(!/^\d{0,5}(?:\.\d{0,6})?$/.test(value))return wrap(raw,start)
  return wrap(value,start+insert.length)
}
