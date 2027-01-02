// Real HTML media playback and decoding with speech synthesis removed and the network offline.
const {chromium}=require('playwright')
const {strict:assert}=require('node:assert')
const path=require('node:path'), {pathToFileURL}=require('node:url')
const file=path.resolve(process.env.ORBIT_INTEGRATED_FILE||'dist/星穹课堂 3.0.html')
const channel=process.env.CHANNEL||'chrome'
async function run(){
 const browser=await chromium.launch({channel,args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
  const issues=[],width=Number(process.env.WIDTH||1366)
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width,height:844},hasTouch:width<800})
  page.on('pageerror',e=>issues.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
  await page.addInitScript(()=>{
   window.synthLookups=0
   for(const key of ['speechSynthesis','SpeechSynthesisUtterance'])Object.defineProperty(window,key,{get(){synthLookups++;return undefined}})
   window.played=[]
   const play=HTMLMediaElement.prototype.play
   HTMLMediaElement.prototype.play=function(){
    const track={src:this.src,rate:this.playbackRate}
    played.push(track)
    this.addEventListener('playing',()=>{
     track.started=true
     const active=document.querySelector('#lesson12 [data-sentence].speaking')
     track.sentence=active?.getClientRects().length?active.dataset.sentence:null
    },{once:true})
    this.addEventListener('ended',()=>{track.time=this.currentTime},{capture:true,once:true})
    return play.call(this)
   }
  })
  await page.goto(pathToFileURL(file).href+'#study/english-0')
  const d=page.locator('#lesson12'),get=s=>d.locator(s).first(),click=s=>width<800?get(s).tap():get(s).click()
  await get('.r12-points').waitFor()
  const decoded=await page.evaluate(async()=>{
   const content=document.getElementById('orbit-embedded').content
   const books=Array.from(content.querySelectorAll('[data-orbit-table=panels]'))
   const byText=new Map()
   for(const node of books){
    const pages=JSON.parse(node.textContent)
    if(node.dataset.key==='0')window.cues=pages.map(f=>f.audio)
    for(const page of pages)for(const [key,src] of Object.entries(page.audio)){
     if(byText.has(key)&&byText.get(key)!==src)throw Error('Different clips for '+key)
     byText.set(key,src)
    }
   }
   const audio=new OfflineAudioContext(1,24000,24000)
   let seconds=0
   for(const [key,src] of byText){
    const bytes=Uint8Array.from(atob(src.split(',')[1]),s=>s.charCodeAt(0))
    const buffer=await audio.decodeAudioData(bytes.buffer)
    const samples=buffer.getChannelData(0)
    const rms=Math.sqrt(samples.reduce((n,x)=>n+x*x,0)/samples.length)
    if(!(rms>.008&&buffer.duration>.23&&buffer.duration<15))throw Error('Invalid audio '+key)
    seconds+=buffer.duration
   }
   return [books.length,byText.size,Math.round(seconds)]
  })
  assert.deepEqual(decoded.slice(0,2),[20,299])
  const diagnostic=async error=>{
   console.log(await page.evaluate(()=>({calls:played.map(({time,rate,started,sentence})=>({time,rate,started,sentence})),synthLookups,
    label:document.querySelector('#lesson12 [data-act=speak]')?.getAttribute('aria-label'),notice:document.querySelector('.l12-notice')?.textContent})))
   throw error
  }
  const waitEnd=n=>page.waitForFunction(n=>played.length===n&&played.at(-1).time>0,n,{timeout:12000}).catch(diagnostic)
  await click('[data-act=speak]')
  await get('[data-sentence="0"].speaking').waitFor().catch(diagnostic)
  await get('[data-sentence="1"].speaking').waitFor({timeout:9000}).catch(diagnostic)
  await waitEnd(2)
  assert.deepEqual(await page.evaluate(()=>played.map(track=>track.sentence)),['0','1'])
  assert(await page.evaluate(()=>[...document.querySelectorAll('#lesson12 [data-sentence]')].every((el,i)=>played[i].src===cues[0][el.textContent])))
  await click('[data-act=slow]');await click('.r12-points [data-spot="0"]');await waitEnd(3)
  assert(await page.evaluate(()=>played[2].src===cues[0].gym&&Math.abs(played[2].rate-.78)<.01))
  await click('[data-story=word]');await waitEnd(4)
  assert(await page.evaluate(()=>played[3].src===cues[0]['next to']))
  await click('[data-sentence="0"]')
  await get('[data-sentence].speaking').waitFor()
  await click('[data-value="0.5"]')
  assert.equal(await get('[data-act=speak]').getAttribute('aria-label'),'听本段')
  await click('[data-story=find]');await waitEnd(6)
  await click('[data-story=hint]')
  assert(await page.evaluate(()=>played[5].src===cues[1][document.querySelector('.r12-feedback strong').textContent]))
  assert.equal(await page.evaluate(()=>synthLookups),0)
  assert.equal(await get('.r12-network').isVisible(),false)
  assert.equal(await get('.l12-notice').isVisible(),false)
  assert.deepEqual(issues,[])
  console.log({channel,width,decoded,secondsPlayed:await page.evaluate(()=>played.map(t=>t.time?.toFixed(2)||'cancelled')),issues})
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
