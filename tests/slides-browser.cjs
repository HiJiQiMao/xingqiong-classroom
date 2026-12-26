const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const {offlineSuite}=require('./offline-suite.cjs')
async function exercise({p,ctx,wait,loc,hidden,click,shot,numbers,nav,run,learn,exitLesson,escape,settle,out}){
 p.setDefaultTimeout(14000);p.on('dialog',dialog=>dialog.accept())
 const key='orbit-teaching-slides-2',mark='只有教师本机有这串字_887Q'
 const draft=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 const open=async()=>{await nav('plans');await click('[data-sequence=open]');await wait('#sq-deck[open]')}
 const act=k=>click(`#sq-deck [data-deck="${k}"]`)
 const item=(i,k)=>click(`#sq-deck [data-order="${i}"] [data-deck="${k}"]`)
 const check=async i=>{await wait(`#sq-slides[data-step="${i}"]`);await settle()}
 const go=async (k,i)=>{await p.keyboard.press(k);await check(i)}
 const download=async k=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:25000}),act(k)]);return d}
 const fresh=async()=>{await open();await act('empty')}
 const turn=s=>click(`#sq-slides [data-turn=${s}]`)
 const upload=data=>loc('#sq-deck input[type=file]').setInputFiles(typeof data==='string'?data:{name:'data.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 const pill=async()=>{await click('#sq-edge .sq-opener');await click('#sq-edge [data-sq=addStep]');await wait('.sd-notice')}
 const row=i=>wait(`#sq-deck [data-order="${i}"]`)
 const showBuilt=async i=>{await fresh();await click('[data-editor=demo]');await click(`[data-template="${i}"]`);await row(3)}
 await run('compose',async()=>{
   await nav('plans');await shot('plan');await click('[data-sequence=open]');await act('empty');await shot('editor')
   await loc('.sd-name input').fill('光的旅行 / A:B?');await click('[data-add="station:bend"]');await click('[data-add="station:bend"]');await item(0,'settings');await loc('[data-state]').selectOption('1');await shot('preset');await act('saveEdit')
   await item(1,'settings');await loc('[data-state]').selectOption('2');await loc('[data-ask]').selectOption('custom');await loc('dialog.sd-edit [name=ask]').fill('能看到折射光吗？');await loc('dialog.sd-edit [name=answer]').selectOption('1');await act('saveEdit')
   await click('[data-category=book]');await click('[data-add="lesson:english-0"]');await item(2,'settings');await loc('[data-state]').selectOption('1');await act('saveEdit')
   await click('[data-category=activity]');await loc('.sd-query input').fill('math-1');await click('[data-add="activity:math-1"]')
   await item(3,'up');await item(2,'remove');await act('undo');await item(2,'down');await act('save');await wait('.sd-file');await shot('ready')
   const d=await draft();assert.deepEqual(d.steps.map(s=>s.kind),['station','station','lesson','activity']);assert.equal(d.steps[0].v.angle,41);assert.equal(d.steps[1].question.correct,1);assert.equal(d.steps[2].value,.5)
   await act('empty');await click('[data-draft="0"]');await act('play');await check(0);assert.equal(await loc('#knob-angle').inputValue(),'41');await shot('lecture');await go('PageDown',1);await wait('#sq-assistant[open]');assert.match(await loc('#sq-assistant').innerText(),/能看到折射光/);await escape();await hidden('#sq-assistant');assert.equal(await loc('#knob-angle').inputValue(),'42')
   await go('ArrowRight',2);await wait('#lesson12.l12-cinema[data-group=english]');await shot('reading');await turn('next');await check(3);const f=p.frameLocator('#orbit-practice iframe');await f.locator('body.focus').waitFor();await f.locator('#focus').focus();await shot('activity');await go('PageUp',2);await turn('prev');await check(1);await escape();await escape();await escape();await wait('#sq-deck[open]')
 })
 await run('capture',async()=>{
   await fresh();await act('close');await learn('physics-72');await click('.pd-step-group button:last-child');await pill();await exitLesson()
   await nav('labs');await click('[data-section="经典实验"]');await click('[data-d10-rig=bend]');await click('[data-lab=focus]');await click('[data-condition="2"]');await pill();await escape();await escape();await hidden('#studio')
   await learn('bio-0');await click('[data-podium=poe]');await click('[data-poe=save]');await wait('[data-poe=save]:disabled');await escape();await exitLesson()
   const d=await draft();assert.equal(d.steps[0].value,1);assert.equal(d.steps[1].v.angle,42);assert.ok(d.steps[2].question.prompt);assert.equal(d.steps[2].predict,true)
   await open();await act('play');await check(0);assert.match(await loc('#lesson12 .l12-readout').textContent(),/4 kg/);await go('ArrowRight',1);assert.equal(await loc('#knob-angle').inputValue(),'42');await go('PageDown',2);await wait('#sq-assistant[open]');await escape();await turn('end');await wait('#sq-deck[open]')
 })
 await run('legacy',async()=>{
   await fresh();const old={title:'旧版课堂',rows:[{id:'trig',index:0},{id:'planets',index:1,rig:true},{id:'pendulum',index:0}]}
   await upload(old);await row(2);await act('play');await check(0);await wait('#heading h1');await go('PageDown',1);await wait('#studio[data-rig=planets]');await go('ArrowRight',2);await wait('#heading h1');await go('ArrowLeft',1);await turn('end');await wait('#sq-deck[open]')
   await upload({...old,rows:[{id:'bad',index:12}]});await wait('.sd-message');assert.equal((await draft()).steps.length,3)
   await act('close');await click('[data-pl=template]');await click('[data-pl=tools]');const [d]=await Promise.all([p.waitForEvent('download',{timeout:25000}),click('[data-pl=pack]')]);const fn=path.join(out,'v1.html');await d.saveAs(fn)
   await click('[data-sequence=open]');await upload(fn);await row(4);assert.equal((await draft()).steps.length,5);fs.unlinkSync(fn)
 })
 await run('paper',async()=>{
   await fresh();await act('book');await wait('#folio[open]');await loc('#bookFile').setInputFiles('docs/三角函数框题示例.pdf');await wait('#folio .pageContent canvas');await wait('#folio .fMain[aria-busy=false]');await loc('.fNote textarea').fill(mark);await click('[data-lesson-paper]');await wait('#folio .sd-notice');await shot('pdf');await click('[data-b=close]');await row(0)
   await item(0,'remove');await act('undo');await row(0);await click('[data-add="station:bend"]');await item(1,'settings');await loc('[data-state]').selectOption('2');await act('saveEdit');await click('[data-category=book]');await click('[data-add="lesson:english-0"]');await loc('.sd-name input').fill('光学 / A:B?');await act('save');await act('close')
   await p.evaluate(mark=>{localStorage.setItem('orbit-teaching-room-2',JSON.stringify({v:1,roster:[mark]}));localStorage.setItem('orbit-notes',JSON.stringify({private:mark}))},mark)
   await p.reload();await wait('.o12-showcase');await open();await row(2);const record=await download('json');const raw=fs.readFileSync(await record.path(),'utf8');assert.ok(!raw.includes(mark)&&!raw.includes('application/pdf'));const seed=JSON.parse(raw);assert.equal(Object.keys(seed.sheets).length,1);assert.equal(seed.steps[0].kind,'paper')
   const d=await download('pack');assert.ok(d.suggestedFilename().includes('光学 _ A_B_'));const file=path.join(out,'teacher.html');await d.saveAs(file);const html=fs.readFileSync(file,'utf8');assert.ok(!html.includes(mark));numbers.bytes=fs.statSync(file).size
   const player=await ctx.newPage();player.setDefaultTimeout(18000);await player.goto(pathToFileURL(file).href);await player.locator('#sq-slides[data-step="0"]').waitFor();assert.ok(await player.locator('#sq-paper img').evaluate(img=>img.naturalWidth>1500));await player.locator('#sq-paper [data-podium=board]').click();await player.locator('#sq-paper .pd-ink-tools').waitFor();await player.keyboard.press('Escape');await player.keyboard.press('PageDown');await player.locator('#sq-slides[data-step="1"]').waitFor();assert.equal(await player.locator('#knob-angle').inputValue(),'42');await player.keyboard.press('ArrowRight');await player.locator('#lesson12.l12-cinema').waitFor();await player.locator('[data-turn=next]').click();await player.locator('#sq-deck[open]').waitFor()
   const [copy]=await Promise.all([player.waitForEvent('download',{timeout:25000}),player.locator('[data-deck=pack]').click()]);assert.ok(!fs.readFileSync(await copy.path(),'utf8').includes(mark));await player.close();await act('empty');await upload(file);await row(2);await act('play');await check(0);await shot('page');await turn('end');await wait('#sq-deck[open]');fs.unlinkSync(file)
 })
 await run('walkthrough',async()=>{
   await showBuilt(1);await act('play');await check(0);await go('PageDown',1);await click('[data-poe=start]');await click('[data-voter="0"] [data-lock="0"]');await click('[data-voter="1"] [data-lock="0"]');await click('[data-poe=observe]');await wait('.sq-witness');await click('[data-witness=show]');await wait('.sq-resolution');await click('#sq-assistant [data-sq=close]');await go('PageDown',2);await go('PageDown',3);await wait('#practicum.pa-expanded');await shot('hands');await turn('fold');await wait('#sq-slides.sd-collapsed');await turn('fold');await turn('next');await wait('#sq-deck[open]');await escape();await wait('[data-sequence=resume]');await click('[data-sequence=resume]');await check(3);await turn('end');await wait('#sq-deck[open]')
 })
 await run('examples',async()=>{
   for(const n of [0,2,3]){await showBuilt(n);await act('play');await check(0);await go('PageDown',1);await go('PageDown',2);if(n!==3){await wait('#sq-assistant');await escape()};await go('PageDown',3);await turn('next');await wait('#sq-deck[open]');await act('close')}
 })
}
offlineSuite('slides',exercise).catch(e=>{console.error(e);process.exitCode=1})
