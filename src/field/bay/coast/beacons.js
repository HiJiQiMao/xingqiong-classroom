import * as T from 'three'
import {centers} from './plan.js'
import {frontage} from './fabric.js'

// Air scatter stays attached to each physical fixture. The opaque scene and
// the mirror use their own depth buffers, so a wall really masks the source.
// Quads share one shader. No screen-sized bright pass or blur pyramid.
function attach(parent,lights,material){
 const points=[],data=[],colour=[],uv=[],indices=[]
 for(const [x,y,z,r,power,c,bias] of lights){
  const start=points.length/3
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   points.push(x,y,z);data.push(r,power,bias)
   colour.push(...c);uv.push(u,v)
  }
  indices.push(start,start+1,start+2,start,start+2,start+3)
 }
 const g=new T.BufferGeometry()
 for(const [k,v] of [['position',points],['params',data],['tint',colour],['corner',uv]]){
  g.setAttribute(k,new T.Float32BufferAttribute(v,k==='corner'?2:3))
 }
 g.setIndex(indices)
 const mesh=new T.Mesh(g,material)
 mesh.name='Harbour luminaires';mesh.renderOrder=22
 mesh.frustumCulled=false;mesh.matrixAutoUpdate=false
 parent.add(mesh)
 return mesh
}
export function harbourLights(scene,ship,env,buoy){
 const material=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:true,
  toneMapped:false,uniforms:{dusk:env.dusk},
  vertexShader:`
   attribute vec3 params,tint;
   attribute vec2 corner;
   varying vec2 xy;
   varying vec3 colour;
   uniform float dusk;
   void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);
    float range=length(v.xyz);
    // Project a small clearance from the lamp's centre to its glass.
    v.xyz-=v.xyz*(params.z/max(.05,range));
    float r=min(params.x,max(0.,-v.z*.44));
    v.xy+=corner*r;
    gl_Position=projectionMatrix*v;
    xy=corner;
    float value=params.y*smoothstep(.06,.94,dusk);
    colour=tint*value*smoothstep(.18,1.3,range);
   }`,
  fragmentShader:`
   varying vec2 xy;
   varying vec3 colour;
   void main(){
    float q=dot(xy,xy);
    float spread=max(0.,1.-q);
    float mist=spread*spread/(1.+20.*q);
    float glint=exp2(-550.*xy.y*xy.y-5.*xy.x*xy.x);
    float core=exp2(-112.*q);
    gl_FragColor=vec4(colour,(mist+.29*glint+.66*core)*spread);
   }`
 })
 const warm=[1,.694,.356],cold=[.653,.882,1],white=[1,.892,.682],amber=[1,.247,.102],jade=[.156,1,.643]
 const shore=[],deck=[]
 const step=(39.15-9.92)/15
 for(const k of [-1,1]){
  for(let i=0;i<=14;i+=2)shore.push([2.529*k,3.823,9.92+step*i,.832,.695,warm,.101])
  deck.push([k*1.91,8.394,3.357,1.35,.722,k<0?amber:jade,.155])
  for(const z of [-4.74,-6.79])deck.push([k*2.761,3.64,z,.971,.692,white,.109])
 }
 deck.push([0,5.13,9.463,1.246,.826,cold,.106],[0,13.159,1.1,1.227,.804,amber,.098])
 for(let i=0;i<64;i+=2){
  const a=(i+.5)*Math.PI/32
  for(const [r,y] of [[8.71,6.632],[9.78,10.005]]){
   shore.push([r*Math.sin(a),y,r*Math.cos(a),1.36,.293,white,.085])
  }
 }
 for(const c of centers){
  if(c.id==='sky'||c.id==='ocean')continue
  const i=[0,1,2,3].find(j=>frontage(c,j))
  const a=c.angle+i*Math.PI/2,z=c.size[1-i%2]/2+.292
  for(const k of [-1,1]){
   const x=k*(c.size[i%2]/2-.414)
   shore.push([c.at[0]+x*Math.cos(a)+z*Math.sin(a),c.at[1]+3.548,c.at[2]-x*Math.sin(a)+z*Math.cos(a),1.236,.805,warm,.043])
  }
 }
 const quayside=attach(scene,shore,material),vessel=attach(ship,deck,material)
 const lamp=attach(buoy,[[0,2.902,0,1.103,.81,[1,.526,.173],.135]],material)
 return dusk=>{quayside.visible=vessel.visible=lamp.visible=dusk>.06}
}
