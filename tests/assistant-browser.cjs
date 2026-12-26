const {offlineSuite}=require('./offline-suite.cjs')
const assert=require('node:assert/strict')
async function runTests({p,ctx,click,wait,loc,hidden,settle,run,numbers,shot,learn,nav,escape,exitLesson}){
  const capsule=async x=>{await click('#sq-edge .sq-opener');await click(`#sq-edge .sq-rail [data-sq=${x}]`)}
  const action=x=>click(`#sq-assistant [data-sq=${x}]`),poe=x=>click(`#sq-assistant [data-poe=${x}]`)
  const open=()=>wait('#sq-assistant[open]'),close=async()=>{await action('close');await hidden('#sq-assistant')}
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('orbit-teaching-room-2')))
  const vote=async(index,choice)=>click(`[data-voter="${index}"] [data-lock="${choice}"]`)
  const setup=async(count=2)=>{await wait('[data-poe=start]');await click(`[data-voters="${count}"]`);await poe('start');await wait('[data-screen=predict]')}
  const runRound=async(skip=true)=>{await poe('observe');await wait('.sq-witness');if(skip)await click('[data-witness=show]');await wait('[data-screen=explain]');await wait('.sq-resolution')}
  const labs=async()=>{await nav('labs');await click('[data-section="经典实验"]')}
  await run('roster',async()=>{
    await capsule('roll');await open();await action('roster')
    await loc('[data-class-name]').fill('二年级 · 秋季')
    await loc('[data-class-file]').setInputFiles({name:'test.csv',mimeType:'text/csv',buffer:Buffer.from('编号,姓名,小组\n1,晓宁,甲\n2,思远,乙\n3,一禾,丙\n4,一禾,丁')})
    await p.waitForFunction(()=>document.querySelector('[data-ready]')?.textContent.includes('3 人'));await action('update');await action('draw');await shot('roster')
    const first=await loc('.sq-roll h3').innerText();await action('draw');const second=await loc('.sq-roll h3').innerText();assert.notEqual(second,first)
    await p.reload();await wait('.o12-showcase');await capsule('roll');await action('draw');assert.equal(new Set([first,second,await loc('.sq-roll h3').innerText()]).size,3)
    await action('restart');await action('names');await click('[data-absent="0"]');await action('draw');assert.notEqual(await loc('.sq-roll h3').innerText(),'晓宁')
    await close();await capsule('score');await click('[data-sq-n="4"]');await click('[data-score="2"][data-sign="1"]');await shot('score');await action('undo')
    assert.deepEqual((await state()).classes[0].points,[0,0,0,0]);await action('pin');await wait('.sq-star-pill');await click('.sq-star-pill');await action('pin');await close()
  })
  await run('timer',async()=>{
    await capsule('timer');await loc('[aria-label=分钟]').fill('0');await loc('[aria-label=秒钟]').fill('3');await action('set');await action('tick');await shot('timer');await action('tick');await p.waitForTimeout(260);await action('tick');await close();await wait('.sq-time-pill');await p.reload();await wait('.o12-showcase');await p.waitForFunction(()=>document.querySelector('.sq-time-pill').textContent==='时间到');await click('.sq-time-pill');await action('resetClock');await close();await hidden('.sq-time-pill')
  })
  await run('group',async()=>{
    await learn('physics-72');await click('[data-podium=poe]');await shot('configure');await setup(4);await shot('four')
    const dev=await ctx.newCDPSession(p)
    const i=await p.locator('[data-voter="0"] [data-lock]').evaluateAll(els=>els.findIndex(b=>b.textContent.includes('1.5 m/s')));assert.ok(i>=0)
    const points=await Promise.all([0,1,2,3].map(async (n)=>{const r=await loc(`[data-voter="${n}"] [data-lock="${n%2?(i+1)%3:i}"]`).boundingBox();return {id:n+1,x:r.x+r.width/2,y:r.y+r.height/2,force:.6}}))
    await dev.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});await dev.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await p.waitForFunction(()=>!document.querySelector('[data-poe=observe]').disabled);await shot('locked');const before=(await state()).classes[0].points
    await poe('observe');await wait('.sq-witness');await p.waitForTimeout(1400);await shot('observe');await wait('.sq-resolution');await shot('result')
    const after=(await state()).classes[0].points;assert.deepEqual(after.map((v,k)=>v-before[k]),[1,0,1,0]);assert.equal(await p.locator('.sq-hit').count(),2);await close();await wait('#lesson12.l12-cinema');await exitLesson()
  })
  await run('solo',async()=>{
    await learn('math-1');await capsule('poe');await poe('custom');await loc('[name=ask]').fill('折起来有六个面吗？');await click('[data-voters="1"]');await loc('[name=who]').selectOption('2');await poe('start');await vote(0,0);const before=(await state()).classes[0].stars[2];await runRound();assert.equal((await state()).classes[0].stars[2],before+1);await close();await wait('#lesson12');await exitLesson()
  })
  await run('cancel',async()=>{
    await learn('bio-0');await click('[data-podium=poe]');await setup(2);await vote(0,0);assert.equal(await loc('[data-poe=observe]').isDisabled(),true);await vote(1,0)
    const before=(await state()).classes[0];await poe('observe');await wait('.sq-witness');await escape();await hidden('.sq-witness');await settle();assert.deepEqual((await state()).classes[0],before);await wait('#lesson12');await exitLesson()
  })
  await run('lab',async()=>{
    await labs();await click('[data-d10-rig=bend]');await click('#studio [data-lab=guess]');await setup(2);await vote(0,0);await vote(1,1);await runRound(false);assert.match(await loc('.sq-resolution').innerText(),/全反射/);await close();assert.equal(await loc('#knob-angle').inputValue(),'42');await escape();await escape();await hidden('#studio')
  })
  await run('activity',async()=>{
    await learn('math-3',false);await click('#lesson12 [data-act=practice]');const frame=p.frameLocator('#orbit-practice iframe')
    await frame.locator('#practice-guess').click();await setup(2);await vote(0,0);await vote(1,1);await runRound(false);await close();await wait('#orbit-practice');await frame.locator('body.focus').waitFor();await shot('exercise')
    await frame.locator('#focus').focus();await p.keyboard.press('Control+k');await wait('#sq-assistant[data-screen=search]');await close()
  })
  await run('hands',async()=>{
    await labs()
    for(const id of ['dilute','projectile','molecules']){
      await click(`[data-d10-practice=${id}]`);await wait('#practicum[open]');await capsule('poe');await setup(2);await vote(0,0);await vote(1,1);await runRound();await close();await escape();await escape();await hidden('#practicum')
    }
  })
  await run('search',async()=>{
    await p.keyboard.press('Control+k');await wait('.sq-search');await loc('.sq-search input').fill('潜艇');await p.waitForFunction(()=>document.querySelector('.sq-candidates button b')?.textContent.includes('潜艇'));await shot('search');await p.keyboard.press('Enter');await wait('#lesson12 .l12-live');assert.match(await loc('#l12-title').innerText(),/潜艇/)
    await p.keyboard.press('Control+k');await wait('.sq-search');await loc('.sq-search input').fill('串联电路');await p.keyboard.press('Enter');await wait('#studio[data-rig=ohm]');await wait('#studio .rigScreen canvas[data-views]');numbers.groups=(await state()).classes[0].points
  })
}
offlineSuite('assistant',runTests).catch(e=>{console.error(e);process.exitCode=1})
