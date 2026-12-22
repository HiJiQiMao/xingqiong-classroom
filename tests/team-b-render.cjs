// Offline counterpart to team-b-canvas.cjs, no browser or network needed.
// Optional host tool: @napi-rs/canvas. Usage: node tests/team-b-render.cjs chem --preview
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm')
const groups = ['chem','geoPlus','math','english']
function audit(name, preview, sweep) {
  if (!groups.includes(name)) throw Error('Unknown subject')
  const {createCanvas} = require('@napi-rs/canvas')
  const source = fs.readFileSync(`public/subjects/${name}.js`,'utf8')
  let course
  vm.runInNewContext(source,{window:{OrbitSubject:(key,rows,draw)=>{course={key,rows,draw}}}},{timeout:3000})
  const {key,rows,draw}=course
  if(key!==name)throw Error('Mismatched registration')
  const canvas=createCanvas(900,520),c=canvas.getContext('2d'),sheet=createCanvas(1575,910),sc=sheet.getContext('2d')
  const original=c.fillText,problems=new Set()
  let rects,id,calls=0
  c.fillText=function(str,x,y){
    const m=c.measureText(str), l=x-m.actualBoundingBoxLeft,r=x+m.actualBoundingBoxRight,u=y-m.actualBoundingBoxAscent,b=y+m.actualBoundingBoxDescent
    if(!(l>=-1&&r<=901&&u>=-1&&b<=521))problems.add(`${id}: outside ${str}`)
    for(const a of rects)if(Math.min(r,a.r)-Math.max(l,a.l)>4 && Math.min(b,a.b)-Math.max(u,a.u)>4)problems.add(`${id}: overlap ${a.str} / ${str}`)
    rects.push({str,l,r,u,b});return original.apply(c,arguments)
  }
  const positions=[0,.125,.25,.375,.5,.625,.75,.875,1]
  const frames=[0,2.25,7].flatMap(phase=>positions.map(t=>[t,phase]))
  if(sweep)for(let j=0;j<=100;j++)frames.push([j/100,j/7])
  if(sweep&&name==='math')for(let j=0;j<=100;j++)frames.push([j/100,j/9,{variant:true}])
  for(let i=0;i<rows.length;i++){
    id=`${name}[${i}]`
    const states=new Set(),images=new Set()
    for(const [t,phase,view] of frames){
      c.reset();rects=[];calls++
      c.save();states.add(draw(c,i,t,phase,view));c.restore()
      if(!phase&&[0,.5,1].includes(t))images.add(canvas.toBuffer('image/jpeg',55).toString('base64'))
      if(preview&&phase===2.25&&t===[.75,.5,1][i%3])sc.drawImage(canvas,(i%5)*315,Math.floor(i%25/5)*182,315,182)
    }
    if(states.size<2||images.size<2)problems.add(`${id}: no change`)
    if(preview&&(i%25===24||i===rows.length-1)){
      const file=path.join(process.env.ORBIT_PREVIEW_DIR||require('node:os').tmpdir(),`team-b-${name}-sheet-${Math.floor(i/25)}.png`)
      fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,sheet.toBuffer('image/png')); console.log(file);sc.clearRect(0,0,1575,910)
    }
  }
  console.log(`${key}: ${rows.length} lessons, ${calls} frames, ${problems.size} issues`)
  if(problems.size){console.error([...problems].slice(0,30).join('\n'));process.exitCode=1}
}
if(!process.env.NODE_TEST_CONTEXT && require.main===module){
  const args=process.argv.slice(2).filter(a=>a!=='--preview'&&a!=='--sweep')
  for(const name of args.length ? args : groups)audit(name,process.argv.includes('--preview'),process.argv.includes('--sweep'))
}
