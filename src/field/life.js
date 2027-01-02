import {TAU,tag,line,disc,arrow,note,ocean,sun,mint,pin} from './paint.js'
import {rand,fract,bound} from './state.js'

// Outline sampled on the central purple-onion cell. Only the inner boundary
// moves. The cellulose wall remains registered to the surrounding tissue.
const wall=[[.171,.466],[.180,.441],[.222,.421],[.284,.395],[.39,.4],[.535,.399],[.67,.397],[.747,.408],[.808,.431],[.817,.449],[.807,.527],[.798,.567],[.78,.583],[.734,.605],[.658,.607],[.527,.606],[.407,.606],[.304,.604],[.211,.602],[.168,.588],[.163,.571]]
function loop(g,points){
 const n=points.length
 for(let i=0;i<n;i++){
  const [x,y]=points[i],[u,v]=points[(i+1)%n],[a,b]=points[(i+2)%n]
  if(!i)g.moveTo((x+u)/2,(y+v)/2)
  g.quadraticCurveTo(u,v,(u+a)/2,(v+b)/2)
 }
 g.closePath()
}
function tissue(s){
 const {g,box,state:{u,d},labels,clock,fs,w,h}=s
 const outer=wall.map(p=>box.xy(...p))
 const inner=wall.map(([x,y],i)=>{
  const dx=x-.492,dy=y-.502,offset=u*Math.sin(1.63*i+.41)
  // An uneven, curved meniscus, with a slightly deeper separation near corners.
  const blunt=1-u*.195*(dx/.33)**4
  return box.xy(.492+dx*(1-u*.27+offset*.052),.502+dy*(1-u*.316+offset*.106)*blunt)
 })
 if(u>0){
  g.save();g.beginPath();loop(g,outer);loop(g,inner)
  g.clip('evenodd')
  const grad=g.createLinearGradient(0,inner[4][1],0,outer[16][1])
  grad.addColorStop(0,'#ecd9eee9');grad.addColorStop(.48,'#fff8fff1');grad.addColorStop(1,'#e3cae7df')
  g.globalAlpha=bound(u*8)
  g.fillStyle=grad;g.fillRect(0,0,w,h)
  for(let j=0;j<390;j++){
   const [x,y]=box.xy(.16+.67*rand(j+19),.391+.22*rand(j+785))
   disc(g,x,y,.28+rand(j+71),j%2?'#9a5fa424':'#ffffffad')
  }
  g.shadowColor='#612048a6';g.shadowBlur=box.height*.014
  g.beginPath();loop(g,inner);g.strokeStyle='#813e7791';g.lineWidth=box.height*.005;g.stroke()
  g.beginPath();loop(g,outer);g.strokeStyle='#84476f8a';g.lineWidth=box.height*.004;g.stroke()
  g.shadowBlur=0
  for(let j=0;j<20;j++){
   const i=j%inner.length,[a,b]=inner[i],[c,d]=outer[i]
   if(rand(j+12)>.42)continue
   g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c)*.5+(b-d)*.11,(b+d)*.5,c,d)
   g.lineWidth=bound(box.height*.0016,.5,1.45);g.strokeStyle='#a7639061';g.stroke()
  }
  g.restore()
  g.save();g.beginPath();loop(g,inner);g.clip()
  g.fillStyle='rgba(105,0,86,'+u*.18+')';g.fillRect(0,0,w,h)
  g.beginPath();loop(g,inner);g.strokeStyle='#6d1b66a6';g.lineWidth=3;g.stroke()
  g.beginPath();loop(g,inner);g.strokeStyle='#fad8ecce';g.lineWidth=1;g.stroke()
  g.restore()
 }
 // Exchange occurs in both directions even at dynamic equilibrium.
 const [cx,cy]=box.xy(.5,.5)
 const r=box.height*.099
 for(const side of [-1,1]){
  const y=cy+r*side*(1-.316*u)
  for(let j=0;j<24;j++){
   const a=j+side*91,dir=j<(d?18:12)?d||1:-(d||1)
   const time=fract(rand(a)+clock*.414),v=dir*(time-.5)
   const x=cx+(rand(a+12)-.5)*box.width*.245
   const h0=y+side*v*r*1.56
   g.globalAlpha=.78*Math.sin(time*Math.PI)
   disc(g,x,h0,bound(fs*(.126+.085*rand(a+1)),1.2,3.75),'#b6faff','#2171ad',1.2)
  }
  g.globalAlpha=1
 }
 if(!labels)return
 if(d){
  for(const side of [-1,1]){
   const a=[cx,cy+side*.53*r],b=[cx,cy+side*1.76*r]
   g.save();g.shadowColor='#4d205b';g.shadowBlur=3
   arrow(g,...(d>0?[a,b]:[b,a]),'#e9ffff',2.8)
   g.restore()
  }
 }
 const gap=u>.36,anchor=gap?[(outer[9][0]+inner[9][0])*.5,(outer[10][1]+inner[10][1])*.5]:outer[7]
 note(s,'细胞壁',outer[3],-fs*3.6,-fs*3.5,sun)
 note(s,'原生质层',inner[17],-fs*.35,fs*3.56,mint)
 if(anchor[0]<w-4)note(s,gap?'外液进入间隙':'中央液泡',gap?anchor:box.xy(.615,.50),-fs*1.7,-fs*4.45,ocean)
}
function vision(s){
 const {g,w,h,state,labels,mode,fs,images,px,box}=s
 if(mode){
  const r=Math.min(h*.32,w*.287),[a,b]=box.xy(.553,.46)
  const x=bound(s.viewer?s.viewer[0]*w:a,r+6,w-r-6),y=bound(s.viewer?s.viewer[1]*h:b,r+6,h-r-6)
  s.glass={x,y,r}
  g.save();disc(g,x,y,r,'#263d4d');g.clip()
  g.filter='blur('+(state.error*Math.max(3.5,box.height*.017)*px)+'px)'
  g.drawImage(images.vision,box.left,box.top,box.width,box.height);g.restore()
  disc(g,x,y,r,null,'#0c2439b5',fs*.52)
  disc(g,x,y,r+fs*.26,null,'#e7fafc',1.6)
  if(labels)tag(s,'拖动对照镜',x,y+r*.79,ocean,fs*.87)
 }
 if(!labels||w<386||h<220)return
 const a=w*.1,b=a+Math.min(w*.227,255),y=h*.60
 const q=(state.focus-state.eye-1.087)/(state.retina-state.eye-1.087),z=a+(b-a)*bound(q)
 line(g,[[a,y],[b,y]],'#061833ad',5);line(g,[[a,y],[b,y]],ocean,2.2)
 line(g,[[b,y-fs*.9],[b,y+fs*.9]],'#fff',2.5)
 pin(g,z,y,fs*.406,sun)
 tag(s,'视网膜',b,y+fs*2)
 tag(s,'焦点',z,y-fs*2,sun)
}
export function human(s){if(s.id==='bio-0')tissue(s);else vision(s)}
