// Use the same quantisation as the drawings, including intermediate animation frames.
const {round,hypot}=Math
const fmt=(x,d=2)=>String(+x.toFixed(d)).replace('-','−')
const wrapped=x=>x<0?`(${fmt(x)})`:fmt(x)
const equal=x=>Math.abs(x-Number(x.toFixed(2)))<1e-8?'=':'≈'
export function liveMath(i,step,t){
 switch(i){
  case 0:{const time=round(t*8)-4;return `(−3) × ${wrapped(time)} = ${fmt(-3*time)} m`}
  case 1:return `侧壁 ${fmt(90*t,1)}°，顶盖转过 ${fmt(180*t,1)}°`
  case 2:{
   const x=round(t*80)/10,ap=hypot(x,3),pb=hypot(8-x,1)
   return step===1?`AP = A′P ${equal(ap)} ${fmt(ap,3)} km`:`AP + PB ≈ ${fmt(ap+pb,3)} km`
  }
  case 3:{
   const a=round(4*t)+2,s=a*a+16
   if(step===2)return `外框边长 ${a} + 4 = ${a+4}`
   if(step===3)return `c² = ${a+4}² − ${8*a} = ${s}`
   return `${a}² + 4² = ${s} 平方格`
  }
  case 4:{const x=round(80*t)/10;return `甲 ${fmt(4+x)} 元，乙 ${fmt(2*x)} 元`}
  case 5:return `展开 ${fmt(90*t,1)}°，全长 5 + 5 = 10`
  case 6:{
   const deg=round(360*t)
   if(deg===30||deg===150)return '船与灯塔重合，视角无定义'
   const arc=deg>30&&deg<150?240:120
   return `视角 ${arc}° ÷ 2 = ${arc/2}°`
  }
  case 7:{
   const shift=round(60*t)/10-3
   if(step===3)return `${fmt(shift+2)} − ${wrapped(shift-2)} = 4`
   return `y = −${shift?`(x ${shift>0?'−':'+'} ${fmt(Math.abs(shift))})`:'x'}² + 4`
  }
  case 8:{
   const k=round(9*t)
   if(k===9)return step===3?'x = −3 ± √5':'(x + 3)² = 5'
   return `x² + 6x${k?' + '+k:''} = ${fmt(k-4)}`
  }
  case 9:{const x=2+round(60*t)/10,y=12/x;return `长 = 12 ÷ ${fmt(x)} ${equal(y)} ${fmt(y)} m`}
  case 10:{const angle=90+round(180*t),r=angle/45;return `r = 8 × ${angle}/360 ${equal(r)} ${fmt(r)} cm`}
  case 11:{const k=round(40*t)/10-2;return `倍率 ${fmt(k)} 时，${fmt(-2*k)} ${k>0?'<':k<0?'>':'='} ${fmt(3*k)}`}
  default:throw Error('无对应数学模型')
 }
}
