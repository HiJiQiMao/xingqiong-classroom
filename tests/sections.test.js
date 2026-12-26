import test from 'node:test'
import assert from 'node:assert/strict'
import {cubeSection,cubeStops,coneSection,cleanSlice,sectionQuestion,cutFor} from '../src/library/sections.js'
import {teachingStep} from '../src/podium/slides.js'
import {questionSpec} from '../src/podium/prediction.js'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≈ ${b}`)
test('截面 · 五次切法与教材可复核的面积、边长一致',()=>{
  assert.deepEqual(cubeStops.map(([,n,t])=>cubeSection(n,t).shape),['正方形','长方形','等边三角形','五边形','正六边形'])
  near(cubeSection(0).area,1);near(cubeSection(1).area,Math.SQRT2)
  const hex=cubeSection(2);near(hex.area,3*Math.sqrt(3)/4)
  for(const length of hex.lengths)near(length,Math.SQRT1_2)
  near(cubeSection(2,1/3).area,Math.sqrt(3)/2)
  assert.equal(cubeSection(2,1/3).sides,3)
})
test('截面 · 穿过棱、顶点时不重复计数，方向对称，正视图保持真实长度',()=>{
  for(let n=0;n<4;n++)for(let k=2;k<=98;k++){
    const c=cubeSection(n,k/100),other=cubeSection(n,1-k/100)
    assert.ok(c.sides>=3&&c.sides<=6&&c.area>0);near(c.area,other.area)
    for(const [i,pt]of c.points.entries()){
      assert.ok(pt.filter(x=>Math.abs(Math.abs(x)-.5)<1e-8).length>=2)
      near(pt.reduce((sum,v,j)=>sum+v*c.normal[j],0),c.position)
      const a=c.flat[i],b=c.flat[(i+1)%c.sides];near(c.lengths[i],Math.hypot(a[0]-b[0],a[1]-b[1]))
    }
  }
})
test('截面 · 保持灯罩原纸样半径与圆心角，高度比与面积比平方关系',()=>{
  for(const angle of [0,.5,1])for(let i=2;i<=98;i++){
    const t=i/100,c=coneSection(angle,t)
    near(c.base*2*Math.PI,c.degrees*Math.PI*8/180);near(c.height*c.height+c.base*c.base,64)
    near(c.radius/c.base,t);near(c.area/(Math.PI*c.base*c.base),t*t)
  }
})
test('截面 · 串讲数据只接受适用的课程、切法和合法位置',()=>{
  const data={tilt:3,t:.39,private:'private'},byId=new Map(['math-1','math-10','bio-1'].map(id=>[id,{id,group:id.split('-')[0]}]))
  for(const id of byId.keys()){
    const step=teachingStep({kind:'lesson',id,slice:data},byId)
    if(id==='bio-1')assert.equal(step.slice,undefined)
    else{
      assert.deepEqual(step.slice,{tilt:id==='math-1'?3:0,t:.39});assert.equal(cleanSlice(id,{t:NaN}),undefined)
      const q=questionSpec(sectionQuestion(id)),c=cutFor(id,.5,{tilt:2,t:q.demo.to})
      if(id==='math-1')assert.equal(c.shape,q.options[q.correct]);else near(c.area/Math.PI/c.base**2,.25)
    }
  }
})
