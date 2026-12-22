// The preview can skip drawing labels that are rendered as real text alongside the model.
// Compare that route to the original public 900×520 contract without resampling either one.
const assert=require('node:assert/strict'),fs=require('node:fs')
const {load,planet}=require('./team-b-gallery.cjs')
async function run(){
  const {createCanvas}=require('@napi-rs/canvas'),globe=await planet()
  const source=fs.readFileSync('docs/team-b-preview.html','utf8')
  const boxes=Object.fromEntries([...source.matchAll(/\b(model|diagram|picture)=\[([\d,]+)\]/g)].map(([,k,v])=>[k,v.split(',').map(Number)]))
  assert.equal(Object.keys(boxes).length,3)
  const context=createCanvas(900,520).getContext('2d'),errors=[]
  let checked=0,frames=0,differences=0
  for(const key of ['math','chem','geoPlus','english']){
    const {rows,draw}=load(key)
    for(const i of rows.keys()){
      const crop=key==='english'?boxes.picture:key==='geoPlus'&&!draw.spatial.includes(i)?boxes.diagram:boxes.model
      for(const [n,t] of [0,.25,.5,.75,1].entries()){
        const opts={clean:true,globe,frame:true,pair:[1,2],variant:n%2===1,step:n%4,yaw:.27*n,pitch:.12*n,hide:n===1,seeking:n===2,match:n===3,horizon:n===4,cuts:n%2===0,puzzle:key==='math'&&i===3&&n>=3,placed:n===4?7:2}
        const render=modelOnly=>{
          const detail={},targets=[]
          context.reset();context.save();const state=draw(context,i,t,t*6,{...opts,modelOnly,targets,detail});context.restore()
          return {state,detail,targets,pixels:Buffer.from(context.getImageData(...crop).data.buffer)}
        }
        const full=render(false),cropView=render(true),tag=`${key}/${i} @ ${t}`
        assert.deepEqual(full.detail,cropView.detail,tag+' metrics');assert.deepEqual(full.targets,cropView.targets,tag+' hits');assert.equal(full.state,cropView.state,tag+' status')
        if(!full.pixels.equals(cropView.pixels)){
          let count=0,left=900,right=0,top=520,bottom=0
          for(let k=0;k<full.pixels.length;k+=4){
            if(full.pixels.readUInt32LE(k)===cropView.pixels.readUInt32LE(k))continue
            const x=(k/4)%crop[2]+crop[0],y=Math.floor(k/4/crop[2])+crop[1]
            left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);count++
          }
          differences+=count;errors.push({tag,count,left,right,top,bottom})
        }
        checked+=full.pixels.length/4;frames++
      }
    }
  }
  console.log(JSON.stringify({frames,checked,differences,issues:errors.length}))
  if(errors.length){console.error(errors.slice(0,15));process.exitCode=1}
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
