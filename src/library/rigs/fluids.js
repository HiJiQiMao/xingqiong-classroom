import {T,PI,TAU,C,D,fmt,span,put,point,vec,sin,cos,sqrt,abs,max,min,clamp,linePoints} from './kit.js'
function tank(l,y=.38){
 const {box,line,light,cylinder,brushed,glass,group,callout}=l
 l.platform(-2.05,7.09,3.24)
 box([0,(y-1.95)/2,0],[6.19,y+1.95,2.43],glass(0x217ddd,.24))
 for(const z of [-1.23,1.23])for(const x of [-3.11,3.11])cylinder([x,-1.98,z],[x,1.57,z],.028,brushed(0xbbdefb))
 for(const side of [-1,1]){box([side*3.11,-.2,0],[.018,3.53,2.46],glass(C.sky,.095));box([0,-.2,side*1.23],[6.2,3.53,.018],glass(C.sky,.061))}
 const outline=(h,col)=>line([[-3.11,h,1.23],[3.11,h,1.23],[3.11,h,-1.23],[-3.11,h,-1.23],[-3.11,h,1.23]],col)
 outline(1.57,C.chrome);outline(-1.95,C.chrome);outline(y,C.sky);box([0,y,0],[6.16,.012,2.44],light(C.sky,.09))
 for(let j=0;j<9;j++)line([[-2.85+j*.68,y+.011,-1.18],[-2.85+j*.68,y+.011,1.18]],C.sky,undefined,false,.13)
 for(let j=0;j<10;j++)box([-2.78,y-j*.217,1.256],[j%2===0?.26:.14,.022,.008],light(C.pearl,.85))
 return y
}
export function pressureDepth(l){
 const {group,cylinder,brushed,light,arrow,ball,marker,box,label,callout,line,handle}=l,y=tank(l,.52),x=-.77
 const probe=group([x,y,0]);cylinder([0,0,-.23],[0,0,.12],.284,brushed(),probe,52);cylinder([0,0,.12],[0,0,.15],.236,l.enamel(C.blue),probe);l.hoop([0,0,.16],.215,.012,light(C.mint),probe);marker([0,0,.18],.064,C.mint,probe)
 const hose=line(60,C.pearl),gauge=group([1.51,1.23,0]);cylinder([0,0,-.21],[0,0,.05],.867,brushed(),gauge,80);cylinder([0,0,.05],[0,0,.109],.768,l.mat(0x142a49,.23,.49),gauge,80)
 const start=.8*PI,range=1.6*PI
 for(let j=0;j<=40;j++){let a=start-range*j/40,r=j%4===0?.54:.64;cylinder([cos(a)*r,sin(a)*r,.122],[cos(a)*.72,sin(a)*.72,.122],.011,light(j<30?C.pearl:C.yellow),gauge,8)}
 label([0,-.304,.123],'kPa',.58,.282,gauge);const needle=arrow([0,0,.17],[0,.61,.17],.028,light(C.coral),gauge);ball([0,0,.17],.069,brushed(C.gold),gauge)
 const tag=callout([0,0,.15],'深度',C.mint,probe,[-1.01,-.24]),meter=callout([.72,.24,0],'',C.yellow,gauge,[.68,.38]),h=line(2,C.yellow,undefined,true)
 callout([-2.6,y,-.5],'自由液面',C.sky,undefined,[.04,.87]);l.drag(probe,'上下拖动测压探头',({y},t)=>t-y/2.1);handle(probe,(_,t)=>t>.5?.1:.9,'升降探头')
 return {size:[8.71,5.85],pose:[.21,.19,1],update(t){let z=y-2.1*t;probe.position.y=z;linePoints(h,u=>[x-.32,y-2.1*t*u,0]);const a=start-range*t;needle.between([0,0,.17],[.61*cos(a),.61*sin(a),.17]);tag.text=`深度 ${fmt(t)} m`;meter.text=`${fmt(10*t)} kPa`;linePoints(hose,u=>[x+(1.51-x)*u,z+(1.18-z)*u+1.24*sin(PI*u),-.17]);return `水深 ${fmt(t)} m · 水产生的压强 ${fmt(10*t)} kPa`}}
}
export function buoyancy(l,{index:i}){
 const {box,group,arrow,callout,brushed,light,marker,line,handle}=l,compare=i===30,y=tank(l,.24),x=compare?-1.28:0,root=group([x,0,0]);const width=1.26
 if(!compare)l.drag(root,'拖动金属块浸入水中',({y},t)=>t-y/width)
 const fixed=box([0,0,0],[width,width,width],l.mat(0xc98e36,.52,.24),root,.045)
 for(let j=1;j<=9;j++)box([0,width*(j/10-.5),width/2+.008],[width*.84,.013,.007],light(C.deep),root)
 const tag=callout([-.49,0,.62],'',C.yellow,root,[-1.16,.31]);const force=arrow([0,0,0],[0,1,0],.049,light(C.mint),root),label=callout([0,0,0],'',C.mint,root,[.77,.32]);let twin,weight,gravity
 if(compare){twin=group([1.48,.09,0]);box([0,0,0],[width,width,width],l.glass(C.blue,.47),twin,.052);for(const j of [-1,1]){line([[-width/2,.63*j,.63],[width/2,.63*j,.63],[width/2,.63*j,-.63],[-width/2,.63*j,-.63],[-width/2,.63*j,.63]],C.sky,twin)}weight=arrow([0,0,0],[0,-1,0],.049,light(C.yellow),twin);gravity=callout([0,0,0],'重力',C.yellow,twin,[.92,-.12]);callout([0,.63,0],'等体积液体',C.sky,twin,[.31,.69])}
 else {const line1=l.cylinder([0,.63,0],[0,2.04,0],.017,brushed(),root);handle(fixed,(_,t)=>t>.5?0:1,'改变浸入比例')}
 return {size:[8.51,5.94],pose:[.35,.25,1],update(t){const rho=800+400*t,F=compare?rho/100:10*t,scale=F*.115;root.position.y=compare?-.55:y+width*(.5-t);const start=compare?0:-width*.5+width*t/2
  force.between([0,start,.72],[0,start+scale,.72]);put(label.anchor,[0,start+scale,.72]);label.text=`浮力 ${fmt(F)} N`;tag.text=compare?'排液 1 L':`浸入 ${fmt(t*100,1)}%`
  if(compare){weight.between([0,0,.72],[0,-scale,.72]);put(gravity.anchor,[0,-scale,.72]);gravity.text=`重力 ${fmt(F)} N`}
  return compare?`密度 ${fmt(rho,0)} kg/m³ · 浮力和排液重力均为 ${fmt(F)} N`:`排开 ${fmt(t)} L 水 · 浮力 ${fmt(F)} N`}}
}
export function submarine(l){
 const y=tank(l,.75),{group,cylinder,ball,brushed,box,callout,arrow,handle,light}=l
 const boat=group([0,-.61,0]);ball([0,0,0],[1.86,.55,.55],brushed(0x527696),boat,64);box([-.1,.47,0],[.72,.55,.41],l.enamel(0x56789a),boat,.09)
 cylinder([.09,.65,0],[.09,1.01,0],.062,brushed(),boat);cylinder([.09,1.01,0],[.32,1.01,0],.061,brushed(),boat);box([-1.68,0,0],[.32,1.01,.086],brushed(),boat,.041);box([-1.49,0,0],[.57,.08,1.38],brushed(C.chrome),boat,.036)
 for(let j=0;j<6;j++){const x=-1.04+.44*j,z=.54*sqrt(1-(x/1.86)**2);ball([x,.08,z],[.086,.086,.025],light(C.sky),boat);l.hoop([x,.08,z],.09,.017,brushed(C.gold),boat)}
 const vessel=box([0,-.22,.58],[1.83,.24,.08],l.mat(C.deep,.05,.45),boat,.035),ballast=box([0,-.22,.628],[1,.147,.032],light(C.sky),boat)
 const force=arrow([2.23,.18,0],[2.23,1.3,0],.056,light(C.mint)),sign=callout([2.22,.18,0],'',C.mint,undefined,[.76,.24]);callout([-.9,-.8,.63],'压载水量',C.sky,undefined,[-1.04,-.48]);callout([0,.4,0],'排水质量 100 t',C.pearl,undefined,[-.7,1.02]);handle(vessel,()=>.5,'悬浮');handle(ballast,()=>.5,'悬浮')
 return {size:[8.58,5.83],pose:[-.29,.18,1],update(t){const mass=80+40*t,k=1-2*t;ballast.scale.x=max(.01,t*1.74);ballast.position.x=-.87+.87*t;force.between([2.23,-.46,0],[2.23,-.46+1.46*k,0]);put(sign.anchor,[2.23,-.46+1.46*k,0]);sign.text=k===0?'悬浮':k<0?'合力向下':'合力向上';return `总质量 ${fmt(mass)} t · ${sign.text} · 浮力不变`}}
}
export function hydrometer(l){
 const {group,cylinder,ball,box,glass,light,brushed,callout,line}=l,y=tank(l,.22),stem=group()
 ball([0,0,0],[.52,.79,.52],glass(C.sky,.44),stem,54);ball([0,-.38,0],[.38,.34,.38],brushed(C.steel),stem)
 cylinder([0,.45,0],[0,2.58,0],.164,l.mat(C.pearl,.1,.4),stem);l.hoop([0,2.56,0],.16,.017,brushed(),stem,'y');for(let j=0;j<19;j++)box([.044,.81+.088*j,.166],[j%3?.12:.206,.019,.015],light(C.deep),stem)
 const tag=callout([0,-.38,0],'',C.yellow,stem,[-1.7,-.36]);const density=callout([0,y,.17],'',C.sky,undefined,[1.51,.58]);line([[-1.4,y,.186],[1.4,y,.186]],C.yellow,undefined,true)
 l.drag(stem,'上下移动密度计，反求液体密度',({y},t)=>(80000/clamp(80000/(800+400*t)-y/.0205,200/3,100)-800)/400)
 return {size:[8.4,6.1],pose:[-.18,.16,1],update(t){const rho=800+400*t,v=80000/rho;stem.position.y=y-.84-.0205*(v-66.66667);tag.text=`排液 ${fmt(v)} cm³`;density.text=`${fmt(rho,0)} kg/m³`;return `漂浮时浮力不变 · 排液体积 ${fmt(v)} cm³`}}
}
export function measureRock(l){
 const {cylinder,hoop,brushed,light,glass,marker,box,callout,group,mesh,label}=l
 const x=-.4,y=-1.92,R=.845,scale=.0468
 cylinder([x,y-.23,0],[x,y-.11,0],1.32,brushed(C.steel),undefined,8);l.disk([x,y-.245,0],[1.91,1.84],.76);cylinder([x,y-.11,0],[x,y+4.13,0],R,glass(C.sky,.15),undefined,64,true)
 for(let h of [0,4.13])hoop([x,y+h,0],R,.032,brushed(0xa9daff),undefined,'y')
 const water=cylinder([x,y,0],[x,y+2,0],R-.039,glass(C.blue,.45),undefined,64),lip=hoop([x,0,0],R-.034,.02,light(C.sky),undefined,'y')
 for(let j=0;j<=40;j++){const Y=y+2*j*scale;box([x+.53,Y,.689],[j%5?.118:.25,.015,.018],light(C.pearl));if(j%5===0)label([x+.891,Y,.694],String(2*j),.35,.24)}
 const obj=mesh(new T.DodecahedronGeometry(1,0),l.mat(0xc6946a,.14,.56,{flatShading:true}),[x,y+.44,0]);obj.rotation.set(.21,.42,.54)
 const mark=callout([x,0,0],'',C.sky,undefined,[2,.31]);callout([x,y+scale*40,.79],'原水面 40 mL',C.pearl,undefined,[-1.9,.12]);l.line([[x-1.21,y+scale*40,.85],[x+.77,y+scale*40,.85]],C.pearl,undefined,true)
 l.drag(lip,'拉动液面，反求石块体积',({y},t)=>t+y/(30*scale))
 return {pose:[.09,.17,1],size:[7.4,5.94],update(t){const v=5+30*t,h=y+(v+40)*scale,r=.76*Math.cbrt(v/35);obj.scale.setScalar(r);obj.position.y=y+.95*r;span(water,[x,y,0],[x,h,0],R-.04);lip.position.y=h;put(mark.anchor,[x+.36,h,.62]);mark.text=`${fmt(v+40,1)} mL`;return `示数 ${fmt(v+40,1)} mL · 石块体积 ${fmt(v,1)} cm³`}}
}
