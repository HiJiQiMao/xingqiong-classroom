// A short, regular deep-water wave in the buoy teaching area. The marker
// uses the same phase and sign as the surface shader, even while scrubbing.
export const mooring={x:46.4,z:7.2,dx:.6,dz:.8}
export const waveView={id:'buoy',name:'海面测浪浮标',eye:[52.94,2.814,13.65],look:[mooring.x+.32,1.334,mooring.z-.24],fov:37.5}
export const cycle=Math.PI*2
export const newWave=reduced=>({active:false,phase:0,amplitude:.42,period:3.6,running:!reduced,scale:true})
export const waveNumber=period=>cycle*cycle/(9.8*period*period)
export function sampleWave(s,x=mooring.x,z=mooring.z){
 const dot=(x-mooring.x)*mooring.dx+(z-mooring.z)*mooring.dz
 const k=waveNumber(s.period),phase=cycle*s.phase-dot*k
 const rise=s.amplitude*Math.cos(phase)
 const height=s.amplitude*Math.sin(phase)
 return {height,speed:rise*cycle/s.period,span:2*s.amplitude,
  nx:mooring.dx*k*rise,nz:mooring.dz*k*rise}
}
export function waveControl(s,key,value){
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 if(key==='run')s.running=!s.running
 else if(key==='ruler')s.scale=!s.scale
 else if(key==='amplitude'&&Number.isFinite(value))s.amplitude=clamp(value,0,55)/100
 else if(key==='period'&&Number.isFinite(value))s.period=clamp(value,26,56)/10
 else if(key==='reset')Object.assign(s,{running:false,phase:0,amplitude:.42,period:3.6,scale:true})
 else if(['crest','trough','phase','step'].includes(key)){
  s.running=false
  if(key==='phase'&&Number.isFinite(value))s.phase=clamp(value,0,1)
  if(key==='step')s.phase=(s.phase+.125)%1
  if(key==='crest')s.phase=.25
  if(key==='trough')s.phase=.75
 }
}
export function progressWave(s,dt){
 if(s.active&&s.running)s.phase=(s.phase+dt/s.period)%1
}
