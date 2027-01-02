// Visual and interaction checks against the deliverable. The WebGL checks
// read rendered pixels, not the existence of a canvas or an internal flag.
const {offlineSuite}=require('./offline-suite.cjs')
const assert=require('node:assert/strict')
const flat=process.argv.includes('--flat')
const skies=['earth','dna','planets','molecules','waves']
const frameSizes=[[1920,1080],[1440,900],[1280,720],[1024,768],[851,639],[768,1024],[681,390],[844,390],[640,360],[568,320],[430,932],[390,844],[360,800],[320,568]]
async function inspect({p,ctx,run,loc,click,wait,hidden,escape,settle,shot,numbers,exitLesson}){
  p.setDefaultTimeout(16500)
  if(!flat)await ctx.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,options){
      if(type==='webgl2')return get.call(this,type,{...options,preserveDrawingBuffer:true})
      return get.apply(this,arguments)
    }
  })
  const view=()=>loc('.v11-view')
  const op=id=>click(`[data-op="${id}"]`)
  const ready=async()=>{
    await wait(flat?'.v11-view.gl-unavailable':'.v11-view canvas')
    await hidden('.sq-standby')
    await settle()
  }
  const pixels=async()=>{
    await settle()
    return view().evaluate(async el=>{
      const snap=document.createElement('canvas'),g=snap.getContext('2d')
      snap.width=260;snap.height=175
      let source=el.querySelector('canvas')
      if(!source){
        source=new Image()
        source.src=el.style.backgroundImage.slice(5,-2)
        await source.decode()
        if(!source.currentSrc.startsWith('data:image/'))throw Error('非本地图片')
      }
      g.drawImage(source,0,0,snap.width,snap.height)
      const data=g.getImageData(0,0,snap.width,snap.height).data
      let area=0,fingerprint=5381
      for(let i=3;i<data.length;i+=4)if(data[i]>50){
        area++;fingerprint=(Math.imul(fingerprint,33)^data[i-1]^i)>>>0
      }
      return {area,fingerprint}
    })
  }
  async function choose(i){
    await click(`[data-slide="${i}"]`)
    await settle()
    assert.equal(await loc('.v11-hero').getAttribute('data-sky'),skies[i])
    assert.equal(await loc('.v11-copy .v11-start').getAttribute('data-d10-course'),skies[i])
    assert.equal(await p.locator('.v11-slider [aria-pressed=true]').count(),1)
    assert.equal(await loc(`[data-slide="${i}"]`).getAttribute('aria-pressed'),'true')
  }
  await run('models',async()=>{
    await ready()
    assert.equal(await p.title(),'星穹课堂 3.0')
    const samples=[]
    for(let i=0;i<skies.length;i++){
      await choose(i)
      const model=await pixels();samples.push(model)
      assert.ok(model.area>950,`${skies[i]} only ${model.area} pixels`)
      await shot(skies[i])
      if(flat){
        assert.ok(!await loc('.v11-pad').isVisible());continue
      }
      await op('inspect');assert.equal(await loc('.sky-inspect').getAttribute('aria-pressed'),'true')
      const guides=await pixels();assert.notEqual(guides.fingerprint,model.fingerprint)
      await op('expand');await wait('.v11-hero.expanded');await settle()
      assert.ok((await pixels()).area>950)
      const r=await view().boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2
      await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+69,y-22,{steps:5});await p.mouse.up()
      const moved=await pixels()
      assert.ok(moved.area>500)
      await view().press('ArrowRight');assert.notEqual((await pixels()).fingerprint,moved.fingerprint)
      await op('plus');const bigger=await pixels();await op('minus');assert.ok((await pixels()).area<bigger.area)
      await op('reset');await escape();await hidden('.v11-hero.expanded')
      assert.ok(await loc('[data-op=expand]').evaluate(b=>document.activeElement===b))
      assert.ok(!await loc('.v11-feed').evaluate(el=>el.inert))
    }
    numbers.modelPixels=samples.map(s=>s.area)
    assert.equal(new Set(samples.map(s=>s.fingerprint)).size,5)
    await op('next');assert.equal(await loc('.v11-hero').getAttribute('data-sky'),'earth')
    if(!flat){
      await op('pause');assert.equal(await loc('[data-op=pause]').getAttribute('aria-label'),'暂停旋转')
      const first=await pixels();await settle();assert.notEqual(first.fingerprint,(await pixels()).fingerprint)
      await op('pause');assert.equal(await loc('[data-op=pause]').getAttribute('aria-label'),'播放旋转')
      const last=await pixels();await settle();assert.equal(last.fingerprint,(await pixels()).fingerprint)
    }
    await op('prev');assert.equal(await loc('.v11-hero').getAttribute('data-sky'),'waves')
  })
  await run('subjects',async()=>{
    await ready()
    const tabs=await p.locator('.o12-paths [data-browse]').evaluateAll(els=>els.map(el=>[el.dataset.browse,parseInt(el.querySelector('small').textContent),el.querySelector('img').naturalWidth]))
    assert.equal(tabs.length,6);assert.equal(tabs.reduce((sum,[,n])=>sum+n,0),325);assert.ok(tabs.every(([,n,w])=>n>0&&w>15))
    for(const [subject] of tabs){
      await click(`[data-browse="${subject}"]`);await wait('.o12-hub')
      assert.equal(await loc(`[data-o12-subject="${subject}"]`).getAttribute('aria-pressed'),'true')
      await click('.v11-brand');await ready()
    }
    await click('.v11-save-full');assert.equal(await loc('.v11-save-full').getAttribute('aria-pressed'),'true')
    await op('saved');await wait('.o12-hub [data-study=earth]');await click('.v11-brand')
    await click('.v11-save-full');assert.equal(await loc('.v11-save-full').getAttribute('aria-pressed'),'false')
    await op('search');await wait('#sq-assistant[open] input[type=search]');await escape();await hidden('#sq-assistant')
  })
  await run('shelf',async()=>{
    for(const [group,count] of [['.sq-launches',3],['.v11-chapters',5]]){
      const art=p.locator(group+' img')
      assert.equal(await art.count(),count)
      for(const item of await art.all()){
        await item.scrollIntoViewIfNeeded()
        await p.waitForFunction(el=>el.naturalWidth>100,await item.elementHandle())
        assert.ok(await item.evaluate(el=>el.currentSrc.startsWith('data:image/webp')))
      }
    }
    const shelf=loc('.v11-feed .lab11-grid')
    const ids=await shelf.locator('.lab11-card').count();assert.equal(ids,9)
    const visible=async()=>shelf.evaluate(row=>{
      const b=row.getBoundingClientRect()
      return [...row.children].map((el,i)=>{const r=el.getBoundingClientRect();return r.left>=b.left-1&&r.right<=b.right+1?i:null}).filter(i=>i!=null)
    })
    const seen=new Set()
    for(let page=0;page<3;page++){
      await shelf.scrollIntoViewIfNeeded();await settle()
      for(const i of await visible()){
        await p.waitForFunction(i=>document.querySelectorAll('.v11-feed .lab11-sketch')[i].naturalWidth>0,i)
        seen.add(i)
      }
      await click('.v11-feed [data-shelf=forward]');await settle()
    }
    assert.equal(seen.size,9);assert.deepEqual(await visible(),[0,1,2])
    await click('.v11-feed [data-shelf=back]');await settle();assert.deepEqual(await visible(),[6,7,8])
    const cards=async()=>p.locator('.v11-picks .v11-card-launch').evaluateAll(els=>els.map(el=>el.dataset.d10Course))
    const start=await cards();await op('later');assert.equal(new Set([...start,...await cards()]).size,8)
    await op('earlier');assert.deepEqual(await cards(),start)
    await op('top');await p.waitForFunction(()=>document.querySelector('.d10-main').scrollTop===0)
    assert.ok(await loc('.v11-start').evaluate(el=>el===document.activeElement))
  })
  await run('features',async()=>{
    for(const [mode,selector] of [['compare','.pd-comparison'],['predict','#sq-assistant[open] [data-poe=start]'],['read','.r12-points']]){
      const b=loc(`[data-quick=${mode}]`)
      await b.evaluate(el=>el.scrollIntoView({block:'center'}));await settle()
      const before=await b.boundingBox()
      await b.click();await wait(selector);await settle()
      if(mode==='compare'){await click('[data-podium=unpair]');await hidden('.pd-comparison')}
      if(mode==='predict'){await escape();await hidden('#sq-assistant')}
      await exitLesson();await settle();await wait('.sq-continue');const after=await b.boundingBox()
      assert.ok(Math.abs(after.y-before.y)<3,mode+' button shifted '+(after.y-before.y))
      assert.ok(await b.evaluate(el=>el===document.activeElement))
    }
    await p.reload();await ready()
    assert.match(await loc('.sq-continue h2').textContent(),/花粉快递/)
    await click('.sq-continue');await wait('.r12-points');await exitLesson()
  })
  if(!flat)await run('context-loss',async()=>{
    await ready();await choose(1);await op('expand');await settle()
    await loc('.v11-view canvas').evaluate(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    await wait('.v11-view.gl-unavailable');await hidden('.v11-hero.expanded');await hidden('.v11-pad')
    assert.ok((await pixels()).area>950)
    await choose(4);assert.ok((await pixels()).area>950)
    await click('.v11-brand');await ready()
  })
  await run('sizes',async()=>{
    await ready()
    const failures=[]
    const check=async(width,height,state)=>{
      await settle()
      const issues=await p.evaluate(()=>{
        const main=document.querySelector('.d10-main'),problems=[]
        if(main.scrollWidth>main.clientWidth+1)problems.push('page overflow')
        const expanded=document.querySelector('.v11-hero.expanded')
        const scope=expanded||document.querySelector('#desktop10')
        if(!expanded){
          const heading=scope.querySelector('.v11-copy h1').getBoundingClientRect()
          const view=scope.querySelector('.v11-view').getBoundingClientRect()
          const cta=scope.querySelector('.v11-actions').getBoundingClientRect()
          const slider=scope.querySelector('.v11-slider').getBoundingClientRect()
          if(heading.y<view.bottom&&heading.right>view.left+view.width*.1)problems.push('heading over model')
          if(cta.bottom>slider.y+1)problems.push('actions over pagination')
        }
        for(const node of scope.querySelectorAll('.v11-bar button,.v11-hero button,.v11-copy h1,.v11-copy p,.o12-paths button,.v11-slider button,.v11-pad button,.v11-actions button')){
          const box=node.getBoundingClientRect(),name=node.getAttribute('aria-label')||node.innerText.slice(0,16)
          if(!box.width||!box.height)continue
          if(box.x<-1||box.right>innerWidth+1||box.y<-1||node.scrollWidth>node.clientWidth+2)problems.push(name+' outside bounds')
          if(!node.matches('button'))continue
          if(box.height<43||box.width<43)problems.push(name+' small target')
          if(box.bottom>innerHeight&&!expanded)continue
          const top=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)
          if(!node.contains(top))problems.push(name+' hidden by '+(top?.className?.baseVal||top?.className))
        }
        return [...new Set(problems)]
      })
      if(issues.length)failures.push({width,height,state,issues})
    }
    for(const [width,height] of frameSizes){
      await p.setViewportSize({width,height});await p.evaluate(()=>document.querySelector('.d10-main').scrollTop=0)
      await check(width,height,'home');await shot(`home-${width}-${height}`)
      if(width<=850){await op('menu');await wait('.v11-tabs.open');await escape();await hidden('.v11-tabs.open')}
      if(!flat){
        await op('expand');await check(width,height,'expanded');await escape();await hidden('.v11-hero.expanded')
        await p.evaluate(()=>document.querySelector('.d10-main').scrollTop=0)
      }
    }
    numbers.viewports=frameSizes.length;numbers.sizeFailures=failures
    assert.deepEqual(failures,[])
  })
}
offlineSuite(flat?'home-flat':'home',inspect,{flat}).catch(e=>{console.error(e);process.exitCode=1})
