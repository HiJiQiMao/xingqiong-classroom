// Check local asset bytes after standalone builds or repeated portable exports.
// Usage: node tests/release-assets.cjs [path-to-standalone-html ...]
const fs=require('node:fs')
const assert=require('node:assert/strict')
function verify(file) {
  const html=fs.readFileSync(file,'utf8')
  const catalog=JSON.parse(fs.readFileSync('dist/runtime/catalog.json','utf8'))
  function payload(name, prefix, suffix=';') {
    const source=fs.readFileSync('dist/runtime/'+name+'.js','utf8').trim()
    assert(source.startsWith(prefix)&&source.endsWith(suffix))
    return JSON.parse(source.slice(prefix.length,-suffix.length))
  }
  const data={media:{},textures:{},panels:{},poster:{}}
  const template=html.match(/<template id="orbit-embedded">([\s\S]*?)<\/template>/)?.[1]
  assert(template,'missing offline data')
  for(const [,name,key,value] of template.matchAll(/<script type="text\/plain" data-orbit-table="(\w+)" data-key="([^"]+)">([\s\S]*?)<\/script>/g)){
    assert(!Object.hasOwn(data[name],key),key)
    data[name][key]=value
  }
  for(const name of ['media','textures']){
    const source=payload(name,'window.'+name+'=')
    assert.deepEqual(Object.keys(data[name]).sort(),Object.keys(source).sort())
    for(const [key,src] of Object.entries(source))assert(data[name][key]===src,'changed asset '+key)
  }
  for(const {id,poster,index,group} of catalog){
    if(poster)assert(data.poster[id]==='data:image/webp;base64,'+fs.readFileSync('dist/'+poster).toString('base64'),'poster '+id)
    if(group==='english'){
      const story=fs.readFileSync('dist/subjects/panels/'+String(index).padStart(2,'0')+'.js','utf8').trim()
      assert(story.startsWith('window.OrbitPanels('+index+','))
      const contents=JSON.parse(story.slice(story.indexOf(',')+1,-2))
      assert(JSON.stringify(contents)===JSON.stringify(JSON.parse(data.panels[index])),'book '+index)
    }
  }
  assert.equal(Object.keys(data.poster).length,93)
  assert.equal(Object.keys(data.panels).length,20)
  const practice=template.match(/<script type="application\/json" id="orbit-activity">([\s\S]*?)<\/script>/)?.[1]
  assert(JSON.parse(practice)===payload('practice','window.OrbitPracticePage='),'invalid activities')
  const exportsHTML=payload('exports',"document.body.insertAdjacentHTML('beforeend',",');')
  for(const id of ['orbit-player','orbit-pdf','orbit-credits']){
    const regex=new RegExp('<script type="text/plain" id="'+id+'">([\\s\\S]*?)</script>')
    const reference=id==='orbit-credits'?fs.readFileSync('dist/index.html','utf8'):exportsHTML
    const content=html.match(regex)?.[1]
    assert(content && content.replaceAll('\r\n','\n')===reference.match(regex)[1].replaceAll('\r\n','\n'),id)
  }
  assert(!/<script[^>]+ src=/.test(html.split('<script id="orbit-engine">')[0].replace(template,'')))
  console.log(file,Object.fromEntries(Object.entries(data).map(([k,obj])=>[k,Object.keys(obj).length])),'practice, PDF, player and credits intact')
}
if(!process.env.NODE_TEST_CONTEXT && require.main===module) {
  const files=process.argv.slice(2)
  for(const file of files.length?files:['dist/星穹课堂 12.0.html'])verify(file)
}
