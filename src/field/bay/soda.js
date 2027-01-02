import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mount,part,pi,tau,sin,cos} from './kit.js'
import {rand,bound} from '../state.js'

const ease=t=>{const a=bound(t);return a*a*(3-2*a)}
const lift=t=>.15*ease(t/.39)+.83*ease((t-.32)/.63)
const offset=t=>.47*ease((t-.43)/.57)

export function sodaPose({mode,t}){
 if(mode===1)return {eye:[.84,5.926,3.84],focus:[offset(t)*.43,4.936+lift(t)*.32,0],fov:42}
 if(mode===2)return {eye:[-.73,3.38,3.24],focus:[-.07,3.19,.52],fov:32}
 return {eye:[.885,4.476,11.56],focus:[.005,2.548+lift(t)*.363,0],fov:40.6}
}

const vtx=`
varying vec3 pos,N,L;
varying vec2 tex;
void main(){
 vec4 p=vec4(position,1.);
 vec3 n=normal;
 #ifdef USE_INSTANCING
  p=instanceMatrix*p;
  mat3 a=mat3(instanceMatrix);
  n=a*(normal/vec3(dot(a[0],a[0]),dot(a[1],a[1]),dot(a[2],a[2])));
 #endif
 p=modelMatrix*p;
 pos=p.xyz;N=normalMatrix*n;L=position;tex=uv;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const common=`
varying vec3 pos,N,L;
varying vec2 tex;
uniform float tick,gas,detail;
float sat(float x){return clamp(x,0.,1.);}
float pulse(float x,float k){return exp(-k*x*x);}
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float strip(float x,float r,float k){return 1.-smoothstep(r,r+k,abs(x));}
vec3 lit(vec3 R){
 float ramp=.34+.66*smoothstep(-.57,.96,R.y);
 vec3 environment=mix(vec3(.035,.123,.149),vec3(.58,.813,.847),ramp);
 float x=R.x+.09*R.y;
 float soft=strip(x+.886,.07,.116)*smoothstep(-.4,.29,R.z);
 float rim=strip(x-.782,.041,.039)*smoothstep(.025,.589,R.z);
 float white=strip(x+.514,.033,.014)*smoothstep(.36,.81,R.z);
 float black=strip(x-.552,.08,.157)*smoothstep(.02,.54,R.z);
 vec3 c=environment*(1.-.87*black);
 c+=vec3(1.,.92,.81)*(soft*1.77+white*1.024);
 c+=vec3(.77,.943,1.)*rim*1.969;
 c+=smoothstep(.75,.964,abs(R.y))*vec3(.51,.641,.74);
 c+=vec3(1.173,1.09,.947)*strip(R.y+.66,.017,.019);
 return c;
}
`

const bottle=[
 [.002,.119],[.297,.117],[.545,.088],[.653,.035],[.726,.008],[.79,.025],
 [.844,.084],[.865,.141],[.87,.215],[.867,.268],[.848,.287],[.861,.307],
 [.867,.341],[.853,.405],[.853,2.812],[.862,2.879],[.862,2.95],[.849,3.014],
 [.828,3.125],[.787,3.224],[.715,3.348],[.606,3.47],[.496,3.638],[.444,3.765],
 [.407,3.95],[.382,4.151],[.354,4.452],[.347,4.769],[.342,4.871],
 [.396,4.91],[.405,4.946],[.39,4.988],[.345,5.019],[.342,5.291],
 [.371,5.324],[.377,5.402],[.371,5.43],[.349,5.443],[.299,5.443],[.283,5.427],
 [.28,5.382],[.285,5.08],[.291,4.589],[.32,4.172],[.36,3.984],
 [.424,3.756],[.469,3.668],[.57,3.49],[.695,3.337],[.786,3.162],
 [.805,3.021],[.798,.4],[.793,.307],[.754,.245],[.629,.208],[.346,.23],[.003,.231]
]
function radiusAt(y){
 for(let i=1;i<35;i++){
  const [r,b]=bottle[i],[a,k]=bottle[i-1]
  if(y<=b&&b>k)return a+(r-a)*(y-k)/(b-k)
 }
 return .37
}
function lathe(path,detail=112){
 return new T.LatheGeometry(path.map(([r,y])=>new T.Vector2(r,y)),detail)
}
function place(parent,geo,mat,x=0,y=0,z=0,order=0){
 const mesh=mount(parent,geo,mat,x,y,z,false)
 mesh.renderOrder=order;return mesh
}
function material(uniforms,fragmentShader,extra){
 const mat=new T.ShaderMaterial({uniforms,vertexShader:vtx,fragmentShader:common+fragmentShader,...extra})
 mat.forceSinglePass=true;return mat
}
function glass(scene,u){
 const shape=lathe(bottle,128)
 // Use every original profile point (including the lip and inner wall),
 // varying only the number of radial slices. No buffer uploads at switch.
 const indices=Array.from(shape.index.array),ranges=[null,null,[0,indices.length]]
 for(const [level,stride] of [[1,2],[0,4]]){
  const start=indices.length
  for(let i=0;i<128;i+=stride)for(let j=0;j<bottle.length-1;j++){
   const a=i*bottle.length+j,b=a+stride*bottle.length
   indices.push(a,b,a+1,b+1,a+1,b)
  }
  ranges[level]=[start,indices.length-start]
 }
 shape.setIndex(indices)
 const pane=material(u,`
 void main(){
  vec3 eye=normalize(cameraPosition-pos),n=normalize(N);
  vec3 view=normalize((viewMatrix*vec4(eye,0.)).xyz);
  float fres=pow(1.-sat(dot(view,n)),2.75);
  vec3 r=reflect(-view,n);
  vec3 env=lit(r);
  float f=dot(env,vec3(.32,.54,.14));
  float rim=smoothstep(.84,.986,fres);
  if(pos.y<4.313&&tex.y>.72)discard;
  if(pos.y<.119&&tex.y<.036)discard;
  float neck=smoothstep(4.31,4.36,pos.y);
  float base=1.-smoothstep(.19,.341,pos.y);
  float edge=(.143+.118*sin(pos.y*123.))*base;
  vec3 tint=mix(vec3(.949,.397,.08),vec3(.542,.763,.773),smoothstep(.18,.39,pos.y));
  vec3 transmitted=mix(tint,vec3(.034,.173,.141),smoothstep(.19,.95,fres));
  vec3 color=mix(transmitted,env,.068+.35*fres+.263*smoothstep(.8,1.51,f));
  float alpha=.041+edge+.324*neck+.329*fres+.253*rim;
  float shine=smoothstep(.78,2.21,f);
  color=mix(color,env,.38*shine+.188*base);
  alpha+=.464*shine;
  color+=.025*hash(floor(tex*vec2(980.,2180.)));
  gl_FragColor=vec4(color,min(.98,alpha));
 }`,{depthWrite:false,transparent:true})
 place(scene,shape,pane,0,0,0,8)
 const profile=[[.001,.23],[.428,.233],[.67,.215],[.747,.24],[.79,.31],[.792,.42],[.792,2.89],
  [.785,3.045],[.754,3.178],[.671,3.32],[.553,3.488],[.445,3.647],[.35,3.95],[.309,4.16],[.305,4.313]]
 const drink=material(u,`
 void main(){
  vec3 n=normalize(N),v=normalize((viewMatrix*vec4(cameraPosition-pos,0.)).xyz);
  float facing=sat(dot(n,v));
  float cloud=.071*noise(pos.xy*4.7)+(detail<.5?.016:.032*noise(pos.xy*14.4));
  float y=pos.y/4.31;
  float h=smoothstep(3.,4.31,pos.y);
  float a=atan(L.x,L.z);
  float shadow=sat(.31+sin(a-.81)*.441+.236*cos(a*3.3)+.438*(1.-y));
  vec3 c=mix(vec3(.994,.488,.027),vec3(.953,.278,.024),shadow);
  c=mix(c,vec3(1.,.738,.069),(.241+.337*h+.21*pulse(pos.y-.47,9.))*(.571+.38*sin(a-1.4)));
  c+=vec3(.529,.397,.074)*pulse(n.x+.423,9.1);
  c*=.962+cloud;
  c=mix(vec3(.417,.089,.006),c,smoothstep(.0,.81,facing)*.908+.086);
  c+=vec3(.392,.274,.117)*pulse(facing-.23,84.);
  c+=vec3(.292,.265,.101)*pulse(pos.y-.34,290.);
  c*=.722+.278*smoothstep(.24,.403,pos.y);
  c+=.028*(hash(floor(tex*vec2(1700.,1320.)))-.5);
  gl_FragColor=vec4(c,1.);
 }`,{depthWrite:false,transparent:true})
 place(scene,lathe(profile),drink,0,0,0,3)
 const base=new T.MeshBasicMaterial({color:0xbf5908,toneMapped:false,transparent:true,opacity:.973,depthWrite:false})
 place(scene,new T.CylinderGeometry(.792,.752,.171,112),base,0,.313,0,2)
 const surface=material(u,`
  void main(){
   vec3 r=reflect(normalize(pos-cameraPosition),normalize(vec3(.036*sin(23.*pos.z+tick),1.,.042*cos(19.*pos.x-tick))));
   vec3 c=mix(vec3(1.,.647,.122),lit(r),.25);
   c+=.267*smoothstep(.18,.3,length(pos.xz));
   gl_FragColor=vec4(c,1.);
  }`,{transparent:true,side:T.DoubleSide,depthWrite:false})
 place(scene,lathe([[.309,4.313],[.304,4.328],[.288,4.339],[.266,4.32],[.241,4.311],[.001,4.31]]),surface,0,0,0,4)
 const thread=new T.Curve()
 thread.getPoint=(t,v=new T.Vector3())=>v.set(.357*sin(t*tau*2.33),5.047+t*.265,.357*cos(t*tau*2.33))
 place(scene,new T.TubeGeometry(thread,104,.024,10,false),pane,0,0,0,8)
 return level=>shape.setDrawRange(...ranges[level])
}
function cap(scene){
 const body=part(scene)
 const teal=new T.MeshStandardMaterial({color:0x086079,roughness:.247,metalness:.739})
 const rim=new T.MeshStandardMaterial({color:0xb2cace,roughness:.294,metalness:.83})
 const ribs=new T.MeshStandardMaterial({color:0x117493,roughness:.33,metalness:.688})
 const rubber=new T.MeshStandardMaterial({color:0xf2f0dd,roughness:.683,metalness:.047})
 const drum=(r,a,b,m)=>place(body,new T.CylinderGeometry(r,r,b-a,96),m,0,(a+b)*.5)
 drum(.436,-.236,.158,teal);drum(.425,.158,.193,teal)
 drum(.414,-.243,-.232,rim);drum(.363,-.25,-.243,rubber)
 const trim=[]
 for(const [r,y,t,m] of [[.429,.156,.014,rim],[.415,.187,.012,teal],[.354,.193,.011,teal],[.435,-.181,.01,rim],[.435,-.229,.009,teal]]){
  const ring=place(body,new T.TorusGeometry(r,t,8,86),m,0,y)
  ring.rotation.x=pi/2;trim.push(ring)
 }
 const ridge=new T.InstancedMesh(new T.CylinderGeometry(.011,.011,.301,6),ribs,108)
 const pose=new T.Matrix4()
 for(let i=0;i<108;i++){
  const a=tau*(i%54*2+Math.floor(i/54))/108
  ridge.setMatrixAt(i,pose.makeTranslation(.439*cos(a),-.013,.439*sin(a)))
 }
 body.add(ridge)
 return (t,level)=>{
  ridge.count=level===0?54:108
  trim[1].visible=trim[3].visible=level>0
  trim[2].visible=level>1
  body.position.set(offset(t),5.304+lift(t),.06*ease(t))
  body.rotation.set(.163*ease((t-.49)/.5),-6.47*ease(t/.5),-.187*ease((t-.41)/.5),'ZXY')
 }
}

function pearls(scene,u){
 // Orient short quads in view space. The sphere depth, bright crescent and
 // two studio catchlights are reconstructed from the surface normal per pixel.
 function spray(rows,kind,order){
  const geo=new T.InstancedBufferGeometry(),plane=new T.PlaneGeometry(2,2)
  geo.setAttribute('position',plane.getAttribute('position'))
  geo.setIndex(plane.index);plane.dispose()
  geo.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(rows.flat()),4))
  geo.instanceCount=rows.length
  const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,defines:{KIND:kind},
   vertexShader:`
   attribute vec4 seed;
   uniform float gas,tick;
   varying vec2 uv0;
   varying float strength;
   void main(){
    uv0=position.xy;
    vec3 p=vec3(0.);
    float radius=seed.w;
    #if KIND == 1
     p=seed.xyz;
     vec3 eye=cameraPosition-p;
     strength=smoothstep(.06,.36,dot(normalize(p.xz),normalize(eye.xz)));
    #elif KIND == 2
     float a=seed.x+tick*.014;
     float r=.297*sqrt(seed.y);
     p=vec3(r*sin(a),4.336+.032*seed.z+.012*gas*sin(3.7*tick+seed.z*27.),r*cos(a));
     strength=smoothstep(seed.z-.12,seed.z+.12,gas);
     radius*=.911+.162*sin(4.*tick+seed.x);
    #else
     float phase=fract(seed.z+tick*(.133+.044*sin(seed.x*8.)));
     float f=pow(phase,1.35);
     float y=.297+4.013*f;
     float falloff=smoothstep(.0,.06,f)*(1.-smoothstep(.94,1.,f));
     float rr=seed.y*(.772-.49*smoothstep(2.91,4.114,y));
     float a=seed.x+.036*sin(12.*f+tick*.611+seed.x);
     p=vec3(rr*cos(a),y,rr*sin(a));
     float here=dot(p.xz,normalize(cameraPosition.xz));
     strength=smoothstep(.18,.41,here+.33)*falloff*smoothstep(.0,.16,gas-.72*fract(seed.x*63.));
     radius*=.419+.991*f;
    #endif
    vec4 q=modelViewMatrix*vec4(p,1.);
    q.xy+=uv0*radius;
    #if KIND == 1
     q.y+=uv0.y*radius*(.177+radius*4.);
    #endif
    gl_Position=projectionMatrix*q;
   }`,
   fragmentShader:`
    varying vec2 uv0;
    varying float strength;
    void main(){
     vec2 xy=uv0;
     float r=dot(xy,xy);
     if(r>1.||strength<.004)discard;
     vec3 n=vec3(xy,sqrt(1.-r));
     float edge=1.-smoothstep(.78,1.,r);
     float rim=smoothstep(.31,.88,r);
     float white=pow(max(0.,dot(n,normalize(vec3(-.52,.54,.59)))),19.);
     float second=pow(max(0.,dot(n,normalize(vec3(.53,.418,.59)))),65.);
     float c=pow(max(0.,dot(n,normalize(vec3(.19,-.694,.55)))),5.);
     float alpha=min(.94,.11+.49*rim+.39*c+.865*white+.91*second);
     #if KIND == 1
      vec3 base=vec3(.124,.093,.057);
      base+=vec3(.873,.969,1.)*(.84*c+.785*white+second+.68*white+.19*rim);
      alpha*=.93;
     #else
      vec3 base=vec3(.953,.541,.116);
      base=mix(base,vec3(.368,.104,.007),smoothstep(.0,.646,xy.y)*rim);
      base+=vec3(.963,1.,1.)*(.936*c+white+.82*second+.44*rim);
      alpha=min(.986,alpha+.209*rim);
     #endif
     gl_FragColor=vec4(base,alpha*strength*edge);
    }`
  })
  const mesh=place(scene,geo,mat,0,0,0,order)
  mesh.frustumCulled=false;return mesh
 }
 const pearls=[],water=[],foam=[]
 for(let i=0;i<57;i++){
  const angle=i*2.39996+.08
  for(let j=0;j<26;j++){
   const k=i*31+j
   pearls.push([angle,.984-.812*rand(12+i)**2,(j+rand(k)*.683)/26,.0058+.026*rand(k+31)**2])
  }
 }
 for(let i=0;i<1234;i++){
  const a=rand(i*8)*tau,y=.406+rand(i*8+1)*4.377,r=radiusAt(y)+.006
  water.push([r*cos(a),y,r*sin(a),.004+.027*rand(i*8+2)**6])
 }
 for(let i=0;i<255;i++)foam.push([rand(i+71)*tau,1-rand(i+375)**2,rand(i+366),.005+.019*rand(i+81)])
 const drops=spray(water,1,9),rising=spray(pearls,0,5),head=spray(foam,2,6)
 return level=>{
  // Preserve random distribution and ascent phase for every retained bubble.
  drops.geometry.instanceCount=level===0?448:level===1?834:water.length
  rising.geometry.instanceCount=level===0?26*30:level===1?26*46:pearls.length
  head.geometry.instanceCount=level===0?135:level===1?198:foam.length
  rising.visible=head.visible=u.gas.value>0
 }
}
function studio(scene,u){
 const sky=material(u,`
  void main(){
   vec3 ray=normalize(pos-cameraPosition);
   float k=pow(max(0.,dot(ray,normalize(vec3(-.57,.36,-1.)))),3.);
   vec3 rgb=mix(vec3(.716,.887,.891),vec3(.051,.408,.486),smoothstep(-.46,.7,ray.y));
   rgb=mix(rgb,vec3(.966,.979,.932),k*.737);
   rgb*=.942+.056*cos(7.*ray.x+3.*ray.y);
   gl_FragColor=vec4(rgb+.009*hash(gl_FragCoord.xy),1.);
  }`,{side:T.BackSide,depthWrite:false})
 place(scene,new T.SphereGeometry(67,32,20),sky).renderOrder=80
 const ground=material(u,`
  void main(){
   vec2 p=pos.xz;
   float r=length(p);
   float horizon=smoothstep(.0,17.,r);
   vec3 rgb=mix(vec3(.497,.747,.769),vec3(.761,.9,.902),horizon);
   rgb+=.063*cos(p.x*.9+p.y*.17)*(1.-smoothstep(2.,9.,r));
   rgb+=detail<.5?.026:.028*noise(p*9.)+.024*noise(p*53.);
   vec2 sh=p+vec2(.25,-.65);
   float blob=pulse(sh.x,1.025)*pulse(sh.y,.193);
   float shadow=pulse(p.x-.39*p.y,.93)*pulse(p.y+1.46,.163);
   rgb*=1.-.435*shadow-.255*blob;
   rgb+=vec3(.68,.187,-.122)*pulse(r-.829,4.721)*(.48+.31*sin(6.*p.x+5.*p.y));
   rgb+=vec3(.127,.112,.038)*pulse(r-.973,51.)*pulse(p.x+.566,2.);
   rgb*=1.-.81*(1.-smoothstep(.59,1.065,r));
   float mirror=(1.-smoothstep(.27+.24*p.y,.896+.37*p.y,abs(p.x)))*smoothstep(.12,1.13,p.y)*(1.-smoothstep(.84,2.88,p.y));
   rgb=mix(rgb,vec3(.946,.569,.176),mirror*.24);
   vec3 ray=normalize(pos-cameraPosition);
   float k=pow(max(0.,dot(ray,normalize(vec3(-.57,.36,-1.)))),3.);
   vec3 backdrop=mix(vec3(.716,.887,.891),vec3(.051,.408,.486),smoothstep(-.46,.7,ray.y));
   backdrop=mix(backdrop,vec3(.966,.979,.932),k*.737);
   backdrop*=.942+.056*cos(7.*ray.x+3.*ray.y);
   rgb=mix(rgb,backdrop,smoothstep(2.,15.,r));
   gl_FragColor=vec4(rgb,1.);
  }`)
 place(scene,new T.CircleGeometry(45,120),ground).rotation.x=-pi/2
 const l=new T.DirectionalLight(0xfff2cf,3.33);l.position.set(-4,6,3)
 const back=new T.DirectionalLight(0x97eaff,2.475);back.position.set(2.5,4,-5)
 scene.add(l,back,new T.HemisphereLight(0xefffff,0x837a6b,.777))
 scene.environmentIntensity=1.066
}
export function soda(scene,assets){
 const u={tick:{value:0},gas:{value:0},detail:{value:2}}
 studio(scene,u)
 const bottleDetail=glass(scene,u),spray=pearls(scene,u),scatter=garnish(scene,u)
 const unseal=cap(scene)
 return {step({mode,t},time,dt,instant,camera,level=2){
  const p=camera?.position
  const near=p?p.x*p.x+(p.y-3.6)**2+p.z*p.z<36:mode!==0
  const subject=near?Math.min(level+1,2):level
  u.tick.value=time
  u.detail.value=level
  u.gas.value=ease((t-.04)/.45)*(1-.574*ease((t-.72)/.28))
  bottleDetail(subject)
  scatter.count=level===0?24:level===1?65:119
  spray(subject)
  unseal(t,near?2:level)
 }}
}

function garnish(scene,u){
 // A section of fruit, mint leaves and ice set the size of the bottle.
 const peel=material(u,`
  void main(){
   vec3 n=normalize(N);
   vec2 p=tex*vec2(294.,102.);
   float f=noise(p);
   float d=smoothstep(.73,.948,f);
   float v=sat(dot(n,normalize(vec3(-.36,.65,.91))));
   vec3 c=vec3(1.,.408,.009)*(.593+.551*v-.121*d);
   c+=vec3(.19,.13,.082)*noise(p*4.);
   c+=vec3(.152,.12,.053)*pulse(v-.881,24.);
   gl_FragColor=vec4(c,1.);
  }`)
 const flesh=material(u,`
  void main(){
   vec2 p=tex*2.-1.;
   float r=length(p),w=noise(p*49.),q=noise(p*349.);
   float theta=atan(p.y,p.x);
   float sections=theta*1.751+.129*sin(3.*theta)+.021*sin(2.*theta+4.*r)+.006*w;
   float v=abs(fract(sections)-.5);
   vec2 grain=vec2(sin(12.*theta)*12.,r*32.);
   float c1=noise(grain+vec2(.43*w,0.)),c2=noise(grain*1.832);
   vec3 fruit=mix(vec3(.921,.241,.017),vec3(1.,.808,.166),.068+.604*c1+.21*c2);
   float fibres=detail<.5?.5:noise(vec2(212.*theta,12.*r+.417*w));
   fruit+=vec3(.047,.127,.118)*fibres;
   fruit+=.136*pulse(c1-.69,212.);
   fruit*=.834+.226*smoothstep(.213,.74,r);
   fruit+=vec3(.068,.125,.175)*(q-.39)+.114*smoothstep(.69,.892,c2);
   vec3 rind=vec3(1.,.948,.729)*(.942+.091*w);
   float segment=1.-smoothstep(.008,.026,abs(r*v)-.004*w);
   fruit=mix(fruit,rind,.753*segment);
   fruit=mix(fruit,rind,1.-smoothstep(.057,.123,r+.041*w));
   float edge=r+.031*w+.029*sin(3.*theta)+.004*q;
   fruit=mix(fruit,rind,smoothstep(.869,.929,edge));
   fruit=mix(fruit,vec3(1.,.461,.036),smoothstep(.966,.993,r+.011*q));
   vec3 n=normalize(N);fruit*=.766+.284*sat(dot(n,normalize(vec3(.22,.494,.83))));
   gl_FragColor=vec4(fruit,1.);
  }`)
 const half=part(scene,-1.687,.813,-.327)
 half.rotation.set(-.359,.57,-.07,'YXZ')
 const peelShape=lathe([[0,-.759],[.163,-.738],[.399,-.666],[.543,-.567],[.722,-.367],[.806,-.184],[.826,-.061],[.83,.0]],74)
 const skin=place(half,peelShape,peel);skin.rotation.x=pi/2
 place(half,new T.CircleGeometry(.83,84),flesh,0,0,.002)
 const cut=part(scene,-1.596,.123,.896)
 cut.rotation.set(-1.42,-.118,.1,'YXZ')
 const slice=place(cut,new T.CylinderGeometry(.674,.679,.184,86,1,true),peel)
 slice.rotation.x=pi/2
 place(cut,new T.CircleGeometry(.676,86),flesh,0,0,.093)
 place(cut,new T.CircleGeometry(.678,86),flesh,0,0,-.093).rotation.y=pi
 const leafMat=material(u,`
 void main(){
  float x=tex.x-.5,y=tex.y;
  float veins=abs(fract(8.*y-1.891*abs(x)+.114*sin(y*42.))-.5);
  float ridge=pulse(x,1829.)+.31*(1.-smoothstep(.02,.136,veins));
  vec3 color=mix(vec3(.003,.184,.096),vec3(.631,.821,.133),.28*y+.172*noise(tex*90.));
  color+=vec3(.339,.36,.063)*ridge+.132*noise(tex*24.);
  color*=.853+.393*abs(normalize(N).y);
  gl_FragColor=vec4(color,1.);
 }`,{side:T.DoubleSide})
 function leaf(x,y,z,sz,angle,slope){
  const geo=new T.PlaneGeometry(1,1,9,29)
  const p=geo.attributes.position,uv=geo.attributes.uv
  for(let i=0;i<p.count;i++){
   const u=uv.getX(i)-.5,v=uv.getY(i)
   const profile=Math.pow(Math.max(0,sin(pi*v)),.77)
   p.setXYZ(i,u*.591*profile*sz*(.99+.025*sin(66*v)),sz*v,sz*(.112*sin(pi*v)-.182*Math.abs(u)*profile))
  }
  geo.computeVertexNormals()
  const mesh=place(scene,geo,leafMat,x,y,z)
  mesh.rotation.set(slope,.178,angle,'ZXY')
 }
 leaf(-1.38,1.126,-.94,1.407,.391,.021)
 leaf(-1.44,1.22,-.917,1.519,1.021,.144)
 leaf(-1.67,1.049,-.865,1.295,1.435,-.033)
 const ice=material(u,`
 void main(){
  vec3 n=normalize(N),v=normalize((viewMatrix*vec4(cameraPosition-pos,0.)).xyz);
  vec3 r=reflect(-v,n);
  vec2 uv=vec2(L.x+L.z*.824,L.y+.283*L.x);
  float d=noise(uv*8.+noise(uv*4.)*.56);
  float f=noise(uv*18.+d*.453);
  vec3 c=mix(vec3(.139,.361,.426),vec3(.746,.899,.929),.271+.587*d+.208*f);
  c+=.11*lit(r);
  float frost=smoothstep(.43,.863,f)*.364+(detail<.5?.034:.069*noise(uv*224.));
  float rim=pow(1.-abs(dot(v,n)),1.5);
  float crack=pulse(d-.447,2582.);
  float edge=smoothstep(.249,.329,min(max(abs(L.x),abs(L.y)),max(min(abs(L.x),abs(L.y)),abs(L.z))));
  c+=.108*edge+.136*crack+.14*frost;
  gl_FragColor=vec4(c,.553+.311*rim+.132*edge+.08*frost);
 }`,{transparent:true,depthWrite:false,side:T.DoubleSide})
 const cube=new RoundedBoxGeometry(.76,.744,.743,3,.102),adjust=cube.attributes.position
 for(let i=0;i<adjust.count;i++){
  const x=adjust.getX(i),y=adjust.getY(i),z=adjust.getZ(i)
  adjust.setXYZ(i,x+.023*sin(y*14+3*z),y+.019*sin(x*15+z*12),z+.021*sin(y*21+x*7))
 }
 cube.computeVertexNormals()
 for(const [x,y,z,spin,s] of [[1.524,.377,.603,.61,1.02],[1.258,.334,-.436,-.243,.84],[2.22,.314,-.253,-.519,.88],[1.579,1.025,-.023,.214,.914]]){
  const c=place(scene,cube,ice,x,y,z,1);c.rotation.set(y>.4?.19:0,spin,y>.4?-.156:0);c.scale.setScalar(s)
 }
 const shadowMat=material(u,`
  void main(){
   vec2 a=tex*2.-1.;float f=dot(a,a);
   gl_FragColor=vec4(.008,.055,.078,.57*exp(-3.334*f)*(1.-smoothstep(.6,1.,f)));
  }`,{transparent:true,depthWrite:false})
 const shade=(x,z,w,h)=>place(scene,new T.PlaneGeometry(w,h),shadowMat,x,.003,z,-2).rotation.x=-pi/2
 shade(-1.636,-.591,3.181,2.67);shade(-1.591,.825,1.99,1.834)
 shade(1.71,.117,3.323,2.842);shade(1.524,.601,1.415,1.32)
 const glints=material(u,`
  void main(){
   vec3 p=normalize(N),v=normalize((viewMatrix*vec4(cameraPosition-pos,0.)).xyz);
   vec3 r=reflect(-v,p);
   float f=pow(sat(1.-abs(dot(v,p))),2.);
   vec3 c=mix(vec3(.071,.216,.281),vec3(.61,.871,.876),.17+.22*r.y);
   c+=lit(r)*(.24+.53*f)+vec3(.778,.934,.976)*pulse(p.x-.23,14.)*pulse(p.y+.4,13.);
   gl_FragColor=vec4(c,.83);
  }`,{transparent:true,depthWrite:false})
 const scatter=new T.InstancedMesh(new T.SphereGeometry(1,12,8),glints,119)
 const m=new T.Object3D()
 for(let i=0;i<119;i++){
  const a=rand(i*7+45)*pi,r=1.181+1.83*rand(5*i)
  const s=.013+.084*rand(i+16)**3
  m.position.set(r*cos(a),.003,(.8+r*.57)*sin(a));m.scale.set(1.26*s,.511*s,s);m.updateMatrix()
  scatter.setMatrixAt(i,m.matrix)
 }
 scene.add(scatter)
 scatter.computeBoundingSphere()
 return scatter
}
