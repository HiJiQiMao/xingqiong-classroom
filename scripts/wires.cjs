const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const W=+(process.env.WIDTH||1440),H=+(process.env.HEIGHT||900),home=pathToFileURL(path.resolve(process.env.SITE_TEST||'dist','index.html')).href,dir=process.env.CHECKS||'test-results/wires',selected=process.argv.slice(2).map(Number);fs.mkdirSync(dir,{recursive:true});(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const {electricLessons,circuitState}=await import('../src/library/rigs/electricity.js'),{wiringPlan,nextCable}=await import('../src/library/wire-logic.js'),stats={errors:[],tested:0,drags:0};let key
 try{
  const p=await browser.newPage({viewport:{width:W,height:H},hasTouch:W<900,reducedMotion:'reduce'});const cdp=await p.context().newCDPSession(p)
  p.on('pageerror',e=>stats.errors.push([key,e.stack.slice(0,300)]));p.setDefaultTimeout(2600)
  const d=p.locator('#lesson12'),click=async s=>d.locator(s).first().click(),shot=async(k)=>{await p.waitForTimeout(85);await p.screenshot({path:path.join(dir,`${key}-${k}-${W}.jpg`),quality:94})}
  const pin=n=>d.locator(`[data-jack="${n}"]`),tap=async n=>W<900?pin(n).tap():pin(n).click(),count=async()=>parseInt(await d.locator('[data-wire-count]').textContent())
  for(const i of (selected.length?selected:electricLessons.filter(n=>n!==44))){for(const t of (i===45?[0,1]:[.4])){
   key='physics-'+i+(i===45&&t===1?'p':'');const plan=wiringPlan(i,circuitState(i,t));try{
   await p.goto(home+'#study/physics-'+i);await p.reload();await d.locator('.wire-launch').waitFor({state:'visible'});await d.locator('input[type=range]').evaluate((s,t)=>{s.value=1000*t;s.dispatchEvent(new Event('input',{bubbles:true}))},t)
   const original=await d.locator('.l12-readout').textContent();await click('.wire-launch');await pin(0).waitFor();await p.waitForTimeout(85)
   if(i===52||i===45||i===55)await shot('begin')
   const faults=await d.evaluate(el=>{const errors=[];for(const o of el.querySelectorAll('.wlab-panel, .wlab-brief, .wlab-controls, .l12-stage-tools, .l12-summary, button')){if(!o.clientWidth)continue;const b=o.getBoundingClientRect();if(o.scrollWidth>o.clientWidth+4||b.x<-1||b.right>innerWidth+1||b.bottom>innerHeight+2)errors.push([o.title||o.className||o.innerText,Math.round(b.x),Math.round(b.y),o.scrollWidth-o.clientWidth]);if(o.hasAttribute('data-jack')&&document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)!==o)errors.push(['blocked',o.title])}return errors});if(faults.length)stats.errors.push([key,'layout',faults]);
   await tap(0);await tap(1);assert.equal(await count(),0);assert((await d.locator('.wlab-status').textContent()).includes('短接'))
   await click('[data-connect=hint]');assert.equal(await d.locator('.marked').count(),2)
   const pos=async n=>{const b=await pin(n).boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2}},a=await pos(0),b=await pos(4)
   if(W<900){for(let j=0;j<8;j++)await cdp.send('Input.dispatchTouchEvent',{type:j===0?'touchStart':j===7?'touchEnd':'touchMove',touchPoints:j===7?[]:[{x:a.x+(b.x-a.x)*j/6,y:a.y+(b.y-a.y)*j/6}]})}
   else{await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(b.x,b.y,{steps:6});await p.mouse.up()}
   assert.equal(await count(),1,'drag');stats.drags++;await click('[data-connect=undo]');assert.equal(await count(),0)
   await tap(0);await tap(4);await click('[data-connect=clear]');assert.equal(await count(),0)
   let wires=[];while(wires.length<plan.count){const pair=nextCable(plan,wires);await tap(pair[0]);await tap(pair[1]);wires.push(pair);assert.equal(await count(),wires.length,'wire '+pair);if(wires.length===2&&(i===45||i===52))await shot('half')}
   await d.locator('.wlab-status.ok').waitFor();assert.equal(await d.locator('.l12-readout').textContent(),original)
   if(i===52||i===45||i===55)await shot('complete');await click('[data-connect=end]');await click('[data-tab="3"]');assert((await d.locator('.wlab-solved').textContent()).includes(plan.title));await click('[data-act=close]');stats.tested++
   }catch(e){stats.errors.push([key,e.message.slice(0,320)]);await shot('error')}
   fs.writeFileSync(path.join(dir,'wires-'+W+'.json'),JSON.stringify(stats,null,2));console.log(key,'passed',stats.tested,'issues',stats.errors.length);if(stats.errors.length>8)break
  }if(stats.errors.length>8)break}
 }finally{await browser.close();console.log(stats.errors.slice(0,2));if(stats.errors.length)process.exitCode=1}
})().catch(e=>{console.error(e);process.exitCode=1})
