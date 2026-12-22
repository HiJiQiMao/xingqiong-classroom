import {dragPath} from './path-drag.js'
import {T,C,TAU,PI,point,put,span,vec,fmt,sin,cos,sqrt,abs,max,min,clamp,linePoints} from './kit.js'
function earthMaterial(l,color){
 const noise=l.geo('mineral',()=>{
  let seed=3291;const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const data=new Uint8Array(256*256*4)
  for(let k=0;k<256;k++)for(let j=0;j<256;j++){const a=(k*256+j)*4,n=176+random()*57+7*sin(k*.49+sin(j*.07))+6*cos(j*.1+k*.34);data.set([n,n,n,255],a)}
  const texture=new T.DataTexture(data,256,256,T.RGBAFormat);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(4,1);texture.needsUpdate=true;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;texture.generateMipmaps=true;return texture
 })
 const mat=l.mat(color,.035,.74,{side:T.DoubleSide,envMapIntensity:.48});mat.map=noise;mat.color.setHex(color).multiplyScalar(.64);return mat
}
export function surface(l,n,m,col,parent=l.root){
 const g=new T.BufferGeometry(),arr=new T.BufferAttribute(new Float32Array((n+1)*(m+1)*3),3),faces=[]
 for(let k=0;k<m;k++)for(let j=0;j<n;j++){const i=k*(n+1)+j;faces.push(i,i+n+1,i+1,i+1,i+n+1,i+n+2)}
 const uv=new Float32Array((n+1)*(m+1)*2);for(let v=0;v<=m;v++)for(let u=0;u<=n;u++){const p=(v*(n+1)+u)*2;uv[p]=u/n;uv[p+1]=v/m}
 g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(faces);g.setAttribute('position',arr);const mat=col.isMaterial?col:earthMaterial(l,col),mesh=l.mesh(g,mat,[0,0,0],parent)
 return {mesh,set(fn){for(let k=0,j=0;k<=m;k++)for(let i=0;i<=n;i++,j++){const a=fn(i/n,k/m,i,k);arr.setXYZ(j,...a)}arr.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()}}
}
function stratum(l,n,m,color,group){
 const top=surface(l,n,m,color,group),base=surface(l,n,m,color,group),sides=Array.from({length:4},(_,i)=>surface(l,i<2?n:m,1,color,group)),edges=Array.from({length:4},(_,j)=>l.line(j<2?n+1:m+1,0x122538,group,false,.83))
 return fn=>{top.set((x,z)=>fn(x,z,0));base.set((x,z)=>fn(1-x,z,1));sides.forEach((s,j)=>{const pt=(u,v)=>j===0?fn(u,0,v):j===1?fn(1-u,1,v):j===2?fn(0,1-u,v):fn(1,u,v);s.set(pt);linePoints(edges[j],u=>pt(u,0))})}
}
export function tree(l,x,y,z,s=.8,parent=l.root){
 const t=l.group([x,y,z],parent);t.scale.setScalar(s);l.cylinder([0,0,0],[0,.27,0],.035,l.mat(0x89532d,.02,.7),t,9)
 for(let i=0;i<3;i++)l.mesh(l.geo('fir'+i,()=>new T.ConeGeometry(.202-.031*i,.39-.038*i,9)),l.mat([0x166951,0x2b926c,0x63b773][i],.02,.62),[0,.327+.138*i,0],t)
 l.disk([0,.012,0],[.38,.33],.48,t);return t
}
const layers=[0x88b668,0xe7ab64,0xa15441,0x9bcbd1,0x4d6a91,0xb25436]
export function rockLayers(l,{index,group:key}){
 const fault=index===15,erosion=key==='geoPlus',rock=l.group(),steps=[],shift=.553,d=1.83,half=3.86,markers=[],spruces=[]
 for(let j=0;j<6;j++)for(const s of fault?[-1,1]:[0])steps.push({j,s,set:stratum(l,fault?2:86,fault?2:erosion?16:6,layers[j],rock)})
 l.disk([0,-2.37,0],[5.12,2.6],.73,rock)
 const upper=l.callout([0,0,0],'',C.yellow,rock,[-.45,.74]),side=l.callout([0,0,0],'',C.sky,rock,[.75,.56]),inside=l.callout([0,0,0],'',C.pearl,rock,[-.93,-.4],'detail')
 const bands=fault?[l.line(2,C.yellow,rock,true),l.line(2,C.yellow,rock,true)]:[],reference=erosion?l.line(97,C.pearl,rock,true,.85):null
 const arrows=Array.from({length:fault?1:2},()=>l.arrow([0,0,0],[0,1,0],.036,l.light(C.yellow),rock))
 for(const f of [-2.97,-2.51,-2.21,1.44,1.9,3.08]){const z=cos(f*5.76)*1.3;const obj=tree(l,f,0,z,.68+.17*sin(f*2.1),rock);spruces.push({f,z,obj})}
 const edge=l.marker([0,0,0],.077,C.yellow,rock)
 if(fault){
  const track=t=>[-1.12+shift*3.5*.457+shift*1.08*t*.5,1.54-3.5*.457-1.08*t,d+.041]
  dragPath(l,edge,'沿断层面拖动标志层右端',track)
  // The grip is transparent and coincident with the blue stratum only. The
  // rest of the slab is free to rotate, including on narrow touch screens.
  const slab=l.box([0,0,0],[3.13,.427,.069],l.light(0x1187cc,0),edge);slab.position.x=1.524
 }else{
  dragPath(l,edge,erosion?'向下拖动拱顶，比较剥蚀前后':'向上拖动标志层，观察连续弯曲',t=>[0,erosion?2.12-1.945*t:1.03-3.5*.415+.905*t,0])
  if(!erosion)for(const [j,arrow]of arrows.entries())l.drag(arrow,'向中央挤压岩层',(d,v)=>v+(j?-1:1)*d.x/2.4,'screen')
 }
 let last=-1
 return {size:[9.46,6.33],pose:[.34,.303,1],center:[0,-.12,0],update(t){
  const delta=fault?1.08*t:0,baseY=fault?1.54:1.03,width=fault?.457:.415
  const old=(x,z)=>baseY+(erosion?1.07:t*.905)*cos(1.275*(x-.11*z))
  const at=(x,z,j)=>fault?baseY-j*width:min(old(x,z)-width*j,erosion?2.12-1.945*t*Math.exp(-(((x-.11*z)/1.047)**2)):4)
  if(last!==t){last=t
   for(const {j,s,set} of steps)set((u,v,w)=>{const z=d*(v*2-1),level=j+w
    if(!fault){const x=(u*2-1)*half;return [x,at(x,z,level)-.001*j,z]}
    const contact=-1.12+width*level*shift,x=s<0?-half+u*(half+contact):contact+u*(half-contact)+delta*shift
    return [x,at(x,z,level)-(s>0?delta:0),z]
   })
   for(const {f,z,obj} of spruces){const moving=fault&&f>0;put(obj,[f+(moving?shift*delta:0),at(f,z,0)-(moving?delta:0),z])}
   if(fault){
    put(upper.anchor,[-2.51,1.53,d]);upper.text='下盘';put(side.anchor,[2.4,baseY-delta,d]);side.text='上盘';const y=baseY-3.5*width;put(inside.anchor,[-1.65,y,d]);inside.text='浅蓝色标志层'
    const from=-1.12+shift*3.5*width;for(let j=0;j<2;j++)linePoints(bands[j],u=>[from+shift*delta*j+(j?1:-1)*u*1.97,y-j*delta,d+.021])
    put(edge,[from+shift*delta,y-delta,d+.041]);arrows[0].between([.13,1.79,d+.112],[.13+shift*delta,1.79-delta,d+.112]);rock.position.x=-delta*shift/2
   }else{
    put(edge,erosion?[0,at(0,0,0)+.013,0]:[.11*d,at(.11*d,d,3.5),d+.041]);put(upper.anchor,[0,at(0,0,0),0]);upper.text=erosion?t>.46?'侵蚀低地':'原背斜顶部':t<.05?'原始水平岩层':'背斜 · 核部较老'
    put(side.anchor,[2.56,at(2.56,.77,0),.77]);side.text=erosion?'相邻低槽':t<.05?'较新岩层':'向斜 · 核部较新'
    put(inside.anchor,[.2,at(.2,d,4.47),d]);inside.text=erosion?'深部仍向上拱':'连续标志层'
    for(const [j,a] of arrows.entries()){const s=2*j-1;a.visible=!erosion||t>.07;if(erosion)a.between([s*.39,2.09,.48],[s*.39,at(s*.39,.48,0)+.029,.48]);else a.between([s*(half+.55),.05,d],[s*(half-.37),.05,d])}
    if(reference)linePoints(reference,u=>{const x=(2*u-1)*half;return [x,old(x,d),d+.036]})
   }
  }
  if(fault)return t===0?'标志层连续 · 尚未错动':`上盘沿断层面下移 · 相对位移进度 ${fmt(t*100,1)}% · 正断层`
  return erosion?`侵蚀进程 ${fmt(100*t,1)}% · ${t<.45?'拱顶逐渐降低':'追踪谷地下方的弧形岩层'}`:`挤压程度 ${fmt(100*t,1)}% · ${t<.05?'层序由下向上变新':'岩层连续弯曲，未发生断裂'}`
 }}
}

// Map and terrain use the same displaced ellipses at every contour interval.
export function contourPoint(level,angle){
 const x=415+level*31+(314-48*level)*cos(angle),z=255+(184-28*level)*sin(angle)*(1+.09*cos(4*angle))
 return [(x-415)/84,-1.19+.519*level,(z-255)/84]
}
export function contour(l){
 const {line,callout,marker,box}=l,fields=[],labels=[],beacons=[],paths=[]
 box([0,-1.579,0],[8.32,.43,5.36],l.mat(0x213748,.16,.78),undefined,.123);box([0,-1.348,0],[8.31,.087,5.34],l.mat(0x214f53,.04,.68),undefined,.038);l.disk([0,-1.81,0],[5.41,3.87])
 const colors=[0x17544d,0x1e7457,0x41924f,0x7fa858,0xc09d57,0xe6c28c]
 for(let j=-1;j<5;j++){
  const mesh=surface(l,128,14,colors[j+1]);mesh.set((u,v)=>{const a=TAU*u,n=j===-1?-.26*(1-v):j===4?4+v*2.52:j+v,q=contourPoint(n,a)
   if(j===4){const top=[1.538,1.37,0];return q.map((x,k)=>k===1?.886+(top[1]-.886)*(1-(1-v)**2):contourPoint(4,a)[k]*(1-v)+top[k]*v)}return q})
  l.handle(mesh.mesh,hit=>clamp((hit.point.y+1.19)/(4*.519)),'在山坡上点选海拔')
  if(j===-1)continue
  const shape=Array.from({length:137},(_,k)=>contourPoint(j,k*TAU/136));line(shape,C.pearl,undefined,false,.72);fields.push(l.tube(shape,.036,l.light(C.yellow)));const p=contourPoint(j,PI*.53);labels.push(callout(p,`${100*(j+1)} m`,C.yellow,undefined,[-.39,.67]))
 }
 for(const [j,a] of [PI,0].entries()){
  const pts=Array.from({length:5},(_,k)=>contourPoint(k,a));l.line(pts,C.white,undefined,true,.84)
  for(const [i,pt]of pts.entries())l.handle(l.ball(pt,.056,l.light(C.pearl)),i/4,'定位到 '+(i+1)*100+' m')
  beacons.push(marker(pts[0],.079,C.yellow));dragPath(l,beacons[j],'沿东西两坡拖动观测点',t=>contourPoint(4*t,a));paths.push(callout(pts[1],j?'东坡 · 陡':'西坡 · 缓',j?C.sky:C.mint,undefined,[j?.85:-.82,.56]))
 }
 const plane=surface(l,64,1,l.light(C.sky,.095));l.arrow([-3.52,-1.26,-1.35],[-3.52,-1.26,-2.27],.035,l.light(C.pearl));l.label([-3.52,-1.05,-2.24],'N',.29,.31)
 for(const [j,k]of [[.39,.44],[.77,1.98],[1.23,2.52],[.42,2.71],[.93,2.65],[.48,4.22],[1.39,5.14]]){const [x,y,z]=contourPoint(j,k);tree(l,x,y-.017,z,.38)}
 return {size:[9.82,6.42],pose:[.28,.474,1],update(t){const k=Math.round(t*4);for(let j=0;j<5;j++)fields[j].visible=labels[j].visible=k===j
  beacons.forEach((dot,j)=>put(dot,contourPoint(k,j?0:PI)));plane.set((u,v)=>[8.23*(u-.5),-.003+contourPoint(k,0)[1],v?2.59:-2.59])
  return `海拔 ${(k+1)*100} m · 等高距 100 m · 西坡较缓，东坡较陡`
 }}
}

export function valley(l){
 const {line,group,box,arrow,light,callout,ball}=l,unit=group(),spanX=4,spanZ=2.31
 const rows=[0x76af59,0xa07948,0x90603b,0xbf8b57,0x7c6350].map(color=>stratum(l,92,13,color,unit))
 l.disk([0,-2,0],[5.2,3.45]);const stream=surface(l,11,55,l.mat(0x137ac4,.18,.27,{side:T.DoubleSide})),trees=[],sides=[],flow=[]
 for(const s of [-1,1]){
  sides.push(arrow([0,0,0],[0,1,0],.036,light(C.yellow)))
  for(let j=0;j<13;j++)trees.push({obj:tree(l,0,0,0,.49+.39*((j*.61)%1)),x:s*(2.98+.86*((j*.38)%1)),z:-2.03+4.06*((j*.61)%1),plain:false})
  for(let j=0;j<4;j++)trees.push({obj:tree(l,0,0,0,.43+.21*((j*.61)%1)),x:s*(1.23+j*.25),z:1.62-j*1.12,plain:true})
 }
 const ribbon=(z,t)=>sin(1.28*z)*(.11+.16*t),waterWidth=t=>.394+t*.437
 function height(x,z,t){const r=abs(x-ribbon(z,t)),a=.44+2.28*t,edge=clamp((r-a)/(1.71-.79*t)),peak=.13*sin(5.5*x+z)*cos(z*1.76)+.111*cos(x*3-z*2)
  return -1.09+(.073*max(0,r-waterWidth(t)))+edge*(2.15+peak)-.15*clamp((waterWidth(t)-r)/.22)}
 for(let j=0;j<10;j++)flow.push(line(12,C.mint,unit,false,.7))
 const down=arrow([0,.91,1.81],[0,-.91,1.81],.05,light(C.mint)),tag=callout([0,.62,1.81],'',C.mint,unit,[0,.74]),left=callout([0,0,0],'',C.yellow,unit,[-.49,.65]),right=callout([0,0,0],'河漫滩',C.pearl,unit,[.83,.5])
 const ends=sides.map((arrow,j)=>{
  const s=2*j-1,dot=l.marker([0,0,0],.076,C.gold),path=t=>[ribbon(1.7,t)+s*(.64+1.89*t),-.538,1.7]
  for(const target of [dot,arrow])dragPath(l,target,'拖动侧蚀箭头，改变谷底宽度',path)
  return dot
 })
 let last=-1
 return {size:[9.84,6.42],pose:[.32,.36,1],center:[0,-.144,0],update(t,p){
  const w=waterWidth(t),r=ribbon(1.7,t),wide=.64+t*1.89
  if(t!==last){last=t
   rows.forEach((set,j)=>set((u,v,b)=>{const x=spanX*(2*u-1),z=spanZ*(2*v-1),layer=j+b,h=height(x,z,t)
    return [x,layer===5?-1.947:h-.16*layer,z]}))
   stream.set((u,v)=>{const z=spanZ*(2*v-1);return [ribbon(z,t)+(2*u-1)*w,-1.041+.012*sin(u*16+v*32),z]})
   for(const {obj,x,z,plain}of trees){const X=plain?x+ribbon(z,t):x;obj.visible=!plain||abs(x)<.38+2.28*t;put(obj,[X,height(X,z,t)-.025,z])}
   sides.forEach((a,j)=>{const s=j?1:-1;put(ends[j],[r+s*wide,-.538,1.7]);a.between([r+s*.31,-.538,1.7],[r+s*wide,-.538,1.7])});down.between([r,.988-.73*t,1.7],[r,-.94,1.7]);put(tag.anchor,[r,.988-.73*t,1.7]);tag.text=t<.42?'下蚀为主':'下蚀减弱'
   put(left.anchor,[r-wide,-.52,1.7]);left.text=t<.42?'侧蚀较弱':'两侧展宽';put(right.anchor,[1.64,-1,1.05]);right.visible=t>.62
  }
  flow.forEach((a,j)=>linePoints(a,u=>{const z=-2.13+4.11*((j*.312+p*.21)%1)+u*.31;return [ribbon(z,t)+w*sin(j*7)*.807,-1.02,z]}))
  return t<.42?'下蚀为主 · 谷底较窄，谷坡较陡':t<.68?'侧蚀增强 · 谷底逐渐展宽':'谷地展宽 · 河漫滩发育'
 }}
}

export function soil(l){
 const {box,ball,callout,light,group,marker,brushed}=l,levels=[0,10,37,68,103,120],names=['枯落物','腐殖质层','淀积层','母质层','基岩'],cols=[0x9e6d37,0x49291a,0xa45a2e,0x936d52,0x565f72],front=1.398,top=1.28,y=d=>top-.028*d,beds=[]
 for(let j=0;j<5;j++){
  const h=.028*(levels[j+1]-levels[j]),center=y(levels[j])-h/2,strip=box([0,center,0],[5.01,h-.009,2.78],earthMaterial(l,cols[j]),undefined,.016)
  l.handle(strip,(levels[j+1]+levels[j])/240,'选中'+names[j]);beds.push(strip)
  for(let k=0;k<39;k++){const x=-2.393+4.76*((k*.618+j*.843)%1),Y=center+h*((k*.297+j*.497)%1-.5)*.818,r=(.019+.011*j)*(.71+(k*.3745)%1)
   const stone=ball([x,Y,1.382],[r*1.5,r*.77,.037],l.mat(k%3?0x47281c:0xb9a38d,.05,.83),undefined,10);stone.rotation.z=sin(k)*.72
  }
 }
 box([0,top+.019,0],[5.011,.057,2.79],earthMaterial(l,0x548541),undefined,.027)
 for(let j=0;j<11;j++){
  const x=-2.17+4.34*((j*.618033+.161)%1),z=.884*cos(j*1.66),q=.8+.807*((j*.431)%1);tree(l,x,top+.024,z,q)
  if(j%2===0)for(const side of [-1,1]){const pts=Array.from({length:9},(_,k)=>[clamp(x+side*k*.082+.066*sin(k*j),-2.47,2.47),top-.141*k+.014*sin(k*3.6),1.401]);l.tube(pts,.012,l.brushed(0xd2ae77))}
 }
 for(let j=0;j<39;j++){const x=-2.31+4.61*((j*.771)%1),z=-1.23+2.43*((j*.231)%1);const leaf=ball([x,top+.061,z],[.086,.017,.041],j%2?0xffaf46:0xbd6130,undefined,12);leaf.rotation.y=j*3.46}
 for(let j=0;j<=24;j++){const Y=y(j*5),L=j%4===0?.235:.128;box([-2.61-L/2,Y,front],[L,.019,.021],light(C.pearl));if(!(j%4))l.label([-3.09,Y,front],String(j*5),.423,.24)}
 l.label([-3.079,1.61,front],'cm',.434,.23);l.disk([0,-2.1,0],[3.62,2.51]);const measure=group([0,0,front+.032]),tag=callout([2.38,0,0],'',C.yellow,measure,[.91,.33]);box([0,0,0],[5.27,.021,.028],light(C.yellow),measure);marker([-2.5,0,0],.068,C.yellow,measure)
 box([0,0,0],[5.1,.174,.05],light(C.yellow,0),measure)
 dragPath(l,measure,'沿土壤剖面向下拖动取样尺',t=>[0,y(t*120),front+.032])
 callout([-1.85,1.31,1.1],'地表',C.mint,undefined,[-.91,.69],'detail')
 return {size:[8.73,6.23],pose:[.33,.2,1],center:[0,.17,0],update(t){const depth=Math.round(120*t),n=levels.slice(1,5).filter(h=>h<=depth).length;measure.position.y=y(depth);tag.text=names[n]
  beds.forEach((b,i)=>b.material.emissive.setHex(i===n?0x45220a:0));return `取样深度 ${fmt(depth,1)} cm · ${names[n]} · 本剖面 ${levels[n]}–${levels[n+1]} cm`
 }}
}
