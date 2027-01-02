import * as T from 'three'
const rad=Math.PI/180
export function waterLighting(clock){
  return mat=>{
    mat.customProgramCacheKey=()=>`water-${mat.type}`
    mat.onBeforeCompile=shader=>{
      shader.uniforms.waterClock=clock
      shader.vertexShader='varying vec3 seaP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        seaP = (modelMatrix * vec4(transformed,1.)).xyz;
      `)
      shader.fragmentShader=`
        varying vec3 seaP;
        uniform float waterClock;
        float sheen(vec2 p,float t){
          mat2 M=mat2(.8,.6,-.6,.8);
          p=M*p+.44*vec2(sin(p.y*1.74+t*.62),cos(p.x*1.57-t*.73));
          p+=.26*vec2(cos(p.x*2.4+p.y+t*.61),sin(p.y*3.3+p.x-t*.32));
          float d=sin(p.x*2.3+.8*sin(2.*p.y)+.42*t)+cos(2.7*p.y-.44*t+.38*sin(p.x*2.4));
          return 1./(1.+70.*d*d);
        }
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 p=vec2(seaP.x+.41*seaP.y,seaP.z+.76*seaP.y);
        float n=clamp(dot(normal,normalize(vec3(-.35,.92,.29))),0.,1.);
        float pattern=sheen(p*1.85,waterClock)*.67+sheen(p*2.31+vec2(9.5,3.),waterClock*.78)*.33;
        outgoingLight*=vec3(.997,1.015,1.024)*(.96+n*pattern*.43);
        outgoingLight+=vec3(.10,.19,.21)*pattern*n*.45;
        outgoingLight+=vec3(.0014,.010,.019)*pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
        #include <opaque_fragment>
      `)
    }
    return mat
  }
}
export function mist(scene){
  let seed=5172
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const positions=[]
  for(let i=0;i<750;i++)positions.push(rand(),rand(),rand(),rand())
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,4))
  const ms=new T.ShaderMaterial({
    uniforms:{t:{value:0},ratio:{value:1}},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`uniform float t,ratio;varying float a;
    void main(){
      vec3 p=position;
      p.x=fract(p.x+(p.z*.002+.002)*t+.012*sin(t*.27+p.y*19.));
      p.y=fract(p.y+(.002+.004*p.z)*t);
      gl_Position=vec4(p.xy*2.-1.,p.z>.8?.8:.9999,1.);
      gl_PointSize=max(1.,ratio*(.68+pow(p.z,4.)*3.16));
      a=.09+.18*(.5+.5*sin(t*p.z+position.y*93.));}`,
    fragmentShader:`varying float a;void main(){
      float v=1.-smoothstep(.1,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(.62,.92,1.,v*a);}`
  })
  const dots=new T.Points(g,ms);dots.frustumCulled=false;scene.add(dots)
  // A school of slender reef fish with separate forked caudal silhouettes.
  const shapes=[[-.68,0],[-.32,.19],[.24,.15],[.53,.03],[.34,-.09],[-.33,-.11],[-.49,0],[-.8,.18],[-.74,0],[-.8,-.16]]
  const school=new T.BufferGeometry()
  school.setAttribute('position',new T.Float32BufferAttribute(shapes.map(([x,y])=>[x,y,0]).flat(),3))
  school.setIndex([0,1,5,1,2,5,2,4,5,2,3,4,6,7,8,8,9,6])
  const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:false,color:0xadebf4,opacity:.34,transparent:true,depthWrite:false})
  const fish=new T.InstancedMesh(school,material,52),m=new T.Object3D()
  const offsets=Array.from({length:fish.count},()=>[rand(),rand(),rand(),rand()])
  fish.frustumCulled=false;scene.add(fish)
  return (t,camera,ratio)=>{
    ms.uniforms.t.value=t;ms.uniforms.ratio.value=ratio
    const size=camera.position.z,view=2*Math.tan(camera.fov*rad/2)
    for(let i=0;i<fish.count;i++){
      const [x,y,z,p]=offsets[i],d=size+6+z*6
      const u=(t*.013+.60+.21*x+.052*y)%1.23-.115
      const v=.264-.18*(u-.6)**2+.05*(y-.5)+.037*Math.sin(7*p+x*.8+t*.5)+.052*Math.sin(u*9+t*.13)
      const height=view*d
      const scale=(.045+.092*p)*d/14
      m.position.set((u-.5)*height*camera.aspect+camera.projectionMatrix.elements[8]*height*camera.aspect*.5,(v+camera.projectionMatrix.elements[9]*.5)*height,size-d)
      m.rotation.set(.3*Math.sin(t*3+p*97),.23*Math.cos(t*3+p*32),.08*Math.cos(t*.52+p*3.8))
      m.scale.setScalar(scale);m.updateMatrix();fish.setMatrixAt(i,m.matrix)
    }
    fish.instanceMatrix.needsUpdate=true
  }
}
export function aeration(root){
  const g=new T.BufferGeometry(),a=new Float32Array(3*64)
  g.setAttribute('position',new T.BufferAttribute(a,3))
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{age:{value:5},ratio:{value:1}},
    vertexShader:`uniform float age,ratio;varying float fade;
    void main(){float i=float(gl_VertexID);float t=age-i*.011;
      float x=.097*sin(i*71.3)+.132*sin(t*7.+i*9.43)*t;
      vec3 p=vec3(-1.22+x,.84+t*(1.45+.5*sin(i*13.)),.21+.062*cos(i*63.7));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=ratio*(4.1+6.*abs(sin(i*18.))+3.*t);
      fade=smoothstep(0.,.1,t)*(1.-smoothstep(.8,1.75,t));}`,
    fragmentShader:`varying float fade;void main(){
      vec2 p=gl_PointCoord-.5;float r=length(p);
      float light=exp(-180.*dot(p+vec2(.18,.22),p+vec2(.18,.22)));
      gl_FragColor=vec4(vec3(.65,.9,1.)+light,(.065+.54*smoothstep(.32,.45,r)+light*.8)*(1.-smoothstep(.42,.51,r))*fade);}`})
  const bubbles=new T.Points(g,m);bubbles.frustumCulled=false;root.add(bubbles)
  return (age,ratio)=>{m.uniforms.age.value=age;m.uniforms.ratio.value=ratio;bubbles.visible=age<2.6}
}
