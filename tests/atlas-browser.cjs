// Check the rendered teaching surface with WebGL unavailable. Many classrooms
// use a browser in software mode. Keep hit tests independent of the HTML range.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const touch=process.argv.includes('--touch'),folder=process.argv.includes('--folder')
const shots=process.env.SHOTS,root=path.resolve(process.env.SITE_TEST||'dist')
const url=pathToFileURL(path.join(root,folder?'index.html':'星穹课堂 1.0.html')).href
const catalog=JSON.parse(fs.readFileSync(path.join(root,'runtime/catalog.json')))
const geo=[
 [785,168,/东经60/],[450,402,/夏至/],[661,255,/500 m/],[463,110,/沙升温 25/],[476,235,/7 月.*27/],
 [786,356,/12 月.*累计/],[626,108,/5.00 km/],[775,314,/第三级/],[746,438,/8.00 m/],[450,31,/夏至.*90°/],
 [742,487,/100%/],[790,484,/73.4°/],[617,390,/沉积岩/],[768,491,/海沟与山链/],[450,113,/明显|挤压 100%/],
 [638,348,/下.*100%/],[673,427,/展宽/],[758,470,/锋后冷空气/],[233,219,/向北/],[792,477,/海洋吹向陆地/],
 [709,256,/顺时针.*(49|50|51)%/],[600,127,/较深/],[783,57,/冰雪/],[161,470,/逆时针辐合/],[770,489,/地下通道/],
 [403,98,/水汽输送/],[405,430,/37%.*上弦/],[815,478,/较弱/],[804,477,/海洋吹向陆地/],[812,418,/工业/],[781,316,/300.0 t/]
]
const more=[
 [770,468,/出沙 85/],[450,128,/凹岸侵蚀/],[144,169,/北纬23.44/],[574,120,/23.0 ℃/],[606,143,/中东部/],
 [765,478,/反射 55 份.*20 份.*25 份/],[770,489,/相接成石柱/],[740,480,/达到住宅/],[450,263,/100%/],[784,353,/18:00/],
 [312,148,/腐殖质层/],[749,488,/沿坡下沉/],[755,466,/37°/],[849,343,/90%.*10 份/],[453,458,/盛行西风带/]
]
const chosen=new Set(process.argv.filter(v=>/^geo(?:Plus)?-/.test(v)))
const cases=[...geo.map((p,j)=>['geo-'+j,...p]),...more.map((p,j)=>['geoPlus-'+j,...p])].filter(([id])=>!chosen.size||chosen.has(id))
;(async()=>{
 if(shots)fs.mkdirSync(shots,{recursive:true})
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--disable-webgl']})
 const page=await b.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch,isMobile:touch,offline:true,reducedMotion:'reduce',locale:'zh-CN'})
 const lesson=page.locator('#lesson12'),canvas=lesson.locator('.l12-canvas'),read=()=>lesson.locator('.l12-readout').textContent(),faults=[]
 let id='',drags=0,compares=0,buttons=0
 page.setDefaultTimeout(7000)
 page.on('pageerror',e=>faults.push([id,e.message]));page.on('request',r=>{if(/^https?:/.test(r.url())||(!folder&&r.url().startsWith('file:')&&r.url().split('#')[0]!==url))faults.push([id,r.url().slice(0,110)])})
 const save=async name=>{if(shots)await page.screenshot({path:path.join(shots,(touch?'phone-':'desk-')+name+'.jpg'),quality:94,animations:'disabled'})}
 const xy=async(x,y)=>{await canvas.scrollIntoViewIfNeeded();const a=await canvas.boundingBox(),k=Math.min(a.width/900,a.height/520);return [a.x+a.width/2+k*(x-450),a.y+a.height/2+k*(y-260)]}
 const point=async(x,y)=>{const q=await xy(x,y);if(touch)await page.touchscreen.tap(...q);else await page.mouse.click(...q)}
 const act=async key=>lesson.locator(`[data-act="${key}"]`).first().click()
 const check=async pattern=>{const val=await read();assert.match(val,pattern,id+' '+val);assert.equal(await canvas.getAttribute('aria-valuetext'),val,id)}
 try{
  await page.goto(url);await page.locator('.o12-showcase').waitFor();await page.locator('[data-d10-page=courses]').first().evaluate(el=>el.click())
  const search=page.locator('[data-o12-search]')
  for(const [key,x,y,expected]of cases){
   id=key
   try{
    const current=catalog.find(c=>c.id===key);await search.fill(current.title);await page.locator(`[data-study="${id}"]`).first().click();await canvas.waitFor({state:'visible'})
    assert.equal(await canvas.getAttribute('role'),'slider');await canvas.press('Home');const low=await read();await canvas.press('End')
    if(id==='geo-1'||id==='geo-26'){
      // A complete orbit ends in the initial season or phase. Check both the
      // parameter and a second astronomical event instead of requiring label drift.
      assert.equal(await canvas.getAttribute('aria-valuenow'),'100')
      assert.match(await read(),id==='geo-1'?/春分/:/朔/)
      await point(x,y);assert.notEqual(await read(),low)
    }else assert.notEqual(await read(),low,id+' 教学两端相同')
    await canvas.press('Home');buttons+=3
    if(!touch){
     const a=await xy(161,383),z=await xy(x,y);await page.mouse.move(...a);await page.mouse.down();await page.mouse.move(...z,{steps:6});await page.mouse.up();drags++
    }
    await point(x,y);await check(expected);await save(id)
    if(id==='geo-15'||id==='geoPlus-7'){
      await act('compare');await lesson.locator('.l12-before img').evaluate(im=>im.decode());const before=lesson.locator('.l12-before figcaption'),old=await before.innerText();assert.match(old,expected)
      if(id==='geo-15'){await point(628,258);await check(/未错动/)}else{await point(161,480);await check(/未达道路/)}
      assert.equal(await before.innerText(),old);await act('compare');compares++
    }
    if(id==='geoPlus-7'){
      await canvas.press('Home');for(let i=0;i<29;i++)await canvas.press('ArrowRight');await check(/0.29 m.*未达道路/)
      await canvas.press('ArrowRight');await check(/0.30 m.*达到道路/);await canvas.press('End');for(let i=0;i<10;i++)await canvas.press('ArrowLeft');await check(/0.90 m.*达到住宅/)
      await canvas.press('ArrowLeft');await check(/0.89 m.*达到道路/);buttons+=43
    }
    if(id==='geoPlus-10'){
      const lens=lesson.locator('.l12-magnifier');if(await lesson.locator('[data-act=loupe]').isVisible()){
       await act('loupe');assert.equal(await lens.isVisible(),true);await lens.press('ArrowDown');await save(id+'-lens');await lens.press('Escape');assert.equal(await lens.isVisible(),false);await check(expected)
      }
      await point(743,420);await check(/基岩/)
    }
   }catch(e){faults.push([id,e.message.slice(0,198)]);await save(id+'-error')}
   if(await lesson.isVisible())await act('close')
  }
  console.log(JSON.stringify({folder,touch,lessons:cases.length,drags,compares,buttons,faults},null,2));assert.deepEqual(faults,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,283));process.exitCode=1})
