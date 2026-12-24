// Exercise the actual Download button and open the result alone in a fresh, offline browser profile.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
async function testExport(){
 const {chromium}=require('playwright')
 const folder=process.argv.includes('--folder'),out=path.resolve(process.env.CHECKS||'test-results/portable',folder?'from-folder':'from-file')
 const file=path.resolve(process.env.ORBIT_INTEGRATED_FILE||`dist/${folder?'index.html':'星穹课堂 1.0.html'}`)
 const catalog=JSON.parse(fs.readFileSync('dist/runtime/catalog.json','utf8'))
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 const errors=[],report=[],marker='private_note_export_check_12',base=pathToFileURL(file).href
 fs.mkdirSync(out,{recursive:true})
 async function visit(url,single){
  const p=await browser.newPage({offline:true,acceptDownloads:true,viewport:{width:1440,height:900},reducedMotion:'reduce'})
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
  p.on('request',r=>{if(/^https?:/.test(r.url())||(single&&r.url().startsWith('file:')&&r.url().split('#')[0]!==url))errors.push(r.url().slice(0,150))})
  p.setDefaultTimeout(8000);await p.goto(url);return p
 }
 async function exportFrom(p,n){
  await p.locator('#studio[open][data-rig="pendulum"]').waitFor()
  await p.evaluate(v=>{localStorage.setItem('orbit-notes',JSON.stringify({private:v}));localStorage.setItem('orbit-v12-progress',JSON.stringify({'math-3':{note:v}}))},marker)
  await p.locator('[data-lab=pack]').click()
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('[data-lab=bundle]').click()])
  const target=path.join(out,`pass-${n}`,'lesson.html');fs.mkdirSync(path.dirname(target),{recursive:true});await download.saveAs(target)
  const html=fs.readFileSync(target,'utf8');assert(!html.includes(marker));assert(html.includes('orbit-credits')&&html.includes('Apache License'))
  await p.close()
  const copy=await visit(pathToFileURL(target).href,true);await copy.locator('#studio[open][data-rig="pendulum"]').waitFor()
  const assets=await copy.evaluate(()=>({subjects:Object.keys(window.OrbitLocal?.lessons||{}).length,books:Object.keys(window.OrbitLocal?.panels||{}).length,posters:Object.keys(window.OrbitLocal?.poster||{}).length,practice:!!window.OrbitPracticePage}))
  report.push({n,bytes:fs.statSync(target).size,assets});console.log(report.at(-1))
  if(n===1){
   await copy.locator('#studio [data-home10]').click();await copy.locator('.o12-showcase').waitFor()
   await copy.evaluate(()=>document.querySelector('[data-d10-page=courses]').click())
   for(const id of ['math-3','english-17','physics-43','physics-86','chem-4','chem-20']){
    const c=catalog.find(c=>c.id===id);await copy.locator('[data-o12-search]').fill(c.title);await copy.locator(`[data-study="${id}"]`).first().click()
    const lesson=copy.locator('#lesson12');await lesson.locator('.l12-live,.l12-wait [data-act=reload]').first().waitFor();assert.equal(await lesson.locator('[data-act=reload]').count(),0,`export failed to reopen ${id}`)
    if(id==='physics-86'){
     await lesson.locator('[data-moment="1"]').click();assert.match(await lesson.locator('.l12-readout').textContent(),/粘连后.*总动量 6 /)
     await lesson.locator('[data-tab="1"]').click();assert.match(await lesson.locator('.l12-why').textContent(),/动能从 18 J 减至 6 J/)
    }
    if(id==='math-3')assert.equal(await lesson.locator('[data-reason]').count(),4)
    if(c.practice){const f=copy.frameLocator('#orbit-practice iframe');await lesson.locator('[data-act=practice]').click();await f.getByRole('heading',{name:c.practice.title,exact:true}).first().waitFor();await f.locator('#exit-practice').click();await copy.locator('#orbit-practice').waitFor({state:'hidden'})}
    await lesson.locator('[data-act=close]').first().click()
   }
   await copy.locator('[data-d10-page="home"]').first().click()
   await copy.locator('.v11-studio').first().click();await copy.locator('[data-section="经典实验"]').click()
   await copy.locator('[data-d10-rig=pendulum]').first().click()
  }
  const expected=catalog.filter(c=>c.poster).map(c=>c.id).sort()
  assert.deepEqual(await copy.evaluate(()=>Object.keys(window.OrbitLocal.poster).sort()),expected)
  assert.deepEqual(assets,{subjects:7,books:20,posters:expected.length,practice:true});return copy
 }
 try{
  let p=await visit(base,!folder);await p.locator('.v11-studio').first().click();await p.locator('[data-section="经典实验"]').click();await p.locator('[data-d10-rig=pendulum]').first().click()
  for(let n=1;n<=2;n++)p=await exportFrom(p,n)
  assert(Math.abs(report[1].bytes-report[0].bytes)<10000,'export size grew');assert.deepEqual(errors,[])
 }catch(e){errors.push(e.message.slice(0,450));throw e}finally{console.log({folder,errors});fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({report,errors},null,2));await browser.close()}
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)testExport().catch(e=>{console.error(e);process.exitCode=1})
