const assert=require('node:assert/strict'),{offlineSuite}=require('./offline-suite.cjs')
const flat=process.argv.includes('--flat')
async function editor({p,run,nav,click,loc,wait,settle,numbers,shot,escape,hidden}){
 p.on('dialog',d=>d.accept());p.setDefaultTimeout(12000)
 const open=async()=>{await nav('plans');await click('[data-sequence=open]');await wait('#sq-deck[open]')}
 const b=k=>click(`#sq-deck [data-deck=${k}]`),tab=name=>click(`[data-editor=${name}]`)
 const row=i=>`#sq-deck [data-order="${i}"]`
 const screens=[[1440,900],[1920,1080],[1280,720],[1024,768],[768,1024],[390,844],[360,640],[320,568],[844,390],[667,375]]
 await run('layout',async()=>{
  await open();await b('empty');const notes=[]
  for(const state of ['empty','schedule','edit']){
   await p.setViewportSize({width:1440,height:900})
   if(state==='schedule'){await click('[data-starter="0"]');await tab('demo');await wait(row(3)+' .sd-loaded');await wait('[data-template="1"] .sd-loaded')}
   if(state==='edit'){await click(row(1)+' [data-deck=settings]');await wait('.sd-edit[open]');await loc('[data-ask]').selectOption('custom')}
   for(const [width,height]of screens){
    await p.setViewportSize({width,height});await settle();await p.evaluate(()=>{const el=document.querySelector('#sq-deck');el.scrollTop=0;el.scrollLeft=0});await shot(state+'-'+width)
    const issues=await p.evaluate(state=>{
     const el=document.querySelector(state==='edit'?'.sd-edit':'#sq-deck'),result=[]
     if(el.scrollWidth-el.clientWidth>2)result.push(['dialog',el.scrollWidth,el.clientWidth])
     for(const scroll of el.querySelectorAll('.sd-files,.sd-options,.sd-list,.sd-footer,.sd-main,.sd-book,header,main>aside,.sd-top'))if(scroll.scrollWidth>scroll.clientWidth+2)result.push([scroll.className||scroll.tagName,scroll.scrollWidth,scroll.clientWidth])
     for(const btn of el.querySelectorAll('button:not(:disabled),input,select')){
      const r=btn.getBoundingClientRect();if(!r.height||!r.width||r.y>innerHeight||r.bottom<0)continue
      if((r.left< -2||r.right>innerWidth+2)&&!btn.closest('.sd-tabs'))result.push([btn.title||btn.textContent.trim().slice(0,12),r.x,r.width])
     }
     return result
    },state);if(issues.length)notes.push([width,state,issues.slice(0,5)])
   }
  }
  numbers.states=3*screens.length;numbers.overflows=notes;assert.deepEqual(notes,[])
 })
 await run('templates',async()=>{
  await p.setViewportSize({width:1280,height:720});await open();await b('empty');await tab('demo');await settle()
  const ids=await p.locator('#sq-deck [data-template]').count();assert.ok(ids>=13);numbers.templates=ids;numbers.steps=0
  const signatures=[]
  for(let i=0;i<ids;i++){
    await tab('demo');const selector=`[data-template="${i}"]`;await loc(selector).scrollIntoViewIfNeeded();await wait(selector+' .sd-loaded');await click(selector);await wait(row(0)+' .sd-loaded')
    const count=await p.locator('.sd-list [data-order]').count();assert.ok(count>=3);numbers.steps+=count
    for(let k=0;k<count;k++){
      await loc(row(k)).scrollIntoViewIfNeeded();await wait(row(k)+' .sd-loaded');const stats=await loc(row(k)+' canvas').evaluate(c=>{
        const data=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)
        return [new Set(data).size,c.toDataURL().length]
      });assert.ok(stats[0]>18,`empty step ${i}-${k}: ${stats}`);if(i===0||i===4)signatures.push(stats[1])
    }
    if(i<4)continue
    await b('play');await wait('#sq-slides[data-step="0"]')
    for(let j=0;j<count;j++){
     if(j){await p.keyboard.press('PageDown');await wait(`#sq-slides[data-step="${j}"]`)}
     if(i===4){await wait('#lesson12.sx-active, #lesson12 .sx-profile');if(j===count-1){await wait('[data-poe=start]');await escape()}}
     else await wait(`[data-guide="${j}"][aria-pressed=true]`)
    }
    await click('#sq-slides [data-turn=end]');await wait('#sq-deck[open]')
  }
  assert.equal(new Set(signatures).size,signatures.length)
 })
 await run('rapid-input',async()=>{
  await open();await b('empty');await click('[data-category=book]');const input=loc('.sd-query input')
  await input.fill('english-12');await wait('[data-add="lesson:english-12"] .sd-loaded');await click('[data-add="lesson:english-12"]');await wait(row(0)+' .sd-loaded')
  await input.fill('english-11');await tab('demo');await tab('browse');await b('close');await hidden('#sq-deck[open]');await p.waitForTimeout(180);await nav('home');await wait('.o12-showcase')
 })
}
offlineSuite(flat?'editor-flat':'editor',editor,{flat}).catch(e=>{console.error(e);process.exitCode=1})
