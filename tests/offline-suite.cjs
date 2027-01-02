// Common entry for teacher workflows. Exercise the real, offline HTML in an
// ephemeral profile with local storage, pointer input and downloads enabled.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
async function offlineSuite(name,body,options={}){
  const {chromium}=require('playwright')
  const file=path.resolve(process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 3.0.html')
  const url=pathToFileURL(file).href, catalog=JSON.parse(fs.readFileSync('dist/runtime/catalog.json','utf8'))
  const out=path.resolve(process.env.CHECKS||'test-results/upgrade',name);fs.mkdirSync(out,{recursive:true})
  const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',args:['--enable-unsafe-swiftshader',...(options.flat?['--disable-webgl']:[])]})
  const ctx=await browser.newContext({offline:true,locale:'zh-CN',reducedMotion:'reduce',hasTouch:true,acceptDownloads:true,viewport:{width:1280,height:720},...options.context})
  const errors=[],network=[],passed=[],numbers={}
  let step='打开离线课堂'
  const observe=p=>{
    p.setDefaultTimeout(8500)
    p.on('pageerror',e=>errors.push([step,e.stack?.slice(0,500)||e.message]))
    p.on('console',m=>{if(m.type()==='error')errors.push([step,m.text().slice(0,240)])})
    p.on('request',r=>{const u=r.url().split('#')[0];if(/^https?:/.test(u)||u.startsWith('file:')&&r.resourceType()!=='document'&&u!==url)network.push(u.slice(0,170))})
  }
  ctx.on('page',observe)
  const p=await ctx.newPage()
  const loc=s=>p.locator(s).first(),click=s=>loc(s).click(),wait=s=>loc(s).waitFor(),hidden=s=>loc(s).waitFor({state:'hidden'})
  const settle=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))))
  const shot=async label=>{if(!process.argv.includes('--no-images'))await p.screenshot({path:path.join(out,label+'.png'),animations:'disabled'})}
  const nav=async name=>loc(`[data-d10-page=${name}]`).evaluate(b=>b.click())
  const learn=async (id,teach=true)=>{
    if(!await loc('[data-o12-search]').isVisible())await nav('courses')
    await loc('[data-o12-search]').fill(catalog.find(c=>c.id===id).title)
    await click(`[data-study="${id}"]`);await wait('#lesson12 .l12-live')
    if(teach)await click('#lesson12 .l12-header [data-act=focus]')
    await settle()
  }
  const escape=()=>p.keyboard.press('Escape')
  const exitLesson=async()=>{
    if(await loc('#lesson12.l12-cinema').isVisible())await click('#lesson12 .l12-exit')
    await click('#lesson12 .l12-header [data-act=close]');await hidden('#lesson12')
  }
  const report=()=>fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({passed,errors,network,numbers},null,2))
  async function run(title,fn){
    const selected=process.argv.slice(2).filter(v=>!v.startsWith('--'));if(selected.length&&!selected.includes(title))return
    try{
      step=title;const n=errors.length
      await p.goto(url);await p.reload();await wait('.o12-showcase');await fn()
      assert.equal(errors.length,n,'浏览器错误');passed.push(title);console.log('ok',title)
    }catch(e){errors.push([title,e.stack?.slice(0,1300)||e.message]);console.log('failed',title,e.message.slice(0,480));await shot('failure-'+title)}
    finally{report()}
  }
  try{
    await body({p,ctx,url,loc,click,wait,hidden,escape,settle,shot,nav,learn,exitLesson,run,numbers,out,catalog})
    report();console.log(JSON.stringify({passed,errors:errors.slice(0,4),network:network.slice(0,4),numbers}).slice(0,2700))
    assert.deepEqual(network,[]);assert.deepEqual(errors,[]);assert.ok(passed.length)
  }finally{await browser.close()}
}
module.exports={offlineSuite}
