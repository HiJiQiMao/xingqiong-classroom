import {T,PI,TAU,D,C,put,span,point,fmt,cos,sin,max,min,abs,clamp} from './kit.js'
import {dial} from './instruments.js'
export const copper=0xda762e
// Helical conductors, wound about x. Following the wire from left to right gives a field along -x.
export function winding(l,parent,x0,x1,r,turns,thickness,color=copper){
 const pts=Array.from({length:turns*22+1},(_,j)=>[x0+(x1-x0)*j/(turns*22),r*cos(TAU*j/22),-r*sin(TAU*j/22)])
 return l.tube(pts,thickness,l.mat(color,.54,.24),parent,true)
}
function direction(l,parent,p,q,col=C.mint,r=.081){const a=l.cone(p,q,r,l.light(col),parent);return (v,w)=>span(a,v,w,r)}
export function magnetic(l,{index:i}){
 const coil=i===61,{group,cylinder,box,callout,brushed,light,arrow}=l,unit=group(),poles=[],tips=[]
 for(const sign of [-1,1]){
  const part=group([sign*(coil?1.68:1),0,0],unit),shape=coil?cylinder([-.32,0,0],[.32,0,0],.59,C.red,part,64):box([0,0,0],[2,.81,.84],C.red,part,.052)
  const faces=['N','S'].map(name=>l.label([coil?0:sign*.53,0,coil?.61:.424],name,.38,.51,part));poles.push({sign,shape,faces})
 }
 const arc=(f,r,phi)=>{const s=sin(PI*f),d=r*s;return [-2*cos(PI*f)-.55*r*sin(TAU*f),d*cos(phi),d*sin(phi)]}
 for(let k=0;k<8;k++)for(let n=0;n<2;n++){
  const phi=k*PI/4,r=n?2.13:1.44,fn=f=>arc(f,r,phi),hot=k===0&&n===1&&!coil
  l.tube(Array.from({length:61},(_,j)=>fn(j/60)),hot?.023:.011,l.light(hot?C.yellow:C.sky,hot?1:k%2?.32:.59))
  for(const pos of [.252,.748]){const left=fn(pos-.012),right=fn(pos+.012),set=direction(l,undefined,left,right,hot?C.yellow:C.sky,.072);tips.push(rev=>set(...(rev?[right,left]:[left,right])))}
 }
 let needle,tag,current
 if(coil){
  cylinder([-1.36,0,0],[1.36,0,0],.475,brushed(C.steel),unit,64)
  winding(l,unit,-1.39,1.39,.65,12,.081)
  for(const s of [-1,1])l.tube([[1.39*s,.65,0],[1.45*s,.66,.42*s],[2.02*s,.36,.98*s],[2.62*s,-.14,1.19*s]],.054,brushed(copper),unit)
  current=arrow([0,-.53,.78],[0,.53,.78],.045,light(C.yellow));tag=callout([0,.36,.78],'',C.yellow,undefined,[.76,.59]);callout([-1.6,-.62,0],'点按线圈反向',C.pearl,undefined,[-.92,-.46],'detail');l.handle(unit,(_,t)=>t<.5?1:0,'反转电流')
 }else{
  needle=group();const needleBarrel=group([0,0,.16],needle)
  for(const s of [-1,1]){const tip=[.46*s,0,0];l.cone([0,0,0],tip,.132,l.enamel(s>0?0xff4635:0xc7e3ff),needleBarrel);l.label([s*.28,.196,0],s>0?'N':'S',.22,.245,needleBarrel)}
  l.hoop([0,0,.16],.52,.029,brushed(C.gold),needle);cylinder([0,0,0],[0,0,.29],.067,brushed(C.gold),needle)
  tag=callout([.44,0,.21],'磁针北端',C.yellow,needleBarrel,[1.13,.57]);l.handle(needle,(_,t)=>t<.49?.5:t<.75?1:0,'移到下一个观察点')
 }
 return {size:[8.52,6.38],pose:[.24,.24,1],update(t){const flip=coil&&t>=.5
  for(const {sign,shape,faces} of poles){const north=sign===(flip?1:-1);shape.material=l.enamel(north?C.red:0x115dc3);faces[0].visible=north;faces[1].visible=!north}
  for(const tip of tips)tip(flip)
  if(coil){const d=flip?-1:1;current.between([-.06*d,-.49*d,.77],[.06*d,.49*d,.77]);tag.text=`前侧电流向${flip?'下':'上'}`;return `左端 ${flip?'S':'N'} 极 · 右端 ${flip?'N':'S'} 极 · 内部磁场向${flip?'右':'左'}`}
  put(needle,arc(t,2.13,0));const dx=2*sin(PI*t)-1.1*2.13*cos(TAU*t),dy=2.13*cos(PI*t),a=Math.atan2(dy,dx);needle.rotation.z=a
  return `沿线位置 ${fmt(t*100,1)}% · 北端相对水平向右 ${fmt(a/D,1)}° · 逆时针为正`
 }}
}
export function circles(l,{index}){
 const lenz=index===92,{brushed,group,cylinder,hoop,arrow,callout,light}=l
 const rings=group(),dots=[],loops=[],wire=group(),external=group()
 if(lenz){
  for(let j=0;j<5;j++)hoop([0,0,.11*(j-2)],1.82,.054,brushed(copper),wire)
  for(const s of [-1,0,1])for(const y of [-1,0,1])if(s||y)arrow([s*.84,y*.84,.85],[s*.84,y*.84,-.99],.022,light(C.sky,.65),external)
  callout([-.84,.84,.08],'原场向里',C.sky,external,[-1.56,.54]);callout([-1.8,-.34,0],'闭合线圈',C.pearl,undefined,[-.91,-.6],'detail')
 }else{
  cylinder([0,0,-2.21],[0,0,2.21],.123,brushed(copper),wire,48)
  for(const s of [-1,1]){cylinder([0,0,s*2.06],[0,0,s*2.26],.184,brushed(C.gold),wire);cylinder([0,0,s*2.26],[0,0,s*2.31],.121,light(C.yellow),wire)}
  cylinder([0,0,-.04],[0,0,.04],2.41,l.glass(C.sky,.057),undefined,90);hoop([0,0,0],2.41,.019,brushed(C.steel))
 }
 const count=lenz?1:4
 for(let j=0;j<count;j++){const r=lenz?1.929:.61+j*.516,col=lenz?C.yellow:C.sky,o=hoop([0,0,0],r,.018,light(col,.68),rings);loops.push(o)
  for(let k=0;k<4;k++){const a=k*PI/2+j*.26,x=r*cos(a),y=r*sin(a),F=f=>[x-f*sin(a),y+f*cos(a),.03],set=direction(l,rings,F(-.12),F(.12),col,.091)
   dots.push(s=>set(F(-s*.121),F(s*.121)))}
 }
 const vec=arrow([0,0,0],[0,0,1],.054,light(lenz?C.mint:C.yellow)),pole=callout([0,0,0],'',lenz?C.mint:C.yellow,undefined,[1.26,.45]),tag=callout([0,lenz?1.89:2.17,0],'',lenz?C.yellow:C.sky,undefined,[.78,.57])
 l.handle(wire,(_,t)=>t===.5?1:1-t,'反转方向')
 return {size:[7.58,6.01],pose:[.56,.354,1],update(t){const strength=t*2-1,s=Math.sign(strength),power=abs(strength)
  rings.visible=!!s;dots.forEach(f=>f(s));loops.forEach(m=>m.material.opacity=.32+.66*power)
  const x=lenz?0:.36,extent=lenz?.55+1.48*power:1.67,pt=[x,0,s*extent];vec.between([x,0,-extent*s],pt);put(pole.anchor,pt)
  pole.text=s?`${lenz?'感应场':'电流'}向${s>0?'外':'里'}`:lenz?'无感应磁场':'电流为零';const sense=s>0?'逆时针':'顺时针';tag.visible=!!s;tag.text=(lenz?'感应电流':'磁场')+' · '+sense
  return lenz?`向里磁通量${s>0?'增加':s<0?'减少':'不变'} · ${s?`感应电流${sense}`:'无感应电流'}`:`I = ${fmt(5*strength)} A · ${s?'从初始视角看，磁场'+sense:'导线不产生磁场'}`
 }}
}
