// Slider–crank linkage. Angle 0 is top dead centre, measured clockwise as viewed head-on.
export function engineState(t,r=.67,length=2.23,axis=-1.66){
 const angle=t*4*Math.PI,x=r*Math.sin(angle),pin=axis+r*Math.cos(angle)
 const piston=pin+Math.sqrt(length*length-x*x)
 const stage=Math.min(3,Math.floor(t*4)),sub=t*4-stage
 const lift=Math.sin(Math.PI*sub)
 return {angle,stage,sub,x,pin,piston,axis,r,length,liftIn:stage===0?lift:0,liftOut:stage===3?lift:0,
  name:['吸气','压缩','做功','排气'][stage],down:stage%2===0}
}
// Air is treated as a calorically perfect gas. The adiabatic curve assumes a reversible change.
export function gasState(t,isothermal){
 const fraction=isothermal?(1+4*t)/5:1-t*155/297
 const volume=5*fraction,kelvin=isothermal?300:300*fraction**(-.4),pressure=40*kelvin/300/fraction
 return {fraction,volume,kelvin,pressure}
}
export function reflect(u){const d=(u%2+2)%2;return d<1?d:2-d}
export function fluxState(t){const a=t*2*Math.PI;return {voltage:10*Math.sin(a),flux:Math.cos(a),angle:360*t}}
// Relative charge is a dimensionless control. Deflection illustrates symmetry only.
export function leafState(t){
 const charge=Math.round(200*t)-100,rad=Math.abs(charge)/100
 return {charge,rad,angle:Math.round(rad*360/Math.PI),sign:charge>0?'＋':charge<0?'−':''}
}
export function contactState(index,t){
 const relay=index===62,closed=relay?t>=.6:t<=.4
 return {closed,lit:relay?closed:!closed,current:relay?100*t:null,tilt:closed?0:.168}
}
// The two displayed traces have different units. I is converted to milliamperes for the screen.
export function chargingState(t){
 const seconds=5*t,volts=6,ohms=1000,farads=.001,tau=ohms*farads
 const drop=volts*Math.exp(-seconds/tau),u=volts-drop,i=1000*drop/ohms
 return {seconds,tau,u,i,fraction:u/volts,charge:u*farads,energy:farads*u*u/2}
}
// The phase-change progress coordinates are teaching intervals. A given
// horizontal span does not imply a particular quantity of energy or time.
export function heatState(index,t){
 const decompress=index===0,melting=index===6,temperature=decompress?90:melting?Math.min(0,40*t-10)+Math.max(0,40*t-30):Math.min(100,20+110*t)
 const pressure=decompress?100-40*t:101.3,liquid=melting?Math.max(0,Math.min(1,2*t-.5)):1
 const boiling=decompress?pressure<=70:!melting&&t>=8/11
 const phase=melting?(liquid===0?'冰':liquid===1?'液态水':'冰水共存'):boiling?'持续沸腾':decompress?'尚未沸腾':'水温上升'
 return {temperature,pressure,liquid,boiling,phase}
}
export function equalHeat(t){const energy=84*t;return {energy,water:energy/4.2,oil:energy/2.1}}
