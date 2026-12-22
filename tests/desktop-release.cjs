// End-to-end checks for the desktop, imports, annotation and teacher exports. No personal profile.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
async function audit(){
 const {chromium}=require('playwright'),browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const file=path.resolve(process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 12.0.html'),url=pathToFileURL(file).href
 const out=path.resolve(process.env.CHECKS||'test-results/desktop12'),issues=[],done=[],mark='仅本机保留的备课笔记_solo_483'
 const courses=JSON.parse(fs.readFileSync('dist/lessons/catalog.json','utf8')).courses
 fs.mkdirSync(out,{recursive:true})
 const report=()=>fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({checks:done,errors:issues},null,2))
 const openPage=async()=>{
  const p=await browser.newPage({viewport:{width:1440,height:900},offline:true,acceptDownloads:true,reducedMotion:'reduce'});p.setDefaultTimeout(10000)
  p.on('pageerror',e=>issues.push(['JS',e.message]));p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(['network',r.url().slice(0,140)])});p.on('console',m=>{if(m.type()==='error')issues.push(['console',m.text().slice(0,140)])})
  return p
 }
 const p=await openPage(),loc=s=>p.locator(s).first(),click=async s=>loc(s).click(),nav=a=>click(`[data-d10-page=${a}]:visible`)
 const wait=s=>loc(s).waitFor(),hidden=s=>loc(s).waitFor({state:'hidden'}),text=s=>loc(s).textContent()
 const line=async s=>{const box=await loc(s).boundingBox();assert(box?.width>130);const x=box.x+box.width*.32,y=box.y+Math.min(box.height*.28,180);await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+140,y+62,{steps:8});await p.mouse.up()}
 const download=async s=>{const [d]=await Promise.all([p.waitForEvent('download'),click(s)]);return fs.readFileSync(await d.path(),'utf8')}
 async function run(name,fn){
  const selected=process.argv.slice(2);if(selected.length&&!selected.includes(name))return
  try{await p.goto(url);await p.reload();await wait('.o12-showcase');await fn();done.push(name);console.log('ok',name)}
  catch(e){issues.push([name,e.message.slice(0,670)]);console.log('failed',name,e.message.slice(0,370));await p.screenshot({path:path.join(out,name+'.png')})}
  finally{report()}
 }
 try{
  await run('reader',async()=>{
   await nav('books');await click('[data-op=book]');await wait('#folio[open]');assert.match(await text('#total'),/31/)
   const cmd=(name)=>click(`#folio [data-b=${name}]`)
   await cmd('star');await loc('#folio textarea').fill(mark);await cmd('next');await cmd('prev');assert.equal(await loc('#folio textarea').inputValue(),mark)
   await cmd('pen');await line('#scribble');await wait('#scribble path');await cmd('undo');assert.equal(await p.locator('#scribble path').count(),0);await cmd('redo');assert.equal(await p.locator('#scribble path').count(),1)
   await cmd('close');await hidden('#folio');await p.waitForFunction(()=>document.querySelector('[data-bookmark-summary]')?.textContent.includes('1 个书签'))
   await click('[data-op=book]');await wait('#scribble path');await loc('#bookFile').setInputFiles('docs/三角函数框题示例.pdf');await wait('#folio .pageContent canvas');await wait('#folio .fMain[aria-busy=false]');assert(!await loc('#folio .badPage').isVisible())
   await cmd('cutout');await line('#scribble');await click('#e8-link [data-attach="0"]');await wait('#explore[open] .e8-source [data-e=original]');await click('#explore [data-e=exit]:visible,#explore [data-e=leaveLesson]:visible');await wait('#folio[open] .pageContent canvas');await wait('#folio [data-box]')
   await loc('#bookFile').setInputFiles('public/covers/mini-tower.webp');await wait('#folio .pageContent img');await cmd('star');await cmd('close');await hidden('#folio');await p.waitForFunction(()=>document.querySelector('[data-bookmark-summary]')?.textContent.includes('2 个书签'))
   await p.reload();await nav('books');assert.match(await text('[data-bookmark-summary]'),/2 个书签/);await click('[data-op=book]');await wait('#folio .pageContent img');assert.equal(await p.locator('#books option').count(),3)
   await loc('#books').selectOption('guide');await wait('#scribble path');assert.equal(await loc('#folio textarea').inputValue(),mark);await click('#folio [data-home10]');await wait('.o12-showcase')
  })
  await run('featured',async()=>{
   const n=await p.locator('.v11-chapters [data-featured]').count();assert.equal(n,5);let count=0
   for(let i=0;i<n;i++){
    await click(`.v11-chapters [data-featured="${i}"]`);await wait('#explore[open] .e9-titlebar h1');const steps=p.locator('#explore [data-step8]:visible'),length=await steps.count();assert(length>0)
    if(i===0){await click('#explore [data-e=ink]');await line('#e8-ink');await wait('#e8-ink path');await p.keyboard.press('Control+z');assert.equal(await p.locator('#e8-ink path').count(),0);await p.keyboard.press('Control+Shift+z');await wait('#e8-ink path');await click('#explore [data-e=ink]')}
    for(let j=0;j<length;j++){await steps.nth(j).click();assert.equal(await steps.nth(j).getAttribute('aria-current'),'step');count++}
    await click('#explore [data-e=exit]:visible,#explore [data-e=leaveLesson]:visible');await wait('.o12-showcase')
   }
   assert.equal(count,18);console.log('featured steps',count)
  })
  await run('plan',async()=>{
   await nav('plans');await click('[data-pl=template]');assert.equal(await p.locator('.pl10-steps li').count(),5);await click('[data-pl=store]');await click('[data-pl=tools]')
   const backup=JSON.parse(await download('[data-pl=json]'));assert.equal(backup.rows.length,5)
   for(const name of ['paper','key']){const html=await download(`[data-pl=${name}]`);assert.match(html,/<html/i);assert(!html.includes(mark))}
   const data=await download('[data-pl=pack]');assert(!data.includes(mark));assert(data.includes('OrbitDefineLibrary')&&data.includes('OrbitPracticePage'))
   const full=path.join(out,'plan','lesson.html');fs.mkdirSync(path.dirname(full),{recursive:true});fs.writeFileSync(full,data)
   const q=await openPage();try{await q.goto(pathToFileURL(full).href);await q.locator('#heading h1').waitFor();await q.keyboard.press('ArrowRight');assert.match(await q.title(),/太阳高度/);await q.locator('[data-do=home]').first().click();await q.locator('.o12-showcase').waitFor()}finally{await q.close()}
   await click('[data-pl=start]');await wait('#heading h1');await p.keyboard.press('ArrowRight');assert.match(await p.title(),/太阳高度/);await click('[data-do=home]');await wait('.o12-showcase');await nav('records');await wait('#d10-embed-host');await nav('home');await wait('.o12-showcase')
  })
  await run('records',async()=>{
   await nav('courses');const c=JSON.parse(fs.readFileSync('dist/runtime/catalog.json','utf8')).find(c=>c.id==='math-3');await loc('[data-o12-search]').fill(c.title);await click('[data-study="math-3"]');await wait('#lesson12 .l12-live');await click('#lesson12 [data-act=fav]');await click('#lesson12 [data-act=record]');await click('#lesson12 [data-tab="3"]');await loc('#lesson12 textarea').fill(mark);assert((await download('#lesson12 [data-act=export]')).includes(mark));await click('#lesson12 [data-act=close]');await p.reload();await click('[data-op=saved]');await click('[data-study="math-3"]');await wait('#lesson12 .l12-live');assert.equal(await loc('#lesson12 [data-act=fav]').getAttribute('aria-pressed'),'true');await click('#lesson12 [data-tab="3"]');assert.equal(await loc('#lesson12 textarea').inputValue(),mark);assert.equal(await p.locator('#lesson12 [data-recall]').count(),1)
  })
  await run('classic-scenes',async()=>{
   await nav('courses');let total=0
   for(const c of courses){
    await loc('[data-o12-search]').fill(c.title);await click(`[data-study="${c.id}"]`);await wait('#heading h1');await loc('#heading h1').evaluate(el=>{el.tabIndex=-1;el.focus()})
    for(const [j,step] of c.steps.entries()){if(j)await p.keyboard.press('ArrowRight');assert((await p.title()).includes(step.name),`${c.title} ${step.name} ${await p.title()}`);total++}
    await click('[data-do=home]');await wait('.o12-showcase');await nav('courses')
   }
   assert.equal(total,108);console.log('classic scenes',total)
  })
  await run('independent-lessons',async()=>{
   await p.goto(pathToFileURL(path.resolve('dist/lessons/index.html')).href);assert.equal(await p.locator('main a:visible').count(),31);await click('nav [data-subject=地理]');await loc('input[type=search]').fill('极昼');assert.equal(await p.locator('main a:visible').count(),1)
   let total=0
   for(const c of courses){
    await p.goto(pathToFileURL(path.resolve('dist/lessons',c.path)).href);await wait('#stage canvas')
    for(const [j,step] of c.steps.entries()){if(j)await click('#next');assert.equal(await text('#scene'),step.name);assert.equal(await text('#question'),step.question);assert.equal(await p.locator('#options button').count(),3);assert(await loc('#fail').isHidden());total++}
   }
   assert.equal(total,108);console.log('independent scenes',total)
  })
 }finally{report();await browser.close()}
 assert.deepEqual(issues,[])
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)audit().catch(e=>{console.error(e.message);process.exitCode=1})
