// Low-duty offline soak test. Re-read a module at lesson boundaries to include edits.
// --until=09:00 today, or specify YYYY-MM-DDTHH:MM for a different local date.
const fs=require('node:fs'),vm=require('node:vm')
const assert=require('node:assert/strict')
const {performance}=require('node:perf_hooks')
function start(){
  const {createCanvas}=require('@napi-rs/canvas')
  const target=process.argv.find(x=>x.startsWith('--until='))?.slice(8)
  const finish=target===undefined?new Date(Date.now()+60000):require('./team-b-time.cjs')(target)
  const sizes={math:12,chem:100,geoPlus:15,english:20},catalog=[]
  for(let i=0;i<100;i++)for(const [k,n] of Object.entries(sizes))if(i<n)catalog.push([k,i])
  const groups={},times=[],counts={math:0,chem:0,geoPlus:0,english:0}
  const canvas=createCanvas(900,520),ctx=canvas.getContext('2d')
  let cursor=0,frames=0,round=0,errors=0,updates=0,nextReport=Date.now()+600000,peak=0
  const original=ctx.fillText
  ctx.fillText=function(text,x,y){
    const m=ctx.measureText(text)
    assert(x-m.actualBoundingBoxLeft>=-1&&x+m.actualBoundingBoxRight<=901&&y-m.actualBoundingBoxAscent>=-1&&y+m.actualBoundingBoxDescent<=521,`out of bounds ${text}`)
    return original.apply(ctx,arguments)
  }
  function load(key){
    const path=`public/subjects/${key}.js`,stamp=fs.statSync(path).mtimeMs
    if(groups[key]?.stamp!==stamp){
      const tmp={}
      vm.runInNewContext(fs.readFileSync(path,'utf8'),{window:{OrbitSubject(name,rows,draw){assert.equal(name,key);assert.equal(rows.length,sizes[key]);Object.assign(tmp,{draw,stamp})}}},{timeout:5000})
      if(groups[key])updates++
      groups[key]=tmp
    }
    return groups[key].draw
  }
  function report(){
    times.sort((a,b)=>a-b)
    console.log(JSON.stringify({at:new Date().toISOString(),frames,round,errors,updates,counts,msP95:+(times[Math.floor(times.length*.95)]||0).toFixed(2),rssMiB:Math.round(process.memoryUsage().rss/1048576),peakMiB:peak}))
    times.length=0
  }
  function sample(){
    const [name,index]=catalog[cursor]
    try{
      const draw=load(name),t=round%6<3?[0,.5,1][round%6]:((round*37+index*71)%1001)/1000
      const phase=round*2.23+index*.31,start=performance.now()
      ctx.reset();ctx.save()
      const state=draw(ctx,index,t,phase)
      ctx.restore();assert(typeof state==='string'&&state.trim()&&!/NaN|undefined|Infinity/.test(state))
      const p=ctx.getImageData(220,140,1,1).data;assert(p[3]>0,'blank frame')
      times.push(performance.now()-start);counts[name]++;frames++
    }catch(e){if(++errors<=12)console.error(new Date().toISOString(),name,index,round,e.message);process.exitCode=1}
    cursor=(cursor+1)%catalog.length;if(!cursor)round++
    peak=Math.max(peak,Math.round(process.memoryUsage().rss/1048576))
    if(Date.now()>=finish||errors>=12){report();return}
    if(Date.now()>=nextReport){report();nextReport=Date.now()+600000}
    setTimeout(sample,Math.min(350,Math.max(1,finish-Date.now())))
  }
  console.log('Local Canvas soak started',new Date().toString(),'until',finish.toString());sample()
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)start()
