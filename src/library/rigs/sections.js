import {T,span,put,C} from './kit.js'
import {cubeCorners,cubeEdges,cutReading} from '../sections.js'

// Move the cut, never rebuild the scene. At most six vertices are needed for a
// cube. The readout, true-shape inset and this mesh all share the same section.
export function sliceSolid(l,read){
  const {ball,box,glass,light,mesh,mat,cylinder,callout,brushed,hoop}=l
  const finish=brushed(0x7298c2),edge=mat(0x25578f,.38,.31),tip=mat(0xffae39,.35,.18,{emissive:0x8a3400,emissiveIntensity:.52})
  const slice=mat(0x1cb7ff,.21,.22,{side:T.DoubleSide,transparent:true,opacity:.88,emissive:0x1687ef,emissiveIntensity:.35,depthWrite:false})
  const border=light(0x0067cc),shell=glass(0x8bc6ff,.15)
  const initial=read(),cone=initial.kind==='cone'
  const S=3.6,world=p=>p.map(n=>n*S)
  let move,last,pose,size
  if(!cone){
    size=[7.16,6.76];pose=[-.34,.395,1]
    const solid=box([0,0,0],[S,S,S],shell);solid.renderOrder=1
    for(const p of cubeCorners)ball(world(p),.068,finish)
    for(const [i,j] of cubeEdges)cylinder(world(cubeCorners[i]),world(cubeCorners[j]),.022,edge)
    for(let i=1;i<5;i++){
      const x=S*(i/5-.5)
      l.line([[x,-S/2-.001,-S/2],[x,-S/2-.001,S/2]],0x3279c4,undefined,false,.35)
      l.line([[-S/2,-S/2-.001,x],[S/2,-S/2-.001,x]],0x3279c4,undefined,false,.35)
    }
    const g=new T.BufferGeometry(),attribute=new T.BufferAttribute(new Float32Array(18),3)
    attribute.setUsage(T.DynamicDrawUsage);g.setAttribute('position',attribute);g.setIndex([0,1,2,0,2,3,0,3,4,0,4,5])
    const surface=mesh(g,slice);surface.renderOrder=2
    const pins=Array.from({length:6},(_,i)=>({
      bead:ball([0,0,0],.085,tip),rod:cylinder([0,0,0],[0,1,0],.027,border),
      label:callout([0,0,0],'ABCDEF'[i],C.blue)
    }))
    move=cut=>{
      const list=cut.points.map(world)
      for(const [i,pin] of pins.entries()){
        pin.label.visible=pin.rod.visible=pin.bead.visible=i<list.length
        if(!pin.label.visible){attribute.setXYZ(i,...list[0]);continue}
        const p=list[i]
        attribute.setXYZ(i,...p);put(pin.bead,p);put(pin.label.anchor,p)
        pin.label.offset=[Math.sign(p[0]-.25*p[2])*.63,Math.sign(p[1]-.37*p[2]+.12*p[0])*.46]
        span(pin.rod,p,list[(i+1)%list.length],.024)
      }
      attribute.needsUpdate=true;g.setDrawRange(0,3*(list.length-2));g.computeVertexNormals();g.computeBoundingSphere()
    }
    l.disk([0,-S*.5-.11,0],[3.52,2.8],.79)
  }else{
    const {height:H,base:R}=initial,k=4.7/Math.max(H,1.87*R),h=H*k,r=R*k
    size=[7.08,7.5];pose=[.37,.43,1]
    const side=mesh(new T.ConeGeometry(r,h,128,1,true),shell);side.renderOrder=1
    hoop([0,-h/2,0],r,.028,edge,undefined,'y')
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8
      cylinder([0,h/2,0],[r*Math.cos(a),-h/2,r*Math.sin(a)],j%4?.007:.014,j%4?light(0x7ca4d4,.48):finish,undefined,12)
    }
    ball([0,h/2,0],.074,tip)
    l.line([[0,h/2,0],[0,-h/2,0]],0x0363ad,undefined,true)
    const disk=mesh(new T.CircleGeometry(1,128),slice),rim=hoop([0,0,0],1,.011,border,undefined,'y')
    disk.rotation.x=-Math.PI/2;disk.renderOrder=2
    const ray=cylinder([0,0,0],[1,0,0],.024,tip),origin=ball([0,0,0],.061,tip),end=ball([0,0,0],.074,tip)
    const label=callout([0,0,0],'截面半径',C.blue,undefined,[.84,.51])
    callout([0,h*.5,0],'顶点',C.gold,undefined,[-.87,.32]);callout([-r,-h*.5,0],`底面半径 ${+R.toFixed(2)} cm`,C.steel,undefined,[-.42,-.33])
    l.disk([0,-h/2-.1,0],[r*1.64,r*1.52],.71)
    move=cut=>{
      const y=h*(.5-cut.t),a=r*cut.t
      disk.scale.setScalar(a);rim.scale.setScalar(a);rim.position.y=disk.position.y=y
      span(ray,[0,y,0],[a,y,0],.025);put(end,[a,y,0]);put(origin,[0,y,0]);put(label.anchor,[a,y,0]);label.text=`r ≈ ${+cut.radius.toFixed(3)} cm`
    }
  }
  return {size,pose,update(){
    const cut=read();if(last!==cut){move(cut);last=cut}
    return cutReading(cut)
  }}
}
