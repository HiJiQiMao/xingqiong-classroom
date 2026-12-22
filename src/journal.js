import { courses } from './courses.js'
import { reading, fmt } from './measure.js'
import { keyOf, lesson, getCourse } from './arena.js'
export function createLog({
  s,
  modal,
  show,
  read,
  save,
  toast,
  go,
  take,
  restore,
  controls,
  comparisonImage,
  liveResult,
  quiz,
}) {
  const book = read('v2-book', {}),
    mistakes = read('v2-answers', {}),
    summary = read('v2-history', {})
  const current = () => ({ id: s.course.id, index: s.index })
  const id = () => keyOf(current()),
    get = () => book[id()] || {},
    check = (q) => summary[keyOf(q)]?.solved
  const pool = courses.flatMap((c) => c.scenes.map((_, index) => ({ id: c.id, index })))
  const recent = () =>
    pool.filter((z) => summary[keyOf(z)]).sort((a, b) => summary[keyOf(b)].date - summary[keyOf(a)].date)
  function visit() {
    summary[id()] = { ...summary[id()], date: Date.now() }
    save('v2-history', summary)
    save('v2-last', current())
  }
  function grade(q, ok) {
    const k = keyOf(q),
      old = mistakes[k]
    mistakes[k] = {
      pending: !ok,
      total: (old?.total || 0) + 1,
      correct: (old?.correct || 0) + Number(ok),
    }
    save('v2-answers', mistakes)
  }
  function sync() {
    const b = document.querySelector('[data-do="compare"]'),
      pairs = get()
    b.querySelector('span').textContent = pairs.A ? (pairs.B ? '查看对比' : '记录 B') : '记录 A'
    b.title = '记录当前读数，再调参数做对比'
    document.querySelector('#challenge').hidden = !s.course.instrument
    document.querySelector('#challenge').textContent = check(current()) ? '已达标 · 复验' : '验证目标'
  }
  function record(slot) {
    const snap = structuredClone(take())
    const row = {
      ...snap,
      control: controls()[0],
      unit: controls()[5],
      numbers: s.course.instrument
        ? reading(s.course.id, s.course.scenes[s.index].setting, s.param)
        : liveResult(),
    }
    book[id()] = { ...get(), [slot]: row }
    save('v2-book', book)
    sync()
  }
  function compare(force = false) {
    let p = get()
    if (!force && !p.A) {
      record('A')
      toast('已记录 A，调整参数后再点「记录 B」')
      return
    }
    if (!force && !p.B) record('B')
    p = get()
    const card = (slot) => {
      const x = p[slot]
      return `<div class="reading"><small>记录 ${slot}</small>${x ? `<img class="compareShot" src="${comparisonImage(x)}" alt="记录 ${slot} 的实验画面"><h3>${x.control}　${x.param}${x.unit}</h3><p>${x.numbers ? x.numbers.slice(0, 2).join('　') : '进度 ' + fmt(x.progress * 100, 1) + '%'}</p><p>${x.numbers ? x.numbers[2] : '播放速度 ' + x.speed + '×'} · ${x.ink.length} 笔批注</p><button data-restore="${slot}">还原 ${slot} 现场</button>` : '<p>还没有记录</p>'}<button data-record="${slot}">${x ? '替换' : '记录'} ${slot}</button></div>`
    }
    const diff = p.A && p.B ? p.B.param - p.A.param : null
    show(
      '对照实验',
      `<article class="journal"><small>${s.course.title}　/　${lesson(current()).name}</small><div class="pair">${card('A')}${card('B')}</div><p>${diff === null ? '改变一个条件，再记录另一组。' : `${p.A.control}变化量　${diff > 0 ? '+' : ''}${fmt(diff, 4)}${p.A.unit}　·　${lesson(current()).question}`}</p><div class="raceActions"><button data-log="book">课堂记录</button>${p.A && p.B ? '<button data-log="image">导出对照图</button>' : ''}<button data-log="again" class="primary">继续实验</button></div></article>`,
      true,
    )
    modal.querySelector('.journal').onclick = (e) => {
      const d = e.target.closest('button')?.dataset
      if (!d) return
      if (d.restore) {
        modal.close()
        restore(p[d.restore])
        toast('已还原记录 ' + d.restore)
      } else if (d.record) {
        record(d.record)
        compare(true)
      } else if (d.log === 'book') dashboard()
      else if (d.log === 'image') exportPair(p)
      else modal.close()
    }
  }
  async function exportPair(pair) {
    const shots = [...modal.querySelectorAll('.compareShot')]
    const item = lesson(current()),
      subject = s.course.title
    if (shots.length !== 2) return
    try {
      await Promise.all(shots.map((el) => el.decode()))
      const canvas = document.createElement('canvas')
      canvas.width = 3360
      canvas.height = 1696
      const g = canvas.getContext('2d')
      g.scale(2,2)
      const text = (label, x, y, size, color, width, weight = 600) => {
        g.fillStyle = color
        g.font = `${weight} ${size}px "Microsoft YaHei", sans-serif`
        g.fillText(label, x, y, width)
      }
      const bg = g.createLinearGradient(0, 0, 1550, 800)
      bg.addColorStop(0, '#142943')
      bg.addColorStop(1, '#080f20')
      g.fillStyle = bg
      g.fillRect(0, 0, 1680, 848)
      text(subject + '   /   ' + item.name, 44, 72, 37, '#ecf3ff', 1230)
      text('星穹课堂   ·   对照实验', 1350, 68, 26, '#97aed6', 285)
      for (const [i, slot] of ['A', 'B'].entries()) {
        const x = 40 + i * 818,
          r = pair[slot],
          color = i ? '#ffd276' : '#62e2d0'
        g.fillStyle = '#0b1427'
        g.beginPath()
        g.roundRect(x, 111, 782, 590, 22)
        g.fill()
        text(slot + '   /   ' + r.control + '  ' + r.param + r.unit, x + 25, 166, 29, color, 730)
        g.drawImage(shots[i], x + 11, 193, 760, 380)
        text(
          r.numbers ? r.numbers.slice(0, 2).join('   ') : '演示进度   ' + fmt(r.progress * 100, 1) + '%',
          x + 25,
          627,
          30,
          '#eff6ff',
          730,
        )
        text(
          r.numbers ? r.numbers[2] : '播放速度   ' + r.speed + '×',
          x + 25,
          671,
          24,
          '#acc4e2',
          730,
          500,
        )
      }
      const diff = pair.B.param - pair.A.param
      text(
        pair.A.control + '变化量   ' + (diff > 0 ? '+' : '') + fmt(diff, 4) + pair.A.unit,
        46,
        760,
        23,
        '#7bd6ff',
        1590,
      )
      text('课堂追问    ' + item.question, 46, 809, 27, '#edf3ff', 1590)
      const a = document.createElement('a')
      a.download = '星穹课堂-' + item.name + '-对照实验.png'
      a.href = canvas.toDataURL('image/png')
      a.click()
    } catch {
      toast('对照图生成失败，请重新打开对照实验后再试')
    }
  }
  function verify() {
    const scene = lesson(current())
    if (!s.course.instrument) return
    const delta = scene.target - s.param
    if (Math.abs(delta) < 1e-6) {
      summary[id()].solved = true
      save('v2-history', summary)
      sync()
      toast('验证通过！点「记录」留住这次读数。')
      return
    }
    toast(
      `再试试 · ${controls()[0]}需要${delta > 0 ? '增大' : '减小'}${Math.abs(delta) <= controls()[3] * 2 ? '一点' : ''}`,
    )
  }
  function dashboard(tab = 'recent') {
    const seen = recent(),
      wrong = pool.filter((q) => mistakes[keyOf(q)]?.pending),
      completed = seen.filter(check),
      measured = pool.filter((q) => book[keyOf(q)]?.A || book[keyOf(q)]?.B)
    const rows = { recent: seen, error: wrong, pairs: measured, done: completed }[tab]
    const views = [
      ['recent', '最近上课', seen.length],
      ['pairs', '实验对照', measured.length],
      ['done', '实验达标', completed.length],
      ['error', '错题订正', wrong.length],
    ]
    show(
      '课堂记录',
      `<article class="journal"><small>本机保存 · ${new Set(seen.map((q) => q.id)).size} / ${courses.length} 个主题 · 已看 ${seen.length} / ${pool.length} 个场景</small><div class="logTabs">${views.map(([k, n, v]) => `<button class="${k === tab ? 'picked' : ''}" data-tab="${k}">${n} ${v}</button>`).join('')}</div><div class="logRows">${
        rows
          .map(
            (q, i) =>
              `<button data-recall="${i}"><small>${getCourse(q).subject}</small><div><strong>${getCourse(q).title} · ${lesson(q).name}</strong><p>${
                tab === 'error'
                  ? lesson(q).question
                  : tab === 'pairs'
                    ? ['A', 'B']
                        .map((l) => {
                          let d = book[keyOf(q)][l]
                          return d ? l + ' · ' + d.control + ' ' + d.param + d.unit : ''
                        })
                        .join('　')
                    : lesson(q).guide
              }</p></div><b>${tab === 'error' ? '重答' : tab === 'pairs' ? '比较' : '回看'} ›</b></button>`,
          )
          .join('') ||
        '<p class="empty">' +
          ({
            error: '没有待订正的题目。',
            pairs: '在场景中点「记录 A」，调整参数后再记 B。',
            done: '进入实验台，拖动金色圆点后点「验证目标」。',
          }[tab] || '暂无记录') +
          '</p>'
      }</div><div class="raceActions"><button data-do="progress">学情分析</button><button data-download>导出实验报告</button><button data-do="arena" class="primary">分组竞答</button></div></article>`,
      true,
    )
    modal.querySelector('.journal').onclick = (e) => {
      const d = e.target.closest('button')?.dataset
      if (!d) return
      if (d.tab) dashboard(d.tab)
      else if (d.recall != null) {
        const z = rows[+d.recall]
        modal.close()
        go(getCourse(z), z.index)
        if (tab === 'pairs') compare(true)
        if (tab === 'error') quiz()
      } else if (d.download != null) report()
    }
  }
  function report() {
    const notes = read('notes', {})
    const lines = ['星穹课堂 12.0　实验报告', new Date().toLocaleString('zh-CN')]
    for (const q of recent()) {
      const k = keyOf(q)
      lines.push('', getCourse(q).title + ' / ' + lesson(q).name, lesson(q).guide)
      for (const tag of ['A', 'B']) {
        const r = book[k]?.[tag]
        if (r)
          lines.push(
            tag +
              '　' +
              r.control +
              ' ' +
              r.param +
              r.unit +
              '　' +
              (r.numbers || ['演示进度 ' + fmt(r.progress * 100, 1) + '%']).join('　'),
          )
      }
      if (check(q)) lines.push('实验达标')
      if (mistakes[k])
        lines.push(
          '答对 ' +
            mistakes[k].correct +
            ' / ' +
            mistakes[k].total +
            (mistakes[k].pending ? '　待订正' : ''),
        )
      if (notes[k]) lines.push('课堂笔记　' + notes[k])
      lines.push(lesson(q).question, lesson(q).answer)
    }
    const url = URL.createObjectURL(
      new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/plain;charset=utf-8' }),
    )
    const a = document.createElement('a')
    a.download = '星穹课堂-实验报告.txt'
    a.href = url
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1500)
  }
  return {
    visit,
    sync,
    dashboard,
    grade,
    mistakes,
    verify,
    compare,
    check,
    current,
    pair: (k) => book[k],
  }
}
