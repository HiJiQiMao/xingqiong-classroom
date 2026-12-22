import {T,PI,TAU,C,D,fmt,span,put,point,vec,sin,cos,sqrt,abs,max,min,clamp,collection,linePoints} from './kit.js'
function stand(l,x=-2.1,y=2.11,spanX=2.2,y0=-2.16){
 const {brushed,box,group,cylinder,enamel,disk}=l,root=group([x,0,-.5])
 box([0,y0,0],[1.23,.26,1.71],brushed(C.steel),root,.104);disk([0,y0-.15,0],[1.56,1.69],.93,root)
 cylinder([0,y0,0],[0,y+.22,0],.082,brushed(),root);cylinder([0,y0,0],[0,y0+.45,0],.186,brushed(0x344663),root)
 cylinder([-.25,y,0],[spanX+.32,y,0],.074,brushed(),root)
 for(const a of [0,spanX]){box([a,y,0],[.26,.29,.26],enamel(C.blue),root,.048);cylinder([a,y,.04],[a,y,a?.71:.28],.062,brushed(C.gold),root);cylinder([a,y,a?.64:.25],[a,y,a?.73:.34],.11,brushed(C.gold),root)}
 return root
}
function mass(l,parent,p,w,col=C.gold){const b=l.group(p,parent);l.cylinder([0,-w*.47,0],[0,w*.46,0],w*.52,l.brushed(col),b,48);for(const a of [-1,1])l.cylinder([0,w*.4*a,0],[0,w*.49*a,0],w*.55,l.brushed(col),b,48);l.cylinder([0,w*.44,0],[0,w*.64,0],w*.24,l.brushed(),b,24);return b}
export function spring(l,{index:i}){
 const {cylinder,brushed,box,callout,label,light,group,handle,mat}=l;stand(l,-2.64,2.13,1.84)
 const x=-.8,rest=.44,travel=1.68,top=1.95,hard=i===68,load=i===21,cap=hard?20:5
 const gold=brushed(C.gold),steel=brushed(),dark=brushed(0x375375)
 const pts=Array.from({length:331},(_,j)=>{const a=TAU*11*j/330;return [.24*cos(a),-(top-rest)*j/330,.24*sin(a)]})
 cylinder([x,2.12,0],[x,top,0],.04,steel);cylinder([x,top,0],[x+.24,top,0],.036,steel)
 const coil=l.tube(pts,hard?.046:.032,brushed(hard?0xc88856:0x98dfff));coil.position.set(x,top,0)
 const g=coil.geometry,a=g.attributes.position,coords=a.array.slice(),rings=g.parameters.tubularSegments,steps=g.parameters.radialSegments+1
 const weight=group([x,rest,0]);cylinder([.24,0,0],[0,0,0],.035,steel,weight);cylinder([0,0,0],[0,-.331,0],.034,steel,weight)
 const block=group([0,-.341,0],weight),spindle=cylinder([0,0,0],[0,-1,0],.056,steel,block)
 l.hoop([0,-.249,0],.114,.024,steel,weight)
 if(load){
  // At each 50 g step, one complete disk. A smaller top disk is the remainder.
  for(let j=0;j<10;j++){
   const layer=group([0,-.084*j,0],block)
   cylinder([0,-.078,0],[0,-.011,0],.385,gold,layer,52)
   cylinder([0,-.051,0],[0,-.025,0],.39,j%2?dark:steel,layer,52)
  }
 }else mass(l,block,[0,-.284,0],.59,hard?0x59708b:C.gold)
 const tip=l.arrow([.06,0,.091],[1.076,0,.091],.022,light(C.yellow),weight)
 const ruler=group([.777,rest,-.016]),plank=box([0,-travel/2,0],[.914,travel+.582,.11],mat(0x1d4062,.193,.429),ruler,.052)
 const ticks=collection(l,new T.BoxGeometry(),light(C.pearl),51,ruler)
 for(let j=0;j<=50;j++){
  const y=-travel*j/50,big=j%10===0,w=big?.262:j%5?.091:.168
  ticks.add([-.446+w/2,y,.068],[w,big?.014:.007,.009])
  if(big)label([.051,y,.075],String(j/10*(hard?2:1)),.339,.198,ruler)
 }
 ticks.flush();label([.031,.213,.079],hard?'cm':'N',.342,.204,ruler,'#a5dcff')
 if(!hard){
  const window=group([x,0,-.11]);box([0,.31,-.421],[.982,3.553,.137],l.enamel(load?0x0752a6:0x006481),window,.06)
  for(const sign of [-1,1])cylinder([.463*sign,-1.531,.107],[.463*sign,2.013,.107],.042,steel,window)
  cylinder([0,1.918,.11],[0,2.007,.11],.501,dark,window,64)
  l.hoop([0,-1.484,.11],.467,.041,dark,window,'y')
 }else{
  const support=group([x-.713,rest,0]);l.line([[0,0,0],[.6,0,0]],C.steel,support,true)
  l.line([[0,0,0],[0,top-rest,0]],C.steel,support);for(const y of [0,top-rest])box([0,y,0],[.132,.024,.022],steel,support)
  callout([0,(top-rest)*.53,0],'原长',C.pearl,support,[-.534,.057])
 }
 const tag=callout([0,-.48,0],'',C.yellow,weight,[-1.135,-.149]),extend=callout([1.393,0,.06],'',C.sky,weight,[.978,.096])
 callout([x+.241,1.273,0],load?'g = 10 N/kg':hard?'k = 200 N/m':'k = 50 N/m',C.mint,undefined,[1.518,.317])
 handle(weight,(_,t)=>t>.94?0:t+.1,load?'增加 50 g':'增加拉力')
 l.drag(weight,'上下拖动钩码',({y},t)=>t-y/travel);l.drag(coil,'拉伸弹簧',({y},t)=>t-y/travel)
 l.drag(plank,'沿标尺调节示数',(_,t,p)=>(rest-p.y)/travel)
 handle(plank,h=>clamp((rest-h.point.y)/travel),'点击刻度选示数')
 let last
 return {size:[7.23,5.88],pose:[.202,.086,1],update(t){
  const f=t*cap
  if(last!==t){
   last=t
   for(let j=0;j<a.count;j++)a.setY(j,coords[3*j+1]-travel*t*Math.floor(j/steps)/rings)
   a.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();weight.position.y=rest-travel*t
   tag.text=load?`质量 ${fmt(t*500)} g`:`拉力 ${fmt(f)} N`;extend.text=load?`重力 ${fmt(f)} N`:`伸长 ${fmt(t*10)} cm`
   block.visible=t>0;tip.visible=true
   if(load){
    for(let j=0;j<10;j++){
     const disk=block.children[j+1],portion=clamp(t*10-j)
     disk.visible=portion>1e-5;disk.scale.set(sqrt(portion),1,sqrt(portion))
    }
    span(spindle,[0,.052,0],[0,-.084*Math.ceil(t*10)-.02,0],.05)
   }else spindle.visible=false
  }
  return `${load?'质量 '+fmt(t*500)+' g  ·  ':''}拉力 ${fmt(f)} N  ·  伸长 ${fmt(t*10)} cm`
 }}
}
// Stopwatch hand and counter advance with the position of the bob. As in the
// diagram, T is the small-angle period, for a release from the right at 8°.
function stopwatch(l){
 const {group,cylinder,brushed,box,callout,label,light,hoop}=l,u=group([1.805,.147,.588]),steel=brushed(0x566f8b),silver=brushed(),gold=brushed(C.gold)
 cylinder([0,-2.35,-.1],[0,-.5,-.1],.068,silver,u)
 cylinder([0,-2.429,-.11],[0,-2.29,-.11],.489,steel,u,52);l.disk([0,-2.44,-.11],[.858,.667],.682,u)
 cylinder([0,0,-.239],[0,0,.172],.893,l.enamel(0x183758),u,96)
 cylinder([0,0,.137],[0,0,.226],.854,silver,u,96);hoop([0,0,.229],.791,.041,steel,u)
 cylinder([0,0,.212],[0,0,.237],.776,l.mat(0xf5fbff,.021,.42),u,96)
 cylinder([0,.868,0],[0,1.011,0],.07,gold,u);cylinder([0,.977,0],[0,1.121,0],.138,steel,u)
 for(let s of [-1,1])cylinder([s*.602,.601,0],[s*.724,.738,0],.108,l.enamel(s>0?C.coral:C.blue),u)
 const ticks=collection(l,new T.BoxGeometry(),l.mat(0xffffff,.31,.3),60,u)
 for(let j=0;j<60;j++){
  const a=j*TAU/60,big=j%5===0
  ticks.add([.691*sin(a),.691*cos(a),.25],[big?.023:.014,big?.111:.052,.012],j?C.deep:C.red,[0,0,-a])
  if(j%15===0)label([.513*sin(a),.513*cos(a),.251],j+'',.296,.219,u,'#163554')
 }
 ticks.flush()
 const hand=group([0,0,.275],u);box([0,.255,0],[.031,.827,.015],light(0xdc4512),hand)
 cylinder([0,0,.25],[0,0,.325],.062,gold,u)
 const tag=callout([0,.927,0],'',C.mint,u,[.21,.557]),run=callout([0,-.747,0],'',C.sky,u,[.415,-.34])
 return s=>{hand.rotation.z=-s.time*TAU/60;tag.text=`已完成 ${s.completed} 次`;run.text=fmt(s.time,3)+' s'}
}
export function pendulum(l,{index:i}){
 const timing=i===88,offset=timing?0:-.9,origin=[offset,1.95,0],{ball,light,cylinder,line,callout,brushed,marker,box,group,disk,label}=l
 const bar=group(origin),timer=timing?stopwatch(l):null
 for(const s of [-1,1]){
  const x=offset+s*2.68;box([x,-2.15,-.45],[.68,.23,1.69],brushed(C.steel),undefined,.086);disk([x,-2.29,-.45],[1.17,1.42]);cylinder([x,-2.1,-.54],[x,1.95,-.54],.082,brushed(),undefined,28);cylinder([x,1.8,-.54],[x,2.09,-.54],.132,brushed(C.gold))
 }
 cylinder([offset-2.86,1.95,-.54],[offset+2.86,1.95,-.54],.082,brushed());cylinder([0,0,-.61],[0,0,.22],.073,brushed(C.gold),bar);ball([0,0,.19],.13,brushed(),bar)
 const bob=ball([0,-3,0],.28,brushed(0xf7b347),bar,56),link=cylinder([0,0,0],[0,-3,0],.02,brushed(C.steel),bar),trace=line(90,C.sky,bar,true,.8),arc=line(48,C.yellow,bar),shadow=disk([offset,-2.25,0],[.6,.52],.65)
 const markerTag=callout([0,0,0],'',C.yellow,bar,[1.08,-.46]);line([[0,0,0],[0,-3.93,0]],C.sky,bar,true,.45)
 l.drag(bob,timing?'上下拖动摆球调整摆长':'沿轨迹拖动摆球',({x,y},t)=>timing?t-y/(2.95*cos(8*D)):(Math.asin(clamp(sin((-40+80*t)*D)+x/3.38,-1,1))/D+40)/80)
 const bars=[]
 const mount=group([0,0,0],bar)
 cylinder([0,.249,0],[0,.365,0],.088,brushed(C.chrome),mount);l.hoop([0,0,0],.28,.006,brushed(C.gold),mount,'y')
 for(const s of [-1,1]){
  box([offset+s*2.68,-1.813,-.54],[.248,.392,.271],l.enamel(C.deep),undefined,.044)
  for(let j=0;j<2;j++)cylinder([offset+s*2.68,1.91,-.54],[offset+s*2.68+j*.14*s,1.91,-.21],.051,brushed(),undefined,20)
 }
 if(!timing){
  box([3.061,-2.166,-.126],[2.023,.263,1.296],brushed(0x536d81),undefined,.108);disk([3.066,-2.308,-.126],[1.671,1.198],.826)
  for(const x of [2.65,3.48]){
   cylinder([x,-2.079,-.16],[x,-1.603,-.16],.25,brushed(C.steel))
   for(const y of [-1.617,1.085])box([x,y,-.16],[.617,.109,.492],brushed(),undefined,.042)
   for(let j=1;j<=9;j++)box([x-.201,-1.568+j*.26,.081],[j===5?.142:.085,.017,.033],brushed(C.steel))
  }
 }
 if(!timing)for(let j=0;j<2;j++){let x=2.65+j*.83;const color=j?C.sky:C.yellow
  box([x,-.28,-.16],[.53,2.69,.45],l.glass(C.chrome,.12),undefined,.076);const value=box([x,-.28,-.16],[.41,2.6,.32],l.enamel(color),undefined,.026);const tag=callout([x,1.12,-.16],j?'势能':'动能',color,undefined,[j?.32:-.32,.52]);bars.push({value,tag})}
 return {pose:[.19,.12,1],size:[9.33,5.6],clock:timing,update(t,p){const L=.25+t,period=TAU*sqrt(L/9.8),len=timing?L*2.95:3.38,amp=timing?8*D:40*D,a=timing?amp*cos(TAU*p/period):D*(-40+80*t),pos=alpha=>[len*sin(alpha),-len*cos(alpha),0],v=pos(a)
  put(bob,v);put(mount,v);mount.rotation.z=a;put(markerTag.anchor,v);span(link,[0,0,0],v,.016);linePoints(trace,u=>pos((2*u-1)*amp));linePoints(arc,u=>[.74*sin(a*u),-.74*cos(a*u),.03]);shadow.position.x=offset+v[0]
  if(timing){const state=l.art.trial(i,t).at(p);timer(state);markerTag.text=`摆长 ${fmt(L)} m`;return state.reading}
  const ratio=clamp((1-cos(a))/(1-cos(40*D)));bars.forEach(({value,tag},j)=>{const f=j?ratio:1-ratio;value.scale.y=max(.0001,f);value.position.y=-1.58+1.3*f;tag.text=(j?'势能 ':'动能 ')+fmt(f*100,0)+'%'})
  markerTag.text=`摆角 ${fmt(a/D,1)}°`;return `动能占 ${fmt((1-ratio)*100,1)}% · 势能占 ${fmt(ratio*100,1)}% · 机械能守恒`}}
}
function holder(l,x){
 const {box,cylinder,brushed}=l
 box([x,-1.73,0],[1.87,.23,.94],brushed(C.steel),undefined,.084)
 for(const s of [-1,1])for(const k of [-1,1])cylinder([x+s*.787,-1.71,.32*k],[x+s*.787,-1.57,.32*k],.061,brushed(),undefined,6)
 for(const z of [-.275,.275]){
  cylinder([x,.68,z-.054],[x,.68,z+.054],.264,brushed(0x2559a7),undefined,48)
  cylinder([x,-.97,z],[x,-.66,z],.05,brushed());box([x,-.81,z],[.91,.1,.09],brushed(),undefined,.03)
 }
}
export function lever(l,{index:i}){
 const balance=i===16,{brushed,box,group,cylinder,callout,light,line,marker,label,handle}=l
 l.platform(-1.86,8.4,2.2);const x=balance?0:-.86
 const pivot=[x,.68,0],beam=group(pivot),tick=balance?.42:.732
 for(const z of [-.24,.24]){for(const a of [-1,1])cylinder([x+.67*a,-1.83,z],[x,.68,z],.078,brushed())}
 cylinder([x,.68,-.47],[x,.68,.47],.164,brushed(C.gold));cylinder([x,.68,.49],[x,.68,.5],.096,light(C.yellow))
 holder(l,x)
 const L=balance?-3.2:-2.32,R=balance?3.2:3.98,armA=balance?-2.68:-2*tick
 box([(L+R)/2,0,0],[R-L,.24,.27],brushed(0x88abc4),beam,.053)
 for(let j=-7;j<=10;j++){let a=tick*.5*j;if(a<L||a>R||!j)continue;box([a,.05,.144],[.02,j%2?.083:.137,.01],light(C.deep),beam)}
 line([[L,0,-.23],[R,0,-.23]],C.pearl,beam,true,.69)
 const left=group([armA,0,0],beam),right=group([balance?-armA:2.4,0,0],beam),tags=[]
 for(const [index,body]of [left,right].entries()){
  cylinder([0,0,-.28],[0,0,.27],.077,brushed(C.gold),body)
  box([0,0,0],[.264,.32,.365],brushed(index?0xe49629:0x087bf0),body,.038)
  cylinder([0,0,.251],[0,0,.294],.049,brushed(),body,6)
  if(balance){for(const side of [0,1,2])cylinder([0,0,.24],[.61*cos(side*TAU/3),-1.58,.24+.61*sin(side*TAU/3)],.017,brushed(),body)
   cylinder([0,-1.71,.24],[0,-1.57,.24],.75,brushed(C.steel),body,56);l.hoop([0,-1.57,.24],.73,.033,brushed(),body,'y')
   if(!index)box([0,-1.267,.24],[.61,.61,.61],l.enamel(C.blue),body,.06)
  }else{cylinder([0,0,.22],[0,-.67,.22],.018,brushed(0x576776),body);mass(l,body,[0,-.93,.22],index?.53:.68,index?C.gold:0x73a2d4);l.arrow([0,-1.32,.22],[0,index?-1.73:-1.99,.22],.028,light(index?C.yellow:C.sky),body)}
  tags.push(callout([0,balance?-1.35:-.9,.23],'',index?C.yellow:C.sky,body,[index?.95:-.95,.42]))
 }
 l.drag(right,balance?'下拉右盘增加砝码':'左右拖动金色钩码',({x,y},t)=>balance?t-y/1.2:t+x/(4*tick))
 const load=balance?mass(l,right,[0,-1.3,.24],.62):null
 if(balance){const dial=group([0,.68,-.08]);l.hoop([0,0,0],1.13,.026,brushed(),dial,'z',PI*.32).rotation.z=.34*PI;for(let j=-5;j<=5;j++){const a=j*.095;cylinder([.98*sin(a),.98*cos(a),0],[1.15*sin(a),1.15*cos(a),0],.013,light(j?C.chrome:C.mint),dial)}l.arrow([0,0,.05],[0,1.13,.05],.027,light(C.yellow),beam)}
 else callout([0,0,0],'支点',C.pearl,beam,[-.2,.65]);handle(right,()=>.5,'平衡');handle(beam,()=>.5,'平衡')
 return {pose:[.16,.14,1],size:[9.64,5.91],update(t){const a=(.5-t)*(balance?.5:.29);beam.rotation.z=a;left.rotation.z=right.rotation.z=-a
  if(balance){const m=20+80*t,k=Math.cbrt(m/60);load.scale.setScalar(k);load.position.y=-1.57+.303*k;tags[0].text='60 g';tags[1].text=`${fmt(m,1)} g`;return `右盘 ${fmt(m,1)} g · ${t===.5?'天平平衡':t>.5?'右盘下沉':'左盘下沉'}`}
  const r=1+4*t;right.position.x=tick*r;tags[0].text='6 N × 2 m';tags[1].text=`4 N × ${fmt(r,2)} m`;return `水平初始力矩 · 左 12 N·m · 右 ${fmt(4*r)} N·m · ${t===.5?'平衡':t>.5?'右端下沉':'左端下沉'}`}}
}
export function pulleys(l){
 const {group,cylinder,light,brushed,callout,box,hoop,arrow}=l,R=.52,top=2.055
 box([0,top,0],[7.2,.24,.55],brushed(),undefined,.063)
 const wheels=[]
 for(const x of [-2,2]){
  const u=group([x,1.14,0]),rim=group([0,0,0],u)
  for(let j=0;j<6;j++)cylinder([0,0,0],[R*cos(j*PI/3),R*sin(j*PI/3),0],.044,brushed(),rim)
  for(const z of [-.106,.106])hoop([0,0,z],R,.067,brushed(C.gold),rim)
  cylinder([0,0,-.22],[0,0,.22],.14,brushed(),u);cylinder([0,0,.22],[0,0,.25],.072,light(C.yellow),u)
  wheels.push({u,rim})
 }
 const rope=light(C.yellow);cylinder([-2,top,0],[-2,1.14,0],.055,brushed());hoop([0,0,0],R,.03,rope,wheels[0].u,'z',PI);const half=hoop([0,0,0],R,.03,rope,wheels[1].u,'z',PI);half.rotation.z=PI
 const A=mass(l,l.root,[-2-R,-1.33,0],.69),B=mass(l,l.root,[2,-1.33,0],.69)
 for(const m of [A,B,wheels[1].u])l.drag(m,'向上拖动重物',({y},t)=>t+y/.94)
 const ropes=Array.from({length:5},()=>cylinder([0,0,0],[1,0,0],.028,rope))
 const pulls=[0,1].map(()=>arrow([0,0,0],[0,1,0],.04,light(C.mint)))
 pulls.forEach((item,j)=>l.drag(item,'拖动拉力箭头',({y},t)=>t+y/(j?1.88:-.94)))
 callout([0,0,0],'40 N',C.pearl,A,[-.76,-.28]);callout([0,0,0],'40 N',C.pearl,B,[-1,-.13]);const a=callout([0,0,0],'拉力 40 N',C.mint,undefined,[.91,-.16]),b=callout([0,0,0],'拉力 20 N',C.mint,undefined,[.92,.33])
 return {pose:[.23,.109,1],size:[9.7,5.65],update(t){const u=.94*t,h=-1.65+u,y=h+.96;A.position.y=B.position.y=h;wheels[1].u.position.y=y;wheels[0].rim.rotation.z=-u/R;wheels[1].rim.rotation.z=u/R;const q=[-2+R,.23-u,0],w=[2+R,-.29+2*u,0]
  span(ropes[0],[-2-R,h+.38,0],[-2-R,1.14,0],.03);span(ropes[1],[-2+R,1.14,0],q,.03);span(ropes[2],[2-R,top,0],[2-R,y,0],.03);span(ropes[3],[2+R,y,0],w,.03);span(ropes[4],[2,y,.19],[2,h+.4,.19],.031)
  pulls[0].between(q,[q[0],q[1]-.68,0]);pulls[1].between(w,[w[0],w[1]+.34,0]);put(a.anchor,q);put(b.anchor,w);return `重物上升 ${fmt(t)} m · 定滑轮拉绳 ${fmt(t)} m · 动滑轮拉绳 ${fmt(2*t)} m`}}
}
