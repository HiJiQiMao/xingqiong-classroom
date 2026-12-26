// Real Chromium measurements for clipped or unreachable controls. This walks
// the catalog by ID, then probes the dialog as the teacher sees it. Measurements
// are reported separately for prep, presentation, comparison and detail views.
const {offlineSuite}=require('./offline-suite.cjs'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const flat=process.argv.includes('--flat'),all=process.argv.includes('--all'),reportOnly=process.argv.includes('--report')
const samples=['physics-1','physics-3','physics-31','physics-35','physics-43','physics-45','physics-49','physics-62','physics-70','physics-72','physics-74','physics-80','physics-84','physics-105','bio-0','bio-1','bio-3','bio-4','math-0','math-1','math-3','math-10','chem-2','chem-14','chem-32','geo-14','geoPlus-8','english-0','english-10']
const widthList=process.env.VIEWPORTS?.split(',').map(s=>s.split('x').map(Number))||[[1920,1080],[1280,720],[1024,768],[768,1024],[390,844],[360,640],[320,568],[844,390],[667,375]]
function probe(phase){
 const base=document.querySelector('#lesson12'),viewport={x:0,y:0,r:innerWidth,b:innerHeight},ids=new Set(),notes=[]
 const identify=el=>['act','podium','gauge','preset','phase','story','tab','span','read','value'].map(k=>el.dataset[k]?k+'='+el.dataset[k]:'').find(Boolean)||el.title||el.getAttribute('aria-label')||el.className.toString().split(' ')[0]||el.textContent?.trim().slice(0,12)||el.tagName
 const report=(e,type,b,obstruction)=>{
  const id=identify(e),code=id+' '+type
  if(ids.has(code))return;ids.add(code);notes.push({id,type,rect:[b.left,b.top,b.width,b.height].map(Math.round),...(obstruction?{coveredBy:identify(obstruction)}:{})})
 }
 const stage=base.querySelector('.l12-playground').getBoundingClientRect(),floor=phase==='teaching'&&innerWidth>=1280?innerHeight*.74:100
 if(stage.height<floor||stage.width<innerWidth*.3)report(base.querySelector('.l12-playground'),'stage',stage)
 const controls=Array.from(base.querySelectorAll('button,input,textarea,select'))
 for(const el of controls){
  const b=el.getBoundingClientRect();if(!b.width||!b.height||el.disabled||getComputedStyle(el).visibility==='hidden'||el.closest('[hidden],.l12-scroll,.l12-solution'))continue
  const scrolls=[];let node=el.parentElement,clip={...viewport}
  for(;node&&node!==base;node=node.parentElement){
    const style=getComputedStyle(node),sx=style.overflowX,sy=style.overflowY
    if(sx==='visible'&&sy==='visible')continue
    const r=node.getBoundingClientRect(),scrollX=sx==='auto'||sx==='scroll',scrollY=sy==='auto'||sy==='scroll'
    if(scrollX&&node.scrollWidth>node.clientWidth)scrolls.push('x')
    if(scrollY&&node.scrollHeight>node.clientHeight)scrolls.push('y')
    if(sx!=='visible'){clip.x=Math.max(clip.x,r.left);clip.r=Math.min(clip.r,r.right)}
    if(sy!=='visible'){clip.y=Math.max(clip.y,r.top);clip.b=Math.min(clip.b,r.bottom)}
  }
  const x=b.x+b.width/2,y=b.y+b.height/2
  if(!scrolls.includes('x')&&(b.left<clip.x-2||b.right>clip.r+2))report(el,'side',b)
  if(!scrolls.includes('y')&&(b.top<clip.y-2||b.bottom>clip.b+2))report(el,'vertical',b)
  if(x<clip.x||x>clip.r||y<clip.y||y>clip.b)continue
  const hit=document.elementFromPoint(x,y)
  if(hit&&!el.contains(hit)&&!hit.contains(el)&&!el.closest('.r12-points')&&!el.matches('input[type=range]'))report(el,'covered',b,hit)
  if(phase==='teaching'&&innerHeight>350&&b.height<39.8&&!el.closest('.l12-axis'))report(el,'small',b)
  if(b.width<15||b.height<14)report(el,'thin',b)
 }
 return notes
}
async function exercise({p,run,wait,nav,loc,catalog,out,numbers}){
 p.setDefaultTimeout(17000)
 const rows=[],issues=[]
 const entries=all?catalog.filter(c=>c.id.includes('-')&&/^(physics|bio|math|chem|english|geo|geoPlus)-\d+$/.test(c.id)).map(c=>c.id):process.env.PICK?.split(',')||samples
 const choices=entries.map(id=>catalog.find(c=>c.id===id));assert.ok(choices.every(Boolean));if(all)assert.equal(choices.length,294)
 function report(){
  numbers.pages=rows.length;numbers.findings=issues.length;numbers.groups={}
  for(const {phase,type}of issues)numbers.groups[phase+'-'+type]=(numbers.groups[phase+'-'+type]||0)+1
  fs.writeFileSync(path.join(out,'layout.json'),JSON.stringify({rows,issues},null,2))
 }
 for(const [width,height]of widthList){
  await run('layout-'+width,async()=>{
    await p.setViewportSize({width,height});await nav('courses');let n=0
    for(const {id,title} of choices){
      await loc('[data-o12-search]').fill(title);await loc(`[data-study="${id}"]`).evaluate(b=>b.click());await wait('#lesson12 .l12-live')
      for(const phase of ['prepare','teaching']){
        if(phase==='teaching')await p.evaluate(()=>document.querySelector('.l12-header [data-act=focus]').click())
        const notes=await p.evaluate(async({phase,script})=>{await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));return window.layoutProbe(phase)},{phase})
        rows.push({width,height,phase,id,count:notes.length});issues.push(...notes.map(item=>({width,height,phase,idCourse:id,...item})))
      }
      await p.evaluate(()=>document.querySelector('#lesson12 .l12-header [data-act=close]').click());if(++n%25===0){report();console.log(width,n,'issues',issues.length)}
    }
    report()
  })
 }
 report();if(!reportOnly)assert.deepEqual(issues.slice(0,4),[])
}
offlineSuite(process.env.LAYOUT_DIR||(flat?'bounds-flat':'bounds'),async api=>{await api.p.addInitScript('window.layoutProbe='+probe.toString());await exercise(api)},{flat}).catch(e=>{console.error(e);process.exitCode=1})
