// Local-only audit of the real teaching page. Run after team-b-bundle.cjs or use --source.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
async function check(){
  const {chromium}=require('playwright')
  const args=new Set(process.argv.slice(2)),source=args.has('--source'),screens=args.has('--screens'),sweep=args.has('--sweep')
  const local=pathToFileURL(path.resolve('docs',source?'team-b-preview.html':'team-b-试讲-147.html')).href
  const executablePath=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium'].find(p=>fs.existsSync(p))
  const browser=await chromium.launch({executablePath,headless:true})
  const problems=new Set(),external=new Set(),add=message=>problems.add(String(message))
  let checked=0,shots=0
  try{
    for(const [width,height,mobile,scale] of [[1440,900,false,1],[1280,720,false,1],[1024,768,false,1],[390,844,true,2],[320,568,true,2]]){
      const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:scale,isMobile:mobile,hasTouch:mobile,offline:true,locale:'zh-CN'})
      const page=await context.newPage(),$=id=>page.locator('#'+id)
      page.on('request',r=>{if(!/^(data:|file:)/.test(r.url()))external.add(r.url())})
      page.on('pageerror',e=>add(`${width} ${e.message}`))
      page.on('console',msg=>{if(msg.type()==='error')add(`${width} ${msg.text().slice(0,220)}`)})
      page.setDefaultTimeout(8000)
      await page.goto(local);await $('landing').waitFor()
      const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const go=async hash=>{
        await page.evaluate(h=>{location.hash=h},hash)
        await page.waitForFunction(h=>{const [k,n]=h.split('/');return !document.getElementById('lesson').hidden&&document.getElementById('name').textContent===modules.get(k).rows[Number(n)-1][0]},hash)
      }
      async function snap(name){
        if(!screens)return
        const file=path.join(process.env.ORBIT_PREVIEW_DIR||os.tmpdir(),`team-b-ui-${width}-${name}.png`)
        await settle();await page.screenshot({path:file,animations:'disabled',scale:'css'});shots++
        if(shots===1)console.log('Screen directory',path.dirname(file))
      }
      async function measure(label){
        const report=await page.evaluate(()=>{
          const byId=id=>document.getElementById(id),problems=[]
          const root=document.documentElement
          if(root.scrollWidth>innerWidth+1)problems.push(`horizontal scroll ${root.scrollWidth}/${innerWidth}`)
          const show=node=>!node.hidden&&node.getClientRects().length>0
          for(const elm of document.querySelectorAll('header, #titleBlock, #viewbar, #active-data, #settings, #subjects, #word-bank, #options, .playback, #challenge, #shelf-grid, #compare-task, .instruments')){
            if(show(elm)&&elm.scrollWidth>elm.clientWidth+2)problems.push(`${elm.id||elm.className||elm.tagName} overflow ${elm.scrollWidth-elm.clientWidth}`)
          }
          if(!byId('lesson').hidden){
            const board=byId('board'),rect=board.getBoundingClientRect()
            if(rect.width<128||rect.height<95)problems.push('tiny canvas')
            if(Math.abs(rect.height/rect.width-board.height/board.width)>.006)problems.push('distorted')
            if(board.width+1<rect.width*devicePixelRatio)problems.push('resolution below screen density')
            if(!byId('status').textContent.trim()||/undefined|Infinity|NaN/.test(byId('status').textContent))problems.push('invalid status')
            if(byId('back').getBoundingClientRect().top<0||!show(byId('back')))problems.push('missing home link')
          }
          return problems
        })
        for(const p of report)add(`${width}/${label} ${p}`)
        checked++
      }
      const press=async id=>mobile?$(id).tap():$(id).click()
      await page.waitForFunction(()=>document.querySelector('#shelf-grid canvas[data-ready="1"]'))
      await settle();await measure('home');await snap('home')
      await press('find');assert.equal(await page.evaluate(()=>document.activeElement.id),'discover')
      await $('discover').fill('数学 勾股定理');await page.keyboard.press('Escape');assert.equal(await $('discover').inputValue(),'')
      await page.evaluate(()=>window.scrollTo(0,0))
      await press('enter');await $('lesson').waitFor();await settle()
      assert.equal(await $('control').inputValue(),'250');await measure('season');await snap('season')
      if(!source)assert.equal(await $('map-info').textContent().then(v=>v.includes('无法读取')),false)
      await press('focus');await settle();await measure('present');await snap('present')
      await page.keyboard.press('Escape');await press('display');await press('zoom200');await settle()
      assert(await $('lens').evaluate(el=>el.scrollWidth>el.clientWidth*1.95&&el.scrollLeft>0&&el.scrollTop>0))
      assert(await $('active-data').isVisible());await snap('zoom')
      if(!mobile){
        const bounds=await $('lens').boundingBox(),cx=bounds.x+bounds.width/2,cy=bounds.y+bounds.height/2
        const x0=await $('lens').evaluate(el=>el.scrollLeft)
        await page.mouse.move(cx,cy);await page.mouse.down();await page.mouse.move(cx-80,cy-20,{steps:3});await page.mouse.up()
        assert(await $('lens').evaluate(el=>el.scrollLeft)>x0+70,'drag must pan a magnified model')
      }
      await page.keyboard.press('Escape');await page.keyboard.press('Escape');assert(await $('settings').isHidden())
      await press('pin');await press('split');assert(await $('reference').isVisible());await measure('pair')
      await page.keyboard.press('Escape');assert(await $('reference').isHidden())
      await press('back');await $('landing').waitFor();await press('resume');await $('lesson').waitFor()
      assert.equal(await $('control').inputValue(),'250')
      if(mobile){
        await press('folder');await $('nav').waitFor();await snap('drawer')
        const before=page.url();await page.locator('#subjects button[data-name=math]').tap()
        assert.equal(page.url(),before);assert.equal(await page.locator('#contents button').count(),12)
        assert(await page.evaluate(()=>document.getElementById('top').inert&&document.getElementById('review').inert))
        await $('search').fill('勾股定理');await page.keyboard.press('Escape');assert.equal(await $('search').inputValue(),'')
        await page.keyboard.press('Escape');assert(await $('nav').isHidden());assert.equal(await page.evaluate(()=>document.activeElement.id),'folder')
      }
      for(const [hash,label] of [['math/4','proof'],['chem/59','methane'],['english/18','rover']]){
        await go(hash);await settle();await measure(label);await snap(label)
        if(label==='proof'&&width>=1024){
          for(const selector of ['#play','#control','#active-data .derivation button:last-child','#viewbar .fine input']){
            const box=await page.locator(selector).boundingBox()
            assert(box&&box.y+box.height<=height+1,`${width} ${selector} outside first lesson screen`)
          }
          await page.locator('#active-data .derivation button:last-child').click()
          assert.match(await $('status').textContent(),/两个正方形面积和/)
        }
      }
      await go('math/4');await settle()
      await $('board').focus();await page.keyboard.press('Home')
      await $('control').focus();await page.keyboard.press('Home');await page.keyboard.press('ArrowRight')
      await page.getByRole('button',{name:'自己拼图',exact:true}).click();await settle()
      await $('board').scrollIntoViewIfNeeded();await settle()
      const box=await $('board').boundingBox(),at=(x,y)=>[box.x+x*box.width/606,box.y+(y-53)*box.height/398]
      const tap=(x,y)=>mobile?page.touchscreen.tap(...at(x,y)):page.mouse.click(...at(x,y))
      await tap(477,139);await tap(103,242);assert.match(await $('active-data').textContent(),/不吻合/)
      await tap(199,368);assert.match(await $('status').textContent(),/1 \/ 3/)
      if(!mobile){
        await page.mouse.move(...at(477,250));await page.mouse.down();await page.mouse.move(...at(267,339),{steps:6});await page.mouse.up()
      }else{await tap(477,250);await tap(267,339)}
      assert.match(await $('status').textContent(),/2 \/ 3/);await snap('puzzle')
      await $('board').focus();await page.keyboard.press('3');await page.keyboard.press('a');assert.match(await $('status').textContent(),/9 \+ 49 = 58.*已达成/)
      await measure('puzzle');await snap('solved');await page.getByRole('button',{name:'回到证明',exact:true}).click()
      await go('math/11');await settle()
      await $('control').focus();await page.keyboard.press('Home');for(let v=0;v<5;v++)await page.keyboard.press('Shift+ArrowRight')
      await page.getByRole('button',{name:'沿弧测量',exact:true}).click();await settle()
      await $('board').evaluate(el=>el.scrollIntoView({block:'center'}));await settle()
      const paper=await $('board').boundingBox(),onRim=u=>[paper.x+(426+125*Math.cos((u-.5)*Math.PI))*paper.width/606,paper.y+(196+125*Math.sin((u-.5)*Math.PI))*paper.height/398]
      if(mobile)await page.touchscreen.tap(...onRim(.25));else await page.mouse.click(...onRim(.25))
      const segment=await $('status').textContent()
      assert.match(segment,/1.5π.*45°/)
      await page.getByRole('slider',{name:'展开纸帽',exact:true}).press('End')
      assert.equal(await $('status').textContent(),segment);await measure('paper');await snap('paper')
      await go('english/18');await settle()
      await page.getByRole('button',{name:'看图选句',exact:true}).click();await measure('picture');await snap('picture')
      await press('back');await $('landing').waitFor();await $('discover').fill('数学 勾股定理')
      assert.equal(await page.locator('#shelf-grid button').count(),1)
      await page.keyboard.press('Enter');await $('lesson').waitFor();await settle()
      assert.equal(await $('name').textContent(),'把斜边放进方框')
      await $('board').focus();await page.keyboard.press('ArrowRight');assert(Number(await $('control').inputValue())>0)
      const previousValue=await $('control').inputValue()
      await page.locator('#exam>summary').click();await press('next');await page.waitForFunction(()=>location.hash==='#math/5'&&document.getElementById('meta').textContent.includes('05 / 12'))
      await press('prev');await page.waitForFunction(()=>location.hash==='#math/4'&&document.getElementById('meta').textContent.includes('04 / 12'));await settle()
      assert.equal(await $('control').inputValue(),previousValue);assert(await $('exam').evaluate(el=>el.open))
      await press('back');await $('landing').waitFor();assert.equal(await $('discover').inputValue(),'数学 勾股定理')
      await $('discover').fill('');const card=page.locator('#shelf-grid button').nth(10)
      await card.evaluate(n=>n.scrollIntoView({block:'center'}));await settle()
      const pos=await page.evaluate(()=>scrollY);assert(pos>100);await card.click();await $('lesson').waitFor()
      await press('back');await $('landing').waitFor();await settle()
      assert(Math.abs(await page.evaluate(()=>scrollY)-pos)<4,'return must preserve catalogue position')
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.course),await card.getAttribute('data-course'))
      if(sweep){
        for(const [k,n] of [['math',12],['chem',100],['geoPlus',15],['english',20]]){
          for(let j=1;j<=n;j++){
            const h=`${k}/${j}`;await go(h);await measure(h)
            await page.evaluate(()=>{const slider=document.getElementById('control');slider.value=740;slider.dispatchEvent(new Event('input'));document.getElementById('exam').open=true;document.getElementById('display').click()})
            await measure(h+'-tools')
          }
        }
      }
      console.log('Checked',width,'×',height,'@',scale,'layouts',checked,'issues',problems.size)
      await context.close()
    }
  }finally{await browser.close()}
  console.log(JSON.stringify({source,checked,shots,external:external.size,issues:problems.size}))
  assert.equal(external.size,0,'Unexpected request '+[...external].join(' '))
  if(problems.size)throw new Error([...problems].slice(0,24).join('\n'))
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)check().catch(e=>{console.error(e);process.exitCode=1})
