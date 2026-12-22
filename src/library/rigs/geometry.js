import {T,PI,TAU,D,C,clamp,put,span,linePoints,fmt,cos,sin,sqrt,platePaint} from './kit.js'
function tileMap(col,id){
 return platePaint((g,W,H)=>{
  const a=g.createLinearGradient(0,0,456,512);a.addColorStop(0,col[0]);a.addColorStop(1,col[1]);g.fillStyle=a;g.fillRect(0,0,W,H)
  g.strokeStyle='#ffffff24';g.lineWidth=2;for(let j=0;j<12;j++){let v=(j+.5)*W/12;g.beginPath();g.moveTo(v,0);g.lineTo(v,H);g.moveTo(0,v);g.lineTo(W,v);g.stroke()}
  g.strokeStyle='#ffffffaa';g.lineWidth=4;g.beginPath();g.roundRect(17,17,478,478,24);g.stroke()
  g.translate(256,256);g.fillStyle='#fffbe9';g.lineCap='round';g.lineJoin='round';g.lineWidth=17;g.strokeStyle='#fffbe9'
  const circle=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  const ray=(x,y,X,Y)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
  if(id===0){g.beginPath();for(let j=0;j<10;j++){let a=j*PI/5-PI/2,r=j%2===0?125:58;g.lineTo(cos(a)*r,sin(a)*r)}g.fill()}
  if(id===1){circle(0,0,64);for(let j=0;j<12;j++){g.rotate(PI/6);ray(90,0,120,0)}}
  if(id===2){circle(-52,8,52);circle(8,-24,73);circle(76,15,45);g.fillRect(-52,-4,129,64)}
  if(id===3){g.beginPath();g.moveTo(0,-116);g.bezierCurveTo(5,-90,84,-29,84,29);g.arc(0,29,84,0,PI);g.bezierCurveTo(-84,-29,-5,-90,0,-116);g.fill()}
  if(id===4){for(let j=0;j<6;j++){ray(0,0,119,0);ray(66,0,95,-34);ray(66,0,95,34);g.rotate(PI/3)}}
  if(id===5){g.beginPath();g.arc(0,0,115,-.98,1.87,true);g.bezierCurveTo(-34,42,-59,-33,64,-96);g.fill();circle(71,6,15);circle(34,39,8)}
  for(let j=0;j<16;j++){let a=j*PI/8;circle(182*cos(a),182*sin(a),j%4===0?6:3)}
 })
}
export function foldedBox(l){
 const {group,box,mesh,brushed,callout,handle,disk}=l,net=group(),h=.866,s=2*h
 const colors=[['#4388ea','#123c8b'],['#ffbf46','#c65424'],['#55e0c4','#137583'],['#a791fa','#5446b5'],['#f9959f','#b54573'],['#7481d9','#383277']]
 function face(parent,x,z,id){const panel=group([x,0,z],parent)
  box([0,0,0],[s-.025,.058,s-.025],brushed(0xa4bad6),panel,.026)
  const map=tileMap(colors[id],id),material=new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false})
  for(const sign of [-1,1]){const side=mesh(new T.PlaneGeometry(s-.055,s-.055),material,[0,.031*sign,0],panel);side.rotation.x=-PI/2}
  handle(panel,(_,t)=>t>.87?0:1,'开合');return panel
 }
 const base=face(net,0,0,0),left=group([-h,0,0],net),right=group([h,0,0],net),back=group([0,0,-h],net),front=group([0,0,h],net),cap=group([s,0,0],right)
 const sun=face(left,-h,0,1),cloud=face(right,h,0,2),rain=face(back,0,-h,3),snow=face(front,0,h,4),moon=face(cap,h,0,5)
 for(const item of [moon,sun,cloud,rain,snow])l.drag(item,'向上拖动纸片合拢',({y},t)=>t+y/(item===moon?2.4:1.48))
 const mark=callout([0,0,0],'月亮 · 顶盖',C.yellow,moon,[1.18,.72]);callout([0,0,0],'太阳',C.yellow,sun,[-1.2,.42]);const star=callout([0,0,0],'星面 · 底面',C.sky,base,[-1.16,-.9]);const pair=callout([0,0,0],'云',C.mint,cloud,[1.35,-.64],'detail')
 const shadow=disk([0,-.11,0],[4.5,3.3],.92,net)
 return {pose:[-.39,.786,1],size:[8.1,6.08],update(t){const a=PI/2*t;left.rotation.z=-a;right.rotation.z=cap.rotation.z=a;front.rotation.x=-a;back.rotation.x=a;net.position.set(-h*(1-t)**2,-s*.54*t,0);shadow.scale.set(4.45-t*2.79,3.51-t*1.89,1);star.visible=t<.73;pair.visible=t<.9;mark.text=t>.94?'月亮 · 与底面相对':'月亮 · 顶盖';return `侧壁折起 ${fmt(90*t,1)}°　·　${t>.999?'盒子闭合，月面与星面相对':t<.001?'展开图有六个面':'点选任一面，切换开合'}`}}
}
// Local coordinates in the upper plane are measured from the same fold P as the
// lower panel. Placing the thickness behind each plane keeps the thread continuous.
export function ribbonPoints(t){
 const a=clamp(t)*PI*.5
 return [[-3.2,-2.4,0],[0,0,0],[3.2,2.4*sin(a),-2.4*cos(a)]]
}
export function surfacePath(l){
 const {box,group,cylinder,marker,light,callout,disk,handle,mat,brushed}=l
 const [origin,P,last]=ribbonPoints(0),A=3.2,H=2.4,top=group(),seam=brushed(0xe2c273)
 const face=box([0,-H/2,-.035],[2*A,H,.07],mat(0x196cbc,.31,.35),undefined,.03)
 const lid=box([0,-.035,-H/2],[2*A,.07,H],mat(0x109383,.22,.39),top,.029)
 const tint=light(C.pearl,.57)
 for(let j=1;j<8;j++){
  const x=-A+j*.8
  cylinder([x,-H,.002],[x,0,.002],.006,tint)
  cylinder([x,.002,-H],[x,.002,0],.006,tint,top)
 }
 for(const y of [.8,1.6]){
  cylinder([-A,-y,.002],[A,-y,.002],.006,tint)
  cylinder([-A,.002,-y],[A,.002,-y],.006,tint,top)
 }
 for(const s of [-1,1]){
  const x=s*A
  cylinder([x,0,0],[x,-H,0],.017,seam)
  cylinder([x,0,0],[x,0,-H],.017,seam,top)
 }
 cylinder([-A,0,0],[A,0,0],.019,brushed(0xd7e2ec))
 for(let j=0;j<14;j++)cylinder([-A+j*.457,0,0],[-A+(j+.58)*.457,0,0],.029,seam)
 const frontLine=cylinder(origin,P,.047,light(C.yellow)),backLine=cylinder(P,last,.047,light(C.yellow))
 const thread=mat(0xffaa14,.57,.23,{emissive:0xab5700,emissiveIntensity:.76})
 const thread1=cylinder(origin,P,.057,thread),thread2=cylinder(P,last,.057,thread)
 for(const [p,parent]of [[origin,undefined],[last,top],[P,undefined]]){
  marker(p,.101,C.yellow,parent);l.ball(p,.082,brushed(0xffc94d),parent)
 }
 const ghost=l.group(),v=l.light(0x8ba3b6,.44)
 for(const x of [-A,A]){
  cylinder([x,-H,0],[x,-H,-H],.016,v,ghost)
  cylinder([x,-H,-H],[x,0,-H],.016,v,ghost)
 }
 cylinder([-A,-H,-H],[A,-H,-H],.016,v,ghost);disk([0,-H-.12,-1],[4.6,2.13],.64,ghost)
 callout(origin,'起点 A',C.yellow,undefined,[-.78,.38]);callout(last,'终点 B',C.yellow,top,[.82,.51])
 callout(P,'折痕中点',C.white,undefined,[-.86,.73]);callout([-.8,-H,0],'长 8',C.sky,undefined,[.82,-.37],'detail')
 callout([-1.68,-1.26,0],'5',C.yellow,undefined,[-.69,.29],'detail');callout([1.6,0,-1.2],'5',C.yellow,top,[.72,-.4],'detail')
 l.drag(lid,'向上拖动顶面展开',({y},t)=>t+y/H)
 handle(lid,(_,t)=>t>.95?0:1,'翻起顶面');handle(face,(_,t)=>t>.95?0:1,'翻起顶面')
 return {pose:[.425,.392,1],size:[8.98,6.17],center:[0,-.17,-.38],update(t){
  const [A0,U,Z]=ribbonPoints(t)
  span(thread1,A0,U,.056);span(thread2,U,Z,.056)
  const highlight=([x,y,z])=>[x,y+.018*cos(PI*t/2),z+.018*sin(PI*t/2)]
  span(backLine,highlight(U),highlight(Z),.042);span(frontLine,[A0[0],A0[1],.018],[0,0,.018],.042)
  top.rotation.x=t*PI/2;ghost.visible=t<.55
  return `展开 ${fmt(90*t,1)}° · 两段各长 5 · 总长 10`
 }}
}
// A developable surface. Sweep the same sector through an increasing azimuth,
// keeping each generator at L and every small interval of the rim at L·dα.
export function sectorShape(alpha,roll,length=8){
 const a=alpha*D,sweep=a+(TAU-a)*clamp(roll),r=length*a/sweep,h=sqrt(Math.max(0,length*length-r*r))
 const beta=(1-clamp(roll))*PI/2,s=sin(beta),c=cos(beta)
 return {r,h,sweep,arc:length*a,point(u){
  const v=(u-.5)*sweep,z=r*cos(v)
  return [r*sin(v),-h*c-z*s,z*c-h*s]
 }}
}
export function coneNet(l){
 const {group,mesh,mat,cylinder,marker,line,light,callout,hoop}=l
 const N=160,L=2.78,right=group([2.19,1.25,0]),left=group([-2.25,.86,0]);left.scale.setScalar(.766)
 const variant={value:1,labels:['卷成灯罩','展开灯罩']}
 function fan(parent,flat){
  const g=new T.BufferGeometry(),position=new T.BufferAttribute(new Float32Array((N+2)*3),3),indices=[]
  g.setAttribute('position',position);for(let j=1;j<=N;j++)indices.push(0,j,j+1);g.setIndex(indices)
  const cloth=mesh(g,mat(flat?0x7352cb:0x2854bd,.31,.35,{side:T.DoubleSide}),[0,0,0],parent)
  const border=line(N+1,0x0344d3,parent)
  const rods=[0,1].map(()=>cylinder([0,0,0],[0,-1,0],.023,light(C.gold),parent))
  const ribs=Array.from({length:15},()=>cylinder([0,0,0],[0,-1,0],.007,light(0xbddeff,.72),parent))
  const borders=[.135,.16,.863,.905,1].map(k=>[k,line(N+1,k===1?0x009eff:0xf8eddb,parent,false,k===1?1:.86)])
  const dots=Array.from({length:33},(_,j)=>l.ball([0,0,0],j%4?.027:.043,light(j%4?C.sky:0xa3f8ff),parent,12))
  marker([0,0,0],.081,C.yellow,parent)
  return (alpha,roll)=>{
   const state=sectorShape(alpha,roll,L),fn=state.point
   for(let j=0;j<=N;j++)position.setXYZ(j+1,...fn(j/N))
   position.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();linePoints(border,fn)
   for(const [k,obj]of borders)linePoints(obj,u=>fn(u).map(v=>v*k))
   rods.forEach((obj,j)=>span(obj,[0,0,0],fn(j),.019))
   ribs.forEach((obj,j)=>span(obj,[0,0,0],fn((j+1)/16),.007))
   dots.forEach((obj,j)=>put(obj,fn(j/32)))
   return state
  }
 }
 const surface=fan(right,false),paper=fan(left,true),radius=cylinder([0,0,0],[1,0,0],.024,light(C.yellow),right),ring=hoop([0,0,0],1,.013,light(C.sky),right,'y')
 l.drag(left,'左右拖动扇形调整圆心角',({x},t)=>t+x/3.4)
 l.drag(right,'拖动灯罩调整圆心角',({x},t)=>t+x/3.4)
 const tag=callout([0,0,0],'',C.yellow,right,[.54,-.66]),arc=callout([0,-L,0],'',C.sky,left,[0,-.51])
 callout([0,0,0],'母线 8 cm',C.pearl,right,[.55,.62]);callout([0,0,0],'扇形纸样',C.violet,left,[-.86,.8],'detail')
 const binding=callout([0,0,0],'两边将重合',C.gold,right,[.41,.6],'detail')
 let last,previous
 return {variant,pose:[.088,.239,1],size:[10.26,5.77],update(t){
  const deg=Math.round(90+t*180),ratio=deg/360,u=variant.value,closed=u>.999
  if(last!==deg)paper(deg,0)
  if(previous!==u||last!==deg){
   const {h,point}=surface(deg,u)
   span(radius,[0,-h,0],[L*ratio,-h,0],.024);ring.scale.setScalar(L*ratio);ring.position.y=-h
   radius.visible=ring.visible=tag.visible=closed
   tag.text=`r ${deg%45===0?'=':'≈'} ${fmt(8*ratio)} cm`;put(tag.anchor,[L*ratio,-h,0]);arc.text=`圆心角 ${deg}°`
   binding.visible=!closed;put(binding.anchor,point(1));binding.text=u<.001?'与左侧相同的纸样':'卷起后两条直边重合'
   left.position.y=.86-.68*Math.max(0,(deg-180)/90)
   right.position.y=left.position.y+(1.25-left.position.y)*u
   right.scale.setScalar(.766+.234*u);previous=u;last=deg
  }
  const length=fmt(8*deg*D)
  return closed?`底面半径${deg%45?'约':''} ${fmt(8*ratio)} cm · 弧长与底面周长均约 ${length} cm`:`母线 8 cm · 外弧长约 ${length} cm · ${u<.001?'纸样摊平':'卷起过程中长度保持不变'}`
 }}
}
