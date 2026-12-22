// Use integer ticks as the source of truth for machining distances and interpolated readings.
export const instruments={
 80:{name:'游标卡尺',last:9,unit:'mm',base:120,divisor:10,precision:1,least:'0.1 mm',primary:'主尺',secondary:'对齐线',prompt:'游标零线左侧的主尺给出整数部分。哪条游标刻线与主尺完全重合？'},
 81:{name:'螺旋测微器',last:49,unit:'mm',base:350,divisor:100,precision:3,least:'0.01 mm',primary:'固定刻度',secondary:'微分筒',prompt:'沿套筒基准线向右读，先检查半毫米刻线有没有露出，再对准微分筒刻度。'},
 84:{name:'直流电压表',last:100,unit:'V',base:0,divisor:10,precision:1,least:'0.1 V',primary:'量程',secondary:'偏转',prompt:'满偏是 100 小格。先用量程除以总格数，再乘指针偏转的格数。'}
}
export function scaleReading(index,t,range=10){
 const spec=instruments[index],tick=Math.max(0,Math.min(spec.last,Math.round(spec.last*t)))
 const value=index===84?range*tick/100:(spec.base+tick)/spec.divisor,number=value.toFixed(index===84&&range===2.5?3:spec.precision),reading=number+' '+spec.unit
 const formula=index===80?`12 mm + ${tick} × 0.1 mm`:index===81?`3.5 mm + ${tick} × 0.01 mm`:`${range} V × ${tick} / 100`
 return {tick,value,number,reading,formula,caption:`${formula} = ${reading}`,turn:tick*Math.PI*2/50}
}
