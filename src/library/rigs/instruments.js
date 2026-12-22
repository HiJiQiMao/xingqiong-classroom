import {T,PI,C,cos,sin,platePaint,put,point,clamp} from './kit.js'
export function dial(l,position,size,unit,lo,hi,n=4,parent,tint=C.sky){
 const {group,cylinder,box,ball,hoop,brushed,mesh}=l
 const body=group(position,parent);body.scale.setScalar(size)
 cylinder([0,0,-.42],[0,0,0],1,brushed(C.steel),body,72)
 hoop([0,0,0],.935,.074,brushed(),body)
 const map=l.keep(platePaint((g,w,h)=>{
  const r=w/2;g.translate(r,r);g.fillStyle='#101e34';g.fillRect(-r,-r,w,h);g.strokeStyle='#415979';g.lineWidth=7;g.beginPath();g.arc(0,0,r*.92,PI*.76,PI*2.24);g.stroke()
  g.textAlign='center';g.textBaseline='middle';g.font='600 32px -apple-system, sans-serif'
  for(let j=0;j<=n*5;j++){
   const a=(.25+1.5*(1-j/(5*n)))*PI-PI/2,c=cos(a),s=sin(a),big=j%5===0,rr=(big?.74:.82)*r
   g.strokeStyle=big?'#e4f5ff':'#90b0c9';g.lineWidth=big?5:2.8;g.beginPath();g.moveTo(.89*r*c,-.89*r*s);g.lineTo(rr*c,-rr*s);g.stroke()
   if(big){g.fillStyle='#e7f3ff';g.fillText(String(+(lo+(hi-lo)*j/(n*5)).toFixed(1)).replace('-','−'),.58*r*c,-.58*r*s)}
  }
  g.fillStyle='#'+new T.Color(tint).getHexString();g.font='700 49px -apple-system, sans-serif';g.fillText(unit,0,121,185)
 }))
 mesh(new T.CircleGeometry(.92,80),new T.MeshBasicMaterial({map,toneMapped:false}),[0,0,.006],body)
 const hand=group([0,0,.042],body);l.cone([-.16,0,0],[.82,0,0],.049,l.light(C.coral),hand);ball([0,0,.022],[.111,.111,.038],brushed(C.gold),hand)
 return {body,set(v){hand.rotation.z=(1.25-1.5*clamp((v-lo)/(hi-lo)))*PI}}
}
export function particles(l,n,r,col,parent=l.root){
 const item=new T.InstancedMesh(new T.SphereGeometry(r,14,10),l.mat(col,.18,.23),n)
 item.instanceMatrix.setUsage(T.DynamicDrawUsage);item.frustumCulled=false;parent.add(item);l.keep(item)
 const m=new T.Matrix4();return {item,move(j,x,y,z){item.setMatrixAt(j,m.makeTranslation(x,y,z))},done(){item.instanceMatrix.needsUpdate=true}}
}
