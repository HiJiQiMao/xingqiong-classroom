// The six reference experiments share the numerical models in physics3 with
// their WebGL counterparts. Draw at the actual size of the teaching surface.
import {fixed,orbitalPair,planets,refraction,solve,stations} from '../physics3.js'
import {splitRects} from '../library/view-geometry.js'

const rad=Math.PI/180, tau=2*Math.PI
const bound=(n,min=0,max=1)=>Math.max(min,Math.min(max,n))
const mix=(a,b,f)=>a+(b-a)*f
const diagramSize=[740,418]
const palettes={
 light:{text:'#19344e',hair:'#91a9bc',blue:'#1066d8',teal:'#007875',gold:'#b15a00',red:'#cc3c31',ink:'#fff',well:'#e2effe',glass:'#bce9ffbd',soft:'#ccddec'},
 dark:{text:'#f1f7ff',hair:'#758fab',blue:'#78caff',teal:'#66ebd2',gold:'#ffc066',red:'#ff9282',ink:'#112640',well:'#244460',glass:'#368baf9e',soft:'#435e7b'},
}
export function timeFrame(id,v,p){
 const {a,b}=solve(id,v)
 switch(id){
  case 'projectile':return {x:a*p,y:v.h*p*p,seconds:b*p}
  case 'lever':return {angle:Math.sign(a-b)*11*rad*Math.sin(p*Math.PI/2)**2,left:b,right:a}
  case 'pendulum':return {angle:-8*rad*Math.cos(tau*5*p),seconds:a*p,count:Math.floor(5*p+1e-6),period:b}
  case 'bend':return {angle:v.angle,exit:refraction(v),threshold:a,enter:p===0?1:bound(p*2),leave:p===0?1:bound(p*2-1)}
  case 'ohm':return {closed:p>=.08,current:p>=.08?a:0,first:p>=.08?a*v.r1:0,second:p>=.08?a*v.r2:0}
  case 'planets':return {orbit:-Math.PI/2+tau*p,minutes:a*p,period:a,speed:b}
 }
}
function drawing(g,paper,scale){
 const c=palettes[paper?'light':'dark']
 const line=(points,color=c.hair,width=2,dash=[])=>{
  g.beginPath();g.lineWidth=width;g.strokeStyle=color;g.setLineDash(dash)
  for(let i=0;i<points.length;i++)g[i?'lineTo':'moveTo'](...points[i])
  g.stroke();if(dash.length)g.setLineDash([])
 }
 const point=(x,y,r,fill,stroke,width=2)=>{
  g.beginPath();g.arc(x,y,r,0,tau)
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
 }
 const box=(x,y,w,h,fill,corner=8,stroke)=>{
  g.beginPath();g.roundRect(x,y,w,h,corner);g.fillStyle=fill;g.fill()
  if(stroke){g.lineWidth=2;g.strokeStyle=stroke;g.stroke()}
 }
 const label=(t,x,y,fill=c.text,size=19,align='center',limit=320)=>{
  g.textAlign=align;g.textBaseline='middle'
  g.font=`600 ${size*Math.max(1,Math.min(1.27,1/scale))}px "Segoe UI", "Microsoft YaHei", sans-serif`
  g.fillStyle=fill;g.fillText(t,x,y,limit)
 }
 const sphere=(x,y,r,color=c.blue)=>{
  const shine=g.createRadialGradient(x-.36*r,y-.52*r,0,x,y,r)
  shine.addColorStop(0,'#ffffff');shine.addColorStop(.45,color);shine.addColorStop(1,color)
  point(x,y,r,shine,c.ink,2)
 }
 const arrow=(x,y,a,b,col,width=3)=>{
  const theta=Math.atan2(b-y,a-x),l=Math.min(12,Math.hypot(b-y,a-x)*.5)
  if(l<.5)return
  const tail=s=>[a-l*Math.cos(theta+s*.54),b-l*Math.sin(theta+s*.54)]
  line([[x,y],[a,b]],col,width);line([tail(-1),[a,b],tail(1)],col,width)
 }
 return {c,line,point,box,label,sphere,arrow}
}
function projectile({c,line,point,box,label,sphere,arrow},v,f,guide){
 const {a}=solve('projectile',v),right=Math.max(3,a),ratio=Math.min(526/right,226/3),x=132,y=333,start=y-v.h*ratio
 const X=x+f.x*ratio,Y=start+f.y*ratio
 box(66,y,590,14,c.soft);line([[66,y],[656,y]],c.hair,2)
 if(guide){
  const path=[]
  for(let i=0;i<=80;i++)path.push([x+a*ratio*i/80,start+(y-start)*(i/80)**2])
  line(path,c.gold,2,[7,8]);line([[x,start],[x,y]],c.blue,2,[7,8])
  for(let i=0;i<=4;i++){
   const at=start+(y-start)*(i/4)**2
   for(const xx of [x,x+a*ratio*i/4])point(xx,at,4,c.ink,c.hair,1.7)
  }
  line([[x,Y],[X,Y]],c.teal,2,[6,6]);arrow(x+6,start-25,x+28+v.v*23,start-25,c.gold,3.3)
  label(`${v.v} m/s`,x+4,start-52,c.gold,20,'left')
  label(`${v.h} m`,x-25,(start+y)/2,c.text,19,'right',96)
  for(let i=0;i<=Math.floor(right);i+=right>7?2:1){
   const dx=x+i*ratio;line([[dx,y],[dx,y+10]],c.text,2);label(i+' m',dx,y+36,c.text,17,'center',ratio*(right>7?1.8:.87))
  }
 }
 label(`t = ${fixed(f.seconds,3)} s`,665,38,c.text,22,'right')
 label(`x = ${fixed(f.x)} m`,665,74,c.gold,20,'right')
 sphere(x,Y,15,'#1e86da');sphere(X,Y,Math.abs(X-x)<18?9:15,'#f7a630')
}
function lever({c,line,point,box,label},v,f,guide,g){
 const scale=34.5,x=370,y=154
 const left=[x-v.a*scale*Math.cos(f.angle),y-v.a*scale*Math.sin(f.angle)]
 const right=[x+v.b*scale*Math.cos(f.angle),y+v.b*scale*Math.sin(f.angle)]
 line([[x-52,334],[x,y],[x+52,334]],c.hair,13);box(x-94,326,188,16,c.hair)
 line([[72,y],[668,y]],c.hair,1.5,[6,7]);g.save();g.translate(x,y);g.rotate(f.angle)
 box(-306,-14,612,28,c.well,8,c.hair)
 for(let i=-16;i<=16;i++)line([[i*scale/2,-12],[i*scale/2,i%2?-5:1]],c.text,2)
 g.restore();point(x,y,10,c.ink,c.text,4)
 for(const [i,[xx,yy]]of [left,right].entries()){
  const m=i?v.right:v.left,col=i?c.gold:c.blue
  line([[xx,yy],[xx,yy+47]],col,4);point(xx,yy,8,c.ink,col,4)
  for(let j=0;j<m;j++)box(xx-24,yy+42+j*11,48,9,col,3)
  const side=i?1:-1
  label(m+' N',xx+side*37,yy+57,col,21,i?'left':'right',72)
  if(guide){
   label(`${i?v.b:v.a} cm`,xx+side*18,yy-38,col,19)
   label(`${fixed(i?f.right:f.left,1)} N·cm`,i?573:167,38,col,24)
  }
 }
 label('支点',x,379,c.text,18)
}
function pendulum({c,line,point,box,label,sphere},v,f,guide,g){
 const x=345,y=65,L=v.length*192,r=15+Math.sqrt(v.mass/100)*6
 box(x-132,25,264,23,c.soft);box(x-13,46,26,18,c.hair,4)
 const pos=a=>[x+L*Math.sin(a),y+L*Math.cos(a)],bob=pos(f.angle)
 if(guide){
  line([[x,64],[x,390]],c.hair,1.8,[6,6]);line([pos(-8*rad),[x,y],pos(8*rad)],c.hair,1.5,[6,5])
  g.beginPath();g.arc(x,y,L,82*rad,98*rad);g.strokeStyle=c.blue;g.lineWidth=5;g.stroke()
  const left=x-115;line([[left,65],[left,y+L]],c.teal);for(const yy of [65,y+L])line([[left-7,yy],[left+7,yy]],c.teal)
  label(`${v.length} m`,left-14,65+L/2,c.teal,20,'right')
  label(`T ≈ ${fixed(f.period,3)} s`,502,144,c.blue,22,'left',218)
  label(`${v.mass} g`,502,189,c.gold,22,'left')
 }
 line([[x,y],bob],c.text,3.8);point(x,y,8,c.teal);sphere(...bob,r,'#eda928')
 for(let i=0;i<5;i++)box(504+i*36,258,29,10,i<f.count?c.blue:c.soft,4)
 label(`${fixed(f.seconds)} s`,502,303,c.text,25,'left')
}
function bend({c,line,point,label,arrow},v,f,guide,g){
 const x=370,y=205,r=174,at=(a,m=1)=>[x+r*m*Math.sin(a*rad),y-r*m*Math.cos(a*rad)]
 g.beginPath();g.arc(x,y,r,0,Math.PI);g.fillStyle=c.glass;g.fill()
 line([[94,y],[646,y]],c.text,2.5);line([[x,7],[x,403]],c.hair,2,[6,6]);point(x,y,r,null,c.hair,2)
 for(let a=0;a<360;a+=2)line([at(a),at(a,a%10===0?.92:.971)],a%10===0?c.text:c.hair,a%10===0?2:1.1)
 if(guide){
  for(const a of [-60,-30,30,60])for(const sign of [1,-1])label(`${Math.abs(a)}°`,...at(a+(sign<0?180:0),1.16),c.text,15)
  label('空气',41,102,c.text,22,'left');label('n = '+fixed(v.n),41,301,c.teal,22,'left',134)
  label('入射  '+v.angle+'°',705,293,c.red,20,'right',135)
  label(f.exit==null?'全反射':`折射  ${fixed(f.exit)}°`,705,106,c.blue,20,'right',146)
 }
 const origin=at(180+v.angle),meet=at(180+v.angle,1-f.enter)
 arrow(...origin,...meet,c.red,4.6)
 if(f.leave>0){
  arrow(x,y,...at(180-v.angle,f.leave),c.gold,4.2)
  if(f.exit!=null)arrow(x,y,...at(f.exit,f.leave),c.blue,4.2)
  if(guide){
   g.beginPath();g.arc(x,y,52,Math.PI*.5,Math.PI*.5+v.angle*rad);g.strokeStyle=c.red;g.lineWidth=2.5;g.stroke()
   if(f.exit!=null){g.beginPath();g.arc(x,y,63,-Math.PI*.5,-Math.PI*.5+f.exit*rad);g.strokeStyle=c.blue;g.stroke()}
  }
 }
 point(x,y,5,c.text);point(...origin,8,c.ink,c.red,4)
}
function ohm({c,line,point,box,label,arrow},v,f,guide,g,p){
 const col=f.closed?c.teal:c.hair,l=120,r=620,hi=126,lo=327
 line([[l,209],[l,hi],[r,hi],[r,lo],[404,lo]],col,5);line([[336,lo],[l,lo],[l,238]],col,5)
 if(f.closed){
  const path=[[l,hi],[r,hi],[r,lo],[l,lo],[l,hi]]
  const width=r-l,height=lo-hi,total=2*(width+height)
  for(let n=0;n<19;n++){
   let dist=(n/19+(p-.08)*Math.min(.9,.22+f.current*.4))%1*total
   for(let j=1;j<path.length;j++){
    const [x,y]=path[j-1],[a,b]=path[j],len=Math.abs(a-x)+Math.abs(b-y)
    if(dist<=len){const u=dist/len;point(mix(x,a,u),mix(y,b,u),4.5,c.gold);break}
    dist-=len
   }
  }
 }
 line([[l-32,209],[l+32,209]],c.text,6);line([[l-15,238],[l+15,238]],c.text,6)
 label('+',l-49,193,c.red,24);label('−',l-49,254,c.text,24);label(v.voltage+' V',l+52,224,c.text,22,'left')
 for(const [i,n]of [v.r1,v.r2].entries()){
  const x=260+i*228
  if(n)box(x-66,hi-25,132,50,c.well,8,c.blue)
  label(n?`R${i?'₂':'₁'}  ${n} Ω`:'导线',x,n?hi:hi-28,c.blue,20,'center',122)
  if(guide)label(f.closed?fixed(i?f.second:f.first)+' V':(i?'R₂':'R₁'),x,64,c.teal,21)
 }
 line([[404,lo],[336,f.closed?lo:lo-48]],col,5)
 for(const x of [336,404])point(x,lo,8,c.ink,col,4)
 label(f.closed?'已闭合':'开关断开',370,367,col,20)
 label(`I = ${fixed(f.current)} A`,444,223,c.text,28)
 if(f.closed&&guide)arrow(r+36,181,r+36,273,c.teal,3)
}
function planetsView({c,line,point,box,label,sphere},v,f,guide,g,p,reference,side){
 const x=350,y=207,body=planets[v.g],planet=69
 const orbit=(n,t,col,mark)=>{
  const R=94+(n-200)*.047,angle=t*tau-Math.PI/2
  const X=x+R*Math.cos(angle),Y=y+R*Math.sin(angle)
  point(x,y,R,null,col,2.3);if(guide)line([[x,y],[X,Y]],col,1.8,[6,5])
  g.save();g.translate(X,Y);g.rotate(angle)
  for(const sign of [-1,1])box(-6,sign*20-9,12,18,col,2)
  box(-10,-10,20,20,c.ink,4,col);point(0,0,4,col);g.restore()
  if(guide){label(`${mark}  ${n} km`,560,reference&&mark==='B'?198:130,col,20,'left',169)}
 }
 orbit(v.altitude,p,side?c.gold:c.blue,side?'B':'A')
 if(reference)orbit(reference,orbitalPair(v,reference,p).turns,c.gold,'B')
 sphere(x,y,planet,({9.81:'#2277d6',1.62:'#7d8c9f',3.71:'#b75a36'})[v.g])
 label(body.name,x,y+11,'#fff',23)
 label(fixed(f.minutes,1)+' min',149,196,c.text,24,'right',142)
 label('轨道面正视',149,231,c.hair,17,'right')
 if(guide){label(`倾角 ${v.inclination}°`,560,279,c.text,18,'left');label('间距为示意',560,310,c.text,16,'left')}
}
const draw={projectile,lever,pendulum,bend,ohm,planets:planetsView}

/** All diagrams support preset changes, exact seeking, observation and POE.
 * An explicit label distinguishes this mode from a rotatable 3D model. */
export function makeStationDiagram(host){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d'),[W,H]=diagramSize
 canvas.dataset.views='1';canvas.dataset.diagram='station';canvas.style.cursor='default'
 canvas.setAttribute('role','img');host.prepend(canvas)
 let id,conditions=[],progress=[0],guide=true,reference,ratio=Math.max(1.5,Math.min(devicePixelRatio,2)),disposed=false
 function paint(){
  if(disposed||!id||!conditions.length)return
  const width=host.clientWidth,height=host.clientHeight
  if(width<2||height<2)return
  const w=Math.floor(width*ratio),h=Math.floor(height*ratio)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,width,height)
  const paper=!!host.closest('.paperScene'),rects=splitRects(width,height,conditions.length===2)
  host.classList.toggle('rigPortrait',!!rects[1]?.y)
  rects.forEach(({x,y,width,height},i)=>{
   const scale=Math.min(width/W,height/H),v=conditions[i],p=progress[i]
   if(!scale||!v)return
   g.save();g.beginPath();g.rect(x,y,width,height);g.clip()
   g.translate(x+(width-W*scale)/2,y+(height-H*scale)/2);g.scale(scale,scale)
   g.lineJoin='round';g.lineCap='round'
   draw[id](drawing(g,paper,scale),v,timeFrame(id,v,p),guide,g,p,reference,i);g.restore()
  })
 }
 const observer=new ResizeObserver(paint);observer.observe(host)
 function assign(key,values,t,show,other){
  id=key;conditions=values;progress=t;guide=show;reference=other
  canvas.setAttribute('aria-label',stations[key].name+'动态实验图解，请使用参数和时间轴控制')
  canvas.dataset.views=String(values.length);paint()
 }
 return {canvas,flat:true,dirty(){},setDensity(value){ratio=value;paint()},
  build(key,v,pose,t,show,other){assign(key,[v],[t],show,other)},
  both(key,values,pose,a,b,show){assign(key,values,[a,b],show,null)},
  render(t=progress[0],show=guide){progress[0]=t;guide=show;paint()},
  compare(on){if(!on){host.classList.remove('rigPortrait');conditions=conditions.slice(0,1);canvas.dataset.views='1'}},
  pairProgress(a,b){progress=[a,b];paint()},
  dispose(){disposed=true;observer.disconnect();host.classList.remove('rigPortrait');canvas.remove();canvas.width=canvas.height=1},
 }
}
