// Lesson-specific idealisations, in the units printed on each classroom diagram.
const belts=['阔叶林','针叶林','高山草甸','裸岩','冰雪']
export function altitude(t){
 const metres=Math.round(5000*t)
 return {metres,temperature:24-.006*metres,belt:belts[Math.min(4,Math.floor(metres/1000))]}
}
export function throat(t){
 const width=100-75*t,area=width*2
 return {width,area,speed:400/area}
}
export function loadBalance(t){
 const output=Math.round(15+70*t),input=50,change=input-output
 return {input,output,change,state:change>0?'淤积':change<0?'冲刷':'平衡'}
}
export function rainBudget(t){
 const flow=Math.round(20+70*t)
 return {flow,soak:100-flow}
}

// Teaching section. Centimetres avoid floating point ambiguity at the two
// threshold elevations. The surge is held fixed; this is not a local forecast.
export function shoreLevel(t){
 const rise=Math.max(0,Math.min(100,Math.round(t*100))),level=80+rise
 return {rise,level,road:level>=110,homes:level>=170,deck:level>=280,
  warning:level<110?'水面低于道路':level<170?'水位达到道路':'水位达到住宅地基'}
}
export function meanderState(t){
 const bend=Math.min(1,Math.max(0,t)),mid=x=>-1.19*bend*Math.cos(.84*x)
 return {mid,bank:x=>mid(x)+.696,fast:x=>mid(x)-.388*bend*Math.cos(.84*x),bar:x=>mid(x)+.696-.414*bend*Math.exp(-(x*x)/.94)}
}
