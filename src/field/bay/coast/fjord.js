import * as T from 'three'
import {windField} from '../sea.js'
import {mooring} from './swell.js'
import {V,mount,pi} from '../kit.js'

export {surfaceHeight as seaHeight} from './tidewatch.js'
const vapor=`
 uniform sampler2D fjord;
 uniform vec4 sky;
 uniform vec2 air;
 uniform sampler2D cloudMap;
 uniform float dusk;
 const vec3 lightDir=vec3(-.764,.427,-.484);
 vec3 viewAt(vec3 d){
  // Mirrored cubic panorama. Longitude repeats over a complete revolution.
  float a=atan(d.x,-d.z);
  float y=.375+(d.y>0.?1.57:1.21)*asin(clamp(d.y,-1.,1.));
  // Reduce the longitude before computing its gradients. At the -Z
  // branch cut atan jumps by four texture widths and used to sample
  // the coarsest mip on a single line of pixels through sky and sea.
  vec2 skyUV=vec2(.586+a*.636619772,clamp(y,.007,.997));
  vec2 gx=dFdx(skyUV),gy=dFdy(skyUV);
  gx.x-=4.*floor(.5+gx.x*.25);
  gy.x-=4.*floor(.5+gy.x*.25);
  vec3 backdrop=textureGrad(fjord,skyUV,gx,gy).rgb;
  backdrop=mix(backdrop,vec3(.067,.204,.394),smoothstep(.81,1.48,y));
  backdrop=mix(backdrop,vec3(.012,.105,.16),1.-smoothstep(-.32,.26,y));
  float l=clamp(dot(d,lightDir),0.,1.);
  float low=exp(-abs(y-.461)*5.1);
  vec3 day=backdrop*vec3(1.121,1.076,1.047)+vec3(1.51,1.2,.81)*(.165*pow(l,9.)+.416*pow(l,96.)+12.*pow(l,2600.));
  day+=low*vec3(.052,.036,.031);
  vec3 evening=backdrop*vec3(.178,.234,.436)+vec3(.657,.259,.117)*pow(l,5.)*(.091+.61*backdrop.r);
  evening+=low*vec3(.074,.039,.037)*(.36+.94*pow(l,4.));
  vec3 color=mix(day,evening,dusk);
  float front=sky.w;
  vec3 dim=vec3(.55,.66,.81)*(.51+.58*dot(color,vec3(.26,.61,.13)));
  vec3 haze=mix(dim,vec3(.136,.184,.282),dusk);
  return mix(color,haze,(.18+.42*smoothstep(.36,1.,y))*front);
 }
`
const fragmentEnd=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export function coastalTexture(image,wrap=T.ClampToEdgeWrapping){
 const tex=new T.Texture(image)
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=wrap
 tex.anisotropy=4;tex.needsUpdate=true
 return tex
}
// The glass is two-sided only in the central hall. Its reflection follows the
// current eye, while the instruments behind the glass move with depth parallax.
export function windowMaterial(env,inside=false){
 const mat=new T.ShaderMaterial({
  uniforms:env,transparent:inside,depthWrite:!inside,side:T.DoubleSide,
  vertexShader:`
   varying vec3 p,n,studio; varying vec2 coord;
   void main(){
    studio=vec3(.0);
    #ifdef USE_INSTANCING_COLOR
     studio=instanceColor;
    #endif
    vec4 pt=vec4(position,1.);
    vec3 nl=normal;
    #ifdef USE_INSTANCING
     pt=instanceMatrix*pt;
     nl=mat3(instanceMatrix)*nl;
    #endif
    n=normalize(mat3(modelMatrix)*nl);
    coord=uv;
    p=(modelMatrix*pt).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:vapor+`
   uniform sampler2D lab,engineering,botany;
   varying vec3 p,n,studio; varying vec2 coord;
   void main(){
    vec3 v=normalize(cameraPosition-p);
    vec3 nn=normalize(gl_FrontFacing?n:-n);
    float f=pow(clamp(1.-abs(dot(v,nn)),0.,1.),3.5);
    vec3 span=cross(nn,vec3(0.,1.,0.));
    float face=dot(span,p);
    // Very small variations between individual curtain-wall panes.
    float warp=sin(face*4.324+p.y*.71)*.0017+cos(p.y*2.51+face*.69)*.002;
    vec3 dir=reflect(-v,normalize(nn+span*warp));
    vec3 reflection=viewAt(dir);
    vec2 ray=vec2(dot(v,span),-v.y)/max(.581,dot(v,nn));
    vec2 pane=coord+ray*vec2(.081,.186);
    vec2 uv=vec2(.043+.914*pane.x,.108+.81*pane.y);
    // Recessed room and floor returns. Planes facing sideways reveal
    // equipment bays as the camera passes the mullions.
    float floorLight=smoothstep(-.017,.123,pane.y);
    vec2 folded=1.-abs(1.-abs(uv));
    vec3 work;
    if(studio.r>.5||studio.b>.5){
     bool top=studio.g<.5;
     vec2 atlas=vec2(folded.x,clamp(folded.y,.019,.982)*.475+(top?.509:.012));
     work=studio.b>.5?texture2D(botany,atlas).rgb:texture2D(engineering,atlas).rgb;
    }else{
     work=texture2D(lab,folded).rgb;
    }
    float light=smoothstep(.416,.989,coord.y);
    float margin=smoothstep(.0,.098,min(min(coord.x,1.-coord.x),min(coord.y,1.-coord.y)));
    vec3 lamp=mix(vec3(.874,.901,.972),vec3(2.53,1.566,.837),dusk);
    vec3 body=work*lamp*(.676+light*.328)*(.526+.474*floorLight);
    body*=.54+.46*margin;
    body+=vec3(.005,.011,.027);
    float eyeLight=pow(max(0.,dot(lightDir,dir)),300.);
    vec3 col=mix(body,reflection*vec3(.551,.77,.871),.178+.648*f+light*.151)+vec3(1.,.72,.34)*eyeLight;
    col+=vec3(.045,.05,.058)*pow(max(.0,1.-abs(nn.y)),3.)*smoothstep(.572,.969,coord.y);
    ${inside?`float alpha=(gl_FrontFacing?.247:.091)+.47*f;
    if(studio.g>.995&&studio.r<.03&&studio.b<.03)alpha=.094+.51*f;
    col=reflection*vec3(.67,.86,.97)+vec3(.017,.041,.063);
    gl_FragColor=vec4(col,alpha);`:'gl_FragColor=vec4(col,1.);'}
   `+fragmentEnd
 })
 mat.forceSinglePass=true
 return mat
}
export function coastalWater(scene,renderer,env){
 const sky=mount(scene,new T.SphereGeometry(370,38,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:env,
  vertexShader:`varying vec3 dir;
   void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.); }`,
  fragmentShader:vapor+`
   varying vec3 dir;
   void main(){
    vec3 v=normalize(dir);
    vec3 rgb=viewAt(v);
    // Moving banks of low cloud in front of the mountain panorama.
    vec2 drift=v.xz/(.36+max(-.17,v.y));
    float swellCloud=texture2D(cloudMap,drift*.473-air*.00082).b;
    float lace=texture2D(cloudMap,drift*1.26+vec2(.13,.59)-air*.00104).b;
    float bank=smoothstep(.34,.757,.68*swellCloud+.32*lace);
    float fogBand=exp(-abs(v.y-.029-.107*swellCloud)*14.);
    vec3 mist=mix(vec3(.886,.888,.847),vec3(.181,.205,.283),dusk);
    float veil=bank*min(.78,(.26+.63*sky.w)*fogBand+.333*sky.w*smoothstep(.12,.48,v.y));
    rgb=mix(rgb,mist,veil);
    // Sparse, fixed points in the upper twilight sky. Stereographic
    // coordinates avoid both a longitude seam and a singularity overhead.
    if(v.y>.155&&dusk>.37){
     vec2 cell=117.*v.xz/(1.+v.y);
     vec2 id=floor(cell);
     vec3 s=fract(vec3(id.xyx)*vec3(.1031,.11369,.13787));
     s+=dot(s,s.yzx+19.19);
     s=fract((s.xxy+s.yzz)*s.zyx);
     vec2 pos=fract(cell)-.165-.67*s.xy;
     float star=exp2(-dot(pos,pos)*230.)*smoothstep(.945,1.,s.z);
     float air=smoothstep(.155,.439,v.y)*smoothstep(.37,1.,dusk);
     rgb+=vec3(.297,.336,.382)*star*air;
    }
    gl_FragColor=vec4(rgb,1.);
   `+fragmentEnd
 }),0,0,0,false)
 sky.renderOrder=1001;sky.frustumCulled=false
 const wind=windField(),buffer=new T.WebGLRenderTarget(704,396)
 env.cloudMap={value:wind}
 const mirror=new T.PerspectiveCamera(),dir=V(),matrix=new T.Matrix4()
 const footprint={value:new T.Vector4()},sampleContact={value:new T.Vector3()}
 const uniforms={...env,footprint,sampleContact,ruler:{value:0},waves:{value:wind},reflection:{value:buffer.texture},refMatrix:{value:matrix},strength:{value:0},detail:{value:2}}
 // Fine triangles in the bay, progressively more space between vertices
 // toward the horizon. No texture scrolling is used for the water silhouette.
 // Retain the distant grid, adding physical samples through the instrument
 // and the gauge. Even the shortest permitted wave has >35 samples here.
 const axis=(mid,mark)=>{
  const v=[]
  for(let j=-54;j<=54;j++){
   const a=j/54,x=a*(60+316*Math.pow(a,6))
   if(Math.abs(x-mid)>4.8)v.push(x)
  }
  for(let j=-16;j<=16;j++)v.push(mid+.28*j)
  v.push(mark)
  return v.sort((a,b)=>a-b)
 }
 const xs=axis(mooring.x,mooring.x+2.068*mooring.dz),zs=axis(mooring.z,mooring.z-2.068*mooring.dx)
 const plane=new T.PlaneGeometry(2,2,xs.length-1,zs.length-1)
 const attr=plane.attributes.position
 for(let i=0;i<attr.count;i++)attr.setXY(i,xs[i%xs.length],-zs[Math.floor(i/xs.length)])
 uniforms.buoy={value:new T.Vector4(mooring.x,mooring.z,mooring.dx,mooring.dz)}
 const water=mount(scene,plane,new T.ShaderMaterial({
  uniforms,
  vertexShader:`
   uniform mat4 refMatrix;
   uniform vec4 swell,buoy,sky;
   uniform float t;
   varying vec3 wp;
   varying vec4 ref;
   void main(){
    wp=(modelMatrix*vec4(position,1.)).xyz;
    ref=refMatrix*vec4(wp.x,swell.x*swell.z*sin(swell.y),wp.z,1.);
    wp.y=.056*sin(wp.x*.49+wp.z*.77+t*1.12)+.034*sin(wp.z*1.81-wp.x*.342+t*1.3)+.024*cos(wp.x*1.87-wp.z*.4-t*.88);
    wp.y=wp.y*(.78+.69*sky.z)+sky.z*(.19*sin(.479*wp.x+.19*wp.z-t*1.72)+.064*sin(.34*wp.z-.21*wp.x+t*1.01));
    if(swell.x>.5){
     vec2 dp=wp.xz-buoy.xy;
     float amount=1.-smoothstep(3.36,7.8,length(dp));
     float phase=swell.y-swell.w*dot(dp,buoy.zw);
     wp.y=mix(wp.y,swell.z*sin(phase),amount);
    }
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`,
  fragmentShader:vapor+`
   uniform sampler2D waves,reflection;
   uniform float strength,t;
   uniform vec4 footprint,swell,buoy,vessel;
   uniform float ruler;
   uniform vec3 sampleContact;
   uniform int detail;
   varying vec3 wp;
   varying vec4 ref;
   void main(){
    vec2 p=wp.xz;
    float distanceToEye=length(wp-cameraPosition);
    vec3 eye=normalize(cameraPosition-wp);
    vec3 a=texture2D(waves,p*vec2(.045,.083)+t*vec2(-.006,.011)).rgb;
    vec3 b=texture2D(waves,p*vec2(.094,.245)+t*vec2(.017,-.022)+.009*a.xy).rgb;
    vec3 c=vec3(.5,.5,b.z);
    if(detail>0||swell.x>.5)c=texture2D(waves,p.yx*vec2(.472,.219)+t*vec2(-.035,.028)).rgb;
    vec2 slope=(a.xy-.5)*vec2(.257,.42)+(b.xy-.5)*vec2(.269,.432)+(c.yx-.5)*vec2(.162,.264);
    slope*=.688+.726*sky.z;
    slope+=sky.z*vec2(.091,.036)*cos(.479*p.x+.19*p.y-t*1.72);
    // Disturb the sea immediately around wet hardware, including the
    // sampler, without painting a travelling texture on top of the water.
    vec2 spot=p-sampleContact.xy;
    float gap=length(spot);
    vec2 offset=p-vec2(-30.75,11.17);
    float edgeDist=length(vec2(dot(footprint.xy,offset),dot(vec2(-footprint.y,footprint.x),offset)*.55));
    float splash=0.;
    if(gap<2.35){
     float immersed=1.-smoothstep(.61,1.47,abs(sampleContact.z+.79));
     float r=gap-mix(.045,.512,immersed);
     float contact=(1.-smoothstep(.03,1.49,abs(r)))*(1.-smoothstep(-.07,.24,sampleContact.z));
     float wave=sin(22.*r-5.61*t+1.9*b.z);
     slope+=spot/max(.075,gap)*wave*contact*(.056+.086*immersed);
     splash+=contact*max(.0,wave)*(.061+.61*immersed);
    }
    float around=footprint.z*(1.-smoothstep(.0,1.17,abs(edgeDist-1.27)));
    if(around>.001){
     float wave=sin(16.*edgeDist-4.33*t+b.z*2.6);
     slope+=wave*around*.061*normalize(offset+.001);
     splash+=around*max(0.,wave)*.32;
    }
    vec2 dp=p-buoy.xy;
    float d2=dot(dp,dp);
    if(d2<61.){
     float d=sqrt(d2);
     // Broken foam gathers at the leading rim. Short ripples curl away
     // from the sidewall, leaving dark patches of open water between them.
     float foamNoise=texture2D(waves,dp*vec2(.874,1.139)+t*vec2(.038,-.026)+.043*c.yx).z;
     float margin=d-1.105+.23*(foamNoise-.432)+.076*(a.z-.44);
     float ring=1.-smoothstep(.008,.291,abs(margin));
     float scud=smoothstep(.348,.645,foamNoise*.674+b.z*.46);
     float ripples=sin(margin*28.-t*5.23+1.75*a.z)*(1.-smoothstep(0.,1.047,abs(margin)));
     slope+=dp/max(.2,d)*(.074*ripples+.048*ring);
     splash+=ring*(.112+.536*scud)+.161*max(0.,ripples)*scud;
     if(ruler>.5){
      vec2 delta=dp-2.068*vec2(buoy.w,-buoy.z);
      float r=length(delta);
      float wake=exp2(-4.4*r*r);
      slope+=delta/max(.1,r)*.114*sin(37.*r-2.88*t)*wake;
      splash+=.26*wake*scud;
     }
     if(swell.x>.5){
      float phase=swell.y-swell.w*dot(dp,buoy.zw);
      float mask=1.-smoothstep(3.36,7.8,d);
      slope=mix(slope,slope*.76+buoy.zw*swell.w*swell.z*cos(phase),mask);
     }
    }
    vec3 n=normalize(vec3(slope.x,1.,slope.y));
    vec3 bounce=reflect(-eye,n);
    float fresnel=pow(clamp(1.-dot(eye,n),.0,1.),4.12);
    float q=length(p/vec2(33.2,22.2));
    float rock=(q-.998)*24.+sin(p.y*.65)+.75*cos(p.x*.94)+1.71*(a.z-.4);
    // The shore is cut away under the marine hangar. There is no
    // breaking surf along the imaginary ellipse inside the cut-out.
    float cove=max(abs(p.x+31.)-6.63,abs(p.y-4.)-7.8);
    rock=max(rock,-cove-.19);
    float wharf=max(abs(p.x)-3.02,abs(p.y-25.)-15.);
    float port=max(abs(p.x+31.)-6.25,abs(p.y-2.4)-5.15);
    float starboard=max(abs(p.x-31.54)-1.95,abs(p.y+.65)-11.55);
    vec2 hull=p-vec2(37.28,-.24);
    hull=mat2(.9953,.09685,-.09685,.9953)*hull;
    float width=2.82-.275*smoothstep(5.,10.,-hull.y)-2.69*pow(smoothstep(1.13,9.61,hull.y),2.15);
    float side=max(abs(hull.x)-width,abs(hull.y+.14)-9.72);
    float shadow=min(min(rock,wharf),min(port,starboard));
    float shallow=1.-smoothstep(-.12,9.4,rock+6.*(a.z-.53)+2.4*sin(.62*p.x));
    vec3 bottom=mix(vec3(.006,.061,.093),vec3(.007,.17,.163),shallow)*(.54+a.z*.54+.44*b.z);
    float under=1.-smoothstep(.49,2.37,edgeDist);
    float shelter=1.-smoothstep(-.32,1.23,side);
    bottom*=.22+.78*smoothstep(-1.,2.28,shadow);
    bottom*=1.-.59*shelter-under*footprint.w;
    bottom*=.43+.57*smoothstep(.912,3.2,d2);
    vec3 ft=mix(vec3(.035,.099,.162),vec3(.27,.43,.65),smoothstep(-.11,.76,bounce.y));
    ft*=mix(vec3(1.),vec3(.093,.17,.3),dusk);
    bottom*=mix(vec3(1.),vec3(.085,.163,.292),dusk);
    if(strength>0.&&ref.w>0.){
     vec2 uv=ref.xy/ref.w*.5+.5+slope*vec2(.076,.146);
     vec2 edge=min(uv,1.-uv);
     float k=smoothstep(.0,.05,min(edge.x,edge.y));
     ft=mix(ft,texture2D(reflection,clamp(uv,.002,.998)).rgb,k*strength);
    }
    float l=clamp(dot(bounce,lightDir),0.,1.);
    float glint=.26*pow(l,82.)+10.3*pow(l,1680.);
    float grain=texture2D(waves,vec2(.872,.641)*p+c.xy*.058+t*vec2(.014,-.008)).z;
    float froth=smoothstep(.573,.788,b.z*.29+c.z*.63+grain*.55);
    float shore=(1.-smoothstep(.0,1.24,abs(rock-.34*sin(t*1.94+p.x*.44))))*smoothstep(-.65,.69,cove);
    float seam=1.-smoothstep(.0,.405,abs(side-.07+.09*sin(p.y*3.+t*2.1)+.24*(b.z-.425)));
    float weather=texture2D(waves,p*vec2(.016,.013)+.048*b.xy+t*vec2(-.002,.0022)).z;
    float strings=smoothstep(.13,.211,abs(c.x-.5)+abs(c.y-.5));
    float foam=(.67*shore+.52*seam+splash)*froth;
    // Retain the launch's curved track in world space. The signed
    // area of the two normalised radius vectors gives the trailing
    // arc, while its radial error gives the cross-track distance.
    vec2 radii=vec2(59.,45.5);
    vec2 oval=p/radii;
    vec2 origin=vessel.xy/radii;
    float radial=length(oval);
    float behind=(origin.x*oval.y-origin.y*oval.x)*52.;
    vec2 delta=p-vessel.xy;
    float aft=-dot(delta,vessel.zw);
    float crosswise=abs(dot(delta,vec2(-vessel.w,vessel.z)));
    float shadowHull=smoothstep(.0,1.51,2.41-crosswise)*(1.-smoothstep(3.26,5.,abs(aft)));
    bottom*=1.-.77*shadowHull;
    if(dot(origin,oval)>.45&&behind> -4.5&&behind<33.&&abs(radial-1.)<.29){
     float back=mix(aft,behind,smoothstep(3.,9.,aft));
     float beam=mix(crosswise,abs(radial-1.)*51.,smoothstep(1.,10.,aft));
     float rake=back+3.7;
     float spread=.41+.278*rake;
     float churn=.32*grain+.28*c.z+.19*b.z+.21*a.z;
     float rough=texture2D(waves,p*.206+.113*b.xy+vec2(.025,-.071)*t).b;
     float rippleNoise=texture2D(waves,p*.711+.121*a.xy+vec2(-.02,.098)*t).b;
     float jets=.63*rough+.37*rippleNoise;
     float debris=smoothstep(.33,.704,.41*jets+.59*churn);
     float scatter=(.32+smoothstep(.0,21.,rake))*(2.3*(rough-.512)+1.8*(churn-.491));
     beam=abs(beam+scatter);
     float rail=abs(beam-spread-.99*(jets-.5));
     float edge=(1.-smoothstep(.0,.54+.114*rake,rail))*(1.-smoothstep(3.,26.,back))*smoothstep(.12,1.84,rake);
     float race=(1.-smoothstep(.0,1.74+.148*back,beam))*(1.-smoothstep(5.,33.,back))*smoothstep(2.5,4.7,back);
     float ripple=.46+.54*sin(rail*6.9+t*3.+3.7*a.z+2.74*b.z);
     float scallops=sin(2.114*back-4.1*beam+4.579*b.z+t*1.62);
     float arcs=(1.-smoothstep(.15,1.,beam/(.3+.31*max(0.,rake))))*smoothstep(1.,4.,back)*(1.-smoothstep(6.,23.,back));
     float wash=(edge*(.954+.521*ripple)+race*1.88+.69*arcs*smoothstep(.15,.83,scallops))*(.114+debris*1.22);
     foam+=wash;
     bottom+=vec3(.02,.197,.164)*(.58*edge+race+arcs*.531)*(1.-.89*dusk);
    }
    // Wind transports whitecaps. The observation staff retains its
    // separate measured sine wave and never acquires a second crest.
    float cap=texture2D(waves,p*vec2(.334,.79)-air*.032).z;
    foam+=smoothstep(.648,.906,.48*cap+.35*grain+.17*b.z)*smoothstep(.36,.93,sky.z)*.733*(1.-swell.x);
    float facets=(.473*weather+.42*a.z+.107*b.z);
    bottom*=.754+.57*facets;
    float grazing=.09+.689*fresnel;
    vec3 rgb=mix(bottom,ft,grazing)+vec3(1.,.82,.61)*glint*(1.-.976*dusk);
    rgb=mix(rgb,vec3(.56,.77,.852)*(1.-.87*dusk),clamp(foam,.0,.96));
    float gleam=smoothstep(.486,.766,a.z*.41+b.z*.49+c.z*.13);
    float glitter=pow(clamp(.16+grain*.51+strings*.373,.0,1.),7.);
    rgb+=vec3(.056,.085,.126)*(1.-.85*dusk)*gleam*(.054+.89*grain)*(.117+.883*fresnel);
    rgb+=vec3(.27,.395,.51)*glitter*gleam*(1.-.936*dusk);
    // Keep wave contrast at the waterline. A photograph used unfiltered
    // at a grazing angle otherwise looks frozen relative to the foreground.
    if(distanceToEye>58.){
     vec3 farRay=normalize(-eye+vec3(slope.x*.044,(slope.x-slope.y)*.024,.0));
     farRay.y=min(-.001,farRay.y);
     vec3 remote=viewAt(farRay);
     vec3 band=remote*(.793+.24*facets+.117*gleam);
     rgb=mix(rgb,band,smoothstep(58.,162.,distanceToEye)*.79);
     rgb=mix(rgb,viewAt(-eye),smoothstep(168.,352.,distanceToEye));
    }
    rgb=mix(rgb,vec3(.22,.327,.396)*(1.-.78*dusk),sky.w*(.07+.41*smoothstep(38.,180.,distanceToEye)));
    gl_FragColor=vec4(rgb,1.);
   `+fragmentEnd
 }),0,0,0,false)
 water.rotation.x=-pi/2;water.renderOrder=980
 let stamp=-1,night=-1,previousPhase=-1,amplitude=-1,period=-1
 const last=new T.Matrix4(),projection=new T.Matrix4()
 function reflect(cam,level,inside,skip,rig,gear,wave){
  const azimuth=.21+(rig?.yaw||0),height=rig?.lift??.35
  footprint.value.set(Math.cos(azimuth),-Math.sin(azimuth),Math.max(0,1-height*2.9),.73-.5*height)
  sampleContact.value.set(gear.x,gear.z,gear.height)
  const now=performance.now()*.001
  const close=env.swell.value.x>0
  const showRuler=close&&wave.scale?1:0
  const changed=uniforms.detail.value!==level||Math.abs(env.dusk.value-night)>.12||showRuler!==uniforms.ruler.value||
   close&&(previousPhase!==wave.phase&&(!wave.running||now-stamp>(level?.091:.154))||period!==wave.period||amplitude!==wave.amplitude)
  uniforms.ruler.value=showRuler
  uniforms.detail.value=level
  const look=cam.getWorldDirection(dir)
  // At the raised central gallery the floor and rear shore completely
  // mask the sea. Side displays still look out to the fjord.
  water.visible=!(inside&&cam.position.z>2.88&&Math.abs(look.x)<.27&&look.z<-.85)
  if(inside||cam.position.y>53||look.y>.23){
   uniforms.strength.value=0
   return
  }
  // A stationary viewpoint can reuse the planar image between wave samples.
  const fixed=last.equals(cam.matrixWorld)&&projection.equals(cam.projectionMatrix)
  // Avoid an abrupt loss of every reflection at the compatibility tier.
  // The last planar projection is reprojected into each new water frame.
  const gap=close?.108:level===0?(fixed?.41:.197):fixed?(level===1?.291:.177):level===1?.146:.088
  if(!changed&&uniforms.strength.value&&now-stamp<gap)return
  const size=close||level===2?704:level===1?544:384
  if(buffer.width!==size)buffer.setSize(size,size*9/16)
  last.copy(cam.matrixWorld);projection.copy(cam.projectionMatrix)
  stamp=now;night=env.dusk.value
  previousPhase=close?wave.phase:-1;amplitude=close?wave.amplitude:-1;period=close?wave.period:-1
  mirror.position.copy(cam.position)
  const surface=close?env.swell.value.z*Math.sin(env.swell.value.y):0
  mirror.position.y=2*surface-cam.position.y
  dir.y*=-1;mirror.up.set(0,-1,0)
  mirror.lookAt(dir.add(mirror.position))
  mirror.projectionMatrix.copy(cam.projectionMatrix)
  // Overscan includes the distorted edges even on an oblique view.
  for(const i of [0,5,8,9])mirror.projectionMatrix.elements[i]*=.842
  mirror.updateMatrixWorld()
  matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  const old=renderer.getRenderTarget(),needs=renderer.shadowMap.needsUpdate,hide=skip.filter(o=>o.visible)
  try{
   water.visible=false
   hide.forEach(o=>o.visible=false)
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(buffer)
   renderer.render(scene,mirror)
   uniforms.strength.value=level===0&&!close?.81:.97
  }finally{
   renderer.setRenderTarget(old)
   renderer.shadowMap.needsUpdate=needs
   water.visible=true
   hide.forEach(o=>o.visible=true)
  }
 }
 function prime(cam,object){
  if(object===water)return
  const old=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(buffer)
   renderer.compile(object,cam,scene)
  }finally{renderer.setRenderTarget(old)}
 }
 return {reflect,wind,prime,water,dispose(){wind.dispose();buffer.dispose()}}
}
