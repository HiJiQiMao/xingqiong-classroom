import * as T from 'three'
import {surface,mount,tau} from '../kit.js'
import {rand} from '../../state.js'

// Cut a continuous deck into bevelled, individually shaded planks. The grain
// atlas is intentionally free of contact shadows. They belong to the jetty,
// not to the timber, and therefore remain fixed when a board is turned over.
function timber(){
 const atlas=surface(1024,1024,(c,w,h)=>{
  c.fillStyle='#644c3b';c.fillRect(0,0,w,h)
  for(let row=0;row<16;row++){
   const top=row*64,t=rand(61*row+37)
   c.fillStyle='rgb('+(129+39*t)+','+(101+35*t)+','+(80+29*t)+')'
   c.fillRect(0,top,w,64)
   // The end grain continues under the handrail. A knot disturbs the fibres
   // locally without adding a tiling decal or another draw call.
   const knot=135+745*rand(219+row*119)
   c.save();c.beginPath();c.rect(0,top,w,64);c.clip()
   for(let i=0;i<232;i++){
    const seed=row*232+i
    const x=rand(639.73*seed)*1220-178,y=top+rand(seed*17.46)*65
    const len=42+rand(seed*8.127)*324
    c.strokeStyle=i%3?'#59391c35':'#faeccb49'
    c.lineWidth=.29+rand(138.55*seed)*1.02
    c.beginPath();c.moveTo(x,y)
    c.quadraticCurveTo(x+len*.48,y+5*(rand(seed*.461)-.5),x+len,y+Math.sin(seed)*2)
    c.stroke()
   }
   if(row%3!==0){
    for(let j=8;j>0;j--){
     c.strokeStyle=j%2?'#6542255b':'#ffe4b739'
     c.beginPath();c.ellipse(knot,top+27,4.81*j,.88*j,.013*row,0,tau);c.stroke()
    }
   }
   c.restore()
   for(const n of [0,1,2,3,4]){
    const x=31+n*(w-62)/4
    for(const p of [14,50]){
     const y=top+p
     c.fillStyle='#593d27';c.beginPath();c.arc(x,y,2.91,0,tau);c.fill()
     c.fillStyle='#c4c3b3';c.beginPath();c.arc(x,y-.35,2.11,0,tau);c.fill()
     c.fillStyle='#5f6769';c.fillRect(x-1.61,y-.7,3.22,.88)
    }
   }
  }
 })
 atlas.anisotropy=8
 return atlas
}

export function walkway(g,b,width,length,light){
 const map=timber(),verts=[],uv=[],tri=[],colors=[],pools=[]
 const count=Math.ceil(length/.302),pitch=length/count
 const columns=[-1,-.945,-.9,-.83,-.69,-.55,-.315,0,.315,.55,.69,.83,.9,.945,1]
 const n=columns.length
 const spacing=length/Math.ceil(length/2.02)
 const stop=spacing*9.5
 for(let j=0;j<count;j++){
  const tint=.84+.295*rand(j*13.951)
  const tile=(7*j+Math.floor(j/7)*3)%16,reverse=j%3===2
  const start=verts.length/3
  const a=pitch*j+.0047,d=(j+1)*pitch-.0047
  // Six edge rings, unlit recess and a 4 mm eased corner on each side.
  const row=[[a,-.068,.19,0],[a,-.006,.45,0],[a+.006,-.001,1.08,.025],
   [d-.006,-.001,1,.975],[d,-.006,.54,1],[d,-.068,.22,1]]
  for(let k=0;k<row.length;k++){
   const [z,y,edge,v]=row[k]
   const nearest=z-spacing*2*Math.round(z/(2*spacing))
   for(let i=0;i<n;i++){
    const f=columns[i],x=f*width*.5
    const dx=Math.abs(x)-2.45
    // Contact shade under the bench, rescue board and handrail posts.
    const feet=Math.exp(-((x-(x<0?-2.18:2.27))**2*6+(z-stop)**2*(x<0?2.14:.72)))
    const rail=Math.exp(-(dx*dx*12+nearest*nearest*6))
    const dark=edge*tint*(1-.28*Math.abs(f)**9-.267*feet-.32*rail)
    verts.push(x,y,z);colors.push(dark,dark,dark)
    uv.push(.5+(reverse?-.5:.5)*f,1-(tile+.017+v*.966)/16)
    pools.push(Math.exp(-(dx*dx*.94+nearest*nearest*.89)))
    if(i&&k){
     const v0=start+(k-1)*n+i-1
     tri.push(v0,v0+n,v0+1,v0+1,v0+n,v0+n+1)
    }
   }
  }
 }
 const deck=new T.BufferGeometry()
 deck.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 deck.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 deck.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 deck.setAttribute('lamp',new T.Float32BufferAttribute(pools,1))
 deck.setIndex(tri);deck.computeVertexNormals()
 const material=b.paint(0xfffdf8,.055,.702,{map,vertexColors:true,bumpMap:map,bumpScale:.008})
 material.customProgramCacheKey=()=> 'boardwalk-lamps-1'
 material.onBeforeCompile=shader=>{
  shader.uniforms.nightfall=light
  shader.vertexShader='attribute float lamp; varying float pool;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pool=lamp;')
  shader.fragmentShader='uniform float nightfall; varying float pool;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight+=diffuseColor.rgb*vec3(.79,.494,.237)*pool*nightfall;
   #include <opaque_fragment>
  `)
 }
 // One static mesh for the entire cut surface. No per-frame geometry churn.
 const paving=mount(g,deck,material,0,0,0,false)
 paving.receiveShadow=true
}
