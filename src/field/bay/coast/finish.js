import * as T from 'three'
import {rand} from '../../state.js'
import {batchPlating,surfaceAttribute,twoSides} from './plating.js'

// Independent channels: fine powder coating, brushing, and sparse salt specks.
// The same mipmapped plate serves all three vehicles. It follows the local mesh
// coordinates, including individual parts bolted to a moving instrument.
function microfinish(){
 const N=384,data=new Uint8Array(N*N*4)
 let seed=71348
 const uniform=()=>{seed=Math.imul(1664525,seed)+1013904223|0;return(seed>>>0)/4294967296}
 for(let y=0;y<N;y++){
  const row=rand(y+483)
  let d=uniform()
  for(let x=0;x<N;x++){
   const i=4*(y*N+x)
   if(uniform()>.933)d=uniform()
   data[i]=uniform()*255
   data[i+1]=(d*.36+row*.43+uniform()*.21)*255
   data[i+2]=uniform()>.992?Math.round(245*uniform()):0
   data[i+3]=255
  }
 }
 const tex=new T.DataTexture(data,N,N)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}
const lenses=/optical glass|Corrector plate|bridge glass/
const brush=/titanium|bearings|Phosphor|Roof ribs|tubing|Zinc/
const beacons=/lamps|Beacon|Navigation|lights|Path light/
export async function instrumentFinishes(env,images,checkpoint){
 const fine=microfinish(),illumination=[]
 const cabin=images.vehicle.getObjectByName('Cabin')
 let viewport=null
 const processed=new Set()
 const instruments=[images.vehicle,images.ship,images.optics,images.dock,images.landing,images.atlas,images.buoy,images.launch,images.rover,images.scout,images.wind,images.engine,images.process,images.relay]
 for(const obj of instruments){batchPlating(obj,images);await checkpoint()}
 for(const object of instruments)object.traverse(mesh=>{
  if(!mesh.isMesh)return
  const m=mesh.material
  const lens=lenses.test(m.name),machined=brush.test(m.name)
  if(lens){m.metalness=.47;m.roughness=.123}
  if(!beacons.test(m.name))surfaceAttribute(mesh.geometry,m)
  if(processed.has(m))return
  processed.add(m)
  if(beacons.test(m.name)){
   illumination.push([m,m.emissiveIntensity]);return
  }
  m.side=twoSides(object,images,m)?T.DoubleSide:T.FrontSide
  if(m.name==='Bow optical glass'){
   viewport=m;mesh.renderOrder=6
   m.transparent=true;m.opacity=.86;m.depthWrite=false
  }
  if(lens){
   m.envMapIntensity=.69
  }else{
   m.envMapIntensity=machined?.845:.79
  }
  m.customProgramCacheKey=()=> 'field-surface-4'
  m.onBeforeCompile=s=>{
   // Diffuse strips over the working benches illuminate the castings
   // at night. Only local finishes use this light, not the whole island.
   s.uniforms.benchLight={value:object===images.engine?1:object===images.process?2:object===images.relay?3:0}
   s.uniforms.grain={value:fine}
   s.uniforms.bayLight=env.dusk
   s.uniforms.panorama=env.fjord
   s.uniforms.optical={value:m.name==='Solar bridge glass'?2:lens?1:0}
   s.vertexShader='attribute vec4 plating; varying vec4 coat; varying vec3 shellLocal; varying vec3 shellWorld;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    coat=plating;
    shellLocal=position;
    #ifdef USE_INSTANCING
     shellWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    #else
     shellWorld=(modelMatrix*vec4(transformed,1.)).xyz;
    #endif
   `)
   s.fragmentShader=`
    varying vec3 shellLocal;
    varying vec3 shellWorld;
    uniform sampler2D grain;
    uniform sampler2D panorama;
    uniform float optical;
    varying vec4 coat;
    uniform float bayLight;
    uniform float benchLight;
   `+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=coat.y;
    vec3 finish=vec3(optical,coat.zw);
    vec2 coord=vec2(shellLocal.x-.591*shellLocal.z,shellLocal.y+shellLocal.z*.352);
    vec3 fleck=texture2D(grain,coord*vec2(.851,1.312)).rgb;
    float brushing=(fleck.g-.5)*.33*finish.y;
    float stipple=(fleck.r-.5)*.116;
    float wetRim=finish.z*(1.-smoothstep(.012,.523,shellWorld.y+fleck.r*.07));
    roughnessFactor=clamp(roughnessFactor+(1.-finish.x*.81)*(brushing+stipple+fleck.b*.23)-wetRim*.098,.064,.88);
    float dirt=texture2D(grain,coord*vec2(.026,.0032)).g;
    float streak=(dirt-.5)*.096*finish.z;
    diffuseColor.rgb*=1.+streak+stipple*.39+brushing*.27-wetRim*.30-.162*fleck.b;
   `).replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    metalnessFactor=coat.x;
   `).replace('#include <opaque_fragment>',`
    // Coated viewports have a dark inner surface and a brighter reflection
    // along the rim. The highlight stays in the fjord rather than on camera.
    vec3 viewWorld=normalize(cameraPosition-shellWorld);
    vec3 surfaceWorld=normalize(normal*mat3(viewMatrix));
    vec3 r=reflect(-viewWorld,surfaceWorld);
    float rim=pow(max(0.,1.-abs(dot(viewWorld,surfaceWorld))),3.0);
    float y=.375+asin(clamp(r.y,-1.,1.))*(r.y>0.?1.26:.83);
    vec3 sky=texture2D(panorama,vec2(.5+atan(r.x,-r.z)*.636619772,clamp(y,.005,.995)),roughnessFactor*3.5).rgb;
    sky*=mix(vec3(.854,.94,1.),vec3(.116,.217,.45),bayLight);
    sky*=clamp(.90+r.y*.41,.44,1.);
    if(optical>.5){
     float theta=acos(clamp(abs(dot(viewWorld,surfaceWorld)),0.,1.));
     vec3 coating=mix(vec3(.96,.95,.91),vec3(.45,.92,1.),.5+.5*cos(10.4*theta+1.2));
     outgoingLight=sky*coating*(.247+.729*rim)+outgoingLight*.446+vec3(.002,.014,.024);
     // The bridge and cabins have different lighting. Look through each
     // pane into a shallow recess; its mullions move with the rolling hull.
     if(optical>1.5){
      float bridge=step(6.2,shellLocal.y);
      float deck=step(4.4,shellLocal.y)+bridge;
      float vy=shellLocal.y-(3.42+1.91*deck);
      float side=step(2.122,abs(shellLocal.x));
      float vx=mix(shellLocal.x,shellLocal.z,side);
      float ix=floor(vx*1.057+.62*deck+9.);
      float key=fract(ix*.337+deck*.47+side*.39);
      float reach=mix(viewWorld.x,viewWorld.z,side);
      float panel=fract((vx-.275*reach)*1.52);
      float band=smoothstep(.72,.825,panel)*(1.-smoothstep(.85,.951,panel));
      float shade=1.-.62*band;
      float lamp=smoothstep(.104,.238,vy-.174*viewWorld.y);
      vec3 cabin=mix(vec3(.657,.326,.094),vec3(.18,.35,.45),bridge);
      float lit=mix(.095,.508+.58*key,smoothstep(.28,.32,key));
      outgoingLight+=cabin*shade*bayLight*lit*(.31+.83*lamp)*(1.-rim);
     }
    }else outgoingLight+=sky*(.009+.084*rim+.098*finish.y);
    if(benchLight>.5){
     vec3 src=normalize(vec3(-.482,.837,.58));
     float key=max(0.,dot(src,surfaceWorld));
     float highlight=pow(max(0.,dot(src,r)),10.+52.*(1.-roughnessFactor));
     vec3 tone=benchLight>1.5?vec3(.71,.882,1.):vec3(1.,.71,.42);
     float localPool=.66+.34*cos(shellWorld.x*1.15);
     outgoingLight+=tone*(.21+1.09*bayLight)*(.56+.44*localPool)*(
       diffuseColor.rgb*(.29+key*.71)+vec3(.11+.89*metalnessFactor)*highlight*.537+rim*.032);
    }
    diffuseColor.a=mix(diffuseColor.a,1.,smoothstep(.012,.76,rim));
    #include <opaque_fragment>
   `)
  }
 })
 return {
  update(dusk,eye){
   const distance= Math.hypot(eye.x+30.75,eye.y-2.34,eye.z-11.17)
   // Keep the window opaque beyond the hangar; the controls are then smaller
   // than a few pixels. Glass picks up more sky toward the edge of the dome.
   cabin.visible=distance<19.67
   viewport.opacity=.212+.788*T.MathUtils.smoothstep(distance,8.62,19.6)
   for(const [m,n]of illumination)m.emissiveIntensity=n*(1+1.83*dusk)
  },
  dispose(){fine.dispose()}
 }
}
