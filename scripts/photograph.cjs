// Capture the same working 3D models seen in class. No texture or script is fetched from a server.
const {chromium}=require('playwright'),fs=require('fs'),sharp=require('sharp'),path=require('path'),{pathToFileURL}=require('url')
const dir=path.resolve('public/posters'),site=path.resolve(process.env.SITE_TEST||'dist'),wanted=process.argv.slice(2)
// With FROM_SOURCE=1, render before packaging. Packaging still requires a complete
// poster set and will not accept empty images or drop a missing course from the index.
const source=process.env.FROM_SOURCE==='1'
const chosen={
 'physics-27':.851,'physics-29':.683,'physics-30':.782,'physics-31':.251,'physics-32':.741,'physics-1':.763,'physics-83':.82,'physics-17':.611,'physics-18':.633,'physics-16':.716,'physics-21':.763,'physics-68':.551,'physics-19':.91,'physics-107':5/6,'physics-24':.88,'physics-70':.758,'physics-26':.46,'physics-66':.26,'physics-71':.64,'physics-33':.77,'physics-69':.743,'physics-76':.795,'physics-106':.926,'physics-2':.28,'physics-22':.72,'physics-72':.667,'physics-73':.75,'physics-86':.818,'physics-87':.41,'physics-75':.775,'physics-103':.651,'physics-105':.846,
 'physics-28':.705,'physics-100':.51,'physics-15':.684,'physics-90':.47,'physics-101':.722,'physics-3':.87,'physics-4':.78,'physics-0':.95,'physics-6':.46,'physics-7':.92,'physics-39':.76,
 'chem-0':.36,'chem-1':.88,'chem-4':.76,'chem-7':.259,'chem-8':.86,'chem-9':.94,'chem-14':.29,'chem-21':.64,'chem-25':.5,'chem-26':.56,'chem-31':.91,'chem-32':.17,'chem-35':.88,'chem-36':.46,'chem-45':.65,'chem-46':.92,'chem-49':.27,'chem-50':1,'chem-53':.94,'chem-66':.85,'chem-67':.93,'chem-70':.519,'chem-91':1,'chem-56':.69,'chem-69':.94,'chem-73':.74,'chem-88':.86,'chem-99':.94,
 'geoPlus-11':.055,'geo-24':.914,'geoPlus-6':.842,'geoPlus-7':.53,'geoPlus-1':.91,'geo-9':6/23,'geo-11':.74,'geo-26':.389,'geoPlus-0':.736,'geo-10':.53,'geoPlus-13':.596,'geo-8':.767,'geo-22':.476,'geo-25':.316,'physics-79':.466,'physics-97':.687,'physics-43':.936,'physics-62':.815,'physics-44':.1,'physics-45':1,'physics-51':.687,'physics-52':.236,'physics-57':1,'physics-98':.187,'physics-42':.60,'physics-12':.7,'physics-14':.31,'physics-60':.43,'physics-40':.36,'physics-95':.17,'physics-63':.34,'physics-77':.61,'physics-34':.77,'physics-88':.62,'physics-96':.88,'physics-109':.86,'physics-11':.73,'physics-20':.6,'physics-74':.75,'physics-91':.07,'physics-8':.73,'math-7':.659,'math-3':.75,'math-6':.689,'math-9':.335,'math-10':.55,'math-5':.23,'math-1':.44,'chem-72':.88,'chem-59':.87,'chem-58':.36,'geo-14':.75,'geo-15':.87,'bio-0':.74,'bio-3':.48}
;(async()=>{const {models}=await import('../src/library/models.js'),items=(source?(await import('./subject-index.mjs')).subjectIndex():JSON.parse(fs.readFileSync(path.join(site,'runtime/catalog.json')))).filter(c=>models[c.id]&&(!wanted.length||wanted.includes(c.id)||wanted.includes(c.group)||wanted.includes('missing')&&!fs.existsSync(path.join(dir,c.id+'.webp'))));fs.mkdirSync(dir,{recursive:true})
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 let dev
 try{
  if(source){
   const {createServer}=await import('vite')
   dev=await createServer({logLevel:'error',server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
   await dev.listen()
  }
  const p=await browser.newPage({viewport:{width:1360,height:900},deviceScaleFactor:1.5,reducedMotion:'reduce'});p.setDefaultTimeout(6000);p.on('pageerror',e=>console.error(e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&m.text().includes('unavailable'))console.warn(m.text().slice(0,330))});await p.goto(dev?dev.resolvedUrls.local[0]:pathToFileURL(path.join(site,'index.html')).href);await p.waitForSelector('.o12-showcase');await p.evaluate(()=>document.querySelector('[data-d10-page="courses"]').click())
 await p.addStyleTag({content:`#lesson12.w12 .l12-playground {position:fixed !important;z-index:90;inset:0 auto auto 0;width:1014px;height:560px;margin:0!important;background:radial-gradient(ellipse 75% 110% at 50% 45%,#fff 8%,#f5f9ff 73%,#ecf3fc 100%)}#lesson12.w12 .l12-annotate{display:none}#lesson12.w12 .l12-view {overflow:visible;position:static}#lesson12.w12 .l12-header,#lesson12.w12 .l12-stage-tools{opacity:0}`})
 for(const item of items){const id=item.id,save=path.join(dir,id+'.webp');await p.locator('[data-o12-search]').fill(item.title);await p.locator(`[data-study="${id}"]`).first().click();await p.waitForSelector('#lesson12 .l12-view[data-view="3d"] canvas:not([hidden])')
  await p.evaluate(t=>{const el=document.querySelector('#lesson12 input[type=range]');if(el&&t!=null){el.value=t*1000;el.dispatchEvent(new Event('input',{bubbles:true}))}},chosen[id]);
  const time=p.locator('.trial-scrub');if(await time.count()){const r=await time.boundingBox(),f=({'physics-86':.11,'physics-73':.93,'physics-19':.81,'physics-107':.249,'physics-33':.68,'physics-88':.136,'physics-76':.056,'physics-106':.454,'physics-2':.439,'physics-22':.58,'physics-72':.913,'physics-103':.865})[id]??.66;await p.mouse.click(r.x+8+(r.width-16)*f,r.y+r.height/2)}
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  if(['geo-1','geo-0','geo-9','geo-11','geo-26','geoPlus-11','geoPlus-2','geoPlus-9'].includes(id))await p.waitForTimeout(680)
  const snap=await p.locator('#lesson12 .l12-playground').screenshot({animations:'disabled'});const buf=await sharp(snap).resize(972,536).sharpen({sigma:.68}).webp({quality:90}).toBuffer();if(buf.length<2500)throw Error('Empty cover '+id);fs.writeFileSync(save,buf);console.log(id,buf.length)
  await p.evaluate(()=>document.querySelector('#lesson12 [data-act=close]').click())
 }
 } finally {await browser.close();await dev?.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
