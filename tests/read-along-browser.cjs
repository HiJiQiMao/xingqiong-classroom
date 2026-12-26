const {offlineSuite}=require('./offline-suite.cjs'),assert=require('node:assert/strict')
async function checks({p,loc,wait,click,hidden,settle,run,numbers,shot,learn,nav,escape,exitLesson,catalog}){
 const gap=()=>click('.l12-voice [data-read=gap]'),show=()=>click('.ra-page [data-read=reveal]'),blank='.ra-lines .ra-blank'
 const stop=()=>p.evaluate(()=>document.querySelector('.l12-voice [data-act=speak][aria-label="停止朗读"]')?.click())
 const testPages=async()=>{
   for(const [k,v]of [0,.5,1].entries()){
    await click(`.l12-reading [data-value="${v}"]`);await wait(blank);await show();await wait('.ra-lines mark')
    const [text,key,ref,other]=await p.evaluate(()=>[Array.from(document.querySelectorAll('.ra-lines [data-echo]>span'),x=>x.textContent).join(' '),document.querySelector('.ra-lines mark').textContent,document.querySelector('.l12-prose').textContent,document.querySelector('.l12-gloss strong').textContent])
    assert.equal(text,ref);assert.equal(key.toLowerCase(),other.toLowerCase());await show();await wait(blank);numbers.scenes++
   }
 }
 await run('allBooks',async()=>{
   numbers.scenes=0
   const books=catalog.filter(r=>/^english-\d+$/.test(r.id));assert.equal(books.length,20)
   for(const item of (process.argv.includes('--all')?books:books.slice(0,2))){await learn(item.id);await gap();await testPages();await exitLesson()}
 })
 await run('focus',async()=>{
   await learn('english-0');await click('[data-value="0"]');await gap();await wait(blank);await shot('mask');await click('[data-read=key]');await wait('.ra-lines .speaking');await hidden('.ra-lines .speaking')
   await show();await click('[data-echo="1"]');await wait('[data-echo="1"].speaking');await shot('spoken');await stop();await escape();await wait(blank)
   await click('[data-act=translate]');await wait('.ra-lines p');await click('[data-story=find]');await hidden('.ra-page');await wait('[data-story=hint]');await escape();await wait('.ra-page');await wait('.ra-lines p');await escape();await hidden('.ra-page');await wait('#lesson12.l12-cinema')
   await click('[data-act=translate]');await click('[data-act=translate]');await wait('.ra-page');await wait('.ra-page p');await exitLesson()
 })
 await run('layout',async()=>{
   await learn('english-10');await click('[data-value="0.5"]');await gap();await wait(blank);await show();await click('[data-act=translate]');numbers.widths=[]
   const widths=[[1920,1080],[1280,720],[1024,768],[900,660],[768,1024],[390,844],[360,640],[320,568],[844,390],[667,375]]
   for(const [width,height]of widths){await p.setViewportSize({width,height});await settle();await shot('read-'+width)
    const data=await p.evaluate(()=>{
      const bad=[],small=[]
      for(const el of document.querySelectorAll('#lesson12 .l12-left button')){
        const b=el.getBoundingClientRect();if(!b.width||!b.height||el.closest('.l12-parts,.ra-lines'))continue
        const key=el.title||el.textContent.trim()
        if(b.left< -1||b.right>innerWidth+1||b.top< -1||b.bottom>innerHeight+1)bad.push(key)
        if(b.height<39.8)small.push(key)
      }
      const page=document.querySelector('.ra-page'),stage=document.querySelector('.l12-playground')
      return {width:innerWidth,bad,small,stage:[stage.clientWidth,stage.clientHeight],overflow:page.scrollWidth-page.clientWidth}
    });numbers.widths.push(data)
   }
   for(const v of numbers.widths){assert.deepEqual(v.bad,[],JSON.stringify(v));assert.ok(v.overflow<2);assert.ok(v.stage[1]>=112)}
   await exitLesson()
 })
 await run('slides',async()=>{
   await p.setViewportSize({width:1280,height:720});await learn('english-0');await gap();await click('#sq-edge .sq-opener');await click('#sq-edge [data-sq=addStep]');await wait('.sd-notice');await exitLesson();await nav('plans');await click('[data-sequence=open]');await click('#sq-deck [data-deck=play]');await wait('#sq-slides');await wait(blank);await show();await wait('.ra-lines mark');await p.keyboard.press('PageDown');await wait('#sq-deck[open]')
 })
}
offlineSuite('reading',checks).catch(e=>{console.error(e);process.exitCode=1})
