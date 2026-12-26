import { measure, snapTo, increment } from '../library/parameters.js'

// Named states use the exact same normalized coordinate as touch, the time
// scrubber, saved observations and the illustrated fallback. No alternate model.
const keyStates = {
  'physics-3': [[1,'常压'],[.4,'抽气中'],[0,'理想真空']],
  'physics-14': [[0,'放大 · 15 cm'],[1/3,'等大 · 20 cm'],[1,'缩小 · 30 cm']],
  'physics-16': [[.4875,'59 g'],[.5,'平衡 · 60 g'],[.5125,'61 g']],
  'physics-29': [[0,'未浸入'],[.5,'浸入一半'],[1,'完全浸没']],
  'physics-31': [[0,'上浮 · 80 t'],[.5,'悬浮 · 100 t'],[.625,'下沉 · 105 t'],[1,'120 t']],
  'physics-35': [[.25,'左沉 · 2 m'],[.5,'平衡 · 3 m'],[.75,'右沉 · 4 m']],
  'physics-37': [[0,'起点'],[.5,'提升一半'],[1,'提升 1 m']],
  'physics-43': [[0,'负电'],[.5,'放电'],[1,'正电']],
  'physics-44': [[0,'断路'],[.5,'通路'],[1,'短路']],
  'physics-70': [[.5,'静止 · 5 N'],[.6,'临界 · 6 N'],[.61,'滑动 · 6.1 N'],[1,'10 N']],
  'physics-72': [[0,'轻车 · 1 kg'],[1/3,'2 kg'],[2/3,'3 kg'],[1,'重车 · 4 kg']],
  'physics-74': [[0,'2 m/s'],[.5,'6 m/s'],[1,'10 m/s']],
  'physics-71': [[0,'同向'],[.5,'垂直'],[2/3,'120°'],[1,'反向']],
  'physics-101': [[.2,'阈值以下'],[.25,'临界 · 2 eV'],[.625,'3.5 eV'],[1,'5 eV']],
  'chem-32': [[3/14,'酸性 · 3'],[.5,'中性 · 7'],[11/14,'碱性 · 11']],
  'geo-11': [[0,'冬至'],[.5,'春分 / 秋分'],[1,'夏至']],
  'geo-26': [[0,'朔 · 大潮'],[.25,'上弦 · 小潮'],[.5,'望 · 大潮'],[.75,'下弦 · 小潮']],
  'bio-0': [[.14,'较稀 · 吸水'],[.5,'接近平衡'],[.92,'较浓 · 失水']],
  'bio-1': [[.1,'向外净移动'],[.5,'动态平衡'],[.9,'向内净移动']],
  'bio-2': [[.1,'起点附近'],[.25,'经过 A'],[.68,'经过 B'],[.94,'观察全程']],
  'bio-3': [[.11,'前期'],[.35,'中期'],[.72,'后期'],[.99,'末期']],
  'bio-4': [[.125,'低温 · 10 ℃'],[.5,'峰值 · 40 ℃'],[.8,'高温 · 64 ℃']],
  'math-1': [[0,'展开图'],[.5,'折起 45°'],[.8,'观察顶盖'],[1,'闭合灯箱']],
  'math-5': [[0,'折起'],[.5,'展开一半'],[1,'完全展平']],
  'math-9': [[0,'宽 2 m'],[1/6,'宽 3 m'],[1/3,'宽 4 m'],[2/3,'宽 6 m']],
}
export function lessonStops(course, row, guide) {
  let stops=keyStates[course.id]||guide?.stops
  if(course.mode==='read')stops=[[0,'开篇'],[.5,'发展'],[1,'结尾']]
  else if(course.mode==='story'&&row.length>12){
    const labels=row.slice(12).filter(s=>typeof s==='string').map(value=>value.split('~')[0])
    if(labels.length>1)stops=labels.map((label,i)=>[i/(labels.length-1),label])
  }
  if(!stops?.length)stops=increment(course)===1?[[0,row[9]],[1,row[10]]]:[[0,row[9]],[.5,'中间状态'],[1,row[10]]]
  const seen=new Set(), result=[]
  for(const [raw,label] of stops) {
    const value=snapTo(course,raw)
    if(!Number.isFinite(value)||value<0||value>1||seen.has(value))continue
    seen.add(value)
    result.push({value,label:label||measure(course,row,value)})
  }
  return result
}
