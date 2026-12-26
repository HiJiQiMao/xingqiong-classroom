const {offlineSuite}=require('./offline-suite.cjs')
const assert=require('node:assert/strict')
const flat=process.argv.includes('--flat')
offlineSuite(flat?'twins-flat':'twins',async ({p,loc,click,wait,hidden,settle,escape,shot,nav,run,numbers})=>{
  const step=name=>click(`#studio .rp-bar [data-podium="${name}"]`)
  const clock=v=>loc('.rp-bar input').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}))},v)
  await run('classic',async()=>{
    await nav('labs');await click('[data-section="经典实验"]');await click('[data-d10-rig=bend]');await wait('#studio[open]')
    for(const id of ['bend','ohm','pendulum','planets','projectile','lever']){
      if(id!=='bend')await click(`#studio [data-lab=${id}]:visible`)
      await wait(`#studio[data-rig=${id}]`);await settle()
      const state=()=>p.locator('#studio [data-knob]').evaluateAll(items=>items.map(el=>el.value))
      const initial=await state()
      assert.equal(await loc('.rigScreen [data-views]').getAttribute('data-diagram'),flat?'station':null)
      if(flat){
        await loc('.labSeek').evaluate(el=>{el.value='665';el.dispatchEvent(new Event('input',{bubbles:true}))})
        await settle();await shot(id+'-single')
      }
      if(id==='bend'){await click('[data-lab=focus]');await click('[data-condition="1"]')}
      await click('#studio [data-lab=twin]');await wait('.rigScreen canvas[data-views="2"]');await wait('.rp-bar');await settle()
      const read=()=>p.locator('.rp-panel output').allTextContents()
      const readings=await read();numbers[id]=readings
      assert.equal(readings.length,2);assert.ok(readings.every(t=>t&&!/NaN|Infinity|undefined/.test(t)))
      if(id==='bend'){assert.match(readings[0],/折射角/);assert.match(readings[1],/全反射/)}
      if(id==='pendulum')assert.deepEqual(readings[0],readings[1])
      await step('rp-run');await p.waitForFunction(()=>Number(document.querySelector('.rp-bar input').value)>0);await step('rp-run');await clock(770);await settle()
      const px=await loc('.rigScreen canvas[data-views]').evaluate(c=>{
        const g=document.createElement('canvas').getContext('2d');g.canvas.width=320;g.canvas.height=148;g.drawImage(c,0,0,320,148)
        return [0,1].map(i=>g.getImageData(i*160,0,160,148).data.filter((v,k)=>k%4===3&&v>25).length)
      });numbers[id+'Pixels']=px;assert.ok(px.every(n=>n>64),id+' 双屏应有两组独立画面')
      await shot(id);await step('rp-swap');assert.deepEqual(await read(),readings.slice().reverse())
      if(id==='pendulum'){
        await loc('.rp-bar select').selectOption('length');assert.notEqual(...await read())
        for(const [width,height] of [[1920,1080],[844,390],[390,844],[360,740],[1280,720]]){
          await p.setViewportSize({width,height});await settle();await shot('tall-'+width)
          const bad=await loc('#studio').evaluate(el=>Array.from(el.querySelectorAll('.rp-bar input,.rp-bar button,.rp-bar select,.rp-panel input')).filter(b=>{const r=b.getBoundingClientRect();return r.width<10||r.left<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).map(b=>b.outerHTML.slice(0,70)))
          numbers[width]=bad
        }
      }
      if(id==='bend'){
        await step('board');await click('.pd-ink-tools [data-podium=save]');await wait('.pd-ink-message:visible');assert.match(await loc('.pd-ink-message:visible').innerText(),/已存入/);await escape();await hidden('.pd-ink-tools');await wait('.rp-panel');await escape();await hidden('.rp-panel');await wait('#studio.theatre');await escape();await wait('.rigConsole');assert.equal(await loc('#knob-angle').inputValue(),'41')
      }else{await step('rp-close');await hidden('.rp-panel');assert.deepEqual(await state(),initial)}
      await wait('.rigScreen canvas[data-views="1"]')
    }
    await escape();await hidden('#studio')
    for(const width of [1920,844,390,360,1280])assert.deepEqual(numbers[width],[],String(width))
  })
  if(!flat)await run('loss',async()=>{
    await nav('labs');await click('[data-section=经典实验]');await click('[data-d10-rig=bend]');await wait('#studio[open]')
    await click('[data-lab=focus]');await click('[data-condition="1"]');await click('#studio [data-lab=twin]');await wait('.rp-bar');await clock(864);await settle()
    const readings=()=>p.locator('.rp-panel output').allTextContents(),initial=await readings()
    const canvas=loc('.rigScreen canvas[data-views]');await canvas.focus();await p.keyboard.press('ArrowLeft');await settle()
    await canvas.evaluate(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    await wait('.rigScreen [data-diagram=station][data-views="2"]');await settle();await shot('after-loss')
    assert.equal(await loc('.rp-bar input').inputValue(),'864');assert.deepEqual(await readings(),initial)
    await step('rp-swap');assert.deepEqual(await readings(),initial.slice().reverse())
    await step('rp-close');await hidden('.rp-panel');await wait('.rigScreen [data-diagram=station][data-views="1"]')
    await click('[data-condition="2"]');assert.equal(await loc('#knob-angle').inputValue(),'42')
    await escape();await escape();await hidden('#studio')
    await click('[data-d10-rig=bend]');await wait('#studio[open]');await wait('.rigScreen canvas[data-views="1"]:not([data-diagram])')
    await escape();await hidden('#studio')
  })
},{flat}).catch(e=>{console.error(e);process.exitCode=1})
