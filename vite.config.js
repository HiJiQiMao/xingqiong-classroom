import { portableLibrary } from './scripts/portable-library.mjs'
import { practicePage } from './scripts/practice-page.mjs'
import { buildLessons } from './scripts/build-lessons.mjs'
import { subjectIndex } from './scripts/subject-index.mjs'
import { createHash } from 'node:crypto'
import { defineConfig } from 'vite'
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
import { basename, extname } from 'node:path'
const mime = { '.jpg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml' }
function inline(paths){
 const table={}
 for(const path of paths){const type=mime[extname(path)]; if(type)table[basename(path)]=`data:${type};base64,`+readFileSync('public/'+path).toString('base64')}
 return table
}
const filesAt=dir=>readdirSync('public/'+dir).map(f=>dir+'/'+f)
const text=file=>readFileSync(file,'utf8')
const bundledPractice=()=>`window.OrbitPracticePage=${JSON.stringify(practicePage())};`
async function classroom(pages){
 const extras=await buildLessons()
 const licenses=text('public/credits.txt')+'\n'+text('public/pdfjs/NOTICE.txt')
 mkdirSync('dist/runtime',{recursive:true})
 // File URLs cannot use module imports or fetch. Classic scripts also work in a WKWebView.
 for(const [name,files] of [['textures',filesAt('assets')],['media',[...filesAt('photos'),...filesAt('covers'),'mark.svg']]]){
   writeFileSync(`dist/runtime/${name}.js`,`window.${name}=${JSON.stringify(inline(files))};`)
 }
 writeFileSync('dist/runtime/practice.js',bundledPractice())
 writeFileSync('dist/runtime/exports.js',`document.body.insertAdjacentHTML('beforeend',${JSON.stringify(extras)});`)
 const catalog=subjectIndex().map(({search,...entry})=>entry)
 writeFileSync('dist/runtime/catalog.json',JSON.stringify(catalog,null,2))
 writeFileSync('dist/runtime/portable.js',portableLibrary('dist',catalog))
 let html=text('dist/index.html').replace(/<script id="file-entry">[\s\S]*?<\/script>/,'').replace(/<script type="module".*?<\/script>/,'').replaceAll(' crossorigin','').replace('</body>',()=>`<script type="text/plain" id="orbit-credits">${licenses.replace(/<\/script/gi,'<\\/script')}</script>
 ${pages ? '<script>'+text('scripts/pages-runtime.js')+'</script>' : `<script src="./runtime/textures.js"></script><script src="./runtime/media.js"></script><script src="./runtime/exports.js"></script>
 <script src="./runtime/practice.js"></script>`}
 <script src="./app.js" id="orbit-engine"></script></body>`)
 // Use the existing image URLs and PDF/player binaries on Pages. Embedded scripts stay
 // available for portable exports and for the regular folder and standalone builds.
 if (pages) {
   const version = createHash('sha256').update(text('dist/app.js')).digest('hex').slice(0, 12)
   html = html.replace('./app.js', './app.js?v=' + version)
     .replace('</head>', '<link rel="preload" as="image" crossorigin href="./assets/earth.jpg">\n  </head>')
 }
 // Make a copy of the engine available to the existing single-lesson export, without fetching local files.
 writeFileSync('dist/app.js',`window.orbitBoot=function(){\n${text('dist/app.js')}\n};window.orbitBoot();`)
 writeFileSync('dist/index.html',html)
}
export default defineConfig(({mode})=>({assetsInclude:['**/*.rgbe'],base:'./', build:{target:'es2020',chunkSizeWarningLimit:2050,rollupOptions:{output:{entryFileNames:'app.js',assetFileNames:'[name][extname]',format:'iife',inlineDynamicImports:true}}},plugins:[{
 name:'orbit-modules',
 configureServer(server){
  server.middlewares.use('/runtime/practice.js',(_,res)=>{
   res.setHeader('Content-Type','text/javascript; charset=UTF-8');res.end(bundledPractice())
  })
 },
 resolveId(id){if(id==='virtual:subjects')return '\0virtual:subjects'},
 load(id){if(id==='\0virtual:subjects')return `export default ${JSON.stringify(subjectIndex(f=>this.addWatchFile(f)))}`},
 transformIndexHtml:{order:'pre',handler:(html,ctx)=>html.replace('<!-- orbit-module -->',(ctx.server?'<script src="./runtime/practice.js"></script>':'')+'<script type="module" src="/src/main.js"></script>')}
},{name:'orbit-folder',apply:'build',closeBundle:()=>classroom(mode === 'pages')}]}))
