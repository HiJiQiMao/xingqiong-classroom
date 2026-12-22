import {T,PI,TAU,C,D,fmt,span,put,point,vec,sin,cos,sqrt,abs,max,min,clamp,linePoints} from './kit.js'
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
 const {cylinder,brushed,box,callout,label,marker,light,group,handle,mat}=l;stand(l,-2.64,2.13,1.84)
 const x=-.8,rest=.44,travel=1.68,top=1.95
 const pts=Array.from({length:331},(_,j)=>{const a=TAU*11*j/330;return [.24*cos(a),-j/330,.24*sin(a)]})
 cylinder([x,2.12,0],[x,top,0],.04,brushed());cylinder([x,top,0],[x+.24,top,0],.036,brushed())
 const coil=l.tube(pts,.031,brushed(0x98dfff));coil.position.set(x,top,0)
 const weight=group([x,rest,0]);cylinder([.24,0,0],[0,0,0],.035,brushed(),weight);cylinder([0,0,0],[0,-.36,0],.034,brushed(),weight)
 const block=mass(l,weight,[0,-.62,0],.62),pointer=l.arrow([.06,0,.09],[1.01,0,.09],.028,light(C.yellow),weight)
 const loop=l.hoop([0,-.29,0],.12,.024,brushed(),weight)
 const ruler=group([.61,rest,-.09]);box([0,-travel/2,0],[.66,travel+.36,.083],mat(0x30506b,.1,.56),ruler,.034)
 for(let j=0;j<=20;j++){const y=-travel*j/20;box([j%2?-.234:-.18,y,.046],[j%2?.14:.26,.009,.009],light(C.pearl),ruler);if(j%4===0)label([.121,y,.055],String(j/2),.32,.2,ruler)}
 label([0,.36,.05],'cm',.55,.27,ruler);const tag=callout([0,-.6,0],'拉力',C.yellow,weight,[-1.31,-.24]),extend=callout([1.14,0,.06],'伸长',C.sky,weight,[1.63,.08]);callout([x-.24,1.31,0],i===68?'k = 200 N/m':'k = 50 N/m',C.mint,undefined,[2.19,.15]);handle(block,(_,t)=>t<.85?t+.1:0,'增加拉力')
 l.drag(weight,'上下拖动钩码',({y},t)=>t-y/travel)
 return {size:[7.23,5.88],pose:[.21,.12,1],update(t){const f=t*(i===68?20:5);coil.scale.y=top-rest+travel*t;weight.position.y=rest-travel*t;tag.text=`${fmt(f)} N`;extend.text=`伸长 ${fmt(t*10)} cm`;block.visible=t>.0001;loop.visible=true;return `${i===21?'质量 '+fmt(t*500)+' g  ·  ':''}拉力 ${fmt(f)} N  ·  伸长 ${fmt(t*10)} cm`}}
}
export function pendulum(l,{index:i}){
 const timing=i===88,offset=timing?0:-.9,origin=[offset,1.95,0],{ball,light,cylinder,line,callout,brushed,marker,box,group,disk,label}=l
 const bar=group(origin)
 for(const s of [-1,1]){
  const x=offset+s*2.68;box([x,-2.15,-.45],[.68,.23,1.69],brushed(C.steel),undefined,.086);disk([x,-2.29,-.45],[1.17,1.42]);cylinder([x,-2.1,-.54],[x,1.95,-.54],.082,brushed(),undefined,28);cylinder([x,1.8,-.54],[x,2.09,-.54],.132,brushed(C.gold))
 }
 cylinder([offset-2.86,1.95,-.54],[offset+2.86,1.95,-.54],.082,brushed());cylinder([0,0,-.61],[0,0,.22],.073,brushed(C.gold),bar);ball([0,0,.19],.13,brushed(),bar)
 const bob=ball([0,-3,0],.28,brushed(0xf7b347),bar,56),link=cylinder([0,0,0],[0,-3,0],.02,light(C.pearl),bar),trace=line(90,C.sky,bar,true,.8),arc=line(48,C.yellow,bar),shadow=disk([offset,-2.25,0],[.6,.52],.65)
 const markerTag=callout([0,0,0],'',C.yellow,bar,[1.08,-.46]);line([[0,0,0],[0,-3.93,0]],C.sky,bar,true,.45)
 l.drag(bob,timing?'上下拖动摆球调整摆长':'沿轨迹拖动摆球',({x,y},t)=>timing?t-y/(2.95*cos(8*D)):(Math.asin(clamp(sin((-40+80*t)*D)+x/3.38,-1,1))/D+40)/80)
 const bars=[]
 if(!timing)for(let j=0;j<2;j++){let x=2.65+j*.83;const color=j?C.sky:C.yellow
  box([x,-.28,-.16],[.53,2.69,.45],l.glass(C.chrome,.12),undefined,.076);const value=box([x,-.28,-.16],[.41,2.6,.32],l.enamel(color),undefined,.026);const tag=callout([x,1.12,-.16],j?'势能':'动能',color,undefined,[j?.32:-.32,.52]);bars.push({value,tag})}
 return {pose:[.19,.12,1],size:[9.33,5.6],clock:timing,update(t,p){const L=.25+t,period=TAU*sqrt(L/9.8),len=timing?L*2.95:3.38,amp=timing?8*D:40*D,a=timing?amp*cos(TAU*p/period):D*(-40+80*t),pos=alpha=>[len*sin(alpha),-len*cos(alpha),0],v=pos(a)
  put(bob,v);put(markerTag.anchor,v);span(link,[0,0,0],v,.016);linePoints(trace,u=>pos((2*u-1)*amp));linePoints(arc,u=>[.74*sin(a*u),-.74*cos(a*u),.03]);shadow.position.x=offset+v[0]
  if(timing){markerTag.text=`摆长 ${fmt(L)} m`;return `周期 ${fmt(period,3)} s · 20 次全振动用时 ${fmt(20*period)} s`}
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
 const left=group([armA,0,0],beam),right=group([2.4,0,0],beam),tags=[]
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
