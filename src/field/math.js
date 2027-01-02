import {rand,fract,bound} from './state.js'
import {TAU,line,disc,tag,text,pin,sun,ocean,mint} from './paint.js'
import {fmt} from '../library/rigs/kit.js'

const rad=Math.PI/180
function chart(s,cx,cy,r){
 const {g,state:{sight,deg,arc,intercept},fs}=s
 s.circle={cx,cy,r}
 const p=(a,k=1)=>[cx+k*r*Math.cos(a*rad),cy-k*r*Math.sin(a*rad)]
 const a=p(30),b=p(150),q=p(deg)
 disc(g,cx,cy,r*1.255,'#031c32da','#f7fbff8c',1.25)
 for(const k of [.34,.68,1])disc(g,cx,cy,r*k,null,k===1?'#e1fbffbf':'#bcf4ff47',1.2)
 for(let i=0;i<72;i++)line(g,[p(i*5,1.038),p(i*5,i%3?1.067:1.109)],'#e0f5ff80',1)
 for(const i of [0,90])line(g,[p(i),p(i+180)],'#97b8d668',1,[4,4])
 disc(g,cx,cy,2.65,'#fff')
 if(arc){
  const [from,to]=arc
  g.beginPath();g.arc(cx,cy,r,-rad*to,-rad*from);g.strokeStyle=sun;g.lineWidth=3.5;g.stroke()
  const head=Math.atan2(a[1]-q[1],a[0]-q[0]),tail=Math.atan2(b[1]-q[1],b[0]-q[0])
  const d=Math.atan2(Math.sin(tail-head),Math.cos(tail-head))
  const rr=Math.min(r*.37,.72*Math.hypot(a[0]-q[0],a[1]-q[1]),.72*Math.hypot(b[0]-q[0],b[1]-q[1]))
  g.beginPath();g.moveTo(...q);g.arc(...q,rr,head,head+d,d<0);g.closePath()
  g.fillStyle='#8df8ff4d';g.fill();g.strokeStyle=ocean;g.lineWidth=1.7;g.stroke()
  line(g,[a,q,b],ocean,2.2)
  if(s.mode&&s.labels&&rr>fs*1.5){
   const k=head+d/2
   tag(s,sight+'°',q[0]+Math.cos(k)*rr*.70,q[1]+Math.sin(k)*rr*.70,ocean,fs*.9)
   const [ax,ay]=p((from+to)/2,.78)
   tag(s,intercept+'°',ax,ay,sun,fs*.89)
  }
 }
 for(const [n,name] of [[30,'A'],[150,'B']]){
  disc(g,...p(n),4.1,sun,'#714d00',1.2)
  text(g,name,...p(n,1.14),Math.max(11,fs*.94),sun)
 }
 pin(g,...q,Math.min(fs*.43,r*.07),mint)
}
function beacon(s,x,y,h){
 const {g,images:{beacon:im},clock}=s
 const w=h*im.naturalWidth/im.naturalHeight
 // Water reflection is split into ripples and fades away from the foot.
 g.save()
 for(let j=0;j<22;j++){
  const v=j/22,a=j*h*.015
  const dx=Math.sin(j*4+clock*2)*w*.064
  g.globalAlpha=.37*(1-v)
  g.drawImage(im,0,(21-j)*im.naturalHeight/22,im.naturalWidth,im.naturalHeight/22,x-w/2+dx,y+a,w,1+h*.015)
 }
 g.restore();g.drawImage(im,x-w/2,y-h,w,h)
 const m=y-h*.83,r=w*.71,halo=g.createRadialGradient(x,m,1,x,m,r)
 halo.addColorStop(0,'#fff5c5');halo.addColorStop(.185,'#ffdb8379');halo.addColorStop(1,'#ff984000');disc(g,x,m,r,halo)
}
function harbour(s){
 const {g,w,h,mode,state:{sight,deg},box,images,fs,labels}=s
 const Y=box.xy(0,.537)[1]
 if(!mode){
  // Aim along the sight-line bisector with one fixed horizontal field of view.
  // The chart still measures the angle in the circle's own plane.
  const shift=Math.tan((sight??60)*rad/2)/(2*Math.tan(66*rad))
  for(const [i,letter] of [[30,'A'],[150,'B']]){
   const distance=Math.abs(Math.sin((deg-i)*rad/2))
   if(!distance)continue
   const size=h*(.225+.220*(1-distance)**2)*Math.min(s.zoom,1.3)
   const x=w*(.5+shift*(i===30?1:-1)*(sight===120?-1:1))
   const y=Y+size*.22
   beacon(s,x,y,size)
   if(labels)tag(s,letter,x,y-size-fs*1.43,sun,fs*.86)
  }
  const ww=Math.min(w*.48,h*.799)
  g.drawImage(images.bow,(w-ww)/2,h-ww*.422,ww,ww*.561)
  if(labels&&w>461&&h>260){
   const r=Math.min(w*.098,h*.165)
   chart(s,r*1.35+14,h-r*1.36-18,r)
  }
  if(labels&&sight===null)tag(s,'船与灯塔 '+(deg===30?'A':'B')+' 重合',w*.5,h*.35,sun)
 }else{
  g.fillStyle='rgba(1,18,35,.38)';g.fillRect(0,0,w,h)
  const r=Math.min(w*.35,h*.287*Math.min(s.zoom,1.23))
  chart(s,w*.5,h*.50,r)
  if(labels&&w>660)tag(s,'船位 '+deg+'°',w*.175,h*.51,mint)
 }
}
function spray(s,u,px,y){
 const {g,clock,t}=s
 // A stream of particles sampled at equal time intervals. Their quadratic
 // displacement follows the same law as the centreline, including the roots.
 const r=bound(u*.064,2.8,8)
 g.save();g.globalCompositeOperation='screen'
 for(let j=0;j<370;j++){
  const f=fract(rand(j+321)+clock*(.83+.22*rand(j+8))+t*4.1)
  const [x0,y0]=s.state.at(f)
  const x=s.w*.5+x0*u,y1=y-y0*u
  const a=(.38+1.22*(f*f))*r
  const ox=a*(rand(j+16)*2-1),oy=a*(rand(j+42)*2-1)
  const size=(.075+rand(j+61)**3*.31)*r
  g.globalAlpha=(.37+rand(j+3)*.6)*(.27+.73*f*f)
  if(j%3)disc(g,x+ox,y1+oy,size,j%2?'#e5fbff':'#fffbda')
  else line(g,[[x+ox,y1+oy],[x+ox-u*.024,y1+oy+(.5-f)*u*.12]],'#b8f2ff',size)
 }
 for(let j=0;j<175;j++){
  const k=rand(j+100),f=fract(clock*(.96+rand(j+23)*.63)+rand(5+j)+t*6),z=rand(j+1000)
  const a=px+(k-.5)*1.67*u*f,b=y-4*f*(1-f)*.40*u*z*z
  g.globalAlpha=Math.sin(f*Math.PI)*.78
  disc(g,a,b,r*(.07+rand(j+35)*.32),j%2?'#f1fffe':'#a9ecff')
 }
 for(let j=0;j<5;j++){
  const f=fract(clock*.6+j/5+t)
  g.globalAlpha=(1-f)*.71;g.beginPath();g.ellipse(px,y+2,u*f*1.13,u*.14*f,0,0,TAU)
  g.strokeStyle='#ddf9ff';g.lineWidth=1+f;g.stroke()
 }
 g.restore()
}
// Thin refracting strands vary with flow. Their common centre stays on the
// parabola. Broken reflections are drawn only below the water line.
function stream(s,points,u,y){
 const {g,clock,t,mode}=s
 g.save()
 if(!mode){
  for(let end=0;end<2;end++)for(let j=0;j<65;j++){
   const f=j/65,idx=Math.round(f*12),[x0]=points[end?points.length-1-idx:idx]
   const v=y+f*.86*u,shift=u*(.095*Math.sin(j*3+clock*5)+.164*(rand(j+15)-.5))
   const length=(.09+.24*rand(j))*u
   g.globalAlpha=.5*(1-f)
   line(g,[[x0+shift-length*.5,v],[x0+shift+length*.5,v]],j%3?'#bae4de':'#052526',1.2)
  }
  g.globalAlpha=1
 }
 line(g,points,'#062e3b63',u*.16)
 line(g,points,'#a4d3d2be',u*.14)
 line(g,points,'#fffbe988',u*.085)
 for(let j=0;j<12;j++){
  const k=rand(j+200),phase=clock*8+t*10+j
  const path=points.map(([x,y],i)=>{
   const f=i/(points.length-1),dy=(4-8*f),a=1/Math.hypot(1,dy)
   const r=u*(.128*k-.064+.011*Math.sin(f*67-phase))*(.85+.26*Math.sin(Math.PI*f)+.78*f**8)
   return [x+dy*a*r,y+a*r]
  })
  line(g,path,['#f7ffffad','#508a96b6','#d2eeefba','#fff9e9d7'][j%4],u*(.008+rand(j+731)*.021))
 }
 g.restore()
}
function fountain(s){
 const {g,w,h,state,box,fs,mode,labels}=s
 const u=Math.min(w*.081,h*.13),y=box.xy(.5,.742)[1],x=w/2
 s.unit=u
 const left=x+state.left*u,right=x+state.right*u,vertex=x+state.h*u
 const points=Array.from({length:130},(_,j)=>{const [a,b]=state.at(j/129);return [x+a*u,y-b*u]})
 if(mode){
  g.fillStyle='#031b2d5d';g.fillRect(0,0,w,h)
  for(let j=-5;j<=5;j++){
   const a=x+j*u
   line(g,[[a,y+4],[a,y-4.58*u]],j===0?'#f2fcff':'#d9ffff50',j===0?1.65:.88,j===0?[]:[3,4])
   if(labels&&(u>34||j%2===0))text(g,String(j),a,y+fs*1.04,fs*.9,'white')
  }
  for(let k=0;k<=4;k++){
   line(g,[[x-5.4*u,y-k*u],[x+5.4*u,y-k*u]],k===0?'#f2fcff':'#deffff7d',k===0?2:1,k===0?[]:[3,5])
   if(labels&&k>0)text(g,String(k),x-5.64*u,y-k*u,fs*.95)
  }
  line(g,[[vertex,y],[vertex,y-4*u]],sun,2,[5,4])
 }
 stream(s,points,u,y);spray(s,u,right,y)
 if(s.target!=null){
  const goal=s.target===0?2:4,gx=x+goal*u
  g.save()
  const hit=Math.abs(state.right-goal)<.00001
  g.shadowColor='#0630339e';g.shadowBlur=3
  g.beginPath();g.ellipse(gx,y+u*.047,u*.42,u*.101,0,0,TAU)
  g.strokeStyle=hit?mint:sun;g.lineWidth=bound(u*.07,2.8,7);g.stroke()
  if(s.target===1)tag(s,'目标  x = 4',gx,y-u*.64-fs*(state.right===4?2.66:0),hit?mint:sun,fs*.9)
  g.restore()
 }
 const steel=g.createLinearGradient(left-u*.19,y,left+u*.19,y)
 ;['#253f49','#92b2b4','#f5fffe','#597688','#0c2934'].forEach((clr,i)=>steel.addColorStop(i/4,clr))
 g.fillStyle='#0724298a';g.beginPath();g.ellipse(left+u*.04,y+.13*u,.36*u,.078*u,0,0,TAU);g.fill()
 g.fillStyle=steel;g.fillRect(left-u*.15,y-u*.041,u*.3,u*.17)
 g.beginPath();g.ellipse(left,y+.11*u,.26*u,.06*u,0,0,TAU);g.fill()
 g.beginPath();g.ellipse(left,y-.015*u,.152*u,.039*u,0,0,TAU);g.strokeStyle='#ceddda';g.lineWidth=Math.max(.9,u*.017);g.stroke()
 line(g,[[left-u*.13,y+.05*u],[left+u*.13,y+.05*u]],'#203537',u*.023)
 if(labels){
  if(mode){
   for(const px of [left,right,vertex])pin(g,px,px===vertex?y-4*u:y,fs*.345,sun)
   tag(s,'('+fmt(state.h,1)+', 4)',vertex,y-u*4-fs*1.47,sun)
  }else{
   tag(s,'起点  '+fmt(state.left,1),left,y-fs*1.91,ocean,fs*.91)
   tag(s,'落点  '+fmt(state.right,1),right,y-fs*1.91,sun,fs*.91)
  }
 }
}
export function math(s){if(s.id==='math-6')harbour(s);else fountain(s)}
