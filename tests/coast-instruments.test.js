import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {centers} from '../src/field/bay/coast/plan.js'
import {desks,newDesk,induction,crystalBalance,crankStep,turn,simulate,moveCamera,resetCamera} from '../src/field/bay/coast/instruments.js'
import {survey,west,north,rainProfile,waterline} from '../src/field/bay/coast/relief-grid.js'
import {inFocus,optics,objectives} from '../src/field/bay/coast/micro-optics.js'
import {bedHeight} from '../src/field/bay/coast/ecotone.js'
import {frontage} from '../src/field/bay/coast/fabric.js'

const close=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<t,a+' != '+b)
const step=(s,frames=121)=>{let busy;for(let i=0;i<frames;i++)busy=simulate(s,1/60);return busy}
test('研究中心 · 四台仪器互不串值，场景与中心课程编号一致',()=>{
 assert.equal(Object.keys(desks).length,4)
 for(const [id,o]of Object.entries(desks)){
  const center=centers.find(c=>c.id===id)
  assert.ok(center.sites.includes(o.entry))
  assert.equal([0,1,2,3].filter(i=>frontage(center,i)).length,1)
  const a=newDesk(id),b=newDesk(id)
  moveCamera(a,18,30,14)
  assert.notEqual(a.yaw,b.yaw)
  for(const key of ['yaw','pitch','zoom'])assert.ok(Number.isFinite(a[key]))
  resetCamera(a);assert.deepEqual(a,b)
 }
})
test('发电机 · 同一相位反转电动势变号，开路仍有读数，功率归零',()=>{
 for(let n=0;n<=120;n++){
  const phase=n*turn/120
  const cw=induction(phase,turn,true),ccw=induction(phase,-turn,true)
  const open=induction(phase,turn,false)
  close(cw.power,ccw.power);close(cw.emf,-ccw.emf)
  close(cw.emf,open.emf);close(open.power,0)
  close(cw.power+cw.flux**2,1)
  close(induction(phase+Math.PI,turn,true).emf,-cw.emf)
 }
 const s=newDesk('power');s.theta=0;s.grabAngle=Math.PI-.01
 crankStep(s,-Math.PI+.01,.018)
 close(s.theta,.02);assert.ok(s.omega>0)
 assert.equal(step(s),false)
 assert.equal(s.emf,0);assert.equal(s.needle,0);assert.equal(s.glow,0)
})
test('结晶台 · 降温回温可逆，份数守恒，动画到达端点后休眠',()=>{
 const s=newDesk('chem')
 for(let t=0;t<=100;t++){
  const {solid,dissolved,capacity}=crystalBalance(t/100)
  close(solid+dissolved,100)
  close(dissolved,capacity)
  close(solid,t*.6)
 }
 for(const direction of [1,-1]){
  s.growth=direction
  assert.equal(step(s,670),false)
  close(s.settled,direction===1?1:0)
  close(s.cool,s.settled)
  assert.equal(s.growth,0)
 }
})
test('地理沙盘 · 在真实导出的三角网内逐面核对探针高度与雪峰高程',async()=>{
 const bytes=readFileSync('public/covers/coast-relief.glb')
 const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
 const g=scene.getObjectByName('Relief').geometry,p=g.attributes.position
 const grid=survey(p,g.index)
 close(grid.altitude(waterline),0);close(grid.altitude(grid.peak),3000)
 assert.equal(g.index.count,122*72*6)
 for(let i=0;i<g.index.count;i+=3){
  const [a,b,c]=[0,1,2].map(n=>g.index.getX(i+n))
  const at=axis=>p[axis](a)*.205+p[axis](b)*.334+p[axis](c)*.461
  close(grid.height(at('getX'),at('getZ')),at('getY'),.000001)
 }
 for(const x of [-west,west])for(const z of [-north,north])assert.ok(Number.isFinite(grid.height(x,z)))
})
test('迎风降雨 · 风向反转后相同位置转为背风，低水汽不降雨，暂停冻结',()=>{
 for(const side of [-1,1]){
  const a=rainProfile(side,78,-.2*side,0),b=rainProfile(-side,78,-.2*side,0)
  assert.equal(a.flank,'迎风坡');assert.equal(b.flank,'背风坡')
  assert.ok(a.wet>b.wet);assert.equal(a.rainfall,'较强')
  assert.equal(rainProfile(side,0,-.2*side,0).rainfall,'无雨')
 }
 const s=newDesk('earth');s.wind=-1;s.weather=false
 assert.equal(step(s),false);close(s.vane,Math.PI);close(s.breeze,0)
 s.weather=true;step(s);assert.ok(s.breeze>0)
})
test('显微镜 · 光学倍率独立于数码缩放，定位与调焦可复现，物镜转到光轴',()=>{
 const s=newDesk('life')
 for(const lens of [0,1,2,0,2,1]){
  s.objective=lens;s.focus=inFocus[lens];s.open=!s.open
  assert.equal(step(s),false)
  const m=optics(s)
  assert.equal(m.quality,'清晰')
  close(s.opening,Number(s.open));close(m.power,objectives[lens]*10)
  close(Math.cos(s.ring-lens*turn/3),1)
  s.micro=true;moveCamera(s,1,1,1.7)
  assert.ok(optics(s).span<m.span);assert.equal(optics(s).power,m.power)
  resetCamera(s);close(s.fieldX,0);close(s.fieldY,0);close(optics(s).span,m.span)
  s.focus=4;s.reduced=true;simulate(s,.01);assert.equal(optics(s).quality,'失焦');s.reduced=false
 }
})
test('岸边 · 植被落点取实际岩床各三角面，无双线性插值悬空',()=>{
 const bed=new T.PlaneGeometry(2,2,1,1)
 bed.rotateX(-Math.PI/2)
 const p=bed.attributes.position
 for(let i=0;i<4;i++)p.setY(i,[0,2,3,1][i])
 const height=bedHeight(bed)
 close(height(-1,-1),0);close(height(1,1),1);close(height(0,0),2.5)
 close(height(.5,.5),1.75);close(height(-.5,-.5),1.25)
 bed.dispose()
})
