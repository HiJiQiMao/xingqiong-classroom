import {T,C,TAU,PI,sin,cos,abs,put,clamp,span,point,linePoints,collection} from './kit.js'
import {surface} from './landscape.js'
import {particles} from './instruments.js'

const cellWall=0x77e49b,tonoplast=0x51ccff,cytoplasm=0x31b898,chlorophyll=0x76cd48
const signedRoot=x=>Math.sign(x)*Math.abs(x)**.39
function ringAt(rx,rz,y,theta,warp=0){const factor=1+warp*(.62*sin(5*theta)+.38*cos(8*theta));return [rx*signedRoot(cos(theta))*factor,y,rz*signedRoot(sin(theta))*factor]}
function openWall(l,parent,rx,rz,lo,hi,color,alpha,thickness,distort=0){
 const mat=l.mat(color,.047,.33,{transparent:true,opacity:alpha,side:T.DoubleSide,depthWrite:false})
 const sides=surface(l,144,7,mat,parent);sides.set((u,v)=>ringAt(rx,rz,lo+(hi-lo)*v,TAU*u,distort))
 const edge=l.light(color,.9),rim=[]
 if(color===cellWall)for(const k of [1,3,5,7])l.cylinder(ringAt(rx,rz,lo,k*PI/4),ringAt(rx,rz,hi,k*PI/4),.024,l.light(cellWall,.5),parent)
 for(const y of [lo,hi])rim.push(l.tube(Array.from({length:169},(_,k)=>ringAt(rx,rz,y,k*TAU/168,distort)),thickness,edge,parent))
 const face=surface(l,144,4,l.light(color,.12),parent);face.set((u,v)=>ringAt(rx*v,rz*v,lo+.011,TAU*u,distort))
 l.shell(sides.mesh,.18);l.shell(face.mesh,.15)
 return {rim,body:sides.mesh}
}
export function osmosis(l){
 const {group,ball,callout,light,arrow,marker}=l,unit=group(),protoplast=group([0,0,0],unit),vacuole=group([0,0,0],protoplast)
 openWall(l,unit,3.21,1.983,-1.21,.655,cellWall,.24,.047)
 openWall(l,unit,3.316,2.08,-1.247,.698,0x348c69,.19,.031)
 const membrane=openWall(l,protoplast,3.065,1.86,-1.103,.603,C.yellow,.175,.029,.011)
 openWall(l,vacuole,2.254,1.409,-.99,.524,tonoplast,.36,.026,.031)
 const fluid=surface(l,132,8,l.mat(0x1d95cb,.04,.32,{transparent:true,opacity:.57,side:T.DoubleSide,depthWrite:false}),vacuole)
 l.shell(fluid.mesh,.2)
 fluid.set((u,v)=>ringAt(2.25*v,1.4*v,.488+.026*cos(4*PI*v)*sin(4*PI*u),TAU*u,.03))
 const cytosol=surface(l,125,5,l.light(cytoplasm,.204),protoplast);cytosol.set((u,v)=>ringAt(2.23+.82*v,1.399+.461*v,.561,u*TAU,.011))
 // Keep the chloroplasts attached to the contracting protoplast. Bake local
 // transforms once so every repeated component retains the same geometry.
 const leaves=collection(l,new T.SphereGeometry(1,20,13),l.mat(chlorophyll,.13,.26),19,protoplast)
 const bands=collection(l,new T.CylinderGeometry(.033,.033,.032,10),l.mat(0x35894b,.1,.4),57,protoplast)
 for(let j=0;j<19;j++){
  const angle=(j+.25)*TAU/19;if(abs(angle-PI)<.221)continue
  const pos=ringAt(2.73,1.621,.258+.18*sin(11*j),angle),next=ringAt(2.73,1.621,.2,angle+.005),rot=[.58*sin(j),Math.atan2(pos[2]-next[2],next[0]-pos[0]),sin(j*2.1)*.36]
  leaves.add(pos,[.227,.128,.119],null,rot)
  const orientation=new T.Euler(...rot)
  for(let k=-1;k<=1;k++)bands.add(point(k*.083,.105,0).applyEuler(orientation).add(point(...pos)).toArray(),[1,1,1],null,rot)
 }
 leaves.flush();bands.flush()
 const nucleus=group([-2.617,.188,0],protoplast);ball([0,0,0],[.334,.437,.421],l.mat(0xac88f2,.07,.27),nucleus);ball([.073,.301,.137],.146,l.mat(0x553ea6,.08,.29),nucleus)
 const water=collection(l,new T.SphereGeometry(1,12,12),light(C.sky,.36),30,vacuole)
 for(let j=0;j<30;j++){
  const r=.041+abs(cos(j))*.018
  water.add([1.91*sin(j*2.427),.39+.075*cos(j*.7),1.24*sin(j*.741)],[r,r,r])
 }
 water.flush()
 l.disk([0,-1.29,0],[4.46,2.87],.67)
 callout([-2.35,.66,-1.943],'细胞壁',C.mint,unit,[-.96,.56]);callout([1.67,.603,1.81],'细胞膜',C.yellow,protoplast,[1.07,-.57]);callout([.077,.494,-.36],'中央液泡',C.sky,vacuole,[.1,.99]);callout([-.11,.43,.15],'细胞核',0xd6bbff,nucleus,[-.81,-.72],'detail')
 const gap=callout([-2.692,.534,1.189],'外液进入间隙',C.pearl,unit,[-.75,-.44],'detail'),moves=[]
 for(const s of [-1,1])for(const z of [-.79,0,.79]){const v=arrow([0,0,0],[1,0,0],.027,light(C.sky)),drop=marker([0,0,0],.048,C.sky);moves.push({s,z,v,drop})}
 const label=callout([3.61,.63,-.89],'',C.sky,unit,[-.16,.81]);l.handle(membrane.body,(_,t)=>t>.5?.18:.94,'比较外液浓度')
 return {size:[9.89,6.03],pose:[.27,.61,1],center:[0,-.16,0],clock:true,update(t,p){const u=clamp((t-.5)*2),d=abs(t-.5)<=.02?0:t>.5?1:-1,f=1-.27*u
  protoplast.scale.set(f,1-.191*u,1-.316*u);vacuole.scale.set(1-.227*u,1-.125*u,1-.188*u);gap.visible=u>.43
  for(const [n,{s,z,v,drop}] of moves.entries()){const a=[2.71*f*s,.598,z],b=[4.018*s,.598,z];v.visible=!!d;if(d)v.between(...(d===1?[a,b]:[b,a]));drop.position.set(a[0]+(b[0]-a[0])*(((n*.392+8+p*(d||((n%2)*2-1))*.437)%1+1)%1),a[1],z)}
  label.text=d===0?'水双向交换':d===1?'水净流出':'水净流入';return !d?'水分进出接近平衡 · 仍有双向运动':d>0?`水净流出 · ${u>.35?'原生质层与细胞壁分离':'液泡开始缩小'}`:'水净流入 · 细胞壁限制过度膨胀'
 }}
}

export function membrane(l){
 const {callout,group,ball,arrow,light,brushed,cylinder}=l,center=1.636,left=-1.63,lipid=group(),channel=group([center,0,0]),flux=[]
 const tmp=new T.Object3D(),bodies=[],tails=[]
 for(const s of [-1,1])for(let j=-10;j<=10;j++)for(let k=-3;k<=3;k++){
  const x=j*.342,z=k*.342;if(Math.hypot(x-center,z)<.794)continue;const y=s*(.628+.018*sin(j*5+k))
  bodies.push([x,y,z]);for(let n of [-1,1]){const a=point(x+n*.054,y-s*.06,z),b=point(x+n*.075,s*.318,z+.022*cos(k*2)),c=point(x+n*.072+.033*sin(j*2),s*.058,z-.031);tails.push([a,b],[b,c])}
 }
 const heads=particles(l,bodies.length,.153,0x1f99b9,lipid);bodies.forEach((p,j)=>heads.move(j,...p));heads.done()
 const strands=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,7),l.mat(0xdfa75b,.08,.45),tails.length);lipid.add(strands);l.keep(strands)
 tails.forEach(([a,b],n)=>{span(tmp,a,b,.033);tmp.updateMatrix();strands.setMatrixAt(n,tmp.matrix)})
 for(let k=0;k<9;k++){const a=k*TAU/9
  const pts=Array.from({length:31},(_,n)=>{const u=n/30,r=.478+.169*cos(PI*u)**2;return [r*cos(a+.49*u),2.05*u-1.025,r*sin(a+.49*u)]})
  const col=k===1||k===2?l.glass(0xb688ff,.25):k%2?0x9066cf:0x7342bd;l.tube(pts,.172,l.mat(col,.09,.29),channel,true);for(const j of [0,30])ball(pts[j],.171,col,channel)
 }
 for(let side=0;side<2;side++){
  const x=side?center:left,color=side?C.yellow:C.mint,dots=collection(l,new T.SphereGeometry(side?.09:.076,16,12),l.enamel(color),48)
  callout([x,.98,0],side?'通道蛋白':'直接穿膜',side?0xd3adff:C.mint,undefined,[side?.77:-.84,.43])
  const path=arrow([x,1.1,0],[x,-1.1,0],.041,light(color)),spot=l.marker([x,0,0],.096,color),reverse=l.marker([x,0,0],.096,color)
  flux.push({x,dots,path,spot,reverse})
 }
 callout([-3.35,.622,1.03],'磷脂双层',C.sky,lipid,[-.15,-.97],'detail');callout([.12,2.06,0],'膜外',C.pearl,undefined,[0,.41]);callout([.12,-2.06,0],'膜内',C.chrome,undefined,[0,-.41])
 l.shell(lipid);l.shell(channel,.21)
 l.handle(channel,(_,t)=>t<.5?1:0,'改变膜外相对浓度')
 return {size:[9.49,6.29],pose:[.29,.236,1],clock:true,update(t,p){const d=abs(t-.5)<.024?0:t>.5?1:-1,out=Math.round(4+20*t)
  for(const [j,{x,dots,path,spot,reverse}]of flux.entries()){
   reverse.visible=!d
   if(!d)put(reverse,[x-.12,-1.45+2.9*((p*.48+j*.31)%1),j?.14:1.24])
   const z=j?.253:1.31;path.visible=!!d;if(d)path.between([x,1.48*d,z],[x,-1.48*d,z]);put(spot,[x+.054*sin(4*p),1.45-2.9*((p*.48+j*.31)%1),z]);spot.position.y*=d||1
   dots.clear()
   for(const side of [0,1])for(let k=0;k<(side?14:out);k++){
    const m=side?-1:1;dots.add([x+((k*7)%6-2.5)*.386+.089*sin(p*1.6+k),m*(1.24+Math.floor(k/6)*.244+.07*cos(k*4+p)),.779*sin(k*9.16+p*.686)],[1,1,1])
   }
   dots.flush()
  }
  return `每类示意粒子 · 膜外 ${out}，膜内 14 · ${d===0?'双向动态平衡':d>0?'净移向膜内':'净移向膜外'}`
 }}
}

export function divisionStage(t){return t<.25?0:t<.46?1:t<.84?2:3}
export function division(l){
 const {box,group,ball,marker,callout,light,line,glass,cylinder}=l,entire=group()
 box([0,0,0],[7.29,4.16,2.77],glass(0x55dcaa,.072),entire,.46)
 for(const z of [-1.19,1.19]){
  const pts=Array.from({length:145},(_,j)=>{const a=TAU*j/144,f=x=>Math.sign(x)*abs(x)**.264;return [3.54*f(cos(a)),2*f(sin(a)),z]})
  l.tube(pts,.032,light(0x75bb9d,.67),entire)
 }
 const nucleus=ball([0,0,0],[1.72,1.565,1.23],glass(0x8388dc,.18)),kids=[],threads=[],chromatids=[],interpolar=[]
 const plane=box([0,0,0],[.016,3.94,2.67],light(C.sky,.126)),partition=box([0,0,0],[.087,4.03,2.7],glass(C.mint,.56),undefined,.04)
 for(const z of [-1.31,1.31])line([[0,-.495,z/2.67],[0,.495,z/2.67]],C.sky,plane,true,.74)
 const chromColors=[0xf8a650,0xae77ff]
 for(const side of [-1,1]){
  kids.push(ball([1.95*side,0,0],[1.166,1.58,1.044],glass(0x7389ea,.184)))
  for(const index of [0,1]){
   const color=chromColors[index],unit=group(),armMat=l.mat(color,.134,.261),join=ball([0,0,0],.136,l.mat(0xffdf83,.26,.2),unit),arms=[]
   for(const sign of [-1,1]){
    const arm=group([0,0,0],unit),end=[.306*side,.507*sign,.108*side*sign]
    l.tube([[0,0,0],[.066*side,.18*sign,.077*side*sign],[.243*side,.41*sign,.07*side*sign],end],.101,armMat,arm,true);ball(end,.102,armMat,arm);arms.push({arm,sign})
   }
   chromatids.push({side,index,unit,arms,join})
   for(const q of [-1,0,1])threads.push({side,index,unit,filament:line(26,C.mint,undefined,false,.52),q})
  }
 }
 for(let j=0;j<11;j++){const a=TAU*j/11,thread=line(52,0x91c5ff,undefined,false,.24);linePoints(thread,v=>[6.19*(v-.5),1.61*sin(v*PI)*cos(a),1.137*sin(v*PI)*sin(a)]);interpolar.push(thread)}
 const name=callout([0,1.75,.27],'',C.pearl,undefined,[.29,.73]),cent=callout([0,0,0],'着丝粒',C.yellow,undefined,[1.26,.48]),fiber=callout([-2.19,.843,.195],'纺锤丝',C.mint,undefined,[-.74,.47],'detail'),tip=callout([1.85,0,0],'子细胞核',0xd7bdff,undefined,[1.05,.37])
 const spots=collection(l,new T.SphereGeometry(.039,10,12),light(C.mint,.89),40,partition)
 for(let j=0;j<40;j++){const a=(j+1)*2.39996;spots.add([0,1.94*sin(a),1.28*cos(a)],[1,1,1])}
 spots.flush()
 l.shell(entire);l.shell(nucleus);kids.forEach(k=>l.shell(k))
 l.disk([0,-2.127,0],[4.94,2.69]);l.handle(plane,.355,'观察中期');l.handle(partition,1,'观察末期')
 return {size:[8.92,6.12],pose:[.212,.165,1],update(t){const stage=divisionStage(t),toward=clamp(t/.25),separation=clamp((t-.46)/.38),late=clamp((t-.84)/.16),cyto=clamp((t-.81)/.19)
  nucleus.visible=t<.226;nucleus.material.opacity=.27*clamp(1-t/.226);kids.forEach(x=>{x.visible=t>=.82;x.material.opacity=.061+.141*late})
  partition.visible=cyto>0;partition.scale.y=partition.scale.z=Math.max(.001,cyto);plane.visible=t>=.18&&stage<3
  for(const {unit,index,side,arms} of chromatids){const inv=2*index-1,dx=inv*.916*(1-toward)+side*(.019+1.93*separation),dy=inv*.727+.12*(1-toward)*side
   put(unit,[dx,dy,.207*inv]);unit.rotation.z=inv*.42*(1-toward);unit.rotation.x=inv*(.21-.12*toward);unit.scale.setScalar(1-.23*late)
   for(const {arm,sign} of arms){arm.rotation.z=side*sign*1.104*clamp((t-.46)/.134);arm.rotation.y=side*sign*.37*separation}
  }
  for(const {side,index,unit,filament,q} of threads){filament.visible=t>.106&&t<.851;if(!filament.visible)continue;const v=unit.position;linePoints(filament,u=>[side*3.082*(1-u)+v.x*u,(1-u)*q*.211+v.y*u+sin(PI*u)*(.44*(2*index-1)+q*.17),q*.201*(1-u)+v.z*u])}
  for(const f of interpolar)f.visible=t>.123&&t<.834
  put(cent.anchor,chromatids[2].unit.position);cent.visible=stage<3;tip.visible=stage===3;fiber.visible=stage===1||stage===2
  name.text=['核膜逐渐解体','赤道板位置','姐妹染色单体分离','形成细胞板'][stage]
  if(stage===0)return '前期 · 2 条已复制的染色体逐渐凝缩'
  if(stage===1)return '中期 · 2 条染色体，4 条染色单体'
  if(stage===2)return '后期 · 细胞内共 4 条染色体，分向两极'
  return '末期 · 每个新细胞核含 2 条染色体'
 }}
}
