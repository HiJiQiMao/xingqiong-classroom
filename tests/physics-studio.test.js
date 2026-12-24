import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {heatState,equalHeat} from '../src/library/rigs/laws.js'
import {rulerState,bendingMode} from '../src/library/rigs/acoustics.js'
import {samplePlan} from '../src/library/listening.js'
import {guides} from '../src/library/prompts.js'
import {models} from '../src/library/models.js'
import {increment,snapTo} from '../src/library/parameters.js'
import {plateNames} from '../src/library/registry.js'
const same=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,`${a} ≠ ${b}`)
let draw
runInNewContext(readFileSync('public/subjects/physics.js','utf8'),{window:{OrbitSubject(k,rows,d){assert.equal(k,'physics');assert.equal(rows.length,111);draw=d}}})
const controls=[27,29,30,31,32,1,16,17,18,20,21,68,80,81,82,83,84,19,23,24,25,26,66,70,71,107,33,34,65,67,69,76,77,88,91,104,106,2,22,72,73,74,75,86,87,103,105,0,3,4,5,6,7,8,9,10,11,12,13,14,15,28,39,40,41,42,89,90,99,100,101,110]
test('实验刻度 · 71 kPa 到 70 kPa 和 99 ℃ 到沸腾都只差一格',()=>{
 for(let j=0;j<=40;j++){
  const a=heatState(0,j/40);same(a.temperature,90);same(a.pressure,100-j);assert.equal(a.boiling,j>=30)
 }
 for(let j=0;j<=110;j++){
  const b=heatState(7,j/110);same(b.temperature,Math.min(100,20+j));same(b.pressure,101.3);assert.equal(b.boiling,j>=80)
 }
 same(increment({id:'physics-0'}),1/40);same(increment({id:'physics-7'}),1/110)
})
test('热学 · 冰水共存不升温，熔化结束才升温，第二杯温升为第一杯的两倍',()=>{
 for(let j=0;j<=200;j++){
  const {liquid,phase,temperature}=heatState(6,j/200)
  if(j<50){assert.ok(temperature<0);same(liquid,0)}
  else if(j>150){assert.ok(temperature>0);same(liquid,1)}
  else {same(temperature,0);same(liquid,(j-50)/100);if(j>50&&j<150)assert.equal(phase,'冰水共存')}
 }
 for(let j=0;j<=84;j++){const {energy,oil,water}=equalHeat(j/84);same(energy,j);same(water*4.2,j);same(oil,2*water)}
})
test('声学 · 模型振幅不随长度变，试听频率和画面比例相同，真空不产生振荡器',()=>{
 same(bendingMode(0),0);same(bendingMode(1),1);assert.ok(bendingMode(1e-4)<2e-8)
 assert.deepEqual(samplePlan(3,0),[])
 const full=samplePlan(3,1),thin=samplePlan(3,.35)
 assert.equal(full.length,30)
 for(const [j,[time,freq,amplitude,duration]]of full.entries()){
  same(thin[j][0],time);same(thin[j][1],freq);same(thin[j][2],.35*amplitude);assert.ok(time+duration<2.06)
 }
 for(let j=0;j<=150;j++){
  const t=j/150,{length,ratio,frequency,deflection}=rulerState(t)
  same(length,10+j/10);same(frequency,660*ratio);same(ratio*length*length,100);same(deflection,.723)
  same(samplePlan(4,t)[0][1],frequency);same(rulerState(t,Math.PI/(15*ratio)).deflection,-deflection)
 }
})
test('物理 · 图解可操作，素材可加载，实验台预设可精确达到',()=>{
 for(const index of controls){
  const id='physics-'+index,c={id,group:'physics',index}
  const surface=draw.surface(index);assert.ok(surface?.description&&typeof surface.at==='function',id)
  for(const file of plateNames('physics',draw,index))assert.ok(readFileSync(`public/covers/${file}.webp`).length>1200)
  if(!models[id])continue
  assert.ok(guides[id].reason.length>10);for(const [v]of guides[id].stops)same(snapTo(c,v),v)
 }
 const deg=draw.surface(5);same(deg.at(341,356,0,true),.1)
 const pair=draw.surface(39);same(pair.at(313,287.5,0,true),.5);same(pair.at(740,223,0,true),.5)
})
import {eyePaths} from '../src/library/rigs/vision.js'
import {boundary,columnHeight,filmMeasure} from '../src/library/rigs/matter.js'
import {emission,slitPattern,spectrum} from '../src/library/rigs/photons.js'
test('眼球剖面 · 焦点随补偿程度移向视网膜，光斑持续收窄，光线止于内壁',()=>{
 let last=0,blur=1
 for(let k=0;k<=100;k++){
  const {focus,endpoint,eye,retina,gain}=eyePaths(k/100)
  assert.ok(focus>last);last=focus
  for(const h of [-.126,0,.126]){
   const [x,y]=endpoint(h);same(Math.hypot(x,y),retina)
   same((y-h*gain)/(x-eye),-h*gain/(focus-eye))
  }
  const next=Math.abs(endpoint(.126)[1]);assert.ok(next<blur);blur=next
  if(k===100){same(focus,retina);same(blur,0)}
 }
})
test('双缝 · 可见光每纳米一格。中央及邻近亮纹中点暗，亮纹中心等距',()=>{
 for(let k=0;k<=300;k++){
  const {wavelength,spacing,light}=slitPattern(k/300)
  same(wavelength,400+k);same(spacing,2e-3*wavelength);assert.ok(spectrum(wavelength).toArray().every(x=>x>=0&&x<=1))
  for(let j=-5;j<=5;j++){same(light(spacing*j),1);same(light(spacing*(j+.5)),0)}
 }
})
test('光电效应 · 未发射的光子能量没有对应的初动能，阈值右侧增加的能量全部计入最大初动能',()=>{
 for(let k=0;k<=400;k++){
  const {photon,work,kinetic,speed}=emission(k/400);same(photon,1+k/100)
  if(k<100){assert.equal(kinetic,null);same(speed,0)}else{same(kinetic+work,photon);same(speed**2,kinetic)}
 }
})
test('流体 · 汞柱示数与气压成正比，油膜实际轮廓面积和放大图体积可按几何量复核',()=>{
 let shapeArea=0
 for(let j=0;j<192;j++)shapeArea+=Math.sin(Math.PI/96)*boundary(Math.PI*j/96)*boundary(Math.PI*(j+1)/96)/2
 same(shapeArea,Math.PI)
 for(let k=0;k<=200;k++){
  const {height,pressure}=columnHeight(k/200);same(height,pressure*760)
  const {area,radius,thickness}=filmMeasure(k/200)
  same(radius**2*shapeArea,area);same(area*100*thickness/1e6,.01)
 }
})
import {floatProfile,wetDepth} from '../src/library/rigs/fluids.js'
test('密度计 · 用玻璃泡轮廓积分，检验 401 个浸入深度与密度乘积守恒，刻线间距逐渐减小',()=>{
 const [r,shoulder]=floatProfile.at(-1),area=Math.PI*r*r
 let bulb=0
 for(let j=1;j<floatProfile.length;j++){
  const [a,y]=floatProfile[j-1],[b,z]=floatProfile[j]
  bulb+=Math.PI*(b*b+a*b+a*a)*(z-y)/3
 }
 const force=800*(bulb+area*(wetDepth(800)-shoulder))
 let gap=Infinity
 for(let rho=800;rho<=1200;rho++){
  const depth=wetDepth(rho);assert.ok(depth>shoulder)
  same((bulb+area*(depth-shoulder))*rho,force)
  if(rho>800){const next=wetDepth(rho-1)-depth;assert.ok(next>0&&next<gap);gap=next}
 }
})
