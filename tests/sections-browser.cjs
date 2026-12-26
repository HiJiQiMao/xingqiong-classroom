const {offlineSuite}=require('./offline-suite.cjs'),assert=require('node:assert/strict')
const flat=process.argv.includes('--flat')
async function check({p,click,wait,loc,hidden,settle,run,numbers,shot,learn,nav,escape,exitLesson}){
  const enter=async id=>{await learn(id);await click('[data-podium=section]');await wait('.sx-active .sx-profile');await settle()}
  const read=()=>loc('.l12-readout').innerText(),choose=i=>click(`[data-slice="${i}"]`)
  const assertInk=async()=>{
    const count=await loc('.sx-profile').evaluate(el=>{const g=el.getContext('2d'),v=g.getImageData(0,0,el.width,el.height).data;let n=0;for(let i=0;i<v.length;i+=24)if(v[i+2]>140&&v[i]<80)n++;return n})
    assert.ok(count>300,'切面图像不能为空')
  }
  const widths=[[1920,1080],[1280,720],[1024,768],[768,1024],[390,844],[360,640],[844,390]]
  await run('cube',async()=>{
    await learn('math-1');await click('[data-preset="1"]');const prior=await read()
    await click('[data-podium=section]');await wait('.sx-active');await wait(flat?'.sx-wire':'.l12-model canvas[data-engine=model]')
    for(const [i,label]of ['正方形','长方形','等边三角形','五边形','正六边形'].entries()){
      await choose(i);assert.ok((await read()).includes(label));await assertInk();await settle();if(i===3||i===4)await shot('cube-'+i)
    }
    await click('[data-slice=front]');await settle();await shot('cube-face');await loc('.sx-controls input').fill('23');assert.match(await read(),/等边三角形/)
    if(!flat){await click('[data-act=flat]');await wait('.sx-wire');await wait('.sx-profile');await click('[data-act=space]');await wait('.l12-model canvas[data-engine=model]')}
    await click('.pd-head-actions [data-podium=board]');await click('.pd-ink-tools [data-podium=save]');await wait('.pd-ink-message');assert.match(await loc('.pd-ink-message').innerText(),/已存入/);await escape()
    await escape();await hidden('.sx-profile');assert.equal(await read(),prior)
    await click('[data-podium=pair]');await wait('#lesson12.pd-dual');await escape();await hidden('#lesson12.pd-dual');await exitLesson()
  })
  await run('cone',async()=>{
    await enter('math-10');await choose(1);assert.match(await read(),/25%/);await choose(2);assert.match(await read(),/56.25%/);await shot('cone');await click('[data-slice=close]');await hidden('.sx-profile');if(!flat)await wait('[data-act=transformModel]');await exitLesson()
  })
  await run('responsive',async()=>{
    await enter('math-1');numbers.sizes=[]
    for(const [width,height]of widths){
      await p.setViewportSize({width,height});await settle();await choose(0);await choose(4);await assertInk();await settle();await shot('w-'+width)
      const data=await p.evaluate(()=>{
        const rects=['.sx-controls input','.sx-profile','.sx-presets','[data-slice=close]','.l12-live'].map(s=>document.querySelector(s).getBoundingClientRect())
        return [innerWidth,...rects.map(b=>[Math.round(b.width),Math.round(b.height)]),rects.every(b=>b.width>30&&b.height>30&&b.left>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1&&b.top>=-1)]
      });numbers.sizes.push(data);assert.ok(data.at(-1),JSON.stringify(data))
    }
    await click('[data-slice=close]');await p.setViewportSize({width:1280,height:720});await exitLesson()
  })
  await run('guess',async()=>{
    await p.setViewportSize({width:1280,height:720});await enter('math-1');await choose(2);await click('[data-podium=poe]');await click('[data-voters="2"]');await click('[data-poe=start]');await click('[data-voter="0"] [data-lock="1"]');await click('[data-voter="1"] [data-lock="0"]');await click('[data-poe=observe]');await wait('.sq-witness');await wait('.sq-resolution');assert.match(await loc('.sq-resolution').innerText(),/六条棱/);await click('#sq-assistant [data-sq=close]');assert.match(await read(),/正六边形/);await click('[data-slice=close]');await exitLesson()
  })
  await run('capture',async()=>{
    await enter('math-1');await choose(3);await click('#sq-edge .sq-opener');await click('#sq-edge [data-sq=addStep]');await wait('.sd-notice');const d=await p.evaluate(()=>JSON.parse(localStorage.getItem('orbit-teaching-slides-2')));assert.deepEqual(d.steps.at(-1).slice,{tilt:3,t:.39})
    await click('[data-slice=close]');await exitLesson();await nav('plans');await click('[data-sequence=open]');await click('#sq-deck [data-deck=play]');await wait('#sq-slides[data-step="0"]');await wait('.sx-profile');assert.match(await read(),/五边形/);await shot('captured');await p.keyboard.press('PageDown');await wait('#sq-deck[open]')
  })
}
offlineSuite(flat?'sections-flat':'sections',check,{flat}).catch(e=>{console.error(e);process.exitCode=1})
