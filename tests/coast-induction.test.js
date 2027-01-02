import test from 'node:test'
import assert from 'node:assert/strict'
import {induction,turn,newDesk,analyzeRotation,setTrace,traceAction,endTrace,simulate} from '../src/field/bay/coast/instruments.js'
const equal=(a,b)=>assert.ok(Math.abs(a-b)<1e-7, a+' != '+b)
test('alternator voltage is the negative rate of change of relative flux in normalized units',()=>{
 for(const pole of [-1,1])for(const rate of [-60,-36,0,36,60])for(let a=0;a<=360;a++){
  const theta=a*turn/360,omega=rate/60*turn,h=.00001
  const sample=t=>induction(t,omega,true,pole)
  const {flux,emf,power}=sample(theta)
  equal(flux*flux+Math.sin(theta)**2,1)
  equal(emf,(sample(theta-omega*h).flux-sample(theta+omega*h).flux)/(2*h*turn))
  equal(power,emf*emf)
  const open=induction(theta,omega,false,pole)
  equal(open.power,0);equal(open.emf,emf)
 }
})
test('readings, pole labels and direction change independently while a comparison stays fixed',()=>{
 const s=newDesk('power')
 analyzeRotation(s)
 const t=s.trace
 assert.equal(t.phase,90);equal(t.flux,0);equal(t.emf,.6);equal(t.glow,.36)
 traceAction(t,'mark')
 const saved={...t.remember}
 traceAction(t,'flip')
 equal(t.polarity,-1);equal(t.emf,-.6)
 traceAction(t,'reverse')
 equal(t.rate,-36);equal(t.emf,.6)
 traceAction(t,'phase0');equal(t.flux,-1);equal(t.emf,0)
 traceAction(t,'phase180');equal(t.flux,1);equal(t.emf,0)
 traceAction(t,'phase270');equal(t.flux,0);equal(t.emf,-.6)
 assert.deepEqual(t.remember,saved)
 traceAction(t,'load');equal(t.glow,0);equal(t.emf,-.6)
 traceAction(t,'mark');assert.equal(t.remember,null)
 setTrace(Object.assign(t,{phase:361,rate:68}))
 assert.equal(t.phase,360);assert.equal(t.rate,60)
})
test('returning from a paused analysis restores the actual rotor and camera, even after changing lens',()=>{
 const s=newDesk('power')
 Object.assign(s,{auto:true,loaded:false,rate:-23,theta:1.057,yaw:.8,zoom:1.23,pitch:.221})
 simulate(s,.05)
 const before={...s}
 analyzeRotation(s);assert.equal(s.trace.rate,-23);assert.equal(s.trace.loaded,false)
 const frozen=s.trace
 s.pitch=1.1;s.zoom=2;s.yaw=-.2;s.close=true
 traceAction(s.trace,'phase180');traceAction(s.trace,'flip');traceAction(s.trace,'reverse')
 for(let i=0;i<150;i++)assert.equal(simulate(s,.02),false)
 analyzeRotation(s)
 assert.equal(s.trace,frozen)
 endTrace(s)
 for(const k of ['theta','rate','auto','needle','emf','omega','zoom','pitch','close','yaw','glow','loaded','showField'])
  assert.equal(s[k],before[k],k)
 assert.ok(simulate(s,.05));assert.notEqual(s.theta,before.theta)
})
