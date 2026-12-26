import {bindPracticeScreen} from '../src/podium/practice-frame.js'
// The same offline document powers the embedded exercises and the separate B preview.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export function practicePage(){
  const names=['earth','2k_earth_nightmap','2k_earth_clouds']
  const maps=Object.fromEntries(names.map(k=>[k,`data:image/webp;base64,${readFileSync('public/textures6/'+k+'.webp').toString('base64')}`]))
  const script=source=>{assert(!/<\/script/i.test(source));return `<script>\n${source}\n</script>`}
  let subjects=0
  const bridge=`;(${bindPracticeScreen.toString()})({board,pause,paint,seek:setT,zoom:()=>zoom,
    state:()=>landing?null:{group:key,index,title:row()[0],question:row()[4],explanation:row()[3],choices:row().slice(5,8)}})`
  const page=readFileSync('docs/team-b-preview.html','utf8')
    .replace('</head>',()=>'<style>'+readFileSync('src/podium/practice-frame.css','utf8')+'</style></head>')
    .replace("    send('ready')",()=>bridge+"\n    send('ready')")
    .replace('<script src="team-b-earth.js"></script>',()=>script(`window.orbitMaps=${JSON.stringify(maps)}`)+script(readFileSync('docs/team-b-earth.js','utf8')))
    .replace(/<script src="\.\.\/(public\/subjects\/(math|geoPlus|english|chem)\.js)"><\/script>/g,(_,file)=>{subjects++;return script(readFileSync(file,'utf8'))})
    .replace("script-src 'self' file: 'unsafe-inline'","script-src 'unsafe-inline'").replace("img-src 'self' file: data:","img-src data:")
  assert(page.includes('practice-board')&&page.includes(bridge),'missing practice classroom bridge')
  assert.equal(subjects,4);assert(!/<script\s+src=|<link\s+|<img\s+src=/i.test(page))
  assert(page.includes('window.orbitMaps=')&&page.includes("connect-src 'none'"))
  for(const name of names)assert(page.includes(maps[name]))
  return page
}
