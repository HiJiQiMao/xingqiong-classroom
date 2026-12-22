// The automatic setting tracks the display, never frame time. Lower resolutions are explicit opt-ins.
export const profiles = { auto: '自动', ultra: '极致', sharp: '高清', fast: '流畅', eco: '节能' }
export function density(name, ratio) {
  const base = Math.min(2, ratio)
  return (
    {
      auto: Math.max(1.5, base),
      ultra: 2,
      sharp: Math.min(1.5, ratio),
      fast: Math.min(1, ratio),
      eco: 0.72,
    }[name] ?? base
  )
}
export function governor({ frame, model, read, save }) {
  const q = (s) => frame.querySelector(s)
  const trigger = q('[data-lab="quality"]'),
    menu = q('.qualityMenu'),
    meter = q('.frameRate')
  const old = read('v6-quality', 'auto')
  let mode = Object.hasOwn(profiles, old) ? old : 'auto',
    watching = false
  let elapsed = 0,
    count = 0,
    previous = 0
  function apply() {
    const scale = density(mode, devicePixelRatio)
    model()?.setDensity(scale)
    const label = profiles[mode] + '画质'
    trigger.title = trigger.querySelector('span').textContent = label
    trigger.setAttribute('aria-label', label)
    menu
      .querySelectorAll('[data-mode]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)))
    const canvas = model()?.canvas
    if (canvas && q('.pixelSize'))
      q('.pixelSize').textContent = `${canvas.width} × ${canvas.height}　·　${+scale.toFixed(2)} 倍`
  }
  function close() {
    menu.hidden = true
    trigger.setAttribute('aria-expanded', 'false')
  }
  function toggle() {
    if (!menu.hidden) return close()
    if (!menu.children.length) {
      menu.innerHTML = `<strong>三维画质</strong><div>${Object.entries(profiles)
        .map(([v, label]) => `<button data-mode="${v}">${label}</button>`)
        .join(
          '',
        )}</div><small class="pixelSize"></small><label><input type="checkbox"> 显示帧率和帧间隔</label>`
      menu.onclick = (e) => {
        const v = e.target.closest('[data-mode]')?.dataset.mode
        if (!v) return
        mode = v
        reset()
        apply()
        save('v6-quality', mode)
      }
      menu.querySelector('input').onchange = (e) => {
        watching = e.target.checked
        meter.hidden = !watching
      }
    }
    menu.hidden = false
    trigger.setAttribute('aria-expanded', 'true')
    apply()
  }
  window.addEventListener('resize', () => {
    if (frame.open) apply()
  })
  frame.addEventListener(
    'pointerdown',
    (e) => {
      if (!menu.hidden && !menu.contains(e.target) && !trigger.contains(e.target)) close()
    },
    true,
  )
  // Chrome may issue a non-cancelable second dialog cancel. Consume Esc on the menu first.
  frame.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && !menu.hidden) {
        e.preventDefault()
        e.stopPropagation()
        close()
        trigger.focus()
      }
    },
    true,
  )
  frame.addEventListener(
    'cancel',
    (e) => {
      if (!menu.hidden) {
        e.preventDefault()
        e.stopImmediatePropagation()
        close()
        trigger.focus()
      }
    },
    true,
  )
  function reset() {
    elapsed = count = previous = 0
    if (meter.textContent !== '暂停 · 按需绘制') meter.textContent = '暂停 · 按需绘制'
  }
  function sample(now) {
    if (!watching) return
    const dt = previous ? now - previous : 0
    previous = now
    if (!Number.isFinite(dt) || dt <= 0 || dt > 350 || document.hidden) return
    elapsed += dt
    count++
    if (elapsed < 650) return
    const ms = elapsed / count
    meter.textContent = `${Math.round(1000 / ms)} FPS　${ms.toFixed(1)} ms / 帧`
    elapsed = count = 0
  }
  reset()
  return { apply, close, toggle, reset, sample }
}
