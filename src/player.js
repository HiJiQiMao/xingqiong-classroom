// A single topic runs without the classroom shell, a network connection or its storage.
export function play(createSurface, attachRig) {
  const $ = (q) => document.getElementById(q)
  const { course, questions, start, textures, daylight } = JSON.parse($('lesson').textContent)
  window.textures = textures
  if (daylight) window.media = { 'daylab.webp': daylight }
  const s = { course },
    answers = new Map(),
    firstAnswers = new Map()
  const receipt =
    crypto.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
  const processLabel =
    course.id === 'redox'
      ? '反应'
      : course.id === 'dilute'
        ? '加水'
        : course.id === 'saturate'
          ? '加料'
          : ''
  let demo = false
  function finishPour() {
    demo = false
    s.pouring = false
    $('process').textContent = '演示' + processLabel
  }
  $('process').hidden = !processLabel
  $('process').onclick = () => {
    if (demo) {
      playState(!s.playing)
      return
    }
    demo = true
    s.progress = 0
    set(0)
    playState(true)
  }
  $('turnIn').onclick = () => {
    const results = [...firstAnswers].map(([index, choice]) => ({ index, choice }))
    const data = { format: 'orbit-response-1', course: course.id, receipt, results }
    const a = document.createElement('a')
    a.download = `星穹答卷-${course.title}-${receipt.slice(-6)}.json`
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  }
  $('turnIn').title = '只导出各题首次选择和随机答卷编号，不含姓名。重新打开课件会生成新编号。'
  function pour() {
    const goal = course.scenes[s.index].target,
      step = control[3],
      f = Math.max(0, Math.min(1, (s.progress - 0.06) / 0.84))
    s.pouring = f > 0 && f < 1
    const desired = Math.round((f * goal) / step) * step
    if (s.param !== desired) set(desired)
  }
  let raf = 0,
    time = 0,
    renderer,
    control
  function draw() {
    if (!raf && !document.hidden) raf = requestAnimationFrame(frame)
  }
  function frame(t) {
    raf = 0
    if (document.hidden || !renderer) return
    if (s.playing) {
      s.progress += (time ? Math.min(100, t - time) : 0) / 1000 / course.seconds
      if (demo) {
        s.progress = Math.min(1, s.progress)
        pour()
        if (s.progress === 1) {
          finishPour()
          playState(false)
        }
      } else s.progress %= 1
      draw()
    }
    time = t
    renderer.render()
    $('seek').value = Math.round(s.progress * 1000)
  }
  function set(v) {
    s.param = v
    $('param').value = v
    $('value').textContent = v + control[5]
    $('param').setAttribute('aria-valuetext', $('value').textContent)
    $('hint').textContent = ''
    draw()
  }
  try {
    renderer = createSurface(
      $('stage'),
      s,
      course.instrument
        ? (v) => {
            finishPour()
            set(v)
          }
        : draw,
    )
  } catch {
    $('fail').hidden = false
  }
  function playState(on) {
    s.playing = Boolean(renderer && on)
    if (demo) $('process').textContent = s.playing ? '暂停过程' : '继续过程'
    time = 0
    $('play').textContent = s.playing ? 'Ⅱ 暂停' : '▷ 播放'
    draw()
  }
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) playState(false)
  })
  const steps = $('steps')
  function update() {
    ;[...steps.children].forEach((button, i) => {
      button.classList.toggle('on', s.index === i)
      button.setAttribute('aria-current', s.index === i ? 'step' : 'false')
      button.classList.toggle('done', answers.get(i) === 0)
    })
    $('score').textContent =
      `答对 ${[...answers.values()].filter((a) => a === 0).length} / ${course.scenes.length}`
  }
  function ask() {
    const i = s.index,
      scene = course.scenes[i],
      list = $('options')
    list.replaceChildren()
    $('explanation').textContent = ''
    $('retry').hidden = true
    let order = [0, 1, 2]
    for (let k = 2; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1))
      ;[order[k], order[j]] = [order[j], order[k]]
    }
    function respond(a) {
      if (!firstAnswers.has(i)) firstAnswers.set(i, a)
      $('turnIn').disabled = false
      answers.set(i, a)
      update()
      ;[...list.children].forEach((b, j) => {
        b.disabled = true
        b.classList.toggle('right', order[j] === 0)
        b.classList.toggle('wrong', order[j] === a && a !== 0)
      })
      $('explanation').textContent = (a === 0 ? '答对了。' : `正确答案是 ${'ABC'[order.indexOf(0)]}。`) + scene.answer
      $('retry').hidden = false
    }
    order.forEach((a, j) => {
      const b = document.createElement('button')
      b.dataset.answer = a
      b.textContent = 'ABC'[j] + '　' + questions[i][a]
      b.onclick = () => respond(a)
      list.append(b)
    })
    if (answers.has(i)) respond(answers.get(i))
  }
  function visit(i) {
    finishPour()
    const c = course,
      scene = c.scenes[i]
    control = c.id === 'planets' && i === 0 ? ['显示亮度', 40, 140, 1, 100, '%'] : c.controls
    const fixed = c.id === 'projectile' && i === 0
    Object.assign(s, {
      index: i,
      progress: 0,
      param: fixed ? 0 : control[4],
      labels: true,
      layers: [
        true,
        !['earth', 'planets'].includes(c.id) || (c.id === 'earth' && i === 2),
        c.id !== 'molecules',
      ],
    })
    $('knob').hidden = fixed
    Object.assign($('param'), { min: control[1], max: control[2], step: control[3] })
    $('name').textContent = control[0]
    $('param').setAttribute('aria-label', control[0])
    set(s.param)
    $('scene').textContent = scene.name
    $('guide').textContent = scene.guide
    $('question').textContent = scene.question
    $('check').hidden = !c.instrument
    $('layers').replaceChildren()
    c.layers.forEach((text, k) => {
      const b = document.createElement('button')
      b.textContent = text
      b.classList.toggle('on', s.layers[k])
      b.setAttribute('aria-pressed', s.layers[k])
      b.onclick = () => {
        s.layers[k] = !s.layers[k]
        b.classList.toggle('on', s.layers[k])
        b.setAttribute('aria-pressed', s.layers[k])
        draw()
      }
      $('layers').append(b)
    })
    $('front').hidden = $('north').hidden = !!course.instrument
    if (renderer) {
      renderer.canvas.hidden = false
      renderer.build()
    }
    $('prev').disabled = i === 0
    $('next').textContent = i === c.scenes.length - 1 ? '回到开头 ↺' : '下一步 →'
    update()
    ask()
    playState(!reducedMotion.matches)
    $('rail').scrollTop = 0
    steps.children[i].scrollIntoView({ inline: 'nearest', block: 'nearest' })
  }
  course.scenes.forEach((x, i) => {
    const b = document.createElement('button')
    b.textContent = `${String(i + 1).padStart(2, '0')}　${x.name}`
    b.onclick = () => visit(i)
    steps.append(b)
  })
  $('play').onclick = () => playState(!s.playing)
  $('param').oninput = (e) => {
    finishPour()
    set(+e.target.value)
  }
  $('seek').oninput = (e) => {
    playState(false)
    s.progress = +e.target.value / 1000
    if (demo) pour()
  }
  $('prev').onclick = () => visit(Math.max(0, s.index - 1))
  $('next').onclick = () => visit((s.index + 1) % course.scenes.length)
  $('front').onclick = () => {
    renderer?.view('front')
    draw()
  }
  $('north').onclick = () => {
    renderer?.view('north')
    draw()
  }
  $('retry').onclick = () => {
    answers.delete(s.index)
    ask()
    update()
  }
  $('check').onclick = () => {
    const d = course.scenes[s.index].target - s.param
    $('hint').textContent =
      Math.abs(d) < 1e-6 ? '✓ 达标，试着解释原因' : `再${d > 0 ? '增大' : '减小'}${control[0]}试试`
  }
  $('focus').onclick = () => {
    const on = document.body.classList.toggle('focus')
    $('focus').textContent = on ? '退出投屏' : '专注投屏'
  }
  document.addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]')) return
    if (e.key === 'Escape' && document.body.classList.contains('focus')) return $('focus').click()
    if (e.target.tagName === 'INPUT') return
    if (e.key === 'ArrowRight') $('next').click()
    if (e.key === 'ArrowLeft') $('prev').click()
  })
  new ResizeObserver(draw).observe($('stage'))
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      time = 0
      draw()
    }
  })
  const route = () => {
    const n = Number(new URLSearchParams(location.hash.slice(1)).get('step'))
    visit(Number.isInteger(n) && n >= 1 && n <= course.scenes.length ? n - 1 : start)
  }
  window.addEventListener('hashchange', route)
  route()
  attachRig?.(course.id, () => playState(false))
}
