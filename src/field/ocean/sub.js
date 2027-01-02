import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const pi=Math.PI,tau=2*pi
const axisX=new T.Vector3(1,0,0),axisY=new T.Vector3(0,1,0)

// One fixed assembly per paint, with the cutaway, impeller and liquid surfaces
// as separate moving parts. The viewport never needs one draw call per bolt.
function consolidate(group){
  const sets=new Map()
  for(const obj of [...group.children]){
    if(!obj.isMesh||obj.userData.dynamic)continue
    obj.updateMatrix()
    const geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone()
    geo.applyMatrix4(obj.matrix)
    if(!sets.has(obj.material))sets.set(obj.material,[])
    sets.get(obj.material).push(geo)
    group.remove(obj)
    obj.geometry.dispose()
  }
  for(const [mat,geos] of sets){
    const geo=mergeGeometries(geos)
    for(const g of geos)g.dispose()
    const obj=new T.Mesh(geo,mat)
    obj.castShadow=obj.receiveShadow=!mat.transparent&&!mat.isMeshBasicMaterial
    group.add(obj)
  }
}
export function submersible(water,modular=false){
  const root=new T.Group(),body=new T.Group(),outer=new T.Group(),inside=new T.Group(),prop=new T.Group()
  root.add(body,outer,inside,prop)
  // Retain the physical joints only for the walk-through lab. The normal
  // lesson can still batch the entire stationary hull by material.
  const aft=new T.Group(),bow=new T.Group(),lid=new T.Group(),keel=new T.Group()
  const sections=modular?[aft,bow,lid,keel]:[]
  if(modular)root.add(...sections)
  let assembly=body
  const paint=(color,roughness,metalness=.12)=>water(new T.MeshStandardMaterial({color,roughness,metalness}))
  const steel=paint(0xe0e6ec,.24,.83),graphite=paint(0x23374a,.29,.56),rubber=paint(0x101c24,.65,.04)
  const cream=paint(0xeff4ea,.3,.2),yellow=paint(0xffb31b,.29,.17),darkYellow=paint(0xc96b08,.37,.26)
  const orange=paint(0xec5215,.39),bronze=paint(0xc99a55,.28,.76),titanium=paint(0x74899a,.21,.79)
  const whiteLed=new T.MeshBasicMaterial({color:0xeaffff}),cyanLed=new T.MeshBasicMaterial({color:0x68f4ff})
  const redLed=new T.MeshBasicMaterial({color:0xff4d29})
  const blackGlass=water(new T.MeshPhysicalMaterial({color:0x021a24,roughness:.12,metalness:.25,clearcoat:1,clearcoatRoughness:.065,envMapIntensity:1.4}))
  const canopy=new T.MeshPhysicalMaterial({color:0x125578,metalness:.21,roughness:.09,transparent:true,opacity:.5,envMapIntensity:2.15,clearcoat:1,clearcoatRoughness:.06,depthWrite:false})
  function put(geometry,material,xyz,group=body){
    if(modular&&group===body)group=assembly
    const m=new T.Mesh(geometry,material);group.add(m);m.position.set(...xyz);return m
  }
  function plate(xyz,size,mat,r=.025,parent){
    return put(new RoundedBoxGeometry(...size,2,r),mat,xyz,parent)
  }
  function ball(xyz,dim,mat,parent,detail=28){
    const o=put(new T.SphereGeometry(1,detail,Math.ceil(detail*.6)),mat,xyz,parent)
    o.scale.set(...dim);return o
  }
  function tube(a,b,r,mat,parent,n=14){
    const from=new T.Vector3(...a),to=new T.Vector3(...b),center=from.clone().lerp(to,.5)
    const o=put(new T.CylinderGeometry(r,r,from.distanceTo(to),n),mat,center.toArray(),parent)
    o.quaternion.setFromUnitVectors(axisY,to.sub(from).normalize());return o
  }
  function arc(pts,r,mat,parent){
    const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
    return put(new T.TubeGeometry(curve,Math.max(12,pts.length*5),r,9,false),mat,[0,0,0],parent)
  }
  function ring(x,r,thick,mat,parent,axis='x',y=0,z=0){
    const o=put(new T.TorusGeometry(r,thick,10,64),mat,[x,y,z],parent)
    if(axis==='x')o.rotation.y=pi/2
    if(axis==='y')o.rotation.x=pi/2
    return o
  }
  function shell(radii,mat,parent){
    const points=radii.map(([x,r])=>new T.Vector2(r,x))
    const o=put(new T.LatheGeometry(points,80),mat,[0,0,0],parent)
    o.rotation.z=-pi/2;return o
  }
  function flange(x,r,diameter,count=24,parent=body){
    ring(x,r,.027,titanium,parent)
    for(let j=0;j<count;j++){
      const a=tau*(j+.5)/count
      tube([x-.041,r*Math.sin(a),r*Math.cos(a)],[x+.041,r*Math.sin(a),r*Math.cos(a)],diameter,steel,parent,6)
    }
  }
  // Main ceramic fairing, ribbed metal aft cowl and service hatches.
  assembly=aft
  shell([[-2.46,.055],[-2.42,.23],[-2.28,.49],[-2.17,.596],[-2.04,.683],[-1.81,.788],[-1.61,.861],[-1.45,.885],[-1.44,0]],cream)
  shell([[-1.48,.873],[-1.41,.89],[-1.12,.93],[-.63,.944],[.61,.944],[.97,.932],[1.19,.9],[1.27,.889]],yellow,outer)
  assembly=bow
  shell([[1.234,.001],[1.238,.894],[1.38,.882],[1.54,.835],[1.69,.75],[1.74,.695],[1.731,.001]],cream)
  for(const [x,r] of [[-2.31,.451],[-2.085,.667],[-1.54,.88],[-1.37,.902],[1.19,.905],[1.34,.895],[1.63,.786]]){assembly=x<0?aft:bow;ring(x,r,.021,rubber)}
  for(const [x,r] of [[-1.465,.899],[1.268,.913]]){assembly=x<0?aft:bow;ring(x,r,.059,graphite);flange(x,r+.042,.024,30)}
  for(const x of [-1.12,-.58,.55,1.016])ring(x,Math.abs(x)>.975?.934:.946,.006,darkYellow,outer)
  // Optical dome with two seats and a recessed navigation display.
  tube([1.724,0,0],[1.793,0,0],.713,graphite,body,74)
  ring(1.795,.675,.055,rubber);ring(1.795,.732,.023,steel);flange(1.806,.705,.021,28)
  const bubble=put(new T.SphereGeometry(.679,60,36,0,tau,0,pi*.5),canopy,[1.8,0,0])
  bubble.rotation.z=-pi/2;bubble.scale.y=1.06
  for(const side of [-1,1]){
    plate([1.835,-.025,side*.235],[.101,.585,.29],rubber,.05)
    plate([1.898,.189,side*.235],[.142,.197,.221],graphite,.048)
    plate([1.934,-.248,side*.24],[.366,.111,.307],graphite,.035)
    arc([[1.865,-.265,.429*side],[2.072,-.164,.417*side],[2.153,-.03,.287*side]],.018,steel)
    // Equipment saddle, search lamps and flexible cables.
    plate([1.397,-.478,side*.749],[.602,.302,.245],graphite,.071)
    tube([1.325,-.481,.786*side],[1.895,-.481,.786*side],.156,titanium,body,32)
    for(let j=0;j<5;j++)ring(1.51+j*.054,.156,.012,rubber,body,'x',-.481,side*.786)
    ring(1.89,.126,.038,graphite,body,'x',-.481,side*.786)
    tube([1.88,-.481,.786*side],[1.909,-.481,.786*side],.116,whiteLed,body,36)
    arc([[1.273,-.424,.731*side],[1.133,-.646,.877*side],[.876,-.851,.823*side],[.575,-.948,.552*side]],.028,rubber)
  }
  plate([2.118,-.21,0],[.183,.158,.66],rubber,.038)
  for(let i=-1;i<=1;i++)plate([2.16,-.123,.205*i],[.099,.015,.159],i===0?cyanLed:steel,.006)
  ring(1.894,.671,.015,titanium)
  // Paired side observation ports, fasteners and hull stencils.
  for(const side of [-1,1]){
    for(const x of [-.853,-.024,.795]){
      const y=.057
      tube([x,y,side*.858],[x,y,side*.988],.247,graphite,outer,40)
      ring(x,.226,.028,steel,outer,'z',y,.997*side)
      ring(x,.18,.028,rubber,outer,'z',y,1.009*side)
      ball([x,y,1.009*side],[.172,.172,.049],blackGlass,outer,36)
      for(let n=0;n<10;n++){
        const a=tau*n/10,u=x+Math.cos(a)*.229,v=y+Math.sin(a)*.229
        tube([u,v,side*1.019],[u,v,side*1.032],.0135,graphite,outer,6)
      }
    }
    const badge=document.createElement('canvas');badge.width=1024;badge.height=132
    const ctx=badge.getContext('2d')
    ctx.fillStyle='#172933';ctx.textAlign='center';ctx.font='bold 91px "Segoe UI",Arial';ctx.fillText('X Q   /   O C E A N    0 1',512,100)
    const decal=new T.CanvasTexture(badge);decal.colorSpace=T.SRGBColorSpace
    const mark=put(new T.PlaneGeometry(1.217,.163),new T.MeshBasicMaterial({map:decal,transparent:true,alphaTest:.4}),[-.01,.449,side*.848],outer)
    mark.rotation.order='YXZ';mark.rotation.y=side===1?0:pi;mark.rotation.x=-.498
    assembly=aft
    for(let i=0;i<6;i++){
      plate([-1.977+i*.058,.004,(.735+i*.022)*side],[.031,.313,.018],rubber,.009).rotation.z=-.245
    }
    for(const y of [-.12,.12])plate([-.056,-.462+y*.19,side*(.835+y*.112)],[1.96,.018,.014],graphite,.006,outer)
    // Curved safety rails on the crown.
    assembly=lid
    const z=.562*side
    arc([[-1.273,.685,z],[-1.158,.889,z],[-.949,.963,z],[.81,.963,z],[1.05,.881,z],[1.211,.66,z]],.026,steel)
    for(const x of [-.656,.322,.799])tube([x,.669,z],[x,.956,z],.019,graphite)
    assembly=keel
    const sz=side*.634
    plate([-.13,-1.296,sz],[3.837,.17,.184],graphite,.067)
    plate([-.13,-1.379,sz],[3.72,.061,.183],rubber,.025)
    tube([-1.938,-1.225,sz],[1.705,-1.225,sz],.048,steel)
    for(const x of [-1.39,1.19]){
      plate([x,-.96,side*.53],[.137,.611,.148],titanium,.028).rotation.x=-side*.34
      tube([x,-.66,side*.732],[x,-1.219,side*.653],.036,steel)
      plate([x,-1.224,sz],[.278,.109,.241],yellow,.018)
      tube([x,-1.224,sz],[x,-1.224,sz+.14*side],.032,rubber,body,6)
    }
  }
  // Overhead access hatch, periscope, marker beacon and antenna.
  assembly=lid
  plate([-.25,.872,0],[1.29,.27,.833],cream,.119)
  for(const [y,r,h,m] of [[1.018,.407,.07,graphite],[1.07,.35,.067,steel],[1.127,.329,.045,yellow]]){
    tube([-.33,y-h/2,0],[-.33,y+h/2,0],r,m,body,44)
  }
  for(const z of [-.091,.091])arc([[-.478,1.151,z],[-.43,1.211,z],[-.22,1.211,z],[-.164,1.151,z]],.018,graphite)
  tube([.516,.861,0],[.516,1.425,0],.055,steel)
  tube([.516,1.337,0],[.516,1.453,0],.102,graphite)
  tube([.516,1.445,0],[.516,1.532,0],.084,redLed)
  tube([.516,1.53,0],[.516,1.566,0],.094,titanium)
  tube([-.988,.842,.013],[-1.015,1.296,.013],.039,rubber)
  tube([-1.015,1.26,.013],[-1.21,1.777,.013],.014,steel)
  assembly=aft
  // Fins, nozzles and bronze blades. Spinning about the longitudinal axis.
  for(const side of [-1,1]){
    plate([-2.002,side*.754,0],[.593,.998,.092],yellow,.045).rotation.z=.336*side
    plate([-2.154,side*1.215,0],[.424,.09,.096],graphite,.034)
    plate([-2.015,-.054,side*.806],[.614,.086,.926],yellow,.04).rotation.y=-side*.13
    plate([-2.074,-.055,side*1.26],[.583,.093,.073],graphite,.034)
    tube([-2.23,side*.442,0],[-2.746,side*.478,0],.038,steel)
  }
  tube([-2.864,0,0],[-2.26,0,0],.118,titanium)
  shell([[-2.87,.507],[-2.849,.56],[-2.502,.569],[-2.462,.543],[-2.484,.497],[-2.522,.479],[-2.814,.471],[-2.87,.507]],graphite)
  ring(-2.813,.551,.022,yellow);ring(-2.521,.556,.025,steel)
  for(let n=0;n<5;n++){
    const theta=n*tau/5
    const blade=ball([-2.713,.287*Math.cos(theta),.287*Math.sin(theta)],[.043,.18,.085],bronze,prop,16)
    blade.rotation.order='XYZ';blade.rotation.x=theta;blade.rotation.y=.63
  }
  ball([-2.85,0,0],[.136,.139,.139],bronze,prop)
  // Section view. Two transparent tanks share the selected load.
  const fluid=new T.MeshPhysicalMaterial({color:0x00b9ed,roughness:.21,metalness:.1,clearcoat:.48,emissive:0x00567e})
  const panes=new T.MeshPhysicalMaterial({color:0xc6f3fa,roughness:.24,opacity:.16,transparent:true,depthWrite:false})
  const wet=[],meniscus=[]
  tube([-1.44,0,0],[-1.379,0,0],.865,graphite,inside,48)
  tube([1.199,0,0],[1.236,0,0],.87,graphite,inside,48)
  plate([-.099,0,0],[2.621,1.564,.216],graphite,.106,inside)
  for(const x of [-.724,.518]){
    for(const z of [-.42,.42]){
      plate([x,.005,z],[1.116,1.116,.506],panes,.045,inside)
      const liquid=plate([x,0,z],[1.033,1,.445],fluid,.048,inside);liquid.userData.dynamic=true;wet.push(liquid)
      const level=plate([x,0,z],[1.04,.017,.452],cyanLed,.008,inside);level.userData.dynamic=true;meniscus.push(level)
      for(const sy of [-1,1])plate([x,sy*.582,z],[1.164,.092,.557],steel,.03,inside)
      for(const sx of [-1,1])plate([x+sx*.556,0,z],[.061,1.13,.55],titanium,.017,inside)
      for(let j=0;j<=10;j++)plate([x-.411+(j%5===0?.038:0),-.495+j*.099,Math.sign(z)*.686],[j%5===0?.176:.101,.015,.017],whiteLed,.005,inside)
      arc([[x-.192,.625,z],[x-.19,.797,z],[x+.25,.808,z],[x+.364,.645,z]],.044,bronze,inside)
    }
  }
  for(const part of [body,outer,inside,prop,...sections])consolidate(part)
  function split(progress){
    const gap=progress*progress*(3-2*progress)
    // Release the end collars first. Lift the jacket, then draw the
    // propeller clear of its shroud. Reverse the sequence to reassemble.
    const hooks=Math.min(1,progress*1.92)
    const unseat=hooks*hooks*(3-2*hooks)
    const jacket=Math.max(0,Math.min(1,(progress-.17)/.78))
    const lift=jacket*jacket*(3-2*jacket)
    aft.position.x=-.258*unseat-.731*gap
    bow.position.x=.262*unseat+1.063*gap
    outer.position.set(0,2.036*lift,-.068*lift)
    lid.position.set(0,outer.position.y+.302*unseat,outer.position.z)
    keel.position.y=-.883*gap
    prop.position.x=aft.position.x-.99*gap
    inside.visible=progress>.001
    outer.visible=true
  }
  return {root,focus:[.517,.06,0],update(clock,state,mode){
    prop.rotation.x=clock*2.65
    if(modular)split(state.split||0)
    else{outer.visible=mode!=='inside';inside.visible=!outer.visible}
    for(const part of wet){part.visible=state.fraction>0;part.scale.y=Math.max(.001,state.fraction);part.position.y=.5*(state.fraction-1)}
    for(const surface of meniscus){surface.visible=state.fraction>0;surface.position.y=state.fraction-.5}
  }}
}
