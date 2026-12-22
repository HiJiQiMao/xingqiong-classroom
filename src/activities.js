import { photos, choices } from './questions.js'
import {
  Image,
  ChevronLeft,
  ChevronRight,
  Timer,
  ArrowRight,
  RotateCcw,
  GraduationCap,
  createElement,
} from 'lucide'
const ico = (svg) => createElement(svg, { width: 19, height: 19, 'stroke-width': 1.9 }).outerHTML
const $ = (sel) => document.querySelector(sel)
const photo = (id) => window.media?.[id + '.jpg'] || `./photos/${id}.jpg`
export function gallery(index, show) {
  const [id, title, desc, credit] = photos[index]
  show(
    `${ico(Image)} 实景观察 <small>${index + 1} / ${photos.length}</small>`,
    `<div class="gallery"><div class="big-photo"><img src="${photo(id)}" alt="${title}"><button aria-label="上一张">${ico(ChevronLeft)}</button><button aria-label="下一张">${ico(ChevronRight)}</button></div>
 <div class="caption"><h3>${title}</h3><small>${credit} · ${id}</small></div><p>${desc}</p><div class="photos">${photos.map(([file, name], j) => `<button title="${name}" class="${j === index ? 'here' : ''}"><img src="${photo(file)}" alt="${name}"></button>`).join('')}</div></div>`,
    true,
  )
  const visit = (k) => gallery((k + photos.length) % photos.length, show)
  $('.big-photo button').onclick = () => visit(index - 1)
  $('.big-photo button:last-child').onclick = () => visit(index + 1)
  document.querySelectorAll('.photos button').forEach((b, j) => (b.onclick = () => visit(j)))
}
let countdown
export function quiz(s, show, advance, grade, nextLabel) {
  clearInterval(countdown)
  const scene = s.course.scenes[s.index],
    answers = choices[s.course.id][s.index]
  const order = [0, 1, 2]
  for (let j = 2; j > 0; j--) {
    let r = Math.floor(Math.random() * (j + 1))
    ;[order[r], order[j]] = [order[j], order[r]]
  }
  show(
    `${ico(GraduationCap)} 随堂测验 <small>${s.index + 1} / ${s.course.scenes.length}</small>`,
    `<article class="quiz"><div class="quiz-info"><span>${scene.name}</span><button id="clock">${ico(Timer)}<span>思考 30 秒</span></button></div><h3>${scene.question}</h3>
 <div class="answers">${order.map((a, j) => `<button data-choice="${a}"><strong>${'ABC'[j]}</strong>${answers[a]}</button>`).join('')}</div><div class="response" aria-live="polite"></div></article>`,
  )
  const clock = $('#clock'),
    face = $('#clock span'),
    endTime = () => clearInterval(countdown)
  clock.onclick = () => {
    endTime()
    const deadline = Date.now() + 30000
    clock.disabled = true
    face.textContent = '剩余 30 秒'
    countdown = setInterval(() => {
      const sec = Math.ceil((deadline - Date.now()) / 1000)
      if (!clock.isConnected || !$('#modal').open) {
        endTime()
        return
      }
      if (sec > 0) face.textContent = `剩余 ${sec} 秒`
      else {
        face.textContent = '时间到，请选答案'
        endTime()
      }
    }, 250)
  }
  $('.answers').onclick = (e) => {
    let option = e.target.closest('button')
    if (!option || option.disabled) return
    endTime()
    clock.hidden = true
    const correct = +option.dataset.choice === 0
    grade?.(correct)
    document.querySelectorAll('[data-choice]').forEach((el) => {
      el.disabled = true
      if (+el.dataset.choice === 0) el.classList.add('correct')
      else if (option === el) el.classList.add('wrong')
    })
    const box = $('.response')
    box.innerHTML = `<h3>${correct ? '回答正确' : `正确答案是 ${'ABC'[order.indexOf(0)]}，再试着解释一下`}</h3><p>${scene.answer}</p><div class="cardactions"><button>${ico(RotateCcw)}再试一次</button><button class="primary">${nextLabel||(s.index === s.course.scenes.length - 1 ? '回到开头' : '下一场景')}${ico(ArrowRight)}</button></div>`
    box.querySelector('button').onclick = () => quiz(s, show, advance, grade, nextLabel)
    box.querySelector('button:last-child').onclick = advance
    box.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
}
