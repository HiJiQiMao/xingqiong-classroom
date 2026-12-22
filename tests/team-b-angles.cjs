// Sweep real camera poses, independently of the ordinary time/slider sweep.
// Optional --until=HH:MM or YYYY-MM-DDTHH:MM keeps rotating at low duty until that local time.
const {load,planet}=require('./team-b-gallery.cjs')
const assert=require('node:assert/strict')
const {performance}=require('node:perf_hooks')
const fs=require('node:fs')
async function run(){
  const {createCanvas}=require('@napi-rs/canvas'),globe=await planet()
  const groups=['math','chem','geoPlus'],scenes=groups.flatMap(key=>load(key).draw.spatial.map(index=>[key,index]))
  const deadline=process.argv.find(s=>s.startsWith('--until='))?.slice(8)
  const end=deadline===undefined?null:require('./team-b-time.cjs')(deadline)
  const original=groups.map(key=>fs.statSync(`public/subjects/${key}.js`).mtimeMs)
  const surface=createCanvas(900,520),ctx=surface.getContext('2d'),fillText=ctx.fillText
  const errors=new Set(),counts={math:0,chem:0,geoPlus:0},times=[],seen=new Map()
  let step=0,total=0,label='',next=Date.now()+1200000
  function warn(text){
    if(!errors.has(text)&&errors.size<14)console.error(`${label}: ${text}`)
    errors.add(text);process.exitCode=1
  }
  ctx.fillText=function(text,x,y){
    const m=ctx.measureText(text)
    if(x-m.actualBoundingBoxLeft<-.5||x+m.actualBoundingBoxRight>900.5||y-m.actualBoundingBoxAscent<-.5||y+m.actualBoundingBoxDescent>520.5)warn(`out of bounds ${text}`)
    return fillText.apply(ctx,arguments)
  }
  const report=()=>{
    times.sort((a,b)=>a-b)
    console.log(JSON.stringify({at:new Date().toLocaleTimeString('en-GB'),scenes:scenes.length,total,counts,issues:errors.size,msP95:+(times[Math.floor(times.length*.95)]||0).toFixed(2),rss:Math.round(process.memoryUsage().rss/1048576)}));times.length=0
  }
  do{
    const yaw=step*2.39996%(Math.PI*2),pitch=[-.6,-.45,-.2,0,.32,.56,.75][step%7]
    for(const [key,i] of scenes){
      label=`${key}[${i}] step=${step}, camera=${yaw},${pitch}`
      const t=step<2?.67:step%9<3?[0,.5,1][step%9]:((i*79+step*37)%1001)/1000
      const pose=step<2?0:step
      const view={targets:[],globe,yaw,pitch,gap:pose%4?.32:0,open:pose%11/10,frame:true,section:pose%3===2,cuts:true,layers:pose%9/8,symbols:pose%3!==1,packed:pose%4===3,variant:!!(pose%2),pair:[1,2],grid:pose%5!==4,light:pose%6!==3,clouds:pose%7!==5}
      try{
        const start=performance.now();ctx.reset();ctx.save()
        const message=load(key).draw(ctx,i,t,pose*.164,view);ctx.restore()
        assert(message&&!/undefined|NaN|Infinity/.test(message))
        let ink=0,fingerprint=0
        // Orange water layers have high red values. Measure all channels and span the full model.
        for(let y=110;y<=390;y+=28){
          const roi=ctx.getImageData(105,y,400,8).data
          for(let k=0;k<roi.length;k+=4){
            if(Math.min(roi[k],roi[k+1],roi[k+2])<199&&roi[k+3]>0)ink++
            fingerprint=(Math.imul(fingerprint,31)+roi[k]+roi[k+1])|0
          }
        }
        if(ink<48)warn(`empty model ${key}/${i}`)
        if(step<2){
          const pixels=ctx.getImageData(18,70,568,355).data
          fingerprint=0;for(let k=0;k<pixels.length;k+=28)fingerprint=(Math.imul(fingerprint,31)+pixels[k]+pixels[k+1])|0
        }
        if(!step)seen.set(key+i,fingerprint)
        if(step===1&&seen.get(key+i)===fingerprint)warn(`camera has no effect ${key}/${i}`)
        for(const p of view.targets)if(p.kind==='atom'&&!(p.x-p.r>=0&&p.y-p.r>=52&&p.x+p.r<=606&&p.y+p.r<=435))warn(`atom clips ${key}/${i} ${p.id}`)
        times.push(performance.now()-start);counts[key]++;total++
      }catch(e){warn(e.message)}
      if(deadline)await new Promise(resolve=>setTimeout(resolve,Math.max(1,Math.min(495,end-Date.now()))))
    }
    await new Promise(resolve=>setImmediate(resolve))
    step++
    if(Date.now()>=next){report();next=Date.now()+1200000}
  }while(deadline?Date.now()<end:step<63)
  report()
  for(const [j,key] of groups.entries())if(fs.statSync(`public/subjects/${key}.js`).mtimeMs!==original[j])console.log('Initial revision sampled, file updated since start:',key)
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
