// Complete the exercise using the visible pins, including recovery from a
// wrong cable, a drag, a split lesson/board session, and keyboard operation.
const {offlineSuite}=require('./offline-suite.cjs'),assert=require('node:assert/strict')
const cases=[45,46,47,48,49,51,52,54,55,56,57,98,108]
const sizes=[[1920,1080],[1280,720],[1024,768],[768,1024],[390,844],[360,640],[320,568],[844,390],[667,375],[568,320]]
async function activities({p,loc,click,wait,hidden,escape,run,settle,shot,learn,exitLesson,numbers}){
 const count=()=>loc('[data-wire-count]').innerText(),command=k=>click(`[data-connect=${k}]`),pin=k=>loc(`[data-jack="${k}"]`)
 const start=async(i,teach=true)=>{
   await learn('physics-'+i,teach);await click('[data-act=wire]');await wait('.wlab-pins');await settle();await hidden('.pd-steps');await hidden('[data-podium=pair]')
 }
 const hint=async()=>{await command('hint');const marked=await p.locator('[data-jack].marked').evaluateAll(nodes=>nodes.map(b=>+b.dataset.jack));assert.equal(marked.length,2);return marked}
 const tap=async(k,byKey=false)=>{if(byKey){await pin(k).focus();await p.keyboard.press('Enter')}else await pin(k).tap()}
 const join=async(key=false)=>{for(const v of await hint())await tap(v,key)}
 const drag=async(a,b)=>{
   const center=async k=>{const {x,y,width,height}=await pin(k).boundingBox();return [x+width*.5,y+height*.5]}
   await p.mouse.move(...await center(a));await p.mouse.down();await p.mouse.move(...await center(b),{steps:6});await p.mouse.up()
 }
 await run('teaching',async()=>{
   numbers.valid=[];numbers.links=0
   for(const i of process.argv.includes('--all')?cases:[45,47,49,55,108]){
     await start(i);const total=Number((await count()).split('/')[1]);assert.ok(total>=3&&total<=5)
     if(i===45){
       await tap(0);await tap(1);assert.match(await loc('.wlab-status.bad').innerText(),/短接电源/);assert.match(await count(),/^0/)
       await drag(...await hint());assert.match(await count(),/^1/)
       await click('.pd-head-actions [data-podium=board]');await wait('.pd-ink-tools');await click('.pd-ink-tools [data-podium=save]');await wait('.pd-ink-message');assert.match(await loc('.pd-ink-message').innerText(),/已存入/);await escape();await hidden('.pd-ink-tools');assert.match(await count(),/^1/)
       await p.keyboard.press('f');await hidden('.l12-exit');assert.match(await count(),/^1/);await p.keyboard.press('f');await wait('.l12-exit');assert.match(await count(),/^1/)
       await command('undo');assert.match(await count(),/^0/);await join();await command('clear');assert.match(await count(),/^0/)
     }
     for(let j=0;j<total;j++){
       await join(i===47);assert.equal(await count(),`${j+1} / ${total}`);numbers.links++
     }
     assert.match(await loc('.wlab-status.ok').innerText(),/连接正确/);assert.doesNotMatch(await loc('.l12-readout').innerText(),/断电|NaN|undefined/)
     numbers.valid.push(i);if([45,47,49].includes(i))await shot('connected-'+i)
     await command('end');await hidden('.wlab-panel');await wait('.pd-steps');await exitLesson()
   }
 })
 await run('screens',async()=>{
   const issues=[];numbers.screens=0
   for(const i of [45,46,49]){
     await start(i)
     for(const [width,height]of sizes){
       await p.setViewportSize({width,height});await settle()
       const problem=await p.evaluate(()=>{
         const notes=[]
         for(const b of document.querySelectorAll('#lesson12 .wlab-panel button:not(:disabled),.wlab-pins button,#lesson12 .pd-head-actions .l12-exit')){
           const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
           if(!r.width||!r.height||r.top< -1||r.left< -1||r.bottom>innerHeight+1||r.right>innerWidth+1||!b.contains(hit))notes.push([b.title,[r.x,r.y,r.width,r.height].map(Math.round),hit?.tagName,hit?.getAttribute('aria-label')])
         }
         if(document.querySelector('.wlab-panel').scrollWidth>innerWidth)notes.push('panel overflow')
         return notes
       })
       if(problem.length)issues.push([width,i,problem]);numbers.screens++
       if(i===45||problem.length)await shot('tap-'+i+'-'+width)
     }
     await p.setViewportSize({width:1280,height:720});await escape();await hidden('.wlab-panel');await exitLesson()
   }
   numbers.issues=issues;assert.deepEqual(issues,[])
 })
 await run('landscape',async()=>{
   await p.setViewportSize({width:667,height:375});await start(45,false);await join();await click('[data-act=focus]:visible');await wait('.l12-exit');assert.match(await count(),/^1/);await tap(3);await tap(1);assert.match(await count(),/^2/);await escape();await hidden('.wlab-pins');await exitLesson()
 })
}
offlineSuite('wiring',activities).catch(e=>{console.error(e);process.exitCode=1})
