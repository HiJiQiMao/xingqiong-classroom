import './labs11.css'
import { createElement, ArrowUpRight, Box, Hand, ChevronLeft, ChevronRight } from 'lucide'
import { esc } from './offline.js'

const icon = (symbol, size) =>
  createElement(symbol, { width: size, height: size, 'stroke-width': 1.75, 'aria-hidden': true })
    .outerHTML

const practice = [
  ['dilute', '溶液稀释', '加多少水，才能达到指定浓度？'],
  ['projectile', '平抛测速', '怎样从落点反推小球的初速度？'],
  ['molecules', '搭建甲烷', '四个氢原子在空间中怎样排布？'],
]
function card(type, id, name, question) {
  const rig = type === 'rig'
  const key = !rig && id === 'projectile' ? 'speed' : id
  const filename = `classic-${key}.webp`
  return `<button class="lab11-card" type="button" data-d10-${type}="${esc(id)}"
    aria-label="${rig ? '打开装置' : '开始实操'}，${esc(name)}，${esc(question)}">
      <span class="lab11-drawing">
        <img class="lab11-sketch" width="1280" height="590" decoding="async" data-cover-id="${filename}" alt="">
      </span>
      <span class="lab11-caption"><strong>${esc(name)}<span class="lab11-label">${icon(rig ? Box : Hand, 14)}${rig ? '三维探究' : '动手实验'}</span></strong><span>${esc(question)}</span>${icon(ArrowUpRight, 20)}</span>
  </button>`
}

function rigCards(stations) {
  return Object.entries(stations)
    .map(([id, d]) => card('rig', id, d.name, d.heading))
    .join('')
}
const practicalCards = () => practice.map((row) => card('practice', ...row)).join('')

export function homeLabs(stations) {
  return `<section class="labs11" aria-label="实验项目">
    <div class="v11-band"><h2>经典实验</h2>
      <button class="v11-more v11-studio" data-d10-page="labs">3D 实验室 ${icon(ArrowUpRight,17)}</button>
      <div class="v11-band-tools"><button class="v11-icon" data-shelf="back" aria-label="上一组实验">${icon(ChevronLeft,19)}</button><button class="v11-icon" data-shelf="forward" aria-label="下一组实验">${icon(ChevronRight,19)}</button></div>
    </div>
    <div class="lab11-grid">${rigCards(stations)}${practicalCards()}</div>
  </section>`
}

export function labs11(stations) {
  const models = Object.entries(stations)
  const filters = [
    ['all', '全部', models.length + practice.length],
    ['rig', '三维探究', models.length],
    ['practice', '动手实验', practice.length],
  ]
  return `<section class="labs11" aria-label="3D 实验室和动手实验">
    <div class="lab11-head"><h2>经典实验</h2>
      <div class="lab11-types" role="radiogroup" aria-label="实验分类">
        ${filters
          .map(
            ([
              id,
              label,
              n,
            ]) => `<label><input type="radio" name="lab11-type" value="${id}" ${id === 'all' ? 'checked' : ''}/>
          <span>${label}<small>${n}</small></span></label>`,
          )
          .join('')}
      </div>
    </div>
    <div class="lab11-grid">
      ${rigCards(stations)}
      ${practicalCards()}
    </div>
  </section>`
}
