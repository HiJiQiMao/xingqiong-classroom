// Suggested learning stages for discovery, independent of any publisher's table of contents.
export const learning = {
  redox: ['初中 高中', '氧化还原反应', '氧化剂 还原剂 化合价 锌片 置换反应 硫酸铜 电子转移 得失电子'],
  earth: ['初中 高中', '地球运动', '昼夜 时差 季节 公转 晨昏线'],
  planets: ['小学 初中 高中', '天体系统', '地月 太阳系 行星 卫星 圆轨道 轨道周期 线速度'],
  molecules: ['高中', '物质结构', '分子空间构型 键角 共价键'],
  dna: ['高中', '遗传的物质基础', '脱氧核糖核酸 碱基 配对'],
  projectile: ['高中', '运动的分解', '平抛 斜抛 射程 落地时间 重力'],
  pendulum: ['高中', '机械振动', '摆长 重力 周期 简谐运动'],
  waves: ['高中', '机械波', '横波 纵波 驻波 波长 叠加'],
  solid: ['初中 高中', '空间几何', '旋转体 圆柱 圆锥 母线'],
  english: ['小学 初中', '方位表达', '空间 介词 above between 位置'],
  lever: ['小学 初中', '简单机械', '杠杆 支点 力臂 平衡 力矩'],
  spring: ['初中 高中', '弹力', '胡克定律 劲度系数 伸长'],
  ohm: ['初中 高中', '电路', '欧姆定律 电流 电压 电阻 功率 串联电路 分压'],
  float: ['初中', '浮力', '阿基米德 排液 密度'],
  mirror: ['初中', '光的反射', '法线 反射角 入射角 平面镜'],
  bend: ['初中 高中', '光的折射', '介质 折射率 临界角 全反射'],
  heat: ['初中', '内能', '比热容 热量 温升'],
  pressure: ['初中', '液体压强', '深度 液体 密度 表压'],
  parabola: ['初中 高中', '二次函数', '抛物线 顶点 对称轴 平移'],
  trig: ['高中', '三角函数', '单位圆 正弦 余弦 投影'],
  pyth: ['初中', '直角三角形', '勾股定理 斜边 面积'],
  slope: ['初中 高中', '直线图象', '一次函数 斜率 截距 坐标'],
  chance: ['小学 初中 高中', '概率与统计', '随机 转盘 频率 扇区 样本'],
  dilute: ['初中', '溶液浓度', '稀释 质量分数 溶质'],
  gas: ['高中', '气体状态', '等温 玻意耳 体积 压强 理想气体'],
  saturate: ['初中', '溶解度', '饱和 析出 溶剂'],
  pulse: ['初中 高中', '人体循环', '心率 心脏 每搏输出量'],
  energy: ['初中 高中', '生态系统', '食物链 营养级 传递效率'],
  shadow: ['小学 初中 高中', '太阳与地面', '日影 高度角 正午 正切'],
  contour: ['初中 高中', '地图阅读', '等高线 坡度 地形 剖面'],
  clock: ['小学 初中', '时间表达', '钟表 分针 时刻 past to quarter half'],
}
export function topicsFor(c) {
  return [
    c.title,
    c.unit,
    c.subject,
    ...learning[c.id],
    ...c.scenes.flatMap((z) => [z.name, z.guide, z.question]),
  ]
    .join(' ')
    .toLowerCase()
}
export function profile(courses, answers) {
  const all = courses.flatMap((c) =>
    c.scenes.map((z, index) => {
      const k = c.id + '-' + index
      return { id: c.id, index, subject: c.subject, title: c.title, name: z.name, ...(answers[k] || {}) }
    }),
  )
  const counts = (list) => {
    const attempts = list.reduce((a, r) => a + (r.total || 0), 0),
      correct = list.reduce((a, r) => a + (r.correct || 0), 0)
    return {
      total: list.length,
      seen: list.filter((r) => r.total).length,
      pending: list.filter((r) => r.pending).length,
      attempts,
      correct,
      rate: attempts ? Math.round((100 * correct) / attempts) : null,
    }
  }
  const subjects = [...new Set(courses.map((c) => c.subject))].map((subject) => ({
    subject,
    ...counts(all.filter((q) => q.subject === subject)),
  }))
  const revisit = all
    .filter((q) => q.pending || q.total > q.correct)
    .sort(
      (x, y) =>
        Number(!!y.pending) - Number(!!x.pending) ||
        y.total - y.correct - (x.total - x.correct) ||
        x.correct / x.total - y.correct / y.total,
    )
  return { summary: counts(all), subjects, revisit }
}
export function showProgress(courses, answers, { show, modal, go, quiz, back, race, collect }) {
  const { summary: s, subjects, revisit } = profile(courses, answers)
  const metric = (v, name) => `<div><b>${v}</b><small>${name}</small></div>`
  const items = revisit.slice(0, 10)
  show(
    '学情分析',
    `<article class="journal diagnosis"><div class="planDesk"><button data-profile="collect">批量回收单课答卷</button></div><small>当前设备的累计答题记录。随堂题每次作答计一次，分组竞答每题全组都正确才计一次通过。</small>
 <div class="classStats">${metric(s.seen + ' / ' + s.total, '已练题目')}${metric(s.attempts, '答题次数')}${metric(s.rate === null ? '—' : s.rate + '%', '通过率')}${metric(s.pending, '待订正')}</div>
 <div class="progressGrid">${subjects.map((r) => `<div><b>${r.subject}</b><span>已练 ${r.seen}/${r.total}　待订正 ${r.pending}</span><div><i style="width:${r.rate || 0}%"></i></div><strong>${r.rate === null ? '未练习' : r.rate + '%'}</strong></div>`).join('')}</div>
 <h3>建议复习</h3><p>优先列出待订正的题目，再按答错次数列出已订正题目，最多 10 题。点一行重新作答。</p>
 <div class="logRows">${items.map((r, i) => `<button data-revisit="${i}"><small>${r.subject}</small><div><strong>${r.title} · ${r.name}</strong><p>${learning[r.id][1]}　答对 ${r.correct} / ${r.total} 次</p></div><b>${r.pending ? '订正' : '复练'} ›</b></button>`).join('') || '<p>目前没有错题，可从场景的随堂测验开始。</p>'}</div>
 <div class="raceActions"><button data-profile="back">返回记录</button>${items.length ? '<button class="primary" data-profile="race">复习竞答</button>' : ''}</div></article>`,
    true,
  )
  modal.querySelector('.diagnosis').onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    const { revisit, profile } = b.dataset
    if (profile === 'collect') return collect()
    if (profile === 'back') back()
    else if (profile === 'race') race(items.map(({ id, index }) => ({ id, index })))
    else if (revisit != null) {
      const q = items[+revisit]
      modal.close()
      go(
        courses.find((c) => c.id === q.id),
        q.index,
      )
      quiz()
    }
  }
}
