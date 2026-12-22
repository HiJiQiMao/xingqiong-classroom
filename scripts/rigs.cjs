// Test visuals and navigation through the public interface, with a temporary student profile.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),sharp=require('sharp'),{pathToFileURL}=require('url')
const site=path.resolve(process.env.SITE_TEST||'dist'),root=path.resolve(process.env.CHECKS||'test-results/rigs'),W=+(process.env.WIDTH||1390),H=+(process.env.HEIGHT||820),wanted=process.argv.slice(2),noGL=!!process.env.NO_GL
const out=path.join(root,(noGL?'flat-':'rig-')+W+'x'+H),save=path.join(out,'checks.json');fs.mkdirSync(out,{recursive:true})
const data=JSON.parse(fs.readFileSync(path.join(process.env.CATALOG_SOURCE||site,'runtime/catalog.json'))).filter(c=>c.poster&&(!wanted.length||wanted.includes(c.group)||wanted.includes(c.id)))
if(!data.length)throw Error('没有匹配的三维课题。请检查课程编号并在生成封面后重新构建。')
for(const key of wanted){if(!data.some(c=>c.group===key||c.id===key))throw Error('找不到三维课题或学科 '+key)}
const logs={started:new Date().toISOString(),W,H,noGL,count:data.length,checks:[],errors:[],warnings:[]},checkpoint=()=>fs.writeFileSync(save,JSON.stringify(logs,null,2));let active='begin'
;(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader',...(noGL?['--disable-webgl']:[])]});try{
 const page=await browser.newPage({viewport:{width:W,height:H},reducedMotion:'reduce',hasTouch:W<950,acceptDownloads:true});page.setDefaultTimeout(5500)
 page.on('pageerror',err=>logs.errors.push([active,err.message]));page.on('console',msg=>{if(['error','warning'].includes(msg.type())){if(noGL&&/webgl|3d unavailable/i.test(msg.text()))return;logs.warnings.push([active,msg.text().slice(0,300)])}});page.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))logs.errors.push([active,'network',r.url()])})
 await page.goto(pathToFileURL(path.join(site,'index.html')).href);await page.waitForSelector('.o12-showcase');await page.evaluate(()=>document.querySelector('[data-d10-page=courses]').click());const d=page.locator('#lesson12'),click=async key=>d.locator(key).first().click();const wait=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
 const inspect=async()=>d.evaluate(el=>{const stage=el.querySelector('.l12-live'),read=el.querySelector('.l12-readout').textContent;return {kind:el.querySelector('.l12-view').dataset.view,read,w:stage.clientWidth,h:stage.clientHeight,over:Math.max(0,...[...el.querySelectorAll('button:not(:disabled),.l12-range-title,output,.l12-view,.l12-stops')].filter(x=>x.offsetWidth>0).map(x=>Math.max(x.scrollWidth-x.clientWidth,x.getBoundingClientRect().right-innerWidth)))}})
 for(const [j,c]of data.entries()){
  const item={id:c.id,angles:[],stops:[]};logs.checks.push(item);active=c.id
  try{
   await page.locator('[data-o12-search]').fill(c.title);await page.locator(`[data-study="${c.id}"]`).first().click();await d.locator('.l12-live').waitFor();await wait();item.first=await inspect()
   if(item.first.kind!==(noGL?'flat':'3d'))throw Error('错误的渲染路径 '+item.first.kind)
   const n=await d.locator('[data-stop]').count();for(let k=0;k<n;k++){await d.locator('[data-stop]').nth(k).click();item.stops.push((await inspect()).read)}
   for(let i=0;i<=20;i++){
    const state=await d.evaluate((el,t)=>{const x=el.querySelector('input[type=range]');x.value=t*1000;x.dispatchEvent(new Event('input',{bubbles:true}));return {reading:el.querySelector('output').textContent,units:el.querySelector('.l12-range-mini').textContent}},i/20)
    if(!state.reading||!state.units||/NaN|undefined|Infinity/.test(state.reading+state.units))throw Error('读数异常')
   }
   await click('[data-act=reset]');if(!noGL){for(const pos of ["front","side","top","home"]){await click(pos==="home"?"[data-act=home]":`[data-align=${pos}]`);await wait();item.angles.push(pos)}}
   await click('[data-act=play]');await page.waitForTimeout(235);await click('[data-act=play]');await click('[data-act=focus]');await wait();item.focus=await inspect();await click('.l12-exit');await wait()
   if(W>650&&!noGL){const req=page.waitForEvent('download');await click('[data-act=image]');const cap=await req;const file=await cap.path();const stats=await sharp(file).resize(320,179,{fit:'contain'}).stats();item.deviation=Math.round(stats.channels[1].stdev);if(item.deviation<7)throw Error('图像内容过少');if(process.env.RIG_SHOTS)await sharp(file).resize(830,482,{fit:'contain',background:'#0e192a'}).jpeg({quality:90}).toFile(path.join(out,c.id+'.jpg'));await cap.delete()}
   if(item.first.over>3||item.focus.over>3||item.focus.h<100)logs.errors.push([c.id,'layout',item.first,item.focus]);item.ok=true
  }catch(e){logs.errors.push([active,e.message.slice(0,430)]);if(logs.errors.length<12)await page.screenshot({path:path.join(out,'err-'+c.id+'.jpg')})}
  await page.evaluate(()=>document.querySelector('#lesson12[open] [data-act=close]')?.click());if(j%5===0||j===data.length-1){checkpoint();console.log(new Date().toLocaleTimeString(),j+1,'/',data.length,active,logs.errors.length,'findings')}
  if(logs.errors.length>=18)break
 }
}finally{logs.finished=new Date().toISOString();checkpoint();await browser.close()}
if(logs.errors.length){console.error(logs.errors.slice(0,3));process.exitCode=1}
})().catch(e=>{console.error(e);process.exitCode=1})
