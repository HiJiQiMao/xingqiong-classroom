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
