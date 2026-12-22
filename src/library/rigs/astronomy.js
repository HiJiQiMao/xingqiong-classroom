import {T,C,PI,TAU,D,sin,cos,abs,fmt,point,put,clamp,linePoints} from './kit.js'
import {globe,imageMap} from './globe.js'
import {dragPath} from './path-drag.js'

// Ecliptic plane is XZ. Viewed from +Y the prograde direction is counterclockwise.
const obliquity=23.44*D
const names='春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒 立春 雨水 惊蛰'.split(' ')
const phases=['朔','上弦','望','下弦','朔']
export function celestial(l,host,r,isMoon=false){
 const map=imageMap(isMoon?'2k_moon.jpg':'2k_sun.jpg',l)
 if(!isMoon)map.colorSpace=T.SRGBColorSpace
 const shader=new T.ShaderMaterial({uniforms:{map:{value:map}},toneMapped:false,
  vertexShader:`varying vec2 tex;varying vec3 n;varying vec3 eye;
   void main(){tex=uv;n=mat3(modelMatrix)*normal;eye=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D map;varying vec2 tex;varying vec3 n;varying vec3 eye;
   void main(){vec3 v=texture2D(map,tex).rgb;float limb=1.-max(0.,normalize(eye).z);
    ${isMoon?`float lit=smoothstep(-.065,.22,-normalize(n).x);
    vec3 tone=pow(max(v,vec3(.03)),vec3(.8))*(.21+lit*.99)+vec3(.033,.043,.068)+vec3(.12,.145,.173)*pow(limb,4.);`:
    `vec3 tone=vec3(1.,.68,.09)*pow(v.r,.67)+v*vec3(.34,.28,.08)+vec3(.105,.051,.009)+.225*pow(limb,5.);`}
    gl_FragColor=vec4(tone,1.);
   }`})
 const object=l.mesh(new T.SphereGeometry(r,isMoon?72:84,56),shader,[0,0,0],host)
 if(!isMoon){
  const sheet=new T.ShaderMaterial({vertexShader:`varying vec3 eye;void main(){eye=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 eye;void main(){float d=max(0.,length(normalize(eye).xy)*1.82-1.);gl_FragColor=vec4(1.,.6,.032,.6*exp(-d*6.));}`,
    transparent:true,depthWrite:false,toneMapped:false,side:T.BackSide})
  l.mesh(new T.SphereGeometry(r*1.82,68,46),sheet,[0,0,0],host)
 }
 return object
}

// One idealized semidiurnal constituent for each body, normalized to the lunar
// term. Only the relative strength and direction are retained, with no local tide time.
export function tideState(t){
 const a=TAU*t,solar=.46,x=cos(2*a)+solar,z=sin(2*a),magnitude=Math.hypot(x,z),nearest=Math.round(t*4)
 return {a,axis:Math.atan2(z,x)*.5,magnitude,relative:magnitude/(1+solar),
   name:phases[nearest]+(abs(t*4-nearest)<.005?'':'附近'),spring:cos(2*a)>=-1e-9}
}
export function tides(l){
 const star=l.group([-4.215,0,0]),frame=l.group([.758,0,0]);celestial(l,star,.691)
 const planet=l.group([0,0,0],frame),earth=globe(l,planet,.838,1,.57)
 earth.light.set(-1,0,0);planet.rotation.y=-.683
 l.callout([0,.47,0],'太阳',C.gold,star,[.3,.93]);l.callout([0,.83,0],'地球',C.blue,frame,[.91,.38],'detail')
 const orbit=2.667,route=t=>[-orbit*cos(t*TAU),0,orbit*sin(t*TAU)]
 const moon=l.group([0,0,0],frame),satellite=celestial(l,moon,.281,true)
 const ring=l.hoop([0,0,0],orbit,.017,l.brushed(0xacc3d6),frame,'y')
 l.line([[-4.19,0,0],[.758,0,0]],0xea951c,undefined,true,.85)
 const direction=l.line(2,0x536985,frame,true,.88)
 const ocean=l.ball([0,0,0],1,l.glass(0x058ccb,.229),frame,84)
 const outline=l.hoop([0,0,0],1,.011,l.enamel(0x008dc1),frame,'y')
 const moving=l.group([0,0,0],frame);moving.add(outline)
 const note=l.callout([0,.16,0],'月球',C.steel,moon,[1.01,.88]);const range=l.callout([0,0,0],'',C.sky,frame,[-1.65,-.69])
 for(let j=0;j<4;j++){
  const pos=route(j/4),stone=l.ball(pos,.091,l.enamel(j%2?0x2182c7:0xed8c17),frame,20)
  l.handle(stone,j/4,'查看'+phases[j]+'的潮差')
 }
 l.handle(ring,hit=>{const p=hit.point;return (Math.atan2(p.z,.758-p.x)/TAU+1)%1},'点轨道选择月球方位')
 dragPath(l,satellite,'沿轨道拖动月球',t=>{const a=route(t);a[0]+=.758;return a})
 return {pose:[-.079,1.052,1.04],size:[9.91,6.47],center:[-.541,0,0],update(t){
  const {a,axis,magnitude,relative,name,spring}=tideState(t),location=route(t)
  put(moon,location);moon.rotation.y=a;linePoints(direction,q=>location.map(a=>a*q))
  const major=1.057+.371*magnitude,minor=1.042-.122*magnitude
  ocean.scale.set(major,.922,minor);ocean.rotation.y=axis
  outline.scale.set(major,minor,1);moving.rotation.y=axis
  put(range.anchor,[-major*cos(axis),0,major*sin(axis)])
  range.text='潮差'+(spring?'较大':'较小');note.text='月球 · '+name
  return `${name} · 相对潮差${spring?'较大':'较小'} · 约为最大值的 ${fmt(relative*100,1)}%`
 }}
}

export function termAt(t){
 const unit=Math.round(clamp(t)*23),deg=unit*15,delta=Math.asin(sin(obliquity)*sin(deg*D))/D
 return {unit,deg,name:names[unit],delta}
}
export function solarTerms(l){
 const r=3.295,frame=l.group(),axis=l.group();axis.rotation.x=-obliquity
 const world=globe(l,axis,1.137,1,.45),sun=celestial(l,frame,.361)
 l.cylinder([0,-1.485,0],[0,1.498,0],.018,l.brushed(),axis);l.ball([0,1.518,0],.061,l.enamel(C.yellow),axis)
 l.hoop([0,0,0],1.142,.012,l.light(0xe9ffff,.73),axis,'y')
 l.hoop([0,0,0],r,.018,l.brushed(0x9cbbd3),l.root,'y')
 const route=(k,R=r)=>[R*cos(k*PI/12),0,-R*sin(k*PI/12)]
 const ring=[]
 for(let j=0;j<24;j++){
  const primary=j%6===0,col=[0x008969,0xe57912,0xc54626,0x105cc2][Math.floor(j/6)]
  const dot=l.ball(route(j),primary?.112:.074,l.enamel(col))
  l.cylinder(route(j,r-.28),route(j,r-.136),primary?.022:.014,l.light(col),l.root,14)
  const target=l.ball(route(j),.262,l.light(0x2269aa,0),l.root,12)
  l.handle(target,j/23,'选择'+names[j]);ring.push(dot)
  if(primary)l.callout(route(j,r+.17),names[j],col,l.root,[[.86,.43],[.49,.44],[-.89,-.39],[-.51,-.39]][j/6],'detail')
 }
 const contact=l.marker([1.157,0,0],.057,C.yellow)
 const ray=l.arrow([3,0,0],[1,0,0],.025,l.light(0xf0a623))
 const tag=l.callout([0,.311,0],'',C.gold,frame,[1.07,.83]);l.callout([0,1.495,0],'地轴北端',C.blue,axis,[-1.31,.28])
 dragPath(l,sun,'沿黄道拖动太阳，每格 15°',t=>route(23*t))
 return {pose:[.28,.868,1],size:[9.11,6.71],update(t){
  const {unit,deg,name,delta}=termAt(t)
  const pos=route(unit),normal=point(...pos).normalize();world.light.copy(normal);put(frame,pos);put(contact,route(unit,1.162))
  ray.between(route(unit,r-.396),route(unit,1.244));tag.text=name+' · '+deg+'°'
  ring.forEach((dot,k)=>dot.visible=k!==unit)
  const where=abs(delta)<.003?'赤道':(delta<0?'南纬 ':'北纬 ')+fmt(abs(delta))+'°'
  return `${name} · 太阳视黄经 ${deg}° · 直射${where}`
 }}
}

// Fixed observer at 40° north. In the local frame east is +X, up +Y, south +Z.
// The hour angle at the two horizon crossings determines the duration of daylight.
export function daytime(t){
 const phi=40*D,delta=obliquity*(2*t-1),halfDay=Math.acos(-Math.tan(phi)*Math.tan(delta))
 return {phi,delta,halfDay,hours:24*halfDay/PI,altitude:90-(phi-delta)/D}
}
export function horizonPoint(state,u,r=1){
 const {phi,delta,halfDay}=state,H=(2*u-1)*halfDay,c=cos(delta)
 return [-r*c*sin(H),r*(sin(phi)*sin(delta)+cos(phi)*c*cos(H)),r*(sin(phi)*c*cos(H)-cos(phi)*sin(delta))]
}
export function skyArc(l){
 const radius=3.16,flat=l.group([0,-1.132,0]),r=3.4
 l.disk([0,-.269,0],[4.716,4.5],.55,flat)
 l.cylinder([0,-.235,0],[0,-.091,0],r,l.brushed(0x7794b5),flat,112)
 l.cylinder([0,-.1,0],[0,.003,0],r-.009,l.mat(0xcce4eb,.23,.43),flat,112)
 l.hoop([0,-.008,0],r-.038,.032,l.brushed(0xf6fcff),flat,'y')
 for(const q of [15,30,45,60])l.hoop([0,.011,0],radius*cos(q*D),.008,l.light(0x89a3b2,.71),flat,'y')
 for(let n=0;n<72;n++){
  const a=TAU*n/72,p=d=>[cos(a)*d,.014,sin(a)*d]
  l.cylinder(p(n%18===0?0:n%3===0?r-.29:r-.164),p(r-.065),n%18?.009:.018,l.light(0x476584,.67),flat,7)
 }
 for(const [j,word] of ['东','南','西','北'].entries()){
  const a=j*PI/2,u=l.label([2.738*cos(a),.039,2.738*sin(a)],word,.356,.336,flat,'#123656','#d8eef6')
  if(u)u.rotation.x=-PI/2
 }
 const ring=l.line(81,0x1889bb,flat,true,.72);linePoints(ring,u=>[0,.04+radius*sin(PI*u),radius*cos(PI*u)])
 const observer=l.group([0,.052,0],flat)
 l.cylinder([0,0,0],[0,.12,0],.21,l.brushed(0x193144),observer)
 l.cylinder([0,.026,0],[0,.574,0],.066,l.enamel(0x116ba1),observer)
 l.ball([0,.561,0],.093,l.brushed(0x254f6e),observer)
 const path=l.line(109,0xdb7914,flat);path.material.linewidth=2
 const slots=Array.from({length:23},(_,j)=>l.ball([0,0,0],j%2?.026:.046,l.enamel(j%2?0xc89a4e:0xe5790a),flat,13))
 const heightArc=l.line(40,C.blue,flat)
 const sig=l.group([0,0,0],flat),sun=celestial(l,sig,.29)
 const stick=l.cylinder([0,0,0],[0,1,0],1,l.light(0xe0910f,.87),flat)
 const shadow=l.cylinder([0,0,0],[0,0,1],1,l.light(0x0e354b,.61),flat)
 const ray=l.line(2,0x155aa3,flat,true,.79)
 const dawn=[],text=l.callout([0,.177,0],'',C.yellow,sig,[-1.371,.588])
 for(const j of [0,1]){
  const knob=l.marker([0,0,0],.086,j?C.gold:C.blue,flat)
  l.callout([0,.05,0],j?'日落':'日出',j?C.gold:C.blue,knob,[j?-.68:.68,.571])
  dawn.push(knob)
  dragPath(l,knob,'沿地平圈移动日出或日落位置',v=>{const [x,y,z]=horizonPoint(daytime(v),j,radius);return [x,y-1.132,z]})
 }
 dragPath(l,sun,'沿子午圈拖动正午的太阳',v=>{const [x,y,z]=horizonPoint(daytime(v),.5,radius);return [x,y-1.132,z]})
 return {pose:[.31,.476,1.06],size:[9.562,6.26],center:[0,.15,0],update(t){
  const data=daytime(t),at=u=>horizonPoint(data,u,radius),pt=at(.5)
  put(sig,pt);linePoints(path,at);linePoints(ray,u=>[0,u*pt[1],pt[2]])
  linePoints(heightArc,u=>[0,.016+1.13*sin(data.altitude*D*u),1.13*cos(data.altitude*D*u)])
  slots.forEach((dot,j)=>put(dot,at((1+j)/24)))
  for(const j of [0,1])put(dawn[j],at(j))
  const z=pt[2]/pt[1];stick.position.set(0,pt[1]/2,pt[2]/2);stick.rotation.x=Math.atan(z);stick.scale.set(.02,radius,.02)
  const length=z*.58;shadow.position.set(0,.022,-length/2);shadow.scale.set(.046,length,.046)
  text.text=`正午 ${data.altitude.toFixed(1)}°`
  return `北纬 40° · 白昼 ${data.hours.toFixed(1)} 小时 · 正午太阳高度 ${data.altitude.toFixed(1)}°`
 }}
}
