const {offlineSuite}=require('./offline-suite.cjs'),assert=require('node:assert/strict')
const flat=process.argv.includes('--flat')
async function audit({p,run,nav,settle,click,wait,loc,exitLesson,numbers,learn,shot}){
 p.setDefaultTimeout(12000)
 async function visit(selector,step){
  const count=await p.locator(selector).count()
  for(let i=0;i<count;i+=step){await p.locator(selector).nth(i).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await settle()}
  await p.locator(selector).last().evaluate(b=>b.scrollIntoView({block:'center'}))
  await p.waitForFunction(s=>Array.from(document.querySelectorAll(s)).every(card=>{
   const img=card.querySelector('img'),canvas=card.querySelector('canvas')
   return img?img.complete&&img.naturalWidth>0:canvas&&canvas.width>=630
  }),selector)
  const bad=await p.locator(selector).evaluateAll(cards=>cards.filter(card=>{
   const a=card.querySelector('img'),c=card.querySelector('canvas');if(a)return !a.src.startsWith('data:image/')||a.naturalWidth<50
   if(!c)return true
   const temp=document.createElement('canvas');temp.width=28;temp.height=20;const g=temp.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0,28,20)
   return new Set(new Uint32Array(g.getImageData(0,0,28,20).data.buffer)).size<4
  }).map(card=>card.dataset.unit||card.dataset.study));assert.deepEqual(bad,[]);return count
 }
 await run('gallery',async()=>{
  await nav('labs');await settle();numbers.firstRead=await p.evaluate(()=>Object.keys(OrbitLocal.poster).filter(k=>!Object.getOwnPropertyDescriptor(OrbitLocal.poster,k).get).length)
  numbers.opened=await p.locator('.g12-card img[src]').count();assert.ok(numbers.opened>=4&&numbers.firstRead<50)
  numbers.all=await visit('.g12-card',4);assert.equal(numbers.all,160)
  const target=p.locator('.g12-card').nth(121);const x=await target.getAttribute('data-study')
  await target.evaluate(b=>{b.scrollIntoView({block:'center'});window.launcher=b});const y=(await target.boundingBox()).y
  await target.click();await wait('.l12-live');await exitLesson();await wait('.g12-grid')
  assert.ok(await target.evaluate(b=>b===window.launcher&&document.activeElement===b),'gallery launcher changed')
  assert.ok(Math.abs((await target.boundingBox()).y-y)<4,'scroll shifted on return from '+x)
  await click('[data-section="电磁"]');await settle();const n=await visit('.g12-card',4);assert.ok(n>=20&&n<160)
  await click('[data-section="全部"]');await p.locator('[data-apparatus]').fill('彩色');await settle();await p.locator('[data-apparatus]').fill('');await settle();assert.equal(await p.locator('.g12-card').count(),160)
 })
 await run('catalog',async()=>{
  await nav('courses');await settle();let count=0
  for(let i=0;i<14;i++){
   assert.equal(await loc('[data-go-page][aria-current]').textContent(),String(i+1));count+=await visit('.o12-grid [data-unit]',4)
   if(i<13)await click('[data-hub=more]')
  }
  assert.equal(count,325);numbers.courses=count
  await nav('courses');await loc('[data-study="math-1"]').evaluate(el=>window.keeper=el);await click('[data-study="math-1"]');await wait('.l12-live');await click('[data-act=fav]');await exitLesson()
  assert.ok(await loc('.o12-grid [data-study="math-1"]').evaluate(b=>b===window.keeper&&document.activeElement===b))
  await wait('.o12-grid [data-mark="math-1"][aria-pressed=true]');await wait('.o12-grid [data-unit="math-1"] .o12-state');await shot('state')
  await nav('home');await wait('.sq-continue[data-study="math-1"]');assert.equal(await visit('.sq-continue',1),1)
  await learn('english-0',false);await exitLesson();await nav('home');await wait('.sq-continue[data-study="english-0"]');assert.equal(await visit('.sq-continue',1),1)
 })
}
offlineSuite(flat?'posters-flat':'posters',audit,{flat}).catch(e=>{console.error(e);process.exitCode=1})
