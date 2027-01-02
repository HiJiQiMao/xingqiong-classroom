// Check local asset bytes after standalone builds or repeated portable exports.
// Usage: node tests/release-assets.cjs [path-to-standalone-html ...]
const fs=require('node:fs')
const assert=require('node:assert/strict')
function verify(file,modelIds,teachingBlocks,portableLibrary) {
  const html=fs.readFileSync(file,'utf8')
  const catalog=JSON.parse(fs.readFileSync('dist/runtime/catalog.json','utf8'))
  function payload(name, prefix, suffix=';') {
    const source=fs.readFileSync('dist/runtime/'+name+'.js','utf8').trim()
    assert(source.startsWith(prefix)&&source.endsWith(suffix))
    return JSON.parse(source.slice(prefix.length,-suffix.length))
  }
  const data={media:{},textures:{},panels:{},poster:{}}
  const front=html.match(/<template id="orbit-front">([\s\S]*?)<\/template>/)?.[1]||''
  const template=html.match(/<template id="orbit-embedded">([\s\S]*?)<\/template>/)?.[1]
  // Both export formats are self-contained. Read fixed JSON/data boundaries only.
  // Do not evaluate the scripts in a teacher's exported HTML.
  function block(open,close='</script>',source=html){
    const start=source.indexOf(open),end=source.indexOf(close,start+open.length)
    assert(start!==-1&&end>start+open.length,'missing offline block '+open)
    return source.slice(start+open.length,end)
  }
  const escaped=s=>s.replaceAll('\r\n','\n').replace(/<\/script/gi,'<\\/script')
  let practice
  const library=block('<script>window.OrbitDefineLibrary=')
  assert(library.endsWith(';window.OrbitDefineLibrary()')||library.endsWith(';\nwindow.OrbitDefineLibrary()'),'library boot call missing')
  if(template){
    if(front){
      assert(html.indexOf('<template id="orbit-front">')<html.indexOf('<script id="orbit-engine">'))
      assert(html.indexOf('<script id="orbit-engine">')<html.indexOf('<template id="orbit-embedded">'))
      assert(html.includes('<span id="orbit-complete" hidden></span>'),'incomplete file')
    }
    for(const [,name,key,value] of (front+template).matchAll(/<script type="text\/plain" data-orbit-table="(\w+)" data-key="([^"]+)">([\s\S]*?)<\/script>/g)){
      assert(Object.hasOwn(data,name)&&!Object.hasOwn(data[name],key),key)
      data[name][key]=value
    }
    practice=block('<script type="application/json" id="orbit-activity">','</script>',template)
  }else{
    const assets=block('<script id="orbit-assets">window.media=').split(';window.textures=')
    assert.equal(assets.length,2,'media and texture tables')
    data.media=JSON.parse(assets[0]);data.textures=JSON.parse(assets[1])
    practice=block('<script>window.OrbitPracticePage=')
    data.poster=JSON.parse(block('const poster=',',panels={',library))
    for(const [,index,json] of library.matchAll(/window\.OrbitPanels\((\d+),(\[.*?\])\);/g)){
      assert(!Object.hasOwn(data.panels,index),'duplicate book '+index)
      data.panels[index]=json
    }
  }
  const programs=portableLibrary('dist',catalog,template?()=>{}:undefined).trim()
  assert('window.OrbitDefineLibrary='+library.replace(/;\s*window\.OrbitDefineLibrary\(\)$/,';')===escaped(programs),'course factories differ from build')
  const engine=block('<script id="orbit-engine">').replace(/;$/,'')
  assert(engine===escaped(fs.readFileSync('dist/app.js','utf8').trim()).replace(/;$/,''),'engine differs from build')
  for(const name of ['media','textures']){
    const source=payload(name,'window.'+name+'=')
    assert.deepEqual(Object.keys(data[name]).sort(),Object.keys(source).sort())
    for(const [key,src] of Object.entries(source)){
      assert(data[name][key]===src,'changed asset '+key)
      if(name==='media'&&key.endsWith('.glb')){
        const compressed=Buffer.from(src.slice(src.indexOf(',')+1),'base64')
        const bytes=src.startsWith('data:application/gzip;')?require('node:zlib').gunzipSync(compressed):compressed
        assert(bytes.equals(fs.readFileSync('public/covers/'+key)),'changed model '+key)
      }
    }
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
  const catalogPosters=catalog.filter(c=>c.poster).map(c=>c.id).sort()
  assert.deepEqual(catalogPosters,modelIds,'catalog must contain every registered model and no orphan posters')
  assert.deepEqual(Object.keys(data.poster).sort(),modelIds,'offline model covers')
  assert.ok(modelIds.length>=160,'missing original or additional models')
  assert.equal(Object.keys(data.panels).length,20)
  assert(JSON.parse(practice)===payload('practice','window.OrbitPracticePage='),'invalid activities')
  const exportsHTML=payload('exports',"document.body.insertAdjacentHTML('beforeend',",');')
  const referenceHTML=fs.readFileSync('dist/index.html','utf8')
  for(const id of ['orbit-catalog','orbit-search','orbit-light']){
    const re=new RegExp('<script type="[^"]+" id="'+id+'">([\\s\\S]*?)</script>')
    const value=html.match(re)?.[1]
    assert(value&&value===referenceHTML.match(re)?.[1],'missing or changed '+id)
    if(id==='orbit-light')assert(Buffer.from(value,'base64').equals(fs.readFileSync('src/library/daylight.rgbe')),'lighting bytes')
    else assert.equal(JSON.parse(value).length,catalog.length,id)
  }
  for(const block of teachingBlocks(catalog).split('\n'))assert(html.includes(block),'missing or changed subject guide '+block.slice(0,62))
  for(const id of ['orbit-player','orbit-pdf','orbit-credits']){
    const regex=new RegExp('<script type="text/plain" id="'+id+'">([\\s\\S]*?)</script>')
    const reference=id==='orbit-credits'?referenceHTML:exportsHTML
    const content=html.match(regex)?.[1]
    assert(content && content.replaceAll('\r\n','\n')===reference.match(regex)[1].replaceAll('\r\n','\n'),id)
  }
  const markup=html.replace(template||'','').replace(front,'').replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi,'<script$1></script>')
  assert(!/<script[^>]+\ssrc\s*=/i.test(markup),'external script in standalone HTML')
  console.log(file,Object.fromEntries(Object.entries(data).map(([k,obj])=>[k,Object.keys(obj).length])),'practice, PDF, player and credits intact')
}
if(!process.env.NODE_TEST_CONTEXT && require.main===module) {
  const files=process.argv.slice(2)
  Promise.all([import('../src/library/models.js'),import('../scripts/teaching-blocks.mjs'),import('../scripts/portable-library.mjs')]).then(([{models},{teachingBlocks},{portableLibrary}])=>{
    for(const file of files.length?files:['dist/星穹课堂 3.0.html'])verify(file,Object.keys(models).sort(),teachingBlocks,portableLibrary)
  }).catch(e=>{console.error(e);process.exitCode=1})
}
