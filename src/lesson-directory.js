import { cover } from './workbench.js'
import { daylight } from './daylab.js'

const search = document.querySelector('input')
const tabs = document.querySelectorAll('nav button')
let subject = ''
function filter() {
  const words = search.value.trim().toLowerCase().split(/\s+/)
  let count = 0
  for (const link of document.links) {
    const data = (link.dataset.index + ' ' + link.textContent).toLowerCase()
    link.hidden =
      Boolean(subject && link.dataset.subject !== subject) || !words.every((w) => data.includes(w))
    if (!link.hidden) count++
  }
  document.querySelector('output').textContent = '共 ' + count + ' 节课'
  document.getElementById('none').hidden = Boolean(count)
}
search.oninput = filter
for (const tab of tabs) {
  tab.onclick = () => {
    subject = tab.dataset.subject
    for (const item of tabs) item.setAttribute('aria-pressed', String(item === tab))
    filter()
  }
}

// Draw the 2D thumbnails offline using the same measurements as the individual lessons.
async function drawCovers() {
  const data = JSON.parse(document.getElementById('cover-data').textContent)
  window.media = { 'daylab.webp': data.photo }
  await daylight()
    .decode()
    .catch(() => {})
  for (const img of document.querySelectorAll('img[data-bench]')) {
    img.src = cover(data.courses[img.dataset.bench], 0)
  }
}
drawCovers()
