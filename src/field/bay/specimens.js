import * as T from 'three'
import {epidermis} from './epidermis.js'
import {part,V,white,ice,ink,blue,marine,black,orange,steel,cyan,red,yellow,brass,pebble,pi,tau,cos,sin,surface,mount,outline} from './kit.js'
import {bench,handle,meter} from './machine.js'
import {rand,bound} from '../state.js'

export function chemistry(root,b){
 const {softbox,post,tube,ring,box,ball,pipe}=b
 const g=part(root,9.5,0,-.42)
 bench(g,b,6.21,'降温结晶台','04')
 const tray=part(g,0,0,.21)
 softbox(tray,[0,2.168,0],[3.26,.526,2.45],0xf1efdf)
 box(tray,[0,2.189,1.192],[3.105,.375,.158],marine)
 const display=meter(b,tray,[.05,2.216,1.283],1.2,.467,'COOLING   /   %')
 for(const s of [-1,1]){
  const x=1.04*s
  tube(tray,[x,2.188,1.198],[x,2.188,1.385],.151,steel,'metal',28)
  tube(tray,[x,2.188,1.382],[x,2.188,1.424],.124,ink)
  box(tray,[x,2.231,1.434],[.014,.132,.02],white)
  for(let i=0;i<11;i++){
   const a=-.66+4.43*i/10
   box(tray,[x+.178*cos(a),2.188+.178*sin(a),1.286],[.037,.017,.018],ice,[0,0,a])
  }
 }
 const top=2.617
 post(tray,0,0,2.395,top,1.231,ink,'metal',64)
 post(tray,0,0,top,top+.014,1.112,0x164269,'satin',64)
 ring(tray,[0,top-.034,0],1.16,.033,steel)
 ring(tray,[0,top+.007,0],1.06,.039,0x7edfff,null,'light')
 const beaker=mount(tray,new T.CylinderGeometry(1.09,1.044,1.828,80,1,true),outline(0x8accff,.18),0,top+.914,0,false)
 beaker.material.forceSinglePass=true
 const liquid=mount(tray,new T.CylinderGeometry(1.064,1.033,1.366,64),outline(0x18c8ff,.123),0,top+.693,0,false)
 liquid.material.forceSinglePass=true
 for(const [j,y] of [top+.02,top+.085,top+1.367,top+1.831].entries())
  ring(tray,[0,y,0],j===3?1.092:1.057,j===3?.033:.014,j>1?0x98faff:steel,null,j===2?'light':'metal',72)
 for(let j=0;j<26;j++){
  const a=.794,x=sin(a)*(1.052+j*.0018),z=cos(a)*(1.052+j*.0018)
  box(tray,[x,top+.138+.061*j,z],[j%5===0?.217:.077,.012,.02],0xf0fcff,[0,a,0],'light')
 }
 for(const s of [-1,1]){
  const x=2.276*s
  post(tray,x,-.34,1.888,2.064,.459,black)
  post(tray,x,-.34,2.063,4.16,.33,0x15859d,'metal',32)
  for(const y of [2.235,3.848,4.07])post(tray,x,-.34,y,y+.067,.373,steel)
  post(tray,x,-.34,4.155,4.266,.406,orange)
  for(let j=0;j<14;j++)ring(tray,[x,2.491+j*.089,-.34],.349,.024,steel,null,'metal',24)
  pipe(tray,[[x,4.237,-.34],[x,4.502,-.34],[x-.172*s,4.694,-.433],[s*1.475,4.69,-.68],[s*1.322,4.183,-.562],[s*1.32,2.363,-.377]],.058,brass)
  handle(b,tray,[x,2.265,.186],.196)
  pipe(tray,[[x,2.11,-.523],[x*.975,2.186,-1.096],[.43*s,2.138,-1.274]],.076,blue,'satin')
 }
 post(tray,-1.456,-1.299,1.91,4.926,.064,steel)
 tube(tray,[-1.456,4.906,-1.299],[0,4.906,-.07],.054,steel)
 post(tray,0,-.07,4.649,5.199,.139,blue);post(tray,0,-.07,4.386,4.658,.033,steel)
 const rotor=part(tray,0,4.487,-.07)
 for(let i=0;i<4;i++)box(rotor,[0,0,0],[.455,.063,.069],steel,[0,i*pi/4,0])
 // Facets are truly radial in 3D, varying in tessellation and orientation.
 const profile=[[0,0],[1,.05],[.87,.84],[.34,.973],[0,1]].map(([x,y])=>new T.Vector2(x,y))
 const src=new T.LatheGeometry(profile,5)
 const facets=src.toNonIndexed();src.dispose();facets.computeVertexNormals()
 const count=207,tint=new T.Color()
 const crystals=new T.InstancedMesh(facets,new T.MeshPhysicalMaterial({color:0xc4edff,clearcoat:1,clearcoatRoughness:.026,roughness:.16,envMapIntensity:1.33,metalness:.49,flatShading:true}),count)
 crystals.frustumCulled=false;tray.add(crystals)
 const sample=new T.Object3D()
 for(let i=0;i<count;i++)crystals.setColorAt(i,tint.setHSL(.523+rand(i*71)*.08,.538,.54+rand(i+5)*.436))
 const faces=Array.from({length:count},(_,i)=>{
  const a=rand(i*37)*tau,r=i<24?.268*rand(i+82):.866*Math.sqrt(rand(i+26))
  const h=i<8?1.25-rand(i+41)*.44:(1.019-r*.85)*(.234+.981*rand(i*5+32)**1.7)
  return {x:cos(a)*r,z:sin(a)*r,spin:rand(i+3)*tau,tilt:(i%7===0?.85:.52)*rand(i+73),h,r:.018+.063*h*rand(i+11),start:i<8?.018:rand(i+744)*.67+.14}
 })
 const specks=new T.InstancedMesh(new T.IcosahedronGeometry(1),b.paint(0xe9ffff,.35,.16),95)
 specks.frustumCulled=false;tray.add(specks)
 let was
 return {root:g,step({t},time){
  rotor.rotation.y=time*1.826
  if(t!==was){
   display(Math.round(100*t)+' %');was=t
   let n=0
   for(const f of faces){
    const k=bound((t-f.start)/(1-f.start));if(k<.002)continue
    sample.position.set(f.x,top+.016,f.z);sample.rotation.set(0,f.spin,f.tilt,'YXZ')
    const r=f.r*Math.sqrt(k)
    sample.scale.set(r,f.h*k**.64,r);sample.updateMatrix();crystals.setMatrixAt(n++,sample.matrix)
   }
   crystals.count=n;crystals.instanceMatrix.needsUpdate=true
  }
  specks.visible=t>.026&&t<.97
  if(specks.visible){
   for(let i=0;i<95;i++){
    const y=(rand(i+10)+time*.092)%1,r=.963*rand(i+27),a=i*127+time*.57
    sample.position.set(cos(a)*r,top+1.31-1.25*y,sin(a)*r)
    sample.scale.setScalar(.009+.017*rand(43*i));sample.rotation.set(a,time,i)
    sample.updateMatrix();specks.setMatrixAt(i,sample.matrix)
   }
   specks.instanceMatrix.needsUpdate=true
  }
 }}
}

export function microscope(root,b){
 const g=part(root,2.89,0,-.31)
 const {softbox,post,tube,ring,box,ball,pipe,shade,print}=b
 bench(g,b,5.36,'显微观察台','03')
 const scope=part(g)
 shade(scope,[0,1.89,0],4,3)
 softbox(scope,[0,2.021,.026],[2.048,.269,1.989],white)
 softbox(scope,[0,1.988,.031],[2.099,.106,2.061],ink)
 post(scope,0,.183,2.094,2.42,.474,black)
 post(scope,0,.183,2.416,2.539,.406,steel)
 post(scope,0,.183,2.535,2.628,.361,0xbcffff,'light')
 const stand=new T.Shape()
 stand.moveTo(-.18,2.017);stand.lineTo(-.73,2.017);stand.lineTo(-1.03,2.789)
 stand.quadraticCurveTo(-1.556,3.97,-.47,4.39);stand.lineTo(.079,4.44);stand.lineTo(.083,4.043)
 stand.quadraticCurveTo(-.839,4.011,-.572,3.11);stand.lineTo(-.18,2.017)
 const arm=mount(scope,new T.ExtrudeGeometry(stand,{depth:.53,bevelSegments:3,bevelSize:.061,bevelThickness:.05,curveSegments:20}),b.paint(0xe4edf3,.21,.285))
 arm.rotation.y=-pi/2;arm.position.x=.265
 for(const s of [-1,1]){
  tube(scope,[s*.27,3.029,-.79],[s*.651,3.029,-.79],.345,ink,'satin',44)
  tube(scope,[s*.651,3.029,-.79],[s*.678,3.029,-.79],.29,steel)
  tube(scope,[s*.678,3.029,-.79],[s*.815,3.029,-.79],.183,black)
  for(let i=0;i<26;i++)box(scope,[s*.551,3.029+.343*sin(i*tau/26),-.79+.343*cos(i*tau/26)],[.187,.031,.022],0x34465b,[i*tau/26,0,0])
 }
 box(scope,[0,2.672,.082],[1.751,.154,1.33],ink)
 box(scope,[0,2.765,.07],[1.64,.046,1.16],0x44556a)
 box(scope,[0,2.804,.131],[1.347,.035,.552],0x92ffff,null,'glass')
 softbox(scope,[0,2.821,.129],[.55,.037,.385],0x9c1a89)
 for(const s of [-1,1])box(scope,[s*.58,2.842,.077],[.106,.042,.623],steel)
 post(scope,0,.128,3.713,4.364,.442,white,'satin',42)
 post(scope,0,.128,3.787,3.888,.445,blue)
 post(scope,0,.128,3.567,3.713,.46,ink,'metal',42)
 post(scope,0,.128,4.297,4.409,.361,black)
 for(const sx of [-1,1]){
  tube(scope,[sx*.137,4.297,.153],[sx*.259,4.842,.602],.163,white,'satin',26)
  tube(scope,[sx*.238,4.754,.532],[sx*.281,5.028,.733],.137,black,'metal',24)
  tube(scope,[sx*.275,4.988,.698],[sx*.287,5.079,.774],.185,ink,'satin',24)
  tube(scope,[sx*.287,5.079,.774],[sx*.29,5.092,.788],.142,0x135077,'metal',24)
 }
 const turret=part(scope,0,3.622,.127)
 for(let i=0;i<4;i++){
  const x=.279*cos(i*pi/2),z=.279*sin(i*pi/2)
  post(turret,x,z,-.368,-.061,.125,steel,'metal',24)
  post(turret,x,z,-.529,-.368,.097,black)
  post(turret,x,z,-.457,-.395,.104,[red,blue,cyan,yellow][i],'satin')
  post(turret,x,z,-.596,-.525,.082,steel)
 }
 for(let j=0;j<3;j++){
  const x=1.442+j*.43
  post(scope,x,.591,1.893,2.679,.183,[0x39a3c6,0xe1ab5e,0x904da9][j],'satin',28)
  post(scope,x,.591,2.676,2.763,.185,white)
  post(scope,x,.591,2.762,2.889,.148,marine)
  post(scope,x,.591,2.232,2.441,.188,ice)
 }
 const display=meter(b,scope,[-1.797,2.732,.346],1.18,.564,'SOLUTION   /   %')
 post(scope,-1.797,.25,1.88,2.652,.117,steel);post(scope,-1.797,.25,1.88,1.98,.49,black)
 const tissue=epidermis(g,b)
 let amount=0
 return {root:g,step(frame,time,selected,dt,instant){
  const target=selected&&frame.mode===1?1:0
  amount=instant?target:bound(amount+Math.sign(target-amount)*dt*1.46)
  turret.rotation.y=-frame.t*pi
  display(Math.round(frame.t*100)+' %')
  tissue(frame,time,amount*amount*(3-2*amount))
 }}
}
