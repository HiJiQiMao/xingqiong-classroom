// Isolated Chrome profile, no local server or teacher data.
const {strict:assert}=require('node:assert')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),fs=require('node:fs')

async function run(){
 const {chromium}=require('playwright')
 const file=path.resolve(process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 1.0.html')
 const base=pathToFileURL(file).href
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const issues=[]
 try{
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1440,height:900}})
  page.on('pageerror',e=>issues.push(e.message))
  page.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,200))})
  page.on('request',r=>{if(!/^(data:|blob:|about:)/.test(r.url())&&r.url().split('#')[0]!==base)issues.push(r.url().slice(0,140))})
  await page.addInitScript(()=>{
   if(window!==window.top)return
   localStorage.setItem('orbit-stars','{}')
   localStorage.setItem('orbit-v12-layout','"wrong"')
   localStorage.setItem('orbit-v12-progress',JSON.stringify({
    'math-3':{samples:[null,{value:.6,reading:'有效记录'}],order:{},note:'笔记仍在'},
    'math-4':{note:'不应覆盖的另一门课'}
   }))
   window.draws=0;window.engineDraws=0
   for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
    const proto=WebGL2RenderingContext.prototype,draw=proto[name]
    proto[name]=function(...args){if(this.canvas.closest('.v11-view'))window.draws++;if(this.canvas.closest('.g12-engine'))window.engineDraws++;return draw.apply(this,args)}
   }
  })
  const click=s=>page.locator(s).first().click()
  const wait=s=>page.locator(s).first().waitFor()
  await page.goto(base)
  await wait('.o12-showcase')
  assert(await page.evaluate(()=>!!Object.getOwnPropertyDescriptor(window,'OrbitPracticePage').get))
  const counts=await page.evaluate(()=>[window.OrbitLocal.poster,window.OrbitLocal.lessons,window.OrbitLocal.panels].map(v=>Object.keys(v).length))
  const modelIds=Object.keys((await import('../src/library/models.js')).models).sort()
  assert.deepEqual(counts,[modelIds.length,7,20])
  assert.deepEqual(await page.evaluate(()=>Object.keys(window.OrbitLocal.poster).sort()),modelIds)
  await click('[data-slide="1"]')
  await click('[data-op=pause]')
  await page.waitForFunction(()=>window.draws>15)
  // Keep the animated object visible behind the modal to isolate the dialog observer.
  await page.locator('.o12-featured [data-study="math-1"]').evaluate(b=>b.click())
  await wait('#lesson12 .l12-live')
  const start=await page.evaluate(()=>window.draws)
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  assert.equal(await page.evaluate(()=>window.draws),start)
  await click('#lesson12 [data-act=close]')
  await page.waitForFunction(n=>window.draws>n,start)
  // A mouse selection may scroll the exhibit out of view. Keep that position on exit,
  // including the case when a second entry for the same lesson appears in recent items.
  const tile=page.locator('.o12-featured [data-study="math-1"]')
  await tile.evaluate(el=>el.scrollIntoView({block:'center'}))
  const y=(await tile.boundingBox()).y
  await tile.click();await wait('#lesson12 .l12-live')
  await click('#lesson12 [data-act=close]')
  assert(await tile.evaluate(b=>document.activeElement===b))
  assert(Math.abs((await tile.boundingBox()).y-y)<2)
  await page.evaluate(()=>document.querySelector('.d10-main').scrollTop=1250)
  await page.waitForFunction(()=>document.querySelector('.v11-view').getBoundingClientRect().bottom<0)
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const away=await page.evaluate(()=>window.draws)
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  assert.equal(await page.evaluate(()=>window.draws),away)
  await page.evaluate(()=>document.querySelector('.d10-main').scrollTop=0)
  await page.waitForFunction(n=>window.draws>n,away)
  console.log('3D dialog, scroll, focus restoration and lazy content passed')
  await click('[data-d10-page=courses]:visible')
  await wait('.o12-hub')
  assert.equal(await page.locator('.o12-grid').getAttribute('data-layout'),'grid')
  const field=page.locator('[data-o12-search]')
  const result=await field.evaluate(async el=>{
    let changes=0
    const observer=new MutationObserver(items=>{changes+=items.length})
    observer.observe(document.querySelector('.o12-grid'),{childList:true})
    const send=(type,opts={})=>el.dispatchEvent(new InputEvent(type,{bubbles:true,...opts}))
    send('compositionstart')
    for(const value of ['g','gou','gougu','勾股定理']){el.value=value;send('input',{isComposing:true})}
    await new Promise(r=>setTimeout(r,180))
    const interim=changes
    send('compositionend');send('input',{data:'勾股定理'})
    await new Promise(r=>setTimeout(r,160));observer.disconnect()
    return [interim,changes]
  })
  assert.deepEqual(result,[0,1])
  await click('[data-study="math-3"]')
  await wait('#lesson12 .l12-live')
  await click('#lesson12 [data-tab="2"]')
  assert.equal(await page.locator('#lesson12 [data-answer]').count(),3)
  await click('#lesson12 [data-tab="3"]')
  assert.equal(await page.locator('#lesson12 textarea').inputValue(),'笔记仍在')
  assert.equal(await page.locator('#lesson12 [data-recall]').count(),1)
  // Simulate a different tab writing a note after this lesson loaded.
  await page.evaluate(()=>{
    const key='orbit-v12-progress',log=JSON.parse(localStorage.getItem(key))
    log['math-4'].note='另一窗口的新笔记'
    localStorage.setItem(key,JSON.stringify(log))
  })
  const [notes]=await Promise.all([page.waitForEvent('download'),click('#lesson12 [data-act=export]')])
  const content=fs.readFileSync(await notes.path(),'utf8')
  await notes.delete()
  await click('#lesson12 [data-act=close]')
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('orbit-v12-progress'))['math-4'].note),'另一窗口的新笔记')
  assert.match(content,/有效记录/)
  assert.doesNotMatch(content,/undefined/)
  console.log('IME and storage recovery passed')
  await page.evaluate(()=>localStorage.setItem('orbit-v12-progress','"wrong"'))
  const next=JSON.parse(fs.readFileSync('dist/runtime/catalog.json','utf8')).find(x=>x.id==='math-4')
  await field.evaluate((el,text)=>{
    el.value=text
    el.dispatchEvent(new InputEvent('input',{data:text.at(-1),bubbles:true}))
    el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))
  },next.title)
  await wait('#lesson12 .l12-live')
  assert.equal(await page.locator('#l12-title').textContent(),next.title)
  await click('#lesson12 [data-act=close]')
  await field.evaluate(el=>{
   el.value='未';el.dispatchEvent(new InputEvent('input',{data:'未',bubbles:true}))
   document.querySelector('[data-d10-page=home]').click()
   document.querySelector('[data-d10-page=courses]').click()
  })
  await page.waitForTimeout(200)
  assert.match(await page.locator('[data-total]').textContent(),/325 门/)
  // Hold one picture book's decode until a different course is already on screen.
  await page.evaluate(()=>{
    const original=HTMLImageElement.prototype.decode
    const gate=new Promise(resolve=>{window.finishPictures=resolve})
    window.pendingPictures=0
    HTMLImageElement.prototype.decode=function(){
      window.pendingPictures++
      return gate.then(()=>original.call(this))
    }
    window.restoreDecode=()=>{HTMLImageElement.prototype.decode=original}
  })
  const book=JSON.parse(fs.readFileSync('dist/runtime/catalog.json','utf8')).find(c=>c.id==='english-19')
  await field.fill(book.title)
  await page.locator('[data-study="english-19"]').waitFor()
  await page.waitForFunction(()=>window.pendingPictures>=3)
  await click('[data-study="english-19"]')
  await wait('#lesson12 .l12-wait')
  await click('#lesson12 [data-act=close]')
  await field.fill('勾股定理')
  await click('[data-study="math-3"]')
  await wait('#lesson12 .l12-live')
  const change=()=>page.locator('#lesson12 .l12-axis input').evaluate(el=>{
   el.value='777';el.dispatchEvent(new Event('input',{bubbles:true}))
   return el.closest('dialog').querySelector('.l12-readout').textContent
  })
  const reading=await change()
  await page.evaluate(()=>{window.restoreDecode();window.finishPictures()})
  await page.waitForTimeout(300)
  assert.equal(await change(),reading)
  await click('#lesson12 [data-act=close]')
  console.log('A delayed picture book does not replace the active lesson')
  await field.fill('四冲程发动机')
  await wait('[data-study="physics-42"]')
  await click('[data-d10-page=labs]:visible')
  await page.locator('[data-apparatus]').evaluate(el=>{
    el.value='发动机'
    el.dispatchEvent(new InputEvent('input',{bubbles:true,data:'机'}))
    document.querySelector('.g12-enter').click()
  })
  await wait('#lesson12 .l12-live')
  await click('#lesson12 [data-act=close]')
  assert.equal(await page.locator('[data-apparatus]').inputValue(),'发动机')
  assert(await page.locator('.g12-grid [data-study="physics-42"]').count())
  assert.equal(await page.locator('.g12-grid [data-study="physics-12"]').count(),0)
  await click('[data-section="全部"]')
  await page.locator('.g12-engine').evaluate(el=>el.scrollIntoView({block:'center'}))
  const started=await page.evaluate(()=>window.engineDraws)
  await click('[data-demo=motion]')
  await page.waitForFunction(n=>window.engineDraws>n,started)
  // Do not let scrolling a target into view hide the preview in this check.
  await page.evaluate(()=>{
   document.querySelector('[data-section="经典实验"]').click()
   document.querySelector('[data-d10-rig=pendulum]').click()
  })
  await wait('#studio[open]')
  await page.waitForTimeout(150)
  const paused=await page.evaluate(()=>window.engineDraws)
  await page.waitForTimeout(360)
  assert.equal(await page.evaluate(()=>window.engineDraws),paused,'gallery was still drawing behind a modal')
  await page.keyboard.press('Escape')
  await page.locator('#studio').waitFor({state:'hidden'})
  await page.waitForFunction(n=>window.engineDraws>n,paused)
  await page.evaluate(()=>document.querySelector('[data-section="全部"]').click())
  const goToEnd=()=>page.evaluate(()=>document.querySelector('.g12-grid').lastElementChild.scrollIntoView({block:'center'}))
  const scrollBack=()=>page.locator('.g12-engine').evaluate(el=>el.scrollIntoView({block:'center'}))
  await goToEnd()
  await page.waitForFunction(()=>document.querySelector('.g12-engine').getBoundingClientRect().bottom<0)
  await page.waitForTimeout(200)
  const hiddenCount=await page.evaluate(()=>window.engineDraws)
  await page.waitForTimeout(400)
  assert.equal(await page.evaluate(()=>window.engineDraws),hiddenCount)
  await scrollBack()
  await page.waitForFunction(n=>window.engineDraws>n,hiddenCount)
  await click('[data-demo=motion]')
  const stopped=await page.evaluate(()=>window.engineDraws)
  await goToEnd()
  await page.waitForTimeout(250)
  await scrollBack()
  await page.waitForTimeout(350)
  assert.equal(await page.evaluate(()=>window.engineDraws),stopped)
  console.log('Gallery preview suspends offscreen and behind dialogs; manual pause is preserved')
  await click('[data-d10-page=plans]:visible')
  await click('[data-pl=template]')
  await page.locator('.pl10-name input').fill('A/B:C? . ')
  await click('[data-pl=tools]')
  const [download]=await Promise.all([page.waitForEvent('download'),click('[data-pl=pack]')])
  assert.equal(download.suggestedFilename(),'星穹课堂-A_B_C_.html')
  await download.delete()
  for(const key of ['orbit-guide-math','orbit-guide-physics','orbit-light','orbit-catalog','orbit-search','orbit-pdf','orbit-player','orbit-credits']){
   await page.evaluate(id=>{
    const node=document.getElementById(id)
    document.querySelector('#toast').textContent=''
    node.id=id+'-missing'
   },key)
   await click('[data-pl=pack]')
   await page.waitForFunction(()=>document.querySelector('#toast')?.textContent.includes('课件资源缺失'))
   await page.evaluate(id=>{document.getElementById(id+'-missing').id=id},key)
  }
  console.log('Enter, navigation, export name and eight missing export resources passed')
  await click('[data-d10-page=home]:visible')
  await page.evaluate(()=>{document.querySelector('#orbit-embedded').content.querySelector('#orbit-activity').textContent=' '})
  await click('[data-hub=practice]')
  await wait('#orbit-practice[open] aside')
  assert.match(await page.locator('#orbit-practice aside strong').textContent(),/未能打开/)
  await click('#orbit-practice aside button')
  await wait('.o12-showcase')
  assert.deepEqual(issues,[])
 }finally{await browser.close()}
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
