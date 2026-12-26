import { cubeEdges,cubeCorners,cubeSection } from '../library/sections.js'

const tau=Math.PI*2,font='"PingFang SC","Microsoft Yahei UI",system-ui,sans-serif'
export function plotCanvas(el,draw){
  const w=el.clientWidth,h=el.clientHeight
  if(!w||!h)return
  const k=Math.min(3,Math.max(1.75,window.devicePixelRatio||1),3600/Math.max(w,h))
  const a=Math.round(w*k),b=Math.round(h*k)
  if(el.width!==a||el.height!==b){el.width=a;el.height=b}
  const g=el.getContext('2d');g.setTransform(a/w,0,0,b/h,0,0);g.clearRect(0,0,w,h)
  g.save();draw(g,w,h);g.restore()
}
function line(g,a,b,col,width=1){
  g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineWidth=width;g.strokeStyle=col;g.stroke()
}
function label(g,s,x,y,size,weight=550,color='#486790',align='center',max=9999){
  g.textAlign=align;g.textBaseline='middle';g.font=`${weight} ${size}px ${font}`;g.fillStyle=color;g.fillText(s,x,y,max)
}
function dot(g,x,y,r=5){
  g.fillStyle='#fa9921';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,tau);g.fill();g.stroke()
}
function shape(g,p,low){
  const xs=p.map(a=>a[0]),ys=p.map(a=>a[1])
  const fill=g.createLinearGradient(Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys))
  fill.addColorStop(0,'#1785f5');fill.addColorStop(1,'#39d5d1')
  g.beginPath();for(const pt of p)g.lineTo(...pt);g.closePath()
  g.fillStyle=fill;g.globalAlpha=low?.6:.91;g.fill();g.globalAlpha=1;g.strokeStyle='#0764c4';g.lineWidth=2.5;g.lineJoin='round';g.stroke()
}
function profile(g,x,y,size,cut){
  const r=size*.5
  g.save();g.translate(x,y)
  if(cut.kind==='cone'){
    g.setLineDash([6,5]);g.strokeStyle='#9fbbd9';g.lineWidth=2;g.beginPath();g.arc(0,0,r,0,tau);g.stroke();g.setLineDash([])
    const radius=r*cut.t
    shape(g,Array.from({length:128},(_,i)=>[radius*Math.cos(i*tau/128),radius*Math.sin(i*tau/128)]))
    line(g,[0,0],[radius,0],'#113e7d',2);dot(g,0,0);dot(g,radius,0)
    label(g,'r',radius*.5,-15,17,650,'#123969')
  }else{
    const flat=cut.flat,span=Math.max(...flat.flatMap(([x,y])=>[Math.abs(x),Math.abs(y)]))
    const points=flat.map(([x,y])=>[r*x/span,-r*y/span]);shape(g,points)
    for(const [i,[x,y]] of points.entries()){
      const size=Math.hypot(x,y)||1
      dot(g,x,y,5);label(g,'ABCDEF'[i],x+19*x/size,y+19*y/size,16,660,'#12477d')
    }
  }
  g.restore()
}
const curves=new Map()
function areaCurve(cut){
  const key=cut.kind==='cone'?'cone':cut.tilt
  if(!curves.has(key))curves.set(key,Array.from({length:81},(_,j)=>{
    const f=.02+.96*j/80
    return key==='cone'?f*f:cubeSection(key,f).area
  }))
  return curves.get(key)
}
function graph(g,x,y,w,h,cut,px){
  const cone=cut.kind==='cone',values=areaCurve(cut),peak=cone?1:Math.max(1.08,...values)*1.05
  const f=(cut.t-.02)/.96,z=cone?cut.t**2:cut.area,ex=x+f*w,ey=y+h-h*z/peak
  label(g,cone?'截面积 / 底面积':'截面积',x,y-13,px,540,'#36567e','left')
  label(g,`${+(cone?z*100:z).toFixed(3)}${cone?'%':''}`,x+w,y-13,px+1,650,'#065fc1','right')
  for(const i of [0,.5,1])line(g,[x,y+h*i],[x+w,y+h*i],'#e1eaf5')
  g.beginPath();values.forEach((value,i)=>g.lineTo(x+i*w/(values.length-1),y+h-h*value/peak));g.strokeStyle='#0971e0';g.lineWidth=2.5;g.stroke()
  const fill=g.createLinearGradient(0,y,0,y+h);fill.addColorStop(0,'#319bff36');fill.addColorStop(1,'#319bff07')
  g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath();g.fillStyle=fill;g.fill()
  line(g,[ex,y+h],[ex,ey],'#659ad4',1.5);dot(g,ex,ey,6)
  label(g,cone?'顶点侧':'2%',x,y+h+16,px-1,520,'#56759a','left');label(g,cone?'底面侧':'98%',x+w,y+h+16,px-1,520,'#56759a','right')
  label(g,'截面位置',x+w/2,y+h+16,px-1,520)
}
export function cutProfile(canvas,cut){
  plotCanvas(canvas,(g,w,h)=>{
    const cone=cut.kind==='cone',side=w>h*1.25,px=Math.max(13,Math.min(21,w*.047,h*.092)),pad=Math.max(12,Math.min(w,h)*.072)
    const col=side?w*.39:w
    g.fillStyle='#fcfdff';g.fillRect(0,0,w,h)
    const heading=side?cut.shape:'截面正视图　·　'+cut.shape
    const size=side?Math.min(col-50,h-76):Math.min(w-68,h*.49-38)
    const cy=side?.55*h:.355*h
    g.save();g.beginPath();g.rect(0,0,col,side?h:h*.65);g.clip()
    for(let x=col*.5%17;x<col;x+=17)for(let y=cy%17;y<(side?h:h*.65);y+=17){g.fillStyle='#d9e4f3';g.fillRect(x,y,1.3,1.3)}
    g.restore()
    label(g,heading,col*.5,side?18:Math.max(20,h*.067),px*1.15,650,'#133759','center',col-15)
    if(size>10)profile(g,col*.5,cy,size,cut)
    const legend=cone?`半径比 ${+cut.t.toFixed(3)}　·　面积比 ${+(cut.t**2).toFixed(4)}`:'正方体棱长为 1 · 截面按比例放大'
    if(side){
      label(g,legend,col+(w-col)/2,19,px,520,'#395a82','center',w-col-10)
      graph(g,col+pad,59,w-col-2*pad,Math.max(20,h-96),cut,px)
    }else if(h>275){
      label(g,legend,col*.5,h*.642,px,520,'#395a82','center',col-18)
      graph(g,pad,h*.754,w-2*pad,h*.226-29,cut,px)
    }else label(g,legend,col*.5,h*.86,px,520,'#395a82','center',col-18)
  })
}
// Orthographic projection remains interactive on a machine without WebGL 2.
export function cutWire(canvas,cut,a,b,show=true){
  plotCanvas(canvas,(g,w,h)=>drawSection(g,w,h,cut,a,b,show))
}
export function drawSection(g,w,h,cut,a,b,show){
    const cone=cut.kind==='cone',scale=Math.min(w*.53,h*.56),cx=w/2,cy=h*.49
    const project=([x,y,z])=>[cx+scale*(Math.cos(a)*x-Math.sin(a)*z),cy-scale*(Math.cos(b)*y-Math.sin(b)*(x*Math.sin(a)+z*Math.cos(a)))]
    let pts=[]
    if(!cone){
      const corners=cubeCorners.map(project)
      for(const [i,j] of cubeEdges)line(g,corners[i],corners[j],'#285e93',2.7)
      pts=cut.points.map(project);shape(g,pts,true)
      for(const p of corners){g.fillStyle='#1f5488';g.beginPath();g.arc(...p,4,0,tau);g.fill()}
    }else{
      const m=1.38/Math.max(cut.height,2*cut.base),r=m*cut.base,H=m*cut.height
      const apex=project([0,H/2,0]),ring=f=>Array.from({length:144},(_,i)=>project([r*f*Math.cos(tau*i/144),H*(.5-f),r*f*Math.sin(tau*i/144)]))
      const base=ring(1)
      for(let i=0;i<144;i++){
        if(i%12===0)line(g,base[i],apex,'#83a6c6',1.4)
        line(g,base[i],base[(i+1)%144],'#235c90',2.5)
      }
      pts=ring(cut.t);shape(g,pts,true)
      const center=project([0,H*(.5-cut.t),0]);line(g,center,pts[0],'#183972',2.75);pts=[center,pts[0]]
    }
    for(const [i,p] of pts.entries()){
      dot(g,...p,6)
      if(show)label(g,cone?['圆心','半径'][i]:'ABCDEF'[i],p[0]+(p[0]<cx?-18:18),p[1]+(p[1]<cy?-15:15),16,670,'#0c4678')
    }
}
