import {tideState} from '../library/rigs/astronomy.js'
import {waterTrail,ascent,bound,rand,fract,along} from './state.js'
import {TAU,line,disc,pin,tag,plot,note,arrow,ocean,sun,mint,rounded} from './paint.js'

function track(s,path,color){
 const {box,g,t,state,fs}=s
 const pts=path.map(([,x,y])=>box.xy(x,y))
 const visited=path.filter(([v])=>v<t).map(([,x,y])=>box.xy(x,y))
 visited.push(box.xy(...state.at))
 g.save()
 g.shadowColor='#071c28c0';g.shadowBlur=5*s.px
 line(g,pts,'#f2ffffb0',1.7,[5,6])
 line(g,visited,'rgba(2,31,50,.6)',4.5)
 line(g,visited,color,2.3)
 for(let i=0;i<5;i++)disc(g,...box.xy(...along(path,(i+.5)*.2)),3.1,'#fff','#123550',1.1)
 const [x,y]=box.xy(...state.at)
 pin(g,x,y,fs*.51,color)
 g.restore()
 return [x,y]
}
function water(s){
 const {box,g,state,clock,labels,fs}=s
 const [x,y]=track(s,waterTrail,sun)
 g.save();g.beginPath();g.rect(box.left,box.top,box.width,box.height);g.clip()
 // A fine mist over the ocean and rain over land. The bright path is a
 // tracker, not a visible droplet moving through the vapour phase.
 for(let j=0;j<75;j++){
  const u=fract(rand(j)*.82+.15+clock*(.17+rand(126+j)*.20))
  const [rx,ry]=box.xy(.718+.15*rand(j+1)-u*.035,.227+u*.156+.05*rand(j+33))
  const r=fs*(.29+.5*rand(j+37))
  g.globalAlpha=(state.i===2?.72:.29)*Math.sin(Math.PI*u)
  line(g,[[rx,ry],[rx-r*.27,ry+r]],'#d7f2ff',1.1)
 }
 for(let j=0;j<16;j++){
  const v=fract(rand(j+2)+clock*.084)
  const [a,b]=box.xy(.104+.086*rand(j+1)+.013*Math.sin(v*8+j),.71-.33*v)
  const r=fs*(1.06+2.94*v)
  const glow=g.createRadialGradient(a,b,0,a,b,r)
  glow.addColorStop(0,'#e9fcff99');glow.addColorStop(1,'#e9fcff00')
  g.globalAlpha=(state.i===0?.48:.22)*Math.sin(Math.PI*v)
  disc(g,a,b,r,glow)
 }
 g.restore()
 if(labels){
  const captions=['海水进入大气','水汽移向陆地','降水到达山地','径流沿河汇集','河水回到海洋']
  note(s,captions[state.i],[x,y],(x>s.w*.6?-1:1)*fs*5.7,(y<s.h*.35?1:-1)*fs*2.88,sun)
 }
}
function mountain(s){
 const {state,fs,labels,mode}=s
 const [x,y]=track(s,ascent,mint)
 if(!labels)return
 const label=state.belt+'   '+state.temperature.toFixed(1).replace('-','−')+' ℃'
 const flip=x>s.w*.58
 note(s,label,[x,y],fs*(flip?-6:6),fs*(y<s.h*.41?3:-3),mint)
 if(mode)plot(s,{title:'海拔与气温 · ℃',fn:t=>1-t,marks:[['0 m',.08],['5000 m',.83]],shade:mint,footer:'每升高 100 m，约降 0.6 ℃'})
}
function lunar(s,x,y,r){
 const {g,state,images:{moon}}=s
 g.save()
 const fill=g.createRadialGradient(x+r*.3,y-r*.28,r*.05,x,y,r)
 fill.addColorStop(0,'#f9f8e6');fill.addColorStop(.79,'#d6d6cc');fill.addColorStop(1,'#a9b3b7')
 g.shadowColor='#06112470';g.shadowBlur=r*.23
 disc(g,x,y,r,'#142333','#e4f0feae',1.25)
 g.shadowBlur=0
 if(moon){
  g.globalAlpha=.135;g.drawImage(moon,x-r,y-r,2*r,2*r);g.globalAlpha=1
 }
 const sign=state.a<=Math.PI?1:-1
 g.beginPath()
 for(let i=0;i<=90;i++){
  const n=i/45-1,xx=sign*r*Math.sqrt(Math.max(0,1-n*n))
  g.lineTo(x+xx,y+n*r)
 }
 for(let i=90;i>=0;i--){
  const n=i/45-1,xx=sign*r*Math.sqrt(Math.max(0,1-n*n))
  g.lineTo(x+xx*Math.cos(state.a),y+n*r)
 }
 g.fillStyle=fill;g.fill();g.clip()
 if(moon){
  g.drawImage(moon,x-r,y-r,2*r,2*r)
  // Limb shading follows the terminator on both waxing and waning sides.
  for(let i=0;i<16;i++){
   const w=r*.17*(1-i/16)*Math.abs(Math.sin(state.a))
   if(w<.4)break
   g.beginPath()
   for(let j=-40;j<=40;j++){
    const v=j/40
    g.lineTo(x+sign*r*Math.sqrt(1-v*v)*Math.cos(state.a),y+v*r)
   }
   g.lineWidth=2*w;g.strokeStyle='#080b1733';g.stroke()
  }
 }
 g.restore()
}
function tide(s){
 const {g,state,fs,box,labels,w,h,mode}=s
 const [x,y]=box.xy(.75,state.high),y2=box.xy(0,state.low)[1],length=Math.min(w*.137,box.width*.123)
 const a=x-length,b=x+length
 const left=box.xy(.0,.0)[0]
 if(!mode)lunar(s,Math.max(left+box.width*.33,.215*w),h*(s.cinema?.295:.235),Math.min(w*.067,h*.103))
 if(!labels)return
 rounded(g,a,y,2*length,y2-y,4,'#89dcf53b','#e4faff80')
 for(const [k,label,c] of [[y,'高潮',ocean],[y2,'低潮',sun]]){
  line(g,[[a-3,k],[b+3,k]],'#0c4258a6',5)
  line(g,[[a-3,k],[b+3,k]],c,2.8)
  tag(s,label,a-fs*1.55,k,c)
 }
 line(g,[[x,y],[x,y2]],'#ffffff',2,[4,4])
 tag(s,Math.round(state.relative*100)+'%',x,(y+y2)*.5)
 if(mode)plot(s,{title:'相对潮差',fn:v=>tideState(v).relative,marks:[['朔',0],['望',.5],['朔',1]],footer:'按月相比较 · 非潮汐预报'})
}
function karst(s){
 const {g,box,state,labels,t,clock,fs,h}=s
 const [x,y]=box.xy(.5,state.high),bottom=box.xy(.5,state.low)[1],u=fract(clock*.83+t*11)
 if(t<.997){
  const v=y+(bottom-y)*u**2
  const r=Math.min(fs*.35,Math.max(1,(bottom-y)/6))
  g.save();g.translate(x,v);g.scale(1,1.28)
  const shimmer=g.createRadialGradient(-r*.31,-r*.37,.03*r,0,0,r)
  shimmer.addColorStop(0,'#ffffff');shimmer.addColorStop(.24,'#e4f9fbcb');shimmer.addColorStop(.61,'#82d4ed93');shimmer.addColorStop(1,'#f3fffec7')
  disc(g,0,0,r,shimmer,'#ddffffba',.85);g.restore()
  if(u<.26){
   g.globalAlpha=1-u/.26
   for(let i=0;i<12;i++){
    const dx=(rand(i+1)-.5)*fs*3.97
    disc(g,x+u*5*dx,bottom-Math.sin(u*13)*fs*.7*rand(i+5),1+rand(i),'#c5edff')
   }
   g.globalAlpha=1
  }
 }
 if(!labels)return
 if(t===0)note(s,'含矿物质的水',[x,y+3],-fs*7,fs*3,sun)
 else if(t===1)note(s,'石柱',[x,y],fs*7,-fs*4,sun)
 else{
  const dy=bound(box.height*.125,fs*2,fs*4)
  if(y>0&&y<h)note(s,'石钟乳  ·  向下',[x,y],-fs*7,y<dy+40?dy:-dy,sun)
  if(bottom<h&&bottom>0)note(s,'石笋  ·  向上',[x,bottom],fs*7,bottom>h-dy-60?-dy:dy,mint)
  if(bottom-y>fs*7&&s.mode)arrow(g,[x+fs*2,y+fs],[x+fs*2,y+fs*3.5],ocean,2)
 }
}
export function nature(s){
 switch(s.id){
  case 'geo-25':return water(s)
  case 'geo-22':return mountain(s)
  case 'geo-26':return tide(s)
  case 'geoPlus-6':return karst(s)
 }
}
