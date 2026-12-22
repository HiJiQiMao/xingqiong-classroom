import {T,PI,TAU,C,D,fmt,span,put,point,vec,sin,cos,clamp,linePoints} from './kit.js'
function beam(l,color,width=.022,parent=l.root){
 const core=l.cylinder([0,0,0],[1,0,0],1,l.light(color),parent,12),aura=l.cylinder([0,0,0],[1,0,0],1,l.light(color,.13),parent,12)
 return (a,b)=>{span(core,a,b,width);span(aura,a,b,3*width)}
}
function rail(l,y=-1.77,w=8.9){
 const {group,box,cylinder,brushed,light,disk}=l,base=group([0,y,0])
 for(const s of [-1,1]){
  box([s*(w/2-.32),-.21,0],[.49,.38,1.45],brushed(0x405877),base,.09)
  cylinder([-w/2,0,.29*s],[w/2,0,.29*s],.073,brushed(C.chrome),base,24)
  for(const z of [-1,1])box([s*(w/2-.32),-.44,.51*z],[.37,.16,.33],C.deep,base,.045)
 }
 box([0,-.11,.016],[w-.3,.21,.46],brushed(),base,.042)
 for(let j=0;j<73;j++){let x=(j-36)*(w-.5)/72;box([x,.01,.1],[.018,.012,j%6?.106:.22],light(C.white,.8),base)}
 disk([0,-.53,0],[5.8,1.37],.9,base)
 return x=>{const post=group([x,0,0]);box([0,y+.073,0],[.68,.24,.97],brushed(0x506985),post,.07);cylinder([0,y+.14,0],[0,y+.47,0],.132,brushed(0x7497ac),post);cylinder([0,y+.34,0],[0,-.2,0],.062,brushed(C.chrome),post);cylinder([0,y+.095,.34],[0,y+.095,.61],.099,brushed(0xeeaa55),post);return post}
}
function screen(l,parent,w=1.48,h=2.92){
 const {box,brushed,glass}=l
 box([0,0,0],[.032,h,w],glass(0x95ccff,.33),parent)
 for(const s of [-1,1]){box([0,s*h/2,0],[.076,.053,w+.056],brushed(),parent);box([0,0,s*w/2],[.076,h,.056],brushed(),parent)}
}
function emitter(l,p,dir,col=C.pearl){
 const {group,cylinder,brushed,light,marker}=l,unit=group(p),body=brushed(C.steel)
 cylinder([0,-.7,0],[0,-.06,0],.17,body,unit);for(let j=0;j<5;j++)cylinder([0,-.35-j*.066,0],[0,-.393-j*.066,0],.178,brushed(),unit)
 cylinder([0,-.14,0],[0,.01,0],.12,brushed(C.gold),unit);cylinder([0,.01,0],[0,.025,0],.082,light(col),unit);marker([0,.03,0],.052,col,unit)
 unit.quaternion.setFromUnitVectors(point(0,1,0),vec(dir).normalize());return unit
}
export function prism(l){
 const {mesh,glass,marker,group,line,callout,light,cylinder,brushed,box,handle}=l
 const left=-.84,half=1.28,low=-1.11,high=low+half*Math.sqrt(3),y=low+half*Math.sqrt(3)/2,zspan=.59
 const shape=new T.Shape();shape.moveTo(-half,low);shape.lineTo(0,high);shape.lineTo(half,low);shape.closePath()
 const block=group([left,0,0]);const geo=new T.ExtrudeGeometry(shape,{steps:1,depth:zspan*2,bevelSize:.024,bevelThickness:.03,bevelSegments:3})
 mesh(geo,glass(0x92deff,.24),[0,0,-zspan],block)
 const outline=[[-half,low],[0,high],[half,low]]
 for(const sign of [-1,1]){const ps=outline.map(([x,y])=>[x,y,zspan*sign]);line([...ps,ps[0]],0x2993c9,block,false,.86)}
 for(const [x,y]of outline)cylinder([x,y,-zspan],[x,y,zspan],.014,light(C.sky,.7),block)
 cylinder([left,low-.18,0],[left,low-.05,0],1.5,brushed(),undefined,64);cylinder([left,low-.26,0],[left,low-.16,0],1.31,brushed(C.deep),undefined,64)
 const incident=17*D,entry=[left-half/2,y,0],source=[-3.8,y+(-3.8-entry[0])*Math.tan(incident),0]
 const postX=source[0]-.39*cos(incident),postY=source[1]-.39*sin(incident)
 cylinder([postX,-1.92,0],[postX,postY,0],.059,brushed());cylinder([postX,-1.92,0],[postX,-1.82,0],.392,brushed(C.steel));l.disk([postX,-1.94,0],[.87,.84])
 cylinder([left,-1.92,0],[left,low-.25,0],.15,brushed());cylinder([left,-1.97,0],[left,-1.89,0],.85,brushed(C.steel));l.disk([left,-1.98,0],[1.82,1.46])
 emitter(l,source,[cos(incident),sin(incident),0]);beam(l,0x4d81ab,.047)(source,entry);beam(l,C.white,.035)([source[0],source[1],.034],[entry[0],entry[1],.034]);marker(entry,.05,C.white)
 const wall=group();screen(l,wall,1.38,2.84);const sled=group();box([0,0,0],[.5,.13,1.94],brushed(C.steel),sled,.05);l.disk([0,-.084,0],[.78,1.72],.69,sled);const staff=cylinder([0,0,0],[1,0,0],.05,brushed());callout([-3.28,-.59,0],'入射白光',C.pearl,undefined,[-.36,.98]);callout([0,high,0],'三棱镜',C.sky,block,[.76,.4]);const colors=[0xff4c44,0xff952e,0xffdf4e,0x59eb77,0x28d4ff,0x6681ff,0xbc65ff]
 const rays=colors.map((col,j)=>{
  // Geometrical optics in the normal section of a 60° prism. The dispersion
  // is deliberately increased to make the separation legible on a projector.
  const n=1.47+j*.023,internal=Math.asin(sin(incident+30*D)/n)-30*D
  const m=Math.tan(internal),dx=(high-y-half/2*m)/(Math.sqrt(3)+m),exit=[left+dx,high-dx*Math.sqrt(3),0],out=30*D-Math.asin(n*sin(30*D-internal))
  beam(l,col,.012)(entry,exit);return {col,exit,out,draw:beam(l,col,.017),spot:box([0,0,0],[.034,.049,.63],light(col),wall),point:marker(exit,.022,col)}
 })
 const first=callout([0,0,0],'红光',0xff9788,undefined,[.59,.61]),last=callout([0,0,0],'紫光',0xd9acff,undefined,[.69,-.43]);l.drag(wall,'左右拖动接收屏',({x},t)=>t+x/2.5);handle(wall,(_,t)=>t>.65?.1:1,'改变接收屏距离')
 return {pose:[-.42,.255,1],center:[-.14,-.62,0],size:[10.55,6.05],update(t){const x=1.47+2.5*t,ys=rays.map(r=>r.exit[1]+(x-r.exit[0])*Math.tan(r.out)),mid=.5*(ys[0]+ys[6]);wall.position.set(x,mid,0);sled.position.set(x,-2.51,0);span(staff,[x,-2.51,0],[x,mid-1.4,0],.073)
  rays.forEach(({draw,exit,spot},i)=>{const p=[x-.035,ys[i],0];draw(exit,p);spot.position.set(-.027,ys[i]-mid,0);if(!i)put(first.anchor,p);if(i===6)put(last.anchor,p)})
  return `屏幕${t<.35?'较近':t>.75?'较远':'居中'} · 色带宽度为起点的 ${fmt((ys[0]-ys[6])/(rays[0].exit[1]+(1.47-rays[0].exit[0])*Math.tan(rays[0].out)-rays[6].exit[1]-(1.47-rays[6].exit[0])*Math.tan(rays[6].out)))} 倍（色散夸大）`}}
}
export function lens(l,{index:i}){
 const {ball,hoop,line,callout,light,brushed,glass,marker,arrow,handle}=l,post=rail(l),simple=i===13,rig=post(simple?-.78:0)
 ball([0,0,0],[.264,1.23,1.23],glass(C.sky,.39),rig,64);hoop([0,0,0],1.23,.053,brushed(C.chrome),rig,'x');hoop([0,0,0],1.176,.012,light(C.sky),rig,'x');line([[-4.36,0,0],[4.36,0,0]],C.pearl,undefined,true,.7)
 const focus=marker([1,0,0],.067,C.yellow),ft=callout([0,0,0],'F',C.yellow,focus,[.38,-.55]);callout([0,1.17,0],'凸透镜',C.sky,rig,[.54,.58])
 const ray=[C.yellow,C.sky,C.mint].map(c=>[beam(l,c,.016),beam(l,c,.016)])
 if(simple){l.drag(focus,'拖动黄色焦点',({x},t)=>t+x/(12*.205));for(let j=0;j<3;j++)emitter(l,[-3.56,(j-1)*.75,0],[1,0,0],[C.yellow,C.sky,C.mint][j]);return {pose:[.34,.17,1],size:[10,5.72],update(t){const f=6+12*t,x=rig.position.x+f*.205;put(focus,[x,0,0]);ft.text=`焦点 · ${fmt(f,1)} cm`;ray.forEach(([a,b],j)=>{const y=(j-1)*.75,p=[rig.position.x,y,0];a([-3.56,y,0],p);b(p,[x+.78,-.78*y/(x-rig.position.x),0])});return `焦距 ${fmt(f,1)} cm · 平行光在主轴上相交`}}}
 const obj=post(-3),sheet=post(3);screen(l,sheet,1.77,3.12)
 l.drag(obj,'沿导轨拖动物体',({x},t)=>t-x/(15*.129));l.drag(sheet,'沿导轨拖动像屏',({x},t)=>{const u=15+15*t,v=clamp(10*u/(u-10)+x/.129,15,30);return (10*v/(v-10)-15)/15})
 const objArrow=arrow([0,0,0],[0,.615,0],.048,light(C.yellow),obj),image=arrow([0,0,0],[0,-.62,0],.048,light(C.mint),sheet)
 const objectTag=callout([0,.615,0],'物',C.yellow,obj,[-.46,.76]),imageTag=callout([0,0,0],'像',C.mint,sheet,[-.41,-.61]);handle(obj,(_,t)=>t>.4?0:1,'移动物体');handle(sheet,()=>1/3,'还原等大像')
 return {pose:[-.25,.2,1],size:[10.15,5.82],update(t){const u=15+15*t,f=10,v=f*u/(u-f),s=.129,h=.615,H=-h*v/u
  obj.position.x=-u*s;sheet.position.x=v*s;put(focus,[f*s,0,0]);image.between([-.05,0,0],[-.05,H,0]);put(imageTag.anchor,[-.05,H,0]);imageTag.text=`像距 ${fmt(v,1)} cm`;objectTag.text=`物距 ${fmt(u,1)} cm`
  for(let j=0;j<3;j++){const y=[h,0,-.46][j];ray[j][0]([-u*s,h,0],[0,y,0]);ray[j][1]([0,y,0],[v*s,H,0])}
  return `像距 ${fmt(v,2)} cm · 倒立${Math.abs(v/u-1)<.003?'等大':v>u?'放大':'缩小'}的实像 · ${fmt(v/u)} 倍`}}
}
export function pinhole(l){
 const post=rail(l),{box,cylinder,marker,light,callout,arrow,brushed,hoop}=l
 const x=-1.16,u=1.72,h=.46,pin=post(x),obj=post(x-u),wall=post(2)
 const shape=new T.Shape();shape.moveTo(-.97,-1.2);shape.lineTo(.97,-1.2);shape.lineTo(.97,1.2);shape.lineTo(-.97,1.2);shape.closePath();const hole=new T.Path();hole.absarc(0,0,.082,0,TAU,false);shape.holes.push(hole)
 const panel=l.mesh(new T.ExtrudeGeometry(shape,{depth:.038,bevelEnabled:false}),l.glass(0x507090,.53),[0,0,0],pin);panel.rotation.y=PI/2
 hoop([0,0,0],.09,.018,light(C.sky),pin,'x');screen(l,wall,2.23,3.05)
 const original=arrow([0,-h,0],[0,h,0],.06,light(C.yellow),obj),projected=arrow([0,0,0],[0,1,0],.06,light(C.mint),wall)
 const rays=[beam(l,C.yellow),beam(l,C.mint)]
 callout([x,0,0],'小孔',C.sky,undefined,[-.28,1.42]);callout([0,h,0],'物高不变',C.yellow,obj,[-.32,.82]);const caption=callout([0,0,0],'倒立的像',C.mint,wall,[.49,-.49]);l.drag(wall,'沿导轨拖动光屏',({x},t)=>t+x/(u*2));l.handle(wall,(_,t)=>t>.5?0:1,'移动光屏')
 return {pose:[-.31,.17,1],size:[10.1,5.88],update(t){const v=1+2*t;wall.position.x=x+v*u;projected.between([-.05,h*v,0],[-.05,-h*v,0]);for(let j=0;j<=1;j++){const y=j?-h:h;rays[j]([x-u,y,0],[x+v*u,-y*v,0])}put(caption.anchor,[0,-v*h,0]);return `屏距 ${fmt(v*10)} cm · 像倒立 · 像高为物高的 ${fmt(v)} 倍`}}
}
export function normalRays(l,{index:i}){
 const {group,mesh,box,line,callout,light,marker,glass,brushed,arrow,handle}=l
 const reflection=i===9,slab=i===89,h=slab?.55:reflection?-1.12:0,depth=slab?1.1:reflection?.115:2.32,X=slab?-.58:0
 const foundation=box([0,h-depth/2,0],[6.94,depth,2.3],reflection?brushed(C.chrome):glass(C.sky,.28),undefined,.043)
 const border=[[ -3.47,h,1.15],[3.47,h,1.15],[3.47,h,-1.15],[-3.47,h,-1.15],[-3.47,h,1.15]]
 line(border,C.sky);if(!reflection)line(border.map(([x,y,z])=>[x,y-depth,z]),C.sky)
 line([[X,h+(reflection?3.25:2.49),0],[X,h-(reflection?.26:2.46),0]],C.pearl,undefined,true,.7)
 callout([X,h+(reflection?2.68:2.1),0],'法线',C.pearl,undefined,[.68,.13])
 callout([2.98,h,.9],reflection?'镜面':slab?'玻璃砖':'水面',C.sky,undefined,[.38,.39])
 const hit=[X,h,0],a=arrow([-1,2,0],hit,.027,light(C.yellow)),b=arrow(hit,[2,1,0],.027,light(C.mint)),incident=callout([0,0,0],'入射',C.yellow,undefined,[-.84,.19]),output=callout([0,0,0],'折射',C.mint,undefined,[.9,.15]),em=emitter(l,[-1,2,0],[1,-1,0],C.yellow)
 marker(hit,.06,C.white);const arcI=line(40,C.yellow),arcO=line(40,C.mint),last=slab?arrow(hit,[1,-1,0],.023,light(C.sky)):null
 if(slab)callout([.56,-1.94,0],'出射光平行于入射光',C.sky,undefined,[1.14,-.37],'detail')
 l.drag(em,'绕入射点拖动光源',(_,t,pos,start)=>{const angle=p=>Math.atan2(X-p.x,p.y-h);return t+(angle(pos)-angle(start))/D/(slab?60:75)})
 handle(em,(_,t)=>t<.45?.82:.2,'调整入射角')
 return {pose:[-.16,.21,1],size:[9.28,6.04],update(t){const angle=slab?5+60*t:75*t,ratio=reflection?1:slab?1.5:1.33,I=angle*D,R=Math.asin(sin(I)/ratio),r=reflection?2.75:slab?1.48:1.87,ray=[X-r*sin(I),h+r*cos(I),0],u=slab?depth/cos(R):reflection?2.89:2.21,exit=[X+u*sin(R),h+(reflection?1:-1)*u*cos(R),0]
  a.between(ray,hit);b.between(hit,exit);put(em,ray);em.quaternion.setFromUnitVectors(point(0,1,0),point(sin(I),-cos(I),0));put(incident.anchor,ray);put(output.anchor,exit);incident.text=`入射 ${fmt(angle,1)}°`;output.text=(reflection?'反射 ':'折射 ')+fmt(R/D,1)+'°'
  linePoints(arcI,f=>[X-.72*sin(I*f),h+.72*cos(I*f),0]);linePoints(arcO,f=>[X+.83*sin(R*f),h+(reflection?1:-1)*.83*cos(R*f),0]);if(slab)last.between(exit,[exit[0]+1.7*sin(I),exit[1]-1.7*cos(I),0])
  return `入射角 ${fmt(angle,1)}° · ${reflection?'反射角':'折射角'} ${fmt(R/D,1)}°${slab?' · 出射角 '+fmt(angle,1)+'°':''}`}}
}
export function mirrorObject(l){
 const {group,box,glass,brushed,callout,line,arrow,light,handle}=l,mirror=group();box([0,0,0],[.046,3.27,3.58],glass(0x8bd1ff,.36),mirror);for(const a of [-1,1]){box([0,0,a*1.79],[.09,3.35,.065],brushed(),mirror);box([0,a*1.635,0],[.09,.065,3.58],brushed(),mirror)}
 const o=arrow([0,-.97,0],[0,.91,0],.096,light(C.yellow)),v=arrow([0,-.97,0],[0,.91,0],.096,light(C.mint,.69));const track=line(2,C.sky,undefined,true);const left=callout([0,.91,0],'物',C.yellow,o,[-.26,.52]),right=callout([0,.91,0],'虚像',C.mint,v,[.34,.58]);callout([0,1.55,1.62],'镜面',C.sky,undefined,[.77,.51]);l.drag(o,'水平拖动物体',({x},t)=>t-x/2.5);handle(o,(_,t)=>t>.49?.1:1,'改变物距');return {pose:[-.53,.24,1],size:[9,5.53],update(t){const s=.5+2.5*t;o.position.x=-s;v.position.x=s;linePoints(track,u=>[(2*u-1)*s,-.97,0]);left.text=`物 ${fmt(s)} m`;right.text=`像 ${fmt(s)} m`;return `物距与像距相同 · 物像间距 ${fmt(2*s)} m`}}
}
