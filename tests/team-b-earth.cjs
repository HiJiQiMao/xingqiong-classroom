// Validate the texture renderer independently from atmospheric graphics and browser UI.
const {planet}=require('./team-b-gallery.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
async function verify(){
  const {createCanvas}=require('@napi-rs/canvas'),window={}
  vm.runInNewContext(fs.readFileSync('docs/team-b-earth.js','utf8'),{window,Math})
  const texture=(w,color)=>{const image=createCanvas(w,w/2),c=image.getContext('2d');c.fillStyle=color;c.fillRect(0,0,w,w/2);return image}
  const reference=window.OrbitEarth.sampler(texture(256,'#bcbcbc'),texture(128,'black'),texture(128,'black'),createCanvas)
  const ctx=createCanvas(160,160).getContext('2d')
  const sunAt=105*Math.PI/180
  function measure(heading,solarLongitude,latitude,pitch){
    reference(ctx,{cx:80,cy:80,r:80,heading,solarLongitude,latitude,pitch,illumination:true,clouds:false})
    return ctx.getImageData(80,80,1,1).data[0]
  }
  assert(measure(sunAt,sunAt,0,0)>210)
  assert(measure(sunAt,0,0,0)<20)
  assert(measure(sunAt+2*Math.PI,sunAt,.67,.67)>210)
  assert(measure(sunAt+Math.PI,sunAt,0,0)<20)
  // Compare odd and even centres, poles, hemisphere changes and full-turn wrap.
  const paintPattern=(size)=>{
    const image=createCanvas(size,size/2),g=image.getContext('2d')
    for(let x=0;x<size;x++)for(let y=0;y<size/2;y++){
      g.fillStyle=`rgb(${(x*13+y*3)%256},${y*11%256},${x*7%256})`;g.fillRect(x,y,1,1)
    }
    return image
  }
  const world=paintPattern(96),blank=texture(48,'black'),synthetic=window.OrbitEarth.sampler(world,blank,blank,createCanvas)
  const source=world.getContext('2d').getImageData(0,0,96,48).data
  for(const edge of [75,96]){
    const canvas=createCanvas(edge,edge),c=canvas.getContext('2d')
    for(const angle of [-1.2,-.27,0,.37,1.44]){
      const heading=1.237,pitch=angle,sp=Math.sin(pitch),cp=Math.cos(pitch)
      synthetic(c,{cx:edge/2,cy:edge/2,r:edge/2,heading,pitch,latitude:0,clouds:false,illumination:false})
      const raw=c.getImageData(0,0,edge,edge).data
      for(let j=0;j<edge;j+=2)for(let k=0;k<edge;k+=2){
        const u=(k+.5)*2/edge-1,v=1-(j+.5)*2/edge,z2=1-u*u-v*v,idx=(j*edge+k)*4
        if(z2<0){assert.equal(raw[idx+3],0);continue}
        const w=Math.fround(Math.sqrt(z2)),phi=Math.asin(Math.max(-1,Math.min(1,w*sp+v*cp)))
        const lon=Math.fround((.5+Math.atan2(u,w*cp-v*sp)/(2*Math.PI))*96)
        const X=Math.floor(lon+heading/(2*Math.PI)*96)%96,Y=Math.min(47,Math.max(0,Math.floor((.5-phi/Math.PI)*48)))
        const rim=Math.fround((1-Math.sqrt(z2))**3)
        for(let channel=0;channel<3;channel++){
          const wanted=source[4*(Y*96+X)+channel]*1.12+rim*[62,113,152][channel]
          assert(Math.abs(raw[idx+channel]-Math.min(wanted,255))<.501,`pixel mismatch ${edge} (${k},${j})`)
        }
      }
    }
  }
  const globe=await planet()
  if(process.env.ORBIT_BASE_GLOBE){
    const {loadImage}=require('@napi-rs/canvas'),before={}
    vm.runInNewContext(fs.readFileSync(process.env.ORBIT_BASE_GLOBE,'utf8'),{window:before,Math})
    const images=await Promise.all(['earth','2k_earth_nightmap','2k_earth_clouds'].map(name=>loadImage('public/textures6/'+name+'.webp')))
    const baseline=before.OrbitEarth.sampler(...images,createCanvas)
    let compared=0,changed=0,max=0
    const readings=[[],[]]
    for(const edge of [104,197,343,344,421,688]){
      const contexts=[0,1].map(()=>createCanvas(edge,edge).getContext('2d'))
      for(let i=0;i<17;i++){
        const opts={cx:edge/2,cy:edge/2,r:edge/2,heading:[0,.2,Math.PI,sunAt,2*Math.PI,-3.85][i%6],pitch:[0,.12,-.5,-.13,.7,1.31][i%6],latitude:.38*Math.sin(i),solarLongitude:sunAt,illumination:i%5!==4,clouds:i%3!==1}
        const result=[baseline,globe].map((renderer,j)=>{
          const c=contexts[j],start=performance.now();renderer(c,opts)
          if(edge===688&&i>0)readings[j].push(performance.now()-start)
          return c.getImageData(0,0,edge,edge).data
        })
        for(let k=0;k<result[0].length;k++){
          const d=Math.abs(result[0][k]-result[1][k]);if(d){changed++;max=Math.max(max,d)}
        }
        compared+=edge*edge
      }
    }
    console.log({compared,changed,max,tiltMedian:readings.map(list=>list.sort((a,b)=>a-b)[8].toFixed(2))});assert.equal(changed,0)
  }
  for(const d of [1,2]){
    const canvas=createCanvas(900*d,520*d),c=canvas.getContext('2d');c.scale(d,d)
    for(const mode of ['turn','tilt','season']){
      const times=[]
      for(let i=0;i<26;i++){
        const start=performance.now()
        globe(c,{cx:300,cy:250,r:172,heading:mode==='turn'?i*.11:.7,pitch:mode==='tilt'?i*.02:.6,latitude:mode==='season'?i*.02:.23,solarLongitude:sunAt,illumination:true,clouds:true})
        times.push(performance.now()-start)
      }
      times.sort((a,b)=>a-b);console.log(mode,d,'median',times[13].toFixed(1),'p95',times[24].toFixed(1),'ms')
    }
  }
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)verify().catch(e=>{console.error(e);process.exitCode=1})
