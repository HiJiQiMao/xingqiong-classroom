import { classroomImages } from './classroom-images.js'
import { createRenderer } from './webgl.js'
import * as T from 'three'

// The cover has its own camera. Turning it never changes a saved lesson or experiment.
const TAU = Math.PI * 2
const vertex = `
varying vec2 st;
varying vec3 normalEye;
void main() {
  st = uv;
  normalEye = normalMatrix * normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`
const earthShader = `
uniform sampler2D land, clouds, lights;
uniform float shift;
uniform bool guides;
varying vec2 st;
varying vec3 normalEye;
void main() {
  vec3 N = normalize(normalEye);
  vec3 L = normalize(vec3(-.92,.64,.24));
  float sun=dot(N,L);
  float day=smoothstep(-.125,.19,sun);
  vec3 soil=texture2D(land,st).rgb;
  float sea=smoothstep(.00,.125,soil.b-soil.r);
  float glint=pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),22.);
  vec3 ocean=vec3(.009,.054,.17)+soil*vec3(.19,.58,.98)+vec3(.91,.80,.66)*glint*.66;
  vec3 d=mix(soil*vec3(1.00,1.,1.),ocean,sea);
  vec2 cloudUV = vec2(fract(st.x + shift), st.y);
  float shadow=texture2D(clouds,cloudUV+vec2(.001,.001)).r;
  float c=texture2D(clouds,cloudUV).r;
  d=mix(d*(1.-.40*shadow),vec3(1.),smoothstep(.012,.87,c)*.98);
  vec3 dayLit=d*(.22+.96*pow(max(0.,sun),.70))+vec3(0.,.026,.082);
  vec3 night=vec3(.006,.013,.042)+d*vec3(.035,.054,.12);
  vec3 city=texture2D(lights,st).rgb;
  night+=pow(city,vec3(1.16))*vec3(2.41,1.6,.74)*(1.-c*.48);
  float limb=max(0.,1.-N.z);
  float glow=smoothstep(-.7,.85,sun);
  vec3 color=mix(night,dayLit,day);
  color+=vec3(.074,.26,.58)*pow(limb,2.1)*(.32+glow);
  color+=vec3(.32,.68,.99)*pow(limb,7.)*(.16+glow);
  color+=vec3(.67,.84,1.)*pow(limb,23.)*(.23+glow);
  if (guides) {
    // The boundary is computed in eye space just like the illumination. A texture
    // painted on the globe would incorrectly rotate the terminator with the land.
    float border=1.-smoothstep(.002,.002+fwidth(sun)*1.3,abs(sun));
    float equator=1.-smoothstep(.001,.001+fwidth(st.y)*1.35,abs(st.y-.5));
    color=mix(color,vec3(1.),border*.93);
    color=mix(color,vec3(1.,.76,.23),equator);
  }
  gl_FragColor=vec4(color,1.);
}`
const haloShader = `
varying vec3 normalEye;
void main() {
  vec3 n = normalize(normalEye);
  float h=max(0.,1.38*length(n.xy)-.998);
  float lit=smoothstep(-.66,.84,dot(n.xy,vec2(-.90,.74)));
  vec3 air=vec3(.10,.48,.98)*exp(-h*16.)*.48+
    vec3(.43,.72,1.)*exp(-h*56.)+vec3(.89,.97,1.)*exp(-h*145.);
  vec3 glow=air*(.13+.84*lit);
  float alpha=min(1.,max(max(glow.r,glow.g),glow.b));
  gl_FragColor=vec4(glow/max(alpha,.001),alpha);
}`
function mark(parent, pos, radius, color, opacity = 1) {
  const m = new T.Mesh(
    new T.SphereGeometry(radius, 20, 14),
    new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity }),
  )
  m.position.copy(pos)
  parent.add(m)
  return m
}
function beam(parent, a, b, radius, color, opacity = 1) {
  const direction = new T.Vector3().subVectors(b, a)
  const mesh = new T.Mesh(
    new T.CylinderGeometry(radius, radius, direction.length(), 16),
    new T.MeshStandardMaterial({ color, roughness: 0.28, metalness: 0.25, transparent: opacity < 1, opacity }),
  )
  mesh.position.copy(a).add(b).multiplyScalar(0.5)
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize())
  parent.add(mesh)
  return mesh
}
function orbit(group) {
  // A fine guide ellipse, with a separate textured moon. Sizes and distances are illustrative.
  const frame = new T.Group()
  frame.rotation.z = 0.29
  group.add(frame)
  const point = (a, r = 1.72) =>
    new T.Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.3, -Math.sin(a) * r * 0.954)
  const line = new T.LineLoop(
    new T.BufferGeometry().setFromPoints(Array.from({ length: 320 }, (_, i) => point((i * TAU) / 320))),
    new T.LineBasicMaterial({ color: 0x5894dc, transparent: true, opacity: 0.61, depthWrite: false }),
  )
  frame.add(line)
  for (const a of [0.78, 3.52, 5.24]) {
    mark(frame, point(a), 0.012, 0x1469f7)
    mark(frame, point(a), 0.029, 0x87bcff, 0.22)
  }
  return { frame, point }
}
function makeDNA(root) {
  const strand = new T.Group()
  root.add(strand)
  // Spin around the molecular axis while keeping its diagonal composition.
  strand.rotation.order = 'ZXY'
  strand.rotation.z = -1.04
  strand.scale.setScalar(0.925)
  const a = new T.MeshStandardMaterial({ color: 0x49dffa, roughness: 0.26, metalness: 0.36 })
  const b = new T.MeshStandardMaterial({ color: 0x9477ff, roughness: 0.18, metalness: 0.34 })
  const node = new T.SphereGeometry(0.046, 20, 12)
  const bar = new T.CylinderGeometry(0.018, 0.018, 0.39, 12)
  // Keep four instance batches. Colouring a rung should never desaturate the backbone.
  const atoms = [a, b].map(material => new T.InstancedMesh(node, material, 37))
  const links = [b, a].map(material => new T.InstancedMesh(bar, material.clone(), 37))
  const transform = new T.Object3D()
  const up = new T.Vector3(0, 1, 0)
  const chains = [[], []]
  for (let j = 0; j <= 36; j++) {
    const t = (j * TAU) / 10.5, y = (j - 18) * 0.079
    for (let k = 0; k < 2; k++) {
      const v = t + k * Math.PI
      const offset = new T.Vector3(0.394 * Math.cos(v), 0, 0.394 * Math.sin(v))
      const point = new T.Vector3(offset.x, y, offset.z)
      chains[k].push(point)
      atoms[k].setMatrixAt(j, transform.matrix.makeTranslation(point))
      transform.position.set(offset.x / 2, y, offset.z / 2)
      transform.quaternion.setFromUnitVectors(up, offset.normalize())
      transform.updateMatrix()
      links[k].setMatrixAt(j, transform.matrix)
    }
  }
  strand.add(...atoms, ...links)
  // Split each rung into two independently coloured bases, without a mesh per base.
  const pairs = [[0xff8629, 0x2681ff], [0x1db782, 0xab63fd]]
  const sequence = 'ATCGGCTTCGCTACCTGATCCGATTGTACCTTAGGCA'
  const natural = links.map((mesh) => mesh.material.color.clone())
  strand.userData.inspect = (show) => {
    links.forEach((mesh,k) => {
      mesh.material.color.copy(show ? new T.Color(0xffffff) : natural[k])
      for (let j=0;j<mesh.count;j++) {
        const letter = sequence[j]
        const pair = pairs[Number('CG'.includes(letter))]
        const first = Number('TC'.includes(letter))
        mesh.setColorAt(j, new T.Color(show ? pair[(k+first)%2] : 0xffffff))
      }
      mesh.instanceColor.needsUpdate = true
    })
  }
  chains.forEach((points, i) =>
    strand.add(
      new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), 220, 0.028, 12, false), i ? b : a),
    ),
  )
  return strand
}
// A regular tetrahedron. The four equal peripheral atoms are distinguished
// from the central one by the material, not by an arbitrary colour per bond.
function molecule(root) {
  const world = new T.Group()
  root.add(world)
  world.rotation.set(0.19, -0.32, 0.26)
  const origin = new T.Vector3()
  const points = [[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]].map(p => new T.Vector3(...p).setLength(.87))
  const sphere = new T.SphereGeometry(1, 54, 36)
  // The preview uses analytical studio reflections. No environment texture
  // needs to be downloaded, convolved, or held by a second renderer.
  function porcelain(dark) {
    return new T.ShaderMaterial({
      vertexShader: vertex,
      uniforms: { base: { value: dark ? new T.Vector3(.06,.19,.56) : new T.Vector3(.64,.84,.98) } },
      fragmentShader: `
        varying vec3 normalEye;
        uniform vec3 base;
        void main(){
          vec3 n = normalize(normalEye);
          float light = dot(n, normalize(vec3(-.54,.68,.60)));
          float edge = pow(max(0.,1.-n.z), 2.3);
          vec3 shade = base * (.60 + .46 * light) + vec3(.03,.07,.14);
          shade += vec3(.10,.24,.40) * pow(max(0.,dot(n,normalize(vec3(.67,-.55,.41)))),7.);
          shade += vec3(.73,.91,1.) * edge * .65;
          vec3 reflectDir = reflect(vec3(0.,0.,-1.), n);
          vec2 key = (reflectDir.xy - vec2(-.48,.67)) * vec2(.78,1.95);
          float softbox = (1.-smoothstep(.16,.235,length(key))) * smoothstep(.13,.42,reflectDir.z);
          float rim = pow(max(0.,dot(n,normalize(vec3(.7,.45,-.16)))),5.);
          shade += .18 * pow(max(0.,light),10.) + vec3(.63,.81,1.) * rim;
          gl_FragColor = vec4(mix(shade,vec3(1.),.88*softbox),1.);
        }`,
    })
  }
  const core = new T.Mesh(sphere, porcelain(true))
  core.scale.setScalar(.294)
  world.add(core)
  const pearl = porcelain(false)
  for (const p of points) {
    const atom = new T.Mesh(sphere, pearl)
    atom.scale.setScalar(.218)
    atom.position.copy(p)
    world.add(atom)
    beam(world,origin,p,.056,0xb8d5f6)
  }
  const guides = new T.Group()
  guides.visible = false
  world.add(guides)
  const edges = []
  for (const [i,a] of points.entries()) for (const b of points.slice(i+1)) edges.push(a,b)
  const outline = new T.LineSegments(new T.BufferGeometry().setFromPoints(edges),
    new T.LineDashedMaterial({color:0x1a5e9e,dashSize:.043,gapSize:.032,transparent:true,opacity:.7}))
  outline.computeLineDistances()
  guides.add(outline)
  const arc = Array.from({length:49},(_,i)=>points[0].clone().lerp(points[3],i/48).setLength(.46))
  guides.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(arc),50,.014,10,false),new T.MeshBasicMaterial({color:0xed8722})))
  world.userData.inspect = on => { guides.visible=on }
  return world
}

// Three travelling transverse waves. Each frame only advances the common
// phase uniform. The tubes, reference dots and translucent traces use the same
// equation, so a marker always stays on its wave during a rotation or pause.
function waveField(root) {
  const world = new T.Group()
  world.rotation.set(.39,-.45,.04,'YXZ')
  root.add(world)
  const clock={value:0}, focus={value:0}
  const tube = new T.PlaneGeometry(1,1,164,12)
  const trace = new T.PlaneGeometry(1,1,164,1)
  const guides = new T.Group()
  world.add(guides)
  guides.visible=false
  const grid=[]
  for(let i=-6;i<=6;i++)grid.push(new T.Vector3(i*.25,-.45,-.72),new T.Vector3(i*.25,.45,-.72))
  for(let j=-3;j<=3;j++)grid.push(new T.Vector3(-1.5,j*.15,-.72),new T.Vector3(1.5,j*.15,-.72))
  guides.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(grid),new T.LineBasicMaterial({color:0x286089,transparent:true,opacity:.4})))
  const rows=[[.04,.57,.65],[.10,.33,.86],[.43,.29,.89]]
  rows.forEach((rgb,row)=>{
    const depth=(row-1)*.64, amplitude=.37-row*.055
    const uniforms={clock,focus,ink:{value:new T.Vector3(...rgb)},depth:{value:depth},amp:{value:amplitude},offset:{value:row*1.35}}
    const move=`
      uniform float clock, offset, amp, depth;
      varying vec3 N;
      varying float fade;
      void main(){
        float x=3.*position.x;
        float phase=6.2831853*x+offset-clock;
        float y=amp*sin(phase);
        vec3 middle=vec3(x,y,depth);
        float a=uv.y*6.2831853;
        vec3 normal=normalize(vec3(-amp*6.2831853*cos(phase),1.,0.))*cos(a)+vec3(0.,0.,sin(a));
        N=normalMatrix*normal;
        fade=uv.y;
        #ifdef SHEET
          middle.y *= fade;
        #else
          middle += .021*normal;
        #endif
        gl_Position=projectionMatrix*modelViewMatrix*vec4(middle,1.);
      }`
    const line = new T.Mesh(tube,new T.ShaderMaterial({uniforms,vertexShader:move,side:T.DoubleSide,fragmentShader:`
      varying vec3 N;
      uniform vec3 ink;
      void main(){
        vec3 n=normalize(N);
        float sun=max(0.,dot(n,normalize(vec3(-.36,.61,.7))));
        vec3 color=ink*(.7+.49*sun)+vec3(.13,.17,.20)*pow(max(0.,1.-abs(n.z)),2.);
        gl_FragColor=vec4(color+.52*pow(sun,16.),1.);
      }`}))
    const curtain = new T.Mesh(trace,new T.ShaderMaterial({uniforms,vertexShader:move,defines:{SHEET:1},side:T.DoubleSide,transparent:true,depthWrite:false,fragmentShader:`
      varying float fade;
      uniform vec3 ink;
      uniform float focus;
      void main(){gl_FragColor=vec4(ink,(.04+.32*fade*fade)*(1.-.55*focus));}` }))
    // Vertex positions span three units after the GPU deformation.
    line.frustumCulled=curtain.frustumCulled=false
    world.add(line,curtain)
    const guide = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-1.5,0,depth),new T.Vector3(1.5,0,depth)]),
      new T.LineBasicMaterial({color:0x477ca9,transparent:true,opacity:.45}))
    world.add(guide)
    const bead=mark(world,new T.Vector3(0,0,depth),.056,0xffab31)
    bead.userData.update=t=>{bead.position.y=amplitude*Math.sin(row*1.35-t)}
  })
  const markers=world.children.filter(item=>item.userData.update)
  world.userData.update=phase=>{
    clock.value=phase*1.6
    for(const m of markers)m.userData.update(clock.value)
  }
  world.userData.inspect=on=>{guides.visible=on;focus.value=Number(on)}
  return world
}

function saturn(root, map) {
  const world = new T.Group()
  root.add(world)
  world.rotation.z = 0.32
  world.rotation.x = 0.37
  const planet = new T.Mesh(
    new T.SphereGeometry(0.78, 96, 60),
    new T.MeshStandardMaterial({ map, roughness: 1 }),
  )
  planet.scale.y = 0.9
  world.add(planet)
  const bands = new Uint8Array(512 * 4)
  for (let i = 0; i < 512; i++) {
    const r = i / 512
    const c = 0.74 + 0.12 * Math.cos(66 * r) + 0.045 * Math.sin(152 * r) + 0.04 * Math.sin(1502 * r)
    const alpha =
      r < 0.21
        ? 0.42
        : r > 0.66 && r < 0.711
          ? 0.045
          : r > 0.92 && r < 0.938
            ? 0.26
            : r > 0.71
              ? 0.85
              : 0.995
    bands.set([247 * c, 224 * c, 193 * c, alpha * 250], i * 4)
  }
  const ringTexture = new T.DataTexture(bands, 512, 1)
  ringTexture.needsUpdate = true
  const ring = new T.RingGeometry(0.88, 1.68, 240, 1)
  const p = ring.attributes.position
  for (let i = 0; i < p.count; i++)
    ring.attributes.uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - 0.88) / 0.8, 0.5)
  const disk = new T.Mesh(
    ring,
    new T.MeshStandardMaterial({
      map: ringTexture,
      side: T.DoubleSide,
      transparent: true,
      roughness: 1,
    }),
  )
  disk.rotation.x = -Math.PI / 2
  world.add(disk)
  return planet
}

export function createShowcase(el, initial, onLost) {
  let renderer
  try {
    renderer = createRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  } catch {
    el.classList.add('gl-unavailable')
    return null
  }
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-2, 2, 1, -1, 0.1, 24)
  camera.position.z = 7
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  el.append(canvas)
  const materialMaps = new Set(),
    groups = new Map()
  const standby=el.querySelector('.sq-standby')
  const homeAbort = new AbortController()
  const readPhoto = classroomImages(homeAbort.signal)
  const manager=new T.LoadingManager()
  const loader = new T.TextureLoader(manager)
  manager.onLoad=()=>{if(!disposed)request()}
  function load(file, color = false) {
    const uri = window.textures?.[file]
    let map
    if (uri && typeof createImageBitmap === 'function' && typeof Uint8Array.fromBase64 === 'function') {
      map = new T.Texture()
      readPhoto(uri, () => new Promise(resolve => {
        const img = new Image()
        img.onload = () => resolve(img)
        img.onerror = () => resolve(null)
        img.src = uri
      })).then(image => {
        if (disposed || !image) return
        map.image = image
        map.needsUpdate = true
        request()
      })
    } else map = loader.load(uri || './assets/' + file, request)
    if (color) map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    materialMaps.add(map)
    return map
  }
  const key = new T.DirectionalLight(0xfff4e7, 3.4)
  key.position.set(-4, 3, 1.8)
  const rim = new T.DirectionalLight(0x899bff, 3.8)
  rim.position.set(2, 1, -3)
  scene.add(key, rim, new T.HemisphereLight(0xb5ccff, 0x8078ae, 0.48))
  let frame = 0,
    visible = true,
    disposed = false,
    current,
    last = 0,
    angle = 0,
    tilt = 0,
    zoom = 1
  const pointers = new Map()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let playing = !motion.matches
  let inspection = false
  let pendingPointer = null
  let covered = false
  let blocked = !!document.querySelector('dialog[open]')
  let pointerX = 0,
    pointerY = 0,
    driftX = 0,
    driftY = 0
  function build(id) {
    const model = new T.Group()
    scene.add(model)
    let spin, ring, moon
    if (id === 'earth') {
      const world = new T.Group()
      world.rotation.order = 'ZXY'
      world.rotation.set(.31, 0, -23.44 * Math.PI / 180)
      model.add(world)
      const axis = new T.Group()
      const rod = new T.Mesh(new T.CylinderGeometry(.006, .006, 2.36, 12), new T.MeshBasicMaterial({color:0x17376a}))
      axis.add(rod)
      for (const y of [-1.18, 1.18]) {
        mark(axis, new T.Vector3(0, y, 0), .023, 0x10478a)
        mark(axis, new T.Vector3(0, y, 0), .053, 0x5984cc, .2)
      }
      axis.visible = false
      world.add(axis)
      spin = new T.Mesh(
        new T.SphereGeometry(1, 144, 96),
        new T.ShaderMaterial({
          uniforms: {
            land: { value: load('earth.jpg') },
            clouds: { value: load('2k_earth_clouds.jpg') },
            lights: { value: load('2k_earth_nightmap.jpg') },
            shift: { value: 0 },
            guides: { value: false },
          },
          vertexShader: vertex,
          fragmentShader: earthShader,
        }),
      )
      spin.rotation.y = -3.43
      world.add(spin)
      const glow = new T.Mesh(
        new T.SphereGeometry(1.38, 128, 72),
        new T.ShaderMaterial({
          vertexShader: vertex,
          fragmentShader: haloShader,
          side: T.BackSide,
          transparent: true,
          depthWrite: false,
        }),
      )
      model.add(glow)
      ring = orbit(model)
      spin.userData.inspect = (show) => {
        axis.visible = show
        ring.frame.visible = !show
        spin.material.uniforms.guides.value = show
      }
      moon = new T.Mesh(
        new T.SphereGeometry(0.1, 48, 36),
        new T.MeshStandardMaterial({ map: load('2k_moon.jpg', true), roughness: 1 }),
      )
      ring.frame.add(moon)
    } else if (id === 'dna') spin = makeDNA(model)
    else if (id === 'planets') spin = saturn(model, load('2k_saturn.jpg', true))
    else if (id === 'molecules') spin = molecule(model)
    else spin = waveField(model)
    return { id, model, spin, ring, moon, phase: 0, base: spin.rotation.y }
  }
  function inspect(on) {
    if (!current || disposed) return
    inspection = on
    current.spin.userData.inspect?.(on)
    if (current.id === 'planets') {
      // Rotate the entire system so the ring plane is almost parallel to the eye.
      tilt = on ? -.37 + .025 : 0
    }
    if (current.id === 'earth') tilt = 0
    request()
  }
  function select(id) {
    if (current) {
      if (inspection) inspect(false)
      current.model.visible = false
    }
    if (!groups.has(id)) groups.set(id, build(id))
    current = groups.get(id)
    current.model.visible = true
    angle = 0
    tilt = 0
    zoom = 1
    resize()
    canvas.getAnimations?.().forEach((a) => a.cancel())
    if (playing && !motion.matches)
      canvas.animate?.(
        [
          { opacity: 0.2, transform: 'scale(.94)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 540, easing: 'cubic-bezier(.17,.86,.33,1)' },
      )
    request()
  }
  function request() {
    if (!disposed && !blocked && !covered && visible && !frame && !document.hidden) frame = requestAnimationFrame(draw)
  }
  function draw(t) {
    frame = 0
    const dt = last ? Math.min(0.055, (t - last) / 1000) : 0
    last = t
    if (!current || disposed || !visible || document.hidden || blocked || covered) return
    if (pendingPointer) {
      const rect = hero.getBoundingClientRect()
      if (rect.width && rect.height) {
        pointerX = (2 * (pendingPointer.clientX - rect.x)) / rect.width - 1
        pointerY = (2 * (pendingPointer.clientY - rect.y)) / rect.height - 1
      }
      pendingPointer = null
    }
    const { model, spin, moon, ring, base, id } = current
    if (playing && !pointers.size) current.phase += dt
    driftX += (pointerX - driftX) * 0.075
    driftY += (pointerY - driftY) * 0.075
    model.rotation.x = tilt + (inspection ? 0 : driftY * 0.045)
    model.position.set(driftX * 0.034, driftY * -0.021, 0)
    // Fit the projected vertical radius of tilted orbits before applying manual zoom.
    const pitch = model.rotation.x
    let radius = id==='molecules' ? 1.09 : 1
    if (id === 'earth')
      radius = inspection ? 1.19 :
        1.72 * Math.hypot(0.286 * Math.cos(pitch), 0.287 * Math.cos(pitch) + 0.954 * Math.sin(pitch)) +
        0.1
    if (id === 'planets')
      radius = 1.68 * Math.hypot(Math.sin(0.32) * Math.cos(pitch + 0.37), Math.sin(pitch + 0.37))
    model.scale.setScalar(zoom * Math.min(1, (camera.top - 0.055) / radius))
    spin.rotation.y = base + angle + (id==='waves' ? .12*Math.sin(current.phase*.41) : current.phase * (id === 'dna' ? 0.38 : 0.048))
    spin.userData.update?.(current.phase)
    if (moon) {
      spin.material.uniforms.shift.value = current.phase * .00074
      moon.position.copy(ring.point(0.055 + current.phase * 0.045))
      moon.rotation.y = current.phase * 0.06
    }
    renderer.render(scene, camera)
    if(standby?.isConnected&&(id!=='earth'||['land','clouds','lights'].every(k=>spin.material.uniforms[k].value.image)))standby.remove()
    if (playing) request()
  }
  function resize() {
    const w = el.clientWidth,
      h = el.clientHeight
    if (!w || !h) return
    // On a tall phone the subject fills the width. The orbit can extend beyond the edges.
    const expanded = hero.classList.contains('expanded')
    const extent = expanded ? { earth: 1.84, dna: 1.58, planets: 1.79, molecules: 1.18, waves: 1.83 }[current.id] : 1.87
    const v = Math.max(1.16, (extent * h) / w)
    camera.top = v
    camera.bottom = -v
    camera.left = (-v * w) / h
    camera.right = -camera.left
    camera.updateProjectionMatrix()
    renderer.setDrawingBufferSize(w, h, Math.min(2, devicePixelRatio, 2000 / Math.max(w, h)))
    request()
  }
  const sizing = new ResizeObserver(resize)
  sizing.observe(el)
  const observer = new IntersectionObserver(([item]) => {
    visible = item.isIntersecting
    last = 0
    request()
  })
  observer.observe(el)
  document.addEventListener('visibilitychange', request)
  const dialogs = new MutationObserver(() => {
    const open = !!document.querySelector('dialog[open]')
    if (open === blocked) return
    blocked = open
    last = 0
    if (!blocked) request()
  })
  dialogs.observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true })
  el.onpointerdown = (e) => {
    if (e.button !== 0 || pointers.size >= 2) return
    if (pointers.size && !hero.classList.contains('expanded')) return
    el.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, e)
  }
  el.onlostpointercapture = (e) => {
    pointers.delete(e.pointerId)
    request()
  }
  el.onpointermove = (e) => {
    const prev = pointers.get(e.pointerId)
    if (!prev) return
    pointers.set(e.pointerId, e)
    if (pointers.size === 2) {
      const other = [...pointers.values()].find((p) => p.pointerId !== e.pointerId)
      const distance = (p) => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY)
      zoom = T.MathUtils.clamp((zoom * distance(e)) / Math.max(1, distance(prev)), 0.6, 2.2)
    } else {
      angle += (e.clientX - prev.clientX) * 0.009
      tilt = T.MathUtils.clamp(tilt + (e.clientY - prev.clientY) * 0.006, -1.24, 1.24)
    }
    request()
  }
  el.onkeydown = (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: 0.5, ArrowUp: -0.5 }[e.key]
    if (!d) return
    e.preventDefault()
    if (Math.abs(d) === 1) angle += d * 0.18
    else tilt = T.MathUtils.clamp(tilt + d * 0.25, -1.24, 1.24)
    request()
  }
  const hero = el.closest('.v11-hero')
  hero.onpointermove = (e) => {
    if (!playing || motion.matches || e.pointerType !== 'mouse') return
    pendingPointer = e
  }
  hero.onpointerleave = () => {
    pendingPointer = null
    pointerX = pointerY = 0
  }
  function adjust(value) {
    zoom = value === 0 ? 1 : T.MathUtils.clamp(zoom + value, 0.6, 2.2)
    if (!value) angle = tilt = 0
    request()
  }
  el.onwheel = (e) => {
    if (!hero.classList.contains('expanded')) return
    e.preventDefault()
    adjust(-Math.sign(e.deltaY) * 0.08)
  }
  function lost() {
    // The desk may be visible again long before the GPU becomes available.
    // The next navigation will retry WebGL with a fresh context.
    if (!disposed && el.isConnected) onLost?.()
  }
  canvas.addEventListener('webglcontextlost',lost)
  select(initial)
  return {
    select,
    adjust,
    inspect,
    cover(on) {
      covered=on
      last=0
      if(!on)request()
    },
    get playing() {
      return playing
    },
    toggle() {
      playing = !playing
      last = 0
      request()
    },
    dispose() {
      if (disposed) return
      disposed = true
      canvas.removeEventListener('webglcontextlost',lost)
      el.onpointerdown=el.onlostpointercapture=el.onpointermove=el.onkeydown=el.onwheel=null
      pointers.clear()
      cancelAnimationFrame(frame)
      sizing.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange', request)
      dialogs.disconnect()
      homeAbort.abort()
      manager.onLoad=undefined
      hero.onpointermove=hero.onpointerleave=null
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
        o.geometry?.dispose()
        if (o.material?.map) materialMaps.add(o.material.map)
        o.material?.dispose()
      })
      materialMaps.forEach((m) => m.dispose())
      renderer.dispose()
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
