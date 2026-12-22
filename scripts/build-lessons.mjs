import { build, transform } from 'esbuild'
import { readFileSync as read, writeFileSync as write, mkdirSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { stations } from '../src/physics3.js'
import { courses } from '../src/courses.js'
import { choices } from '../src/questions.js'
import { learning } from '../src/learning.js'
import { lessonHTML } from '../src/lesson-shell.js'
const text = (file) => read(file, 'utf8')
async function engine(factory, source, rig = false) {
  const result = await build({
    stdin: {
      contents: `import {play} from './src/player.js';import {${factory}} from './src/${source}.js';${rig ? `import {attachRig} from './src/mini-rig.js';` : ''}play(${factory}${rig ? ',attachRig' : ''})`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    minify: true,
    target: 'es2020',
    format: 'iife',
  })
  return result.outputFiles[0].text
}
async function directory(rows, photo) {
  const subjects = [...new Set(rows.map((r) => r.subject))]
  const escape = text => String(text).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
  const image = file => 'data:image/webp;base64,' + read('public/covers/' + file + '.webp').toString('base64')
  const logo = 'data:image/svg+xml;base64,' + read('public/mark.svg').toString('base64')
  const covers = { waves: 'waves-3', solid: 'solid-2', english: 'english-2', projectile: 'projectile-2', earth: 'earth-0' }
  const benches = {}
  for (const c of courses.filter(c => c.instrument)) {
    const {target, setting} = c.scenes[0]
    benches[c.id] = {id: c.id, controls:c.controls, scenes:[{target, setting}]}
  }
  const { outputFiles } = await build({
    entryPoints: ['src/lesson-directory.js'],
    bundle: true, write: false, target: 'es2020', format: 'iife', minify: true,
  })
  function card(r) {
    const keywords = [r.keywords, r.rig?.name, ...r.steps.map(step=>step.name)].join(' ')
    const art = benches[r.id] ? `data-bench="${r.id}"` : `src="${image(covers[r.id] ?? 'v11-' + r.id)}"`
    return `<a href="${r.path}" data-subject="${r.subject}" data-index="${escape(keywords)}">
      <figure><img ${art} alt=""><small>${r.subject}</small></figure>
      <article><b aria-hidden="true">↗</b><h2>${escape(r.title)}</h2><em>${r.level} · ${r.steps.length} 个场景 · ${r.kind}</em></article>
    </a>`
  }
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>星穹课堂 12.0 · 离线单课</title>
<link rel="icon" href="${logo}"><style>${text('src/lesson-directory.css')}</style></head>
<body><header><section><div><div class="brand"><img src="${logo}" alt="">星穹课堂</div>
<h1>离线单课</h1><p>选一节课开始演示，也可以把单个课件发给学生。</p></div>
<label><input type="search" placeholder="搜索课题、学段或知识点" aria-label="搜索离线单课"><output aria-live="polite">共 ${rows.length} 节课</output></label>
<nav aria-label="按学科筛选">${['全部',...subjects].map((subject,i) => `<button aria-pressed="${i===0}" data-subject="${i?subject:''}">${subject}</button>`).join('')}</nav></section></header>
<main>${rows.map(card).join('')}<p hidden id="none">没有匹配的课件，换个关键词或切回全部学科试试。</p></main>
<script type="application/json" id="cover-data">${JSON.stringify({courses:benches,photo}).replaceAll('<','\\u003c')}</script>
<script type="text/plain" id="orbit-credits">${text('public/credits.txt').replace(/<\/script/gi,'<\\/script')}</script>
<script>${outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}</script></body></html>`
}
export async function buildLessons() {
  const dir = 'dist/lessons/'
  mkdirSync(dir, { recursive: true })
  const assets = Object.fromEntries(
    readdirSync('public/assets')
      .filter(f=>f.endsWith('.jpg') || f.endsWith('.webp'))
      .map(f=>[f,'data:image/'+(f.endsWith('.jpg')?'jpeg':'webp')+';base64,'+read('public/assets/'+f).toString('base64')]),
  )
  const parts = {
    daylight: 'data:image/webp;base64,' + read('public/covers/daylab.webp').toString('base64'),
    rigs: Object.keys(stations),
    stage3d: await engine('createStage', 'stage', true),
    bench3d: await engine('createBench', 'workbench', true),
    stage: await engine('createStage', 'stage'),
    bench: await engine('createBench', 'workbench'),
    style: text('src/player.css'),
    assets,
    credits: text('public/credits.txt'),
  }
  const catalog = courses.map((c) => {
    const path = c.id + '.html'
    const html = lessonHTML(c, choices[c.id], 0, parts)
    write(dir + path, html)
    return {
      id: c.id,
      title: c.title,
      subject: c.subject,
      unit: c.unit,
      level: learning[c.id][0],
      keywords: learning[c.id].slice(1).join(' '),
      kind: stations[c.id] ? '含 3D 探究' : c.instrument ? '互动实验台' : '3D 场景',
      rig: stations[c.id] ? { name: stations[c.id].name, path: path + '#rig' } : undefined,
      path,
      bytes: Buffer.byteLength(html),
      steps: c.scenes.map((s, i) => ({
        name: s.name,
        question: s.question,
        path: `${path}#step=${i + 1}`,
      })),
    }
  })
  write(dir + 'index.html', await directory(catalog, parts.daylight))
  write(dir + 'catalog.json', JSON.stringify({ version: 12, courses: catalog }, null, 2))
  const pdf = {
    module: text('public/pdfjs/pdf.min.mjs'),
    worker: (
      await transform(text('public/pdfjs/pdf.worker.min.mjs'), {
        format: 'iife',
        minify: true,
        define: { 'import.meta.url': 'self.location.href' },
      })
    ).code,
    maps: JSON.parse(text('public/pdfjs/cmaps.json')),
  }
  // Single HTML embeds the originals once. dist/index.html uses public assets when served.
  const portablePlayer = { ...parts, assets: {}, names: Object.keys(assets) }
  return Object.entries({ pdf, player: portablePlayer })
    .map(([key, payload]) => {
      const buf = gzipSync(JSON.stringify(payload), { level: 9 })
      write('dist/' + key + '.bin', buf)
      return `<script type="text/plain" id="orbit-${key}">${buf.toString('base64')}</script>`
    })
    .join('')
}
