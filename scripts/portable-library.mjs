// The folder edition loads one library script on export. The single file places heavy
// images in native text blocks and uses the same seven subject factories.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {primaryFile} from '../src/library/lesson-files.js'
import {groups} from '../src/library/registry.js'
import {models} from '../src/library/models.js'
import {embeddedAssets} from './embedded-assets.mjs'
export function portableLibrary(root,rows,embed){
 const text=name=>readFileSync(join(root,name),'utf8')
 const data=(name,type)=>'data:'+type+';base64,'+readFileSync(join(root,name)).toString('base64')
 const poster=Object.fromEntries(rows.filter(c=>c.poster).map(c=>[c.id,data(c.poster,'image/webp')]))
 for(const id of Object.keys(models))if(!poster[id])throw Error(`缺少封面 ${id}`)
 const lessons=groups.map(g=>`${JSON.stringify(g)}:()=>{\n${text(primaryFile(g))}\n}`).join(',\n')
 const panels=rows.filter(c=>c.group==='english').map(({index})=>{
   const file=text('subjects/panels/'+String(index).padStart(2,'0')+'.js')
   if(embed){
     const match=file.trim().match(/^window\.OrbitPanels\((\d+),([\s\S]+)\);$/)
     if(!match||Number(match[1])!==index)throw Error('绘本序号异常 '+index)
     const frames=JSON.parse(match[2])
     if(frames.length!==3)throw Error('绘本页数异常 '+index)
     embed('panels',index,JSON.stringify(frames).replaceAll('<','\\u003c'))
   }
   return `${index}:()=>{\n${file}\n}`
 }).join(',\n')
 if(embed)for(const [key,value] of Object.entries(poster))embed('poster',key,value)
 const assets=embed
   ? `const {poster,panels}=(${embeddedAssets.toString()})();`
   : `const poster=${JSON.stringify(poster)},panels={${panels}};`
 return `window.OrbitDefineLibrary=function(){\n${assets}\nwindow.OrbitLocal={embedded:${Boolean(embed)},poster,lessons:{${lessons}},panels};\n};\n`
}
