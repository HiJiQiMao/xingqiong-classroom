import { initialValues, solve, stations, fixed, refraction } from './physics3.js'

// Each walk-through changes just one condition. Its transient state never enters the learner's log.
const prompts = {
  planets: [
    'altitude',
    400,
    2000,
    '同样绕地球飞行，哪颗卫星先绕完一周？',
    ['低轨卫星', '高轨卫星', '同时完成'],
    0,
    '比较高度，别把卫星到地心的距离当作高度。',
    '高轨的路程更长，速度也更小。试着用「双星对照」让它们同时出发。',
  ],
  projectile: [
    'v',
    2,
    4.7,
    '从同一高度水平飞出，哪个球在空中停留更久？',
    ['初速度小的', '初速度大的', '时间相同'],
    2,
    '注意蓝球的竖直位置，记录每次落地的时刻。',
    '两个球的竖直运动相同。初速增大，金球在相同时间内飞得更远。',
  ],
  lever: [
    'b',
    3,
    6,
    '左端 3 N 挂在 4 cm 处。右端 2 N 应挂在哪儿才能平衡？',
    ['3 cm', '6 cm', '都不能平衡'],
    1,
    '比较两侧力矩，观察横梁松开后往哪边转。',
    '用 2 N 乘以 6 cm，得到 12 N·cm，正好和左边相等。',
  ],
  pendulum: [
    'mass',
    100,
    500,
    '摆长不变，质量变为五倍，五周期用时怎样变化？',
    ['变长', '变短', '不变'],
    2,
    '数一数立柱旁亮起的灯，比较五次往返的总用时。',
    '在这个小角度理想模型里，周期只与摆长和当地重力加速度有关。',
  ],
  bend: [
    'angle',
    41,
    42,
    '玻璃的折射率是 1.50。哪次能看到全反射？',
    ['仅 41°', '仅 42°', '两次都能'],
    1,
    '观察蓝色折射光有没有进入空气。入射角从法线量起。',
    '临界角约为 41.81°。入射角只增大了 1°，却越过了全反射的边界。',
  ],
  ohm: [
    'r2',
    0,
    20,
    '电源保持 9 V，再串联一个 20 Ω 电阻，电流会怎样？',
    ['减小', '增大', '不变'],
    0,
    '比较电流表的读数，检查两段电压之和。',
    '总电阻从 10 Ω 增至 30 Ω，电流由 0.90 A 降到 0.30 A。串联的各段电压相加等于电源电压。',
  ],
}
export function guideFor(id) {
  const [key, start, finish, question, choices, correct, tip, conclusion] = prompts[id],
    d = stations[id]
  const [, label, , , unit] = d.variables.find(([k]) => k === key)
  const runs = [start, finish].map((x) => {
    const v = { ...initialValues(id), [key]: x },
      r = solve(id, v)
    const result =
      id === 'bend'
        ? refraction(v) === null
          ? '发生全反射'
          : `折射角 ${fixed(refraction(v), 1)}°`
        : `${d.label} ${fixed(r.a)} ${d.unit}　${d.other} ${fixed(r.b)} ${d.otherUnit}`
    return { v, label: `${label} ${x} ${unit}`, result }
  })
  return { runs, question, choices, correct, tip, conclusion }
}
export function tutorView({ card, step, pick }, completed) {
  const { runs, question, choices, correct, tip, conclusion } = card,
    past = step === 3
  const content =
    step === 0
      ? `<h3>${question}</h3><p>请先预测，再做两轮对照。</p><div class="picks">${choices.map((v, i) => `<button data-pick="${i}" aria-pressed="${pick === i}"><b>${'ABC'[i]}</b>${v}</button>`).join('')}</div>`
      : `<h3>${past ? question : runs[step - 1].label}</h3><p>${past ? (pick === correct ? '预测正确。' : '再看两轮读数。') + '答案是「' + choices[correct] + '」。' + conclusion : tip}</p>
 ${runs.map((run, i) => (step > i ? `<div class="teachValue"><strong>${'AB'[i]}　${run.label}</strong><span>${step > i + 1 || completed ? run.result : '观察装置，等待本轮结束…'}</span></div>` : '')).join('')}`
  return `<div class="tutorTitle"><b>带练演示</b><button data-lab="endTour">退出带练</button></div><div class="tutorSteps">${['预测', '实验 A', '实验 B', '讲解'].map((v, k) => `<span class="${k <= step ? 'passed' : ''}">${v}</span>`).join('')}</div><div class="tutorBody">${content}</div><div class="tutorFoot"><small>临时演示，退出后恢复原现场</small><div>${step ? '<button data-lab="prevTour">上一步</button>' : ''}<button class="labPrimary" data-lab="nextTour" ${!step && pick === null ? 'disabled' : ''}>${!step ? '开始实验 A' : past ? '回到实验' : !completed ? '查看本轮结果' : step === 1 ? '开始实验 B' : '揭晓答案'}</button></div></div>`
}
