// Use integer ticks as the source of truth for machining distances and interpolated readings.
export const instruments={
 1:{name:'毫米刻度尺',last:600,unit:'cm',precision:2,least:'1 mm',question:'测出黄铜条的长度，保留两位小数',prompt:'左端从 2.00 cm 开始，用右端的位置减去左端的位置。'},
 18:{name:'量筒排水法',last:30,unit:'cm³',precision:0,least:'1 mL',question:'量筒原有 40 mL 水，求石块体积',prompt:'平视凹液面最低处。浸没后的毫升数减去 40，1 mL 等于 1 cm³。'},
 83:{name:'累积测量',last:120,unit:'mm',precision:3,least:'1 mm',question:'读出 20 匝的总宽，求单根丝的直径',prompt:'先读出紧密排列的 20 匝总宽度，再除以 20。'},
 80:{name:'游标卡尺',last:9,unit:'mm',base:120,divisor:10,precision:1,least:'0.1 mm',primary:'主尺',secondary:'对齐线',prompt:'游标零线左侧的主尺给出整数部分。哪条游标刻线与主尺完全重合？'},
 81:{name:'螺旋测微器',last:49,unit:'mm',base:350,divisor:100,precision:3,least:'0.01 mm',primary:'固定刻度',secondary:'微分筒',prompt:'沿套筒基准线向右读，先检查半毫米刻线有没有露出，再对准微分筒刻度。'},
 84:{name:'直流电压表',last:100,unit:'V',base:0,divisor:10,precision:1,least:'0.1 V',primary:'量程',secondary:'偏转',prompt:'满偏是 100 小格。先用量程除以总格数，再乘指针偏转的格数。'}
}
export function scaleReading(index,t,range=10){
 const spec=instruments[index],tick=Math.max(0,Math.min(spec.last,Math.round(spec.last*t)))
 if(index===1){
  const value=(100+tick)/100,right=(300+tick)/100,number=value.toFixed(2),reading=number+' cm',formula=`${right.toFixed(2)} − 2.00`
  return {value,tick,right,number,reading,formula,caption:`${formula} = ${reading}`}
 }
 if(index===83){
  const value=(40+tick)/200,total=(40+tick)/10,number=String(+value.toFixed(3)),reading=number+' mm',formula=`${total.toFixed(1)} mm ÷ 20`
  return {value,tick,total,number,reading,formula,caption:`${formula} = ${reading}`}
 }
 if(index===18){
  const value=5+tick,total=40+value,number=String(value),reading=number+' cm³',formula=`${total} mL − 40 mL`
  return {value,tick,total,number,reading,formula,caption:`${formula} = ${reading}`}
 }
 const value=index===84?range*tick/100:(spec.base+tick)/spec.divisor,number=value.toFixed(index===84&&range===2.5?3:spec.precision),reading=number+' '+spec.unit
 const formula=index===80?`12 mm + ${tick} × 0.1 mm`:index===81?`3.5 mm + ${tick} × 0.01 mm`:`${range} V × ${tick} / 100`
 return {tick,value,number,reading,formula,caption:`${formula} = ${reading}`,turn:tick*Math.PI*2/50}
}
