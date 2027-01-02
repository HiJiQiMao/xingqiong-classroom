// Run old and new single files in fresh, offline contexts. Work counts are
// deterministic for one viewport. Timing depends on the machine and its load.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const first=process.env.BASELINE||'test-results/upgrade/baseline-1.0.html',next=process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 3.0.html'
const files=process.argv.includes('--single')?[['stage',next]]:[['baseline',first],['stage',next]]
const output=process.env.PERF_LOG||'test-results/upgrade/performance-labs.json'
const samples=Math.max(2,Number(process.env.SAMPLES)||4),runs=[],issues=[]
const median=values=>{const a=values.slice().sort((a,b)=>a-b),m=a.length>>1;return Math.round((a[m]+a[(a.length-1)>>1])*5)/10}
function summary(){return Object.fromEntries(files.map(([name])=>{
 const rows=runs.filter(r=>r.name===name)
 return [name,Object.fromEntries(Object.keys(rows[0]||{}).filter(k=>typeof rows[0][k]==='number').map(k=>[k,median(rows.map(r=>r[k]))]))]
}))}
async function run(){
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',args:['--enable-unsafe-swiftshader','--disable-webgl']})
 try{
  for(let i=0;i<samples;i++)for(const [name,file] of i%2?files.slice().reverse():files){
   const p=await browser.newPage({locale:'zh-CN',viewport:{width:1280,height:720},offline:true,reducedMotion:'reduce'})
   p.on('pageerror',e=>issues.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url().slice(0,140))})
   await p.goto(pathToFileURL(path.resolve(file)).href,{waitUntil:'domcontentloaded'});await p.locator('.o12-showcase').waitFor();await p.waitForTimeout(160)
   const stats=await p.evaluate(async()=>{
    const next=()=>new Promise(done=>requestAnimationFrame(done)),q=sel=>document.querySelector(sel),all=sel=>[...document.querySelectorAll(sel)],measure=async fn=>{
     await next();const t=performance.now();fn();const sync=performance.now()-t;await next();await next();return {sync,painted:performance.now()-t}
    }
    const open=async route=>measure(()=>q(`[data-d10-page=${route}]`).click())
    const posters=window.OrbitLocal.poster,loaded=()=>Object.keys(posters).filter(k=>!Object.getOwnPropertyDescriptor(posters,k).get).length
    const before=loaded(),lab=await open('labs');await next();const read=loaded();const available=all('.g12-card').length,activated=all('.g12-card img[src]').length
    const filters=[]
    for(const group of ['力学','全部','热学','全部','光学','全部'])filters.push((await measure(()=>q(`[data-section="${group}"]`).click())).sync)
    const courses=await open('courses');const subject=[]
    for(const group of ['物理','化学','生物','全部','地理','全部'])subject.push((await measure(()=>q(`[data-o12-subject="${group}"]`).click())).sync)
    const lesson=q('.o12-grid [data-study="physics-12"]')||q('.o12-grid [data-study]')
    const id=lesson.dataset.study;lesson.click();let start=performance.now()
    while(!q('#lesson12 .l12-live')){await next();if(performance.now()-start>10000)throw Error('lesson: '+id)}await next()
    const close=await measure(()=>q('#lesson12 [data-act=close]').click());const reused=q(`[data-study="${id}"]`)===lesson
    return {available,before,read,activated,lab:lab.sync,labPaint:lab.painted,courses:courses.sync,coursePaint:courses.painted,close:close.sync,closePaint:close.painted,reused,filters,subject}
   });await p.close();assert.equal(stats.available,160);const row={name,...stats,filter:median(stats.filters),changeSubject:median(stats.subject)};runs.push(row);console.log(i+1,name,stats.read,stats.activated,Math.round(stats.lab),row.filter)
  }
  assert.deepEqual(issues,[])
 }finally{const medians=summary();console.log(medians);fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify({browser:browser.version(),medians,runs,issues},null,2));await browser.close()}
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
