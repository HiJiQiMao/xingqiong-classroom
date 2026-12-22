import { getCourse, keyOf, lesson } from './arena.js'
import { downloadText } from './offline.js'
// A receipt is generated per opening, not an identity. Ignore all client-supplied totals.
export function scoreSheets(payloads) {
  const accepted = new Map()
  let invalid = 0,
    repeated = 0
  for (const v of payloads) {
    const c = getCourse({ id: v?.course })
    if (
      !c ||
      v?.format !== 'orbit-response-1' ||
      typeof v.receipt !== 'string' ||
      !/^[-a-z0-9]{6,70}$/i.test(v.receipt) ||
      !Array.isArray(v.results) ||
      !v.results.length ||
      v.results.length > c.scenes.length ||
      v.results.some(
        (q) => !Number.isInteger(q?.index) || !c.scenes[q.index] || ![0, 1, 2].includes(q.choice),
      ) ||
      new Set(v.results.map((q) => q.index)).size !== v.results.length
    ) {
      invalid++
      continue
    }
    const key = c.id + '/' + v.receipt
    if (accepted.has(key)) {
      repeated++
      if (accepted.get(key).results.length >= v.results.length) continue
    }
    accepted.set(key, v)
  }
  const table = new Map()
  let total = 0,
    correct = 0
  for (const v of accepted.values())
    for (const r of v.results) {
      const row = { id: v.course, index: r.index },
        key = keyOf(row)
      const tally = table.get(key) ?? { ...row, total: 0, correct: 0 }
      table.set(key, tally)
      tally.total++
      total++
      if (!r.choice) {
        tally.correct++
        correct++
      }
    }
  return {
    count: accepted.size,
    invalid,
    repeated,
    total,
    correct,
    items: [...table.values()].sort(
      (a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total,
    ),
  }
}
export function collect({ show, modal, back, plan }) {
  let batch = []
  function display() {
    const { count, invalid, repeated, total, correct, items } = scoreSheets(batch),
      review = items
        .filter((x) => x.total > x.correct)
        .slice(0, 10)
        .map(({ id, index }) => ({ id, index }))
    show(
      '离线答卷汇总',
      `<article class="journal diagnosis"><p>让学生在独立单课中点「导出答卷」，收齐 JSON 后一起选入。只看每道题第一次选择，不记录姓名。重新打开单课会生成新编号，份数按编号统计。</p>
  <div class="planDesk"><input type="file" multiple hidden accept=".json,application/json" id="sheets"><button data-sheet="pick">＋ 批量导入答卷</button>${items.length ? '<button data-sheet="csv">保存汇总表</button>' : ''}${review.length ? '<button data-sheet="review">生成薄弱题课单</button>' : ''}<button data-sheet="back">返回学情</button></div>
  <div class="classStats"><div><b>${count}</b><small>有效答卷</small></div><div><b>${total}</b><small>首答次数</small></div><div><b>${total ? Math.round((100 * correct) / total) + '%' : '—'}</b><small>首答正确率</small></div><div><b>${review.length}</b><small>建议回练站数</small></div></div>
  <small>重复 ${repeated} 份，仅保留答题较多的一份。无效 ${invalid} 份。数据仅供本次汇总，退出后不会写入本机个人成绩。</small>
  <div class="logRows">${items.map((x) => `<div class="sheetRow"><span>${getCourse(x).title}　/　${lesson(x).name}</span><b>${x.correct} / ${x.total} 正确</b></div>`).join('')}</div></article>`,
      true,
    )
    const file = modal.querySelector('#sheets')
    file.onchange = async () => {
      const fresh = []
      for (const f of file.files) {
        try {
          fresh.push(f.size <= 16000 ? JSON.parse(await f.text()) : null)
        } catch {
          fresh.push(null)
        }
      }
      if (modal.open && file.isConnected) {
        batch = batch.concat(fresh)
        display()
      }
    }
    modal.querySelector('.diagnosis').onclick = (e) => {
      switch (e.target.closest('button')?.dataset.sheet) {
        case 'pick':
          return file.click()
        case 'back':
          return back()
        case 'review':
          return plan.replace({ title: '首答薄弱题回练', rows: review, live: false })
        case 'csv':
          return downloadText(
            '\ufeff主题,场景,回答次数,首次答对,首次答错\r\n' +
              items
                .map((x) =>
                  [getCourse(x).title, lesson(x).name, x.total, x.correct, x.total - x.correct].join(
                    ',',
                  ),
                )
                .join('\r\n'),
            '星穹课堂-首答汇总.csv',
            'text/csv',
          )
      }
    }
  }
  display()
}
