import {T,C,TAU,PI,cos,sin,collection,fmt,platePaint,linePoints} from './kit.js'
import {bulbGlass,seed,frac,spun,slide} from './labware.js'

// A twin-bell clock with a separate beater. The air control only affects
// propagation. The escapement, springs and hammer are entirely mechanical.
function alarm(l,pos){
 const g=l.group(pos),navy=l.enamel(0x0e4080),chrome=l.brushed(),orange=l.enamel(0xf37720)
 l.cylinder([0,0,-.404],[0,0,.276],1.056,navy,g,88)
 l.cylinder([0,0,-.412],[0,0,-.379],.906,chrome,g,84)
 for(const x of [-.26,.26]){
  l.cylinder([x,.103,-.538],[x,.103,-.39],.083,chrome,g)
  l.box([x,.103,-.539],[.24,.18,.045],chrome,g,.015)
 }
 l.hoop([0,0,.269],1.019,.067,chrome,g);l.hoop([0,0,.291],.951,.036,navy,g)
 const face=l.keep(platePaint((a,W,H)=>{
  const r=W/2;a.translate(r,r);a.fillStyle='#faf9ef';a.fillRect(-r,-r,W,H)
  const v=a.createRadialGradient(0,0,10,0,0,r);v.addColorStop(.78,'#ffffff00');v.addColorStop(1,'#56709236');a.fillStyle=v;a.fillRect(-r,-r,W,H)
  a.textAlign='center';a.textBaseline='middle';a.font=`600 ${r*.189}px Arial`
  for(let j=0;j<60;j++){
   const theta=TAU*j/60,main=j%5===0;a.save();a.rotate(theta);a.fillStyle=main?'#153050':'#72819a'
   a.fillRect(main?-4:-1.6,-.95*r,main?8:3.2,r*(main?.094:.046));a.restore()
   if(main){a.fillStyle='#153050';a.fillText(String(j/5||12),r*.701*sin(theta),-r*.701*cos(theta))}
  }
 },768,768))
 l.mesh(new T.CircleGeometry(.936,92),new T.MeshBasicMaterial({map:face,toneMapped:false}),[0,0,.289],g)
 for(const [a,r,w,z]of [[.998,.457,.083,.309],[-1.04,.652,.061,.335]]){
  const arm=l.group([0,0,z],g);arm.rotation.z=a;l.box([0,r*.426,0],[w,r,.024],navy,arm,.011)
 }
 const second=l.group([0,0,.377],g)
 l.cylinder([0,-.145,0],[0,.76,0],.014,l.enamel(0xe53731),second,10)
 l.cylinder([0,0,.37],[0,0,.412],.073,orange,g)
 for(const s of [-1,1]){
  const x=s*.67
  l.cylinder([x*.63,-.81,0],[x,-1.432,0],.076,chrome,g)
  l.cylinder([x,-1.501,0],[x,-1.413,0],.146,navy,g)
  l.cylinder([.476*s,.769,0],[.851*s,1.413,0],.072,chrome,g,24)
  const top=l.group([.768*s,1.298,0],g);top.rotation.z=-s*.565
  const profile=[]
  for(let j=0;j<=21;j++)profile.push([Math.max(.001,.522*cos(j*PI/42)),.402*sin(j*PI/42)])
  const shell=spun(l,top,profile,orange);shell.material.side=T.DoubleSide
  l.hoop([0,0,0],.523,.019,l.brushed(0xe49142),top,'y')
  l.cylinder([0,.39,0],[0,.479,0],.089,chrome,top,24)
 }
 const hammer=l.group([0,.995,0],g)
 l.cylinder([0,0,0],[0,.566,0],.032,chrome,hammer)
 l.cylinder([-.134,.566,0],[.134,.566,0],.076,navy,hammer)
 l.tube([[-.84,1.587,-.076],[-.647,1.858,-.106],[0,2.073,-.118],[.647,1.858,-.106],[.84,1.587,-.076]],.038,chrome,g,true)
 return {g,hammer,tick(p){hammer.rotation.z=.351*cos(17*p);second.rotation.z=-3.849-TAU*p/60}}
}
function vacuumPump(l,x,y,z){
 const g=l.group([x,y,z]),dark=l.enamel(0x112d49),teal=l.enamel(0x007d92),casework=l.mat(0x486884,.61,.326),steel=l.brushed(),gold=l.brushed(0xe4a153)
 l.disk([0,-.231,0],[2.79,1.68],.86,g)
 l.box([0,-.088,0],[3.075,.274,1.672],dark,g,.093);l.box([0,.033,0],[3.039,.045,1.638],steel,g,.02)
 for(let s of [-1,1])l.cylinder([1.292*s,-.076,.831],[1.292*s,-.076,.86],.061,steel,g,14)
 l.box([-.862,.673,0],[1.031,1.235,1.271],teal,g,.138)
 l.box([-.862,.623,.648],[.784,.825,.075],steel,g,.047)
 for(const s of [-1,1])for(const h of [-1,1])l.cylinder([-.862+s*.313,.623+h*.34,.685],[-.862+s*.313,.623+h*.34,.713],.034,dark,g,12)
 const wheel=l.group([-.862,.623,.688],g)
 l.cylinder([0,0,.002],[0,0,.07],.31,gold,wheel,42);l.cylinder([0,0,.069],[0,0,.159],.265,dark,wheel,48)
 l.box([0,.167,.167],[.027,.133,.025],l.light(C.white),wheel,.01)
 for(let j=0;j<4;j++)l.cylinder([-.862,1.282+j*.089,0],[-.862,1.374+j*.089,0],j===1?.238:.184,[dark,gold,steel,dark][j],g,j===1?8:32)
 l.cylinder([-.4,.681,0],[1.177,.681,0],.607,casework,g,64)
 l.cylinder([1.17,.681,0],[1.427,.681,0],.625,teal,g,64)
 for(let j=0;j<10;j++)l.cylinder([-.214+j*.133,.681,0],[-.172+j*.133,.681,0],.649,dark,g,64)
 l.hoop([1.434,.681,0],.486,.042,steel,g,'x')
 l.box([.437,1.298,0],[.75,.267,.634],dark,g,.061)
 l.box([.437,1.298,.321],[.529,.089,.016],l.light(0x4ae9f5),g,.007)
 l.tube([[-.116,1.264,0],[-.116,1.758,0],[-.016,1.879,0],[.927,1.879,0],[1.033,1.754,0],[1.033,1.173,0]],.054,steel,g,true)
 l.cylinder([.035,1.885,0],[.877,1.885,0],.095,dark,g,24)
 return {g,wheel}
}
export function bellJar(l){
 const x=-1.941,base=-1.909,R=1.636,g=l.group([x,base,0]),steel=l.brushed(0xbdcedd),navy=l.enamel(0x16385e)
 l.disk([0,-.349,0],[3.19,2.937],.76,g)
 l.cylinder([0,-.346,0],[0,-.068,0],R+.192,navy,g,84);l.cylinder([0,-.109,0],[0,0,0],R+.14,steel,g,84)
 l.hoop([0,.018,0],R+.02,.039,l.mat(0x11243c,.04,.49),g,'y')
 const jar=bulbGlass(l,g,[[R+.062,0],[R+.07,.132],[R,.188],[R,2.855],[1.61,3.17],[1.51,3.48],[1.321,3.699],[1.125,3.868],[.801,3.992],[.494,4.05],[.186,4.068],[.184,4.164]])
 l.hoop([0,.146,0],R+.038,.021,l.glass(0x4a80a8,.61),g,'y')
 l.cylinder([0,4.11,0],[0,4.287,0],.238,l.brushed(0xe8a457),g,8)
 const clock=alarm(l,[x,base+1.50,0]),pump=vacuumPump(l,2.159,base-.116,0)
 l.tube([[x,2.325,0],[x,2.555,0],[x+.27,2.753,.004],[-.551,2.676,0],[.528,2.093,0],[1.019,1.097,0],[1.299,.078,0],[1.299,-.471,0]],.076,l.mat(0x23374a,.14,.46),l.root,true)
 const dots=collection(l,new T.SphereGeometry(.024,10,8),l.light(0x1a9bcc,.484),136,g)
 const coords=Array.from({length:136},(_,j)=>[TAU*seed(j,2),Math.sqrt(seed(j,15))*1.469,seed(j,16)*3.32+.091])
 const waves=Array.from({length:4},(_,i)=>{
  const wave=l.hoop([0,0,0],1,.021,l.light(0x1d8fed,.654).clone(),l.root,'z',.96)
  wave.rotation.z=-.48;wave.position.set(-.956,.871,.617);return wave
 })
 const air=l.callout([-1.047,2.85,.95],'',C.blue,g,[-1.198,.696])
 l.callout([0,.565,0],'铃锤振动',C.gold,clock.hammer,[1.45,.823],'detail')
 const valve=l.callout([0,0,.162],'',C.mint,pump.wheel,[1.678,.725])
 slide(l,pump.g,'向左抽气，向右放入空气',2.675);slide(l,jar,'左右拖动玻璃罩改变空气量',3.122)
 l.handle(pump.wheel,(_,t)=>t>0?0:1,'在理想真空与正常空气之间切换')
 return {size:[9.07,6.19],center:[0,.113,0],pose:[.199,.184,1],clock:true,update(t,p){
  clock.tick(p);pump.wheel.rotation.z=PI*(.725-1.45*t)
  dots.clear();for(let j=0;j<Math.round(136*t);j++){
   const [a,r,y]=coords[j];dots.add([r*cos(a+.172*p),y+.063*sin(j+p*4),r*sin(a+.172*p)],[1,1,1])
  }dots.flush();waves.forEach((o,j)=>{const m=frac(j/4+.765*p);o.visible=t>0;o.scale.setScalar(1.174+3.34*m);o.material.opacity=.674*t*(1-m)})
  air.text=t===0?'理想真空':`空气 ${fmt(t*100,0)}%`;valve.text=t===0?'无空气传声':t===1?'正常传声':'传声减弱'
  return `${air.text} · 铃锤仍振动 · ${valve.text}`
 }}
}
// First bending mode of an ideal, uniform, clamped-free strip. Distance is
// measured along the neutral line. Frequency varies as the inverse square of L.
export function rulerState(t,p=0){
 const length=10+15*t,ratio=(10/length)**2,theta=15*p*ratio
 return {length,ratio,theta,frequency:660*ratio,deflection:.723*cos(theta)}
}
export function bendingMode(q){
 const b=1.875104068711961,d=b*q,k=(Math.cosh(b)+cos(b))/(Math.sinh(b)+sin(b))
 return (Math.cosh(d)-cos(d)-k*(Math.sinh(d)-sin(d)))/2
}
export function steelStrip(l){
 const x=-1.611,top=.254,navy=l.enamel(0x164b75),metal=l.brushed(),dark=l.mat(0x172941,.278,.341),rate=.212
 const support=l.group([x,top,0])
 l.disk([-1.36,-2.048,0],[3.311,3.53],.798,support)
 l.box([-1.34,-1.114,0],[2.31,1.788,2.515],navy,support,.082)
 for(const z of [-1,1])l.box([-1.34,-1.104,z*1.26],[1.871,1.323,.052],l.mat(0x195683,.34,.3),support,.025)
 for(const side of [-1,1])l.box([-1.34,-1.994,side*.959],[2.459,.103,.627],dark,support,.045)
 l.box([-1.366,-.186,0],[2.756,.295,2.968],metal,support,.082)
 l.box([-1.364,-.071,0],[2.731,.039,2.961],l.enamel(0xa6b8be),support,.016)
 for(let i=0;i<9;i++)l.box([-.733-.145*i,-1.112,1.291],[.06,.645,.034],dark,support,.016)
 for(const z of [-1,1]){
  l.box([-.475,.711,z*1.133],[.38,1.55,.326],navy,support,.071)
  for(const X of [-.588,-.362])l.cylinder([X,-.193,z*1.483],[X,-.193,z*1.517],.067,dark,support,12)
 }
 l.box([-.473,1.443,0],[.456,.274,2.613],navy,support,.057)
 l.box([-.472,.173,0],[.938,.236,2.042],metal,support,.058)
 l.box([-.476,.069,0],[.951,.048,2.03],dark,support,.02)
 l.cylinder([-.472,.236,0],[-.472,1.903,0],.132,metal,support,32)
 const threads=Array.from({length:246},(_,j)=>[-.472+.131*cos(j*.3927),.368+j*.00393,.131*sin(j*.3927)])
 l.tube(threads,.019,l.brushed(0x85969f),support)
 l.cylinder([-.472,1.269,0],[-.472,1.661,0],.224,l.brushed(0xe8a75b),support,8)
 l.cylinder([-.472,1.837,0],[-.472,2.029,0],.193,navy,support)
 l.cylinder([-1.274,1.94,0],[.324,1.94,0],.055,metal,support)
 for(const a of [-1.274,.324])l.ball([a,1.94,0],.091,dark,support)
 const N=68,points=Array.from({length:N+1},()=>new T.Vector3()),nodes=points.map((_,i)=>bendingMode(i/N))
 // An indexed strip with independent front, back, upper and lower faces.
 const shape=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array((N+1)*8*3),3),UV=new T.BufferAttribute(new Float32Array((N+1)*8*2),2),faces=[]
 for(let j=0;j<N;j++)for(let side=0;side<4;side++){
  const a=j*8+side*2;faces.push(a,a+1,a+8,a+1,a+9,a+8)
 }
 shape.setIndex(faces);shape.setAttribute('position',verts);shape.setAttribute('uv',UV)
 const scale=l.keep(platePaint((a,w,h)=>{
  a.fillStyle='#c5d5df';a.fillRect(0,0,w,h);a.font='bold 40px Arial';a.textAlign='center';a.textBaseline='middle'
  for(let j=0;j<=250;j++){
   const X=w-j*w/250;a.fillStyle='#163648';a.fillRect(X-1.28,0,2.56,j%10===0?62:j%5===0?42:27)
   if(j%10===0&&j!==0&&j!==250)a.fillText(j/10,X,97)
  }
  a.fillStyle='#085fa4';a.fillRect(0,h-37,w,27)
 },2560,330))
 const skin=new T.MeshStandardMaterial({map:scale,metalness:.411,roughness:.218,side:T.DoubleSide})
 const blade=l.mesh(shape,skin,[x,top,0]);blade.frustumCulled=false
 l.box([-1.339,.001,0],[2.69,.088,1.117],l.brushed(0xb6c4ca),support)
 const end=l.group([0,0,0],blade),tail=l.box([0,0,0],[.106,.109,1.125],l.enamel(0xf19826),end,.029)
 const line=l.line([[x,top+.011,.02],[x+5.3,top+.011,.02]],0x6788a0,l.root,true,.711)
 const scalePoint=l.callout([0,0,.511],'',C.gold,end,[.49,.733])
 l.callout([x-.237,top+.23,.717],'夹紧处',C.blue,l.root,[-1.39,.625],'detail')
 const extent=l.group([x,top-1.138,0]),guide=l.line([[0,0,0],[1,0,0]],C.blue,extent,false,.75)
 const left=l.cylinder([0,-.127,0],[0,.128,0],.014,l.light(C.blue),extent,8)
 const right=left.clone();extent.add(right)
 const handle=l.marker([0,0,0],.074,C.blue,extent)
 const amount=l.callout([0,0,0],'',C.blue,extent,[0,-.43])
 for(const target of [blade,tail,handle])l.drag(target,'沿桌面方向拖动，改变钢尺伸出长度',(delta,v)=>v+delta.x/(15*rate))
 return {size:[9.616,5.601],pose:[.286,.344,1],clock:true,update(t,p){
  const {length,ratio,deflection}=rulerState(t,p),L=length*rate
  let u=0
  for(let j=0;j<=N;j++){
   const v=nodes[j]*deflection
   if(j)u+=Math.sqrt((L/N)**2-(v-points[j-1].y)**2)
   points[j].set(u,v,0)
   const k=1-(1-j/N)*length/25
   for(let s=0;s<4;s++){
    for(let n=0;n<2;n++){
     const a=(s+n)%4,i=j*8+s*2+n
     verts.setXYZ(i,u,v+(a===0||a===1?.044:-.044),a===0||a===3?-.556:.556)
     UV.setXY(i,k,s===0?1-n:s===1?.16:s===2?.49:.57)
    }
   }
  }
  verts.needsUpdate=UV.needsUpdate=true;shape.computeVertexNormals();shape.computeBoundingSphere();end.position.copy(points[N])
  end.rotation.z=Math.asin((points[N].y-points[N-1].y)*N/L)
  linePoints(line,q=>[x+L*q,top,.017]);guide.scale.x=L;right.position.x=handle.position.x=L;amount.anchor.position.x=L/2
  amount.text=`伸出 ${fmt(length,1)} cm`;scalePoint.text=`相对频率 ${fmt(ratio,3)} 倍`
  return `${amount.text} · ${scalePoint.text} · 慢动作`
 }}
}
