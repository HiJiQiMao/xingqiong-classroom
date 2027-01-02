import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Raycaster,Vector2,Vector3} from 'three'
import {plaqueHit,rimWidth,rimHeight} from '../src/field/bay/coast/wayfinding.js'

const plaque=(id,turn=0)=>({s:Math.sin(turn),z:Math.cos(turn),radius:6.55,y:7.816,id})
function fixture(width,height,shift=0){
 const camera=new PerspectiveCamera(65,width/height,.01,125)
 camera.position.set(0,5.3,-6)
 camera.setViewOffset(width,height,shift,0,width,height)
 camera.lookAt(0,7.03,5)
 camera.updateMatrixWorld()
 const ray=new Raycaster()
 return (x,y,dx=0,dy=0,faces=[plaque('A')])=>{
  const p=new Vector3(x,y,6.55).project(camera)
  ray.setFromCamera(new Vector2(p.x+dx*2/width,p.y+dy*2/height),camera)
  return plaqueHit(ray,faces)?.id
 }
}
test('馆牌 · 金属边框与极窄边缘，旋转或画面偏心也能触达',()=>{
 for(const [w,h]of [[667,375],[390,844],[1280,720],[1920,1080]]){
  const at=fixture(w,h,w*.08)
  for(const sign of [-1,1]){
   assert.equal(at(sign*rimWidth/2,7.816),'A')
   assert.equal(at(0,7.816+sign*rimHeight/2),'A')
   // The camera looks towards +Z, so screen X and world X are opposed.
   assert.equal(at(sign*rimWidth/2,7.816,-2.1*sign),'A')
   assert.equal(at(sign*rimWidth/2,7.816,-14*sign),undefined)
   assert.equal(at(0,7.816+sign*rimHeight/2,0,14*sign),undefined)
  }
 }
})
test('馆牌 · 两侧留白重叠时择近，背面、视野外和远点击不触发',()=>{
 const at=fixture(667,375)
 const pair=[plaque('right',-.19),plaque('left',.19)]
 assert.equal(at(-.05,7.816,0,0,pair),'right')
 assert.equal(at(.05,7.816,0,0,pair),'left')
 assert.equal(at(-.05,7.816,0,0,pair.reverse()),'right')
 assert.equal(at(0,7.816,0,0,[plaque('back',Math.PI)]),undefined)
 assert.equal(at(0,6.76,0,0,pair),undefined)
})
