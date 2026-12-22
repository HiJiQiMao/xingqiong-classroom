const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const flat=!!process.env.NO_GL,single=!!process.env.SINGLE
const site=path.resolve(process.env.SITE_TEST||'dist'),dir=path.resolve(process.env.CHECKS||'test-results/measurements'),home=pathToFileURL(path.join(site,single?'星穹课堂 1.0.html':'index.html')).href
const width=+(process.env.WIDTH||1440),height=+(process.env.HEIGHT||900),report={flat,single,errors:[],practice:0,scales:0,ranges:0}
fs.mkdirSync(dir,{recursive:true});(async()=>{
 const {scaleReading}=await import('../src/library/rigs/scales.js')
 const b=await chromium.launch({channel:'chrome',args:[flat?'--disable-webgl':'--enable-unsafe-swiftshader']});let active
 try{
 const p=await b.newPage({viewport:{width,height},offline:true,isMobile:width<=650,hasTouch:width<=900,reducedMotion:'reduce'});p.setDefaultTimeout(9600)
 p.on('pageerror',e=>report.errors.push(e.message));const d=p.locator('#lesson12'),click=selector=>d.locator(selector).first().click(),shot=async key=>{await p.waitForTimeout(140);await p.screenshot({path:path.join(dir,`meter-${active}-${key}-${width}.jpg`),quality:94})}
 const reading=()=>d.locator('.l12-readout').textContent(),slider=()=>d.locator('input[type=range]'),adjust=t=>slider().evaluate((el,v)=>{el.value=v*1000;el.dispatchEvent(new Event('input',{bubbles:true}))},t)
 const inspect=async key=>{const issues=await d.evaluate(el=>[...el.querySelectorAll('button,.mg-test,.mg-answer,.mg-range,.l12-stage-tools,.w12-meter,.l12-control,.l12-summary,.l12-header')].filter(x=>x.clientWidth&&(x.scrollWidth>x.clientWidth+3||x.getBoundingClientRect().x< -2||x.getBoundingClientRect().right>innerWidth+2)).map(x=>(x.className||x.innerText).slice(0,45)));if(issues.length)report.errors.push([active,key,issues])}
 for(const [idx,n,first,second]of [[1,600,'4.30','2.80'],[83,120,'0.4','0.6'],[18,30,'15','26'],[80,9,'12.7','12.2'],[81,49,'3.730','3.910'],[84,100,'4.5','1.7']]){
  active=idx;await p.goto(home+'#study/physics-'+idx);await p.reload();await d.locator('.mg-tools').waitFor();await shot('main');await inspect('main')
  for(let j=0;j<=n;j++){
   await adjust(j/n);assert.equal(await reading(),scaleReading(idx,j/n).caption,`${idx} 第 ${j} 格`);report.scales++
  }
  await adjust(.6);if(!flat){await click('[data-gauge=lens]');await shot('lens');await inspect('lens');await click('[data-gauge=lens]')}
  if(idx===84){
   for(const v of [2.5,50,10]){await click(`[data-span="${v}"]`);assert.equal(await reading(),scaleReading(idx,.6,v).caption);await click('[data-act=record]');report.ranges++}
   await click('[data-act=compare]');await click('[data-span="50"]');await shot('paired');await inspect('paired');assert.match(await d.locator('.l12-before figcaption').textContent(),/10 V/);assert.match(await reading(),/50 V/);await click('[data-act=compare]')
   await click('[data-recall="0"]');assert.match(await reading(),/2.5 V/);await click('[data-act=flat]');assert.match(await reading(),/1.500 V/);if(!flat)await click('[data-act=space]')
  }
  const prior=await reading();await click('[data-gauge=practice]');await shot('test');await inspect('test');
  const canvas=d.locator(flat?'.l12-canvas':'.l12-model canvas').first(),bounds=await canvas.boundingBox();assert(bounds&&bounds.width>160&&bounds.height>110,'练习画面尺寸异常')
  const crops=d.locator('.mg-crop')
  if(width===390&&height===844){
   const expected=flat?(idx===84?1:2):[1,83].includes(idx)?2:0
   assert.equal(await crops.count(),expected,`刻度特写数量 ${idx}`)
   for(const crop of await crops.all()){
    const r=await crop.boundingBox(),edge=bounds.y+bounds.height/2
    assert(r.width>100&&r.height>78&&(r.y+r.height<edge-bounds.width*.21||r.y>edge+bounds.width*.21),'特写应留在仪器外侧')
    const pixels=await require('sharp')(await crop.locator('canvas').screenshot()).stats();assert(pixels.channels[0].stdev>11,'特写画布为空')
   }
  }else if(width>=950)assert.equal(await crops.count(),0)
  const portrait=width===390&&height===844
  if(portrait&&idx===1){
   await p.setViewportSize({width:height,height:width});await crops.first().waitFor({state:'detached'});await inspect('landscape')
   await p.setViewportSize({width,height});await crops.nth(1).waitFor();await inspect('portrait')
  }
  // The reference cylinder stays at 40 mL. Only the second crop should move.
  const snapshot=()=>crops.locator('canvas').evaluateAll(list=>list.map(c=>c.toDataURL()))
  const baseline=flat&&portrait&&idx===18?await snapshot():null
  const img=await canvas.screenshot(),stats=await require('sharp')(img).stats();assert(stats.channels[0].stdev>12,'练习仪器为空');assert(!await d.locator('.l12-readout').isVisible());assert(!await slider().isVisible())
  const field=d.locator('.mg-test input');await field.fill(idx===81?'3.230':'99');await click('[data-gauge=check]');assert.equal(await field.getAttribute('aria-invalid'),'true');await click('[data-gauge=hint]');await inspect('hint')
  if(idx===1){await field.fill('4.3');await field.press('Enter');assert((await d.locator('.mg-goal').textContent()).includes('两位小数'))}
  if(idx===81){await field.fill('3.73');await field.press('Enter');assert((await d.locator('.mg-goal').textContent()).includes('三位小数'))}
  await field.fill(first);await click('[data-gauge=check]');assert(await field.isDisabled());report.practice++;await shot('correct');await click('[data-gauge=check]')
  if(baseline){
   await shot('next');const next=await snapshot()
   assert.ok(next[0]===baseline[0],'原水面位置不应随试题改变');assert.ok(next[1]!==baseline[1],'浸没后特写应同步换题')
  }
  await field.fill(second);await field.press('Enter');assert(await field.isDisabled());report.practice++
  await click('[data-gauge=end]');assert.equal(await crops.count(),0);assert.equal(await reading(),prior);await click('[data-gauge=practice]');await p.keyboard.press('Escape');assert.equal(await reading(),prior);assert.equal(await d.locator('.mg-test').count(),0);await click('[data-tab="3"]');assert((await d.locator('.mg-log').innerText()).includes('独立一次答对 1 题'));await click('[data-act=close]')
  const state=await p.evaluate(i=>JSON.parse(localStorage.getItem('orbit-v12-progress'))['physics-'+i],idx);assert.equal(state.measurement.total,2);if(idx===84){assert.equal(state.range,2.5);assert.deepEqual(state.samples.map(s=>s.span),[2.5,50,10])}
  console.log('pass',idx,width,report.scales,report.practice)
 }
 }catch(e){report.errors.push([active,e.message]);const p=b.contexts()[0]?.pages()[0];if(p)await p.screenshot({path:path.join(dir,`failure-${active}-${width}.jpg`)})}
 finally{fs.writeFileSync(path.join(dir,'meter-'+width+'.json'),JSON.stringify(report,null,2));console.log(report);await b.close();if(report.errors.length)process.exitCode=1}
})().then(()=>process.exit(process.exitCode||0)).catch(e=>{console.error(e);process.exit(1)})
