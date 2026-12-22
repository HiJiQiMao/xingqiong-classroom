// Terrain and vegetation for the interactive geography miniatures. All generated
// locally, in world space. We keep a repeatable seed across captures and views.
import {T,TAU,clamp} from './kit.js'
import {surface} from './landscape.js'
export const randomSource=(seed=16403)=>()=>((seed=seed*16807%2147483647)/2147483647)
export const lerp=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,x){const q=clamp((x-a)/(b-a));return q*q*(3-2*q)}
export function rough(x,z){
 let value=0
 for(let i=0,f=1,a=.57;i<5;i++,f*=2.27,a*=.48){
  const u=x*f+.8*Math.sin(1.4*z*f),v=z*f+.61*Math.cos(1.73*x*f)
  value+=a*(.37*Math.sin(u*2.3-v*1.79)+.9*(Math.abs(Math.sin(2.22*v+.81*u))-.62))
 }
 return value
}
export function terrain(l,height,color,{width=8,depth=4.1,base=-2,n=158,m=83}={}){
 const material=l.keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:.012,side:T.DoubleSide,envMapIntensity:.52}))
 const top=surface(l,n,m,material),vertices=new Float32Array((n+1)*(m+1)*3)
 const tint=new T.Color(),rand=randomSource()
 top.set((u,v,j,k)=>{
   const x=(u-.5)*width,z=(v-.5)*depth,y=height(x,z)
   const h=height(x-.042,z-.031),occlusion=clamp((y-h)/.11,-.4,.4)
   const rgb=color(x,z,y,tint)
   rgb.multiplyScalar((.58+occlusion*.46)*(.87+.22*rand()))
   rgb.toArray(vertices,(k*(n+1)+j)*3)
   return [x,y,z]
 })
 top.mesh.geometry.setAttribute('color',new T.BufferAttribute(vertices,3))
 const corners=[[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,depth/2]]
 const strata=[0x815235,0xb08255,0xb89675,0x846657,0x6d6770]
 for(let j=0;j<4;j++){
   const [x,z]=corners[j],[X,Z]=corners[(j+1)%4]
   for(const [i,col]of strata.entries()){
    const face=surface(l,j%2?m:n,1,col)
    face.set((u,v)=>{const a=lerp(x,X,u),b=lerp(z,Z,u),kin=i+v
     const cap=height(a,b),k=[0,.1,.23,.51,.78,1][kin]
     const y=lerp(cap,base,k)+Math.sin(k*Math.PI)*(.042*Math.sin(a*2+b)+.023*Math.cos(b*5-a+k*4))
     return [a,y,b]
    })
   }
 }
 l.box([0,base-.035,0],[width+.012,.08,depth+.012],l.mat(0x394553,.62,.33),undefined,.029)
 l.disk([0,base-.109,0],[width*.69,depth*.82],.69)
 return top.mesh
}
// Instance needles and foliage in a handful of draw calls rather than one object per tree.
export function vegetation(l,sites,parent=l.root){
 const tmp=new T.Object3D(),rand=randomSource(612),color=new T.Color()
 if(!sites.length)return () => {}
 function set(geo,mat,count){const m=l.keep(new T.InstancedMesh(geo,mat,count));m.frustumCulled=false;parent.add(m);return m}
 const leaves=l.mat(0xffffff,.018,.807,{envMapIntensity:.42,flatShading:true})
 const wood=set(new T.CylinderGeometry(.043,.081,.6,6),l.mat(0x694123,.02,.8),sites.length)
 const shade=set(new T.CircleGeometry(.45,9),l.light(0x183325,.235),sites.length)
 const needles=set(new T.ConeGeometry(1,1,9),leaves,sites.length*3)
 const crowns=set(new T.IcosahedronGeometry(.95,0),leaves,sites.length*4)
 function put(m,i,x,y,z,a,b,c,angle=0,tilt=0){
   tmp.position.set(x,y,z);tmp.scale.set(a,b,c);tmp.rotation.set(tilt,angle,0);tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix)
 }
 const counts=[[0,0]]
 let ever=0,broad=0
 for(const [i,[x,y,z,h,pine=true]] of sites.entries()){
   const a=TAU*rand()
   put(wood,i,x,y+h*.21,z,h,h,h,a)
   put(shade,i,x+.047*h,y+.011,z+.11*h,h,h*.84,1,0,-Math.PI/2)
   if(pine){
    const tone=.42+.36*rand()
    for(let j=0;j<3;j++){
      const r=h*(.27-.045*j)
      put(needles,ever,x,y+h*(.423+j*.17),z,r,h*(.55-.033*j),r,a+j)
      needles.setColorAt(ever++,color.setHex([0x155c4b,0x27815a,0x50985a][j]).multiplyScalar(tone))
    }
   }else{
     const hue=.222+rand()*.154
     for(let j=0;j<4;j++){
       const r=h*(.29+rand()*.073),off=j===3?0:.16*h
       put(crowns,broad,x+off*Math.cos(a+2.09*j),y+h*(j===3?.733:.538),z+off*Math.sin(a+2.09*j),r,r*1.14,r,a+j)
       crowns.setColorAt(broad++,color.setHSL(hue,.46+rand()*.33,.115+.087*rand()+(j===3?.04:0)))
     }
   }
   counts.push([ever,broad])
 }
 const apply=f=>{const n=Math.round(sites.length*clamp(f));shade.count=wood.count=n;[needles.count,crowns.count]=counts[n]}
 apply(1);return apply
}
export function cloud(l,x,y,z,s=1){
 const air=l.group([x,y,z]),rand=randomSource(671)
 const puff=l.geo('cumuli',()=>{
  const g=new T.SphereGeometry(1,21,14),a=g.attributes.position
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i),r=1+.057*Math.sin(x*7+y*6)*Math.cos(z*9+y*7)+.042*Math.sin(z*5+x*3)
   a.setXYZ(i,x*r,y*r,z*r)
  }
  g.userData.cloud=true;g.computeVertexNormals();return g
 })
 for(let j=0;j<25;j++){
  const a=rand()*TAU,r=rand()**.5,u=Math.cos(a)*r,v=Math.sin(a)*r
  const shade=l.mat(j%3?0xc9d7e5:0xb3c6db,.006,.91,{envMapIntensity:.46}),m=l.mesh(puff,shade,[u*.84,.27*(1-r),v*.38],air)
  const t=.186+rand()*.146+.109*(1-r)
  m.scale.set(t*1.04,t*(.57+.55*(1-r)),t);m.rotation.y=a
 }
 air.scale.setScalar(s);return air
}
export function droplets(l,n,origin){
 const rain=l.keep(new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5),l.light(0x168bf1,.72),n)),tmp=new T.Object3D()
 rain.frustumCulled=false;l.root.add(rain)
 return (time,weight=1)=>{
  for(let j=0;j<n;j++){
   const [x,y,z,len]=origin(j,(time*1.3+j*.873129)%1)
   tmp.position.set(x,y,z);tmp.rotation.z=-.08;tmp.scale.set(.008*weight,len,.008*weight);tmp.updateMatrix();rain.setMatrixAt(j,tmp.matrix)
  }
  rain.instanceMatrix.needsUpdate=true
 }
}
export function coastline(l,sea,west,east,floor,depth=4.1){
 const ocean=l.mat(0x057bd3,.11,.193,{transparent:true,opacity:.82,side:T.DoubleSide,depthWrite:false})
 const surfaceWater=surface(l,82,46,ocean)
 surfaceWater.set((u,v)=>{const x=west+(east-west)*u,z=(v-.5)*depth
  return [x,sea+.009*Math.sin(z*18+x*7)+.012*Math.sin(x*13-z*7.42)+.005*Math.cos(z*41+x*15),z]})
 const side=l.mat(0x137fbf,.14,.263,{transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false})
 for(const sign of [-1,1]){
  surface(l,90,1,side).set((u,v)=>{
   const x=lerp(west,east,u),z=sign*depth/2
   return [x,lerp(Math.min(sea,floor(x,z)),sea,v),z+sign*.001]
  })
 }
 surface(l,83,1,side).set((u,v)=>{
  const z=depth*(u-.5)
  return [west-.001,lerp(Math.min(sea,floor(west,z)),sea,v),z]
 })
 const rand=randomSource(852)
 for(let j=0;j<58;j++){
  const a=lerp(west+.05,east-.29,rand()),z=depth*(rand()-.5),w=.06+.19*rand()
  l.line([[a,sea+.025,z],[a+w,sea+.024,z+.026]],0xb1fcff,undefined,false,.59)
 }
 return surfaceWater.mesh
}
