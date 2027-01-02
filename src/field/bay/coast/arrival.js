import {clamp} from './plan.js'

// A continuous approach, not a camera pointed at a screen. Keep the boat
// above the transport at the start, then fly over the rail, turn towards
// the transparent power hall and climb back along the shore.
const keyframes=[
 [0,  11,19.6,96, 0,3.13,12,38],
 [1.03, 5.8,13.05,79, 1.6,3.64,13.1,37.1],
 [2.03, 1.17,9.81,55, -1.07,5.86,10.6,37.9],
 [3.42,-5.47,7.82,32.5, -11.55,5.78,12.3,40.7],
 [4.91,-13.51,6.08,21.7, -17.08,5.44,13.4,41.2],
 [7.35,-18.23,5.54,19.69,-17.41,5.21,12.66,41.7],
 [9.3,-23.73,6.76,21.43,-16.77,5.34,12.31,41.9],
 [11.6,-24.44,15.71,56.93,-7.99,6.34,5.6,39.82],
 [14.65,5.2,16.4,89,0,3.74,1,36.7]
]
export const debutDuration=keyframes.at(-1)[0]
export function approachBay(t,aspect,base){
 // Nonuniform cubic Hermite interpolation with a resting final key.
 const keys=keyframes,N=keys.length-1
 const k=Math.max(1,keys.findIndex((p,i)=>i&&p[0]>=t))
 if(t>=debutDuration)return base
 const p=keys[k-1],q=keys[k],a=keys[Math.max(0,k-2)],b=keys[Math.min(N,k+1)]
 const span=q[0]-p[0],u=clamp((t-p[0])/span)
 const v=[]
 for(let j=1;j<p.length;j++){
  const m0=(q[j]-a[j])/(q[0]-a[0])*span
  const m1=k===N?0:(b[j]-p[j])/(b[0]-p[0])*span
  v.push((1+2*u)*(1-u)**2*p[j]+u*(1-u)**2*m0+u*u*(3-2*u)*q[j]+u*u*(u-1)*m1)
 }
 const eye=v.slice(0,3),look=v.slice(3,6)
 const fit=clamp((1.624-.41*Math.sin(Math.PI*clamp(t/debutDuration)))/aspect,1,3.7)
 const dist=Math.min(1.88,Math.sqrt(fit))
 for(let j=0;j<3;j++)eye[j]=look[j]+(eye[j]-look[j])*dist
 const fov=clamp(2*Math.atan(Math.tan(v[6]*Math.PI/360)*fit/dist)*180/Math.PI,22,91)
 return {eye,look,fov}
}
