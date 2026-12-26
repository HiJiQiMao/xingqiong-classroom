// The single-file loader may become visible before the last texture is read.
// Interrupt that exact interval instead of making an assumption about timing.
const path=require('node:path'),fs=require('node:fs'),os=require('node:os'),{pathToFileURL}=require('node:url')
const {strict:assert}=require('node:assert'),{chromium}=require('playwright')
const file=path.resolve(process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 2.0.html')
async function run(){
  const b=await chromium.launch({channel:process.env.CHANNEL||'chrome',args:['--disable-webgl']})
  const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'classroom-start-')),cut=path.join(scratch,'partial.html')
  const problems=[],results=[]
  try{
    const source=fs.readFileSync(file,'utf8'),i=source.indexOf('<template id="orbit-embedded">')
    assert.ok(i>0&&source.indexOf('<script id="orbit-engine">')<i)
    fs.writeFileSync(cut,source.slice(0,i+16000))
    for(const intent of ['courses','search','cancel','story','damaged']){
      const p=await b.newPage({offline:true,locale:'zh-CN',reducedMotion:'reduce',viewport:{width:1280,height:720},hasTouch:true})
      p.setDefaultTimeout(11000)
      p.on('pageerror',e=>problems.push([intent,e.message]));p.on('console',m=>{if(m.type()==='error')problems.push([intent,m.text().slice(0,200)])})
      p.on('request',req=>{if(/^https?:/i.test(req.url())||req.url().startsWith('file:')&&req.resourceType()!=='document')problems.push([intent,req.url().slice(0,200)])})
      await p.addInitScript(intent=>{
        localStorage['orbit-v2-history']=JSON.stringify({'earth-4':{date:1963421765330},'solid-0':{date:1963421753440}})
        localStorage['orbit-v12-progress']=JSON.stringify({'english-18':{date:1963421764310,value:.5}})
        const observer=new MutationObserver(()=>{
          const entry=document.querySelector('[data-d10-page="courses"]')
          if(!entry||!window.OrbitPending||!document.querySelector('.o12-showcase'))return
          observer.disconnect();window.firstFrame={at:performance.now(),early:!document.getElementById('orbit-complete'),media:Object.keys(media).length}
          const key=(k,ctrlKey=false)=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k,ctrlKey,bubbles:true,cancelable:true}))
          if(intent==='search')key('k',true)
          if(['courses','cancel','damaged'].includes(intent)){
            document.querySelector('[data-d10-page="labs"]').click();entry.click()
            if(intent==='cancel')key('Escape')
          }
        });observer.observe(document,{subtree:true,childList:true})
      },intent)
      await p.goto(pathToFileURL(intent==='damaged'?cut:file).href+(intent==='story'?'#study/english-8':''))
      const expected={courses:'.o12-hub',search:'#sq-assistant[open] input[type=search]',cancel:'.v11-view.gl-unavailable',story:'.r12-points',damaged:'.sq-boot.damaged'}[intent]
      await p.locator(expected).first().waitFor()
      const sample=await p.evaluate(()=>({...window.firstFrame,ready:!window.OrbitPending,busy:document.querySelectorAll('[aria-busy=true]').length,assets:Object.keys(media).length,models:Object.keys(OrbitLocal.poster).length,tableCount:document.querySelectorAll('template[id^=orbit-]').length,engine:!!window.orbitBoot}))
      assert.ok(sample.engine&&sample.early&&sample.media>6&&sample.media<100)
      if(intent==='damaged'){assert.equal(sample.ready,false);assert.equal(await p.locator('#desktop10[inert]').count(),1)}
      else assert.ok(sample.ready&&sample.busy===0&&sample.assets>160&&sample.models===160&&sample.tableCount===1)
      results.push(intent);await p.close()
    }
    console.log({results,problems});assert.deepEqual(problems,[])
  }finally{await b.close();if(fs.existsSync(cut))fs.unlinkSync(cut);fs.rmdirSync(scratch)}
}
if(require.main===module)run().catch(error=>{console.error(error);process.exitCode=1})
