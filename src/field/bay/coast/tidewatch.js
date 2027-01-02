// The whole harbour advances on one pausable clock. Units are metres,
// seconds and radians. Weather is a teaching scenario, never a forecast.
const {PI,cos,sin,hypot,exp}=Math
const tau=2*PI
const clamp=x=>Math.max(0,Math.min(1,x))
const damp=(a,b,dt,lag)=>a+(b-a)*(1-exp(-dt/lag))
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)}
const ramp=(a,b,v)=>smooth((v-a)/(b-a))
const oscillate=(t,a,b)=>.5-.5*cos(t*tau/a+b)
export const windPark=[[-54,-60,1.116],[-42,-123,.875],[-91,-87,.898],[57,-85,.824],[87,-91,1.034]]
export const circuit=Object.freeze({x:59,z:45.5})
export const skies=Object.freeze({
 auto:{name:'自然变化'},calm:{name:'晴海',speed:2.6},
 gust:{name:'强风',speed:13.4},snow:{name:'风雪',speed:10.8}
})
export const bearings=Object.freeze({west:'西北风',east:'东北风'})
export function launchTrack(angle){
 const s=sin(angle),c=cos(angle)
 const vx=circuit.x*c,vz=-circuit.z*s,r=hypot(vx,vz)
 return {x:circuit.x*s,z:circuit.z*c,dx:vx/r,dz:vz/r,yaw:Math.atan2(vx,vz),radius:r}
}
// The bridge shuttle always occupies the eastern service lane. A dwell at
// both ends keeps acceleration continuous when it exchanges its payload.
export function shuttleTrack(t){
 const u=(t+4.7)%32
 const outward=u<16,k=u%16
 const run=ramp(1,14.5,k)
 return {x:1.088,z:11.98+24.84*(outward?run:1-run),moving:k>1&&k<14.5,outward}
}
export function flightTrack(t){
 const a=t*tau/31-.32,c=cos(a),s=sin(a)
 const x=s*28.3,z=20.4+7.65*c,y=14.65+1.65*sin(2*a+.43)+1.05*c
 return {x,y,z,yaw:Math.atan2(28.3*c,-7.7*s),bank:-.168+.11*cos(2*a),pitch:.083+.064*cos(2*a+.43)}
}
export const relayRadius=8.59
export const relayDeck=Object.freeze({rail:9.76,floor:7.15,guide:.674,carrier:1.81,saddle:.2785,stroke:.52})
export function relayTrack(t){
 // Travel for 4.2 seconds. Only move the lift after the trolley has stopped.
 const u=(t%42+42)%42,n=Math.floor(u/7),k=u-n*7
 const angle=(n-.5+ramp(0,4.2,k))*tau/6
 const drop=relayDeck.stroke*(ramp(4.31,5.16,k)-ramp(5.94,6.82,k))
 return {angle,drop,station:n%2,contact:ramp(.47,.518,drop)}
}
export function createWatch(){
 const angle=-.241
 return {t:0,mode:'auto',setpoint:7.7,bearing:'west',wind:7.7,windYaw:.755,windX:sin(.755),windZ:cos(.755),
  shaft:0,mix:.8,mixGoal:.8,stirAngle:0,
  rotor:0,output:.218,spin:7.3,cups:0,sea:.46,cloud:.18,snow:0,driftX:0,driftZ:0,
  launch:launchTrack(angle),angle,speed:6.41,flight:flightTrack(0),rover:shuttleTrack(0),
  cable:.64,hoisting:false}
}
export function setWatch(w,key){
 if(Object.hasOwn(skies,key))w.mode=key
 else if(Object.hasOwn(bearings,key))w.bearing=key
}
export function setSpeed(w,speed){
 if(Number.isFinite(speed)){
  w.mode='manual';w.setpoint=Math.min(14,Math.max(2,speed))
 }
}
// A stopped demonstration can be stepped to a new steady state without
// changing the ship's position, the recorded samples or the clock.
export function equilibrate(w){
 w.spin=w.wind=w.mode==='manual'?w.setpoint:skies[w.mode].speed??7.7
 w.windYaw=w.bearing==='west'?.755:-.755
 w.windX=sin(w.windYaw);w.windZ=cos(w.windYaw)
 w.sea=ramp(2,14,w.wind);w.snow=Number(w.mode==='snow')
 w.cloud=w.snow||.67*ramp(5.2,14,w.wind)
 w.output=clamp((w.spin**3-2.5**3)/(12**3-2.5**3))
 w.hoisting=w.wind>10.7;w.cable=w.hoisting?.058:.681
}
function evolve(w,dt){
 w.t+=dt
 const t=w.t,p=t%42
 // A front crosses the bay before the waves have time to build. The
 // rotor has inertia. The swell subsides after the cups slow down.
 const front=ramp(2,12,p)-ramp(16,27,p)
 const base=w.mode==='manual'?w.setpoint:skies[w.mode].speed??(7.59+5.38*front-4.46*(ramp(24,31,p)-ramp(33,42,p)))
 w.wind=damp(w.wind,w.mode==='manual'?base:base*(1+.056*sin(t*1.47)+.062*sin(t*.68)),dt,.91)
 w.windYaw=damp(w.windYaw,w.bearing==='west'?.755:-.755,dt,1.6)
 const dir=w.windYaw+.093*sin(.387*t)+.063*sin(.79*t)
 w.windX=sin(dir);w.windZ=cos(dir)
 w.spin=damp(w.spin,w.wind,dt,1.92)
 w.rotor+=dt*(.131+.108*w.spin)
 w.shaft+=dt*(.431+w.spin*.29)
 w.mix=damp(w.mix,w.mixGoal,dt,.897)
 w.stirAngle+=dt*(.64+6.45*w.mix)
 w.cups+=dt*(.16+.381*w.wind)
 w.output=clamp((w.spin**3-2.5**3)/(12**3-2.5**3))
 w.sea=damp(w.sea,ramp(2,14,w.wind),dt,3.16)
 w.cloud=damp(w.cloud,w.mode==='snow'?1:.67*ramp(5.2,14,w.wind),dt,2.31)
 w.snow=damp(w.snow,w.mode==='snow'?1:0,dt,1.21)
 w.driftX+=dt*w.wind*w.windX;w.driftZ+=dt*w.wind*w.windZ
 // A change of heading never teleports the wave field. Only its texture
 // transport and the passive anemometer change direction immediately.
 w.speed=damp(w.speed,7.41-2.13*w.sea,dt,2.44)
 w.angle=(w.angle+dt*w.speed/w.launch.radius)%tau
 w.launch=launchTrack(w.angle)
 w.flight=flightTrack(t);w.rover=shuttleTrack(t)
 if(w.wind>10.7)w.hoisting=true
 if(w.wind<8.72)w.hoisting=false
 const goal=w.hoisting?.058:.51+.313*oscillate(t,14.6,.91)
 w.cable+=Math.sign(goal-w.cable)*Math.min(Math.abs(goal-w.cable),.185*dt)
}
export function advanceWatch(w,dt){
 // Bounded substeps keep slow classroom screens and high-refresh tablets
 // in sync. The caller passes *simulation* time, never elapsed tab time.
 if(!Number.isFinite(dt)||dt<=0)return w
 const steps=Math.ceil(dt*40)
 for(let i=0;i<steps;i++)evolve(w,dt/steps)
 return w
}
// Ocean displacement shared by the CPU hull probes and the fjord vertex
// program. The wave-measurement patch replaces this surface near its staff.
export function surfaceHeight(x,z,t,sea=0){
 const ripple=.056*sin(x*.49+z*.77+t*1.12)+.034*sin(z*1.81-x*.342+t*1.3)+.024*cos(x*1.87-z*.4-t*.88)
 return ripple*(.78+.69*sea)+sea*(.19*sin(.479*x+.19*z-t*1.72)+.064*sin(.34*z-.21*x+t*1.01))
}
export function crank(a){
 const x=.45*cos(a),y=.45*sin(a)
 return {x,y,dx:Math.sqrt(2.17**2-y*y),angle:Math.asin(-y/2.17)}
}
export function launchPose(w){
 const {x,z,dx,dz,yaw}=w.launch
 const probe=(along,across)=>surfaceHeight(x+dx*along+dz*across,z+dz*along-dx*across,w.t,w.sea)
 const nose=probe(2.55,0),stern=probe(-2.55,0)
 return {x,z,y:.047+(nose+stern+probe(0,0))/3,yaw,
  pitch:-.034-(nose-stern)*.143,roll:-.054+(probe(0,1)-probe(0,-1))*.284}
}
