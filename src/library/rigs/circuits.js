import {miniatureLamp} from './lamp.js'
import {T,C,PI,TAU,cos,sin,clamp,fmt,span,put,platePaint} from './kit.js'
import {circuitState} from './electricity.js'
// Components share the same terminal positions as their connecting leads. Y is vertical, +Z faces the learner.
export function circuits(l,course){
 const i=course.index,initial=circuitState(i,.4),{group,mesh,box,cylinder:rod,ball,tube,hoop,mat,light,glass,brushed,enamel,callout,drag,handle,label,disk}=l
 const steel=brushed(0xc0ccdd),dark=mat(0x142035,.31,.36),silver=brushed(0xe1e5ec),aluminum=mat(0xe0e9f8,.58,.29),white=mat(0xf1f5fb,.19,.24),blue=enamel(0x065ae0),red=enamel(0xdf192b),brass=mat(0xe6ac42,.83,.22),copper=mat(0xbd6529,.84,.225),rubber=mat(0x122039,.07,.45),coal=mat(0x212a39,.36,.39),safety=mat(0xf88617,.27,.24)
 const Y=-1.42,bench=group([0,Y,0]),rear=-1.439,front=1.179
 l.platform(Y,8.42,4.94);box([0,.014,0],[8.08,.027,4.58],mat(0xeff4fc,.13,.49),bench,.012)
 const shadows=(x,z,w,d,parent=bench)=>disk([x,.029,z],[w*.76,d*.92],.82,parent)
 function panel(p,w,h,material,parent){return mesh(new T.PlaneGeometry(w,h),material,p,parent)}
 function flatText(p,txt,w,h,parent,col='#19375c'){const m=label(p,txt,w,h,parent,col);m.rotation.x=-PI/2;return m}
 function cylinder(x,y,z,r,h,m,parent){return rod([x,y,z],[x,y+h,z],r,m,parent,42)}
 function terminal(u,p,color,vertical=false){let v=group(p,u);if(vertical)v.rotation.x=-PI/2
  for(const [k,s,r,m] of [[0,.04,.169,steel],[.04,.024,.144,brass],[.064,.17,.135,color],[.234,.042,.128,color],[.276,.009,.079,brass],[.285,.012,.059,coal]])rod([0,0,k],[0,0,k+s],r,m,v,32)
  hoop([0,0,.081],.135,.009,color,v);hoop([0,0,.2],.135,.009,color,v)
  return p.map((x,j)=>x+(j===(vertical?1:2)?.29:0))
 }
 function jack(base,p,color){const end=terminal(base,p,color,true);return [base.position.x+end[0],end[1]+base.position.y,base.position.z+end[2]]}
 function display(p,w,h,parent,n=640,m=272){
  const map=platePaint(()=>{},n,m),ctx=map.image.getContext('2d');const plane=panel(p,w,h,new T.MeshBasicMaterial({map,toneMapped:false}),parent)
  let last='';return {plane,set(text,fn){if(last===text)return;last=text;ctx.clearRect(0,0,n,m);fn(ctx,n,m);map.needsUpdate=true}}
 }
 function dial(parent,x,y,z,r){const rot=group([x,y,z],parent)
  rod([x,y,z-.012],[x,y,z+.06],r*1.17,steel,parent);rod([0,0,0],[0,0,.191],r,coal,rot,60);rod([0,0,.187],[0,0,.217],r*.939,silver,rot,56);rod([0,0,.216],[0,0,.22],r*.825,blue,rot,64)
  for(let j=0;j<26;j++){const a=TAU*j/26;rod([r*cos(a),r*sin(a),.045],[r*cos(a),r*sin(a),.167],r*.04,rubber,rot,6)}
  box([0,r*.527,.226],[.029,r*.62,.013],light(C.white),rot);return rot
 }
 const supply=group([-1.96,.313,rear],bench)
 box([-1.96,.179,rear],[3.34,.297,1.393],dark,bench,.093);box([-1.96,.199,rear],[3.37,.059,1.411],brushed(0x8ba7c7),bench,.028)
 const adjustable=[48,55,57].includes(i)
 function dcUnit(){
  shadows(-1.96,rear,3.61,1.6);box([0,.936,0],[3.47,1.866,1.5],aluminum,supply,.143);box([0,.936,.69],[3.374,1.76,.216],white,supply,.104)
  box([-.444,1.187,.795],[2.171,1.002,.088],coal,supply,.064);box([-.443,1.187,.83],[2.04,.89,.052],rubber,supply,.02)
  for(const s of [-1,1]){for(let k=0;k<8;k++)box([1.727*s,1.036,-.481+k*.103],[.015,.697,.048],coal,supply,.007)
   for(const a of [-1,1]){box([s*1.293,.012,a*.551],[.441,.095,.209],rubber,supply,.035);rod([s*1.57,.927+a*.701,.795],[s*1.57,.927+a*.701,.814],.05,steel,supply,16)}}
  const lcd=display([-.443,1.186,.864],1.968,.843,supply)
  const volume=dial(supply,1.127,1.14,.814,.326)
  label([1.105,1.636,.813],adjustable?'调压':'直流电源',.96,.177,supply,'#143453')
  label([-.194,.379,.817],i===108?'电动势 6 V':'直流输出',1.02,.17,supply,'#263852')
  const pos=terminal(supply,[-1.322,.373,.80],red),neg=terminal(supply,[-.85,.373,.80],rubber)
  for(const [n,x,color] of [['+',-1.322,'#cc1737'],['−',-.85,'#142637']])label([x,.607,.823],n,.254,.154,supply,color)
  box([1.097,.393,.84],[.61,.286,.098],rubber,supply,.048);box([1.096,.401,.917],[.47,.134,.073],blue,supply,.035);ball([.695,.388,.835],.044,light(0x00bc89),supply)
  if(adjustable){drag(volume,'上下拖动蓝色调压旋钮',({y},t)=>t+y/1.4);handle(volume,(_,t)=>t>.995?0:t+.1,'点击增加输出电压');callout([0,0,.217],'调压',C.sky,volume,[.3,1.411],'detail')}
  const toBench=p=>p.map((v,j)=>v+supply.position.toArray()[j])
  return {pos:toBench(pos),neg:toBench(neg),update(s,t){volume.rotation.z=2.35-4.7*(adjustable?t:.6)
   let v=(i===108?s.u2:s.source).toFixed(2),a=s.current===null?'O.L.':i===98?(s.current*1000).toFixed(3):s.current.toFixed(3)
   lcd.set(v+a,(g,W,H)=>{g.fillStyle='#111f35';g.fillRect(0,0,W,H);g.textBaseline='middle';g.textAlign='right'
    for(const [k,txt]of [v,a].entries()){const y=H*(.27+k*.465);g.fillStyle=!k?'#66e3ff':s.status==='short'?'#ff6948':'#64ffb8';g.font='600 117px Menlo,monospace';g.fillText(txt,W*.707,y,W*.604);g.font='500 63px Menlo,monospace';g.fillText(!k?'V':i===98?'mA':'A',W*.945,y);g.fillStyle='#80a2bd';g.fillRect(30,y-13,23,4);g.fillRect(30,y+4,23,3)}
   })
  }}
 }
 const dc=dcUnit()
 function gauge(){
  const u=group([1.87,.049,rear],bench),{scale,meter}=initial
  shadows(1.87,rear,3.12,1.62);box([0,.13,0],[3.28,.241,1.61],dark,u,.087);box([0,.247,0],[3.13,.098,1.51],steel,u,.029)
  const face=group([0,.254,.38],u);face.rotation.x=-.225
  box([0,1.061,-.237],[3.02,2.148,.942],mat(0x26446a,.36,.28),face,.161)
  box([0,1.086,.214],[2.881,1.978,.121],silver,face,.057);box([0,1.086,.262],[2.727,1.855,.094],white,face,.045)
  const half=PI*.245,zero=.288,r=1.467
  const map=platePaint((g,W,H)=>{
   g.fillStyle='#f8fcff';g.fillRect(0,0,W,H);g.translate(W/2,H-(zero-.237)*W/2.61);g.scale(W/2.61,W/2.61);g.textAlign='center';g.textBaseline='middle'
   for(let j=0;j<=50;j++){
    let a=-half+2*half*j/50,R=1.45,mark=j%10===0;g.strokeStyle=j>=46?'#c83627':'#0d2542';g.lineWidth=mark?.016:.009
    let inner=R-(mark?.17:j%5?.081:.121);g.beginPath();g.moveTo(R*sin(a),-R*cos(a));g.lineTo(inner*sin(a),-inner*cos(a));g.stroke()
    if(mark){g.fillStyle=g.strokeStyle;g.font='600 .134px -apple-system, sans-serif';g.fillText(fmt(scale*j/50,2),1.592*sin(a),-1.592*cos(a))}
   }
   g.lineWidth=.011;g.strokeStyle='#23354b';g.beginPath();g.arc(0,0,1.455,-PI/2-half,-PI/2+half);g.stroke();g.fillStyle='#143558';g.font='600 .382px -apple-system,sans-serif';g.fillText(meter,0,-.824);g.font='540 .112px -apple-system,sans-serif';g.fillStyle='#3b587a';g.fillText(`DC   0 – ${scale} ${meter}`,0,-.537)
  },1224,828)
  panel([0,1.12,.315],2.61,1.766,new T.MeshBasicMaterial({map,toneMapped:false}),face)
  const needle=group([0,zero,.35],face);rod([0,-.094,0],[0,r,0],.0155,light(0xe01823),needle,10);rod([0,zero,.335],[0,zero,.4],.12,steel,face);rod([0,zero,.398],[0,zero,.423],.076,dark,face)
  const pos=jack(u,[-1.329,.293,.584],red),neg=jack(u,[1.329,.293,.584],rubber)
  const tag=callout([1.26,1.79,.306],'',meter==='A'?C.blue:C.mint,face,[.59,.72]);return {pos,neg,update(s){needle.rotation.z=half*(1-2*clamp(s.value==null?1.036:s.value/scale,0,1.04));tag.text=s.value==null?'过载 · 仅模拟':`${fmt(s.value,3)} ${meter}`;tag.color=s.value==null?C.red:meter==='A'?C.blue:C.mint}}
 }
 const meter=gauge()
 function base(x,w=3.09,d=1.55){
  const obj=group([x,.039,front],bench);shadows(x,front,w,d);box([0,.058,0],[w,.118,d],dark,obj,.058);box([0,.182,0],[w-.025,.159,d-.032],white,obj,.062)
  const pos=jack(obj,[-w/2+.281,.261,.405],red),neg=jack(obj,[w/2-.281,.261,.405],rubber)
  for(const s of [-1,1]){cylinder(s*(w/2-.215),.258,-.51,.057,.022,steel,obj);box([s*(w/2-.215),.282,-.51],[.076,.007,.014],dark,obj)}
  return {obj,pos,neg}
 }
 function bulb(x){
  const mod=base(x,2.557),u=group([0,.052,0],mod.obj);u.scale.setScalar(.806)
  const {shell,shine}=miniatureLamp(l,u)
  const caption=callout([-.437,2.151,0],'灯泡',C.yellow,u,[-1.25,-.397]);flatText([0,.275,.64],'L',.53,.174,u)
  if(i===44)handle(shell,(_,t)=>t<1/3?.5:0,'切换通路和断路')
  if(i===46){drag(shell,'上下拖动灯泡调节等效电阻',({y},t)=>t+y/1.6);handle(shell,(_,t)=>t>.96?0:t+.1,'增加灯泡的等效电阻')}
  return {...mod,update(s){const power=i===98?(s.lit?1:0):s.power/(i===46?12:i===57?3:6),factor=clamp(power)**.67;shine(factor);caption.text=i===98?(s.lit?'灯亮':'灯灭'):i===46?`${fmt(s.r1)} Ω`:i===44?(s.status==='closed'?'通路 · 灯亮':'灯灭'):`灯泡 ${fmt(s.power,3)} W`}}
 }
 function resistor(x,r,name,variable=false,kind='fixed'){
  const mod=base(x,2.83),u=mod.obj,body=group([0,.779,-.067],u),hue=kind==='internal'?mat(0x536a83):kind==='unknown'?mat(0x3e547e):mat(0x88bee5,.21,.37)
  for(const s of [-1,1]){
   box([1.079*s,.502,-.076],[.139,.456,.363],steel,u,.032);box([1.08*s,.358,.123],[.067,.088,.466],brass,u,.029);rod([1.08*s,0,0],[.535*s,0,0],.059,brass,body)
   rod([.636*s,0,0],[.792*s,0,0],.281,silver,body);hoop([.682*s,0,0],.28,.028,steel,body,'x')
  }
  rod([-.657,0,0],[.657,0,0],.293,hue,body,42)
  for(const [n,color]of (r===10000?[0x954127,0x11151f,0xf49024,0xd6aa5c]:r===5?[0x257047,0x101a20,0xbb8c41,0xd6aa5c]:r===6?[0x223c98,0x101a20,0xbb8c41,0xd6aa5c]:r===10?[0x954127,0x161722,0x12171f,0xe1be5a]:r===12?[0x94311e,0xd42512,0x12171f,0xe1be5a]:[0x1f3450,0x1f3450,0x1f3450,0x1f3450]).entries()){
   const x=-.487+n*.286+(n===3?.07:0);rod([x,0,0],[x+.091,0,0],.297,kind==='fixed'?mat(color,.44,.27):brass,body,42)
  }
  flatText([0,.272,.51],name,1.39,.219,u)
  const tag=callout([-.24,.194,0],name,C.blue,body,[-1.166,-.812])
  if(variable)drag(body,'左右拖动电阻调节阻值',({x},t)=>t+x/1.96)
  return {...mod,update(s){tag.text=kind==='unknown'?'待测 Rₓ':kind==='internal'?'内阻 2 Ω':`${name} · ${r>=1000?r/1000+' kΩ':fmt(r)+' Ω'}`}}
 }
 function slider(x,r,width=3.591){
  const mod=base(x,width),u=mod.obj,limit=width*.5-.515,half=limit-.115,railY=1.34
  for(const s of [-1,1]){
   const q=limit*s;box([q,.757,-.059],[.167,.984,.612],dark,u,.058);box([q,.297,-.048],[.363,.081,.819],steel,u,.026)
   box([q,1.214,-.048],[.211,.359,.281],steel,u,.051);rod([q-.164,railY,-.055],[q+.16,railY,-.055],.111,brass,u)
   rod([q-.144,.784,-.074],[q+.144,.784,-.074],.302,silver,u,50);rod([q,.782,.148],[q,.782,.326],.069,brass,u)
  }
  rod([-limit,.784,-.062],[limit,.784,-.062],.278,white,u,48);rod([-limit-.101,railY,-.057],[limit+.101,railY,-.057],.058,steel,u)
  const turns=Math.round(half*33),N=turns*12
  const wind=Array.from({length:N+1},(_,k)=>[-half+2*half*k/N,.784+.287*cos(TAU*k/12),-.062+.287*sin(TAU*k/12)])
  const coil=tube(wind,.023,brushed(0x807c74),u),active=tube(wind,.025,mat(0xc6752a,.86,.274),u);active.renderOrder=1
  const pin=group([0,0,0],u);box([0,railY,-.057],[.342,.252,.367],blue,pin,.062);box([0,1.539,-.057],[.448,.175,.463],dark,pin,.049)
  for(let j=-2;j<=2;j++)box([.068*j,1.623,-.057],[.029,.027,.349],brushed(0x748295),pin,.011)
  box([0,1.162,-.058],[.134,.223,.115],brass,pin,.019);box([0,1.12,.18],[.08,.546,.044],brass,pin,.011);box([0,.731,.289],[.034,.351,.055],safety,pin,.016)
  for(let k=0;k<=20;k++){const X=half*(k/10-1);box([X,.273,.296],[.013,.008,k%5?.084:.177],dark,u);if(k%5===0)flatText([X,.273,.55],String(k*5)+'%',.34,.17,u)}
  for(const side of [-1,1]){const pole=limit*side;const y=side<0?.797:railY
   tube([[side*(width*.5-.281),.348,.401],[pole+.14*side,.447,.368],[pole+.089*side,y,.182],[pole,y,-.034]],.031,brass,u,true)
  }
  const hitbox=box([0,.891,-.059],[2*half,1.372,.82],light(C.white,0),u);hitbox.renderOrder=-3
  drag(hitbox,'左右拖动变阻器的蓝色滑片',({x},t)=>t+x/(half*2));drag(pin,'左右拖动变阻器的蓝色滑片',({x},t)=>t+x/(half*2));handle(hitbox,intersection=>clamp((u.worldToLocal(intersection.point.clone()).x/half+1)/2),'点击线圈定位滑片')
  const tap=callout([0,1.58,-.057],'',C.yellow,pin,[.44,-2.044]);return {...mod,update(s,t){const value=s.r2;pin.position.x=(2*t-1)*half;active.geometry.setDrawRange(0,Math.round(t*2*N)*48);tap.text=`${fmt(value)} Ω`}}
 }
 function selector(x){
  const mod=base(x,3.14),u=mod.obj
  const pivot=group([-.766,.608,.044],u)
  for(const s of [-1,1]){
   box([.763*s,.438,.044],[.361,.352,.501],brushed(0x916134),u,.047)
   for(const side of [-1,1])box([.763*s,.586,.044+side*.104],[.221,.351,.063],brass,u,.018)
   rod([.763*s,.598,-.133],[.763*s,.598,.239],.082,brass,u)
  }
  box([.907,0,0],[1.948,.178,.112],brass,pivot,.033);box([1.935,0,0],[.708,.272,.261],red,pivot,.077)
  for(let k=0;k<5;k++)box([1.762+k*.09,0,0],[.033,.28,.266],mat(0xba1b22),pivot,.013)
  rod([0,0,-.18],[0,0,.18],.121,silver,pivot)
  flatText([-.486,.27,.539],'S',.38,.199,u)
  const tag=callout([1.984,0,0],'',C.coral,pivot,[1.081,-.596]);drag(pivot,'上下拨动红色闸刀',({y},t)=>t-y/3);handle(pivot,(_,t)=>t<1/3?.5:0,'点击分合闸刀')
  return {...mod,update(s){pivot.rotation.z=s.status==='open'?.748:0;tag.text=s.status==='open'?'闸刀断开':s.status==='short'?'短路 · 禁止实做':'闸刀闭合'}}
 }
 function regulator(x){
  const mod=base(x,3.388),u=mod.obj
  box([0,.691,0],[2.075,.86,1.271],mat(0x284269,.35,.274),u,.1);box([0,.686,.624],[1.966,.73,.082],white,u,.048)
  const knob=dial(u,.539,.675,.656,.244),lcd=display([-.359,.706,.676],1.034,.37,u,416,156)
  flatText([0,1.134,-.144],'支路 2',1.04,.257,u,'#f1f7ff')
  drag(knob,'上下拖动支路旋钮',({y},t)=>t+y/1.48);handle(knob,(_,t)=>t>.95?0:t+.1,'增大支路电流')
  const tag=callout([.545,.878,.47],'',C.sky,u,[1.055,-.649])
  return {...mod,update(s,t){knob.rotation.z=2.33-t*4.66;tag.text=t===0?'支路断开':`支路 ${fmt(t,3)} A`;lcd.set(String(t),(g,W,H)=>{g.fillStyle='#0c2038';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#86f8eb';g.font='600 86px Menlo,monospace';g.fillText(`${t.toFixed(2)} A`,W/2,H/2,W*.93)})}}
 }
 function sensor(x){
  const mod=base(x,3.18),u=mod.obj
  for(const s of [-1,1]){cylinder(s*.233,.265,0,.036,.696,steel,u);box([s*.233,.349,0],[.21,.16,.25],brass,u,.02)}
  const head=group([0,1.221,0],u);head.rotation.x=-.45
  rod([0,0,-.163],[0,0,.137],.624,steel,head,60);rod([0,0,.14],[0,0,.15],.552,i===98?white:coal,head,60);hoop([0,0,.148],.576,.029,copper,head)
  if(i===98){const zig=[];for(let n=0;n<7;n++){const y=-.391+n*.13,w=Math.sqrt(.49*.49-y*y)-.06;for(const side of n%2?[1,-1]:[-1,1])zig.push([side*w,y,.167])}tube(zig,.038,mat(0x943014,.466,.286),head)
  }else for(let n=-6;n<=6;n++){const y=n*.08,w=Math.sqrt(.545*.545-y*y);rod([-w,y,.159],[w,y,.159],.014,silver,head,8);rod([y,-w,.163],[y,w,.163],.011,silver,head,8)}
  const ray=ball([0,0,.196],[.5,.5,.03],new T.MeshBasicMaterial({color:0xffcd57,transparent:true,opacity:.13,depthWrite:false}),head)
  flatText([0,.273,.575],i===98?'光敏电阻':'气敏电阻',1.363,.188,u)
  const caption=callout([.349,.368,0],'',C.yellow,head,[1.312,-.674]);drag(head,i===98?'上下拖动感光面改变光照':'上下拖动感应头改变阻值',({y},t)=>t+y/1.474)
  return {...mod,update(s,t){ray.material.opacity=i===98?t*.543:0;caption.text=i===98?`${fmt(s.r2/1000)} kΩ`:`${fmt(s.r2)} Ω`}}
 }
 // Select parts rather than reusing a schematic with different labels.
 let A,B
 const dual=initial.r2!==null||i===44,xa=dual?-2.074:initial.lamp?.281:0,xb=1.774
 if(initial.lamp)A=bulb(xa)
 else if(i===108)A=resistor(xa,2,'r',false,'internal')
 else if(i===55)A=resistor(xa,6,'Rₓ',false,'unknown')
 else A=resistor(xa,initial.r1,'R₁')
 if(i===44)B=selector(xb)
 else if(i===45){B=resistor(xb,6,'R₂');for(const part of [A,B])handle(part.obj,(_,t)=>t<.5?1:0,'点电阻切换串联或并联')}
 else if(i===47)B=regulator(xb)
 else if(i===54||i===98)B=sensor(xb)
 else if(dual)B=slider(xb,initial.r2)
 if(i===98){
  const flag=ball([.888,1.51,.785],.077,new T.MeshStandardMaterial({color:0x536075,emissive:0xffab32}),supply)
  const led=group([-3.6,.027,1.96],bench);cylinder(0,0,0,.169,.117,dark,led);const bulb=ball([0,.173,0],[.143,.141,.143],flag.material,led)
  const note=callout([0,.231,0],'',C.yellow,led,[-.45,-.502]);const previous=B.update;B.update=(s,t)=>{previous(s,t);bulb.material.emissiveIntensity=s.lit?3.2:0;note.text=s.lit?'控制灯亮':'控制灯灭'}
 }
 const series=group([0,0,0],bench),par=group([0,0,0],bench),common=group([0,0,0],bench),bypass=group([0,0,0],bench)
 const cableRed=mat(0xc60e22,.12,.325),cableBlack=mat(0x142339,.12,.344),cableBlue=mat(0x084fd2,.17,.34),cableGreen=mat(0x008579,.13,.324)
 const custom=group([0,0,0],bench),routes=[]
 function lead(a,b,m,u=common,via=[],r=.042){
  if(u!==custom)routes.push({a,b,m,u,via,r})
  const arr=[a,...via,b];tube(arr,r,m,u,true)
  for(const [start,p]of [[a,arr[1]],[b,arr[arr.length-2]]]){const x=new T.Vector3(...start),d=new T.Vector3(...p).sub(x).normalize();rod(start,x.addScaledVector(d,.114),r*1.45,m,u,16)}
 }
 const high=p=>[p[0],p[1]+.233,p[2]],pos=dc.pos,neg=dc.neg,mPos=meter.pos,mNeg=meter.neg
 lead(pos,A.pos,cableRed,common,[[pos[0]-.28,pos[1],pos[2]+.332],[-3.86,.245,.671],[-3.844,.419,1.414],high(A.pos)])
 const sink=initial.meter==='A'?mPos:neg,minus=(x,u)=>{
   if(initial.meter==='A')lead(x,sink,cableBlue,u,[high(x),[x[0]+.291,.675,1.947],[x[0]-.228,.317,2.25],[.132,.295,2.281],[-.179,.252,.149],high(sink)])
   else lead(x,neg,cableBlack,u,[high(x),[x[0]+.206,.663,1.944],[.194,.213,2.136],[-2.721,.199,2.151],[-3.529,.215,1.855],[-3.704,.173,.343],[neg[0],neg[1],neg[2]+.244]])
 }
 if(initial.meter==='A')lead(mNeg,neg,cableBlack,common,[high(mNeg),[3.858,.473,-.325],[3.689,.175,.017],[.043,.149,.095],[neg[0]+.377,.183,.114],[neg[0],neg[1],neg[2]+.241]])
 if(B){lead(A.neg,B.pos,cableGreen,series,[high(A.neg),[-.288,.744,1.679],high(B.pos)]);minus(B.neg,series)
  if(i===45||initial.parallel){
   lead(A.pos,B.pos,cableRed,par,[high(A.pos),[-2.568,.55,1.972],[-1.255,.351,1.976],[B.pos[0],.525,1.97],high(B.pos)])
   lead(A.neg,B.neg,cableBlack,par,[high(A.neg),[-.34,.477,2.282],[1.529,.365,2.256],[3.23,.481,2.208],high(B.neg)])
   lead(B.neg,mPos,cableBlue,par,[high(B.neg),[3.695,.658,1.437],[3.754,.387,.484],[2.167,.205,.251],high(mPos)])
  }
 }else minus(A.neg,common)
 if(i===44)lead(A.pos,A.neg,cableRed,bypass,[high(A.pos),[-2.851,1.081,2.103],[-2.092,1.251,2.169],[-1.402,1.052,2.147],high(A.neg)],.054)
 if(initial.meter==='V'){
  const probe=initial.reading==='u2'?B:A
  lead(probe.pos,mPos,cableRed,common,[high(probe.pos),[probe.pos[0]-.142,.381,.172],[.062,.643,-.031],high(mPos)],.036)
  lead(probe.neg,mNeg,cableBlue,common,[high(probe.neg),[probe.neg[0]+.239,.756,1.767],[3.759,.55,1.453],[3.761,.345,.296],high(mNeg)],.036)
 }
 const nodes=[dc.pos,dc.neg,mPos,mNeg,A.pos,A.neg,...(B?[B.pos,B.neg]:[])]
 let patching=false,closed=false
 function setLeads(links,done){patching=Array.isArray(links);closed=done
  custom.traverse(m=>{if(m.geometry?.isTubeGeometry||m.geometry?.type==='TubeGeometry')m.geometry.dispose()});custom.clear()
  for(const [j,[a,b]]of (links||[]).entries()){
   const saved=routes.find(link=>link.u!==bypass&&((link.a===nodes[a]&&link.b===nodes[b])||(link.a===nodes[b]&&link.b===nodes[a])))
   if(saved){lead(saved.a,saved.b,saved.m,custom,saved.via,saved.r);continue}
   const p=nodes[a],q=nodes[b],black=[a,b].includes(1),color=black?cableBlack:[a,b].includes(0)?cableRed:[a,b].includes(2)?cableBlue:cableGreen
   const route=key=>{const [x,y,z]=nodes[key];return key<2?[x+(key===0?-.211:.163),y,z+.364]:[x,y+.31,z]}
   const middle=[(p[0]+q[0])/2,Math.max(p[1],q[1])+.45+j*.066,(p[2]+q[2])/2+.248]
   if(Math.abs(p[0]-q[0])>1.25){if(a>=4&&b>=4)middle[2]=2.251;else if(Math.min(a,b)<2&&Math.max(a,b)<4)middle[2]=-.019;else middle[2]=.21}
   // Take long cross-board runs down the clear lanes in front of the rear instruments.
   if(a<4&&b<4){lead(p,q,color,custom,[route(a),[p[0],.197,.12],[q[0],.238,.159],route(b)]);continue}
   if(Math.abs(p[0]-q[0])>2&&Math.max(a,b)>=4){
    const lane=key=>{const [x,,z]=nodes[key];if(key<4)return [x,.236,.122];return [x+(key%2?.156:-.156),.504,z+.444]}
    const turn=key=>[key<4?-.129:-.232,.33,key<4?.114:2.251]
    const guides=[route(a),lane(a),turn(a),turn(b),lane(b),route(b)]
    if(a>=4&&b>=4)guides.splice(2,1)
    lead(p,q,color,custom,guides);continue
   }
   lead(p,q,color,custom,[route(a),middle,route(b)])
  }
 }
 const wiring=i===44?null:{nodes:nodes.map(([x,y,z])=>new T.Vector3(x,y+Y,z)),setLeads,pins:null}
 function update(t){let s=circuitState(i,t);const off=patching&&!closed;if(off)s={...s,current:0,power:0,source:0,value:0,lit:false,u1:0,u2:0};dc.update(s,t);meter.update(s);A.update(s,t);B?.update(s,t);common.visible=!patching;series.visible=!patching&&!s.parallel;par.visible=!patching&&s.parallel;bypass.visible=s.status==='short'
  if(off)return '断电接线中'
  const v=a=>fmt(a,3),amp=`${v(s.current??0)} A`
  switch(i){
   case 44:return s.status==='short'?'短路 · 干路过载，禁止实际尝试':s.status==='closed'?'通路 · 电流 1 A，灯亮':'断路 · 无电流，灯灭'
   case 45:return `${s.parallel?'并联':'串联'} · 总电阻 ${v(s.total)} Ω · ${amp}`
   case 46:return `灯泡等效电阻 ${v(s.r1)} Ω · ${amp}`
   case 47:return `干路 ${amp} = 0.5 A + ${v(s.i2)} A`
   case 48:case 55:return `电压 ${v(s.source)} V · 电流 ${amp}`
   case 49:return `U₁ = ${v(s.u1)} V · U₂ = ${v(s.u2)} V`
   case 51:case 56:return `总电阻 ${v(s.total)} Ω · 电流 ${amp}`
   case 52:return `灯泡 ${v(s.power)} W · 变阻器 ${v(s.heat)} W`
   case 54:return `定值电阻电压 ${v(s.u1)} V · ${amp}`
   case 57:return `灯电流 ${amp} · 功率 ${v(s.power)} W`
   case 98:return `光敏电阻 ${fmt(s.r2/1000)} kΩ · ${v(s.u2)} V · ${s.lit?'开灯':'关灯'}`
   case 108:return `电流 ${amp} · 端电压 ${v(s.u2)} V`
  }
 }
 return {pose:[.246,.639,1],center:[0,-.38,0],size:[10.267,6.433],update,wiring}
}
