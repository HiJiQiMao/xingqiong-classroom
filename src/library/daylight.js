// A photographic softbox environment downsampled to RGBE and embedded for file: URLs.
import * as T from 'three'
export function daylight(renderer){
 const raw=atob(document.getElementById('orbit-light').textContent)
 if(raw.length!==256*128*4)throw Error('光照数据不完整')
 const data=new Uint16Array(256*128*4)
 const half=T.DataUtils.toHalfFloat
 for(let i=0;i<raw.length;i+=4){const k=Math.pow(2,raw.charCodeAt(i+3)-136)
  for(let j=0;j<3;j++) data[i+j]=half(Math.min(98,raw.charCodeAt(i+j)*k))
  data[i+3]=half(1)
 }
 const tex=new T.DataTexture(data,256,128,T.RGBAFormat,T.HalfFloatType)
 tex.flipY=true;tex.colorSpace=T.LinearSRGBColorSpace;tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true
 const generator=new T.PMREMGenerator(renderer),env=generator.fromEquirectangular(tex)
 tex.dispose();generator.dispose();return env.texture
}
export function placeLights(renderer,scene,group,course){
 const physical=course.group==='physics',glass=physical&&[8,9,10,11,12,13,14,89].includes(course.index)
 scene.environmentIntensity=glass?.9:1.14;scene.environmentRotation.y=-.49
 const key=new T.DirectionalLight(0xfff8ed,2.45);key.position.set(-3,8,5);scene.add(key)
 const fill=new T.DirectionalLight(0x81c1ff,2.03);fill.position.set(4,3,-6);scene.add(fill)
 scene.add(new T.HemisphereLight(0xf2f9ff,0xa6b8d4,.61))
 const diorama=['geo-8','geo-10','geo-22','geo-25','geoPlus-0','geoPlus-1','geoPlus-7','geoPlus-11','geo-24','geoPlus-6','geoPlus-13'].includes(course.id)
 renderer.shadowMap.enabled=diorama||physical||course.group==='math'||course.group==='chem'
 if(!renderer.shadowMap.enabled)return
 renderer.shadowMap.type=T.PCFSoftShadowMap;key.castShadow=true;key.shadow.bias=-.00022;key.shadow.normalBias=.009
 key.shadow.mapSize.setScalar(innerWidth<800?1024:2048)
 Object.assign(key.shadow.camera,{left:-6,right:6,bottom:-6,top:6,near:.3,far:20});key.shadow.camera.updateProjectionMatrix()
 group.traverse(o=>{if(o.isMesh&&o.material&&!o.material.transparent&&o.material.isMeshStandardMaterial){o.castShadow=!(diorama&&o.geometry?.userData?.cloud);o.receiveShadow=true}})
 return ()=>key.shadow.dispose()
}
export function ink(hex){const c=new T.Color(hex);let {h,s,l}=c.getHSL({});if(s<.18)return '#30425c';if(h>.105&&h<.19)h=.077;if(h>.4&&h<.515)h=.45;return '#'+c.setHSL(h,Math.max(.62,s),.138).getHexString()}
