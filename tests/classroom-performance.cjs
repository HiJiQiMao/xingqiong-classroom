// Offline A/B benchmark for startup, model switches and browser-side work.
// Each page uses a fresh context. Alternate version order to reduce warm bias.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const samples=Math.max(2,Number(process.env.SAMPLES)||4),runs=[]
const baseline=process.env.BASELINE||'test-results/upgrade/baseline-1.0.html',next=process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 2.0.html'
const list=process.argv.includes('--baseline')?[['baseline',baseline]]:[['baseline',baseline],['stage',next]]
const output=process.env.BENCHMARK||'test-results/upgrade/performance.json'
const errors=[]
function median(values){const a=values.slice().sort((a,b)=>a-b),m=a.length>>1;return Math.round((a[m]+a[(a.length-1)>>1])*5)/10}
const aggregate=()=>Object.fromEntries(list.map(([name])=>{
 const rows=runs.filter(r=>r.name===name)
 return [name,Object.fromEntries(Object.keys(rows[0]||{}).filter(k=>typeof rows[0][k]==='number').map(k=>[k,median(rows.map(r=>r[k]))]))]
}))
async function go(){
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const rows=JSON.parse(fs.readFileSync('dist/runtime/catalog.json','utf8'))
  for(let n=0;n<samples;n++)for(const [name,file] of n%2?list.slice().reverse():list){
    const p=await browser.newPage({locale:'zh-CN',viewport:{width:1280,height:720},offline:true,reducedMotion:'reduce'})
    p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,150))})
    await p.addInitScript(()=>{
      const initial={long:[],firstModel:null};window.metrics=initial
      if(PerformanceObserver.supportedEntryTypes.includes('longtask'))new PerformanceObserver(list=>initial.long.push(...list.getEntries().map(e=>e.duration))).observe({type:'longtask'})
      const proto=window.WebGL2RenderingContext?.prototype
      if(proto)for(const k of ['drawElements','drawArrays']){
        const original=proto[k];proto[k]=function(...params){if(initial.firstModel===null&&this.canvas.closest?.('.v11-view'))initial.firstModel=performance.now();return original.apply(this,params)}
      }
    })
    await p.goto(pathToFileURL(path.resolve(file)).href,{waitUntil:'domcontentloaded'})
    await p.waitForFunction(()=>document.querySelector('.o12-showcase')&&(window.metrics.firstModel||document.querySelector('.v11-view.gl-unavailable')))
    await p.waitForTimeout(450)
    const first=await p.evaluate(()=>({dcl:performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0,model:window.metrics.firstModel||0,longest:Math.max(0,...window.metrics.long),startLong:window.metrics.long.reduce((a,b)=>a+b,0)}))
    const nav=await p.evaluate(async()=>{const start=performance.now();document.querySelector('[data-d10-page=courses]').click();await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));return performance.now()-start})
    const ids=['physics-72','math-1','bio-0','chem-31','geo-14','physics-31','physics-72','math-1'],delays=[]
    for(const id of ids){
      await p.locator('[data-o12-search]').fill(rows.find(r=>r.id===id).title)
      await p.locator(`[data-study="${id}"]`).first().waitFor()
      const delay=await p.evaluate(async id=>{
        const start=performance.now(),raf=()=>new Promise(done=>requestAnimationFrame(done))
        document.querySelector(`[data-study="${id}"]`).click()
        while(!document.querySelector('#lesson12 .l12-live')){await raf();if(performance.now()-start>12000)throw Error(id+' open timed out')}
        await raf();const total=performance.now()-start
        document.querySelector('#lesson12 .l12-header [data-act=close]').click();await raf();return total
      },id)
      delays.push(delay)
    }
    const record={name,file,bytes:fs.statSync(file).size,...first,nav,firstCourse:delays[0],switch:median(delays.slice(1)),repeat:median(delays.slice(-2)),delays}
    runs.push(record);console.log(n+1,name,'FCP',Math.round(first.fcp),'DCL',Math.round(first.dcl),'first',Math.round(delays[0]),'switch',record.switch)
    await p.close()
  }
  assert.deepEqual(errors,[])
 }finally{
  const medians=aggregate();console.log(medians);fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify({browser:browser.version(),medians,runs,errors},null,2));await browser.close()
 }
}
if(require.main===module)go().catch(e=>{console.error(e);process.exitCode=1})
