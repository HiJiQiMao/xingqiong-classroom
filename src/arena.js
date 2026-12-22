import { choices } from './questions.js'
import { courses } from './courses.js'
const colors = ['#0068c9', '#935400', '#087458', '#7140b3', '#b02b58', '#4854aa']
const names = ['蓝鲸', '金鹰', '青竹', '紫藤', '蔷薇', '北辰']
export const keyOf = (q) => q.id + '-' + q.index
const all = courses.flatMap((c) => c.scenes.map((_, index) => ({ id: c.id, index })))
export const getCourse = (q) => courses.find((c) => c.id === q.id)
export const lesson = (q) => getCourse(q).scenes[q.index]
function shuffle(items) {
  let arr = items.slice()
  for (let i = arr.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
export function scoreRound(a) {
  return a.scores.map((v, i) => v + (a.votes[i] === 0 ? 100 : 0))
}
export function installArena({ show, modal, state, read, save, mistakes, grade, go, toast }) {
  let route = [],
    routeName = '课单竞答'
  let match = read('v2-match', null),
    n = read('v2-count', 3),
    scope = 'this'
  const q = (s) => modal.querySelector(s),
    button = (id, label, cls = '') => `<button class="${cls}" data-match="${id}">${label}</button>`
  const hall = (title, html) => {
    show(title, `<article class="arena">${html}</article>`, true)
    modal.classList.add('arenaModal')
  }
  const valid = (a) =>
    a &&
    a.deck?.length &&
    a.deck.every((z) => getCourse(z) && lesson(z)) &&
    a.at >= 0 &&
    a.at < a.deck.length
  if (!valid(match)) match = null
  const wrongList = () => all.filter((i) => mistakes[keyOf(i)]?.pending)
  function pool(mode) {
    return mode === 'plan'
      ? route
      : mode === 'this'
        ? all.filter((i) => i.id === state.course.id)
        : mode === 'subject'
          ? all.filter((i) => getCourse(i).subject === state.course.subject)
          : mode === 'retry'
            ? wrongList()
            : all
  }
  function setup() {
    const modes = [
      ['this', '这堂课', state.course.title],
      ['subject', state.course.subject + '挑战', '同学科混合'],
      ['mix', '全科挑战', '跨学科随机'],
      ['retry', '错题再战', '尚未订正'],
    ]
    if (route.length)
      modes.unshift([
        'plan',
        routeName,
        routeName === '复习竞答' ? '只考建议复习的题目' : '只考课单中的场景',
      ])
    if (!pool(scope).length) scope = 'this'
    hall(
      '分组竞答',
      `<div class="raceIntro"><div><small>同屏对决 · 每题 100 分</small><h3>先讨论，再一起揭晓</h3><p>各组轮流点选，答案自动遮住。所有组都提交后，由老师揭晓。答对加分，答错进入错题本。</p></div><div class="orbits"><b>${n}</b> 组</div></div>
   <div class="teamselect"><strong>参赛组数</strong>${[2, 3, 4, 5, 6].map((j) => button('n' + j, j + ' 组', j === n ? 'picked' : '')).join('')}</div>
   <div class="scopes">${modes.map(([id, label, desc]) => `<button ${!pool(id).length ? 'disabled' : ''} data-match="m${id}" class="${id === scope ? 'picked' : ''}"><strong>${label}</strong><small>${desc} · ${Math.min(10, pool(id).length)} 题</small></button>`).join('')}</div>
   <div class="raceActions">${button('start', '开始竞答', 'primary')}</div>`,
    )
    q('.arena').onclick = (e) => {
      const id = e.target.closest('[data-match]')?.dataset.match
      if (!id) return
      if (id[0] === 'n') {
        n = +id[1]
        save('v2-count', n)
        setup()
      } else if (id[0] === 'm') {
        scope = id.slice(1)
        setup()
      } else if (id === 'start') start(shuffle(pool(scope)).slice(0, 10))
    }
  }
  function start(deck) {
    match = { n, deck, at: 0, scores: Array(n).fill(0), history: [], phase: 'play' }
    next()
  }
  function next() {
    match.votes = Array(match.n).fill(null)
    match.order = shuffle([0, 1, 2])
    match.phase = 'play'
    render()
  }
  function render() {
    save('v2-match', match)
    if (match.phase === 'end') return finish()
    const { deck, at, scores, order, votes, phase } = match,
      z = deck[at],
      scene = lesson(z),
      reveal = phase === 'reveal',
      answers = choices[z.id][z.index],
      ready = votes.every((i) => i !== null)
    const letters = 'ABC'
    hall(
      `分组竞答 <small>第 ${at + 1} / ${deck.length} 题</small>`,
      `<div class="raceLine"><i style="width:${(100 * (at + (reveal ? 1 : 0))) / deck.length}%"></i></div><div class="arenaQuestion"><small>${getCourse(z).subject}　/　${scene.name}</small><h3>${scene.question}</h3></div>
  <div class="answerKey">${order.map((idx, j) => `<div class="${reveal && idx === 0 ? 'hit' : ''}"><b>${letters[j]}${reveal && idx===0 ? ' ✓' : ''}</b>${answers[idx]}</div>`).join('')}</div>
  <div class="raceGrid">${scores.map((v, i) => `<div class="racer" style="--team:${colors[i]}"><div class="racerName"><strong>${names[i]}组</strong><span>${v} 分</span></div><div class="raceBar"><i style="width:${v / deck.length}%"></i></div><div class="votes">${reveal ? `<strong class="${votes[i] === 0 ? 'right' : 'miss'}">${letters[order.indexOf(votes[i])]}　${votes[i] === 0 ? '答对 +100' : '待订正'}</strong>` : votes[i] === null ? order.map((_, j) => button('v' + i + j, letters[j])).join('') : button('u' + i, '已提交 · 改选', 'sealed')}</div></div>`).join('')}</div>
  ${reveal ? `<p class="explain">${scene.answer}</p>` : ''}
  <div class="raceActions">${button('exit', '结束本局')}<span>${reveal ? '本题 ' + votes.filter((v) => v === 0).length + ' 组答对' : votes.filter((v) => v !== null).length + ' / ' + match.n + ' 组已提交'}</span>${reveal ? button('next', at === deck.length - 1 ? '查看结果' : '下一题', 'primary') : `<button data-match="reveal" class="primary" ${ready ? '' : 'disabled'}>揭晓答案</button>`}</div>`,
    )
    q('.arena').onclick = (e) => {
      const k = e.target.closest('[data-match]')?.dataset.match
      if (!k) return
      if (k === 'exit') {
        if (confirm('结束本局？已揭晓的题目会保留在结果中。')) {
          match.phase = 'end'
          render()
        }
        return
      }
      if (k === 'next' && reveal) {
        if (at + 1 === deck.length) {
          match.phase = 'end'
          render()
        } else {
          match.at++
          next()
        }
        return
      }
      if (reveal) return
      if (k[0] === 'v') votes[+k[1]] = order[+k[2]]
      if (k[0] === 'u') votes[+k[1]] = null
      if (k === 'reveal' && ready) {
        match.scores = scoreRound(match)
        match.phase = 'reveal'
        match.history.push({ ...z, votes: [...votes] })
        grade(
          z,
          votes.every((v) => v === 0),
        )
      }
      render()
    }
  }
  function finish() {
    const { scores, history } = match
    const rank = scores.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s)
    const errors = history.filter((z) => z.votes.some((j) => j !== 0))
    const winner = rank
      .filter((r) => r.s === rank[0].s)
      .map((r) => names[r.i] + '组')
      .join('、')
    hall(
      '本局成绩',
      `<div class="arenaQuestion"><small>完成 ${history.length} 题 · ${errors.length} 题需要回看</small><h3>${rank[0].s ? winner + (rank[1]?.s === rank[0].s ? ' 并列第一' : ' 夺冠') : '下一轮再接再厉'}</h3></div><div class="podium">${rank.map(({ s, i }) => `<div style="--team:${colors[i]}"><b>${names[i]}组</b><i style="width:${s / Math.max(1, history.length)}%"></i><strong>${s} 分</strong></div>`).join('')}</div>${errors.length ? '<p>点题目回到对应场景，重新验证。</p>' : ''}${errors.map((z, i) => button('q' + i, lesson(z).question + '　›', 'errorLink')).join('')}<div class="raceActions">${history.length ? button('csv', '导出成绩') : ''}${errors.length ? button('rematch', '只练错题') : ''}${button('new', '新的一局', 'primary')}</div>`,
    )
    q('.arena').onclick = (e) => {
      const k = e.target.closest('[data-match]')?.dataset.match
      if (!k) return
      if (k === 'new') {
        match = null
        save('v2-match', null)
        setup()
      }
      if (k === 'rematch') {
        n = match.n
        start(errors.map(({ id, index }) => ({ id, index })))
      }
      if (k[0] === 'q') {
        const z = errors[+k.slice(1)]
        modal.close()
        go(getCourse(z), z.index)
      }
      if (k === 'csv') {
        const lines = [
          ['小组', '得分', ...history.map((z) => lesson(z).question)],
          ...scores.map((v, i) => [
            names[i] + '组',
            v,
            ...history.map((z) => (z.votes[i] === 0 ? '正确' : '待订正')),
          ]),
        ]
        const a = document.createElement('a')
        a.download = '星穹课堂-竞答成绩.csv'
        a.href =
          'data:text/csv;charset=utf-8,' +
          encodeURIComponent(
            '\ufeff' +
              lines
                .map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(','))
                .join('\r\n'),
          )
        a.click()
      }
    }
  }
  return (rows, name = '课单竞答') => {
    if (rows?.length) {
      if (match && match.phase !== 'end' && !confirm('开始' + name + '会结束未完成的比赛，继续吗？'))
        return
      routeName = name
      route = rows.slice()
      scope = 'plan'
      match = null
      save('v2-match', null)
    } else if (!match) {
      route = []
      scope = 'this'
    }
    match ? render() : setup()
  }
}
