import {clamp} from './plan.js'

// Geographic coordinates on the physical model. The vertical exaggeration
// is deliberate. Zero is the blue waterline, 3 km is the summit.
export const west=.871,north=.471,waterline=.188
export function survey(positions,indices,nx=122,nz=72){
 const columns=nx+1,rows=nz+1
 const ys=new Float32Array(columns*rows).fill(NaN)
 const index=new Uint16Array(positions.count)
 const diagonal=new Uint8Array(columns*rows)
 const ridge=new Float32Array(rows)
 const u=x=>clamp((.5+x/(west*2))*nx,0,nx)
 const v=z=>clamp((.5+z/(north*2))*nz,0,nz)
 let peak=waterline
 for(let n=0;n<positions.count;n++){
  const x=Math.round(u(positions.getX(n))),z=Math.round(v(positions.getZ(n)))
  const i=x+z*columns
  index[n]=i
  ys[i]=positions.getY(n)
  peak=Math.max(peak,ys[i])
 }
 if(ys.some(y=>!Number.isFinite(y))||peak<=waterline)throw Error('山体高程网格不完整')
 // The artist triangulates each cell in one of two directions. A bilinear
 // approximation would let the rain and probe clip into sharp rock faces.
 for(let n=0;n<indices.count;n+=3){
  const a=index[indices.getX(n)],b=index[indices.getX(n+1)],c=index[indices.getX(n+2)]
  const i=Math.min(a,b,c)
  if(Math.max(a,b,c)-i===columns+1)diagonal[i]=1
 }
 for(let j=0;j<rows;j++){
  let top=0
  for(let i=1;i<columns;i++)if(ys[j*columns+i]>ys[j*columns+top])top=i
  ridge[j]=west*(2*top/nx-1)
 }
 function height(x,z){
  const fx=u(x),fz=v(z)
  const i=Math.min(nx-1,Math.floor(fx)),j=Math.min(nz-1,Math.floor(fz)),k=j*columns+i
  const dx=fx-i,dz=fz-j
  const a=ys[k],b=ys[k+1],c=ys[k+columns],d=ys[k+columns+1]
  if(diagonal[k])return dx>dz?a+(b-a)*dx+(d-b)*dz:a+(c-a)*dz+(d-c)*dx
  return dx+dz<1?a+(b-a)*dx+(c-a)*dz:d+(b-d)*(1-dz)+(c-d)*(1-dx)
 }
 function crest(z){
  const f=v(z),i=Math.min(nz-1,Math.floor(f))
  return ridge[i]+(ridge[i+1]-ridge[i])*(f-i)
 }
 const altitude=y=>Math.round(3000*clamp((y-waterline)/(peak-waterline)))
 return {height,crest,altitude,peak}
}

// Illustrative rain shadow, no weather forecast. Humidity is a relative
// moisture supply, with saturation thresholds chosen for this model.
export function rainProfile(direction,supply,x,crest){
 const delta=(x-crest)*(direction===-1?-1:1)
 const strength=clamp((supply-22)/78)
 const cloud=clamp((supply-9)/64)
 const flank=Math.abs(delta)<.047?'山脊':delta<0?'迎风坡':'背风坡'
 const arrival=Math.exp(-(((delta+.198)/.201)**2))
 const wet=strength*arrival
 const rainfall=wet>.54?'较强':wet>.19?'中等':wet>.035?'微弱':'无雨'
 return {strength,cloud,flank,wet,rainfall}
}
