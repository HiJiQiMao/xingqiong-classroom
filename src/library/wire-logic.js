// In a valid wiring, conductors can be connected in any order. Compare electrical nodes,
// not a list of pre-recorded gestures. Terminals are marked red and black on the training board.
export function wiringPlan(i,s){
 const dual=s.r2!==null,branch=s.parallel,volts=s.meter==='V'
 const meter=volts?'电压表':'电流表',A=s.lamp?'灯泡':i===55?'待测电阻':i===108?'等效内阻':dual?'第一只电阻':'电阻'
 const B=i===54?'气敏电阻':i===98?'光敏电阻':i===47?'第二支路':i===45?'第二只电阻':'变阻器'
 const title=branch?'两支路并联':volts?'并接电压表':dual?'串联用电器':'串联电流表'
 const goal=branch?'把两条支路并联，用电流表测干路电流。':volts?`${dual?'两只元件串联，':''}用电压表测${s.reading==='u2'?B:A}两端的电压。`:`将${A}${dual?'、'+B:''}与电流表串联。`
 const names=['电源正极','电源负极',meter+'正端',meter+'负端',A+'红端',A+'黑端',...(dual?[B+'红端',B+'黑端']:[])]
 const labels=['+','−',s.meter+'+',s.meter+'−',dual?'1+':'L+',dual?'1−':'L−',...(dual?['2+','2−']:[])]
 if(!dual&&!s.lamp){labels[4]='R+';labels[5]='R−'}
 const groups=branch?[[0,4,6],[5,7,2],[3,1]]:volts?(dual?(s.reading==='u2'?[[0,4],[5,6,2],[7,1,3]]:[[0,4,2],[5,6,3],[7,1]]):[[0,4,2],[5,1,3]]):dual?[[0,4],[5,6],[7,2],[3,1]]:[[0,4],[5,2],[3,1]]
 return {title,goal,groups,names,labels,count:names.length-groups.length,volts,branch,dual}
}
export function connected(wires,a,b){const reached=new Set([a]);for(const i of reached)for(const [x,y]of wires){if(i===x)reached.add(y);if(i===y)reached.add(x)}return reached.has(b)}
export function evaluateCable(plan,wires,a,b){
 if(![a,b].every(n=>Number.isInteger(n)&&n>=0&&n<plan.names.length)||a===b)return '请再选择另一个接线柱。'
 if(connected(wires,a,b))return '这两个端点已经相通，试试还没接好的位置。'
 const next=wires.concat([[a,b]]),joined=(x,y)=>connected(next,x,y)
 if(joined(0,1))return '这会短接电源。已阻止接线，请保留负载。'
 if(joined(2,3))return '表头两端被导线连在一起了，请检查测量位置。'
 if(joined(4,5)||plan.dual&&joined(6,7))return '导线绕过了元件。检查这个元件的两个端子。'
 if(!plan.volts&&((joined(0,2)&&joined(1,3))||(joined(1,2)&&joined(0,3))))return '电流表不能单独跨接电源，请把它串进回路。'
 if(!plan.groups.some(net=>net.includes(a)&&net.includes(b))){
  if(a===2||a===3||b===2||b===3)return plan.volts?'检查电压表两端的位置，红端接较高电势。':'本题将电流表串在回到电源负极的一侧，电流从红端进入。'
  return plan.branch?'两条支路的红端应连在同一个节点，黑端也应相通。':'按本题标记接线。常规电流从电源正极出发，先经过左侧元件的红端。'
 }
 return ''
}
export function nextCable(plan,wires){
 for(const group of plan.groups){const first=group[0];for(const rest of group.slice(1))if(!connected(wires,first,rest))return [first,rest]}
 return null
}
