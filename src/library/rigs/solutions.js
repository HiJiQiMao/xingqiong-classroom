import {T,C,TAU,clamp,fmt,cos,sin,sqrt,put} from './kit.js'
import {beaker,fill,rack,testTube,silverLayer,matt,ensemble,slide,vertical,seed,frac,color} from './labware.js'

// t is a normalized teaching control, never an experimental concentration or a recipe.
export const sampleChanges={
 9:['溶入的二氧化碳','紫色石蕊','溶液酸性增强','石蕊偏红'],
 14:['扩散时间','色素集中','色素扩散','接近均匀'],
 21:['置换进度','铜离子较多','铝片表面出现铜','蓝色变浅，铜析出'],
 31:['降温进度','饱和溶液','晶核长大','硝酸钾晶体'],
 35:['沉淀进度','铜盐溶液','形成蓝色絮状物','氢氧化铜沉淀'],
 36:['二氧化碳相对量','澄清石灰水','碳酸钙使水变浑浊','过量后逐渐澄清'],
 45:['沉淀进度','银离子与氯离子','氯化银逐渐形成','氯化银白色沉淀'],
 46:['氧化进度','浅色沉淀','沉淀颜色加深','红褐色氢氧化铁'],
 50:['变化进度','色素显色','颜色减弱','颜色逐渐恢复'],
 56:['除杂进度','含钙离子的盐水','碳酸钙析出','白色碳酸钙沉淀'],
 69:['转化进度','白色氯化银','黄色加深','黄色碘化银'],
 73:['还原进度','溶液中的一价银','银在内壁沉积','形成银镜'],
 99:['结晶进度','溶液中的盐','细晶生成','碳酸氢钠结晶']
}
export function reactionAt(i,t){
 const [axis,start,middle,end]=sampleChanges[i]
 const cyclic=i===36||i===50,transition=i===46||i===69
 const u=cyclic?(t>=1?0:sin(Math.PI*t)):t,extent=transition?1:u
 const caption=t<(cyclic?.125:.03)?start:t>(cyclic?.875:.97)?end:middle
 return {u,extent,caption,reading:`${caption} · ${axis} ${Math.round(t*100)}%`}
}

function glassScene(l,size=1.41){
 const r=size,h=3.48,at=[0,-1.76,0]
 matt(l,at,r+.31);const cup=beaker(l,at,r,h),solution=fill(l,cup,0x60c7f1,.32,.704)
 return {cup,solution}
}
function precipitation(l,cup,i){
 const milky=i===36,gelling=i===35||i===46,granular=i===69
 const total=milky?480:gelling?181:121
 const granules=ensemble(l,total,new T.IcosahedronGeometry(1,gelling?2:1),l.mat(0xffffff,.056,.52),cup.g)
 const seeds=Array.from({length:total},(_,j)=>{
  const angle=TAU*seed(j),R=(cup.r-.15)*sqrt(seed(j,22))
  return [R*cos(angle),R*sin(angle),seed(j,92),seed(j,18),seed(j,30)]
 })
 const mineral=i===35?0x0f7bd7:0xf9fcff,source=i===69?0xf1f0e5:0xe8f4ed,product=i===69?0xffc924:0x9b3515
 const tone=new T.Color(),temp=new T.Color(product)
 return (amount,t,p)=>{
  const visible=Math.round(total*clamp(amount))
  for(let j=0;j<visible;j++){
   const [x,z,a,b,d]=seeds[j],s=(milky?.022:gelling?.055:.046)+.069*d
   const fall=clamp((t-j/total)*3.4),suspended=milky||(!granular&&i!==46&&fall<.98)
   const y=suspended?cup.b+.14+(milky?1.91:1.73)*a*(milky?1:1-fall)+.028*sin(p*1.2+b*TAU):cup.b+.11+.46*b*b
   granules.place(j,x+.032*sin(p+4*b),y,z,s,gelling?s*.75:s*.95,s*1.17,a*TAU,b*TAU,3*d)
   if(i===69||i===46)tone.set(source).lerp(temp,clamp((i===46?1.08*t:1.23*t)-d*(i===46?.08:.23)))
   else tone.set(mineral)
   granules.set(j,tone.multiplyScalar(.61+.58*b))
  }
  granules.done(visible)
 }
}
function lattice(l,cup,i){
 const needle=i===31,n=needle?89:281
 const rock=new T.CylinderGeometry(needle?.65:.85,1,1,needle?6:4,1)
 // Small bevelled caps on columnar crystals give the deposited layer a changing silhouette.
 const vein=ensemble(l,n,rock,l.mat(0xf6fbff,.2,.19),cup.g)
 const entries=Array.from({length:n},(_,j)=>{
  const a=TAU*seed(j,73),R=(cup.r-.38)*sqrt(seed(j,22)),scale=seed(j,27)
  vein.set(j,color(needle?0x8cb5d9:0xc0cfdd,0xffffff,seed(j,31)))
  return [R*cos(a),R*sin(a),.072+(needle?.096:.039)*scale,(needle?.33:.13)+seed(j,19)*(needle?.96:.21),.74*(seed(j,8)-.5),a,.58*(seed(j,28)-.5)]
 })
 return t=>{
  let count=0
  for(const [x,z,r,h,rx,ry,rz] of entries){
   const growth=clamp((t-.55*count/n)*2.16);if(!growth)break
   const radius=r*sqrt(growth),height=h*growth
   vein.place(count,x,cup.b+.022+height*.46,z,radius,height,radius,rx,ry,rz);count++
  }
  vein.done(count)
 }
}
function copper(l,cup){
 const plate=l.box([0,2.02,0],[1.16,3.22,.113],l.brushed(0xc2ced6),cup.g,.027);plate.rotation.z=-.114
 const deposited=ensemble(l,483,new T.DodecahedronGeometry(1,0),l.mat(0xffffff,.48,.43),cup.g)
 const edge=new T.Color(0x7a1d02)
 for(let j=0;j<483;j++){
  const y=.54+1.83*seed(j,4),x=(y-2.02)*.114+1.1*(seed(j,5)-.5),z=j%3?.069:-.069,s=.038+.071*seed(j,6)
  deposited.place(j,x,y,z,s,1.36*s,.67*s,7*seed(j,8),seed(j,12),seed(j,82));deposited.set(j,edge.clone().lerp(new T.Color(0xe25017),seed(j,61)))
 }
 return t=>deposited.done(483*t)
}
function dye(l,cup){
 const n=368,ink=ensemble(l,n,new T.SphereGeometry(1,12,8),l.mat(0xc11660,.063,.28),cup.g)
 const pool=Array.from({length:n},(_,j)=>{const a=TAU*seed(j,4),r=(cup.r-.15)*sqrt(seed(j,5));return [r*cos(a),2.18*seed(j,8)+.15,r*sin(a),seed(j,13),seed(j,16)]})
 return (t,p)=>{
  const k=1-(1-t)**1.55
  pool.forEach(([x,y,z,u,v],j)=>{
   const size=.016+.028*v
   ink.place(j,x*(.18+.82*k)+.064*sin(.79*p+j*5.2),(.15*y+1.93)*(1-k)+y*k+.038*cos(.95*p+j*34),z*(.18+.82*k)+.055*cos(.74*p+u*9),size)
  });ink.done()
 }
}
const assays=new Set([9,35,46,50,69,73])
function comparisonRack(l,i){
 const triplet=i===50,positions=triplet?[-1.78,0,1.78]:[-1.16,1.16],r=triplet?.574:.657
 rack(l,positions,-1.87,r)
 const precipitate=[35,46,69].includes(i)
 const tubes=positions.map((x,j)=>{
  const cup=testTube(l,[x,-1.797,0],r,3.97),water=fill(l,cup,0x94d7f4,.25,.62)
  const floc=precipitate?precipitation(l,cup,i):null,film=i===73?silverLayer(l,cup):null
  const left=j===0,live=j===positions.length-1
  l.callout([0,3.58,0],left?'起始样品':live?'观察样品':'褪色时',left?C.steel:C.blue,cup.g,[left?-.78:live?.71:0,.68])
  if(live){
   slide(l,cup.skin,'左右拖动右边试管',2.07)
   l.handle(cup.skin,(_hit,t)=>t<.28?.5:t<.77?1:0,'点按切换阶段')
  }else l.handle(cup.skin,left?0:.5,'点按复现这一状态')
  return {cup,water,floc,film,left,live}
 })
 const status=l.callout([r*.49,.93,r*.51],'',C.blue,tubes.at(-1).cup.g,[1.13,-.68])
 l.callout([-r*.44,.93,r*.43],sampleChanges[i][1],C.steel,tubes[0].cup.g,[-1.12,-.68],'detail')
 const hue={9:[0x5c22c6,0xdb103a],35:[0x0061df,0x81cfeb],50:[0xd50257,0xc1e2ea]}[i]
 return {pose:[-.17,.236,1],center:[0,.06,0],size:[triplet?7.6:6.9,5.81],update(t,p){
  for(const tube of tubes){
   const {left,live,floc,film,water}=tube,at=live?t:left?0:.5,{u,extent}=reactionAt(i,at)
   if(floc)floc(extent,at,live?p:0)
   if(film)film(at)
   const opacity=i===9?.77:i===50?.87-.69*u:i===35?.64-.47*at:i===73?.089:.21
   water.tint(hue?color(...hue,u):0x8ad0ef,opacity)
  }
  const now=reactionAt(i,t);status.text=now.caption;return now.reading
 }}
}

function temperature(l,cup){
 const thermometer=l.group([-.87,0,-.4],cup.g)
 const glass=l.cylinder([0,.45,0],[0,4.66,0],.089,l.glass(0xb0e3ff,.32),thermometer,32)
 l.box([0,2.55,-.067],[.104,4.02,.017],l.mat(0xfff7e2,.04,.48),thermometer,.007)
 const liquid=l.cylinder([0,.49,0],[0,3.9,0],.039,l.enamel(0xc51e39),thermometer,20)
 l.ball([0,.51,0],.103,l.enamel(0xbb1a38),thermometer,28)
 for(let k=0;k<24;k++)l.box([-.046,2.35+k*.089,.086],[k%5===0?.077:.038,.013,.015],l.light(0x2d506c),thermometer)
 l.hoop([0,4.45,0],.092,.016,l.brushed(),thermometer,'y')
 vertical(l,glass,-2.19,'向下拖动温度计降温')
 const tag=l.callout([0,3.7,.14],'温度下降',C.blue,thermometer,[-1.13,.58])
 return t=>{liquid.scale.y=3.81-2.19*t;liquid.position.y=.51+liquid.scale.y/2;tag.anchor.position.y=.51+liquid.scale.y;tag.text=t<.06?'较高温度':t>.94?'较低温度':'温度下降'}
}

export function solutionLab(l,{index:i}){
 if(assays.has(i))return comparisonRack(l,i)
 if(i===45||i===56)return ionPairs(l,i)
 const {cup,solution}=glassScene(l),{g}=cup
 const floc=i===36?precipitation(l,cup,i):null
 const grow=i===31||i===99?lattice(l,cup,i):null
 const powder=i===21?copper(l,cup):null
 const diffuse=i===14?dye(l,cup):null
 const cool=i===31?temperature(l,cup):null
 const caption=l.callout([-.98,1.87,.56],sampleChanges[i][1],C.blue,g,[-1.64,.88])
 const evidence=l.callout([.62,.43,.77],'',C.yellow,g,[1.7,-.49])
 const note={14:'水中微粒',21:'铜附着在铝表面',31:'硝酸钾晶体',36:'白色悬浊物',99:'NaHCO₃ 晶体'}[i]
 const hue={14:[0x87c8f4,0xde2061],21:[0x006ad3,0x99d4ed],36:[0x76c9ec,0xf4f6f4]}[i]
 slide(l,cup.skin,'左右拖动杯身观察变化',2.54)
 l.handle(solution.meniscus,(_hit,t)=>t<.33?.5:t<.75?1:0,'点液面切换阶段')
 return {pose:[-.34,.29,1],size:[5.88,i===31?5.97:5.31],center:[0,i===31?.36:-.05,0],update(t,p){
  const {extent,u,caption:title,reading}=reactionAt(i,t)
  const opacity=i===36?.19+.62*u:i===21?.6-.39*t:i===14?.26+.18*t:.22
  solution.tint(hue?color(...hue,u):0x76bfe2,opacity)
  if(floc)floc(extent,t,p)
  if(grow)grow(t)
  if(diffuse)diffuse(t,p)
  if(powder)powder(t)
  if(cool)cool(t)
  caption.text=title
  evidence.visible=extent>.09&&note!==title
  evidence.text=note
  if(i===14)put(evidence.anchor,[.31,2.18-1.62*t,.31])
  if(i===21)put(evidence.anchor,[.2,.87,.11])
  return reading
 }}
}

export function dilution(l){
 const {cup,solution}=glassScene(l),{g,r,h,b}=cup
 const green=0x0fa587,blue=0x0773d4
 const ions=ensemble(l,60,new T.SphereGeometry(1,18,12),l.mat(0xffffff,.13,.3),g)
 const points=Array.from({length:60},(_,j)=>{
  const a=TAU*seed(j,78),d=(r-.1)*sqrt(seed(j,34));ions.set(j,j%2?green:blue)
  return [d*cos(a),.07+.85*seed(j,3),d*sin(a)]
 })
 const level=l.callout([-.8,0,.65],'',C.sky,g,[-1.83,.52])
 l.callout([.7,.36,.91],'食盐 10 g',green,g,[1.7,-.41])
 vertical(l,cup.skin,(h-b)*.6,'上下拖动杯身改变水量')
 return {pose:[-.24,.29,1],size:[6.38,5.26],update(t,p){
  const water=40+Math.round(100*t),v=10/(water+10),Y=solution.level((water+10)*.006)
  solution.tint(color(0x397fb9,0x96d5ed,t),.34-.12*t)
  for(const [j,[x,q,z]] of points.entries())ions.place(j,x+.029*sin(3*j+p),b+q*(Y-b)+.01*cos(1.4*p+j),z+.024*cos(p+2*j),j%2?.051:.067)
  ions.done();level.text=`水 ${water} g`;level.anchor.position.y=Y
  return `总质量 ${water+10} g · 盐占 ${fmt(100*v)}%`
 }}
}

export function indicator(l){
 const {cup,solution}=glassScene(l,1.15),deck=l.group([0,-1.69,2.02])
 const recipes=[0xd92240,0x8036bc,0x175edf]
 l.box([0,0,0],[6.14,.113,.7],l.mat(0xd4dde4,.35,.35),deck,.047)
 const notes=[]
 for(let j=0;j<15;j++){
  const x=(j-7)*.386,m=l.mat(recipes[j<5?0:j<9?1:2],.08,.31),piece=l.box([x,.077,0],[.346,.086,.518],m,deck,.028)
  if(j%2===0||j===7)l.label([x,-.008,.356],String(j),.253,.156,deck,'#1c3b5b')
  l.handle(piece,j/14,'按颜色选择 pH');notes.push(piece)
 }
 const pointer=l.group([0,0,0],deck)
 l.cone([0,.61,0],[0,.31,0],.102,l.enamel(C.deep),pointer)
 const tag=l.callout([-.71,2.45,.38],'',C.violet,cup.g,[-1.8,.4]);l.callout([.63,1.42,.84],'石蕊',C.sky,cup.g,[1.37,.35]);l.drag(deck,'沿着比色尺拖动选取 pH',(_d,_t,point)=>point.x/(14*.386)+.5,'screen')
 return {pose:[.06,.39,1],center:[0,-.12,.42],size:[7.34,5.57],update(t){
  const ph=Math.round(14*t),k=ph<5?0:ph<9?1:2
  pointer.position.x=(ph-7)*.386;tag.text=`pH ${ph} · ${['红色','紫色','蓝色'][k]}`;solution.tint(recipes[k],.63)
  notes.forEach((obj,j)=>{obj.position.y=ph===j?.182:.077})
  return `pH ${ph} · ${ph===7?'中性':ph<7?'酸性':'碱性'}（25 ℃）`
 }}
}

// Keep a fixed inventory of ions. Each dissolved pair is removed at the same
// instant that a deposit appears. Spectators stay in the liquid throughout.
export function ionBalance(t){
 const bound=Math.round(12*clamp(t))
 return {free:12-bound,bound}
}
function ionPairs(l,i){
 const silver=i===45
 const ions=silver?['Ag⁺','Cl⁻','Na⁺','NO₃⁻']:['Ca²⁺','CO₃²⁻','Na⁺','Cl⁻']
 const product=silver?'AgCl':'CaCO₃',side=silver?1:2
 const {cup,solution}=glassScene(l,1.61),{g,r,b}=cup
 solution.tint(0x6db8d8,.16)
 const count=24+24*side,free=ensemble(l,count,new T.SphereGeometry(1,20,13),l.mat(0xffffff,.15,.24),g)
 const solid=ensemble(l,12*8,new T.DodecahedronGeometry(1,0),l.mat(0xf9fbfe,.17,.37),g)
 const hues=silver?[0x6c54bd,0x139351,0x0675cd,0xeda437]:[0x963cbe,0x009c8b,0x0675cd,0x6a9e44]
 const sites=Array.from({length:count},(_,j)=>{
  const type=j<24?j%2:(j%2)+2,angle=TAU*seed(j,29),d=(r-.218)*sqrt(seed(j,18))
  return [type,d*cos(angle),.74+1.48*seed(j,46),d*sin(angle),TAU*seed(j,73)]
 })
 for(let j=0;j<12;j++){
  const a=j*2.4,rad=.25+Math.sqrt(j/11)*.74
  for(let k=0;k<8;k++){
   const s=.091+.056*seed(j,k+4),v=k*TAU/7
   solid.place(j*8+k,rad*cos(a)+.202*cos(v),b+.103+seed(j,12+k)*.18,rad*sin(a)+.204*sin(v),s,s*.89,s*1.16,2*v,v,a)
  }
 }
 const fraction=l.callout([-.83,.28,1.14],'',C.steel,g,[-1.3,-.69])
 const roles=ions.map((label,k)=>{
  const s=k%2?1:-1,y=k<2?2.652:1.376
  return l.callout([s*1.326,y,.36],label,hues[k],g,[s*1.46,k<2?.548:-.2])
 })
 slide(l,cup.skin,'左右拖动杯身，观察哪些离子进入固相',2.86)
 l.handle(solution.meniscus,(_h,t)=>t<.25?.5:t<.75?1:0,'切换初始、部分沉淀和终点')
 return {pose:[-.127,.343,1],size:[8.47,5.62],update(t,p){
  const {bound,free:remaining}=ionBalance(t)
  let n=0
  for(let j=2*bound;j<sites.length;j++){
   const [type,x,y,z,a]=sites[j],s=type<2?.108:.077
   free.place(n,x+.047*cos(a+p),y+.059*sin(a+p),z+.038*sin(a+.68*p),s)
   free.set(n++,hues[type])
  }
  free.done(n);solid.done(8*bound)
  roles.forEach((role,k)=>role.text=ions[k]+' × '+(k<2?remaining:side*12))
  fraction.text=bound?`${product} · ${bound} 份`:'尚无沉淀'
  return silver?`生成 AgCl ${bound} 份 · Na⁺ 与 NO₃⁻ 数量不变`:`溶液中剩余 Ca²⁺ ${remaining} 份 · CaCO₃ 沉淀 ${bound} 份`
 }}
}
