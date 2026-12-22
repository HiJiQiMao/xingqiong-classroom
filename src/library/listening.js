// These are short, optional listening examples, not calibrated measurements.
// No audio context, timer or oscillator exists until the teacher taps 试听.
export function samplePlan(index,t){
 const tones=[]
 if(index===3&&t>0){
  for(let j=0;j<10;j++){
   const at=.018+j*Math.PI/17,base=j%2?938:811
   for(const [ratio,level,decay] of [[1,.038,.335],[1.54,.017,.188],[2.67,.009,.098]])tones.push([at,base*ratio,level*t,decay])
  }
 }else if(index===4){
  const hz=660*(10/(10+15*t))**2
  // The second bending mode of a free cantilever is well above one octave.
  tones.push([.018,hz,.087,1.99],[.018,hz*6.267,.006,.373])
 }
 return tones
}
export function playSample(index,t,end,fail){
 const tones=samplePlan(index,t)
 let context,timer,disposed=false
 function release(){
  if(disposed)return
  disposed=true;clearTimeout(timer)
  if(context&&context.state!=='closed')context.close().catch(()=>{})
 }
 function failed(){if(!disposed){release();fail()}}
 try{
  if(tones.length){
   const Ctx=window.AudioContext||window.webkitAudioContext
   context=new Ctx()
   if(context.state==='suspended')context.resume().catch(failed)
   const start=context.currentTime
   for(const [at,hz,gain,duration] of tones){
    const osc=context.createOscillator(),volume=context.createGain(),time=start+at
    osc.frequency.value=hz;osc.connect(volume);volume.connect(context.destination)
    volume.gain.setValueAtTime(0,time);volume.gain.linearRampToValueAtTime(gain,time+.007)
    volume.gain.exponentialRampToValueAtTime(.000007,time+duration)
    osc.start(time);osc.stop(time+duration+.003)
   }
  }
  timer=setTimeout(()=>{if(!disposed){release();end()}},2060)
 }catch{queueMicrotask(failed)}
 return release
}
