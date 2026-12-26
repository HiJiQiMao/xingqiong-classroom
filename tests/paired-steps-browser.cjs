const assert=require('node:assert/strict'),{offlineSuite}=require('./offline-suite.cjs')
const flat=process.argv.includes('--flat')
offlineSuite(flat?'lesson-pair-flat':'lesson-pair',async({run,p,click,wait,loc,hidden,shot,escape,learn,exitLesson,nav,settle,numbers})=>{
  p.setDefaultTimeout(15500);p.on('dialog',d=>d.accept())
  const act=a=>click(`[data-podium="${a}"]:visible`),assistant=async a=>{await click('#sq-edge .sq-opener');await click(`#sq-edge [data-sq="${a}"]`)}
  const input=async(sel,t)=>{await loc(sel).evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}))},t);await settle()}
  const getDraft=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('orbit-teaching-slides-2')))
  const start=async()=>{await nav('plans');await click('[data-sequence=open]');await click('[data-deck=empty]');await click('[data-deck=close]')}
  const go=async n=>{await nav('plans');await click('[data-sequence=open]');await wait('[data-order="0"]');await click(`[data-order="${n}"] [data-deck=go]`);await wait(`#sq-slides[data-step="${n}"]`);await settle()}
  // The group markers live on the canvas, below the floating slide counter.
  // A successful click on the counter alone would miss an obscured label.
  const checkLabels=async selector=>{
    for(const [width,height] of [[1920,1080],[1024,768],[844,390],[390,844],[1280,720]]){
      await p.setViewportSize({width,height});await settle()
      const labels=await p.locator(selector).evaluateAll(nodes=>{
        const bar=document.querySelector('#sq-slides>div').getBoundingClientRect()
        return nodes.filter(n=>{
          const r=n.getBoundingClientRect()
          return r.width&&r.height&&(r.left>=bar.right||r.right<=bar.left||r.top>=bar.bottom||r.bottom<=bar.top)
        }).map(n=>n.textContent)
      })
      assert.deepEqual(labels,['A','B'],`串讲进度遮挡 ${selector} ${width}×${height}`)
    }
  }
  const vote=async (answer,cancel=false)=>{
    await wait('#sq-assistant[data-screen=setup]');await click('[data-voters="2"]');await click('[data-poe=start]');await wait('.sq-zones');await shot('predict-'+answer)
    for(const n of [0,1])await p.locator(`[data-voter="${n}"] [data-lock]`).filter({hasText:answer}).click()
    await click('[data-poe=observe]');await wait('.sq-witness');await shot('validation')
    if(cancel){await escape();await hidden('.sq-witness');return}
    await click('[data-witness=show]');await wait('.sq-resolution');await shot('resolution-'+answer)
    assert.equal(await p.locator('.sq-results .sq-hit').count(),2);await click('#sq-assistant [data-sq=close]');await hidden('#sq-assistant')
  }
  await run('pair-slide',async()=>{
    await start();await learn('physics-72');await act('pair');await wait('.pd-comparison')
    await input('[data-pair-input="0"]',0);await input('[data-pair-input="1"]',1);await input('[data-pair-clock]',.375);await act('curve')
    await assistant('addStep');await wait('.sd-notice');let draft=await getDraft();numbers.classroom=draft.steps[0].pair
    assert.deepEqual(numbers.classroom,{a:0,b:1,position:.375,curve:true})
    await act('unpair');await exitLesson();await go(0);await wait('.pd-comparison');await wait('.pd-curve');await checkLabels('.pd-midline span');await shot('live')
    assert.equal(await loc('[data-pair-clock]').inputValue(),'0.375');assert.equal(await loc('[data-pair-input="1"]').inputValue(),'1')
    await assistant('poe');await vote('A 组更大',true);assert.equal(await loc('[data-pair-clock]').inputValue(),'0.375')
    await assistant('poe');await vote('A 组更大');assert.equal(await loc('[data-pair-clock]').inputValue(),'1')
    await click('[data-turn=end]');await wait('#sq-deck[open]');await click('[data-order="0"] [data-deck=settings]');await loc('[data-state]').selectOption('1');await click('[data-deck=saveEdit]');draft=await getDraft();assert.equal(draft.steps[0].pair,undefined)
  })
  await run('paired-rig',async()=>{
    await start();await nav('labs');await click('[data-section=经典实验]');await click('[data-d10-rig=bend]');await click('#studio [data-lab=focus]');await click('[data-condition="1"]');await click('#studio [data-lab=twin]');await wait('.rp-bar')
    await input('.rp-bar input',646);await assistant('poe');await wait('#sq-assistant[data-screen=setup]')
    assert.match(await loc('.sq-prompt').innerText(),/41°.*42°/);await click('[data-poe=save]');await wait('[data-poe=save]:disabled');await escape();await hidden('#sq-assistant')
    const d=await getDraft();numbers.station=d.steps[0].pair;assert.deepEqual(numbers.station,{variable:'angle',a:41,b:42,position:.646})
    await escape();await escape();await escape();await hidden('#studio');await go(0);await vote('仅 B 组');await wait('#studio.rigCompare');await checkLabels('.rp-axis b');await shot('pair-after')
    assert.equal(await loc('.rp-bar input').inputValue(),'1000');assert.match(await loc('[data-rig-side="1"] output').textContent(),/全反射/)
    await click('[data-turn=end]');await wait('#sq-deck[open]');await click('[data-deck=close]')
  })
},{flat}).catch(err=>{console.error(err);process.exitCode=1})
