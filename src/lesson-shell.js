// Used both at build time and for one-click offline export. Only classroom content goes into this payload.
export function lessonHTML(course, questions, start, parts, showRig = false) {
  const { style, assets, credits } = parts
  const withRig = parts.rigs.includes(course.id)
  const engine = (course.instrument ? 'bench' : 'stage') + (withRig ? '3d' : '')
  const textures = Object.fromEntries(
    Object.entries(assets).filter(
      ([name]) => course.id === 'planets' || (course.id === 'earth' && /earth|sun/.test(name)),
    ),
  )
  const data = JSON.stringify({
    course,
    questions,
    start,
    textures,
    showRig,
    daylight: course.subject === '化学' && course.instrument ? parts.daylight : undefined,
  }).replaceAll('<', '\\u003c')
  const safe = (text) => text.replace(/<\/script/gi, '<\\/script')
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${course.title} · 星穹课堂 · 单课</title><style>${style}</style></head><body>
 <header><b>✧　星穹课堂 · 单课</b><span>${course.subject}　/　${course.title}</span><button id="rig" hidden></button><button id="focus">专注投屏</button></header>
 <nav id="steps" aria-label="教学步骤"></nav>
 <main><section id="world"><div class="sunbeam" hidden></div><div id="stage"><div class="labels"></div><p id="fail" hidden>此三维课需要 WebGL 2，仍可继续阅读与答题。</p></div>
 <div class="bar"><button id="play"></button><input id="seek" aria-label="进度" type="range" min="0" max="1000"><button id="north">俯视</button><button id="front">复位</button></div>
 <label id="knob"><span id="name"></span><input type="range" aria-label="调整参数" id="param"><output id="value"></output></label><div id="layers"></div></section>
 <aside id="rail"><small>01　观察与操作</small><h2 id="scene"></h2><p id="guide"></p><button id="process" hidden></button> <button id="check">验证目标</button> <span id="hint" role="status"></span>
 <hr><small>02　想一想</small><h3 id="question"></h3><div id="options"></div><p role="status" id="explanation"></p><button id="retry" hidden>再答一次</button></aside></main>
 <footer><span id="score"></span><button id="turnIn" disabled>导出答卷</button><button id="prev">← 上一步</button><button id="next"></button></footer>
 <script type="application/json" id="lesson">${data}</script><script type="text/plain" id="licenses">${safe(credits)}</script><script>${safe(parts[engine])}</script></body></html>`
}
