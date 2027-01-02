import * as T from 'three'
import {surface,pi,tau,sin,cos} from '../kit.js'
import {monitorAt,galleryStops} from './stroll.js'
import {site} from './gnomon.js'

const radius=10.22
// One metre in the lobby is one metre in the engraving. Facing +X is east,
// +Z south. Positions are those of the very same plates and feet in the GLB.
export function footings(){
 const feet=[{x:0,z:-.91,r:2.918},{x:site[0],z:site[2],r:.396}]
 for(let j=0;j<16;j++){
  const phi=tau*(j+.5)/16,theta=tau*(4*j+2.5)/64
  feet.push({x:8.22*sin(phi),z:8.22*cos(phi),r:.238},{x:9.74*sin(theta),z:9.74*cos(theta),r:.129})
 }
 return feet
}
function scaleArt(){
 return surface(1536,1536,(ctx,w)=>{
  const px=w/(2*radius)
  ctx.translate(w/2,w/2);ctx.scale(px,px)
  // Narrow expansion joints, alternate honed panels and bronze inlays.
  ctx.fillStyle='#818789';ctx.fillRect(-11,-11,22,22)
  const unit=1.22
  for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++){
   const n=((i*53+j*61)**2%17)>>1
   ctx.fillStyle='rgb('+(172+n)+','+(178+n)+','+(175+n)+')'
   ctx.fillRect((i-.5)*unit+.006,(j-.5)*unit+.006,unit-.012,unit-.012)
  }
  const ring=(r,color,width)=>{
   ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
  }
  ring(9.951,'#69757a',.228)
  ring(8.7,'#9aabaf',.19);ring(8.569,'#ac9164',.032)
  ring(6.777,'#757e7d',.013);ring(6.809,'#efddc4',.014)
  ring(5.583,'#52666a',.095);ring(5.475,'#bda274',.04)
  ring(4.888,'#7a8788',.014)
  ctx.textAlign='center';ctx.textBaseline='middle'
  for(let i=0;i<180;i++){
   const cardinal=i%45===0
   const size=cardinal?.36:i%15===0?.267:i%5===0?.182:.086
   ctx.fillStyle=i===0?'#ae431d':'#41565b'
   if(cardinal){
    ctx.beginPath();ctx.moveTo(0,-5.08);ctx.lineTo(-.082,-5.426);ctx.lineTo(.082,-5.426);ctx.fill()
    ctx.save();ctx.scale(.01,.01);ctx.font='bold 41px "Segoe UI"';ctx.fillText(['N','E','S','W'][i/45],0,-584);ctx.restore()
   }else{
    ctx.fillRect(-.012,-5.421,.024,size)
    if(i%15===0){
     ctx.save();ctx.scale(.01,.01);ctx.font='600 21px "Segoe UI"';ctx.fillText((i*2)+'°',0,-578);ctx.restore()
    }
   }
   ctx.rotate(pi/90)
  }
  // Inlaid contact darkening follows the true outlines of circular footings.
  // Two distances keep both the short contact and the broader ambient shadow.
  for(const {x,z,r} of footings()){
   const d=r+(r>2?.71:.41)
   const a=ctx.createRadialGradient(x,z,Math.max(0,r-.04),x,z,d)
   a.addColorStop(0,'#09131fd4');a.addColorStop(.145,'#10233477')
   a.addColorStop(.55,'#11293624');a.addColorStop(1,'#13293b00')
   ctx.fillStyle=a;ctx.fillRect(x-d,z-d,2*d,2*d)
  }
  for(const id of galleryStops){
   if(id==='hall')continue
   const {x,z,near,yaw}=monitorAt(id)
   ctx.save();ctx.translate(x,z);ctx.rotate(-yaw)
   if(near)ctx.scale(.831,1)
   for(let i=26;i>=0;i--){
    const d=.011*i
    ctx.fillStyle=i<6?'#0c223531':i<13?'#10233915':'#14263605'
    if(ctx.roundRect){
     ctx.beginPath();ctx.roundRect(-1.264-d,-.374-d,2.528+2*d,.748+2*d,.041+d);ctx.fill()
    }else ctx.fillRect(-1.264-d,-.374-d,2.528+2*d,.748+2*d)
   }
   ctx.restore()
  }
 })
}
// A tileable grain field varies diffuse response and finish. The reflected
// ring lights are analytic plane reflections, so changing the view never
// needs a second rendering of the station.
function aggregate(){
 const n=256,data=new Uint8Array(n*n*4)
 let v=315
 for(let i=0;i<data.length;i+=4){
  v=(Math.imul(v,1664525)+1013904223)>>>0
  data[i]=v>>>24;data[i+1]=(v>>9)&255;data[i+2]=(v>>16)&255;data[i+3]=255
 }
 const tex=new T.DataTexture(data,n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter
 tex.needsUpdate=true
 return tex
}
export function terrazzo(g,b,env){
 const map=scaleArt(),grain=aggregate()
 const material=b.paint(0xffffff,.136,.391,{map})
 material.customProgramCacheKey=()=> 'gallery-finish-v2'
 material.onBeforeCompile=shader=>{
  shader.uniforms.grit={value:grain}
  shader.uniforms.blueHour=env.dusk
  shader.vertexShader='varying vec3 hallPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n hallPoint=(modelMatrix*vec4(position,1.0)).xyz;')
  shader.fragmentShader='varying vec3 hallPoint; uniform sampler2D grit; uniform float blueHour;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 fine=texture2D(grit,hallPoint.xz*.728).rgb;
    vec3 stone=texture2D(grit,hallPoint.xz*.121).rgb;
    float band=length(hallPoint.xz);
    float shaded=smoothstep(6.12,7.77,band);
    float body=.966+.18*(fine.g-.5)+.054*(stone.r-.5);
    diffuseColor.rgb*=body*(1.-.163*shaded);
   `)
   .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor+=.103*(fine.x-.5)+.084*(stone.z-.5);
   `)
   .replace('#include <opaque_fragment>',`
    vec3 view=normalize(hallPoint-cameraPosition);
    vec2 stepRay=view.xz/max(.083,-view.y);
    float arc=length(hallPoint.xz+3.13*stepRay);
    float fac=.056+.19*blueHour;
    float glow=exp(-5.4*abs(arc-6.867));
    float bounce=exp(-3.*abs(band-6.858));
    float line=exp(-6.25*abs(band-3.24))+.8*exp(-6.5*abs(band-8.57));
    float sheen=.81+fine.r*.24+stone.g*.14;
    outgoingLight+=vec3(1.,.727,.434)*fac*sheen*(glow+.67*line+.224*bounce);
    #include <opaque_fragment>
   `)
 }
 const tile=new T.Mesh(new T.CircleGeometry(radius,96),material)
 tile.position.y=3.49;tile.rotation.x=-pi/2;tile.receiveShadow=true
 g.add(tile)
 return ()=>grain.dispose()
}
