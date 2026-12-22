// Each station models a physical observation, a controlled comparison and a design constraint.
const gravity = [
  'g',
  '重力环境',
  [
    ['地球', 9.81],
    ['月球', 1.62],
    ['火星', 3.71],
  ],
  9.81,
  'm/s²',
]
// Rounded mean radii in km and standard gravitational parameters in km³/s².
export const planets = {
  9.81: { name: '地球', radius: 6371, mu: 398600.44, surface: 'earth.jpg' },
  1.62: { name: '月球', radius: 1737.4, mu: 4902.8, surface: '2k_moon.jpg' },
  3.71: { name: '火星', radius: 3389.5, mu: 42828.38, surface: '2k_mars.jpg' },
}
export function refraction(v) {
  const sine = v.n * Math.sin((v.angle * Math.PI) / 180)
  return sine > 1 + 1e-12 ? null : (180 / Math.PI) * Math.asin(Math.min(1, sine))
}
export const stations = {
  planets: {
    name: '卫星绕行',
    sub: '圆轨道运动',
    focus: 1,
    number: '01',
    heading: '轨道越高，卫星飞得越快吗？',
    intro: '把卫星送上不同高度的圆轨道，比较绕行一周的时间和线速度。',
    variables: [
      ['g', '中心天体', gravity[2], 9.81, 'm/s²'],
      ['altitude', '轨道高度', [200, 2000, 20], 800, 'km'],
      ['inclination', '轨道倾角', [0, 90, 1], 24, '°'],
    ],
    label: '轨道周期',
    unit: 'min',
    other: '轨道速度',
    otherUnit: 'km/s',
    change: 'altitude',
    handle: '拖动卫星调节高度',
    equation: 'r = R + h　　v = √(μ / r)　　T = 2πr / v',
    assume:
      '球对称天体的理想圆轨道，忽略阻力、自转和其他天体的影响。μ 表示中心天体的引力参数。以千米和秒代入，周期换算为分钟。卫星、轨道间距和回放速度为教学示意，倾角相对于赤道面。',
    insight: '围绕同一颗天体时，轨道越高，线速度越小，周期越长。只改变轨道倾角不会改变这两项读数。',
    missions: [
      '预估绕行一周的时间，运行后记录。',
      '只改变轨道高度，再记录一轮。',
      '让卫星绕地球一周正好用 100 分钟，允许偏差 0.3 分钟。',
    ],
    launch: '开始绕行',
    ok: (v, a) => v.g === 9.81 && Math.abs(a - 100) <= 0.3,
    hint: '选地球。若一周不足 100 分钟，尝试升高轨道，再以 20 km 为步长微调。',
  },
  projectile: {
    name: '平抛投送',
    sub: '平抛运动',
    focus: 1,
    number: '02',
    heading: '哪颗球会先落地？',
    intro: '金球水平飞出，蓝球同时自由下落。拖动发射架调高度，观察两球的等时位置。',
    variables: [
      ['h', '发射高度', [1, 3, 0.1], 2, 'm'],
      ['v', '水平初速度', [1, 5, 0.1], 4, 'm/s'],
      gravity,
    ],
    label: '水平射程',
    unit: 'm',
    other: '落地时间',
    otherUnit: 's',
    change: 'v',
    handle: '拖动金色发射架，改变高度',
    equation: 't = √(2h/g)　·　x = v₀t',
    assume: '忽略空气阻力，两球从同一高度同时释放。时间轴按飞行进度慢放，刻度以实际秒数显示。',
    insight: '保持高度和重力不变，两球竖直运动完全相同。初速度只改变水平方向的位移。',
    missions: [
      '估计射程，发射并记录一轮。',
      '只改水平初速度，再记录。比较两轮落地时间。',
      '在地球上命中 3 m 靶心，允许偏差 3 cm。',
    ],
    launch: '同步发射',
    goal: 3,
    ok: (v, a) => v.g === 9.81 && Math.abs(a - 3) <= 0.03,
    hint: '先选地球。保持高度 2 m，逐渐提高初速度，观察落点与靶心的距离。',
  },
  lever: {
    name: '配重吊桥',
    sub: '杠杆平衡',
    focus: 0,
    number: '03',
    heading: '轻的一端能抬起重物吗？',
    intro: '沿横梁拖动两只吊环，或改变两端载荷。松开锁扣后，观察横梁向哪边转动。',
    variables: [
      ['left', '左侧载荷', [1, 6, 1], 3, 'N'],
      ['a', '左侧挂点距离', [1, 8, 0.5], 4, 'cm'],
      ['right', '右侧载荷', [1, 6, 1], 2, 'N'],
      ['b', '右侧挂点距离', [1, 8, 0.5], 3, 'cm'],
    ],
    label: '右侧力矩',
    unit: 'N·cm',
    other: '左侧力矩',
    otherUnit: 'N·cm',
    change: 'b',
    handle: '左右拖动吊环，改变挂点',
    equation: 'M左 = F左 × a　·　M右 = F右 × b',
    assume: '按横梁水平时的力臂计算。忽略横梁自重和摩擦，倾斜动画只表示转向与限位，不用于测量角速度。',
    insight: '载荷与力臂的乘积相等时，横梁平衡。较轻一端要离支点更远。',
    missions: [
      '估计水平时的右侧力矩，解锁并记录。',
      '只改右侧挂点距离，再记录一次。',
      '让两侧载荷不同，横梁却能保持水平。',
    ],
    launch: '释放横梁',
    ok: (v, a, b) => v.left !== v.right && Math.abs(a - b) < 1e-8,
    hint: '让左侧保持 3 N、4 cm，右侧挂 2 N，向外移到两侧力矩相等。',
  },
  pendulum: {
    name: '摆钟校时',
    sub: '单摆周期',
    focus: 2,
    number: '04',
    heading: '换更重的摆球，会走得更快吗？',
    intro: '拖动摆球调整摆长。金球从左端释放，计时器累计五个完整周期，蓝色细线提示起点。',
    variables: [
      ['length', '摆长', [0.25, 1.5, 0.01], 0.8, 'm'],
      ['mass', '摆球质量', [100, 500, 50], 200, 'g'],
      gravity,
    ],
    label: '五周期用时',
    unit: 's',
    other: '单次周期',
    otherUnit: 's',
    change: 'mass',
    handle: '上下拖动金色摆球，改变摆长',
    equation: 'T ≈ 2π √(L/g)　·　t₅ = 5T',
    assume: '使用初角 8° 的小角度近似，忽略阻力。画面按进度加速回放，读数按物理时间计算。',
    insight:
      '保持摆长和重力不变，摆球质量不会改变理想单摆的周期。测五次再除以五，可减小一次计时误差对结果的影响。',
    missions: [
      '估计五次往返用时，放摆并记录。',
      '只改摆球质量，再测五个周期。',
      '在地球上让五周期恰好用时 10 s，允许偏差 0.05 s。',
    ],
    launch: '释放摆球',
    goal: 10,
    ok: (v, a) => v.g === 9.81 && Math.abs(a - 10) <= 0.05,
    hint: '选地球，把摆长从 0.80 m 缓慢增加到接近 1 m，再微调。',
  },
  bend: {
    name: '激光折射',
    sub: '折射与全反射',
    focus: 2,
    number: '05',
    heading: '光能完全留在介质里吗？',
    intro: '让光从透明介质射向空气，逐渐增大入射角，寻找折射光刚好消失的边界。',
    variables: [
      ['angle', '入射角', [5, 80, 1], 32, '°'],
      ['n', '介质折射率', [1.2, 1.8, 0.01], 1.5, ''],
    ],
    label: '临界角',
    unit: '°',
    other: '反射角',
    otherUnit: '°',
    change: 'angle',
    handle: '拖动光源调节角度',
    equation: 'n sin i = sin r　　临界角 C = arcsin(1 / n)',
    assume:
      '光由高折射率介质射向空气，空气折射率取 1。角度均从法线量起。光束长度、亮度及传播动画为示意，未模拟偏振和反射率。',
    insight: '临界角只取决于两侧介质。入射角等于临界角时，折射光沿界面传播。超过临界角才发生全反射。',
    missions: [
      '预估临界角，发射激光后记录。',
      '只增大或减小入射角，比较反射与折射。',
      '折射率为 1.50 时，找到首次发生全反射的整数入射角。',
    ],
    launch: '发射激光',
    ok: (v) => v.n === 1.5 && v.angle === 42,
    hint: '固定折射率为 1.50，从 40° 开始，每次增加 1°。',
  },
  ohm: {
    name: '串联电路',
    sub: '欧姆定律',
    focus: 0,
    number: '06',
    heading: '接入第二个电阻，电流如何变化？',
    intro: '调节直流电源和两个串联电阻。观察电流方向、各段分压与总功率。',
    variables: [
      ['voltage', '电源电压', [1, 12, 0.5], 9, 'V'],
      ['r1', '电阻 R₁', [5, 30, 1], 10, 'Ω'],
      ['r2', '电阻 R₂', [0, 30, 1], 5, 'Ω'],
    ],
    label: '回路电流',
    unit: 'A',
    other: '总功率',
    otherUnit: 'W',
    change: 'voltage',
    handle: '拖动电源旋钮调压',
    equation: 'I = U / (R₁ + R₂)　　P = UI　　U₁ = IR₁',
    assume:
      '理想直流电源，导线电阻忽略不计。R₂ 为 0 时用导线代替。光点表示电流的规定方向，亮度和移动速度仅作示意。',
    insight:
      '固定总电阻时，电流随电压成正比，总功率随电压的平方变化。串联各段电流相等，电压按电阻分配。',
    missions: [
      '估算回路电流，接通后记录。',
      '保持两段电阻不变，只改电压再记录。',
      '用 9 V 电源，让两个非零且不同的电阻串联后消耗 2.7 W。',
    ],
    launch: '接通电路',
    ok: (v, a, b) => v.voltage === 9 && v.r2 > 0 && v.r1 !== v.r2 && Math.abs(b - 2.7) < 1e-9,
    hint: '由 P = U² / R 求出总电阻，再把它分成两个不相等的电阻。',
  },
}
export const initialValues = (id) =>
  Object.fromEntries(stations[id].variables.map(([k, , , value]) => [k, value]))
export const fixed = (x, d = 2) => Number(x).toFixed(d)
export function solve(id, v) {
  if (id === 'projectile') {
    const t = Math.sqrt((2 * v.h) / v.g)
    return { a: v.v * t, b: t, duration: 3.6 }
  }
  if (id === 'lever') return { a: v.right * v.b, b: v.left * v.a, duration: 1.4 }
  if (id === 'pendulum') {
    const T = 2 * Math.PI * Math.sqrt(v.length / v.g)
    return { a: 5 * T, b: T, duration: 6.5 }
  }
  if (id === 'planets') {
    const body = planets[v.g],
      r = body.radius + v.altitude
    const speed = Math.sqrt(body.mu / r)
    return { a: (2 * Math.PI * r) / (60 * speed), b: speed, duration: 12 }
  }
  if (id === 'bend') return { a: (Math.asin(1 / v.n) * 180) / Math.PI, b: v.angle, duration: 2.8 }
  if (id === 'ohm') {
    const current = v.voltage / (v.r1 + v.r2)
    return { a: current, b: v.voltage * current, duration: 3.5 }
  }
  throw Error('Unknown investigation')
}
// The animation completes one revolution of A. B uses exactly the same elapsed physical time.
export function orbitalPair(v, height, progress) {
  const a = solve('planets', v),
    b = solve('planets', { ...v, altitude: height })
  return { primary: a, secondary: b, minutes: a.a * progress, turns: (progress * a.a) / b.a }
}
export function changeKeys(id, x, y) {
  return stations[id].variables.map(([k]) => k).filter((k) => x[k] !== y[k])
}
export function observation(id, v, estimate) {
  const { a, b } = solve(id, v)
  const prediction = String(estimate).trim() === '' ? null : Number(estimate)
  if (prediction !== null && (!Number.isFinite(prediction) || prediction < 0 || prediction > 10000))
    throw new RangeError('预估值需在 0 至 10000 之间')
  return {
    v: { ...v },
    a,
    b,
    prediction,
    error: prediction === null ? null : (100 * (prediction - a)) / a,
  }
}
export function evaluate(id, rows) {
  const def = stations[id]
  const comparison = rows.some((r, i) =>
    rows.slice(0, i).some((old) => {
      const keys = changeKeys(id, r.v, old.v)
      return keys.length === 1 && keys[0] === def.change
    }),
  )
  return [rows.some((r) => r.prediction !== null), comparison, rows.some((r) => def.ok(r.v, r.a, r.b))]
}
export function analysis(id, rows) {
  const def = stations[id],
    last = rows.at(-1),
    prev = rows.at(-2)
  if (!last) return def.intro
  if (!prev) return `已记录第 1 轮。${def.missions[1]}`
  const diffs = changeKeys(id, last.v, prev.v)
  if (!diffs.length) return '两轮参数相同。试着只改变一个条件，再做一次对照。'
  const names = diffs.map((k) => def.variables.find((r) => r[0] === k)[1])
  if (diffs.length > 1) return `同时改变了${names.join('、')}，无法分辨单个条件的影响。还原上一轮再试。`
  const direction = (a, b) => (Math.abs(a - b) < 1e-8 ? '不变' : a > b ? '增大' : '减小')
  return (
    `只改变了${names[0]}。${def.label}${direction(last.a, prev.a)}，${def.other}${direction(last.b, prev.b)}。` +
    (diffs[0] === def.change ? def.insight : '')
  )
}
export function csv(id, rows) {
  const d = stations[id],
    cols = [
      '轮次',
      ...d.variables.map(([, name, , , u]) => name + ' (' + u + ')'),
      d.label + '预估 (' + d.unit + ')',
      d.label + ' (' + d.unit + ')',
      d.other + ' (' + d.otherUnit + ')',
      '预估相对偏差 (%)',
    ]
  return (
    '\ufeff' +
    [
      cols,
      ...rows.map((r, i) => [
        i + 1,
        ...d.variables.map(([k]) => r.v[k]),
        r.prediction ?? '',
        fixed(r.a, 4),
        fixed(r.b, 4),
        r.error === null ? '' : fixed(r.error),
      ]),
    ]
      .map((row) => row.join(','))
      .join('\r\n')
  )
}

// A simulated zero offset is distinct from the learner's estimation error.
export function calibrate(value, offset) {
  const reading = Number((value + offset).toFixed(2))
  return { reading, corrected: Number((reading - offset).toFixed(2)), bias: (100 * offset) / value }
}
