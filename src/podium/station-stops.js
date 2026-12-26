import { initialValues, stations } from '../physics3.js'

// Each strip is one controlled series. All other variables return to the same
// documented baseline, including gravity and optical density.
const strips={
  planets:['altitude','地球 · 倾角 24°',[[200,'近地 200 km'],[800,'800 km'],[2000,'高轨对比 2000 km']]],
  projectile:['v','地球 · 高 2 m',[[1,'慢投 1 m/s'],[3,'中速 3 m/s'],[4.7,'命中 3 m 靶']]],
  lever:['b','左 3 N × 4 cm · 右 2 N',[[3,'左沉 · 3 cm'],[6,'平衡 · 6 cm'],[8,'右沉 · 8 cm']]],
  pendulum:['mass','地球 · 摆长 0.8 m',[[100,'轻球 100 g'],[200,'200 g'],[500,'重球 500 g']]],
  bend:['angle','n = 1.50 → 空气',[[20,'折射 · 20°'],[41,'临界前 41°'],[42,'全反射 42°'],[60,'60°']]],
  ohm:['voltage','串联 10 Ω ＋ 5 Ω',[[3,'低压 3 V'],[6,'加倍 6 V'],[9,'9 V'],[12,'12 V']]],
}
export function stationStops(id){
  if(!Object.hasOwn(stations,id))return []
  const [key,detail,points]=strips[id]
  return points.map(([value,label])=>({key,detail,label,values:{...initialValues(id),[key]:value}}))
}
export function sameConditions(left,right){
  return Object.keys(left).every(k=>Math.abs(left[k]-right[k])<1e-8)
}
