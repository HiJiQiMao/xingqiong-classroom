import {T,PI,TAU,C,D,fmt,span,put,point,vec,sin,cos,sqrt,abs,max,min,clamp,linePoints} from './kit.js'
// Physical time is independent of slider position. Use a short hold between each run.
export function carriage(l,{index:i}){
 const {box,group,cylinder,brushed,light,callout,arrow,disk,handle}=l,impact=i===86
 l.platform(-1.15,9.18,2.53)
 for(const s of [-1,1])cylinder([-4.22,-.84,s*.413],[4.22,-.84,s*.413],.086,brushed())
 for(const x of [-4.2,4.2])box([x,-.88,0],[.18,.55,1.38],brushed(0x607699),undefined,.055)
 for(let j=0;j<=40;j++){box([-3.5+j*.175,-1.118,.94],[.02,.017,j%5===0?.31:.145],light(j%5===0?C.yellow:C.pearl))}
 function vehicle(x,col,double=false){const root=group([x,0,0]);box([0,-.45,0],[1.2,.35,1.03],l.enamel(col),root,.09);box([0,-.236,0],[.96,.10,.82],brushed(),root,.035)
  for(let n=0;n<(double?2:1);n++){cylinder([0,-.19+.155*n,0],[0,-.05+.155*n,0],.35,brushed(C.gold),root,48)}
  const wheels=[];for(let m of [-1,1]){for(let q of [-1,1]){const wheel=group([m*.36,-.596,q*.453],root);cylinder([0,0,-.08],[0,0,.08],.175,brushed(C.dark),wheel,32);cylinder([0,0,-.09],[0,0,.09],.083,brushed(),wheel);box([0,0,q*.09],[.021,.26,.01],light(C.chrome),wheel);wheels.push(wheel)}}
  const shadow=disk([0,-1.133,0],[.95,.78],.8,root);const tag=callout([0,0,0],double?'乙车 2 kg':'甲车 1 kg',col,root,[double?.67:-.6,.91]);return {root,tag,move(pos){root.position.x=pos;for(const wheel of wheels)wheel.rotation.z=-pos/.175}}
 }
 const A=vehicle(-3.5,0x65d3ff),B=impact?vehicle(.66,0xffc063,true):null
 const velocity=arrow([-3,.3,0],[-2,.3,0],.023,light(C.mint));for(const x of [-3.5,3.5]){box([x,-.75,-.78],[.04,1.47,.1],brushed());l.marker([x,-.04,-.78],.061,C.mint)}
 if(!impact){const stripe=box([0,-1.114,.66],[7,.02,.05],light(C.sky));callout([-3.5,-.17,-.78],'0 m',C.mint,undefined,[-.42,1.21]);callout([3.5,-.17,-.78],'2 m',C.mint,undefined,[.31,1.2]);handle(A.root,(_,t)=>t>.49?0:1,'切换用时')}
 return {size:[10.17,4.77],pose:[.18,.27,1],center:[0,-.31,0],clock:true,update(t,p){
  if(!impact){const duration=1+4*t,f=clamp((p%(duration+.85))/duration),x=-3.5+7*f;A.move(x);A.tag.text=`已走 ${fmt(f*2)} m`;velocity.between([x,.24,0],[x+(f===1?0:1.42/duration),.24,0]);return `路程 2 m · 用时 ${fmt(duration)} s · 平均速率 ${fmt(2/duration)} m/s`}
  const speed=1+6*t,pre=2.96/speed,post=8.4/speed,time=min(pre+post,p%(pre+post+.76)),hit=time>=pre,shift=hit?(time-pre)*speed/3:0
  const x=hit?-.54+shift:-3.5+speed*time;A.move(x);B.move(.66+shift);const center=hit?x+.6:x;velocity.between([center,.44,0],[center+.265*speed/(hit?3:1),.44,0]);A.tag.text=hit?'甲 · 粘连':`甲 ${fmt(speed)} m/s`;B.tag.text=hit?`同速 ${fmt(speed/3)} m/s`:'乙 · 静止'
  return `初动量 ${fmt(speed)} kg·m/s · 碰后共速 ${fmt(speed/3)} m/s · 动量守恒`
 }}
}
export function horizontalThrow(l,{index:i}){
 const two=i===74,scale=i===105?.436:.645,origin=i===105?-1.52:-3.21,base=-1.97,{group,brushed,cylinder,line,callout,marker,box,ball,light,disk}=l
 l.platform(base,8.62,2.82)
 for(let j=-8;j<=8;j++)box([j*.5,base+.02,.78],[.012,.01,j%2===0?.33:.14],light(C.pearl))
 const platform=group([origin,1.26,0]);box([-.27,-.22,0],[.93,.14,1.38],brushed(C.chrome),platform,.035);box([-.64,-.09,0],[.17,.26,1.38],brushed(C.gold),platform,.026)
 const column=cylinder([origin-.39,base,0],[origin-.39,1,0],.09,brushed());const launch=callout([0,0,0],'',C.pearl,platform,[-.42,.58]);const arrow=l.arrow([0,0,0],[1,0,0],.024,light(C.sky),platform)
 const paths=[];for(let j=0;j<(two?2:1);j++){
  const col=j?C.yellow:C.sky,z=j?-.41:.34;const ballObject=ball([origin,1,z],.154,l.enamel(j?C.gold:C.blue),undefined,42)
  const trail=line(101,col,undefined,false,.9),dots=Array.from({length:6},()=>marker([0,0,0],.058,col)),shadow=disk([0,base+.02,z],[.27,.23],.92),tag=callout([0,0,0],j?'自由落体':'平抛',col,undefined,[j?-.92:.87,j?-.14:.32]);paths.push({ballObject,z,trail,dots,tag,shadow})
 }
 const ruler=line(2,C.mint,undefined,true)
 if(i===105)l.drag(platform,'上下移动发射台',({y},t)=>t+y/(8*scale));else l.drag(arrow,'拖动初速箭头',({x},t)=>t+x/(8*.204))
 return {pose:[.18,.15,1],size:[9.78,6.33],clock:true,update(t,p){const h=i===105?1+t*8:5,v=i===105?5:2+8*t,dt=sqrt(h/5),start=base+.176+h*scale,elapsed=p===0?.59*dt:min(p%(dt+.88),dt)
  platform.position.y=start;span(column,[origin-.39,base,0],[origin-.39,start-.22,0],.1);launch.text=`高度 ${fmt(h)} m`;arrow.between([0,.03,.34],[v*.204,.03,.34]);const tracked=[]
  for(let j=0;j<paths.length;j++){const {ballObject,z,trail,dots,tag,shadow}=paths[j],vx=j?0:v,fn=f=>[origin+scale*vx*dt*f,start-scale*h*f*f,z];linePoints(trail,fn);dots.forEach((o,n)=>put(o,fn(n/5)));const pos=fn(elapsed/dt);put(ballObject,pos);tracked.push(pos);shadow.position.x=pos[0];put(tag.anchor,pos);tag.text=j?'竖直释放':`平抛 ${fmt(v)} m/s`}
  if(two)linePoints(ruler,f=>[origin+(tracked[0][0]-origin)*f,tracked[0][1],-.41+.75*f]);else ruler.visible=false
  return `水平初速 ${fmt(v)} m/s · 飞行时间 ${fmt(dt)} s · 射程 ${fmt(dt*v)} m`}}
}
export function drop(l,{index:i}){
 const energy=i===77,{group,box,brushed,cylinder,ball,callout,line,marker,disk,light}=l
 l.platform(-2.18,6.31,2.38);const x=energy?-1.3:-.31,top=2.05,bottom=-1.925
 const slider=ball([x,top,0],.223,brushed(C.gold)),ruler=group([x-.87,top,-.15]);box([0,-2,0],[.48,4.34,.086],brushed(C.steel),ruler,.026)
 for(let j=0;j<=20;j++){const y=(bottom-top)*j/20;box([.144,y,.05],[j%5?.1:.2,.013,.014],light(C.pearl),ruler);if(!(j%5))l.label([-.066,y,.063],`${energy?j/2:j}`,.31,.23,ruler)}
 const tag=callout([0,0,0],'',C.yellow,undefined,[.97,.35]);const guide=line([[x,top,0],[x,bottom,0]],C.pearl,undefined,true,.48);const marks=[]
 if(!energy)for(let j=0;j<=10;j++)marks.push(marker([x,top+(bottom-top)*(j/10)**2,0],.052,C.sky))
 const columns=[];if(energy)for(let j=0;j<2;j++){const x0=.96+j*1.1;const value=box([x0,0,0],[.62,3.35,.58],l.enamel(j?C.blue:C.gold),undefined,.026);box([x0,-.43,0],[.7,3.43,.69],l.glass(C.pearl,.12),undefined,.046);columns.push({value,tag:callout([x0,1.31,0],'',j?C.sky:C.yellow,undefined,[j?.48:-.33,.6])})}
 l.drag(slider,'上下移动金属球',({y},t)=>energy?t+y/(bottom-top):sqrt(clamp(t*t+y/(bottom-top))))
 return {size:[7.77,5.84],pose:[.22,.13,1],update(t){const dist=energy?t:t*t,y=top+dist*(bottom-top);slider.position.y=y;put(tag.anchor,[x,y,0]);tag.text=`${fmt(dist*(energy?10:20))} m`;marks.forEach((m,z)=>m.visible=z<=10*t);columns.forEach(({value,tag},j)=>{const f=j?1-t:t;value.scale.y=max(.0001,f);value.position.y=-2.09+1.675*f;tag.text=`${j?'势能':'动能'} ${fmt(100*f,1)} J`});return energy?`动能 ${fmt(100*t,1)} J · 势能 ${fmt(100*(1-t),1)} J · 总能量 100 J`:`时间 ${fmt(t*2)} s · 下落 ${fmt(dist*20)} m · 速度 ${fmt(t*20)} m/s`}}
}
export function rotation(l,{index:i}){
 const electron=i===91,{cylinder,light,marker,callout,ball,brushed,arrow,hoop,box}=l
 if(electron){for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++){arrow([x,-.88,z],[x,.68,z],.024,light(C.sky,.31))}}
 else {cylinder([0,-1.01,0],[0,-.47,0],2.62,brushed(C.steel),undefined,92);cylinder([0,-.51,0],[0,-.38,0],2.69,l.enamel(C.deep),undefined,96);for(let j=1;j<=5;j++)hoop([0,-.37,0],j*.5,.009,light(C.chrome,.71),undefined,'y');for(let j=0;j<60;j++){let u=j*TAU/60;const tick=box([2.55*cos(u),-.37,2.55*sin(u)],[j%5?.087:.2,.014,.023],light(j%5?C.chrome:C.yellow));tick.rotation.y=-u}cylinder([0,-.37,0],[0,.27,0],.131,brushed(C.gold));l.disk([0,-1.03,0],[3.88,3.88])}
 const body=electron?marker([0,0,0],.105,C.mint):ball([0,0,0],.191,l.enamel(C.blue)),orbit=hoop([0,0,0],1,.011,light(C.sky),undefined,'y'),arm=cylinder([0,0,0],[1,0,0],.021,brushed()),F=arrow([0,0,0],[1,0,0],.036,light(C.yellow)),speed=arrow([0,0,0],[1,0,0],.032,light(C.mint)),acc=callout([0,0,0],'指向圆心',C.yellow,undefined,[-.75,.68]),tag=callout([0,0,0],'',C.mint,undefined,[.62,.48])
 if(i===106)l.drag(body,'沿半径拖动小球',({x,z},t,pos,start)=>t+(hypot(pos.x,pos.z)-hypot(start.x,start.z))/1.94,[0,1,0])
 if(electron){arm.visible=false;callout([-2,.68,-2],'匀强磁场 B',C.sky,undefined,[-.64,.38])}
 return {size:[8.52,5.74],pose:[.32,.63,1],clock:true,update(t,p){const B=1+3*t,r=i===106?.25+t:1,w=i===76?1+3*t:electron?B:2,RR=electron?2.34/B:r*1.94,theta=.49+w*p,f=w*w*r,position=[RR*cos(theta),0,-RR*sin(theta)],len=electron?.43+.2*t:.27+f*.086
  put(body,position);orbit.scale.setScalar(RR);span(arm,[0,0,0],position,.021);arm.visible=!electron
  const end=[position[0]-len*cos(theta),0,position[2]+len*sin(theta)],size=electron?.91:.31+r*w*.32,tangent=[position[0]-size*sin(theta),0,position[2]-size*cos(theta)]
  F.between(position,end);speed.between(position,tangent);put(acc.anchor,end);put(tag.anchor,tangent);tag.text=electron?'速度 v':`v = ${fmt(w*r)} m/s`;acc.text=electron?'洛伦兹力':`向心力 ${fmt(f)} N`
  return electron?`B = ${fmt(B)} mT · 轨道半径为初始的 ${fmt(1/B)} 倍`:`半径 ${fmt(r)} m · 角速度 ${fmt(w)} rad/s · 向心力 ${fmt(f)} N`}}
}
