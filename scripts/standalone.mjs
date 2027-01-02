// Package only built files, never browser storage or imported textbooks.
import {readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {portableLibrary} from './portable-library.mjs'
const root='dist', text=name=>readFileSync(join(root,name),'utf8')
const rows=JSON.parse(text('runtime/catalog.json'))
const escapeScript=src=>src.replace(/<\/script/gi,'<\\/script')
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c')
function payload(name, prefix, suffix=';'){
  const code=text('runtime/'+name+'.js').trim()
  if(!code.startsWith(prefix)||!code.endsWith(suffix))throw Error('离线资源格式异常 '+name)
  return JSON.parse(code.slice(prefix.length,-suffix.length))
}
const media=payload('media','window.media=')
const textures=payload('textures','window.textures=')
const exportsHTML=payload('exports',"document.body.insertAdjacentHTML('beforeend',",');')
const practice=payload('practice','window.OrbitPracticePage=')
// Let the browser paint the actual desktop before it reaches the large, inert
// asset table. These are only the images referenced by the desktop itself or
// by a returning teacher's recent classic lessons. No asset is stored twice.
const front=['<template id="orbit-front">']
const immediate=/^(?:mark\.svg$|skydawn\.webp$|earth-standby\.webp$|daylab\.webp$|field-tile-|exhibit-|classic-|v11-|[a-z]+-\d+\.webp$)/
const blocks=['<template id="orbit-embedded">']
function add(table,key,value){
  if(!/^[\w.-]+$/.test(key)||!value||/<\/script/i.test(value))throw Error('非法资源 '+key)
  const target=table==='media'&&immediate.test(key)?front:blocks
  target.push(`<script type="text/plain" data-orbit-table="${table}" data-key="${key}">${value}</script>`)
}
for(const [name,table] of Object.entries({media,textures}))
  for(const [key,value] of Object.entries(table))add(name,key,value)
const library=portableLibrary(root,rows,add)
blocks.push(`<script type="application/json" id="orbit-activity">${json(practice)}</script></template>`)
const scripts={
  'runtime/textures.js':front.join('\n')+'</template>',
  'runtime/media.js':'',
  'runtime/exports.js':'',
  'runtime/practice.js':`<script>${escapeScript(library)}window.OrbitDefineLibrary()</script>`,
  'app.js':`<script id="orbit-engine">${escapeScript(text('app.js'))}</script>\n${blocks.join('\n')}\n${exportsHTML}<span id="orbit-complete" hidden></span>`,
}
let html=text('index.html').replace('href="./mark.svg"',()=>`href="${media['mark.svg']}"`)
html=html.replace(/<script src="\.\/([^"]+)"[^>]*><\/script>/g,(_,name)=>{
  if(!Object.hasOwn(scripts,name))throw Error('未知脚本 '+name)
  const value=scripts[name]
  delete scripts[name]
  return value
})
if(Object.keys(scripts).length||!html.includes('id="orbit-pdf"')||!html.includes('id="orbit-player"'))
  throw Error('离线资源不完整')
const output=join(root,'星穹课堂 3.0.html')
writeFileSync(output,html)
console.log(output,rows.length+' 课',rows.filter(c=>c.poster).length+' 张封面',(Buffer.byteLength(html)/1048576).toFixed(1)+' MiB')
