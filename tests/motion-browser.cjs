// Replay in a new document. No in-memory shortcut or mocked persistence.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const phone=process.argv.includes('--phone'),flat=process.argv.includes('--flat'),folder=process.argv.includes('--folder')
const shots=process.env.SHOTS,site=path.resolve(process.env.SITE_TEST||'dist')
const url=pathToFileURL(path.join(site,folder?'index.html':'星穹课堂 1.0.html')).href
const catalog=JSON.parse(fs.readFileSync(path.join(site,'runtime/catalog.json')))
const same=(a,b,err=1e-6)=>assert.ok(Math.abs(a-b)<err,`${a} ≠ ${b}`)
;(async()=>{
 if(shots)fs.mkdirSync(shots,{recursive:true})
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:[flat?'--disable-webgl':'--enable-unsafe-swiftshader']})
 const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},hasTouch:phone,isMobile:phone,offline:true,locale:'zh-CN',acceptDownloads:true})
 const d=p.locator('#lesson12'),axis=d.locator('.trial-scrub'),button=k=>d.locator(`[data-act="${k}"]`).first(),act=k=>button(k).click()
 const value=()=>d.locator('.l12-axis input').inputValue(),read=()=>d.locator('.l12-readout').textContent()
 const time=async()=>Number(await axis.getAttribute('aria-valuenow')),duration=async()=>Number(await axis.getAttribute('aria-valuemax'))
 const mark=k=>d.locator(`[data-moment="${k}"]`).click(),paused=async()=>assert.notEqual(await button('play').getAttribute('aria-pressed'),'true')
 const wait=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 let id,checks=0;const faults=[]
 const save=async k=>{if(shots)await p.screenshot({path:path.join(shots,[phone?'phone':'desk',flat?'flat':'live',k].join('-')+'.jpg'),quality:95,animations:'disabled'})}
 p.setDefaultTimeout(7200);p.on('pageerror',e=>faults.push([id,e.message]));p.on('request',r=>{if(/^https?:/.test(r.url())||(!folder&&r.url().startsWith('file:')&&r.url().split('#')[0]!==url))faults.push([id,r.url().slice(0,150)])})
 const index=async()=>{await p.goto(url);await p.locator('.o12-showcase').waitFor();await p.locator('[data-d10-page=courses]').first().evaluate(b=>b.click())}
 async function open(i){id='physics-'+i;await p.locator('[data-o12-search]').fill(catalog.find(c=>c.id===id).title);await p.locator(`[data-study="${id}"]`).first().click();await axis.waitFor();await wait();assert.equal(await d.locator('.l12-view').getAttribute('data-view'),flat?'flat':'3d')}
 async function scrub(from,to){
  const a=await axis.locator('>div').boundingBox(),y=a.y+a.height/2,b=x=>a.x+a.width*x
  if(phone){const s=await p.context().newCDPSession(p);for(let j=0;j<=9;j++)await s.send('Input.dispatchTouchEvent',{type:j===0?'touchStart':j===9?'touchEnd':'touchMove',touchPoints:j===9?[]:[{x:b(from+(to-from)*j/8),y,id:1}]});await s.detach()}
  else{await p.mouse.move(b(from),y);await p.mouse.down();await p.mouse.move(b(to),y,{steps:6});await p.mouse.up()}
  await wait();same(await time()/await duration(),to,.025)
 }
 async function checkLayout(name){
  const a=await d.evaluate(root=>{
   const data=[]
   for(const el of root.querySelectorAll('.trial-clock, .trial-clock button,.trial-scrub,.l12-control,.l12-axis input,.l12-range-title,[data-act=record],.w12-landmarks,.l12-summary,[data-act=loupe]')){
    if(!el.offsetWidth)continue
    const b=el.getBoundingClientRect();if(b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+3)data.push([el.className||el.dataset.act||el.textContent,b.x,b.y,b.width,b.height,el.scrollWidth])
   }
   const frame=root.querySelector('.l12-live').getBoundingClientRect();if(frame.height<83||frame.width<108)data.push(['画面太小',frame.width,frame.height]);return data
  });checks++;if(a.length)faults.push([id,name,a]);await save(name)
 }
 try{
  await index();await open(86);const initial=await value();same(await time(),0);assert.match(await read(),/碰撞前.*甲 6 m.*乙 0 m/)
  await act('record');await mark(1);const contact=await time(),after=await read();same(contact,2.96/6);assert.match(after,/粘连后.*甲 2 m.*乙 2 m/)
  await act('record');await act('record');const entries=d.locator('.w12-landmarks [data-recall]');assert.equal(await entries.count(),2);await checkLayout('collision')
  await axis.press('ArrowLeft');same(await time(),contact-.01);assert.match(await read(),/碰撞前/);await act('compare');const cap=await d.locator('.l12-before figcaption').textContent();assert.match(cap,/碰撞前/)
  await mark(1);assert.equal(await read(),'0.493 s · '+after);assert.equal(await d.locator('.l12-before figcaption').textContent(),cap);await checkLayout('paired');await act('compare')
  await scrub(.11,.83);await paused();assert.equal(await value(),initial);const saved=await time();await act('flat');assert.equal(await read(),after);same(await time(),saved)
  await act('loupe');const glass=d.locator('.l12-magnifier');await glass.waitFor();await glass.press('Shift+ArrowRight');await wait();assert.ok(await glass.locator('canvas').evaluate(c=>c.width>90));await checkLayout('lens')
  if(!flat){await act('space');assert.ok(await glass.isHidden());assert.ok(await button('loupe').isHidden());same(await time(),saved)}else{await glass.press('Escape');assert.ok(await glass.isHidden())}
  await entries.nth(0).click();same(await time(),0);assert.match(await read(),/碰撞前/);await entries.nth(1).click();same(await time(),contact);assert.equal(await read(),after)
  await act('close');await p.reload();await p.locator('.o12-showcase').waitFor();await p.locator('[data-d10-page=courses]').first().evaluate(b=>b.click());await open(86)
  same(await time(),contact);assert.equal(await read(),after);assert.equal(await entries.count(),2)
  await act('ledger');await checkLayout('notes');const text=await d.locator('.l12-samples').textContent();assert.match(text,/0 s.*碰撞前.*0.493 s.*粘连后/)
  const requested=p.waitForEvent('download');await act('export');const notes=await requested;const file=await notes.path(),page=fs.readFileSync(file,'utf8');assert.match(page,/0 s.*碰撞前[\s\S]*0.493 s.*粘连后/);await notes.delete()
  await d.locator('.l12-samples [data-recall]').first().click();same(await time(),0);await mark(2);same(await time(),await duration())
  await act('play');await p.waitForFunction(()=>+document.querySelector('.trial-scrub').getAttribute('aria-valuenow')<.6);await act('play');await paused();assert.ok(await time()<1.4);assert.equal(await value(),initial)
  await act('reset');same(await time(),0);await act('close')
  for(const i of [2,19,22,24,31,33,70,107,72,73,74,75,76,87,88,103,105,106]){
   await open(i);const v=await value();same(await time(),0);await scrub(.13,.71);await axis.press('Home');same(await time(),0);await axis.press('ArrowRight');same(await time(),.01)
   await mark(1);const middle=await time(),status=await read();assert.ok(middle>0&&middle<await duration());await act('flat');assert.equal(await read(),status);same(await time(),middle)
   if(!flat)await act('space');await axis.press('End');same(await time(),await duration());assert.equal(await value(),v)
   if(i===22){assert.match(status,/已停止/);assert.equal(await read(),status)}
   if(i===31){assert.match(status,/105 t.*50 kN.*下沉 0.06 m/);assert.match(await read(),/下沉 0.238 m/)}
   if(i===74){assert.match(await read(),/同时落地/);await act('play');await p.waitForFunction(()=>document.querySelector('[data-act=play]').getAttribute('aria-pressed')==='false');same(await time(),1);await paused()}
   if(i===75){same(middle,.6);assert.match(status,/水平前进 1 m/)}
   if(i===88){same(middle,2*Math.PI*Math.sqrt(1/9.8));same(await time(),20*middle);assert.match(await read(),/已完成 20 次/);assert.match(status,/已完成 1 次/)}
   if(i===76||i===106)same(await time(),middle*4)
   if(i===105){await d.locator('[data-stop]').first().click();same(await time(),Math.sqrt(.2));await d.locator('[data-stop]').last().click();same(await time(),Math.sqrt(1.8))}
   await mark(1);await checkLayout('motion-'+i);await act('close')
  }
  console.log(JSON.stringify({phone,flat,folder,checks,faults},null,2));assert.deepEqual(faults,[])
 }catch(err){await save('failure');console.error(id,faults);throw err}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
