import * as T from 'three'
import {mount,freeWorld} from '../kit.js'
import {optics} from './micro-optics.js'

// A drawn-from-math leaf epidermis. All objectives sample the same specimen
// space. No image pyramid, network photos or duplicated animation frames.
const vertexShader=`
 varying vec2 coord;
 void main(){coord=uv;gl_Position=vec4(position.xy,.0,1.);}
`
const specimen=`
 uniform float span,aperture;
 uniform vec2 origin;
 varying vec2 coord;

 vec2 hash(vec2 p){
  vec3 k=fract(vec3(p.xyx)*vec3(.109,.217,.134));
  k+=dot(k,k.yzx+31.71);
  return fract((k.xx+k.yz)*k.zy);
 }
 float noise(vec2 p){
  vec2 c=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(c).x,hash(c+vec2(1.,.0)).x,f.x),mix(hash(c+vec2(.0,1.)).x,hash(c+1.).x,f.x),f.y);
 }
 float membrane(float distance,float radius,float aa){
  return 1.-smoothstep(radius-aa,radius+aa,abs(distance));
 }
 vec2 twist(vec2 p,float a){
  float c=cos(a),s=sin(a);
  return mat2(c,s,-s,c)*p;
 }
 void main(){
  vec2 xy=(coord-.5)*span+origin;
  float aa=max(.00155,fwidth(xy.x)*.71);
  float gr=noise(xy*66.4);
  float cyt=noise(xy*6.)*.683+.317*noise(xy*18.7);
  vec2 p=twist(xy,.26)*vec2(.882,1.12);
  // Warped Voronoi partitions produce irregular, joined pavement cells.
  p+=.146*vec2(sin(p.y*6.6+p.x*2.531),cos(p.x*6.57-p.y*1.367));
  p+=.028*vec2(sin(p.y*16.8+p.x*8.2),cos(p.x*19.64-p.y*3.26));
  p+=.016*cyt;
  vec2 tile=floor(p),delta=fract(p),jitter=vec2(0.);
  float nearest=3.,nextD=3.;
  vec2 offset=vec2(0.);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   vec2 cell=vec2(float(i),float(j)),seed=hash(tile+cell);
   vec2 v=cell+.5+(seed-.5)*.612-delta;
   float d=dot(v,v);
   if(d<nearest){nextD=nearest;nearest=d;offset=v;jitter=seed;}
   else nextD=min(nextD,d);
  }
  float boundary=.59*(sqrt(nextD)-sqrt(nearest));
  float edge=exp(-max(.0,boundary)*14.);
  vec3 color=mix(vec3(.436,.595,.271),vec3(.764,.857,.607),clamp(cyt*.56+.25*jitter.x+.15*gr+.096,0.,1.));
  color*=.97+.08*noise(xy*.98);
  color*=1.-edge*(.34+.165*gr);
  color*=1.-.51*membrane(boundary,.013,aa);
  color+=vec3(.216,.228,.184)*membrane(boundary-.027,.009,aa);
  // Faint nuclei and moving-light highlights below the epidermis.
  vec2 sub=offset-.367*(jitter-.5);
  float nucleus=length(sub*vec2(.81,1.28));
  color*=1.-.19*(1.-smoothstep(.056,.079,nucleus));
  color*=1.-.18*membrane(nucleus-.057,.005,aa);
  color+=.107*(1.-smoothstep(.0,.024,length(sub+vec2(.006,.012))));
  vec2 index=floor(xy/3.134+.5);
  vec2 drift=hash(index);
  vec2 middle=index*3.134+(drift-.5)*1.293;
  if(index.x==.0&&index.y==.0)middle=vec2(.0);
  vec2 g=twist(xy-middle,drift.y*2.19-.34);
  g*=.957+drift.x*.198;
  float outer=length(g*vec2(1.306,.887));
  if(outer<.8){
   float haze=1.-smoothstep(.378,.668,outer);
   float body=1.-smoothstep(.382-aa,.397+aa,outer);
   color=mix(color,vec3(.676,.771,.385)*(.84+.3*cyt),haze*.83);
   color*=1.-.216*membrane(outer-.426,.009,aa);
   color+=.083*membrane(outer-.444,.007,aa);
   float bend=max(.0,1.-g.y*g.y*6.64);
   float dist=abs(g.x)-(.056+.034*bend+.069*aperture*bend);
   float wall=length(vec2(dist/(.073+.037*bend),g.y/.394));
   float guard=1.-smoothstep(.981-aa*5.,1.015+aa*5.,wall);
   float mid=length(vec2(g.x/(.003+.061*aperture),g.y/.306));
   // The two guard cells enclose the pore. Their inner walls approach
   // each other continuously and remain distinct from the surrounding wall.
   float hole=1.-smoothstep(.922,1.056,mid);
   color=mix(color,vec3(.028,.068,.046),body*hole*(.46+.54*aperture));
   color+=vec3(.196,.174,.111)*membrane(mid-1.09,.095,aa*3.);
   vec3 pair=mix(vec3(.061,.177,.031),vec3(.521,.659,.181),.712*cyt+.247*gr);
   pair*=1.184-.36*wall;
   pair+=vec3(.141,.142,.051)*smoothstep(.42,.86,wall);
   pair*=1.-.527*membrane(wall-.962,.069,aa*4.);
   pair+=vec3(.343,.348,.242)*membrane(wall-.824,.045,aa*3.);
   // Chloroplasts lie within the paired cells. The coordinate system
   // follows their deformation as the central aperture changes.
   vec2 bead=vec2(dist*20.6,g.y*19.9+sign(g.x)*1.28);
   vec2 c=fract(bead)-.5+(hash(floor(bead))-.5)*.395;
   float d=length(c);
   float chl=(1.-smoothstep(.24,.394,d))*(1.-smoothstep(.68,.869,wall));
   pair=mix(pair,vec3(.021,.196,.048)*(.81+gr*.471),chl*.947);
   pair+=.245*(1.-smoothstep(.0,.152,length(c+vec2(.081,-.097))))*chl;
   color=mix(color,pair,guard);
   color*=1.-.302*membrane(wall-1.037,.042,aa*4.);
   float fold=abs(g.y)-.382;
   color*=1.-.27*membrane(fold,.005,aa)*(1.-smoothstep(.001,.079,abs(g.x)));
  }
  gl_FragColor=vec4(clamp(color,.0,1.),1.);
 }
`

const ocularShader=`
 varying vec2 coord;
 uniform sampler2D imageMap;
 uniform vec2 panel,screen;
 uniform float radius,blur,roomLight;
 void main(){
  vec2 p=(coord*screen-panel)/radius;
  float r=length(p);
  vec3 backdrop=mix(vec3(.0018,.008,.015),vec3(.015,.033,.048),exp(-abs(r-1.)*4.15));
  vec3 col=backdrop;
  if(r<1.075){
   vec2 uv=p*(.46+.016*r*r)+.5;
   vec2 dr=p*.00075*r;
   float soften=blur*.0097+.00052*r*r;
   float mip=max(.0,blur*1.73-.15);
   vec3 light=vec3(texture2D(imageMap,uv+dr,mip).r,texture2D(imageMap,uv,mip).g,texture2D(imageMap,uv-dr,mip).b);
   if(blur>.08){
    for(int k=0;k<8;k++){
     float a=float(k)*.785398;
     light+=texture2D(imageMap,uv+vec2(cos(a),sin(a))*soften,mip).rgb;
    }
    light/=9.;
   }
   float rim=smoothstep(.82,1.07,r);
   col=light*vec3(1.024,1.,.94)*(1.147-.211*r*r-.42*rim);
   col=mix(col,backdrop,smoothstep(.988,1.,r));
   col+=vec3(.027,.058,.07)*exp(-abs(r-1.007)*84.);
   float angle=atan(p.y,p.x);
   float thick=1.-smoothstep(.001,.008,abs(sin(angle*2.)));
   float ticks=(1.-smoothstep(.001,.004,abs(sin(angle*24.))))*(1.-smoothstep(.01,.017,abs(r-1.029)));
   col+=vec3(.251,.358,.414)*(ticks+thick*smoothstep(1.006,1.011,r)*(1.-smoothstep(1.051,1.054,r)));
  }
  col+=vec3(.126,.236,.338)*(.69-.46*roomLight)*exp(-abs(r-1.056)*319.);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`

function slideView(){
 const eye=new T.Scene(),slide=new T.Scene(),cam=new T.Camera()
 const texture=new T.WebGLRenderTarget(32,32,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const uv={value:new T.Vector2()},diameter={value:10},opening={value:0}
 const screen={value:new T.Vector2()},panel={value:new T.Vector2()},radius={value:300},blur={value:0},roomLight={value:0}
 const surface=(host,fragmentShader,uniforms)=>{
  const m=mount(host,new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false}),0,0,0,false)
  m.frustumCulled=false
 }
 surface(slide,specimen,{origin:uv,span:diameter,aperture:opening})
 surface(eye,ocularShader,{screen,panel,radius,blur,roomLight,imageMap:{value:texture.texture}})
 let last=''
 return {
  draw(s,{w,h,bias,vertical,level,renderer,light}){
   const read=optics(s)
   screen.value.set(w,h)
   panel.value.set(.5*w-bias,.5*h+vertical)
   radius.value=Math.max(68,Math.min((w-2*bias)*.435,(h-2*vertical)*.406))
   blur.value=read.blur
   roomLight.value=light
   const resolution=[512,768,1152][level]
   const key=[s.fieldX,s.fieldY,s.opening,read.span,resolution].join('/')
   if(last!==key){
    uv.value.set(s.fieldX,s.fieldY);diameter.value=read.span;opening.value=s.opening
    texture.setSize(resolution,resolution)
    const output=renderer.getRenderTarget()
    try{
     renderer.setRenderTarget(texture)
     renderer.render(slide,cam)
     last=key
    }finally{renderer.setRenderTarget(output)}
   }
   renderer.render(eye,cam)
  },
  dispose(){texture.dispose();freeWorld(eye);freeWorld(slide)}
 }
}
export function microscopy(frame,model){
 const turret=model.getObjectByName('Nosepiece'),wheel=model.getObjectByName('FocusWheel'),stage=model.getObjectByName('Stage')
 const nominal=stage.position.y
 const eyepieces=model.getObjectByName('Eyepieces')
 let ocular
 return {
  update(s){
   turret.rotation.y=s.ring
   wheel.rotation.x=(s.stage-50)*.086
   stage.position.y=nominal+(s.stage-50)*.000302
  },
  pick(m){
   if(m===turret)return 'nextObj'
   if(m===stage)return 'center'
   if(m===eyepieces)return 'micro'
   if(m===wheel)return 'fine'
  },
  special(s,args){
   if(!s.micro)return false
   ocular??=slideView()
   ocular.draw(s,args)
   return true
  },
  dispose(){ocular?.dispose()}
 }
}
