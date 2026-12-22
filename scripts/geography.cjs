// Use the same public readings as a learner, including compare, recall and playback.
const { chromium }=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const dir=path.resolve(process.env.CHECKS||'test-results/geography'),url=pathToFileURL(path.resolve(process.env.SITE_TEST||'dist','index.html')).href
const width=+(process.env.WIDTH||1440),height=+(process.env.HEIGHT||900),report={width,height,checks:[],errors:[],warnings:[]}
const plans=[
 ['geo-8',[[0,'2.00 m/s'],[2/3,'4.00 m/s'],[1,'8.00 m/s']],'4.00 m/s',true],
 ['geo-10',[[0,'0%'],[.35,'35%'],[1,'100%']],'35%',true],
 ['geo-22',[[0,'24.0 ℃'],[.4,'12.0 ℃'],[.8,'0.0 ℃'],[1,'−6.0 ℃']],'12.0 ℃',false],
 ['geo-25',[[.09,'蒸发'],[.306,'水汽输送'],[.51,'降水'],[.708,'陆面汇流'],[.906,'入海']],'水汽输送',false],
 ['geoPlus-0',[[0,'出沙 15'],[.5,'河床平衡'],[1,'出沙 85']],'进出相等',true],
 ['geoPlus-13',[[0,'下渗 80 份'],[.64,'下渗 35 份'],[1,'下渗 10 份']],'65%',true]
]
fs.mkdirSync(dir,{recursive:true});(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 let active='launch'
 try{
  const p=await b.newPage({viewport:{width,height},hasTouch:width<960,reducedMotion:'reduce'});p.setDefaultTimeout(6800)
  p.on('pageerror',e=>report.errors.push([active,e.message]));p.on('console',m=>{if(['warning','error'].includes(m.type()))report.warnings.push([active,m.text().slice(0,270)])})
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push([active,'network',r.url()])})
  const d=p.locator('#lesson12'),click=k=>d.locator(k.startsWith('[')?k:`[data-act="${k}"]`).first().click()
  const range=d.locator('input[type=range]').first(),value=async()=>+(await range.inputValue())/1000
  const change=t=>range.evaluate((el,t)=>{el.value=String(t*1000);el.dispatchEvent(new Event('input',{bubbles:true}))},t)
  const read=()=>d.locator('.l12-readout').textContent()
  async function check(expected){const text=await read();assert.ok(text.includes(expected),`${text} / ${expected}`);report.checks.push([active,text])}
  const capture=async key=>{await p.waitForTimeout(145);await p.screenshot({path:path.join(dir,`${active}-${key}-${width}.jpg`),quality:94})}
  async function run(fixed){
   const start=await value();await click('play');await p.waitForTimeout(455);await click('play');const end=await value()
   assert.equal(Math.abs(end-start)<.0001,fixed,`播放前后 ${start}, ${end}`);report.checks.push([active,'播放',start,end])
  }
  for(const [id,list,flat,fixed] of plans){
   active=id;await p.goto(url+'#study/'+id);await p.reload();await d.locator('.l12-model canvas').first().waitFor()
   await capture('start')
   const dots=d.locator('.w12-steps [data-stop]');assert.ok(await dots.count()>=3)
   const layout=await dots.evaluateAll(els=>els.map(e=>e.getBoundingClientRect()).filter(r=>r.width&&(r.x< -2||r.right>innerWidth+2||r.y< -2||r.bottom>innerHeight+2)).length)
   assert.equal(layout,0,'按钮超出可视范围')
   for(const [t,expect] of list){await change(t);await check(expect)}
   const [middle,result]=list[1]
   await change(middle);await click('record');await click('compare');await change(1);await check(list.at(-1)[1]);await capture('compare')
   assert.ok((await d.locator('.l12-before figcaption').innerText()).includes(result),'定格读数不同')
   await click('compare');await click('[data-recall="0"]');await check(result);await run(fixed)
   await change(middle);await click('flat');await check(flat);await run(fixed);await change(middle);await click('space');await check(result)
   if(id==='geo-25'){
    await change(.996);await click('play');await p.waitForFunction(()=>document.querySelector('#lesson12 [data-act=play]').getAttribute('aria-pressed')!=='true');assert.equal(await value(),1);await check('入海')
    await click('play');await p.waitForTimeout(190);await click('play');assert.ok(await value()<.1);await check('蒸发')
   }
   if(id==='geo-22'||id==='geo-8'){
    const chart=d.locator('[data-chart]');if(await chart.isVisible()){
     await chart.press('Home');await check(list[0][1]);await chart.press('End');await check(list.at(-1)[1])
    }
   }
   await click('close');console.log(id,report.checks.length)
  }
 }catch(e){report.errors.push([active,e.stack.slice(0,560)])}finally{
  await b.close();fs.writeFileSync(path.join(dir,`geography-${width}.json`),JSON.stringify(report,null,2));console.log(width,report.checks.length,report.errors,report.warnings);if(report.errors.length||report.warnings.length)process.exitCode=1
 }
})().catch(e=>{console.error(e);process.exitCode=1})
