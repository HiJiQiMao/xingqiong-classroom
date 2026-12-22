// Exercise the distributed application through its public controls, without connecting to a student profile.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const site=path.resolve(process.env.SITE_TEST||'dist'),folder=path.resolve(process.env.CHECKS||'test-results/journey')
const index=JSON.parse(fs.readFileSync(path.join(process.env.CATALOG_SOURCE||site,'runtime/catalog.json'),'utf8'))
const W=+(process.env.WIDTH||1366),H=+(process.env.HEIGHT||768),n=+(process.env.SAMPLES||5),suffix=`${W}x${H}`
const cases=process.argv.slice(2).length?index.filter(i=>process.argv.slice(2).includes(i.group)||process.argv.slice(2).includes(i.id)):index
if(!cases.length)throw Error('没有匹配课题，请检查测试参数')
fs.mkdirSync(folder,{recursive:true});const base=pathToFileURL(path.join(site,'index.html')).href
const results={width:W,height:H,cases:[],errors:[],warnings:[],started:new Date().toISOString()},checkpoint=()=>fs.writeFileSync(path.join(folder,`journey-${suffix}.json`),JSON.stringify(results,null,2))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader',...(process.env.NO_GL?['--disable-webgl']:[])]})
 let activeId='start'
 try{
  const p=await browser.newPage({viewport:{width:W,height:H},hasTouch:W<900,deviceScaleFactor:1,reducedMotion:'reduce'});p.setDefaultTimeout(3500)
  p.on('pageerror',e=>results.errors.push([activeId,'uncaught',e.stack.slice(0,400)]))
  p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')results.warnings.push([activeId,m.text().slice(0,240)])})
  p.on('request',r=>{if(/^https?:/.test(r.url())||(process.env.SINGLE_FILE&&r.url().startsWith('file:')&&r.url().split('#')[0]!==base))results.errors.push([activeId,'network',r.url().slice(0,120)])})
  await p.goto(base);await p.waitForSelector('.o12-showcase');await p.evaluate(()=>document.querySelector('[data-d10-page="courses"]').click())
  const d=p.locator('#lesson12'),click=async s=>d.locator(s).first().click(),range=async v=>d.evaluate((el,v)=>{const s=el.querySelector('input[type="range"]');if(s){s.value=Math.round(1000*v);s.dispatchEvent(new Event('input',{bubbles:true}))}else{const buttons=el.querySelectorAll('.l12-parts button');buttons[Math.round((buttons.length-1)*v)].click()}},v)
  const read=()=>d.locator('.l12-readout').textContent()
  async function validate(label){
   const faults=await d.evaluate(el=>{
    const bad=[];const isVisible=x=>x.offsetWidth&&x.offsetHeight,rect=x=>x.getBoundingClientRect()
    for(const x of el.querySelectorAll('button,h1,h2,.l12-control,.l12-header,.l12-content,.l12-left,.l12-view,.l12-playground,.l12-voice,.l12-scroll,.l12-aside,.l12-summary,output,.l12-stage-tools,.l12-options,.l12-range-title,.l12-footer,.l12-parts,.l12-model-tools')){
     if(!isVisible(x))continue
     const tag=(x.className||x.dataset.act||x.dataset.tab||x.innerText||x.tagName).toString().slice(0,36)
     if(x.scrollWidth>x.clientWidth+3&&x.tagName!=='H1')bad.push(tag+' 横向溢出 '+(x.scrollWidth-x.clientWidth))
     if(rect(x).x< -4||rect(x).right>innerWidth+4)bad.push(tag+' 超出窗口')
     if(x.tagName==='BUTTON'&&x.scrollHeight>x.clientHeight+4)bad.push(tag+' 高度不足')
    }
    for(const g of el.querySelectorAll('.l12-parts,.l12-tabs,.l12-axis>div,.l12-footer,.l12-actions,.l12-stage-tools')){
     const children=[...g.children].filter(isVisible);for(let a=0;a<children.length;a++)for(let b=a+1;b<children.length;b++){const A=rect(children[a]),B=rect(children[b]);if(Math.min(A.right,B.right)-Math.max(A.x,B.x)>3&&Math.min(A.bottom,B.bottom)-Math.max(A.y,B.y)>3)bad.push('控件相交 '+g.className)}
    }
    const live=el.querySelector('.l12-live');if(!live||live.clientHeight<100||live.clientWidth<116)bad.push('绘图区域太小')
    return bad
   })
   for(const fault of faults)if(!results.errors.some(a=>a[0]===activeId&&a[2]===fault))results.errors.push([activeId,label,fault])
  }
  for(const [j,c] of cases.entries()){
   activeId=c.id;const report={id:c.id,readings:[],time:Date.now()};results.cases.push(report)
   try{
    await p.locator('[data-o12-search]').fill(c.title)
    const card=p.locator(`[data-study="${c.id}"]`);await card.first().click();await d.locator('.l12-live').waitFor({state:'visible'})
    if((await d.locator('#l12-title').textContent())!==c.title)throw Error('打开了错误的课')
    report.mode=await d.getAttribute('data-mode');report.view=await d.locator('.l12-view').getAttribute('data-view');await validate('打开')
    for(let k=0;k<n;k++){await range(k/(n-1));const reading=await read();if(!reading||/NaN|undefined|Infinity/.test(reading))throw Error('无效读数');report.readings.push(reading)}
    if(report.view==='3d'){
     const model=d.locator('.l12-model canvas').first(),bounds=await model.boundingBox();const x=bounds.x+bounds.width*.5,y=bounds.y+bounds.height*.5
     if(y>0&&y<H-10){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+40,y-12,{steps:4});await p.mouse.up()}
     await click('[data-act=zoom-in]');await click('[data-act=home]');await click('[data-act=labels]');await click('[data-act=flat]');if(!await d.locator('.l12-canvas').isVisible())throw Error('图解切换失败');await click('[data-act=space]')
    }
    if(c.group==='english'){
     await click('[data-act=translate]');if(!await d.locator('.l12-zh').isVisible())throw Error('无译文');await click('[data-act=gloss]')
    }else{
     await click('[data-act=record]');await range(0);await click('[data-act=record]');if((await d.locator('[data-recall]').count())<2)throw Error('未保存两次观察');await click('[data-recall="0"]');await click('[data-act=compare]');await range(.5);await validate('对照');await click('[data-act=compare]')
    }
    await click('[data-tab="1"]');await validate('讲解');await click('[data-tab="2"]');await validate('测验');await click('[data-answer="1"]');await d.locator('.l12-solution.fix').waitFor();await click('[data-act=retry]');await click('[data-answer="0"]');await d.locator('.l12-solution.ok').waitFor()
    await click('[data-tab="3"]');await d.locator('textarea').fill(`本地检查 ${c.id} · ${j}`);await validate('笔记');await click('[data-act=close]')
    const state=await p.evaluate(id=>JSON.parse(localStorage.getItem('orbit-v12-progress'))[id],c.id)
    if(!state.correct||state.attempts!==2||!state.note.includes(c.id))throw Error('答题或笔记没有保存')
    report.ok=true
   }catch(e){results.errors.push([c.id,'flow',e.message.slice(0,360)]);if(results.errors.length<28)await p.screenshot({path:path.join(folder,`${c.id}-${suffix}.jpg`)});await p.evaluate(()=>document.querySelector('#lesson12[open] [data-act="close"]')?.click());if(results.errors.filter(a=>a[1]==='flow').length>=8)break}
   report.time=Date.now()-report.time
   if(j%10===0||j===cases.length-1){checkpoint();console.log(new Date().toLocaleTimeString(),suffix,j+1,'/',cases.length,activeId,results.errors.length,'findings')}
  }
 }finally{results.finished=new Date().toISOString();checkpoint();await browser.close()}
 if(results.errors.length){console.log(results.errors.slice(0,12));process.exitCode=1}
})().catch(e=>{console.error(e);process.exitCode=1})
