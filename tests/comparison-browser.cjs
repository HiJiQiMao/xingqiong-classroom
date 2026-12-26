const {offlineSuite}=require('./offline-suite.cjs')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const flat=process.argv.includes('--flat')
async function check({ctx,p,loc,click,wait,hidden,settle,escape,shot,learn,exitLesson,run,numbers,out,catalog}){
  // Count the physical contexts allocated and retired, without depending on
  // internal Three object names or retaining canvases after they're detached.
  await ctx.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext,observed=new WeakSet()
    window.sceneLog={created:0,destroyed:0,peak:0,lost:0}
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      const gl=get.call(this,type,...args)
      if(gl&&type==='webgl2'&&!observed.has(gl)){
        observed.add(gl)
        const info=window.sceneLog;info.created++;info.peak=Math.max(info.peak,info.created-info.destroyed)
        this.addEventListener('webglcontextlost',()=>{info.destroyed++;if(this.isConnected)info.lost++})
      }
      return gl
    }
  })
  const input=async (sel,v)=>{await loc(sel).evaluate((b,n)=>{b.value=String(n);b.dispatchEvent(new Event('input',{bubbles:true}))},v);await settle()}
  const action=act=>click(`#lesson12 [data-podium=${act}]:visible`)
  const playhead=v=>input('[data-pair-clock]',v),side=(i,v)=>input(`[data-pair-input="${i}"]`,v)
  const read=()=>p.locator('.pd-comparison output').allTextContents()
  const canvas='.l12-model canvas[data-views]'
  const expectPair=async()=>{await wait('.pd-comparison');await wait(flat?'.pd-dual-surface':canvas+'[data-views="2"]');await settle()}
  const pairs=async id=>{await learn(id);await action('pair');await expectPair()}
  await run('two',async()=>{
    await pairs('physics-72');await side(0,0);await side(1,1);await playhead(.5)
    numbers.mass=await read();assert.match(numbers.mass[0],/6 m\/s/);assert.match(numbers.mass[1],/1.5 m\/s/)
    await shot('mass');await action('curve');await wait('.pd-curve');await shot('mass-graph');await escape();await hidden('.pd-curve')
    await action('swap');await playhead(.5);assert.deepEqual(await read(),numbers.mass.slice().reverse())
    await action('rewind');await action('parallel');await p.waitForFunction(()=>Number(document.querySelector('[data-pair-clock]').value)>0)
    if(await loc('[data-podium=parallel]').getAttribute('aria-pressed')==='true')await action('parallel')
    await playhead(0);await loc('[data-pair-clock]').focus();await p.keyboard.press('ArrowRight');assert.equal(await loc('.pd-shared-clock output').innerText(),'0.01 s')
    await p.keyboard.press('Shift+ArrowRight');assert.equal(await loc('.pd-shared-clock output').innerText(),'0.11 s')
    if(!flat){await click('.l12-kind [data-act=flat]');await wait('.pd-dual-surface');await shot('flat');await click('.l12-kind [data-act=space]');await expectPair()}
    await escape();await hidden('.pd-comparison');await wait('#lesson12.l12-cinema');await exitLesson()
  })
  await run('sizes',async()=>{
    await pairs('physics-31')
    for(const [width,height] of [[1920,1080],[1280,720],[1024,768],[844,390],[390,844],[360,740]]){
      await p.setViewportSize({width,height});await settle();await shot('board-'+width)
      const bad=await loc('#lesson12').evaluate(d=>Array.from(d.querySelectorAll('.pd-compare-head button,.l12-kind button,.pd-head-actions button,.pd-comparison input,.pd-select,.pd-comparison output')).filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))}).map(b=>b.dataset.podium||b.className||b.innerText))
      numbers[width]=bad
    }
    await action('unpair');await exitLesson();await p.setViewportSize({width:1280,height:720})
    for(const key of [1920,1280,1024,844,390,360])assert.deepEqual(numbers[key],[],String(key))
  })
  if(flat)return
  await run('detail',async()=>{
    await learn('physics-31',false);await shot('before');await action('reveal');await settle();await shot('inside')
    await action('locate');await settle();assert.notEqual(await loc(canvas).getAttribute('data-highlight'),'-1')
    await escape();assert.equal(await loc(canvas).getAttribute('data-highlight'),'-1');await escape()
    assert.equal(await loc('[data-podium=reveal]').getAttribute('aria-pressed'),'false')
    await action('pair');await expectPair();await side(0,.5);await side(1,1)
    const a=await read();assert.match(a[0],/悬浮/);assert.match(a[1],/120 t/)
    await playhead(.2);await shot('split')
    await action('board');await wait('.pd-ink-tools');await click('.pd-ink-tools [data-podium=save]');await wait('.pd-ink-message:visible')
    assert.match(await loc('.pd-ink-message:visible').innerText(),/已存入/)
    await escape();await hidden('.pd-ink-tools');await wait('.pd-comparison')
    await escape();await hidden('.pd-comparison');await hidden('#lesson12.l12-cinema');await wait(canvas+'[data-views="1"]');await exitLesson()
  })
  await run('loss',async()=>{
    await pairs('math-1');await loc(canvas).evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());await wait('.pd-dual-surface');await wait('.l12-canvas')
    await side(0,.5);await side(1,1);assert.ok((await read()).every(t=>t.length>1));await shot('fallback')
    await action('unpair');await exitLesson();await learn('bio-0');await wait(canvas);await exitLesson()
  })
  await run('touch',async()=>{
    await learn('math-1');await click('[data-preset="0"]');const rect=await loc(canvas).boundingBox(), x=rect.x+.5*rect.width,y=rect.y+.5*rect.height
    const dev=await ctx.newCDPSession(p),t=(type,coords)=>dev.send('Input.dispatchTouchEvent',{type,touchPoints:coords.map(([x,y],id)=>({id:id+1,x,y,radiusX:4,radiusY:4,force:.8}))})
    await t('touchStart',[[x-72,y]]);await t('touchStart',[[x-72,y],[x+72,y]]);await t('touchMove',[[x-100,y],[x+100,y]])
    await t('touchEnd',[[x-100,y]]);await t('touchMove',[[x-100,y-90]]);await t('touchEnd',[]);await settle();await shot('pinch')
    assert.equal(+await loc('.l12-axis input').inputValue(),0);await exitLesson()
  })
  await run('soak',async()=>{
    const {models}=await import('../src/library/models.js')
    const list=process.argv.includes('--all')?Object.keys(models):['physics-0','physics-31','physics-57','physics-72','physics-88','physics-84','physics-101','chem-4','chem-32','geo-1','geoPlus-0','bio-1','bio-3','math-1','math-5','math-9','math-10']
    const log=[]
    for(const id of list){
      try{
        await pairs(id);await playhead(.47)
        const text=await read();assert.ok(text.length===2&&text.every(t=>t&&!/NaN|undefined|Infinity/.test(t)),`${id} ${text}`)
        const metrics=await loc(canvas).evaluate(c=>({views:c.dataset.views,alive:!c.getContext('webgl2').isContextLost(),w:c.width,h:c.height,count:document.querySelectorAll('#lesson12 canvas[data-views]').length}))
        assert.equal(metrics.count,1);assert.equal(metrics.views,'2');assert.ok(metrics.alive&&metrics.w>100&&metrics.h>80)
        await action('unpair');await wait(canvas+'[data-views="1"]');await exitLesson();log.push({id,text,metrics})
      }catch(e){throw Error(id+' '+e.message)}
      finally{fs.writeFileSync(path.join(out,'pairs.json'),JSON.stringify(log,null,2))}
    }
    await p.waitForTimeout(2100);numbers.models=log.length;numbers.contexts=await p.evaluate(()=>window.sceneLog)
    assert.equal(numbers.contexts.lost,0);assert.ok(numbers.contexts.created-numbers.contexts.destroyed<=1);assert.ok(numbers.contexts.peak<6)
  })
}
offlineSuite(flat?'pairs-flat':'pairs',check,{flat}).catch(e=>{console.error(e);process.exitCode=1})
