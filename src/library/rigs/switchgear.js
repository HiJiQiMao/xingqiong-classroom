import {miniatureLamp} from './lamp.js'
import {winding} from './fields.js'
import {T,C,PI,TAU,cos,sin,clamp,fmt,platePaint,span,linePoints,put} from './kit.js'
import {leafState,contactState} from './laws.js'

// All dimensions are in scene units. The contact faces are independent of any annotation.
function components(l){
 const {mat,brushed,enamel,group,cylinder:rod,box,mesh,hoop}=l
 const steel=brushed(0xe2eafa),gunmetal=brushed(0x40536b),alum=mat(0xd3deef,.64,.264),rubber=mat(0x162238,.114,.439),ink=mat(0x172b41,.29,.243),blue=enamel(0x005aeb),chalk=mat(0xf4f7fe,.18,.25),brass=mat(0xe3a23a,.845,.215),copper=mat(0xd56e37,.8,.233),red=enamel(0xde2028)
 function stack(p,rows,parent){const child=group(p,parent);let prev=0
  for(const [end,r,m] of rows){rod([0,prev,0],[0,end,0],r,m,child,84);prev=end}
  return child
 }
 function lathe(coords,m,parent){const points=new T.SplineCurve(coords.map(([x,y])=>new T.Vector2(x,y))).getPoints(84);return mesh(new T.LatheGeometry(points,112),m,[0,0,0],parent)}
 function screw(p,r,parent){const piece=group(p,parent);rod([0,-.032,0],[0,.018,0],r,gunmetal,piece);rod([0,.018,0],[0,.03,0],.91*r,steel,piece);rod([0,.03,0],[0,.034,0],r*.516,rubber,piece,6);return piece}
 return {steel,gunmetal,alum,rubber,ink,blue,chalk,brass,copper,red,stack,lathe,screw}
}
export function electroscope(l){
 const {mat,light,glass,group,mesh,cylinder:rod,box,ball,hoop,callout,label,drag,handle}=l
 const {steel,gunmetal,alum,rubber,ink,blue,chalk,brass,stack,lathe,screw}=components(l)
 const y=-2.57
 l.disk([0,y,0],[3.51,3.33],.97);l.disk([0,y+.005,0],[2.73,2.72],.74)
 stack([0,y,0],[[.068,1.978,rubber],[.121,2.142,gunmetal],[.154,2.147,steel],[.35,2.134,alum],[.391,2.099,steel],[.438,2.047,chalk],[.448,1.922,mat(0xd8e3f4,.49,.38)],[.494,1.897,ink]])
 hoop([0,y+.279,0],2.129,.027,blue,l.root,'y');hoop([0,y+.474,0],1.893,.037,steel,l.root,'y')
 for(let j=0;j<8;j++){const a=j*PI/4+.15;screw([1.986*sin(a),y+.434,1.986*cos(a)],.055)}
 const clear=new T.MeshPhysicalMaterial({color:0xb3dfff,roughness:.069,metalness:.11,clearcoat:1,clearcoatRoughness:.042,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.168,envMapIntensity:1.57})
 clear.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float edge = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0);
   diffuseColor.a += 0.43 * edge;
   outgoingLight = mix(outgoingLight, vec3(0.14,0.35,0.65), edge*0.65);
   #include <opaque_fragment>`)
 }
 // Bell with a narrow throat and a rolled lip. Edge light follows the curved surface.
 lathe([[1.753,-2.085],[1.804,-2.023],[1.806,-1.91],[1.805,-.99],[1.803,-.104],[1.784,.298],[1.657,.673],[1.428,.892],[1.081,1.04],[.797,1.091],[.626,1.168],[.615,1.286],[.645,1.327],[.626,1.362],[.565,1.359]],clear)
 hoop([0,-2.015,0],1.797,.033,glass(0x659fc2,.59),l.root,'y');hoop([0,1.334,0],.611,.042,glass(0x5f99cc,.52),l.root,'y')
 stack([0,1.016,0],[[.28,.525,rubber],[.386,.654,gunmetal],[.454,.661,steel],[.508,.61,blue],[.564,.584,ink],[.798,.281,chalk],[.84,.326,steel],[.91,.214,brass]])
 for(let j=0;j<3;j++)hoop([0,1.632+j*.066,0],.281,.027,chalk,l.root,'y')
 rod([0,-.032,0],[0,2.21,0],.076,brass,l.root,48)
 const sphere=ball([0,2.254,0],.528,mat(0xefbb54,.935,.15),l.root,72)
 drag(sphere,'左右拖动金属球调节电荷，点击放电',({x},v)=>v+x/3.4)
 handle(sphere,.5,'模拟接地放电')
 stack([0,.04,0],[[.114,.159,brass],[.172,.121,steel]])
 rod([0,.018,-.243],[0,.018,.243],.098,brass);rod([0,.018,.243],[0,.018,.262],.083,steel);rod([0,.018,.262],[0,.018,.266],.041,gunmetal,l.root,6)
 // Two lightly burnished, slightly rippled ribbons. Separate hinges let the foil fold flat.
 const foil=mat(0xffbf37,.86,.286,{side:T.DoubleSide}),rim=mat(0xcd8219,.86,.29),length=1.722
 const fins=[-1,1].map(s=>{
  const hinge=group([s*.027,.018,0]);const geo=new T.PlaneGeometry(.415,length,12,65),p=geo.attributes.position
  for(let j=0;j<p.count;j++){
   const u=p.getX(j),v=length/2-p.getY(j)
   p.setXYZ(j,s*(.014*sin(5*v)+.008*sin(13*v+3*u)+.0037*sin(30*v-7*u)+.012*cos(14*u)),-v,u)
  }
  geo.computeVertexNormals();mesh(geo,foil,[0,0,0],hinge)
  for(const side of [-1,1]){const pts=[];for(let j=0;j<66;j++)pts.push(new T.Vector3().fromBufferAttribute(p,j*13+(side>0?12:0)));l.tube(pts,.0134,rim,hinge)}
  rod([0,-.025,-.211],[0,-.025,.211],.029,brass,hinge)
  const clip=group([0,-1.236,.236],hinge);const badge=group([s*.455,0,0],clip)
  const positive=label([0,0,0],'＋',.356,.382,badge,'#d95313'),negative=label([0,0,0],'−',.341,.4,badge,'#005ade')
  const repulsion=l.arrow([0,0,0],[s,0,0],.018,light(0x0868eb),clip)
  drag(hinge,'拖动金箔改变电荷量',({x},v)=>.5+(v<.5?-1:1)*clamp(Math.abs(v-.5)+s*x/3.12))
  return {hinge,clip,badge,positive,negative,repulsion,s}
 })
 const arc=l.line(55,C.blue),anchor=callout([.36,2.31,0],'金属球',C.gold,l.root,[1.87,.09]);callout([-.47,1.486,.321],'绝缘塞',C.steel,l.root,[-1.772,.153],'detail');callout([-1.682,-.466,.3],'玻璃罩',C.sky,l.root,[-1.374,.69],'detail')
 const text=callout([0,0,0],'',C.gold,fins[1].hinge,[2.26,-.32]);put(text.anchor,[0,-1.58,.21])
 return {size:[6.85,6.14],center:[0,.026,0],pose:[.317,.156,1],update(t,phase,show){
  const {charge,rad,angle}=leafState(t)
  for(const f of fins){const {s}=f;f.hinge.rotation.z=rad*s;f.clip.rotation.z=-rad*s;f.badge.visible=show&&charge!==0;f.positive.visible=charge>0;f.negative.visible=charge<0;f.repulsion.visible=show&&rad>.08
   if(f.repulsion.visible)f.repulsion.between([s*.053,.231,.03],[s*(.32+.34*rad),.231,.03])
  }
  arc.visible=show&&rad>.06;if(arc.visible)linePoints(arc,v=>[.786*sin((2*v-1)*rad),.018-.786*cos((2*v-1)*rad),.224])
  anchor.text=charge?'金属球 · 点按放电':'金属球 · 已放电';text.text=charge?`金箔夹角约 ${angle}°`:'两箔合拢'
  return charge?`两箔同带${charge>0?'正':'负'}电 · 示意夹角 ${angle}°`:'无净电荷 · 金箔合拢'
 }}
}

// The two power sources have separate leads. Only the motion of the armature couples them.
export function relay(l){
 const {mat,light,group,mesh,cylinder:rod,box,ball,hoop,tube,callout,label,drag,handle}=l
 const {steel,gunmetal,alum,rubber,ink,blue,chalk,brass,copper,red,stack,screw}=components(l)
 const base=-1.479
 l.platform(base,9.36,4.25);box([0,base+.014,0],[8.99,.04,3.942],mat(0xe2edf9,.11,.461),l.root,.02)
 function foot(x,z,w,d){const u=group([x,base+.04,z]);l.disk([0,-.004,0],[w*.831,d*.99],.75,u)
  box([0,.077,0],[w,.153,d],ink,u,.057);box([0,.192,0],[w-.035,.121,d-.017],chalk,u,.046)
  for(const s of [-1,1])for(const f of [-1,1])screw([s*(w*.5-.139),.252,f*(d*.5-.159)],.048,u)
  return u
 }
 function jack(u,x,y,z,m,front=false){const part=stack([x,y,z],[[.051,.153,steel],[.122,.137,m],[.208,.126,m],[.227,.093,brass],[.259,.065,m]],u)
  if(front)part.rotation.x=PI*.5
  return [x+u.position.x,y+u.position.y+(front?0:.25),z+u.position.z+(front?.25:0)]
 }
 // Control module with a current setting dial and an engraved vernier.
 const supply=foot(-3.254,.278,2.176,2.067)
 box([0,1.249,-.176],[2.055,2.05,1.628],alum,supply,.141);box([0,1.249,.596],[1.986,1.953,.151],chalk,supply,.071)
 box([0,1.733,.672],[1.715,.698,.092],ink,supply,.046)
 const map=platePaint(()=>{},680,244);mesh(new T.PlaneGeometry(1.58,.566),new T.MeshBasicMaterial({map,toneMapped:false}),[0,1.733,.725],supply)
 let last=null
 function lcd(value){const n=fmt(value,1);if(n===last)return;last=n
  const g=map.image.getContext('2d');g.fillStyle='#102036';g.fillRect(0,0,680,244);g.fillStyle='#8be0ff';g.font='600 158px Menlo,monospace';g.textAlign='right';g.fillText(n,469,180,416);g.fillStyle='#d7f6ff';g.font='550 90px sans-serif';g.fillText('mA',650,182)}
 const knob=group([-.366,.858,.691],supply)
 rod([0,0,0],[0,0,.305],.329,rubber,knob,60);rod([0,0,.271],[0,0,.335],.309,steel,knob,64);rod([0,0,.326],[0,0,.349],.279,blue,knob,64);box([0,.145,.351],[.035,.203,.009],light(C.white),knob)
 for(let j=0;j<40;j++){const a=j*TAU/40,x=.326*cos(a),y=.326*sin(a);rod([x,y,.094],[x,y,.26],.016,gunmetal,knob,7)}
 for(let j=0;j<21;j++){const a=4.6*(j/20-.5),dot=box([-.366+.413*sin(a),.858+.413*cos(a),.679],[.012,j%5?.05:.112,.011],j%5?gunmetal:ink,supply);dot.rotation.z=-a}
 for(let j=0;j<10;j++)box([1.024,1.239,.326-.105*j],[.012,.959,.047],rubber,supply)
 const controlPlus=jack(supply,.464,1.077,.67,red,true),controlMinus=jack(supply,.464,.594,.67,ink,true)
 label([.76,1.085,.69],'+',.21,.171,supply,'#e12a44');label([.76,.596,.69],'−',.21,.171,supply,'#142037')
 drag(knob,'上下拖动蓝色旋钮调节电流',({y},v)=>v+y/1.76);handle(knob,(_,v)=>v>=.6?.59:.6,'切换 59 和 60 mA')
 // Coil, soft-iron core, yoke and pivot.
 const rig=foot(-.079,-.234,3.978,2.82),z=-.222,cx=-.216,pivotX=-1.169,py=2.567
 box([-.568,.395,z],[1.876,.262,1.178],gunmetal,rig,.047);box([pivotX,1.461,z],[.223,2.056,.817],gunmetal,rig,.046)
 const coil=group([cx,.539,z],rig);coil.rotation.z=PI/2
 rod([0,0,0],[1.904,0,0],.375,gunmetal,coil,64);rod([.066,0,0],[1.67,0,0],.531,ink,coil,64)
 for(const y of [.04,1.619]){rod([y,0,0],[y+.134,0,0],.742,rubber,coil,68);rod([y+.034,0,0],[y+.058,0,0],.747,steel,coil,64)}
 winding(l,coil,.199,1.591,.661,15,.045,0xdf6926)
 rod([1.847,0,0],[1.93,0,0],.412,steel,coil,56)
 const c1=jack(rig,-1.442,.252,1.019,red),c2=jack(rig,-.884,.252,1.019,ink)
 tube([[cx-.662,.738,z],[-.886,.695,.148],[-1.235,.465,.653],[-1.442,.375,1.019]],.043,copper,rig)
 tube([[cx-.662,2.13,z],[-.888,2.078,.116],[-.944,1.212,.618],[-.884,.417,1.019]],.043,copper,rig)
 tube([controlPlus,[-2.79,-.198,1.516],[-2.46,-.375,1.82],[-1.736,-.667,1.73],[-1.533,-.673,1.182],c1],.051,red)
 tube([controlMinus,[-2.748,-.783,1.638],[-2.152,-.946,1.889],[-1.2,-.917,1.617],[-.977,-.78,1.063],c2],.052,ink)
 const arm=group([pivotX,py,z],rig),reach=2.436
 box([.509,0,0],[2.264,.196,.657],steel,arm,.036)
 box([1.699,.004,0],[.262,.232,.665],blue,arm,.05)
 box([2.144,0,0],[.784,.107,.443],brass,arm,.03)
 for(const n of [-1,1]){
  box([pivotX,py-.161,z+n*.427],[.369,.599,.097],gunmetal,rig,.048)
  rod([pivotX,py,z+n*.478],[pivotX,py,z+n*.539],.119,steel,rig,42)
  rod([pivotX,py,z+n*.539],[pivotX,py,z+n*.548],.061,ink,rig,6)
 }
 rod([pivotX,py,z-.48],[pivotX,py,z+.48],.097,brass,rig)
 const rx=pivotX+reach,cy=py-.206
 rod([reach,-.12,0],[reach,.085,0],.105,copper,arm);rod([reach,-.206,0],[reach,-.114,0],.13,steel,arm,44)
 stack([rx,.254,z],[[.119,.362,gunmetal],[.221,.316,chalk],[1.66,.195,chalk],[1.729,.216,steel],[1.786,.157,brass],[1.974,.095,copper],[cy-.254,.127,steel]],rig)
 for(let j=0;j<4;j++)hoop([rx,1.218+.148*j,z],.219,.034,chalk,rig,'y')
 const anchorX=pivotX-.514,anchorY=.53
 stack([anchorX,.252,z],[[.096,.194,steel],[.274,.076,brass]],rig)
 const spring=group([anchorX,anchorY,z],rig)
 tube(Array.from({length:245},(_,i)=>{const t=i/244,a=TAU*t*11,r=.116*clamp(14*Math.min(t,1-t));return [r*cos(a),t*1.899,r*sin(a)]}),.024,steel,spring)
 ball([-.514,-.086,0],.068,brass,arm)
 // Lamp and independent 6 V source. Moving lead terminates on the brass contact strip,
 // separated from the steel armature by the blue insulating block.
 const lamp=foot(3.172,.89,2.284,1.702),holder=group([0,.041,-.035],lamp);holder.scale.setScalar(.934)
 const {shine}=miniatureLamp(l,holder)
 const la=jack(lamp,-.835,.252,.376,red),lb=jack(lamp,.835,.252,.376,ink)
 const cell=foot(3.145,-1.066,2.257,1.331)
 box([0,.796,0],[2.121,1.112,1.158],mat(0x1854a3,.413,.241),cell,.087);box([0,1.343,0],[2.135,.125,1.174],ink,cell,.048)
 const plus=jack(cell,-.751,1.415,0,red),minus=jack(cell,.751,1.415,0,ink)
 for(const [sg,x]of [['+',-.52],['−',.52]]){const m=label([x,1.423,.012],sg,.16,.213,cell);m.rotation.x=-PI/2}
 const v=label([0,1.42,0],'6 V',.631,.328,cell);v.rotation.x=-PI/2
 tube([minus,[4.1,.567,-1.05],[4.473,.205,-.379],[4.417,-.354,1.264],[4.049,-.649,1.397],lb],.053,ink)
 tube([[rx+rig.position.x,2.008+rig.position.y,z+rig.position.z],[1.42,.561,-.193],[1.594,.37,.674],[1.85,-.317,1.39],[2.245,-.669,1.399],la],.051,red)
 const leads=[0,.168].map(a=>{
  const p=[rig.position.x+pivotX+1.982*cos(a),rig.position.y+py+1.982*sin(a),z+rig.position.z-.162]
  return tube([p,[p[0]+.047,p[1]+.159,-1.057],[1.458,p[1]-.1,-1.339],[2.13,.521,-1.115],plus],.052,red)
 })
 const contact=callout([rx,cy,z],'',C.mint,rig,[1.183,1.196]);callout([.841,0,.295],'衔铁',C.steel,arm,[-.424,1.227]);callout([cx+.26,1.326,z+.6],'铜线圈',C.gold,rig,[.827,-1.695],'detail')
 callout([anchorX,1.657,z],'弹簧',C.steel,rig,[-.581,1.638],'detail');callout([-.606,2.252,.191],'控制电路',C.blue,supply,[-.41,1.031],'detail')
 const lampTag=callout([.334,2.064,.012],'',C.yellow,holder,[.396,1.249]);callout([-.753,1.572,0],'独立电源',C.blue,cell,[.677,1.945],'detail')
 const closeup=group([0,0,0],rig);const pull=l.arrow([0,1,0],[0,.3,0],.028,light(0x0e75fe),closeup)
 handle(arm,(_,v)=>v>=.6?.59:.6,'切换吸合前后');drag(coil,'上下拖动线圈调节电流',({y},v)=>v+y/1.86)
 return {size:[10.34,5.178],pose:[-.266,.352,1],center:[0,-.042,0],detail:[.763,.917,3.25,1.919],update(t,phase,show){
  t=Math.round(t*100)/100;const {closed,tilt,lit,current}=contactState(62,t)
  lcd(current);shine(lit?1:0);knob.rotation.z=2.3-4.6*t;arm.rotation.z=tilt;leads[0].visible=closed;leads[1].visible=!closed
  const dx=.514*(1-cos(tilt))+.086*sin(tilt),dy=py-.514*sin(tilt)-.086*cos(tilt)-anchorY
  spring.scale.y=Math.hypot(dx,dy)/1.899;spring.rotation.z=-Math.atan2(dx,dy)
  pull.between([cx,py+.254+.954*sin(tilt)+.5*t,z+.392],[cx,py+.187+.954*sin(tilt),z+.392]);pull.visible=show&&current>0
  contact.text=closed?'触点闭合':'触点断开';contact.color=closed?C.mint:C.steel;lampTag.text=lit?'灯亮':'灯灭';lampTag.color=lit?C.gold:C.steel
  return `${fmt(current,1)} mA · ${closed?'衔铁吸合 · 灯亮':'衔铁释放 · 灯灭'}`
 }}
}

// The model door and the magnified contact assembly are two views of the same detector.
export function doorContact(l){
 const {mat,light,glass,group,mesh,cylinder:rod,box,ball,hoop,tube,callout,label,drag,handle}=l
 const {steel,gunmetal,alum,rubber,ink,blue,chalk,brass,red,stack,screw,lathe}=components(l)
 const hingeX=-3.586,hingeZ=-.82,doorW=2.69,openLimit=1.22
 const frame=group([hingeX,0,hingeZ])
 const leaf=group([0,0,0],frame)
 // Opaque blue laminated lower rail, fluted metal mullions and etched glass with privacy bands.
 box([doorW/2,-2.359,1.039],[3.889,.204,3.986],alum,frame,.063)
 box([doorW/2,-2.249,1.039],[3.838,.033,3.934],chalk,frame,.016)
 l.disk([doorW/2,-2.47,1.039],[3.25,3.56],.94,frame)
 for(const s of [-1,1]){
  const x=doorW/2+s*(doorW/2+.132)
  box([x,.031,-.151],[.244,4.553,.444],steel,frame,.026)
  box([x,.031,.066],[.183,4.55,.047],chalk,frame,.015)
  box([x-s*.114,.018,-.302],[.107,4.497,.145],rubber,frame,.019)
  box([x,-2.164,-.111],[.296,.159,.513],gunmetal,frame,.023)
 }
 box([doorW/2,2.311,-.146],[doorW+.502,.252,.46],alum,frame,.036)
 box([doorW/2,2.307,.069],[doorW+.451,.167,.052],chalk,frame,.014)
 box([doorW/2,-2.213,-.161],[doorW,.065,.481],gunmetal,frame,.015)
 for(const y of [-1.63,-.15,1.64]){
  stack([0,y-.231,0],[[.035,.088,gunmetal],[.227,.081,steel],[.265,.081,gunmetal],[.442,.081,steel],[.463,.083,gunmetal]],frame)
  box([-.118,y,.032],[.184,.39,.055],steel,frame,.018)
  box([.117,y,-.013],[.174,.391,.056],gunmetal,leaf,.018)
 }
 const surround=mat(0x19477d,.62,.248),glassPane=glass(0x76c2fa,.343)
 for(const x of [.138,doorW-.155]){
  box([x,-.019,-.099],[.221,4.334,.164],surround,leaf,.019)
  for(const f of [-1,1])box([x+.068*f,-.021,-.016],[.014,4.285,.007],gunmetal,leaf)
 }
 for(const [y,h]of [[1.995,.304],[-1.953,.473]])box([doorW/2,y,-.1],[doorW-.198,h,.159],surround,leaf,.015)
 box([doorW/2,-1.947,-.014],[doorW-.29,.338,.03],steel,leaf,.012)
 for(const x of [.263,doorW-.278])box([x,.048,-.093],[.044,3.563,.077],rubber,leaf,.015)
 box([doorW/2,.053,-.108],[doorW-.538,3.606,.06],glassPane,leaf,.026)
 for(let j=0;j<11;j++)box([doorW/2,-.572+j*.078,-.075],[doorW-.568,.048,.003],light(0xa7ccea,.549),leaf)
 const bar=group([doorW-.144,-.092,-.01],leaf)
 box([-.014,0,0],[.193,.614,.091],steel,bar,.043)
 rod([0,.161,.018],[0,.161,.197],.081,gunmetal,bar)
 box([-.228,.164,.206],[.595,.109,.117],steel,bar,.049);rod([0,-.16,.035],[0,-.16,.062],.069,brass,bar);box([0,-.161,.064],[.066,.017,.008],rubber,bar)
 const magnet=group([doorW-.598,2.027,.048],leaf),detector=group([doorW-.598,2.302,.144],frame)
 for(const [obj,m] of [[detector,chalk],[magnet,blue]]){
  box([0,0,-.031],[.94,.203,.111],gunmetal,obj,.037)
  box([0,0,.022],[.906,.174,.163],m,obj,.045)
  for(const s of [-1,1])rod([s*.38,0,.104],[s*.38,0,.111],.029,steel,obj,6)
 }
 const led=ball([-.277,0,.109],.038,light(C.green),detector)
 const swing=group([0,-2.226,0],frame)
 for(let j=0;j<33;j++){
  const a=openLimit*j/32,r=2.552
  const tick=box([cos(a)*r,0,sin(a)*r],[j%8?.061:.166,.01,.015],j%8?alum:blue,swing);tick.rotation.y=-a
 }
 const track=l.line(65,0x2682fc,swing,false,.77)
 const tip=ball([0,0,0],.061,light(C.blue),swing)
 l.disk([doorW/2,-2.224,-.137],[1.946,.415],.83,leaf)
 drag(leaf,'向左拖动门把手开门，向右关门',({x},v)=>v-x/2.32)
 handle(leaf,(_,v)=>v>.4?0:.88,'开门或关门')
 callout([0,0,.094],'磁体',C.blue,magnet,[-1.117,.561]);callout([.141,0,.081],'传感器',C.steel,detector,[1.083,.309],'detail')
 const cut=group([2.362,0,.1])
 const crystal=group([0,.624,0],cut);crystal.rotation.z=-PI/2
 lathe([[.056,-1.683],[.155,-1.646],[.19,-1.508],[.302,-1.397],[.408,-1.286],[.439,-1.087],[.442,-.519],[.443,.598],[.439,1.087],[.408,1.286],[.302,1.397],[.19,1.508],[.155,1.646],[.056,1.683]],glass(0x94d5ff,.29),crystal)
 const strips=[]
 for(const s of [-1,1]){
  const y=.624-s*.09
  rod([s*2.169,y,0],[s*1.091,y,0],.057,steel,cut)
  rod([s*1.574,y,0],[s*1.459,y,0],.101,brass,cut)
  hoop([s*1.306,.624,0],.369,.012,glass(0x43a8ff,.74),cut,'x')
  const tab=group([s*1.175,y,0],cut)
  box([-s*.68,0,0],[1.396,.071,.294],mat(0x809ab7,.726,.192),tab,.024)
  ball([-s*1.175,.031*s,0],[.143,.031,.119],brass,tab);strips.push(tab)
  // Insulating lead from each reed, down to the sensing board.
  tube([[s*2.157,y,0],[s*2.295,y-.025,-.085],[s*2.317,y-.438,-.229],[s*2.168,-.869,-.492],[s*1.48,-1.382,-.306]],.042,s>0?ink:blue,cut)
 }
 const barMagnet=group([0,-.2,0],cut)
 for(const s of [-1,1]){
  box([s*.6,0,0],[1.201,.357,.423],s===-1?red:blue,barMagnet,.032)
  label([s*.941,.007,.217],s===-1?'N':'S',.209,.255,barMagnet)
 }
 box([0,0,0],[.044,.359,.428],steel,barMagnet,.018)
 const field=[],tips=[]
 for(let n=0;n<3;n++){
  const h=.582+n*.144,blueField=0x1474d5
  const line=l.line(72,blueField,barMagnet,true,.63-n*.08)
  linePoints(line,u=>[-1.198*cos(PI*u),.12+h*sin(PI*u),-.034]);field.push(line)
  tips.push(l.cone([-.059,.12+h,-.034],[.06,.12+h,-.034],.036,light(blueField,.7),barMagnet))
 }
 drag(barMagnet,'向下拖动磁体模拟开门',({y},v)=>v-y/.971)
 handle(barMagnet,(_,v)=>v>.4?0:.9,'靠近或远离干簧管')
 const control=group([0,-1.958,-.192],cut)
 l.disk([0,-.5,0],[2.8,1.418],.9,control)
 box([0,-.396,0],[3.659,.147,1.418],rubber,control,.062);box([0,-.042,0],[3.847,.707,1.588],alum,control,.132);box([0,.036,.737],[3.704,.607,.146],chalk,control,.066)
 for(const s of [-1,1]){stack([s*1.484,.31,-.116],[[.058,.161,gunmetal],[.219,.128,s===1?ink:blue],[.269,.067,brass]],control);for(let j=0;j<7;j++)box([s*1.92,-.051,-.396+.126*j],[.014,.352,.059],ink,control,.007)}
 box([-.513,.032,.818],[2.214,.448,.06],ink,control,.029)
 const captions=['触点断开','触点闭合'].map((str,n)=>label([-.523,.028,.852],str,1.902,.335,control,n?'#85efcc':'#ffca74'))
 const bezel=group([1.039,.037,.826],control);bezel.rotation.x=PI/2
 stack([0,0,0],[[.063,.253,gunmetal],[.102,.225,steel],[.116,.196,rubber]],bezel)
 const pilot=ball([0,.119,0],[.168,.117,.169],mat(0xd18839,.39,.192,{emissive:0xff7a00}),bezel)
 const glint=new T.PointLight(0xff9934,0,1.53,1.5);put(glint,[0,.294,0]);bezel.add(glint)
 callout([-.837,.954,0],'干簧管 · 放大',C.sky,cut,[-.468,.764]);const tag=callout([.035,.653,0],'',C.sky,cut,[.97,1.344]);const lamp=callout([1.036,.027,.932],'',C.yellow,control,[.953,.91]);
 return {size:[10.379,6.163],pose:[.172,.163,1],center:[.314,.023,0],detail:[2.362,.45,4.103,2.43],update(t,phase,show){
  t=Math.round(t*100)/100;const {closed,lit}=contactState(97,t),a=openLimit*t
  leaf.rotation.y=-a;barMagnet.position.y=-.23-.957*t
  led.material=light(closed?C.green:C.gold);swing.visible=show
  linePoints(track,u=>[2.552*cos(a*u),.008,2.552*sin(a*u)]);tip.position.set(2.552*cos(a),.031,2.552*sin(a))
  for(const tab of strips)tab.rotation.z=closed?-Math.asin((.09-.062)/1.175):.062
  field.forEach((o,k)=>{o.visible=tips[k].visible=show;o.material.opacity=.63-.09*k})
  captions[0].visible=!closed;captions[1].visible=closed
  pilot.material.emissiveIntensity=lit?3.6:.016;pilot.material.color.set(lit?0xffb422:0x687280);glint.intensity=lit?.749:0
  tag.text=closed?'簧片接触':'簧片分离';tag.color=closed?C.mint:C.steel
  lamp.text=lit?'提示灯亮':'提示灯灭';lamp.color=lit?C.gold:C.steel
  return `${closed?'磁体靠近 · 簧片闭合':'磁体远离 · 簧片断开'} · ${lit?'提示灯亮':'提示灯灭'}`
 }}
}
