// Regression checks for the stacked native lesson dialog and the embedded practice classroom.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
async function verify(){
 const {chromium}=require('playwright')
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const file=path.resolve(process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 3.0.html'),url=pathToFileURL(file).href
 const out=path.resolve(process.env.CHECKS||'test-results/return');fs.mkdirSync(out,{recursive:true})
 const findings=[],checks=[]
 try{
  for(const [width,height] of [[390,844],[320,568],[844,390],[1024,768],[1440,900]]){
   const phone=width<=844,p=await browser.newPage({offline:true,viewport:{width,height},isMobile:phone,hasTouch:phone,reducedMotion:'reduce'})
   const fail=(where,msg)=>findings.push([width,where,String(msg).slice(0,900)])
   p.on('pageerror',e=>fail('JS',e));p.on('request',r=>{const u=r.url().split('#')[0];if(/^https?:/.test(u)||(u.startsWith('file:')&&u!==url))fail('network',u)})
   p.setDefaultTimeout(10000)
   const root=p.locator('#lesson12'),panel=p.locator('#orbit-practice'),frame=p.frameLocator('#orbit-practice iframe'),f=id=>frame.locator('#'+id)
   const tap=loc=>phone?loc.tap():loc.click(),back=async()=>{await tap(f('exit-practice'));await panel.waitFor({state:'hidden'});assert(await root.isVisible())}
   const escape=async()=>{await p.keyboard.press('Escape');await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))}
   async function enter(){
    await tap(root.locator('[data-act=practice]'));await panel.locator('aside').waitFor({state:'hidden'});await f('lesson').waitFor()
    assert.equal(await f('exit-name').innerText(),'返回主课')
   }
   async function bounds(group,name){
    const issues=await group.evaluate(el=>{
     const errors=[],items=[...el.querySelectorAll('button')].filter(x=>x.getClientRects().length&&x.offsetWidth)
     const w=el.ownerDocument.defaultView.innerWidth
     for(const [i,x]of items.entries()){
      const a=x.getBoundingClientRect(),name=x.id||x.dataset.act||x.innerText
      if(a.x< -1||a.right>w+1||x.scrollWidth>x.clientWidth+3)errors.push(name+' outside '+[a.x,a.right,w,x.scrollWidth,x.clientWidth])
      for(const y of items.slice(i+1)){const b=y.getBoundingClientRect();if(Math.min(a.right,b.right)-Math.max(a.x,b.x)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>2)errors.push('overlap '+name+' and '+(y.id||y.dataset.act))}
     }return errors
    })
    for(const err of issues)fail(name,err)
   }
   try{
    await p.goto(url+'#study/math-3');await root.locator('.l12-live').waitFor();await bounds(root.locator('.l12-header'),'main')
    const slider=root.locator('.l12-axis input');await slider.evaluate(x=>{x.value=750;x.dispatchEvent(new Event('input',{bubbles:true}))})
    const before=await slider.inputValue();await enter();await bounds(f('top'),'exercise')
    if(width<831){
     await tap(f('folder'));await f('close').waitFor();await escape()
     if(!await panel.isVisible()){fail('drawer','Escape exited the entire exercise');await enter()}
     else assert.equal(await f('folder').getAttribute('aria-expanded'),'false')
    }
    await tap(f('pin'));await tap(f('split'))
    assert.equal(await f('split').getAttribute('aria-pressed'),'true','未进入并排对照')
    await escape();assert(await panel.isVisible(),'退出并排对照时关闭了整个拓展');assert.equal(await f('split').getAttribute('aria-pressed'),'false')
    await tap(f('focus'));await bounds(f('top'),'presentation');await back();assert.equal(await slider.inputValue(),before)
    await enter();if(await f('focus').getAttribute('aria-pressed')==='true'){fail('presentation','reopened without the lesson content');await tap(f('focus'))}
    await tap(f('display'));assert(await f('settings').isVisible(),'设置菜单未打开')
    await escape();assert(await panel.isVisible(),'收起设置菜单时关闭了整个拓展');assert(await f('settings').isHidden())
    await f('exit-practice').focus();await escape();await panel.waitFor({state:'hidden'});assert(await root.isVisible());assert.equal(await slider.inputValue(),before)
    await tap(root.locator('.l12-header [data-act=focus]'));await escape();assert(await root.isVisible());assert(await root.locator('.l12-header').isVisible())
    await tap(root.locator('[data-act=close]').first());await root.waitFor({state:'hidden'});await p.locator('.o12-hub').waitFor();await tap(p.locator('[data-d10-page=home]:visible').first());await p.locator('.o12-showcase').waitFor()
    await tap(p.locator('[data-hub=practice]').first());await f('landing').waitFor();await f('exit-practice').focus();await escape();await panel.waitFor({state:'hidden'});assert(await p.locator('.o12-showcase').isVisible())
    assert.equal(await p.locator('dialog[open]').count(),0);checks.push(width)
   }catch(e){fail('flow',e.stack||e);await p.screenshot({path:path.join(out,width+'-failed.png')})}
   finally{await p.close();console.log('navigation',width,findings.filter(x=>x[0]===width))}
  }
 }finally{await browser.close();fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({checks,errors:findings},null,2))}
 assert.deepEqual(findings,[])
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)verify().catch(e=>{console.error(e.message);process.exitCode=1})
