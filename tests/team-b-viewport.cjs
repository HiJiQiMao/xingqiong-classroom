// Check that moving labels and marks fit inside the actual crop used by the narrow player.
const {load,planet}=require('./team-b-gallery.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
async function verify(){
  const {createCanvas}=require('@napi-rs/canvas'),globe=await planet()
  const template=fs.readFileSync('docs/team-b-preview.html','utf8')
  const crops=Object.fromEntries([...template.matchAll(/\b(model|picture|diagram)=\[([\d,]+)\]/g)].map(([,key,box])=>[key,box.split(',').map(Number)]))
  assert.equal(Object.keys(crops).length,3)
  const surface=createCanvas(900,520),ctx=surface.getContext('2d'),drawLabel=ctx.fillText
  let lesson,frame,labels,window,frames=0,checked=0
  const issues=new Map()
  function problem(reason){
    const id=`${lesson} ${reason}`
    if(!issues.has(id))issues.set(id,frame)
  }
  ctx.fillText=function(s,x,y){
    const m=ctx.measureText(s),left=x-m.actualBoundingBoxLeft,right=x+m.actualBoundingBoxRight,top=y-m.actualBoundingBoxAscent,bottom=y+m.actualBoundingBoxDescent
    const [a,b,w,h]=window
    if(right>a&&left<a+w&&bottom>b&&top<b+h){
      checked++
      if(left<a-.75||right>a+w+.75||top<b-.75||bottom>b+h+.75)problem(`partially visible: ${s} at ${Math.round(x)},${Math.round(y)}`)
      for(const r of labels)if(Math.min(right,r.right)-Math.max(left,r.left)>4&&Math.min(bottom,r.bottom)-Math.max(top,r.top)>4)problem(`collision: ${r.s} vs ${s}`)
      labels.push({s,left,right,top,bottom})
    }
    return drawLabel.apply(ctx,arguments)
  }
  const selection=process.argv.slice(2)
  for(const key of ['math','geoPlus','chem','english']){
    if(selection.length&&!selection.includes(key))continue
    const {rows,draw}=load(key)
    for(const i of rows.keys()){
      lesson=`${key}/${i}`
      window=key==='english'?crops.picture:key==='geoPlus'&&!draw.spatial.includes(i)?crops.diagram:crops.model
      const count=key==='geoPlus'&&i===2?151:key==='math'?45:19
      for(frame=0;frame<count;frame++){
        const t=(frame%19)/18,detail={},targets=[],phase=frame*.743
        const view={targets,detail,globe,clean:true,yaw:frame*2.399,pitch:-.6+(frame%7)*.22,section:!!(frame%2),variant:frame>18,probe:{lat:[-75,-30,0,23.44,30,75][frame%6],lon:35}}
        if(key==='geoPlus'&&i===2&&frame>18)Object.assign(view,{horizon:true,hour:(frame*.25)%24})
        if(key==='math')Object.assign(view,{inspect:[4,7,9].includes(i)&&frame>18,traceX:frame%15-7,arc:40+frame%12*10,dissection:frame%5*.25,open:frame%5*.25})
        if(key==='math'&&i===10)Object.assign(view,{measuring:!!(frame%2),mark:frame/44,wire:frame%3>0})
        if(key==='math'&&i===3&&frame>=19)Object.assign(view,{puzzle:true,round:frame%6,placed:frame%8,squares:true})
        if(key==='chem')Object.assign(view,{pole:frame%2?1:-1,scanned:7,referenceLines:true,pair:[1,2],cuts:true,gap:frame%6*.14})
        if(key==='english')Object.assign(view,{match:frame%2===0})
        ctx.reset();labels=[];ctx.save();const output=draw(ctx,i,t,phase,view);ctx.restore();frames++
        assert(output&&!/NaN|undefined|Infinity/.test(output))
        if(key!=='english')assert(detail.caption&&detail.metrics.length,lesson)
        if(!frame||frame%9===0){
          const roi=ctx.getImageData(...window).data
          let total=0
          for(let n=0;n<roi.length;n+=64)if(roi[n+3]&&Math.min(roi[n],roi[n+1],roi[n+2])<205)total++
          if(total<70)problem(`empty crop`)
        }
      }
    }
  }
  console.log(JSON.stringify({frames,checked,issues:issues.size}))
  if(issues.size){for(const [message,j] of [...issues].slice(0,18))console.error(message,'frame',j);process.exitCode=1}
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)verify().catch(e=>{console.error(e);process.exitCode=1})
