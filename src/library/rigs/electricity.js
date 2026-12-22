// Ideal DC lessons in SI units. A short is a qualitative overload state, with no invented current.
export const electricLessons=[44,45,46,47,48,49,51,52,54,55,56,57,98,108]
export function circuitState(i,t){
 const dial=Math.max(0,Math.min(1,t))
 let source=6,r1=6,r2=null,parallel=false,status='closed',meter='A',scale=2,reading='current',name='干路电流',lamp=false
 switch(i){
  case 44:status=dial<1/3?'open':dial<2/3?'closed':'short';lamp=true;break
  case 45:r2=6;parallel=dial>=.5;break
  case 46:r1=3+12*dial;lamp=true;break
  case 47:r1=12;r2=dial===0?Infinity:6/dial;parallel=true;break
  case 48:r1=10;source=10*dial;meter='V';reading='u1';name='电阻两端电压';scale=10;break
  case 49:r2=3+12*dial;meter='V';reading='u2';name='第二段电压';scale=6;break
  case 51:r1=5;r2=dial*20;break
  case 52:r2=dial*12;lamp=true;scale=1;break
  case 54:r1=10;r2=2+20*dial;meter='V';reading='u1';name='定值电阻电压';scale=6;break
  case 55:source=1+4*dial;meter='V';reading='u1';name='待测电压';scale=5;break
  case 56:r2=2+16*dial;parallel=true;scale=5;break
  case 57:source=6*dial;r1=12;lamp=true;scale=.5;break
  case 98:r1=10000;r2=20000-18000*dial;meter='V';reading='u2';name='光敏电阻电压';scale=6;break
  case 108:r1=2;r2=2+8*dial;meter='V';reading='u2';name='端电压';scale=6;break
  default:throw Error('无此电学课')
 }
 const total=parallel?1/(1/r1+1/r2):r1+(r2??0),current=status==='open'?0:status==='short'?null:source/total
 const i1=parallel?source/r1:current??0,i2=parallel?source/r2:r2===null?0:current
 const u1=i1*r1,u2=parallel?source:i2*(r2??0),power=u1*i1,heat=u2*i2
 const value={current,u1,u2}[reading]
 return {source,r1,r2,parallel,status,meter,scale,name,reading,lamp,total,current,u1,u2,i1,i2,power,heat,value,lit:i===98&&u2>3}
}
