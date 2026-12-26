// Exercise the packaged reader without broadcasting classroom text or playing audio on the host.
const {chromium}=require('playwright')
const {strict:assert}=require('node:assert')
const path=require('node:path'), fs=require('node:fs'), {pathToFileURL}=require('node:url')
const file=path.resolve(process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 2.0.html')
const output='test-results/reader-voice'
async function run(){
 fs.mkdirSync(output,{recursive:true})
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']})
 const issues=[]
 try{
  for(const pathName of [file,path.resolve('dist/index.html')])for(const width of [1366,390,320]){
   const page=await browser.newPage({viewport:{width,height:width===320?568:844},reducedMotion:'reduce',hasTouch:width<800})
   page.setDefaultTimeout(5000)
   page.on('pageerror',e=>issues.push(e.message))
   page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
   await page.addInitScript(()=>{
    // Check the fallback for old books without a usable recording player.
    window.Audio=undefined
    const engine=new EventTarget()
    window.english={remote:{name:'Online voice',lang:'en-US',localService:false},local:{name:'Local voice',lang:'en-GB',localService:true}}
    window.voices=[{name:'中文',lang:'zh-CN',localService:true},english.remote]
    window.sent=[]
    Object.defineProperty(window,'speechSynthesis',{value:Object.assign(engine,{
     getVoices:()=>voices, cancel(){},
     speak(u){sent.push({text:u.text,voice:u.voice.name,lang:u.lang,rate:u.rate})
      if(window.fault)u.onerror?.({error:'network'})
      else{u.onstart?.();if(!window.hold)u.onend?.()}}
    })})
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
   })
   await page.goto(pathToFileURL(pathName).href+'#study/english-0')
   const lesson=page.locator('#lesson12')
   const get=s=>lesson.locator(s).first()
   const click=s=>width<800?get(s).tap():get(s).click()
   const sent=()=>page.evaluate(()=>sent)
   const request=get('.r12-network')
   const mode=()=>get('.r12-tools [data-story=find]').innerText()
   await get('.r12-points').waitFor()
   await click('[data-sentence]')
   if(pathName===file){
    // A detached copy can have a network connection but still must never ask
    // an external voice provider. Exercise the optional prompt on the folder build below.
    await get('.l12-notice').waitFor();assert.match(await get('.l12-notice').innerText(),/离线录音/)
    assert.equal(await request.isVisible(),false);assert.deepEqual(await sent(),[]);assert.equal(await mode(),'看词找物')
    await click('[data-story=find]');await get('.r12-feedback strong').waitFor();assert.deepEqual(await sent(),[])
    await click('[data-story=find]');await page.evaluate(()=>{window.voices.push(english.local);window.hold=true})
    await click('[data-sentence]');await get('[data-sentence].speaking').waitFor();assert.equal((await sent())[0].lang,'en-GB')
    await click('[data-value="0.5"]');assert.equal(await get('[data-act=speak]').getAttribute('aria-label'),'听本段')
    await page.close();console.log(width,'standalone text and local voices only, no online prompts or sends');continue
   }
   await request.waitFor()
   assert.equal((await sent()).length,0)
   for(const button of await request.locator('button').all()){
    const box=await button.boundingBox()
    assert(box&&box.x>=0&&box.x+box.width<=width&&box.y>=0&&box.y+box.height<=page.viewportSize().height)
   }
   await page.screenshot({path:output+'/offer-'+width+'.png'})
   await page.keyboard.press('Escape')
   await request.waitFor({state:'hidden'})
   assert(await lesson.isVisible())
   assert.equal(await mode(),'看词找物')
   await click('.r12-points [data-spot]')
   assert.equal((await sent()).length,0)
   const word=await get('.r12-feedback strong').innerText()
   await click('.r12-feedback [data-spot]')
   await click('[data-voice=text]')
   assert.equal((await sent()).length,0)
   await click('.r12-feedback [data-spot]')
   await click('[data-voice=online]')
   assert.deepEqual(await sent(),[{text:word,voice:'Online voice',lang:'en-US',rate:.93}])
   assert.equal(await mode(),'听音找物')
   await click('[data-act=slow]');await click('[data-act=speak]')
   assert.equal((await sent())[1].rate,.72)
   assert.equal((await sent())[1].text,await get('.l12-prose').textContent())
   await page.context().setOffline(true)
   await click('[data-sentence]')
   assert.equal((await sent()).length,2)
   assert.match(await get('.l12-notice').innerText(),/断网/)
   await page.context().setOffline(false)
   await page.evaluate(()=>{window.fault=true})
   await click('[data-story=word]')
   assert.match(await get('.l12-notice').innerText(),/连接失败/)
   await page.evaluate(()=>{window.fault=false;window.hold=true;window.voices.push(english.local)})
   await click('[data-sentence]')
   assert.equal((await sent()).at(-1).lang,'en-GB')
   assert.equal(await mode(),'听音找物')
   await get('[data-sentence].speaking').waitFor()
   await click('[data-value="0.5"]')
   assert.equal(await get('[data-act=speak]').getAttribute('aria-label'),'听本段')
   const count=(await sent()).length
   await page.evaluate(()=>{window.voices=[]})
   await click('[data-act=speak]')
   await click('[data-act=close]')
   await page.evaluate(()=>{window.voices=[english.local];speechSynthesis.dispatchEvent(new Event('voiceschanged'))})
   assert.equal((await sent()).length,count)
   await page.close()
   console.log(width,'online choice, refusal, retry, offline, recovery and page switch passed')
  }
 }finally{await browser.close()}
 assert.deepEqual(issues,[])
}
run().catch(e=>{console.error(e);process.exitCode=1})
