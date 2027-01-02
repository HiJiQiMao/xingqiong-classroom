import * as T from 'three'
import {rand} from '../../state.js'
import {centers,clamp} from './plan.js'
import {sin,cos,pi,tau,mount} from '../kit.js'

// Register all three layers to world space. The irregular boundary between
// the turf and exposed bedrock follows slope and height, not the triangle grid.
export function coastalRock(map,turf,env,bed){
 const material=new T.MeshLambertMaterial({vertexColors:true,map})
 material.customProgramCacheKey=()=>bed?'fjord-bed-2':'fjord-boulder-2'
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{moss:{value:turf},ebb:env.t,twilight:env.dusk})
  s.vertexShader='varying vec3 geology,gNormal;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 mass=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     mass=instanceMatrix*mass;
    #endif
    geology=(modelMatrix*mass).xyz;
    gNormal=transformedNormal*mat3(viewMatrix);
  `)
  s.fragmentShader=`
   varying vec3 geology,gNormal;
   uniform sampler2D moss;
   uniform float ebb,twilight;
  `+s.fragmentShader.replace('#include <map_fragment>',`
    vec3 p=geology*.183;
    vec3 bn=normalize(gNormal),w=abs(bn);
    w*=w;w*=w;
    w/=max(.0001,w.x+w.y+w.z);
    vec3 granite=texture2D(map,p.xz).rgb*w.y+texture2D(map,p.yx).rgb*w.z+texture2D(map,p.zy).rgb*w.x;
    vec3 micro=texture2D(map,(p.xz+p.y*vec2(.7,.41))*4.79).rgb;
    float value=dot(granite,vec3(.21,.65,.14));
    float lichen=dot(micro,vec3(.26,.57,.17));
    float swell=.056*sin(geology.x*.49+geology.z*.77+ebb*1.12)
     +.034*sin(geology.z*1.81-geology.x*.342+ebb*1.3)
     +.024*cos(geology.x*1.87-geology.z*.4-ebb*.88);
    float zone=geology.y-swell+lichen*.24-.062;
    float wet=1.-smoothstep(.135,.771,zone);
    vec3 turf=texture2D(moss,geology.xz*.261+p.y*vec2(.17,.58)).rgb;
    float growth=smoothstep(.39,1.12,zone)*smoothstep(.34,.97,bn.y+.224*lichen);
    float habitat=.61*value+.43*lichen+.123*sin(p.x*5.14+p.z*2.48)+.065*cos(p.x*3.4-p.y*2.);
    float cover=growth*smoothstep(${bed?'.021,.353':'.252,.471'},habitat+.27*turf.g);
    vec3 mineral=granite*vec3(1.092,1.102,1.17)*(.91+.91*lichen);
    mineral*=1.-wet*.58;
    vec3 soil=turf*vec3(1.247,1.331,1.127)*(1.14+.71*value);
    vec3 shade=mix(mineral,soil,cover);
    // Local contact under terrace edges, the circular gallery and jetty.
    vec2 wing=abs(vec2(abs(geology.x)-17.,geology.z-11.))-vec2(5.29,3.63);
    float underWing=1.-smoothstep(-.13,1.14,max(wing.x,wing.y));
    float underLobby=1.-smoothstep(9.46,11.3,length(geology.xz));
    float passage=(1.-smoothstep(2.38,3.56,abs(geology.x)))*smoothstep(9.,11.,geology.z);
    float contact=max(underWing,max(underLobby,passage));
    diffuseColor.rgb*=shade*(1.-.53*contact);
   `).replace('#include <opaque_fragment>',`
    vec3 camDir=normalize(cameraPosition-geology);
    float edge=pow(clamp(1.-dot(camDir,bn),.0,1.),3.);
    float seaGlint=wet*(.28+.72*edge)*(.34+1.93*value);
    float tideLine=1.-smoothstep(.0,.058,abs(zone-.025));
    outgoingLight+=vec3(.054,.139,.179)*(seaGlint+.732*tideLine)*(1.-.83*twilight);
    #include <opaque_fragment>
   `)
 }
 return material
}

// Deterministic sampling of the very same PlaneGeometry drawn on screen.
// A shrub at a shoreline triangle should have its roots on the face.
export function bedHeight(bed){
 const {width:w,height:h,widthSegments:n,heightSegments:m}=bed.parameters
 const pos=bed.attributes.position
 return (x,z)=>{
  const u=clamp((x/w+.5)*n,0,n),v=clamp((z/h+.5)*m,0,m)
  const i=Math.min(n-1,Math.floor(u)),j=Math.min(m-1,Math.floor(v))
  const k=i+j*(n+1),dx=u-i,dz=v-j
  const a=pos.getY(k),b=pos.getY(k+1),c=pos.getY(k+n+1),d=pos.getY(k+n+2)
  return dx+dz<=1?a+(b-a)*dx+(c-a)*dz:d+(b-d)*(1-dz)+(c-d)*(1-dx)
 }
}

function shrub(){
 const positions=[],uv=[],color=[]
 // Irregular overlapping planes curve outward under the weight of foliage.
 for(let i=0;i<3;i++){
  const angle=i*pi/3
  const width=.773+.042*i
  const points=[]
  for(const z of [0,.46,1]){
   for(const side of [-1,1]){
    const x=width*side,b=(i%2===1?-1:1)*.096*z*z
    points.push([x*cos(angle)+b*sin(angle),z*(1-i*.076),x*sin(angle)-b*cos(angle)])
   }
  }
  for(let r=0;r<2;r++)for(const k of [0,1,3,0,3,2]){
   const j=r*2+k
   positions.push(...points[j])
   const h=[0,.46,1][j>>1],shade=.31+.771*h
   color.push(shade,shade,shade*.971)
   uv.push((j+i)%2,h)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.computeVertexNormals()
 return geo
}
function openGround(x,z){
 if(z>5.3&&Math.abs(x)<3.52||Math.hypot(x,z)<10.69||x<-22.28&&z>-6.1||x>27.4&&z>-12)return false
 return centers.every(({at:[cx,,cz],size:[w,l]})=>{
  const u=clamp((x*cx+z*cz)/(cx*cx+cz*cz))
  if(Math.hypot(x-u*cx,z-u*cz)<1.761)return false
  return Math.abs(cx-x)>w*.56||Math.abs(cz-z)>l*.59
 })
}

export function shoreGarden(g,detail,b,bed,scrub,env){
 const height=bedHeight(bed)
 const leaf=new T.MeshLambertMaterial({map:scrub,alphaTest:.36,vertexColors:true,side:T.DoubleSide,emissive:0x585738,emissiveMap:scrub})
 leaf.customProgramCacheKey=()=> 'bilberry-1'
 leaf.onBeforeCompile=s=>{
  s.uniforms.clock=env.t
  s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 root=instanceMatrix[3].xyz;
   float air=sin(root.x*.94-root.z*.78-clock*1.713)+.37*sin(clock*3.212+position.x*4.);
   transformed.x+=air*.042*position.y*position.y;
   transformed.z+=.023*air*position.y;
  `)
 }
 const geometry=shrub()
 const palette=[0xa9ac77,0x818d80,0xecc789,0xb9c8a1,0xc2b68b,0xa7a879,0xb7be86]
 const xyz=[],rgb=[]
 for(let k=0;k<1105;k++){
  const a=rand(37+k*3.326)*tau
  const radius=.513+.527*rand(k*19+.318)
  const x=32.9*radius*cos(a),z=22.1*radius*sin(a)
  if(!openGround(x,z))continue
  const y=height(x,z)
  if(y<.823||y>5.2||Math.abs(height(x+.25,z)-height(x-.25,z))>.799)continue
  const patch=clamp(.49+.28*sin(x*1.68+.738*z)+.28*sin(z*.972-x*.46))
  const h=(.446+.78*rand(67+k*5.914))*patch
  if(h>.231){
   b.piece(g,geometry,[x,y-.149*h,z],[h*1.18,h,h*1.21],palette[k%7],[0,5.72*k,.092*cos(k)],leaf)
  }
  if(z<-3||y>4.1)continue
  // Narrow seed heads catch the rim light along the visitor route.
  for(let j=0;j<4;j++){
   const index=13*k+.926*j
   const u=x+.77*rand(index*8.256)-.344,v=z+.91*rand(index*3.481)-.459
   const ground=height(u,v)-.042
   const length=.078+rand(85.6+index)*.29
   for(let blade=0;blade<7;blade++){
    const dir=blade*tau/7+index
    const dx=cos(dir),dz=sin(dir),w=.0176
    const shade=.264+.445*rand(83+index*.82+blade)
    xyz.push(u+w*dx,ground,v+w*dz,u-w*dx,ground,v-w*dz,
     u+.043+dz*length*.474,ground+length*(.62+rand(index+blade+.423)*.6),v-dx*length*.474)
    rgb.push(.049,.065,.014,.067,.078,.016,shade*.87,shade*.83,shade*.32)
   }
  }
 }
 if(xyz.length){
  const blades=new T.BufferGeometry()
  blades.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  blades.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  blades.computeVertexNormals()
  mount(detail,blades,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0,false)
 }
 return dusk=>{leaf.emissiveIntensity=.67-.59*dusk}
}
