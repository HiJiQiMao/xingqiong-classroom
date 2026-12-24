// Exercise actual picture-book controls without playing audio on the host. Check every embedded audio cue
// using an in-memory player without browser speech. Re-run on touch and pointer layouts.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),vm=require('vm'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const dir=process.env.CHECKS||'test-results/reader',site=path.resolve(process.env.SITE_TEST||'dist'),home=pathToFileURL(path.join(site,'index.html')).href
const width=+(process.env.WIDTH||1440),height=+(process.env.HEIGHT||900),ids=process.argv.length>2?process.argv.slice(2).map(Number):Array.from({length:20},(_,j)=>j),report={errors:[],frames:0,terms:0,rounds:0,utterances:0}
fs.mkdirSync(dir,{recursive:true});(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<=900});p.setDefaultTimeout(4600)
 await p.addInitScript(()=>{
  window.spoken=[]
  Object.defineProperty(window,'speechSynthesis',{get(){throw Error('Browser speech should not be needed')}})
  // Validate the exact audio requested by each control, without playing it aloud.
  window.Audio=class{
   play(){
    const cue=window.clips.get(this.src)
    if(!cue)throw Error('Recording outside active page')
    spoken.push([cue,this.playbackRate])
    this.onplaying?.()
    queueMicrotask(()=>this.onended?.())
   }
   pause(){} removeAttribute(){} load(){}
  }
 })
 p.on('pageerror',e=>report.errors.push(['runtime',e.message]));p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(['network',r.url()])})
 const d=p.locator('#lesson12'),click=async selector=>{const el=d.locator(selector).first();if(width<=900)await el.tap();else await el.click()},last=()=>p.evaluate(()=>window.spoken.at(-1)),shot=async name=>p.screenshot({path:path.join(dir,name+'-'+width+'.jpg'),quality:92})
 for(const index of ids){
  let frames;vm.runInNewContext(fs.readFileSync(path.join(process.env.CATALOG_SOURCE||site,'subjects/panels/'+String(index).padStart(2,'0')+'.js'),'utf8'),{window:{OrbitPanels:(i,fs)=>{assert.equal(i,index);frames=fs}}})
  await p.goto(home+'#study/english-'+index);await p.reload();await d.locator('.r12-points').waitFor({state:'visible'})
  for(const [j,f] of frames.entries()){
   await p.evaluate(audio=>{window.clips=new Map(Object.entries(audio).map(([key,url])=>[url,key]))},f.audio)
   await click(`.l12-parts [data-value="${j/2}"]`);await p.waitForTimeout(40)
   const check=await d.evaluate(el=>{
    let errors=[];const cvs=el.querySelector('.l12-canvas'),box=cvs.getBoundingClientRect(),buttons=[...el.querySelectorAll('.r12-points button')]
    if(cvs.toDataURL('image/png').length<58000)errors.push('empty image')
    for(let i=0;i<buttons.length;i++){
     const a=buttons[i].getBoundingClientRect();if(a.left+a.width/2<box.left||a.right-a.width/2>box.right||a.top+a.height/2<box.top||a.bottom-a.height/2>box.bottom)errors.push('pin out of frame '+i)
     for(const y of buttons.slice(i+1)){const b=y.getBoundingClientRect();if(Math.hypot(a.x-b.x,a.y-b.y)<a.width-1)errors.push('crowded pin '+i)}
    }return errors
   });for(const fault of check)report.errors.push([index,j,fault]);report.frames++
   if(!process.env.FAST||[3,8,17].includes(index))await shot(`english-${index}-${j}`)
   for(const [i,[en,zh]] of f.spots.entries()){
    await click(`.r12-points [data-spot="${i}"]`);assert.equal((await last())[0],en);assert((await d.locator('.r12-feedback').innerText()).includes(zh));report.terms++
   }
   await click('.r12-tools [data-story=find]');for(let k=0;k<3;k++){
    const target=(await last())[0],correct=f.spots.findIndex(s=>s[0]===target);assert(correct>=0,target)
    if(!k){await click(`.r12-points [data-spot="${(correct+1)%3}"]`);assert((await d.locator('.r12-feedback').innerText()).includes('再试一次'));await click('[data-story=hint]');assert.equal(await d.locator('.r12-feedback strong').innerText(),target);await click('[data-story=again]');assert.equal((await last())[0],target)}
    await click(`.r12-points [data-spot="${correct}"]`)
   }
   assert((await d.locator('.r12-feedback').innerText()).includes('已找到全部物件'));report.rounds++;await click('.r12-tools [data-story=find]')
   await click('[data-sentence="0"]');assert.equal((await last())[0],await d.locator('[data-sentence="0"]').textContent());await click('[data-story=word]');assert.equal((await last())[0],await d.locator('.l12-gloss strong').textContent());await click('[data-act=translate]');await d.locator('.l12-zh').waitFor({state:'visible'});await click('[data-act=gloss]');await click('[data-act=slow]');const before=await p.evaluate(()=>spoken.length);await click('[data-act=speak]')
   const phrase=await p.evaluate(n=>spoken.slice(n),before)
   assert.equal(phrase.map(pair=>pair[0]).join(' '),await d.locator('.l12-prose').textContent())
   assert(phrase.length&&phrase.every(pair=>pair[1]===.78));await click('[data-act=slow]')
  }
  await click('[data-tab="3"]');await d.locator('.r12-log').waitFor({state:'visible'});await click('[data-act=close]');const saved=await p.evaluate(i=>JSON.parse(localStorage.getItem('orbit-v12-progress'))['english-'+i],index);assert.equal(Object.keys(saved.listening||{}).length,3);report.utterances+=await p.evaluate(()=>window.spoken.length);console.log(index,report.frames,'frames',report.errors.length,'findings')
 }
 }catch(e){report.errors.push(['test',e.stack]);throw e}finally{fs.writeFileSync(path.join(dir,'story-'+width+'.json'),JSON.stringify(report,null,2));console.log(report);await b.close();if(report.errors.length)process.exitCode=1}
})().then(()=>process.exit(process.exitCode||0)).catch(e=>{console.error(e);process.exit(1)})
