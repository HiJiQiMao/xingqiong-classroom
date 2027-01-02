import assert from 'node:assert/strict'
import {test} from 'node:test'
import {newDesk,simulate,crystalBalance,moveCamera} from '../src/field/bay/coast/instruments.js'
import {brightness,angle360,opticalStep,polarReadout,openOptics,closeOptics,dragStage} from '../src/field/bay/coast/polarization.js'

test('偏光转台 · 参考晶粒每转 90° 重复，消光和最亮相隔 45°',()=>{
 for(let a=-360;a<=720;a++){
  assert.ok(Math.abs(brightness(a)-brightness(a+90))<1e-11)
  assert.equal(angle360(a),angle360(a+720))
  assert.ok(Math.abs(brightness(a)+brightness(a+45)-1)<1e-11)
  if(a%45===0)assert.equal(polarReadout(a).brightnessText,a%90?'100.0':'0.0')
 }
 for(const [a,percent]of [[0,'0.0'],[15,'25.0'],[30,'75.0'],[45,'100.0'],[60,'75.0'],[90,'0.0']])
  assert.equal(polarReadout(a).brightnessText,percent)
})
test('偏光转台 · 改变视角与自动转动均不影响结晶槽，读数与拖动跨越零度一致',()=>{
 const s=newDesk('chem')
 const before=crystalBalance(s.settled)
 s.growth=1;s.many=true;s.close=true;s.crossed=true
 openOptics(s)
 assert.equal(s.growth,0)
 s.sweep=s.polarAngle=350;s.scanning=true
 for(let i=0;i<120;i++)assert.ok(simulate(s,1/60))
 assert.equal(s.polarAngle,35)
 moveCamera(s,.5,.5,2);assert.equal(s.polarZoom,2)
 dragStage(s,Math.PI*179/180,-Math.PI*179/180,359)
 assert.equal(s.polarAngle,1)
 assert.equal(s.scanning,false)
 assert.equal(simulate(s,.033),false)
 opticalStep(s,-46);assert.equal(s.polarAngle,314)
 closeOptics(s)
 assert.equal(s.polarStage,false)
 assert.ok(s.many&&s.close&&s.crossed)
 assert.equal(s.zoom,1)
 assert.deepEqual(crystalBalance(s.settled),before)
})
