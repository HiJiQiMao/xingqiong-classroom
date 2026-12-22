// Original apparatus for the immersive lab. Distances on the orbital stage are illustrative.
import * as T from 'three'
import { solve, fixed, planets, refraction, orbitalPair } from './physics3.js'
const pi = Math.PI,
  tau = pi * 2,
  rad = pi / 180
const samples = (f, count = 192) => Array.from({ length: count + 1 }, (_, i) => f(i / count))
const vertexShader = `varying vec2 st; varying vec3 n; void main(){st=uv; n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const surfaceShader = `varying vec2 st; varying vec3 n;
uniform sampler2D surface,night,cloud;uniform float earth;
void main(){
 vec3 N=normalize(n), L=normalize(vec3(-.87,.60,.34));float l=dot(N,L);
 float day=smoothstep(-.15,.19,l), edge=1.-max(0.,N.z);
 vec3 base=texture2D(surface,st).rgb;
 vec3 water=vec3(.006,.105,.29)+vec3(.26,.36,.54)*base;
 float sea=smoothstep(.015,.145,base.b-base.r);
 float spec=pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),36.);
 float cloudiness=smoothstep(.03,.94,texture2D(cloud,st).r);
 vec3 paint=mix(base*vec3(1.02,1.08,1.02),water+spec*vec3(.34,.42,.46),sea);
 paint=mix(paint,vec3(1.,.99,1.),cloudiness*.96);
 vec3 city=texture2D(night,st).rgb*vec3(2.9,1.9,1.2)*(1.-cloudiness*.52);
 vec3 sun=mix(base*1.15,paint,earth)*(.33+.75*sqrt(max(0.,l)))+vec3(.012,.035,.078);
 vec3 dark=vec3(.005,.012,.047)+base*vec3(.026,.045,.09)+earth*(city+vec3(.025,.046,.084)*cloudiness);
 vec3 col=mix(dark,sun,day);
 col+=vec3(.14,.38,.91)*pow(edge,2.8)*(.27+day*.8)*(.36+.64*earth);
 col+=vec3(.41,.91,1.)*pow(edge,12.)*(.3+.75*day)*(.42+.58*earth);
 gl_FragColor=vec4(col,1.);
}`
const hazeShader = `varying vec3 n;uniform vec3 glow;
void main(){vec3 N=normalize(n);float h=max(0.,length(N.xy)*1.74-1.);
float d=max(0.,dot(normalize(vec3(-.9,.67,0.)),N));
float a=(.52+d*1.42)*(exp(-h*6.)*.20+exp(-h*33.)*.49+exp(-h*79.)*.42);
gl_FragColor=vec4(glow,a);}`
export function newModels(kit) {
  const { model, group, box, mesh, ball, cyl, tag, grip, line, lit, texture, fit } = kit
  const ice = 0xceebff,
    alloy = 0x98b0d1,
    graphite = 0x172647,
    cobalt = 0x4167fa,
    gold = 0xffad37
  function beam(arr, color, thickness = 0.009, alpha = 1, parent = model) {
    const curve = new T.CatmullRomCurve3(arr.map((a) => new T.Vector3(...a)))
    const mat = new T.MeshBasicMaterial({
      color,
      toneMapped:false,
      opacity: alpha,
      transparent: alpha < 1,
      depthWrite: alpha === 1,
      blending: alpha === 1 || kit.light() ? T.NormalBlending : T.AdditiveBlending,
    })
    return mesh(
      new T.TubeGeometry(curve, Math.max(2, arr.length - 1), thickness, 6, false),
      mat,
      parent,
      [0, 0, 0],
    )
  }
  function orbit(v, reference) {
    const light = kit.light()
    const bodyGravity = v.g, body = planets[v.g],
      earth = v.g === 9.81,
      initialRadius = 2.46 + v.altitude / 1100,
      initialPeer = reference ? 2.46 + reference / 1100 : 0
    let r = initialRadius, outer = initialPeer
    fit(2 * Math.max(r, outer) + 1.36, 4.45)
    const shell = group(),
      plane = group(),
      craft = group(plane)
    shell.rotation.y = -2.89
    const surface = texture(body.surface)
    mesh(
      new T.SphereGeometry(1.61, 144, 100),
      new T.ShaderMaterial({
        vertexShader,
        fragmentShader: surfaceShader,
        uniforms: {
          earth: { value: +earth },
          surface: { value: surface },
          night: { value: earth ? texture('2k_earth_nightmap.jpg') : surface },
          cloud: { value: earth ? texture('2k_earth_clouds.jpg') : surface },
        },
      }),
      shell,
      [0, 0, 0],
    )
    const hue = earth ? 0x60b6ff : v.g === 1.62 ? 0x657088 : 0xff9068
    const haze = new T.ShaderMaterial({
      vertexShader,
      fragmentShader: hazeShader,
      uniforms: { glow: { value: new T.Color(hue) } },
      transparent: true,
      depthWrite: false,
      side: T.BackSide,
      blending: T.AdditiveBlending,
    })
    mesh(new T.SphereGeometry(1.61 * 1.74, 96, 64), haze, shell, [0, 0, 0])
    plane.rotation.z = v.inclination * rad
    const at = (t) => [r * Math.cos(t), 0, -r * Math.sin(t)]
    const track = samples((t) => at(t * tau))
    const ring = group(plane), secondRing = group(plane)
    beam(track, light ? 0x347bdf : 0x91ddea, 0.009, 1, ring)
    beam(track, 0x40bfe8, 0.021, 0.29, ring)
    beam(track, 0x479be2, 0.05, 0.08, ring)
    const guides = group(plane),
      axes = group()
    line(
      samples((t) => [1.622 * Math.cos(t * tau), 0, 1.622 * Math.sin(t * tau)]),
      0xe7f5ff,
      axes,
      true,
      0.51,
    )
    const trace = group(plane)
    for (const [color, thick, opacity, dist] of [
      [0xc6fbff, 0.011, 1, 1.48],
      [0x56deff, 0.024, 0.36, 1.35],
      [0x47bfef, 0.06, 0.11, 1.18],
    ])
      beam(
        samples((t) => at((t - 1) * dist), 60),
        light && opacity === 1 ? 0x075be6 : color,
        thick,
        opacity,
        trace,
      )
    for (let i = 0; i < 12; i++) ball(i % 3 ? 0.019 : 0.034, at((i * tau) / 12), lit(light ? 0x075be6 : 0xccedff), guides)
    for (const t of [pi * 0.81, pi * 1.53]) {
      const arrow = mesh(new T.ConeGeometry(0.05, 0.15, 12), lit(light ? 0x1756b6 : 0xe7f5ff), guides, at(t))
      arrow.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        new T.Vector3(-Math.sin(t), 0, -Math.cos(t)),
      )
    }
    const marker = group(plane)
    const heightLine = line(
      [
        [1.61, 0, 0],
        [r, 0, 0],
      ],
      light ? 0x824715 : 0xffd687,
      marker,
      true,
      0.88,
    )
    ball(0.037, [1.61, 0, 0], lit(0xffc879), marker)
    const alt = tag(marker, [(1.61 + r) / 2, -0.21, 0], v.altitude + ' km', 'amber altitude')
    // Solar cells, bus, insulated equipment bay, feed and dish.
    const craftBody = group(craft)
    craftBody.rotation.set(0.34, -0.53, -0.77)
    box([0.36, 0.32, 0.34], [0, 0, 0], gold, craftBody, 0.038)
    for (const x of [-1, 1]) {
      box([0.042, 0.33, 0.35], [x * 0.166, 0, 0], ice, craftBody, 0.015)
      cyl(0.036, 0.16, [x * 0.235, 0, 0], alloy, craftBody, 'x')
      const wing = group(craftBody)
      wing.position.x = x * 0.53
      wing.rotation.x = -0.23
      box([0.47, 0.29, 0.022], [0, 0, 0], alloy, wing)
      // One draw call per solar array, retaining both cell colours.
      const cells = new T.InstancedMesh(
        new T.BoxGeometry(0.071, 0.085, 0.03),
        new T.MeshStandardMaterial({ metalness: 0.22, roughness: 0.33 }), 18,
      )
      for (let j = 0; j < 6; j++) {
        for (let k = 0; k < 3; k++) {
          cells.setMatrixAt(j*3+k, new T.Matrix4().makeTranslation(0.076*(j-2.5),0.092*(k-1),0))
          cells.setColorAt(j*3+k, new T.Color((j+k)%2 ? 0x104de2 : 0x233fa4))
        }
      }
      wing.add(cells)
      for (const a of [-1, 1]) box([0.48, 0.012, 0.027], [0, a * 0.145, 0], gold, wing)
    }
    for (let j = 0; j < 4; j++)
      box([0.017, 0.28, 0.03], [j * 0.076 - 0.113, 0, 0.166], 0xc67c1f, craftBody)
    cyl(0.102, 0.093, [0, 0.19, 0], graphite, craftBody)
    cyl(0.06, 0.065, [0, 0.24, 0], lit(0x74faff), craftBody)
    cyl(0.09, 0.12, [0, -0.2, 0], alloy, craftBody)
    mesh(new T.SphereGeometry(0.161, 28, 14, 0, tau, 0, pi / 2), ice, craftBody, [0, -0.29, 0]).scale.y =
      0.57
    cyl(0.011, 0.108, [0, -0.32, 0], gold, craftBody)
    ball(0.023, [0, -0.38, 0], ice, craftBody)
    grip(craft, 'altitude', [0, 0, 0], 'x', 1 / 1100, () =>
      new T.Vector3(...craft.position.toArray()).normalize().applyQuaternion(plane.quaternion),
    )
    let peer, peerLabel, periodRatio
    if (reference) {
      periodRatio = orbitalPair(v, reference, 1).turns
      const other = samples((t) => [outer * Math.cos(t * tau), 0, -outer * Math.sin(t * tau)])
      beam(other, light ? 0xd76b08 : 0xffba52, 0.011, 1, secondRing)
      beam(other, 0xff9c3c, 0.039, 0.24, secondRing)
      peer = group(plane)
      peer.add(craftBody.clone())
      peer.scale.setScalar(0.53)
      craftBody.scale.setScalar(0.53)
      peerLabel = tag(peer, [0, -1.04, 0], 'B', 'amber')
    }
    const label = tag(
      craft,
      [0, reference ? 0.52 : 0.83, 0],
      reference ? 'A' : '人造卫星',
      reference ? 'blue' : 'craft',
    )
    const update = (p, show) => {
      const t = tau * p + 0.025
      trace.rotation.y = marker.rotation.y = t
      axes.visible = guides.visible = show
      craft.position.set(...at(t))
      const loc = craft.getWorldPosition(new T.Vector3())
      const front = loc.z >= 0 || Math.hypot(loc.x, loc.y) > 1.75
      if (peer) {
        const b = tau * p * periodRatio + 0.025
        peer.position.set(outer * Math.cos(b), 0, -outer * Math.sin(b))
        const atB = peer.getWorldPosition(new T.Vector3())
        peerLabel.anchor.visible = atB.z >= 0 || Math.hypot(atB.x, atB.y) > 1.75
      }
      marker.visible = !peer && show && front && Math.hypot(loc.x, loc.y) > 2.68
      label.anchor.visible = front
      alt.anchor.visible = front
    }
    // Only a different planet or a change of satellite count needs a new scene.
    update.adjust = (next, other) => {
      if (next.g !== bodyGravity || !!other !== !!peer) return false
      r = 2.46 + next.altitude / 1100
      outer = other ? 2.46 + other / 1100 : 0
      for (const part of [ring, guides, trace]) part.scale.setScalar(r / initialRadius)
      plane.rotation.z = next.inclination * rad
      fit(2 * Math.max(r, outer) + 1.36, 4.45)
      const attrs = heightLine.geometry.attributes
      attrs.position.setX(1, r)
      attrs.lineDistance.setX(1, r - 1.61)
      attrs.position.needsUpdate = attrs.lineDistance.needsUpdate = true
      heightLine.geometry.computeBoundingSphere()
      alt.anchor.position.x = (1.61 + r) / 2
      alt.element.textContent = next.altitude + ' km'
      if (peer) {
        secondRing.scale.setScalar(outer / initialPeer)
        periodRatio = orbitalPair(next, other, 1).turns
      }
      return true
    }
    return update
  }
  function optics(v) {
    fit(6.2, 5.55)
    const bright = kit.light() && kit.studio
    const i = v.angle * rad,
      refr = refraction(v),
      guide = group()
    const origin = [0, 0, 0.19],
      dot = (angle, r) => [Math.sin(angle) * r, Math.cos(angle) * r, 0.19]
    const dial = group()
    cyl(2.26, 0.21, [0, 0, -0.22], bright?alloy:graphite, dial, 'z', 112)
    cyl(2.17, 0.045, [0, 0, -0.09], bright?0xe6f0fe:0x142448, dial, 'z', 112)
    mesh(new T.TorusGeometry(2.23, 0.036, 12, 144), alloy, dial, [0, 0, -0.055])
    mesh(new T.TorusGeometry(2.12, 0.009, 8, 144), lit(bright?0x44608a:0x737eff), dial, [0, 0, -0.025])
    const block = new T.Shape()
    block.absarc(0, 0, 1.91, pi, 2 * pi, false)
    block.closePath()
    mesh(
      new T.ExtrudeGeometry(block, {
        depth: 0.17,
        bevelEnabled: true,
        bevelSize: 0.014,
        bevelThickness: 0.016,
        curveSegments: 64,
      }),
      new T.MeshPhysicalMaterial({
        color: bright?0x208dd9:0x277bd2,
        clearcoat:.95,clearcoatRoughness:.09,side:T.DoubleSide,
        metalness: 0.32,
        roughness: 0.14,
        transparent: true,
        opacity: bright?.385:.65,
        depthWrite: false,
      }),
      dial,
      [0, 0, -0.055],
    )
    beam(
      [
        [-1.95, 0, 0.13],
        [1.95, 0, 0.13],
      ],
      bright?0x2f6591:0xa1e9ff,
      0.015,
    )
    for (let j = 0; j < 180; j++)
      line(
        [dot(j * 2 * rad, 2.105), dot(j * 2 * rad, j % 5 ? 2.05 : 1.95)],
        bright?(j%5?0x4d718e:0x102e4f):j % 5 ? 0x79a4e7 : 0xe3edff,
        guide,
      )
    line([dot(0, 2.18), dot(pi, 2.18)], bright?0x36466c:ice, guide, true)
    for (const a of [-1, 1])
      for (const b of [0, 1])
        for (const d of [30, 60]) tag(guide, dot(pi * b + a * rad * d, 2.45), d + '°', 'scale')
    tag(guide, [0, 2.42, 0], '空气', 'blue')
    tag(guide, [0, -2.39, 0], 'n = ' + fixed(v.n), 'mint')
    const from = pi + i,
      to = pi - i,
      start = dot(from, 1.76)
    const source = group()
    source.rotation.z = -from
    source.position.set(...start)
    cyl(0.127, 0.47, [0, 0.21, 0], gold, source)
    cyl(0.086, 0.13, [0, -0.04, 0], graphite, source)
    for (let j = 0; j < 4; j++)
      cyl(0.134, 0.036, [0, 0.1 + j * 0.076, 0], j % 2 ? alloy : graphite, source)
    grip(source, 'angle', [0, 0.04, 0], 'x', -0.027)
    const rays = []
    function ray(a, b, c, delay) {
      const bundle = group()
      bundle.position.set(...a)
      const points = [[0, 0, 0], b.map((x, i) => x - a[i])]
      for (const [thick, alpha] of [
        [0.015, 1],
        [0.04, 0.31],
        [0.084, 0.1],
      ])
        beam(points, c, thick, alpha, bundle)
      rays.push([bundle, delay])
    }
    ray(start, origin, bright?0xda3024:0xffb942, 0)
    ray(origin, dot(to, 1.89), bright?0xec6812:0xff9858, 0.5)
    if (refr !== null) ray(origin, dot(refr * rad, 2), bright?0x0755dd:0x5ef5ff, 0.5)
    ball(0.054, origin, lit(bright?0xc43121:0xffefbc))
    beam(
      samples((t) => dot(pi + i * t, 0.68), 30),
      bright?0xa95807:0xffcd65,
      0.01,
      1,
      guide,
    )
    if (refr !== null)
      beam(
        samples((t) => dot(refr * rad * t, 0.72), 30),
        bright?0x004bcb:0x9aeaff,
        0.01,
        1,
        guide,
      )
    const result = tag(
      model,
      [-1.08, 0.65, 0.3],
      refr === null ? '全反射' : '折射 ' + fixed(refr, 1) + '°',
      'mint',
    )
    return (p, show) => {
      guide.visible = show
      result.anchor.visible = p >= 0.99
      for (const [g, delay] of rays) {
        g.visible = !p || p > delay
        g.scale.setScalar(p ? Math.max(0.001, Math.min(1, (p - delay) * 2)) : 1)
      }
    }
  }
  function circuit(v) {
    fit(8.4, 4.8)
    const board=kit.studio&&kit.light()
    const positive=board?0xd92c20:0xff6245,negative=board?0x1053bf:0x66acff
    const result = solve('ohm', v),
      guide = group(),
      path = new T.CurvePath()
    box([7.14, 3.45, 0.27], [0, 0, -0.29], board?alloy:graphite, model, 0.13)
    box([6.94, 3.27, 0.06], [0, 0, -0.12], board?0xe5ecf9:0x214364, model, 0.03)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        cyl(.091,.064,[3.32*s,1.49*t,-.08],alloy,model,'z')
        cyl(.041,.011,[3.32*s,1.49*t,-.046],graphite,model,'z',6)
      }
    if(kit.studio){
      box([6.948,3.281,.016],[0,0,-.157],graphite,model,.007)
      for(const s of [-1,1]){
        for(const y of [1.08,-1.05]){
          const x=s<0?-2.59:2.62
          cyl(.166,.122,[x,y,-.026],alloy,model,'z')
          cyl(.134,.203,[x,y,.096],y>0?positive:negative,model,'z')
          cyl(.081,.026,[x,y,.21],gold,model,'z');cyl(.048,.017,[x,y,.226],graphite,model,'z',6)
        }
      }
    }
    const corners = [
      [-2.59, 0.03, 0.18],
      [-2.59, 1.08, 0.18],
      [2.62, 1.08, 0.18],
      [2.62, -1.05, 0.18],
      [-2.59, -1.05, 0.18],
      [-2.59, 0.03, 0.18],
    ]
    for (let j = 0; j < 5; j++) {
      const a = corners[j],
        b = corners[j + 1]
      if (j === 2) {
        beam([a, [2.62, 0.4, 0.18]], positive, 0.047)
        beam([[2.62, -0.32, 0.18], b], negative, 0.047)
      } else beam([a, b], j < 2 ? positive : negative, 0.047)
      path.add(new T.LineCurve3(new T.Vector3(...a), new T.Vector3(...b)))
      if (j) ball(0.085, a, alloy)
    }
    box([1.07, 1.48, 0.49], [-2.59, 0, 0.2], ice, model, 0.1)
    box([0.97, 1.32, 0.08], [-2.59, 0, 0.46], graphite, model, 0.04)
    cyl(0.261, 0.18, [-2.59, -0.15, 0.55], gold, model, 'z')
    cyl(0.172, 0.2, [-2.59, -0.15, 0.57], 0x674829, model, 'z')
    if(kit.studio){
      for(let i=0;i<24;i++){
        const a=tau*i/24
        cyl(.016,.131,[-2.59+.258*Math.cos(a),-.15+.258*Math.sin(a),.56],gold,model,'z',8)
      }
      for(let i=0;i<13;i++){
        const a=(i-6)*.377
        box([.014,i%3===0?.104:.059,.01],[-2.59+.357*Math.sin(a),-.15+.357*Math.cos(a),.513],alloy,model).rotation.z=-a
      }
      box([.803,.356,.066],[-2.59,.391,.487],0x09131a,model,.033)
    }
    const dial = group()
    dial.position.set(-2.59, -0.15, 0.68)
    dial.rotation.z = (6.5 - v.voltage) * 0.41
    box([0.032, 0.153, 0.03], [0, 0.12, 0], lit(ice), dial)
    grip(dial, 'voltage', [0, 0, 0], 'x', 0.12)
    tag(model, [-2.59, 0.36, 0.56], v.voltage + ' V', 'amber')
    tag(guide, [-3.19, 0.81, 0.3], '+', 'amber')
    tag(guide, [-3.19, -0.77, 0.3], '−', 'blue')

    for (const [i, r] of [v.r1, v.r2].entries()) {
      const x = -0.85 + 2.1 * i,
        y = 1.08
      if (r) {
        cyl(0.225, 1.43, [x, y, 0.18], kit.studio?0xe5c99c:i ? 0x559cff : 0xffb555, model, 'x')
        if(kit.studio){
          const palette=[0x171a22,0x633015,0xd42520,0xff751c,0xfbc122,0x059457,0x124ac0,0x8741c7,0x828790,0xffffff]
          const value=r<10?r*10:r
          for(const [j,color] of [palette[Math.floor(value/10)],palette[value%10],r<10?gold:palette[0],gold].entries()){
            cyl(.228,.089,[x+[-.39,-.197,.008,.391][j],y,.18],color,model,'x',48)
          }
        }
        for (const s of [-1, 1]) cyl(0.24, 0.138, [x + s * 0.66, y, 0.18], alloy, model, 'x')
      } else cyl(0.06, 1.41, [x, y, 0.18], alloy, model, 'x')
      tag(model, [x, y + 0.59, 0.28], r ? `R${i ? '₂' : '₁'}  ${r} Ω` : '导线', i ? 'blue' : 'amber')
      tag(guide, [x, 0.52, 0.23], fixed(r * result.a) + ' V', 'mint')
    }
    const display = tag(model, [0.1, -0.22, 0.18], '', 'ammeter', true)
    box([2.61, 0.69, 0.27], [0.1, -0.22, 0.04], graphite, model, 0.1)
    if(kit.studio){
      box([2.441,.543,.046],[.1,-.22,.177],0x08172a,model,.022)
      for(const y of [-.32,.4]){cyl(.217,.157,[2.62,y,.006],graphite,model,'z');cyl(.166,.125,[2.62,y,.132],gold,model,'z')}
    }
    cyl(0.16, 0.115, [2.62, -0.32, 0.23], alloy, model, 'z')
    cyl(0.16, 0.115, [2.62, 0.4, 0.23], alloy, model, 'z')
    const lever = group()
    lever.position.set(2.62, -0.32, 0.33)
    box([0.155, 0.86, 0.15], [0, 0.36, 0], gold, lever, 0.07)
    if(kit.studio){
      box([.216,.259,.207],[0,.722,0],0xe6331c,lever,.047)
      cyl(.081,.21,[0,0,.014],alloy,lever,'z');cyl(.044,.02,[0,0,.126],graphite,lever,'z',6)
    }
    const particles = Array.from({ length: 28 }, () => ball(0.061, [0, 0, 0], lit(board?0xffac18:0x88ffeb)))
    return (p, show) => {
      const on = p >= 0.08
      guide.visible = show && on
      lever.rotation.z = Math.max(0, 1 - p / 0.08) * 0.97
      display.element.textContent = on ? 'I = ' + fixed(result.a, 3) + ' A' : '电路断开'
      particles.forEach((dot, j) => {
        dot.visible = on
        if (on)
          dot.position.copy(path.getPoint((j / particles.length + (p - 0.08) * (0.65 + result.a)) % 1))
      })
    }
  }
  return { planets: orbit, bend: optics, ohm: circuit }
}
