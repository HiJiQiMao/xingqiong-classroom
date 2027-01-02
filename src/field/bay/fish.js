import * as T from 'three'

const pi=Math.PI,s=Math.sin,c=Math.cos,k=.00345
const X=x=>(x-887)*k,Y=y=>(445-y)*k

// Sections of the trunk, in coordinates of the lateral pigment reference.
// Each ring defines x, dorsal and ventral contours, and transverse radius.
// Both flanks share a pigment map. Fins and eyes have their own
// surfaces, so rotating the camera also works at the head and tail.
const profile=[
 [303,315,616,3],[332,321,610,20],[380,336,593,32],[428,346,581,42],
 [472,344,575,52],[530,323,583,65],[605,282,616,83],[687,232,662,103],
 [755,186,695,123],[810,171,703,138],[867,157,697,150],[950,146,692,164],
 [1050,138,696,175],[1150,136,698,182],[1240,141,705,183],[1305,153,700,180],
 [1360,170,687,174],[1420,193,667,166],[1490,221,647,151],[1550,252,627,135],
 [1600,281,604,120],[1640,309,582,105],[1683,345,552,85],[1714,377,528,64],
 [1737,417,503,41],[1744,434,491,25],[1747,451,484,17],[1753,466,475,0]
]
function section(x){
  let i=0
  while(i<profile.length-2&&profile[i+1][0]<x)i++
  const a=profile[i],b=profile[i+1],p=profile[i-1]||a,q=profile[i+2]||b
  const d=b[0]-a[0],t=T.MathUtils.clamp((x-a[0])/d,0,1)
  return [1,2,3].map(j=>{
    const m=(b[j]-p[j])/(b[0]-p[0])*d,n=(q[j]-a[j])/(q[0]-a[0])*d
    return a[j]+t*(m+t*(3*(b[j]-a[j])-2*m-n+t*(m+n+2*(a[j]-b[j]))))
  })
}
function surface(x,y){
  const [top,bottom,depth]=section(x)
  return depth*Math.sqrt(Math.max(.01,1-((2*y-top-bottom)/(bottom-top))**2))
}
function patch(m,n,fn,closed=false){
  const pos=[],uv=[],index=[]
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
    const [x,y,z,u=x,v=y]=fn(i/m,j/n)
    pos.push(X(x),Y(y),z*k);uv.push(u/1774,1-v/887)
    if(i<m&&j<n){
      const a=i*(n+1)+j,b=a+n+1
      index.push(a,a+1,b,b,a+1,b+1)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  if(closed){
    const nor=g.attributes.normal,v=new T.Vector3(),w=v.clone()
    for(let i=0;i<=m;i++){
      const a=i*(n+1),b=a+n
      v.fromBufferAttribute(nor,a).add(w.fromBufferAttribute(nor,b)).normalize()
      nor.setXYZ(a,v.x,v.y,v.z);nor.setXYZ(b,v.x,v.y,v.z)
    }
  }
  // Coarser grids reuse the original positions, texture coordinates and
  // normals. Leave eyes fully tessellated, even during the wide overview.
  if(n>=20){
    const ranges=[null,null,[0,index.length]]
    for(const [level,u,v] of [[1,2,1],[0,2,2]]){
      const first=index.length
      for(let i=0;i<m;i+=u)for(let j=0;j<n;j+=v){
        const a=i*(n+1)+j,b=Math.min(i+u,m)*(n+1)+j,d=Math.min(v,n-j)
        index.push(a,a+d,b,b,a+d,b+d)
      }
      ranges[level]=[first,index.length-first]
    }
    g.setIndex(index);g.setDrawRange(...ranges[2]);g.userData.ranges=ranges
  }
  return g
}
export function clownfish(texture,water){
  const root=new T.Group(),specimen=new T.Group()
  root.add(specimen)
  const time={value:0}
  function mesh(geo,material,parent=specimen){
    const obj=new T.Mesh(geo,material);parent.add(obj);return obj
  }
  function coat(kind){
    const body=kind==='skin'
    const mat=water(new T.MeshStandardMaterial({
      map:texture,metalness:.008,roughness:body?.59:.56,envMapIntensity:.46,
      side:body?T.FrontSide:T.DoubleSide,alphaTest:body?0:.48
    }))
    const inject=mat.onBeforeCompile
    mat.customProgramCacheKey=()=>`clownfish-${kind}`
    mat.onBeforeCompile=function(shader,renderer){
      inject.call(mat,shader,renderer)
      Object.assign(shader.uniforms,{uSwim:time})
      shader.vertexShader=`
        uniform float uSwim;
        varying vec3 vRest;
        float bend(float x){
          float tail=clamp((1.45-x)*.222,0.,1.);
          return .54*tail*tail*sin(4.9*uSwim+1.68*x)+.07*tail*sin(3.3*uSwim+1.28*x);
        }
      `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        objectNormal.x-=objectNormal.z*(bend(position.x+.008)-bend(position.x-.008))/.016;
      `).replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vRest=position;
        transformed.z+=bend(position.x);
        transformed.y+=.068*pow(clamp((1.23-position.x)*.23,0.,1.),2.)*cos(3.0*uSwim+position.x*.95);
        ${kind==='side'?'transformed.z+=.19*sign(position.z)*(1.-smoothstep(.32,1.53,position.x))*(.64+.36*cos(uSwim*4.45+position.y));':''}
        ${kind==='pelvic'?'transformed.z+=.10*sign(position.z)*smoothstep(.75,1.48,-position.y)*sin(4.1*uSwim+position.x);':''}
      `)
      shader.fragmentShader=`varying vec3 vRest;\n`+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        ${body?`
          // Under the articulated pectoral fin the flank uses adjacent scales.
          vec2 f=(vMapUv*vec2(1774.,-887.)+vec2(0.,887.)-vec2(1130.,500.))/vec2(183.,165.);
          float zone=(1.-smoothstep(.78,1.07,length(f)))*smoothstep(960.,1040.,vMapUv.x*1774.);
          vec3 scales=texture2D(map,vec2(.733+.043*f.x,.669+.108*f.y)).rgb;
          diffuseColor.rgb=mix(diffuseColor.rgb,scales,zone*.98);
          // Orange flanks lose some warm highlights at depth.
          diffuseColor.rgb*=vec3(.99,.94,.88);
          float fold=1.-smoothstep(.011,.07,abs(vRest.z));
          diffuseColor.rgb*=1.-.15*fold*smoothstep(.04,.65,vRest.y);
        `:''}
      `)
    }
    return mat
  }
  const hull=patch(158,76,(u,v)=>{
    const x=303+1450*u,[top,bottom,d]=section(x),a=2*pi*v
    const y=(top+bottom-(bottom-top)*c(a))*.5
    const z=d*s(a)*(1+.075*c(a))
    const uMap=x>1734?1734+(x-1734)*.39:x
    return [x,y,z,uMap,y]
  },true)
  mesh(hull,coat('skin'))
  const fins=coat('fins'),rear=coat('pelvic'),near=coat('side')
  // Caudal fin is a fan with a thick peduncle and flexing radial rays.
  mesh(patch(51,54,(u,v)=>{
    const x=10+380*u,y=239+445*v
    const z=(3.2*Math.sin(85*Math.atan2(y-460,400-x))+7*s(3*pi*v))*s(pi*u)
    return [x,y,z]
  }),fins)
  // Split dorsal and anal fins have an attachment line just inside the trunk.
  for(const [start,end,y0,sign] of [[401,825,96,-1],[818,1340,2,-1],[403,878,798,1]]){
    mesh(patch(84,20,(u,v)=>{
      const x=start+(end-start)*u,[top,bottom]=section(x)
      const base=sign===1?bottom-17:top+17
      const y=base+(y0-base)*v
      return [x,y,(6*s(u*8)+2.5*s(114*u+v*5))*v]
    }),fins)
  }
  for(const side of [-1,1]){
    mesh(patch(43,24,(u,v)=>{
      const x=1092+149*u+v*(-113+165*u),y=653+231*v
      return [x,y,side*(22+69*v+7*s(u*pi)+2*v*s(70*u))]
    }),rear)
    const outline=[[1312,481],[1235,388],[1166,349],[1095,337],[1040,350],[1002,382],[986,440],[974,516],[979,566],[1010,615],[1068,642],[1133,652],[1195,639],[1261,597],[1308,577]]
    const curve=new T.CatmullRomCurve3(outline.map(([x,y])=>new T.Vector3(x,y,0)))
    const lateral=mesh(patch(58,25,(u,v)=>{
      const end=curve.getPoint(u),x=1335+(end.x-1335)*v,y=494+68*u+(end.y-494-68*u)*v
      const z=surface(x,y)+1+v*(25+16*s(pi*u)+3*s(86*u))
      return [x,y,side*z]
    }),near)
    lateral.material.forceSinglePass=true
    // A domed cornea covers the textured iris; the pupil remains recessed.
    const eye=patch(64,16,(u,v)=>{
      const r=57*v,x=1597+r*c(2*pi*u),y=368+r*.96*s(2*pi*u)
      return [x,y,side*(surface(x,y)+18*(1-v*v)+5)]
    })
    const iris=water(new T.MeshPhysicalMaterial({map:texture,roughness:.285,clearcoat:.46,clearcoatRoughness:.20,side:T.DoubleSide,envMapIntensity:.3}))
    mesh(eye,iris)
  }
  let detail=2
  const layers=specimen.children.map(m=>m.geometry).filter(g=>g.userData.ranges)
  return {root,update(clock,level=2){
    if(detail!==level){
      detail=level
      for(const g of layers)g.setDrawRange(...g.userData.ranges[level])
    }
    time.value=clock
    specimen.rotation.y=.039*s(clock*2.4)
    specimen.rotation.z=.029*s(clock*1.6)
  }}
}
