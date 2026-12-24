// Interactive proof steps must update the drawing, respond to direct input, and survive a reopen.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const home=pathToFileURL(path.resolve(process.env.SITE_TEST||'dist',process.env.SINGLE?'星穹课堂 1.0.html':'index.html')).href,dir=process.env.CHECKS||'test-results/math'
const width=Number(process.env.WIDTH||1440),height=Number(process.env.HEIGHT||900)
fs.mkdirSync(dir,{recursive:true});(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const {mathPaths}=await import('../src/library/math-paths.js');const stats={errors:[],tested:0,manual:0,images:0};try{
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<901,reducedMotion:'reduce',offline:true})
 if(process.env.NO_GL)await p.addInitScript(()=>{const f=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...rest){return /webgl/i.test(k)?null:f.call(this,k,...rest)}})
 p.on('pageerror',e=>stats.errors.push(e.stack.slice(0,250)));p.setDefaultTimeout(4600)
 const d=p.locator('#lesson12'),click=async s=>d.locator(s).first().click(),shot=async(k)=>{await p.waitForTimeout(90);await p.screenshot({path:path.join(dir,`${k}-${width}.jpg`),quality:94})}
 for(const [i,parts]of mathPaths.entries()){
  await p.goto(home+'#study/math-'+i);await p.reload();await d.locator('.l12-live').waitFor({state:'visible'})
  const spatial=await d.evaluate(el=>el.classList.contains('w12'));if(spatial){
   await click('[data-tab="0"]')
   assert.equal(await d.locator('.l12-view').getAttribute('data-view'),process.env.NO_GL?'flat':'3d')
   if(width>=951||width<951&&height>=675)assert(await d.evaluate(el=>{
    const a=el.querySelector('.l12-aside').getBoundingClientRect(),b=el.querySelector('.l12-control').getBoundingClientRect(),c=el.querySelector('.l12-live').getBoundingClientRect()
    return [b,c].every(r=>Math.min(r.right,a.right)-Math.max(r.left,a.left)<=1||Math.min(r.bottom,a.bottom)-Math.max(r.top,a.top)<=1)
   }),'课件、滑杆和分步推导互相遮挡 '+i)
  }
  for(const [j,[name,target]]of parts.entries()){
   if(j)await click('[data-act=nextReason]');assert.equal(await d.locator('[aria-current="step"]').innerText(),name)
   await click('[data-act=showMove]');let v=Number(await d.locator('input[type=range]').inputValue())/1000;assert(Math.abs(v-target)<.00001,`math-${i} ${j} ${v} ${target}`)
   assert.equal(await d.locator('[data-reason="'+j+'"]').getAttribute('data-ok'),'false');await d.locator('[data-goal-status]').waitFor({state:'visible'});assert.equal(await d.locator('[data-goal-status]').getAttribute('data-state'),'preview')
   await d.locator('input[type=range]').evaluate((e,t)=>{for(const x of [t>.5?0:1,t]){e.value=1000*x;e.dispatchEvent(new Event('input',{bubbles:true}))}},target)
   assert.equal(await d.locator('[data-reason="'+j+'"]').getAttribute('data-ok'),'true');assert.equal(await d.locator('[data-goal-status]').getAttribute('data-state'),'done');stats.tested++
   if(!process.env.NO_PHOTOS){if(width<=900)await d.locator('.l12-content').evaluate(e=>e.scrollTop=0);await shot(`math-${i}-step${j+1}`)}
   const faults=await d.evaluate(el=>[...el.querySelectorAll('.m12-flow *,.m12-flow, .l12-control, .l12-tabs, .l12-control button')].filter(o=>o.clientWidth>0&&o.scrollWidth>o.clientWidth+3).map(o=>(o.className||o.textContent).toString().slice(0,75)))
   if(faults.length)stats.errors.push([i,j,faults])
  }
  if(spatial){await click('[data-act=hidePanel]');await click('[data-act=flat]')}
  const board=d.locator('.l12-canvas'),b=await board.boundingBox(),k=Math.min(b.width/900,b.height/520)
  const [x,y]=[[259,260],[492,270],[294,266],[431,302],[218,240],[510,244],[353,452],[450,145],[316,315],[274,235],[96,212],[780,369]][i],X=b.x+b.width/2+k*(x-450),Y=b.y+b.height/2+k*(y-260)
  if(width<901)await p.touchscreen.tap(X,Y);else await p.mouse.click(X,Y)
  const v=Number(await d.locator('input[type=range]').inputValue())/1000
  const expected=[.5,(492-210)/490,.25,1,.25,(510-225)/449,.75,.5,1/9,1/6,0,1][i];if(Math.abs(expected-v)>.024)stats.errors.push([i,'direct',expected,v]);else stats.manual++
  const bytes=await board.evaluate(c=>c.toDataURL().length);if(bytes<5000)stats.errors.push([i,'missing bitmap']);else stats.images++
  await click('[data-act=close]');const saved=await p.evaluate(i=>JSON.parse(localStorage.getItem('orbit-v12-progress'))['math-'+i],i);assert.deepEqual(saved.mathSolved,[0,1,2,3]);assert.equal(saved.mathStep,3)
  console.log('math-'+i,stats.tested,'steps',stats.errors.length,'findings')
 }
 }finally{await browser.close();fs.writeFileSync(path.join(dir,'report-'+width+'.json'),JSON.stringify(stats,null,2));console.log(stats);if(stats.errors.length)process.exitCode=1}
})().catch(e=>{console.error(e);process.exitCode=1})
