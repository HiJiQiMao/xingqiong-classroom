import { concentration, flight, project, bondAngle } from './practical-model.js'
const gradient = (id, colors, vertical = false) =>
  `<linearGradient id="p7${id}" ${vertical ? 'x2="0" y2="1"' : ''}>${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')}</linearGradient>`
const sphere = (id, colors) =>
  `<radialGradient id="p7${id}" cx=".34" cy=".23" r=".85">${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')}</radialGradient>`
const circle = (x, y, r, fill, attrs = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attrs}/>`
const oval = (x, y, rx, ry, fill, attrs = '') =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${attrs}/>`
const box = (x, y, w, h, r, f, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${extra}/>`
const label = (x, y, t, size = 16, color = '#243d60', weight = 600, props = '') =>
  `<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-size="${size}" font-weight="${weight}" ${props}>${t}</text>`
const line = (x, y, a, b, color, w = 1, extra = '') =>
  `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${color}" stroke-width="${w}" ${extra}/>`
const badge = (x, y, t, w = 146) =>
  `<g>${box(x - w / 2, y - 24, w, 38, 19, '#ffffffee', 'stroke="#b8ccdd"')}${label(x, y + 2, t, 17)}</g>`
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
function scene(title, contents, defs = '') {
  return `<svg viewBox="0 0 960 510" role="img" aria-label="${title}" class="pa-art"><defs>
  ${gradient('steel', ['#56728a', '#eef9ff', '#f9fcff', '#b6c7d4', '#849cb1', '#e9f6ff', '#556f8a'])}
  ${gradient('base', ['#f9fcff', '#cedde9', '#a7bbc9', '#728ca0'], true)}
  ${gradient('edge', ['#577388', '#bfd7eb', '#4b647d', '#334862'], true)}
  ${gradient('glass', ['#b6edff52', '#ffffffbf', '#bde9f74a', '#dcf5ff28', '#ffffff44', '#a3d4ef55', '#5196ad45', '#eeffffb3'])}
  ${sphere('blue', ['white', '#8acffc', '#2687fc', '#0042a8', '#152b6c'])}${sphere('gold', ['#fff9ce', '#ffde6b', '#ffae16', '#da6507', '#a54c06'])}
  <radialGradient id="p7shadow"><stop stop-color="#122b47" stop-opacity=".41"/><stop offset="1" stop-color="#123354" stop-opacity="0"/></radialGradient>${defs}</defs>${contents}</svg>`
}
export function liquidArt(s) {
  const { total, percent } = concentration(s.recipe, s.added),
    y = 381 - total * 0.64
  const dots = Math.round((52 * (s.whole ? s.recipe.solute : percent)) / 30),
    color = percent > 19 ? '#006ed9' : percent > 10 ? '#2198ed' : '#5fbafb'
  const bottle = `<g data-part="bottle" class="pa-object"><title>纯水瓶</title>
  <path d="M111 210 v-29 h76 v29 q0 13 23 29 q15 11 15 36 v126 q0 24-76 24 t-76-24 V275 q0-25 15-36 q23-16 23-29Z" fill="url(#p7glass)" stroke="#7794a4" stroke-width="2"/>
  <path d="M78 280 Q149 260 220 280 V399 Q149 438 78 399Z" fill="#8bcae06b"/>${oval(149, 280, 71, 8, '#d4f8ffad', 'stroke="#fff" stroke-width="2"')}
  <g id="paCap">${box(105, 148, 88, 40, 7, 'url(#p7cap)')}${seq(24, (i) => line(110 + i * 3.4, 154, 110 + i * 3.4, 181, '#fff5', 1))}${oval(149, 149, 42, 5, '#4689c9')}</g>
  ${box(79, 291, 140, 86, 5, 'white')}${box(79, 291, 140, 11, 3, '#087be1')}${label(149, 337, '纯水', 24)}${label(149, 362, 'H₂O', 18, '#427399')}
  ${box(86, 254, 7, 142, 4, '#fff9')}${box(99, 253, 3, 147, 1, '#fff8')}${oval(149, 403, 73, 18, 'none', 'stroke="#fff9" stroke-width="3"')}
  </g>${badge(149, 105, `+ ${s.dose} g`, 105)}`
  return scene(
    '溶液稀释。左侧是纯水瓶，烧杯内溶液的总质量为 ' + total + ' 克',
    `
  <g class="pa-balance-ink">${oval(493, 469, 254, 29, 'url(#p7shadow)')}${oval(148, 423, 119, 21, 'url(#p7shadow)')}
  ${box(288, 416, 385, 53, 20, 'url(#p7edge)')}${box(288, 405, 385, 58, 19, 'url(#p7base)', 'stroke="#6e91a7"')}
  ${oval(480, 405, 186, 21, '#617c90')}${oval(480, 399, 187, 20, 'url(#p7steel)', 'stroke="#7793a6"')}${oval(480, 396, 177, 16, '#dae8f1')}
  ${box(372, 424, 215, 35, 7, '#123048')}</g>${label(480, 450, total.toFixed(1) + ' g', 26, '#83ffeb', 650, 'id="paMass"')}<g class="pa-balance-ink">${circle(623, 441, 12, '#00a995', 'stroke="#fff" stroke-width="2"')}${label(338, 445, 'NET', 14)}
  ${oval(480, 91, 149, 17, '#b6e8f758', 'stroke="#50738c" stroke-width="2"')}
  <path d="M336 91 L339 377 Q340 410 480 410 T621 377 L624 91" fill="url(#p7glass)" stroke="#688497" stroke-width="3"/>
  <g id="paFluid"><path d="M345 ${y} Q480 ${y - 28} 615 ${y} L615 378 Q615 403 480 403 T345 378Z" fill="${color}" opacity=".84"/>
  <path d="M345 ${y} Q480 ${y - 28} 615 ${y} L615 378 Q615 403 480 403 T345 378Z" fill="url(#p7water)"/>
  ${oval(480, y, 135, 13, '#c6f7ff9e', 'stroke="#ecfcff" stroke-width="2"')}
  ${seq(20, (i) => circle(375 + ((i * 67) % 182), y + 16 + ((i * 29) % Math.floor(360 - y)), 1 + (i % 3), '#fff6'))}</g>
  ${box(350, 106, 8, 269, 4, '#fff9')}${box(365, 110, 3, 266, 1, '#fffc')}${box(598, 109, 6, 267, 3, '#fff9')}
  ${seq(21, (i) => line(578 - (i % 5 === 0 ? 21 : 10), 370 - i * 13, 583, 370 - i * 13, '#254662b8', 1.6))}
  ${oval(480, 91, 149, 17, 'none', 'stroke="#61889d" stroke-width="6"')}${oval(480, 91, 149, 17, 'none', 'stroke="#edffff" stroke-width="3"')}
  ${oval(480, 383, 134, 17, 'none', 'stroke="#ffffffa6" stroke-width="3"')}
  </g><g id="paSampleLine">${line(526, y + 25, 695, 226, '#24678d', 2, 'stroke-dasharray="5 5"')}${circle(526, y + 25, 6, 'white', 'stroke="#24678d" stroke-width="2"')}
  </g><g class="pa-balance-ink">${circle(790, 222, 101, '#fff', 'stroke="#79a2bc" stroke-width="2"')}${circle(790, 222, 94, 'url(#p7lens)')}
  ${seq(dots, (i) => {
    const a = i * 2.39996,
      r = Math.sqrt((i + 0.5) / dots) * 83
    return circle(790 + r * Math.cos(a), 222 + r * Math.sin(a), 6.5, 'url(#p7drop)')
  })}
  </g>${badge(790, 90, s.whole ? '整杯溶液示意' : '取样 100 g', 172)}${badge(790, 364, `全杯溶质 ${s.recipe.solute} g`, 163)}<circle data-part="sample" cx="790" cy="222" r="108" fill="transparent"/>
  <g id="paStream" opacity="0"><path d="M402 67 Q452 74 452 ${y}" stroke="#c9f6ff" stroke-width="10" fill="none"/><path d="M402 67 Q452 74 452 ${y}" stroke="#55b5ef" stroke-width="5" fill="none"/>${oval(452, y, 30, 6, 'none', 'stroke="white" stroke-width="2"')}</g>${bottle}`,
    `${gradient('cap', ['#0d396f', '#3c87d7', '#1359a7', '#083778'])}${gradient('water', ['#e4ffff42', '#91d8ff44', '#3090e022', '#0553ada3'], true)}${sphere('lens', ['#256093', '#17477b', '#102c51'])}${sphere('drop', ['#fff', '#85ebff', '#10b5fb', '#007ad6'])}`,
  )
}
export function launchArt(s) {
  const scale = 175,
    ox = 153,
    ground = 396,
    first = ground - s.height * scale
  const ticks = seq(81, (i) => {
    const x = ox + (i * scale) / 20
    return (
      line(x, ground + 12, x, ground + (i % 10 === 0 ? 32 : i % 2 ? 19 : 24), '#465d75', 1.5) +
      (i % 10 === 0 ? label(x, ground + 53, (i / 20).toFixed(1), 16) : '')
    )
  })
  const x = ox + s.position * scale
  const { range } = flight(s.height, s.setting)
  const path = seq(10, (i) => {
    const t = (i + 1) / 10,
      x = ox + range * scale * t,
      y = first + s.height * scale * t * t
    return (
      '<g visibility="hidden">' +
      circle(x, y, 4, '#e89713') +
      circle(ox, y, 4, '#2777d2') +
      line(ox, y, x, y, '#649ad659', 1, 'stroke-dasharray="4 6"') +
      '</g>'
    )
  })
  return scene(
    '平抛实验台。水平尺单位为米',
    `
 <g class="pa-backplane">${oval(481, 462, 465, 22, 'url(#p7shadow)')}${box(47, ground + 9, 866, 58, 10, 'url(#p7edge)')}${box(47, ground, 866, 60, 9, 'url(#p7base)')}${box(135, ground + 8, 761, 49, 4, '#f6fbff')}</g><g class="pa-scale-ink">${ticks}${label(881, ground + 50, 'm', 16)}</g>
 <g class="pa-backplane">${box(73, 53, 34, ground - 53, 8, 'url(#p7steel)', 'stroke="#587596"')}${box(65, 42, 51, 18, 5, 'url(#p7edge)')}${box(50, ground - 27, 83, 27, 4, 'url(#p7edge)')}
 ${seq(33, (i) => line(75, ground - i * 9, 75 + (i % 5 ? 10 : 21), ground - i * 9, '#355275', 1.5))}
 ${box(56, first - 19, 81, 44, 6, 'url(#p7edge)')}${box(92, first + 14, 80, 12, 4, 'url(#p7base)')}${box(72, first - 12, 58, 26, 5, '#1b426c')}${seq(6, (i) => line(85 + i * 6, first - 9, 82 + i * 6, first + 9, '#bbd2e9', 3))}
 </g><rect class="pa-height" data-part="height" x="44" y="${first - 26}" width="109" height="55" rx="10" fill="transparent"/>
 <path pointer-events="none" d="M${ox},${first} H${first < 103 ? 532 : 906} M${ox},${first} V${ground}" fill="none" stroke="#7994ab" stroke-width="1.8" stroke-dasharray="6 6"/>
 ${badge(255, Math.max(29, first - 32), `高度 ${s.height.toFixed(2)} m`, 144)}${badge(660, 75, '计时器　0.000 s', 207).replace('<g>', '<g class="pa-digital">').replace('<text ', '<text id="paTimer" ')}
 <g id="paPath">${path}</g>${circle(ox, first, 16, 'url(#p7blue)', 'id="paFall"')}${circle(ox, first, 14, 'url(#p7gold)', 'id="paBall"')}
 <g id="paLens" data-part="lens" class="pa-object" visibility="hidden"></g>
 <g id="paCursor" visibility="${s.landed ? 'visible' : 'hidden'}" data-part="cursor" transform="translate(${x} 0)" class="pa-object">${box(-26, ground - 114, 52, 182, 8, 'transparent')}${line(0, ground - 98, 0, ground + 58, '#0057ca', 2)}${box(-31, ground - 105, 62, 35, 16, '#065ed4')}${label(0, ground - 81, '‹  读  ›', 16, 'white')}${box(-18, ground + 58, 36, 12, 6, '#1267c9')}</g>
 `,
  )
}
// A replay and a live flight each keep their own instruments. Never rebuild tick marks mid-flight.
const flights = new WeakMap()
export function renderFlight(node, s, p) {
  let f = flights.get(node)
  if (!f || f.root !== node.firstElementChild) {
    f = {
      root: node.firstElementChild,
      ball: node.querySelector('#paBall'),
      fall: node.querySelector('#paFall'),
      timer: node.querySelector('#paTimer'),
      trail: node.querySelector('#paPath').children,
      visible: 0,
      ...flight(s.height, s.setting),
    }
    flights.set(node, f)
  }
  const y = 396 - s.height * 175 * (1 - p * p)
  const cursor = node.querySelector('#paCursor')
  cursor.setAttribute('visibility', s.landed && p === 1 ? 'visible' : 'hidden')
  flightLens(node, s, p)
  f.ball.setAttribute('cx', 153 + f.range * 175 * p)
  f.ball.setAttribute('cy', y)
  f.fall.setAttribute('cy', y)
  f.timer.textContent = '计时器　' + (f.time * p).toFixed(3) + ' s'
  const count = Math.floor(10 * p)
  while (f.visible < count) f.trail[f.visible++].setAttribute('visibility', 'visible')
  while (f.visible > count) f.trail[--f.visible].setAttribute('visibility', 'hidden')
}
// Slider-centred inset; each minor tick spans one centimetre. It intentionally
// shows no answer or error so learners must align the two fiducials themselves.
export function flightLens(node, s, p = 1) {
  const lens = node.querySelector('#paLens')
  if (!s.landed || p < 1) {
    lens.setAttribute('visibility', 'hidden')
    return
  }
  const centre = 774,
    cm = Math.round(s.position * 100),
    target = flight(s.height, s.setting).range
  const dx = 7 * (target * 100 - cm),
    x = centre + dx
  let ticks = ''
  for (let j = -18; j <= 18; j++) {
    const k = cm + j
    if (k < 0 || k > 400) continue
    const px = centre + j * 7
    ticks += line(px, 216, px, k % 10 === 0 ? 241 : k % 5 === 0 ? 234 : 225, '#425f7c', k % 5 ? 1.18 : 1.76)
    if (k % 10 === 0) ticks += label(px, 258, (k / 100).toFixed(1), 15)
  }
  const spot =
    Math.abs(dx) < 125
      ? circle(x, 196, 13, 'url(#p7gold)') + line(x, 193, x, 242, '#cf7706', 1.6)
      : label(centre + (dx > 0 ? 100 : -100), 201, dx > 0 ? '球心 →' : '← 球心', 16, '#9c5103')
  lens.setAttribute('visibility', 'visible')
  lens.innerHTML =
    box(620, 134, 308, 144, 15, '#f9fcff', 'stroke="#c6d8ec" stroke-width="1.4"') +
    label(693, 164, '局部读尺', 18, '#173557') +
    label(837, 164, '每格 1 cm', 16, '#547296') +
    line(641, 215, 907, 215, '#7796b6', 1.4) +
    ticks +
    spot +
    line(centre, 178, centre, 243, '#0965df', 2) +
    `<path d="M766 175h16l-8 9z" fill="#086be4"/>`
}
export function methaneArt(s) {
  const points = project(s.yaw, s.pitch),
    filled = s.atoms
  const atom = ({ i, x, y, r }) => {
    const picked = s.pair.includes(i),
      has = filled.includes(i)
    return `<g data-site="${i}" class="pa-object">${circle(x, y, r + 6, picked ? '#95e6ce' : '#e3f3ff77', `stroke="${picked ? '#008753' : has ? '#b6d7ff' : '#3984cd'}" stroke-width="${picked ? 4 : 2}" ${has ? '' : 'stroke-dasharray="7 5"'}`)}${has ? circle(x, y, r, 'url(#p7hydrogen)') : ''}${label(x, y + 8, has ? 'H' : i + 1, 23, '#173d70', 700)}</g>`
  }
  const carbon = circle(470, 254, 65, 'url(#p7carbon)') + label(470, 265, 'C', 34, 'white')
  let edges = '',
    angle = ''
  if (filled.length === 4 && s.frame)
    for (const a of points)
      for (const b of points)
        if (a.i < b.i)
          edges += line(a.x, a.y, b.x, b.y, '#356cd486', 2, `stroke-dasharray="6 5" data-edge="${a.i}${b.i}"`)
  if (s.pair.length === 2) {
    const [a, b] = s.pair.map((i) => points[i])
    angle =
      `<path class="pa-angle" d="M${a.x} ${a.y} L470 254 L${b.x} ${b.y}Z" fill="#2ac29331"/>` +
      badge(785, 98, '∠ H–C–H　' + bondAngle(...s.pair).toFixed(2) + '°', 208)
  }
  const tail = (p) => {
    const t = Math.min(1, 53 / Math.max(1, Math.hypot(p.x - 470, p.y - 254)))
    return line(
      470 + (p.x - 470) * t,
      254 + (p.y - 254) * t,
      p.x,
      p.y,
      s.pair.includes(p.i) ? '#0caa81' : '#789dc9',
      filled.includes(p.i) ? 19 : 3,
      filled.includes(p.i) ? 'stroke-linecap="round"' : 'stroke-dasharray="7 7"',
    )
  }
  const sorted = [...points].sort((a, b) => a.z - b.z)
  const bond = (p) => `<g data-bond="${p.i}">${tail(p)}${atom(p)}</g>`
  return scene(
    '旋转三维甲烷模型，选择四个插口',
    `
 ${oval(470, 465, 230, 24, 'url(#p7shadow)')}${edges}${angle}<g class="pa-layers">${sorted
   .filter((p) => p.z < 0)
   .map(bond)
   .join('')}<g data-bond="4">${carbon}</g>${sorted
   .filter((p) => p.z >= 0)
   .map(bond)
   .join('')}</g>
 ${label(106, 72, '原子盒', 21)}${['H', 'O'].map((k, i) => `<g class="pa-object" data-part="${k}">${box(51, 100 + i * 141, 110, 118, 23, '#ffffffdf', 'stroke="#cadaf2"')}${circle(106, 149 + i * 141, 33, i ? 'url(#p7oxygen)' : 'url(#p7hydrogen)')}${label(106, 157 + i * 141, k, 22, i ? 'white' : '#184475')}${label(106, 213 + i * 141, i ? '氧原子' : '氢原子', 16)}</g>`).join('')}
 ${badge(792, 435, '已连接  ' + filled.length + ' / 4', 157)}`,
    sphere('hydrogen', ['white', '#eff7ff', '#c1defe', '#8fb5e3', '#487dba']) +
      sphere('carbon', ['#8f9fb5', '#40536e', '#1b304d', '#0b162a']) +
      sphere('oxygen', ['#ffdfdd', '#ff8875', '#e24736', '#b5291a']),
  )
}

// Keep the SVG filters, text, atom box and event targets alive while rotating.
// Only the four projected bonds and the guides between them change on a drag.
export function rotateMethane(root, s) {
  const points = project(s.yaw, s.pitch),
    layers = root.querySelector('.pa-layers')
  const nodes = Array(5)
  for (const el of layers.children) nodes[Number(el.dataset.bond)] = el
  for (const p of points) {
    const bond = nodes[p.i],
      rod = bond.firstElementChild,
      tip = bond.lastElementChild
    const t = Math.min(1, 53 / Math.max(1, Math.hypot(p.x - 470, p.y - 254)))
    rod.setAttribute('x1', 470 + (p.x - 470) * t)
    rod.setAttribute('y1', 254 + (p.y - 254) * t)
    rod.setAttribute('x2', p.x)
    rod.setAttribute('y2', p.y)
    for (const child of tip.children) {
      if (child.tagName === 'circle') {
        child.setAttribute('cx', p.x)
        child.setAttribute('cy', p.y)
        child.setAttribute('r', p.r + (child === tip.firstElementChild ? 6 : 0))
      } else {
        child.setAttribute('x', p.x)
        child.setAttribute('y', p.y + 8)
      }
    }
  }
  const order = [...points, { i: 4, z: 0 }].sort((a, b) => a.z - b.z)
  order.forEach(({ i }, k) => {
    if (layers.children[k] !== nodes[i]) layers.insertBefore(nodes[i], layers.children[k])
  })
  for (const edge of root.querySelectorAll('[data-edge]')) {
    const [a, b] = [...edge.dataset.edge].map((i) => points[i])
    edge.setAttribute('x1', a.x)
    edge.setAttribute('y1', a.y)
    edge.setAttribute('x2', b.x)
    edge.setAttribute('y2', b.y)
  }
  if (s.pair.length === 2) {
    const [a, b] = s.pair.map((i) => points[i])
    root.querySelector('.pa-angle').setAttribute('d', `M${a.x} ${a.y} L470 254 L${b.x} ${b.y}Z`)
  }
}
