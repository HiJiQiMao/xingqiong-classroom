import {cos,sin,pi,part} from '../kit.js'

// The wings use the same local frame as the campus glazing. Finer pieces
// join the existing metal and satin batches at seal time.
const trim=0x304350,lip=0x76858e,aluminium=0xc2c8c5,matte=0x435460
const safety=0xd38924,steel=0x778891
export function frontage(c,i){
 // Default visitors approach the two far wings from their short side.
 return i===(c.id==='earth'?3:c.id==='life'?1:0)
}
export function facadeDetails(g,b,c,face,size,lit,main,i){
 const panel=(x,y,z,w,h,d,k,m='satin')=>b.box(face,[x,y,z],[w,h,d],k,null,m)
 const n=Math.round(size/1.35)
 panel(0,3.786,.215,size+.245,.036,.051,lip,'metal')
 panel(0,3.325,.247,size+.414,.027,.032,aluminium)
 panel(0,-.151,.164,size+.273,.052,.067,lip,'metal')
 panel(0,-.498,.161,size+.241,.087,.061,matte)
 for(let k=1;k<n;k++){
  const x=size*(k/n-.5)
  if(!main||Math.abs(x)>2.54)panel(x,3.538,.212,.014,.369,.017,0x8d928b)
  panel(x,-.313,.168,.014,.261,.012,0x808d90)
 }
 for(const side of [-1,1]){
  panel(side*(size*.5-.111),1.53,.108,.127,3.28,.141,trim,'metal')
  panel(side*(size*.5-.132),1.53,.182,.037,3.28,.036,lip,'metal')
  if(main){
   // Louver fins, visible end plates and split pins at both chamfers.
   for(let k=0;k<3;k++){
    const x=side*(size*.5-.175-k*.139)
    b.box(face,[x,1.561,.192],[.051,3.185,.242],k===0?lip:0x9b704e,[0,.39*side,0],'satin')
   }
   const x=side*(size*.5-.414)
   panel(x,3.547,.234,.158,.135,.053,trim)
   panel(x,3.548,.268,.096,.071,.038,0xfff6d4,lit)
   panel(x,3.648,.265,.218,.044,.122,lip,'metal')
  }
 }
 if(!main){
  if(i===2)for(let j=0;j<10;j++){
   panel(-size*.369+j*.166,1.621,.17,.084,3.124,.219,j%2?0x815f46:0x946b48)
  }
  return
 }
 // Cantilevered service catwalk and grated lip. A double railing sits
 // above a continuous toe-board. Glazing remains visible behind it.
 const span=Math.min(size-.566,8.24)
 if(c.id==='life'||c.id==='earth'){
  panel(0,-.078,.496,span,.125,1.019,0x869096)
  panel(0,-.113,1.012,span,.181,.089,trim)
  panel(0,-.064,1.05,span,.028,.049,aluminium)
  const stops=Math.ceil(span/1.336)
  for(let k=0;k<=stops;k++){
   const x=span*(k/stops-.5)
   panel(x,.485,.959,.05,1.062,.061,trim,'metal')
   panel(x,.014,.959,.115,.071,.096,lip,'metal')
   if(k%2===0||k===stops)b.tube(face,[x,-.564,.157],[x,-.107,.924],.039,lip,'metal',8)
  }
  for(const y of [.251,.493,.747,.992]){
   b.tube(face,[-span*.5,y,.959],[span*.5,y,.959],y>.89?.034:.014,aluminium,'metal',8)
   for(const k of [-1,1])b.tube(face,[k*span*.5,y,.126],[k*span*.5,y,.959],y>.89?.034:.014,aluminium,'metal',8)
  }
 }
 if(c.id==='earth'){
  // Radiating sensor shield and three-cup instrument above the terrace.
  const x=-span*.412
  b.post(face,x,.733,.018,2.093,.037,aluminium,'metal',8)
  b.post(face,x,.733,.021,.163,.104,trim,'metal',8)
  panel(x+.127,1.215,.734,.264,.372,.161,0xe9e8da)
  panel(x+.127,1.26,.822,.149,.079,.012,trim)
  for(let m=0;m<7;m++)b.post(face,x,.733,1.512+.049*m,1.531+.049*m,.126,aluminium,'satin',10,.81)
  for(const s of [-1,1])b.tube(face,[x,1.299,.735],[x+.447*s,.042,.733],.013,steel,'metal',8)
  const cups=part(face,x,2.063,.733);cups.userData.moving=true
  for(let j=0;j<3;j++){
   const a=pi*2*j/3,dx=sin(a)*.177,dz=cos(a)*.177
   b.tube(cups,[0,0,0],[dx,0,dz],.011,aluminium,'metal',8)
   b.ball(cups,[dx,0,dz],[.058,.059,.076],trim,[0,a,0],'dull')
  }
  return t=>{cups.rotation.y=t*1.417}
 }
 if(c.id==='life')for(const sign of [-1,1]){
  const x=sign*span*.313
  panel(x,.214,.489,1.869,.429,.53,0x837159)
  panel(x,.424,.489,1.921,.072,.57,trim)
  panel(x,.472,.489,1.822,.054,.477,0x3a342c)
  for(let k=-6;k<=6;k++){
   const h=.148+.121*(1+cos(7.17*k*sign))
   b.ball(face,[x+k*.132,.483+.232*h,.477+.081*sin(k)],[.152,h,.172],k%2?0x3f6b39:0x6b8841,[0,0,sin(k)*.37],'dull')
  }
 }
}

export function serviceRoof(g,b,c,lit){
 const [w,l]=c.size
 const side=c.id==='power'||c.id==='life'?-1:1
 // Sealed cable chase with soft contact strips and raised deck seams.
 const seam=0x666f76
 for(let i=-4;i<=4;i++)b.box(g,[w*.099*i,3.859,0],[.023,.012,l-.166],seam)
 for(let k=-2;k<=2;k++)b.box(g,[0,3.86,l*k*.159],[w-.18,.012,.023],seam)
 for(const sign of [-1,1]){
  b.box(g,[sign*(w*.5-.381),3.916,0],[.127,.118,l-.46],matte)
  b.box(g,[sign*(w*.5-.381),3.981,0],[.131,.02,l-.464],lip)
  for(const iz of [-1,1]){
   const x=sign*(w*.5-.336),z=iz*(l*.5-.343)
   b.post(g,x,z,3.841,4.169,.077,trim,'metal',8)
   b.post(g,x,z,4.149,4.253,.048,aluminium,'metal',8)
   b.post(g,x,z,4.254,4.309,.04,0xffb055,'satin',8)
  }
 }
 if(c.id!=='earth'){
  // Roof brackets below the cooling pack and flexible return lines.
  for(const sign of [-1,1]){
   const z=-l*.18+sign*.51
   b.box(g,[0,3.882,z],[3.276,.062,.161],matte)
  }
  const z=-l*.183
  b.box(g,[side*2.138,3.956,z],[1.094,.148,.302],trim)
  for(let i=-1;i<=1;i++)b.tube(g,[side*1.46,4.146,z+i*.126],[side*2.924,4.146,z+i*.126],.05,i===0?safety:steel,'metal',8)
  b.box(g,[side*3.079,4.094,z],[.513,.503,.792],aluminium)
  for(let k=0;k<5;k++)b.box(g,[side*3.079,4.066+k*.039,z+.408],[.351,.022,.026],matte)
  b.box(g,[side*3.079,4.286,z+.409],[.081,.037,.034],c.accent,null,lit)
 }else{
  const y=3.881
  for(const k of [-1,1])b.box(g,[k*2.746,y,-.03],[.256,.087,3.217],matte)
  b.box(g,[0,y,-1.647],[5.732,.087,.233],matte)
  b.box(g,[w*.371,4.048,-l*.31],[.82,.387,.783],aluminium)
  for(const j of [-1,0,1])b.box(g,[w*.371,4.053+.056*j,-l*.31+.399],[.641,.026,.04],matte)
  for(let j=0;j<10;j++)b.box(g,[w*.374,3.887,j*.399-1.111],[.618,.039,.308],j%3===0?lip:0xaab0ad)
 }
}
