// Exercise an in-place upgrade with two real releases. Use a temporary copy
// under a fresh browser profile. Neither input file nor any teacher data changes.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const old=path.resolve(process.env.BASELINE||'test-results/upgrade/baseline-1.0.html')
const next=path.resolve(process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 3.0.html')
async function upgrade(){
  const channel=process.env.CHANNEL||'chrome'
  const result=path.resolve('test-results/upgrade','migration-'+channel)
  fs.mkdirSync(result,{recursive:true})
  const copy=path.join(result,'课堂测试副本.html'),url=pathToFileURL(copy).href
  const mark='仅保存在测试浏览器中_21v'
  const data={channel,steps:[],errors:[]}
  const browser=await chromium.launch({channel,args:['--enable-unsafe-swiftshader']})
  const page=await browser.newPage({offline:true,acceptDownloads:true,viewport:{width:1440,height:900},locale:'zh-CN',reducedMotion:'reduce'})
  page.setDefaultTimeout(20000)
  page.on('pageerror',e=>data.errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')data.errors.push(e.text().slice(0,140))})
  page.on('request',r=>{if(/^https?:/.test(r.url())||r.url().startsWith('file:')&&r.url().split('#')[0]!==url)data.errors.push(r.url().slice(0,200))})
  const el=sel=>page.locator(sel).first(),click=s=>el(s).click(),wait=s=>el(s).waitFor(),hidden=s=>el(s).waitFor({state:'hidden'})
  const nav=x=>click(`[data-d10-page=${x}]:visible`)
  const download=async sel=>{
    const [file]=await Promise.all([page.waitForEvent('download',{timeout:45000}),click(sel)])
    const content=fs.readFileSync(await file.path())
    assert.ok(!content.includes(Buffer.from(mark)))
    return {name:file.suggestedFilename(),mimeType:sel.endsWith('json]')?'application/json':'text/html',buffer:content}
  }
  const load=async input=>{
    await page.goto('about:blank');fs.copyFileSync(input,copy)
    await page.goto(url);await wait('.o12-showcase')
  }
  const snapshot=()=>page.evaluate(()=>Object.fromEntries(['orbit-v2-plan','orbit-v5-plans','orbit-v5-shelf','orbit-v12-progress','orbit-stars'].map(k=>[k,localStorage.getItem(k)])))
  try{
    await load(old);assert.match(await page.title(),/1\.0/)
    await nav('books');await click('[data-op=book]');await wait('#folio[open]');await click('#folio [data-b=star]')
    await el('#folio textarea').fill(mark);await click('#folio [data-b=next]');await click('#folio [data-b=prev]')
    await click('#folio [data-b=close]');await hidden('#folio')
    const c=JSON.parse(fs.readFileSync('dist/runtime/catalog.json','utf8')).find(x=>x.id==='math-3')
    await nav('courses');await el('[data-o12-search]').fill(c.title);await click('[data-study="math-3"]');await wait('#lesson12 .l12-live')
    await click('#lesson12 [data-act=fav]');await click('#lesson12 [data-act=record]');await click('#lesson12 [data-tab="3"]')
    await el('#lesson12 textarea').fill(mark);await click('#lesson12 [data-act=close]');await hidden('#lesson12')
    await nav('plans');await click('[data-pl=template]');await click('[data-pl=store]');await click('[data-pl=tools]')
    const json=await download('[data-pl=json]'),html=await download('[data-pl=pack]')
    const original=JSON.parse(json.buffer.toString('utf8'));assert.equal(original.rows.length,5)
    const before=await snapshot();assert.ok(Object.values(before).every(Boolean),'1.0 data should exist before upgrade')
    data.steps.push('previous version saved progress, bookmarks, favorites, plans and notes')
    await load(next);assert.equal(await page.title(),'星穹课堂 3.0')
    assert.deepEqual(await snapshot(),before)
    assert.equal(await el('.sq-continue h2').innerText(),c.title)
    await click('.sq-continue');await wait('#lesson12 .l12-live')
    assert.equal(await el('#lesson12 [data-act=fav]').getAttribute('aria-pressed'),'true')
    await click('#lesson12 [data-tab="3"]');assert.equal(await el('#lesson12 textarea').inputValue(),mark)
    assert.equal(await page.locator('#lesson12 [data-recall]').count(),1)
    await click('#lesson12 [data-act=close]');await hidden('#lesson12');await nav('books');await click('[data-op=book]')
    await wait('#folio[open]');assert.equal(await el('#folio textarea').inputValue(),mark)
    await click('#folio [data-b=close]');await hidden('#folio');data.steps.push('same-address upgrade and resume')
    await nav('plans');await click('[data-sequence=open]');await click('[data-editor=saved]');await wait('[data-legacy=draft]')
    page.on('dialog',dialog=>dialog.accept())
    for(const file of [json,html]){
      await click('[data-deck=empty]');await hidden('[data-order="0"]')
      await el('#sq-deck input[type=file]').setInputFiles(file);await wait('#sq-deck [data-order="4"]')
      const draft=await page.evaluate(()=>JSON.parse(localStorage.getItem('orbit-teaching-slides-2')))
      assert.equal(draft.title,original.title);assert.deepEqual(draft.steps.map(item=>item.id),original.rows.map(item=>item.id))
      await click('[data-deck=play]');await wait('#sq-slides[data-step="0"]')
      for(let i=1;i<5;i++){await page.keyboard.press('PageDown');await wait(`#sq-slides[data-step="${i}"]`)}
      await click('[data-turn=end]');await wait('#sq-deck[open]');data.steps.push(file.mimeType+' reimported and played')
    }
    // Entering classic courses may serialize fields in a different order.
    // Compare every saved field, keeping array order significant.
    const final=await snapshot()
    for(const k of ['orbit-v2-plan','orbit-v5-plans','orbit-v5-shelf'])assert.deepEqual(JSON.parse(final[k]),JSON.parse(before[k]))
    assert.deepEqual(data.errors,[]);console.log(JSON.stringify(data))
  }catch(error){
    await page.screenshot({path:path.join(result,'failure.png')}).catch(()=>{});throw error
  }finally{
    await browser.close();if(fs.existsSync(copy))fs.unlinkSync(copy)
    fs.writeFileSync(path.join(result,'result.json'),JSON.stringify(data,null,2))
  }
}
upgrade().catch(e=>{console.error(e);process.exitCode=1})
