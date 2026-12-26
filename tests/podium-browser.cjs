const {offlineSuite}=require('./offline-suite.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
async function podium({p,loc,click,wait,hidden,settle,escape,shot,nav,learn,exitLesson,run,numbers}) {
  const tool=name=>click(`.pd-ink-tools:visible [data-podium=${name}]`)
  const openBoard=async root=>{await click(`${root} [data-podium=board]:visible`);await wait('.pd-ink-tools:visible')}
  const surface=()=>loc('.pd-ink-surface:visible')
  const ink=async (dy=0)=>{
    const box=await surface().boundingBox();assert.ok(box?.width>130&&box?.height>110)
    const x=box.x+box.width*.31,y=box.y+Math.min(box.height*.33,220)+dy
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+Math.min(150,box.width*.25),y+45,{steps:10});await p.mouse.up();await settle()
  }
  const pixels=async()=>surface().evaluate(c=>{
    const rgba=c.getContext('2d').getImageData(0,0,c.width,c.height).data
    let count=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i]>0)count++
    return count
  })
  const note=async (id,check=false)=>{
    await tool('save');await wait('.pd-ink-message:visible');const feedback=await loc('.pd-ink-message:visible').innerText();assert.match(feedback,/已存入/)
    await tool('pictures');await wait('.pd-album img')
    const stats=await loc('.pd-album img').evaluate(async img=>{
      await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight
      const g=c.getContext('2d');g.drawImage(img,0,0)
      const array=g.getImageData(0,0,c.width,c.height).data, colors=new Set();let marked=0
      for(let i=0;i<array.length;i+=16){
        const [r,g,b]=[array[i],array[i+1],array[i+2]]
        colors.add((r>>3)*1024+(g>>3)*32+(b>>3))
        if(Math.abs(r-223)+Math.abs(g-38)+Math.abs(b-75)<14)marked++
      }
      return {size:[c.width,c.height],colors:colors.size,marked}
    });numbers[id]=stats
    assert.ok(stats.marked>25,`笔迹缺失 ${JSON.stringify(stats)}`);assert.ok(stats.colors>35,`缺少原始教学图像 ${JSON.stringify(stats)}`)
    if(check){
      await click('.pd-album figure a');await wait('.pd-large');await escape();await hidden('.pd-large')
      const [download]=await Promise.all([p.waitForEvent('download'),click('[data-podium=album-export]')]);assert.ok(fs.readFileSync(await download.path(),'utf8').includes('image/png;base64,'))
    }
    await click('[data-podium=album-close]');await hidden('.pd-album')
  }
  const area=async (key,s,minimum=75)=>{
    await settle();const r=await loc(s).boundingBox(),v=p.viewportSize()
    const w=Math.min(r.x+r.width,v.width)-Math.max(r.x,0),h=Math.min(r.y+r.height,v.height)-Math.max(r.y,0)
    const coverage=100*w*h/v.width/v.height;numbers[key]=+coverage.toFixed(2);assert.ok(coverage>=minimum,`${key} ${coverage}`)
  }
  await run('lesson',async()=>{
    await learn('physics-31');await click('[data-preset="1"]');await click('.pd-head-actions [data-podium=overlay]');await wait('.pd-inset canvas')
    await openBoard('#lesson12');await ink();const first=await pixels();assert.ok(first>250)
    await p.keyboard.press('Control+z');await settle();assert.equal(await pixels(),0)
    await p.keyboard.press('Control+Shift+z');await settle();assert.equal(await pixels(),first)
    await tool('color');await click('[data-color="#0a64ec"]');await tool('arrow');await ink(80)
    assert.ok(await pixels()>first);await tool('erase');await ink(80);assert.ok(await pixels()<=first+12)
    await tool('clear');await settle();assert.equal(await pixels(),0);await tool('undo');await settle();assert.equal(await pixels(),first)
    await tool('laser');await ink();assert.equal(await pixels(),first);await tool('spot');await settle();assert.ok(await pixels()>first*10)
    await tool('hand');assert.equal(await surface().evaluate(c=>getComputedStyle(c).pointerEvents),'none');await shot('ink')
    await note('lesson3d',true);await tool('color');await escape();await wait('.pd-ink-tools:visible');await escape();await hidden('.pd-ink-tools')
    await escape();await hidden('.pd-inset');await escape();await wait('.l12-header');await exitLesson()
    await p.reload();await learn('physics-31',false);await click('#lesson12 [data-tab="3"]');await click('#lesson12 .l12-scroll [data-podium=pictures]');await wait('.pd-album img');await escape();await hidden('.pd-album')
  })
  await run('precision',async()=>{
    await learn('physics-86');await click('[data-phase="1"]');await click('.pd-steps [data-podium=precision]');await wait('.trial-scrub');await shot('precision')
    const clock=loc('.trial-scrub'),read=async()=>Number(await clock.getAttribute('aria-valuenow'))
    const at=await read();assert.ok(Math.abs(at-2.96/6)<.001);await clock.press('ArrowLeft');assert.ok(Math.abs(await read()-at+.01)<.001)
    await clock.press('Shift+ArrowRight');assert.ok(Math.abs(await read()-at-.09)<.001)
    await click('.l12-range-title [data-podium=precision]');await wait('.pd-steps');await click('.l12-stage-tools [data-act=flat]');await openBoard('#lesson12');await ink();await note('diagram')
  })
  await run('picturebook',async()=>{
    await learn('english-0');await openBoard('#lesson12');const box=await surface().boundingBox()
    const touch=await p.context().newCDPSession(p)
    for(let i=0;i<=12;i++)await touch.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i===12?'touchEnd':'touchMove',touchPoints:i===12?[]:[{x:box.x+box.width*.42+i*7,y:box.y+box.height*.34+i*4,id:1}]})
    await touch.detach();await settle();assert.ok(await pixels()>200);await note('reader');await tool('hand')
    await click('.l12-parts [data-value="0.5"]');await settle();assert.equal(await pixels(),0)
    await click('.l12-parts [data-value="0"]');await settle();assert.ok(await pixels()>200);await tool('dock');await shot('reader-top')
    await tool('dismiss');await click('[data-story=find]');await wait('.l12-reading');await shot('reader')
  })
  await run('classic',async()=>{
    await nav('courses');const course=JSON.parse(fs.readFileSync('dist/lessons/catalog.json','utf8')).courses[0]
    await loc('[data-o12-search]').fill(course.title);await click(`[data-study="${course.id}"]`);await wait('#heading h1');await shot('classic-prep')
    await openBoard('#app');await ink();await shot('classic-board');await note('classic');await escape();await hidden('.pd-ink-tools:visible');await wait('#heading h1')
  })
  await run('practice',async()=>{
    await learn('math-3',false);await click('#lesson12 [data-act=practice]')
    const frame=p.frameLocator('#orbit-practice iframe'),cmd=s=>frame.locator(s).first().click()
    await cmd('#focus');await frame.locator('body.focus').waitFor();await settle();await shot('practice')
    await cmd('#practice-board');await wait('.pd-ink-tools:visible');await ink();await shot('practice-board');await note('practice')
    await tool('hand');await cmd('#increase');await escape();await hidden('.pd-ink-tools:visible');await frame.locator('body.focus').waitFor();await cmd('#exit-practice');await hidden('#orbit-practice');await wait('#lesson12 .l12-live')
  })
  await run('paper',async()=>{
    await nav('books');await click('[data-op=book]');await wait('#folio[open]');await click('#folio [data-podium=screen]');await wait('.pd-teach-paper')
    await openBoard('#folio');await ink();await shot('book');await note('book');await tool('dismiss')
    await click('#folio [data-b=next]');await hidden('#folio .pd-ink-surface');await click('#folio [data-b=prev]');await wait('#folio .pd-ink-surface');await settle();assert.ok(await pixels()>50)
    await escape();await hidden('.pd-teach-paper');await loc('#bookFile').setInputFiles('docs/三角函数框题示例.pdf');await wait('#folio .pageContent canvas');await wait('#folio .fMain[aria-busy=false]')
    await click('#folio [data-podium=screen]');await openBoard('#folio');await ink();await shot('pdf');await note('pdf');await escape();await escape();await wait('#folio .fHead')
  })
  const labs=async()=>{await nav('labs');await click('[data-section="经典实验"]')}
  await run('lab',async()=>{
    await labs();await click('[data-d10-rig=bend]');await wait('#studio[open]');await shot('rig-prep');await click('#studio [data-lab=focus]');await wait('#studio.theatre');await click('[data-condition="1"]');await settle();await shot('refraction')
    assert.equal(await loc('#knob-angle').inputValue(),'41');await click('[data-condition="2"]');assert.equal(await loc('#knob-angle').inputValue(),'42');await click('#studio [data-lab=play]');await p.waitForFunction(()=>Number(document.querySelector('.labSeek').value)>=995);await shot('reflection')
    await area('labArea','#studio .rigScreen');await openBoard('#studio');await ink();await shot('ink-rig');await note('rig');await escape();await escape();await wait('#studio .rigConsole')
  })
  await run('hands',async()=>{
    await labs();await click('[data-d10-practice=dilute]');await wait('#practicum[open]');await click('[data-pr=expand]');await shot('practical');await area('handsArea','#practicum .pa-visual');await click('[data-pr=task-panel]');await wait('#practicum .pa-guide');await escape();await hidden('#practicum .pa-guide');await openBoard('#practicum');await ink();await shot('practical-board');await note('hands');await escape();await escape();await wait('#practicum .pa-top')
  })
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)offlineSuite('podium',podium).catch(e=>{console.error(e.message.slice(0,360));process.exitCode=1})
