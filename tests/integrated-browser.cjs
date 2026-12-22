// Headless acceptance test for switching players inside the actual folder and portable builds.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
async function audit(){
 const {chromium}=require('playwright'),args=new Set(process.argv.slice(2)),folder=args.has('--folder'),all=args.has('--all'),phone=args.has('--phone')
 const entry=path.resolve(process.env.ORBIT_INTEGRATED_FILE||`dist/${folder?'index.html':'星穹课堂 1.0.html'}`),base=pathToFileURL(entry).href
 const results=path.resolve('test-results/integrated'),tag=phone?'mobile':'desktop';fs.mkdirSync(results,{recursive:true})
 const legacy=args.has('--legacy')
 const catalog=JSON.parse(fs.readFileSync('dist/runtime/catalog.json','utf8'))
 assert.equal(catalog.length,294);assert.equal(catalog.filter(c=>c.practice).length,147)
 const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p))
 const browser=await chromium.launch({executablePath,headless:true,args:['--enable-unsafe-swiftshader',...(args.has('--flat')?['--disable-webgl']:[])]})
 const page=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},isMobile:phone,hasTouch:phone,locale:'zh-CN',offline:true,reducedMotion:'reduce'})
 const faults=[],snap=async name=>{if(!args.has('--no-images'))await page.screenshot({path:path.join(results,`${tag}-${name}.png`),animations:'disabled'})}
 let step='启动',checked=0
 page.on('pageerror',e=>{console.error('page error',e.message);faults.push([step,e.message])})
 page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,220));faults.push([step,m.text().slice(0,220)])}})
 page.on('request',r=>{if(/^https?:/.test(r.url())||(!folder&&r.url().startsWith('file:')&&r.url().split('#')[0]!==base))faults.push([step,r.url().slice(0,100)])})
 page.setDefaultTimeout(9000)
 try{
  await page.goto(base);await page.locator('.o12-showcase').waitFor();await snap('home')
  const panel=page.locator('#orbit-practice'),frame=page.frameLocator('#orbit-practice iframe'),child=id=>frame.locator('#'+id),lesson=page.locator('#lesson12')
  const checkEntryFocus=async()=>{
   await panel.locator('aside').waitFor({state:'hidden'})
   assert.equal(await child('exit-practice').evaluate(el=>el.ownerDocument.hasFocus()&&el.ownerDocument.activeElement===el),true,'打开拓展后可直接用键盘返回')
  }
  const leave=async()=>{await child('exit-practice').click();await panel.waitFor({state:'hidden'})}
  const fits=async (element,marker)=>{
   const bad=await element.evaluate(root=>Array.from(root.querySelectorAll('button,h1,input,select')).filter(node=>{
    const r=node.getBoundingClientRect();return r.width&&r.height&&(r.right>root.ownerDocument.defaultView.innerWidth+1||r.left< -1||(node.tagName==='BUTTON'&&node.scrollWidth>node.clientWidth+3))
   }).map(n=>n.textContent.trim().slice(0,30)))
   if(bad.length)faults.push([step,marker,bad])
  }
  step='首页拓展';await page.locator('[data-hub=practice]').first().click();await child('landing').waitFor();await child('exit-practice').waitFor();await checkEntryFocus();await snap('explore');await fits(child('top'),'探索导航');await leave()
  await page.evaluate(()=>document.querySelector('[data-d10-page="courses"]').click());await page.locator('.o12-rail').waitFor();await snap('catalog');await fits(page.locator('.o12-rail'),'课程中心')
  await page.locator('[data-hub=practice]').first().click();await child('landing').waitFor();await checkEntryFocus();await leave()
  const ids=['math-3','chem-58','geoPlus-2','english-17'],items=all?catalog:ids.map(id=>catalog.find(c=>c.id===id))
  for(const c of legacy?[]:items){
   step=c.id
   const show=ids.includes(step),search=page.locator('[data-o12-search]')
   await search.fill(c.title);await page.locator(`[data-study="${c.id}"]`).first().click();await lesson.locator('.l12-live').waitFor()
   assert.equal(await lesson.locator('#l12-title').innerText(),c.title)
   await fits(lesson.locator('.l12-header'),'主课导航')
   const open=lesson.locator('[data-act=practice]');assert.equal(await open.count(),c.practice?1:0)
   if(c.practice){
    const slider=lesson.locator('.l12-axis input');if(await slider.count())await slider.evaluate(n=>{n.value='625';n.dispatchEvent(new Event('input',{bubbles:true}))})
    const value=await slider.count()?await slider.inputValue():null
    if(show)await snap(c.id+'-main')
    await open.click();await child('lesson').waitFor();await frame.getByRole('heading',{name:c.practice.title,exact:true}).first().waitFor()
    assert.equal(await child('name').textContent(),c.practice.title)
    assert.equal(await child('exit-name').textContent(),'返回主课')
    await fits(child('top'),'拓展导航')
    await child('increase').click();assert(await child('status').textContent())
    if(show){if(c.id==='math-3')await frame.getByRole('button',{name:'自己拼图'}).click();await snap(c.id+'-exercise')}
    await leave();assert.equal(await lesson.locator('#l12-title').textContent(),c.title)
    if(value!==null)assert.equal(await slider.inputValue(),value)
   }
   await lesson.locator('[data-act=close]').first().click();await lesson.waitFor({state:'hidden'});checked++
   if(checked%25===0)console.log('checked',checked,'issues',faults.length)
  }
  if(legacy||all){
   const {courses}=await import('../src/courses.js');assert.equal(courses.length,31)
   for(const c of courses){
    step='classic/'+c.id
    if(!await page.locator('[data-o12-search]').isVisible())await page.evaluate(()=>document.querySelector('[data-d10-page="courses"]').click())
    await page.locator('[data-o12-search]').fill(c.title)
    await page.locator(`[data-study="${c.id}"]`).first().click()
    const heading=page.locator('#heading h1');await heading.waitFor({state:'visible'})
    assert.equal(await heading.textContent(),c.title)
    const back=page.locator('[data-do=home]').first();await back.click();await heading.waitFor({state:'hidden'});checked++
   }
   if(!await page.locator('[data-o12-search]').isVisible())await page.evaluate(()=>document.querySelector('[data-d10-page="courses"]').click())
  }
  step='拓展检索';await page.locator('[data-o12-search]').fill('把斜边放进方框');await page.locator('[data-study="math-3"]').waitFor()
  await page.locator('[data-practice-id="math-3"]').click();await frame.getByRole('heading',{name:'把斜边放进方框',exact:true}).waitFor()
  assert.equal(await child('exit-name').textContent(),'返回目录');await leave()
  await page.locator('[data-o12-search]').fill('');await page.locator('[data-filter="mode"]').selectOption('practice')
  assert.match(await page.locator('[data-total]').textContent(),/147 门/);assert.equal(await page.locator('[data-practice-id]').count(),24)
  await snap('filtered')
  if(args.has('--focus')){
   // Exercise the isolated frame without a preceding pointer event inside it.
   let returned=0
   for(const c of catalog.filter(item=>item.practice)){
    step='拓展键盘返回/'+c.id
    await page.evaluate(({title,id})=>{
     const search=document.querySelector('[data-o12-search]')
     search.value=title
     search.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertFromPaste',data:title}))
     const entry=document.querySelector(`[data-practice-id="${id}"]`)
     if(!entry)throw Error('未找到拓展入口 '+id)
     entry.focus();entry.click()
    },{title:c.practice.title,id:c.id})
    await panel.waitFor({state:'visible'})
    await checkEntryFocus()
    assert.equal(await child('name').textContent(),c.practice.title)
    await page.keyboard.press('Enter')
    await panel.waitFor({state:'hidden'})
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.practiceId),c.id)
    returned++
   }
   assert.equal(returned,147)
   console.log('keyboard returns',returned)
  }
  console.log(JSON.stringify({mode:folder?'folder':'single',tag,checked,issues:faults.length,examples:faults.slice(0,15)}));assert.equal(faults.length,0)
 }catch(e){await snap('failed');console.error('failed at',step,faults.slice(0,5));throw e}finally{await browser.close()}
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)audit().catch(e=>{console.error(e);process.exitCode=1})
