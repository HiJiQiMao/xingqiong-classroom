import { teachingBlocks } from './scripts/teaching-blocks.mjs'
import { portableLibrary } from './scripts/portable-library.mjs'
import { practicePage } from './scripts/practice-page.mjs'
import { buildLessons } from './scripts/build-lessons.mjs'
import { subjectIndex } from './scripts/subject-index.mjs'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { defineConfig } from 'vite'
import { encodeDirectory } from './src/library/directory.js'
import { chapterId, chapterKeys } from './src/library/chapters.js'
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
import { basename, extname, resolve } from 'node:path'

const mime = { '.glb': 'model/gltf-binary', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' }
function inline(paths) {
  const table = {}
  for (const path of paths) {
    const type = mime[extname(path)]
    if (!type) continue
    const bytes = readFileSync('public/' + path)
    // Compress only the embedded models. Pages keeps the GLBs addressable
    // as regular files, and a byte-for-byte round trip is tested at release.
    const pack = type === 'model/gltf-binary'
    table[basename(path)] = `data:${pack ? 'application/gzip' : type};base64,` +
      (pack ? gzipSync(bytes, { level: 9 }) : bytes).toString('base64')
  }
  return table
}
const filesAt = dir => readdirSync('public/' + dir).map(file => dir + '/' + file)
const text = file => readFileSync(file, 'utf8')
function directoryBlocks(rows) {
  const { catalog, search } = encodeDirectory(rows)
  const json = value => JSON.stringify(value).replaceAll('<', '\\u003c')
  const light = readFileSync('src/library/daylight.rgbe').toString('base64')
  return `<script type="application/json" id="orbit-catalog">${json(catalog)}</script>
 <script type="application/json" id="orbit-search">${json(search)}</script>
 ${teachingBlocks(rows)}
 <script type="text/plain" id="orbit-light">${light}</script>`
}
const bundledPractice = () => `window.OrbitPracticePage=${JSON.stringify(practicePage())};`

async function classroom(pages) {
  const extras = await buildLessons()
  const licenses = text('public/credits.txt') + '\n' + text('public/pdfjs/NOTICE.txt')
  mkdirSync('dist/runtime', { recursive: true })
  for (const [name, files] of [['textures', filesAt('assets')], ['media', [...filesAt('photos'), ...filesAt('covers'), 'mark.svg']]]) {
    writeFileSync(`dist/runtime/${name}.js`, `window.${name}=${JSON.stringify(inline(files))};`)
  }
  writeFileSync('dist/runtime/practice.js', bundledPractice())
  writeFileSync('dist/runtime/exports.js', `document.body.insertAdjacentHTML('beforeend',${JSON.stringify(extras)});`)
  const full = subjectIndex()
  const catalog = full.map(({ search, ...entry }) => entry)
  writeFileSync('dist/runtime/catalog.json', JSON.stringify(catalog, null, 2))
  writeFileSync('dist/runtime/portable.js', portableLibrary('dist', catalog))
  let html = text('dist/index.html')
    .replace(/<script id="file-entry">[\s\S]*?<\/script>/, '')
    .replace(/<script type="module".*?<\/script>/, '')
    .replaceAll(' crossorigin', '')
    .replace('</body>', () => `${directoryBlocks(full)}
 <script type="text/plain" id="orbit-credits">${licenses.replace(/<\/script/gi, '<\\/script')}</script>
 ${pages ? '<script>' + text('scripts/pages-runtime.js') + '</script>' : `<script src="./runtime/textures.js"></script><script src="./runtime/media.js"></script><script src="./runtime/exports.js"></script>
 <script src="./runtime/practice.js"></script>`}
 <script src="./app.js" id="orbit-engine"></script></body>`)
  const css = text('dist/style.css')
  if (!css || /<\/style/i.test(css)) throw Error('课堂样式打包异常')
  html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/style\.css"[^>]*>/, () => `<style id="orbit-skin">${css}</style>`)
  if (!html.includes('id="orbit-skin"')) throw Error('缺失离线样式')
  if (pages) {
    const version = createHash('sha256').update(text('dist/app.js')).digest('hex').slice(0, 12)
    html = html.replace('./app.js', './app.js?v=' + version)
      .replace('</head>', '<link rel="preload" as="image" crossorigin href="./assets/earth.jpg">\n  </head>')
  }
  // The classroom reads these synchronously at startup or when opening a lesson.
  // Fail the build before Pages can publish a shell with missing course data.
  const boot = html.indexOf('<script src="./app.js')
  const required = ['orbit-catalog', 'orbit-search', 'orbit-light', ...chapterKeys.map(chapterId)]
  for (const id of required) {
    const pos = html.indexOf('id="' + id + '">')
    if (pos < 0 || pos >= boot) throw new Error('课堂入口缺少启动数据 ' + id)
  }
  writeFileSync('dist/app.js', `window.orbitBoot=function(){\n${text('dist/app.js')}\n};window.orbitBoot();`)
  writeFileSync('dist/index.html', html)
}

export default defineConfig(({ mode }) => ({
  assetsInclude: ['**/*.rgbe'],
  base: './',
  build: {
    target: 'es2020',
    // Keep styles native. They can be parsed in the head while offline assets load.
    cssCodeSplit: false,
    chunkSizeWarningLimit: 2050,
    rollupOptions: {
      output: { entryFileNames: 'app.js', assetFileNames: '[name][extname]', format: 'iife', inlineDynamicImports: true },
    },
  },
  plugins: [{
    name: 'orbit-modules',
    configureServer(server) {
      server.middlewares.use('/runtime/practice.js', (_, res) => {
        res.setHeader('Content-Type', 'text/javascript; charset=UTF-8')
        res.end(bundledPractice())
      })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const dev = ctx.server
          ? directoryBlocks(subjectIndex(file => ctx.server.watcher.add(resolve(file)))) + '<script src="./runtime/practice.js"></script>'
          : ''
        return html.replace('<!-- orbit-module -->', () => dev + '<script type="module" src="/src/main.js"></script>')
      },
    },
  }, { name: 'orbit-folder', apply: 'build', closeBundle: () => classroom(mode === 'pages') }],
}))
