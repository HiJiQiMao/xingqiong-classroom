import { ChevronDown, ChevronLeft, PanelRightClose, PanelRightOpen, createElement } from 'lucide'
import './classroom11.css'

const symbol = (ref) =>
  createElement(ref, { width: 18, height: 18, 'stroke-width': 1.8, 'aria-hidden': true })

export function initClassroom11() {
  const app = document.getElementById('app')
  if (!app || document.getElementById('orbit-lesson') || app.classList.contains('classroom11')) return
  app.classList.add('classroom11')
  const header = app.querySelector('header')
  const nav = header.querySelector('nav')
  const actions = header.querySelector('.header-actions')
  const buttons = Object.fromEntries(
    Array.from(header.querySelectorAll('[data-do]'), (el) => [el.dataset.do, el]),
  )
  buttons.home.querySelector('svg').replaceWith(symbol(ChevronLeft))
  buttons.home.title = '回到星穹桌面'
  const toggle = buttons.more
  toggle.innerHTML = '<span>课堂工具</span>'
  toggle.append(symbol(ChevronDown))
  toggle.setAttribute('aria-controls', 'lesson-tools')
  toggle.setAttribute('aria-expanded', 'false')
  const flyout = document.createElement('section')
  flyout.id = 'lesson-tools'
  flyout.className = 'lesson-tools'
  flyout.hidden = true
  flyout.setAttribute('aria-label', '课堂工具')
  header.insertBefore(flyout, actions)
  buttons.help.insertAdjacentHTML('beforeend', '<span>使用帮助</span>')
  const sections = ['教学资源', '课堂活动', '个人工具'].map((title) => {
    const group = document.createElement('div')
    group.innerHTML = '<strong>' + title + '</strong>'
    flyout.append(group)
    return group
  })

  function close(restoreFocus = false) {
    flyout.hidden = true
    toggle.setAttribute('aria-expanded', 'false')
    if (restoreFocus) toggle.focus({ preventScroll: true })
  }
  function position() {
    const box = toggle.getBoundingClientRect()
    flyout.style.left =
      Math.max(10, Math.min(box.left, header.clientWidth - flyout.offsetWidth - 10)) + 'px'
  }
  // Reparent the original controls, so a running lesson plan still updates its live index.
  const compact = matchMedia('(max-width: 820px)')
  const phone = matchMedia('(max-width: 520px)')
  function arrange() {
    close()
    const { catalog, explore, shelf, practice, plan, stars, log, arena, help, find, note } = buttons
    nav.replaceChildren(catalog, explore, practice, toggle)
    actions.prepend(find, note)
    const [library, activity, personal] = sections
    if (compact.matches) library.append(explore)
    library.append(shelf, stars)
    if (compact.matches) activity.append(practice)
    activity.append(plan, arena)
    if (phone.matches) personal.append(note)
    personal.append(log, help)
  }
  arrange()
  compact.addEventListener('change', arrange)
  phone.addEventListener('change', arrange)
  toggle.addEventListener('click', (event) => {
    event.stopPropagation()
    if (!flyout.hidden) return close()
    flyout.hidden = false
    toggle.setAttribute('aria-expanded', 'true')
    position()
    if (!event.detail) flyout.querySelector('button')?.focus()
  })
  flyout.addEventListener('click', (event) => {
    if (event.target.closest('button')) close(true)
  })
  for (const name of ['pointerdown', 'focusin']) {
    document.addEventListener(name, (event) => {
      if (!flyout.hidden && !flyout.contains(event.target) && !toggle.contains(event.target)) close()
    })
  }
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === ' ' && event.target.closest?.('#lesson-tools, #app [data-do=more]')) {
        event.preventDefault()
        if (!event.repeat) event.target.click()
        return
      }
      if (flyout.hidden) return
      if (event.key === 'Escape') {
        event.preventDefault()
        close(true)
      } else if (['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(event.key)) {
        event.preventDefault()
        const list = Array.from(flyout.querySelectorAll('button'))
        const delta = ['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1
        list[(list.indexOf(document.activeElement) + list.length + delta) % list.length].focus()
      }
    },
    true,
  )
  window.addEventListener('resize', () => {
    if (!flyout.hidden) position()
  })

  const fold = document.createElement('button')
  fold.type = 'button'
  fold.id = 'fold-dock'
  fold.setAttribute('aria-controls', 'dock')
  app.querySelector('#experiments').append(fold)
  function foldDock(collapsed) {
    app.classList.toggle('wide-stage', collapsed)
    fold.replaceChildren(symbol(collapsed ? PanelRightOpen : PanelRightClose))
    fold.title = collapsed ? '展开场景控制' : '收起场景控制'
    fold.setAttribute('aria-label', fold.title)
    fold.setAttribute('aria-expanded', String(!collapsed))
  }
  foldDock(false)
  fold.addEventListener('click', () => foldDock(!app.classList.contains('wide-stage')))
}
