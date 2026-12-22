export const degree = Math.PI / 180
export const fmt = (num, d = 2) => String(+num.toFixed(d))
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
export function quantize(course, index, n) {
  const [, min, max, step] = course.scenes[index].control || course.controls
  return +clamp(min + Math.round((n - min) / step) * step, min, max).toFixed(5)
}
const hours = 'twelve one two three four five six seven eight nine ten eleven twelve'.split(' ')
export function sayTime(h, m) {
  const parts = ['', 'five', 'ten', 'a quarter', 'twenty', 'twenty-five', 'half']
  return !m
    ? hours[h] + ' o’clock'
    : m <= 30
      ? parts[m / 5] + ' past ' + hours[h]
      : parts[(60 - m) / 5] + ' to ' + hours[h + 1]
}
// Fixed draws let a class replay the same sample at different thresholds.
const draws = []
let seed = 2049
for (let i = 0; i < 1200; i++) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  draws.push(seed / 4294967296)
}
export const hits = (n, x) => {
  let r = 0
  for (let i = 0; i < n; i++) r += Number(draws[i] * 12 < x)
  return r
}
export const refract = (x, a, b) => {
  const s = (Math.sin(x * degree) * a) / b
  return s > 1 ? null : Math.asin(s) / degree
}
export function exchange(initial, progress) {
  const copper = (initial * clamp(progress, 0, 100)) / 100
  return { copper, ions: initial - copper, electrons: copper * 2 }
}
export function reading(id, v, x) {
  const n = fmt,
    rad = x * degree
  switch (id) {
    case 'lever':
      return [
        '水平时右侧力矩',
        n(x * v) + ' N·cm',
        v * x === 12 ? '横梁平衡' : v * x < 12 ? '左侧下沉' : '右侧下沉',
        '左侧 12 N·cm',
      ]
    case 'spring':
      return ['伸长量', n((100 * x) / v) + ' cm', 'F = k · Δx', 'k = ' + v + ' N/m']
    case 'ohm':
      return ['电流', n(x / v, 3) + ' A', '功率 ' + n((x * x) / v, 3) + ' W', 'R = ' + v + ' Ω']
    case 'float':
      return ['浮力', n((x * v) / 1000) + ' N', '排液 ' + n(x * 100) + ' cm³', 'ρ = ' + v + ' kg/m³']
    case 'mirror':
      return ['反射角', x + '°', '反射角 = 入射角', '镜面转角 ' + v + '°']
    case 'bend': {
      const out = refract(x, ...v)
      return [
        '折射角',
        out == null ? '全反射' : n(out, 1) + '°',
        'n₁ sin i = n₂ sin r',
        `折射率 ${v[0]} → ${v[1]}`,
      ]
    }
    case 'heat':
      return ['末温', n(20 + x / v) + ' °C', '温升 ' + n(x / v) + ' °C', `c = ${v} kJ/(kg·°C)`]
    case 'pressure':
      return ['液体压强', n((v * x) / 100) + ' kPa', 'p = ρgh', 'ρ = ' + v + ' kg/m³']
    case 'parabola':
      return [
        '顶点',
        `(${x}, ${v[1]})`,
        `y = ${v[0]}(x − h)² ${v[1] >= 0 ? '+' : '−'} ${Math.abs(v[1])}`,
        'h = ' + x,
      ]
    case 'trig':
      return [
        '圆周坐标',
        `${n(Math.cos(rad))}, ${n(Math.sin(rad))}`,
        `θ = ${x}°`,
        v === 'sin'
          ? '纵向投影'
          : v === 'cos'
            ? '横向投影'
            : '两投影之和 ' + n(Math.sin(rad) + Math.cos(rad)),
      ]
    case 'pyth':
      return ['斜边长', n(Math.hypot(x, v)), `${x * x} + ${v * v} = ${x * x + v * v}`, '竖直边 ' + v]
    case 'slope':
      return [
        'x = 2 时的 y',
        n(2 * x + v),
        `y = ${x}x ${v >= 0 ? '+' : '−'} ${Math.abs(v)}`,
        '截距 ' + v,
      ]
    case 'chance':
      return [
        '全样本蓝色次数',
        hits(v, x) + ' / ' + v,
        '频率 ' + n((100 * hits(v, x)) / v, 1) + '%',
        '概率 ' + n((100 * x) / 12, 1) + '%',
      ]
    case 'redox': {
      const r = exchange(v, x)
      return [
        '剩余铜离子',
        fmt(r.ions) + ' mmol',
        '转移电子 ' + fmt(r.electrons) + ' mmol',
        '析出铜 ' + fmt(r.copper) + ' mmol',
      ]
    }
    case 'dilute':
      return [
        '溶质质量分数',
        n((v * 100) / (x + 100)) + '%',
        '溶液 ' + (100 + x) + ' g',
        '溶质 ' + v + ' g',
      ]
    case 'gas':
      return ['压强', n(v / x) + ' kPa', 'p · V = ' + v + ' kPa·L', '恒温 · 理想气体']
    case 'saturate':
      return [
        '杯底固体',
        Math.max(0, x - v) + ' g',
        x < v ? '未饱和' : x === v ? '刚好饱和' : '已有固体剩余',
        '溶解上限 ' + v + ' g',
      ]
    case 'pulse':
      return ['每分输出量', n((x * v) / 1000) + ' L/min', x + ' × ' + v + ' mL', '每搏 ' + v + ' mL']
    case 'energy':
      return [
        '次级消费者',
        n((v * x * x) / 10000) + ' kJ',
        '初级 ' + n((v * x) / 100) + ' kJ',
        '生产者 ' + v + ' kJ',
      ]
    case 'shadow':
      return ['影长', n(v / Math.tan(rad)) + ' m', 'h / tan θ', '杆高 ' + v + ' m']
    case 'contour':
      return ['切面半径', n(v * (1 - x / 600)) + ' m', '海拔 ' + x + ' m', '底面半径 ' + v + ' m']
    case 'clock':
      return ['时刻', `${v}:${String(x).padStart(2, '0')}`, sayTime(v, x), '12 小时制']
    default:
      throw Error(id)
  }
}
