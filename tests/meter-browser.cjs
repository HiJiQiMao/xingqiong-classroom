const {offlineSuite}=require('./offline-suite.cjs'),assert=require('node:assert/strict')
const flat=process.argv.includes('--flat')
async function exercise({p,loc,click,wait,hidden,escape,settle,run,nav,learn,exitLesson,numbers,shot}){
 const b=k=>click(`#lesson12 [data-gauge="${k}"]:visible`),read=()=>loc('.l12-readout').innerText(),digit=k=>p.locator(`[data-digit="${k}"]`).tap()
 const put=async txt=>{for(const k of txt)await digit(k)}
 const solve=async (text,selector='.mg-answer input')=>{await put(text);assert.equal(await loc(selector).inputValue(),text);await b('check');await wait('.mg-answer input:disabled');assert.match(await loc('.mg-goal b').innerText(),/正确/)}
 await run('scales',async()=>{
   numbers.scales=[]
   for(const [n,answer]of [[1,'4.30'],[18,'15'],[83,'0.4'],[80,'12.7'],[81,'3.730'],[84,'4.5']]){
    const id='physics-'+n;await learn(id);const before=await read();await b('steps');await wait('.ms-read');await hidden('.l12-readout')
    for(let i=0;i<3;i++){await click(`[data-equation="${i}"]`);await wait(`[data-equation="${i}"][aria-expanded=true]`)}
    await wait('.l12-readout');if(n===84)await click('.ms-ranges [data-span="2.5"]')
    const equation=await loc('[data-equation="2"] strong').textContent();assert.ok(equation.includes('=')&&!/undefined|NaN/.test(equation));await shot('read-'+n)
    await b('exam');await wait('.mg-test');await wait('.ms-pad');await shot('q-'+n)
    if(n===81){await put('3.73');await b('check');await wait('.mg-answer input[aria-invalid=true]');assert.match(await loc('.mg-goal span').innerText(),/三位小数/);await digit('clear')}
    if(n===84){await put('3');await b('check');await b('hint');await digit('clear')}
    await solve(answer);await shot('answer-'+n);await b('end');await hidden('.mg-test')
    if(n===84){await b('steps');await wait('.ms-ranges [data-span="2.5"][aria-pressed=true]');await click('.ms-ranges [data-span="10"]');await escape()}
    assert.equal(await read(),before);numbers.scales.push([n,equation]);await exitLesson()
    const record=await p.evaluate(id=>JSON.parse(localStorage.getItem('orbit-v12-progress'))[id].measurement,id);assert.equal(record.total,1);assert.equal(record.first,n===81||n===84?0:1)
   }
 })
 await run('controls',async()=>{
   await learn('physics-84',false);await b('steps');await wait('#lesson12.l12-cinema.ms-breakdown');await click('.ms-ranges [data-span="50"]');await b('exam');await wait('.mg-test')
   const index=await loc('.mg-goal b').textContent();const needed=index.includes('2.5')?'1.700':'4.5';await put('3.');await digit('.');await digit('back');assert.equal(await loc('.mg-answer input').inputValue(),'3');await digit('clear');await put(needed);await p.keyboard.press('Enter');await wait('.mg-answer input:disabled');await b('check');await wait('.mg-answer input:enabled');await escape();await hidden('.mg-test')
   await b('steps');await wait('.ms-ranges [data-span="50"][aria-pressed=true]');await click('#sq-edge .sq-opener');await click('#sq-edge [data-sq=addStep]');await wait('.sd-notice');await exitLesson()
   await nav('plans');await click('[data-sequence=open]');await click('#sq-deck [data-deck=play]');await wait('#sq-slides');await wait('.ms-ranges [data-span="50"][aria-pressed=true]');await click('[data-turn=end]');await wait('#sq-deck[open]')
 })
 await run('layout',async()=>{
   await learn('physics-84');await b('steps');await click('[data-equation="2"]');numbers.issues=[]
   const widths=[[1920,1080],[1280,720],[960,640],[768,1024],[390,844],[360,640],[320,568],[844,390],[667,375]]
   for(const step of ['steps','exam']){
    if(step==='exam'){await p.setViewportSize({width:1280,height:720});await b('practice');await wait('.ms-pad')}
    for(const [width,height]of widths){
      await p.setViewportSize({width,height});await settle();await shot(step+'-'+width)
      const bad=await p.evaluate(k=>{
       const target=k==='steps'?'.ms-read':'.mg-test',box=document.querySelector(target),answers=[]
       if(box.scrollWidth>box.clientWidth+1)answers.push('horizontal '+(box.scrollWidth-box.clientWidth))
       for(const el of box.querySelectorAll('button,input')){
        const r=el.getBoundingClientRect();if(!r.width||!r.height)continue
        if(r.width<31||r.left< -1||r.right>innerWidth+1||r.top< -1||r.bottom>innerHeight+1)answers.push([el.getAttribute('aria-label')||el.textContent.trim(),[r.x,r.y,r.width,r.height].map(Math.round)])
       }
       const h=document.querySelector('.l12-playground').getBoundingClientRect().height
       if(h<100)answers.push('stage '+h)
       return answers
      },step)
      if(bad.length)numbers.issues.push([width,step,bad])
    }
   }
   await b('end');await exitLesson();assert.deepEqual(numbers.issues,[])
 })
}
offlineSuite(flat?'scales-flat':'scales',exercise,{flat}).catch(e=>{console.error(e);process.exitCode=1})
