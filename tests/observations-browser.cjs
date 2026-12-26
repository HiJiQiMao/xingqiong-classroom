const {offlineSuite}=require('./offline-suite.cjs'),assert=require('node:assert/strict')
const flat=process.argv.includes('--flat')
async function checks({p,click,wait,loc,hidden,settle,run,numbers,shot,learn,nav,escape,exitLesson}){
  const {routes}=await import('../src/library/observations.js')
  const toggle=()=>click('[data-podium=guide]'),read=()=>loc('.l12-readout').innerText(),go=i=>click(`[data-guide="${i}"]`)
  await run('routes',async()=>{
    const ids=Object.keys(routes).filter(id=>process.argv.includes('--all')||['bio-0','bio-3','bio-2','physics-31','physics-72','chem-32','geo-14'].includes(id));numbers.steps=0;numbers.skippedTags=[]
    for(const id of ids){
      await learn(id);const saved=await read();await toggle();await wait('.og-prompt')
      for(const [i,point]of routes[id].entries()){
        if(i)await go('next');await wait(`[data-guide="${i}"][aria-pressed=true]`);await hidden('.og-prompt p')
        assert.equal(await loc('.og-prompt h2').innerText(),point.ask)
        const current=await read();assert.ok(current.length>3&& !/NaN|undefined/.test(current),id+' invalid '+current)
        if(!flat&&point.tag!=null&&await loc('.l12-model canvas[data-engine]').getAttribute('data-highlight')==='-1')numbers.skippedTags.push(id+'-'+i+' '+point.tag)
        await go('why');await wait('.og-prompt p');assert.equal(await loc('.og-prompt p').innerText(),point.explain)
        if(i===2){await settle();await shot(id)}numbers.steps++
      }
      await escape();await hidden('.og-prompt p');await escape();await hidden('.og-prompt');await settle();assert.equal(await read(),saved,id+' state was not restored');await exitLesson()
    }
    assert.deepEqual(numbers.skippedTags,[])
  })
  await run('activities',async()=>{
    await learn('physics-31');await toggle();await go(2);await wait('.og-copy');await click('.pd-head-actions [data-podium=board]');await wait('.pd-ink-tools');await escape();await go(3);assert.match(await read(),/95 t/)
    await click('[data-podium=pair]');await wait('#lesson12.pd-dual');await hidden('.og-copy');await escape();await exitLesson()
    await learn('bio-0');await toggle();await go(2);await click('#sq-edge .sq-opener');await click('#sq-edge [data-sq=addStep]');await wait('.sd-notice');await exitLesson()
    await nav('plans');await click('[data-sequence=open]');await click('#sq-deck [data-deck=play]');await wait('#sq-slides');await wait('[data-guide="2"][aria-pressed=true]');await go('why');await shot('slide');await click('[data-turn=end]');await wait('#sq-deck[open]')
  })
  await run('sizes',async()=>{
    await learn('bio-0');await toggle();await go(2);await go('why');numbers.layout=[]
    for(const [width,height]of [[1920,1080],[1280,720],[1024,768],[768,1024],[390,844],[360,640],[320,568],[844,390],[667,375]]){
      await p.setViewportSize({width,height});await settle();await shot('at-'+width)
      const bad=await p.evaluate(()=>['.og-controls [data-guide=next]','.og-controls [data-guide=close]','.og-copy [data-guide=why]','.og-copy .og-prompt','.l12-playground'].filter(sel=>{
        const el=document.querySelector(sel),r=el.getBoundingClientRect();return r.height<38||r.width<38||r.left<0||r.top<0||r.bottom>innerHeight+1||r.right>innerWidth+1||!el.contains(document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5))
      }))
      if(bad.length)numbers.layout.push([width,bad])
    }
    await go('close');await exitLesson();assert.deepEqual(numbers.layout,[])
  })
}
offlineSuite(flat?'observations-flat':'observations',checks,{flat}).catch(e=>{console.error(e);process.exitCode=1})
