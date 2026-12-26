// Check the rendered teaching surface with WebGL unavailable. Many classrooms
// use a browser in software mode. Keep hit tests independent of the HTML range.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright')
const touch=process.argv.includes('--touch'),folder=process.argv.includes('--folder')
const shots=process.env.SHOTS,root=path.resolve(process.env.SITE_TEST||'dist')
const url=pathToFileURL(path.join(root,folder?'index.html':'星穹课堂 2.0.html')).href
const catalog=JSON.parse(fs.readFileSync(path.join(root,'runtime/catalog.json')))
const anchors={
 27:[151,206.3,/0.3 m.*3 kPa/],29:[112,262.5,/0.5 L.*5 N/],30:[665,402,/1200 kg.*12 N/],31:[338.5,416,/总质量 105 t.*向下 50 kN/],32:[820,210,/1200 kg.*66.67 cm³/],
 1:[744,268,/9.00 − 2.00 = 7.00 cm/],16:[450,409,/60 g.*天平平衡/],17:[827,260,/20 cm³.*54.00 g/],18:[667,177.25,/55 mL.*15 cm³/],20:[305,247.2,/2 N.*4 cm/],21:[637.4,223,/200 g.*2 N.*4 cm/],68:[667,251,/10 N.*5 cm/],
 80:[561.67,393,/12.7 mm/],81:[760,306,/3.500 mm/],82:[669.5,218,/0.565 μΩ/],83:[450,202,/8.0 mm.*0.4 mm/],84:[450,118,/10 V.*50.*5.0 V/],
 19:[683,408,/强度 100%/],23:[565.6,409,/右拉 8 N.*合力向右 3 N/],24:[743.25,220,/支持力 20 N.*摩擦力 6 N/],25:[292,203,/第二个力 −6 N.*合力向左 2 N/],26:[743.75,224,/80 cm².*2.5 kPa/],
 66:[548,404,/甲 6 N.*乙 6 N/],70:[693,116,/最大静摩擦.*摩擦力 6 N/],71:[193,93.9,/夹角 120°.*合力 5 N/],107:[661,407,/狭缝 6 条/],
 33:[782,263,/速度 4 m.*动能 16 J/],34:[278,342,/动能占 100%/],65:[699.25,166,/4 cm.*0.4 m/],67:[606.5,177,/位移差 0.06 m/],69:[644,210,/时间 1 s.*5 m.*10 m/],
 76:[704.33,179,/角速度 3 rad.*向心力 9 N/],77:[234,263.4,/下落 6 m.*动能 60 J.*势能 40 J/],88:[135,327,/摆长 1 m.*2.007 s/],91:[337,243,/2 mT.*0.5 倍/],104:[319,410,/增加 44 J.*损耗 6 J/],106:[374,243,/半径 1 m.*向心力 4 N/],
 2:[559.5,404,/用时 4 s.*0.5 m\/s/],22:[664,404,/减速度 2 m/],72:[525,404,/质量 3 kg.*加速度 2 /],73:[559.5,404,/乙车 2 m/],103:[496.8,404,/合力 6 N.*加速度 3 /],86:[594.3,404,/甲 6 m.*总动量 6 /],
 74:[651,45,/初速 10 m/],75:[455.4,45,/初速 5 m.*前进 1 m/],87:[371,386,/甲 0.3 m.*乙 0.7 m/],105:[136,252.4,/高度 4 m.*射程 4.47/],
 0:[719,372,/70 kPa.*持续沸腾/],3:[506,391,/理想真空/],4:[796,166,/25 cm.*0.16/],5:[338,356,/−6 ℃/],6:[647,252,/0 ℃.*冰水共存/],7:[786,134,/100 ℃.*持续沸腾/],
 8:[767,352,/30 cm.*3 倍/],9:[447.9,147,/0°.*0°/],10:[811,285,/3 m.*6 m/],11:[305,109,/45°.*32/],12:[705,255,/较远/],13:[701,218,/18 cm/],14:[218,145,/20 cm.*20 cm.*等大/],15:[300,282,/恰好矫正/],
 28:[263,53,/760 mm/],39:[746,223,/42 kJ.*10 ℃.*20 ℃/],40:[772,239,/局部数量/],41:[497,271,/理想绝热/],42:[702,347,/做功/],
 89:[285,108,/45°.*28.*出射角 45°/],90:[773,353,/700 nm.*1.4 mm/],99:[637,263,/pV = 200/],100:[815,291,/膜厚约 0.49/],101:[556,161,/没有光电子/],110:[806,342,/100%/]
}
const chosen=new Set(process.argv.filter(v=>/^physics-\d+$/.test(v)))
const cases=Object.entries(anchors).map(([k,a])=>['physics-'+k,...a]).filter(([id])=>!chosen.size||chosen.has(id))
assert.ok(cases.length&&(!chosen.size||cases.length===chosen.size))
;(async()=>{
 if(shots)fs.mkdirSync(shots,{recursive:true})
 const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--disable-webgl']})
 const page=await b.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch,isMobile:touch,offline:true,reducedMotion:'reduce',locale:'zh-CN'})
 const lesson=page.locator('#lesson12'),canvas=lesson.locator('.l12-canvas'),read=()=>lesson.locator('.l12-readout').textContent(),faults=[]
 let id='',drags=0,compares=0,buttons=0,dockChecks=0
 page.setDefaultTimeout(7000)
 page.on('pageerror',e=>faults.push([id,e.message]));page.on('request',r=>{if(/^https?:/.test(r.url())||(!folder&&r.url().startsWith('file:')&&r.url().split('#')[0]!==url))faults.push([id,r.url().slice(0,110)])})
 const save=async name=>{if(shots)await page.screenshot({path:path.join(shots,(touch?'phone-':'desk-')+name+'.jpg'),quality:94,animations:'disabled'})}
 const xy=async(x,y)=>{await canvas.scrollIntoViewIfNeeded();const a=await canvas.boundingBox(),k=Math.min(a.width/900,a.height/520);return [a.x+a.width/2+k*(x-450),a.y+a.height/2+k*(y-260)]}
 const point=async(x,y)=>{const q=await xy(x,y);if(touch)await page.touchscreen.tap(...q);else await page.mouse.click(...q)}
 const act=async key=>lesson.locator(`[data-act="${key}"]`).first().click()
 const check=async pattern=>{const val=await read();assert.match(val,pattern,id+' '+val);assert.equal(await canvas.getAttribute('aria-valuetext'),val,id)}
 async function checkDock(x,y,expected){
  const dock=lesson.locator('#sq-edge .sq-opener'),flip=lesson.locator('#sq-edge [data-sq=flip]')
  for(const [width,height] of [[320,568],[390,844],[768,1024]]){
   await page.setViewportSize({width,height})
   for(const mode of ['prepare','present']){
    if(mode==='present')await lesson.locator('.l12-header [data-act=focus]').tap()
    for(const left of [true,false]){
     await dock.tap();await flip.tap();await page.keyboard.press('Escape')
     await page.waitForFunction(()=>document.querySelector('#sq-edge .sq-opener')?.ariaExpanded==='false')
     const button=await dock.boundingBox(),plot=await canvas.boundingBox()
     assert.ok(button.y+button.height<=plot.y+1,`${mode} ${width} 课堂助手遮住了图解`)
     assert.equal(button.x<width/2,left)
     await canvas.press('Home');await check(/空盘调零/);await point(x,y);await check(expected)
     assert.equal(await dock.getAttribute('aria-expanded'),'false');dockChecks++
    }
    if(mode==='present')await lesson.locator('.l12-exit').tap()
   }
  }
  await page.setViewportSize({width:390,height:844})
 }
 try{
  await page.goto(url);await page.locator('.o12-showcase').waitFor();await page.locator('[data-d10-page=courses]').first().evaluate(el=>el.click())
  const search=page.locator('[data-o12-search]')
  for(const [key,x,y,expected]of cases){
   id=key
   try{
    const current=catalog.find(c=>c.id===key);await search.fill(current.title);await page.locator(`[data-study="${id}"]`).first().click();await canvas.waitFor({state:'visible'})
    assert.equal(await canvas.getAttribute('role'),'slider');await canvas.press('Home');const low=await read();await canvas.press('End');const high=await read()
    assert.equal(await canvas.getAttribute('aria-valuenow'),'100');assert.doesNotMatch(high,/undefined|NaN|Infinity/)
    await canvas.press('Home');buttons+=3;await point(x,y);const first=await read();await check(expected);await save(id)
    if(touch&&id==='physics-17')await checkDock(x,y,expected)
    if(id==='physics-81'){await canvas.press('ArrowRight');await check(/3.510 mm/);buttons++}
    assert.ok(high!==low||low!==first,'所有位置的读数都相同')
    if(['physics-0','physics-6','physics-15'].includes(id)){
      await act('compare');await lesson.locator('.l12-before img').evaluate(im=>im.decode());const before=lesson.locator('.l12-before figcaption'),old=await before.innerText();assert.match(old,expected)
      await canvas.press('Home');assert.equal(await before.innerText(),old);assert.notEqual(await read(),first);await act('compare');compares++
    }
    if(id==='physics-70'){await canvas.press('ArrowRight');await check(/滑动摩擦.*拉力 6.1 N.*摩擦力 4 N/);buttons++}
    if(id==='physics-0'){
      await point(718,366);await check(/70 kPa.*持续沸腾/);await canvas.press('ArrowLeft');await check(/71 kPa.*尚未沸腾/);buttons++
    }
    if(id==='physics-7'){
      await canvas.press('Home');for(let j=0;j<16;j++)await canvas.press('Shift+ArrowRight');await check(/100 ℃.*持续沸腾/)
      await canvas.press('ArrowLeft');await check(/99 ℃.*水温上升/);buttons+=18
    }
    if(id==='physics-101'){
      await canvas.press('Home');for(let j=0;j<20;j++)await canvas.press('Shift+ArrowRight');await check(/阈值.*初动能 0 eV/)
      await canvas.press('ArrowLeft');await check(/没有光电子/);buttons+=22
    }
    if(['physics-3','physics-4','physics-6','physics-90','physics-19','physics-23','physics-24','physics-25','physics-26','physics-66','physics-70','physics-107'].includes(id)){
      const dx=await xy(x,y),target=await xy(x+(id==='physics-3'?240:-232),y)
      if(touch){
       const cdp=await page.context().newCDPSession(page)
       for(let k=0;k<=9;k++)await cdp.send('Input.dispatchTouchEvent',{type:k===0?'touchStart':k===9?'touchEnd':'touchMove',touchPoints:k===9?[]:[{x:dx[0]+(target[0]-dx[0])*k/8,y:dx[1],id:1}]})
       await cdp.detach()
      }else{await page.mouse.move(...dx);await page.mouse.down();await page.mouse.move(...target,{steps:8});await page.mouse.up()}
      assert.notEqual(await read(),first);drags++
    }
   }catch(e){faults.push([id,e.message.slice(0,198)]);await save(id+'-error')}
   if(await lesson.isVisible())await act('close')
  }
  console.log(JSON.stringify({folder,touch,lessons:cases.length,drags,compares,buttons,dockChecks,faults},null,2));assert.deepEqual(faults,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,283));process.exitCode=1})
