import {rand,fract,bound} from './state.js'
import {line,disc,pin,arrow,tag,note,text,plot,rounded,sun,mint,ocean,TAU} from './paint.js'
import {fmt} from '../library/rigs/kit.js'

function sub(s){
 const {state,sub:{project},w,h,mode,fs,g,labels}=s
 if(!labels)return
 if(mode===1){
  const p=project(.55,state.fraction-.5,.66)
  note(s,'压载水  '+fmt(state.mass-80)+' t',p,fs*5.46,-Math.min(h*.22,fs*5.72),ocean)
  if(w>620)note(s,'拖动水位',project(-.79,0,.67),-fs*5.24,fs*4.4,sun)
 }else if(mode===2){
  const [cx,y]=project(0,0,0)
  const dy=h*.187,x=cx
  const top=y-dy,base=y+dy*state.mass/100
  g.save();g.shadowColor='#08233988';g.shadowBlur=4
  arrow(g,[x,y],[x,top],mint,fs*.325)
  arrow(g,[x,y],[x,base],sun,fs*.325)
  disc(g,x,y,fs*.27,'#fff','#082339',1.6);g.restore()
  tag(s,'浮力 1000 kN',x+fs*5.3,top,mint)
  tag(s,'重力 '+fmt(state.mass*10)+' kN',x-fs*5.3,base,sun)
  if(w>550)tag(s,state.net?'合力向'+(state.net>0?'上':'下')+' '+fmt(Math.abs(state.net))+' kN':'合力为零',w*.82,h*.35)
 }else if(w>520){
  const x=w*.151,y=h*.65
  tag(s,'排水质量 100 t',x,y)
  tag(s,'压载水 '+fmt(state.mass-80)+' t',x,y+fs*2.34,ocean)
 }
}
function depth(s){
 const {box,g,t,mode,labels,fs,w,h,images:{probe}}=s
 const [x,y]=box.xy(mode?.638:.532,.195+.60*t)
 const r=box.height*.226,wide=probe.naturalWidth*r/probe.naturalHeight*1.24
 const end=y+r*.08,top=end-r
 g.beginPath();g.moveTo(x,top+1);g.bezierCurveTo(x,top-h*.148,x+h*.079,top-h*.13,x+10,-h*.1)
 g.lineWidth=bound(r*.038,2,6);g.strokeStyle='#142e3d';g.stroke()
 g.lineWidth=1;g.strokeStyle='#89c3d7ac';g.stroke()
 g.drawImage(probe,x-wide/2,top,wide,r)
 if(!labels)return
 const ax=Math.min(w-3.67*fs,x+box.width*.174)
 const [,y0]=box.xy(0,.195),y1=box.xy(0,.795)[1]
 if(s.target!=null){
  const aim=s.target===0?.5:1,level=y0+(y1-y0)*aim
  line(g,[[w*.16,level],[ax,level]],mint,2,[8,6])
  tag(s,'目标 '+aim+' m',w*(mode?.43:.28),level-fs*1.65,mint,fs*.9)
 }
 rounded(g,ax-10,y0-8,fs*4.47,y1-y0+18,9,'#05233898','#ffffff42')
 for(let k=0;k<=20;k++){
  const z=y0+(y1-y0)*k/20,major=k%4===0
  line(g,[[ax-3,z],[ax+(major?.65:.32)*fs,z]],'#f5fdff',major?1.4:1)
  if(major)text(g,(k/20).toFixed(1),ax+fs*2.03,z,fs*.82)
 }
 line(g,[[x+.07*r,y],[ax-6,y]],sun,1.9,[5,4]);pin(g,ax-6,y,4,sun)
 tag(s,fmt(t)+' m',x+fs*3.4,y-fs*1.17,sun)
 if(mode)plot(s,{title:'水产生的压强 · kPa',fn:v=>v,marks:[['0 m',.055],['1 m',.922]],shade:mint,footer:'p = ρgh'})
 else if(w>490&&h>300)tag(s,'淡水  ·  只计水压',w*.223,h*.69)
}
function cap(s){
 const {t,box,g}=s
 if(t>=.41)return
 const b=bound((t-.05)/.34),a=bound(t/.18)
 const [x,y]=box.xy(.50+.205*b,.094-.092*a-.15*b*b)
 const w=.087*box.width,h=.074*box.height
 g.save();g.translate(x,y);g.rotate(.53*b)
 const metal=g.createLinearGradient(-w*.5,0,w*.5,0)
 ;['#062841','#d6e9e7','#708aa0','#536573','#cbd9e1','#fcfcf9','#898178','#304251','#111b23','#5e696e','#d7f1ff'].forEach((c,j)=>metal.addColorStop(j/10,c))
 rounded(g,-w/2,-h/2,w,h,h*.14,metal,'#243642')
 for(let j=1;j<40;j++){
  const u=-w*.5*Math.cos(Math.PI*j/40)
  line(g,[[u,-h*.30],[u,h*.295]],j%2?'#0b16187a':'#ffffff7d',w*.012)
 }
 for(const k of [-.41,.372])line(g,[[-w*.482,h*k],[w*.482,h*k]],'#e8f1f0b5',Math.max(.7,h*.05))
 g.restore()
}
function soda(s){
 const {g,box,t,clock,labels,mode,fs,w,h}=s
 if(!mode)cap(s)
 if(t>.039){
  const n=Math.floor(48+384*t)
  g.save()
  for(let j=1;j<=n;j++){
   const speed=.155+rand(j*7)*.32
   const f=fract(rand(j*5)+clock*speed+t*3.25)
   const u=(rand(j+56)-.5)*.134*(1-.274*f**9)+Math.sin(f*9+j)*.0026
   const [x,y]=box.xy(.5+u,.858-.641*f)
   if(x<0||y<0||x>w||y>h)continue
   const r=box.height*(.00145+.0065*rand(j+22)**4)*(.64+.79*f)
   g.globalAlpha=bound(Math.min(f*9,(1-f)*38))*bound(15*t)
   disc(g,x,y,r,'#f7fdff2c','#7a4a1762',Math.max(.58,r*.237))
   g.beginPath();g.arc(x,y,r*.799,.11*TAU,.456*TAU);g.strokeStyle='#fff6c3cf';g.lineWidth=Math.max(.53,r*.225);g.stroke()
   disc(g,x-r*.26,y-r*.38,r*.245,'#fffef0f0')
  }
  g.restore()
 }
 if(!labels)return
 const [x,y]=box.xy(.566,.410)
 note(s,t<.04?'二氧化碳溶在水中':'二氧化碳逸出',[x,y],Math.min(fs*7,w*.17),-fs*2.18,ocean)
 if(!mode&&w>580)note(s,t>.83?'瓶内分压较低':t<.18?'瓶内分压较高':'分压下降',box.xy(.437,.31),-fs*6,fs*3,sun)
}
function crystal(s){
 const {labels,w,h,mode,box,t,fs,g}=s
 if(mode){
  const r=Math.min(w*.226,h*.293),factor=2.24
  const x=bound((s.viewer?.[0]??.565)*w,r+8,w-r-8)
  const y=bound((s.viewer?.[1]??.468)*h,r+8,h-r-8)
  s.glass={x,y,r}
  g.save()
  g.shadowColor='#072339a6';g.shadowBlur=fs*1.28
  disc(g,x,y,r,'#143544')
  g.shadowBlur=0;g.clip()
  g.drawImage(s.images.crystal,x+(box.left-x)*factor,y+(box.top-y)*factor,box.width*factor,box.height*factor)
  g.restore()
  disc(g,x,y,r,null,'#ffffffee',3.2);disc(g,x,y,r+2.6,null,'#164262bb',2)
  if(labels){
   const size=bound(r*.101,9,fs)
   tag(s,'拖动观察晶面',x,y+r*.71,ocean,size)
   if(h>300)tag(s,'形态参考  ·  非实时生长',w*.5,h*.857,'#fff',fs*.9)
  }
  return
 }
 if(!labels)return
 if(t>.045){
  const p=box.xy(.452,.755-.25*t)
  note(s,t<.39?'晶核':'硝酸钾晶体',p,-Math.min(fs*8,w*.24),-fs*2.75,sun)
 }else tag(s,'饱和溶液',w*.5,h*.50)
}
export function experiment(s){
 switch(s.id){
  case 'physics-31':return sub(s)
  case 'physics-27':return depth(s)
  case 'chem-8':return soda(s)
  case 'chem-31':return crystal(s)
 }
}
