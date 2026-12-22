import * as T from 'three'
const TAU = 2 * Math.PI,
  rad = Math.PI / 180
const vertexShader = `varying vec2 st; varying vec3 n; void main(){ st=uv; n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`
const fragmentShader = `varying vec2 st; varying vec3 n;
uniform sampler2D surface,clouds,cities;
uniform vec3 light;
uniform float sky,bright,detail,time,city,exposure;
void main(){
 vec3 N=normalize(n); float mu=dot(N,light); float lit=smoothstep(-.13,.22,mu);
 vec3 d=texture2D(surface,st).rgb;
 float cloud=texture2D(clouds,st+vec2(time*.021,0.)).r;
 float ocean=smoothstep(.016,.15,d.b-d.r);
 float spec=pow(max(0.,dot(normalize(light+vec3(0.,0.,1.)),N)),17.);
 vec3 land=d*vec3(1.02,1.01,.99);
 vec3 water=vec3(.014,.074,.17)+d*vec3(.25,.54,.78)+spec*vec3(.23,.3,.35);
 vec3 earth=mix(land,water,ocean);
 earth=mix(earth,vec3(1.,1.,1.),smoothstep(.03,.92,cloud)*.94);
 vec3 day=earth*(.57+.48*sqrt(max(0.,mu)))+vec3(.015,.035,.079);
 vec3 lights=texture2D(cities,st).rgb;
 float edge=1.-abs(N.z);
 vec3 night=vec3(.005,.018,.06)+earth*vec3(.023,.043,.085)+lights*vec3(2.35,1.55,.8)*city;
 vec3 rgb=mix(night,day,lit);
 rgb+=vec3(.08,.33,.72)*pow(edge,2.6)*(.37+lit*.74)+vec3(.50,.81,1.)*pow(edge,14.)*(.46+.54*lit);
 vec3 planet=mix(vec3(.45,.51,.63),d,detail)*(.12+1.12*pow(max(mu,0.),.46))+vec3(.12,.19,.32)*pow(edge,3.);
 vec3 fire=mix(vec3(.99,.62,.15),d,detail)*vec3(1.7,1.6,1.3)+vec3(.31,.12,.01);
 gl_FragColor=vec4(mix(mix(planet,fire*exposure,bright),rgb,sky),1.);
}`
const haloShader = `varying vec3 n;uniform float fire; uniform float size;uniform vec3 light;void main(){
 float d=length(normalize(n).xy)*size;
 float glow=exp(-max(0.,d-.99)*30.)*.56+exp(-max(0.,d-1.)*9.)*.22;
 vec3 c=mix(vec3(.11,.46,1.)*(.8+.6*dot(n,light)),vec3(1.,.45,.067),fire);
 gl_FragColor=vec4(c,glow);}`
// d in the halo is the projected radius of a point on the shell.
const seq = (n, f) => Array.from({ length: n + 1 }, (_, i) => f((i / n) * TAU))
const parallel = (lat, r = 1.006) =>
  seq(180, (t) => [r * Math.cos(lat) * Math.cos(t), r * Math.sin(lat), r * Math.cos(lat) * Math.sin(t)])
export function astronomy(a, s) {
  const { group, mesh, sphere, path, texture, label, frame, root } = a
  const i = s.index,
    solar = s.course.id === 'planets',
    orbit = !solar && [3, 4].includes(i)
  const layer = group(),
    track = group(layer),
    axis = group(track),
    spin = group(axis)
  const type = solar ? ['sun', 'moon', 'earth', 'mars', 'jupiter', 'saturn'][i] : 'earth'
  a.hideSun(solar || orbit)
  const baseSun = new T.Vector3(-0.87, 0.05, 0.48).normalize()
  if (!solar && i === 5) baseSun.set(-1, 0, 0)
  const sunDir = baseSun.clone(),
    orientation = new T.Quaternion()
  let wedge, tiltText, reference, polarNote
  if (!solar && i === 0) {
    reference = group(track)
    path(
      [
        [0, 1, 0],
        [0, 1.3, 0],
      ],
      0xaccaff,
      reference,
      0.78,
      0.028,
    )
    wedge = path(
      seq(60, () => [0, 0, 0]),
      0xcddfff,
      reference,
      0.9,
    )
    wedge.frustumCulled = false
    tiltText = label('', [0.2, 1.24, 0], reference, 'degrees')
  }
  function globe(kind, parent, r = 1, light = sunDir) {
    const earth = kind === 'earth',
      fire = kind === 'sun'
    const uniforms = {
      surface: { value: texture(earth ? 'earth' : '2k_' + kind) },
      cities: { value: texture('2k_earth_nightmap') },
      clouds: { value: texture('2k_earth_clouds') },
      sky: { value: +earth },
      bright: { value: +fire },
      exposure: { value: 1 },
      detail: { value: 1 },
      light: { value: light },
      time: { value: 0 },
      city: { value: 1 },
    }
    const mat = new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader })
    sphere(r, mat, parent, 128)
    if (earth || fire) {
      const size = fire ? 1.95 : 1.37
      const m = new T.ShaderMaterial({
        uniforms: { fire: { value: +fire }, size: { value: size }, light: { value: light } },
        vertexShader,
        fragmentShader: haloShader,
        side: T.BackSide,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
      sphere(r * size, m, parent, 96)
    }
    return uniforms
  }
  let uni = globe(type, spin)
  const lattice = group(spin),
    guide = group(axis),
    extra = group(axis)
  for (let l = -75; l < 90; l += 15) path(parallel(l * rad), '#a9d9ff', lattice, 0.38)
  for (let l = 0; l < 180; l += 15)
    path(
      seq(160, (t) => [
        Math.cos(l * rad) * Math.cos(t) * 1.005,
        Math.sin(t) * 1.005,
        Math.cos(t) * Math.sin(l * rad) * 1.005,
      ]),
      '#b3d8ff',
      lattice,
      0.38,
    )
  path(parallel(0), '#ffc875', guide, 0.95, 0.048)
  for (const k of [-1, 1]) {
    path(
      [
        [0, k * 0.986, 0],
        [0, k * 1.31, 0],
      ],
      '#f0f9ff',
      guide,
      0.94,
      0.032,
    )
    sphere(0.014, new T.MeshBasicMaterial({ color: 0xd9ebff }), guide, 12).position.y = k * 1.303
  }
  const pole = label('地轴', [0.15, 1.32, 0.01], guide, 'axis'),
    equator = label('赤道', [1.23, 0, 0.02], guide, 'gold')
  path(
    [
      [1, 0, 0],
      [1.17, 0, 0],
    ],
    '#ffcb75',
    guide,
    0.84,
    0.035,
  )
  const point = (t, r = 1.29) => new T.Vector3(Math.sin(t) * r, 0.25, Math.cos(t) * r)
  if (!solar && !orbit) {
    for (let k = 0; k < 2; k++) {
      const start = k * Math.PI + 1.29,
        end = start + Math.PI - 0.34
      const curve = new T.CatmullRomCurve3(
        Array.from({ length: 85 }, (_, j) => point(start + ((end - start) * j) / 84)),
      )
      const m = new T.MeshBasicMaterial({ color: 0x62e3ff })
      mesh(new T.TubeGeometry(curve, 100, 0.006, 6, false), m, extra)
      let arrow = mesh(new T.ConeGeometry(0.04, 0.147, 14), m, extra)
      arrow.position.copy(point(end))
      arrow.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), curve.getTangent(1))
    }
  }
  let marker, local, motion, sun, polarcircle
  let seasonLabels = []
  if (orbit) {
    sun = group(layer)
    globe('sun', sun, 0.385)
    path(parallel(0, 1.88), '#aebbea', layer, 0.59)
    path(parallel(0, 1.92), '#adbfee', layer, 0.22, 0.034)
    track.scale.setScalar(0.32)
    const names = ['冬至', '春分', '夏至', '秋分']
    for (let j = 0; j < 4; j++) {
      const x = Math.cos((j * Math.PI) / 2),
        z = -Math.sin((j * Math.PI) / 2)
      const b = group(layer)
      b.position.set(1.88 * x, 0, 1.88 * z)
      sphere(0.032, new T.MeshBasicMaterial({ color: 0xffcd77 }), b)
      seasonLabels.push(label(names[j], [0.4 * x, 0, 0.44 * z], b, 'gold'))
      if (i === 4) {
        const g = group(b)
        g.scale.setScalar(0.18)
        seasonLabels[j].dir = new T.Vector3(-x, 0, -z)
        globe('earth', g, 1, seasonLabels[j].dir)
        path(
          [
            [0, -1.5, 0],
            [0, 1.5, 0],
          ],
          '#dbecff',
          g,
        )
        g.rotation.z = -23.5 * rad
        seasonLabels[j].small = g
      }
    }
    label('太阳', [0, -0.63, 0], sun, 'gold')
    layer.rotation.x = 0.48
    frame(3.52, 5.43)
  } else if (solar && i === 5) {
    for (let j = 0; j < 85; j++) {
      const r = 1.18 + j * 0.009
      if (j > 55 && j < 61) continue
      mesh(
        new T.RingGeometry(r, r + 0.0095, 132),
        new T.MeshBasicMaterial({
          color: new T.Color().setHSL(0.1, 0.26, 0.45 + 0.1 * Math.sin(j * 0.7)),
          side: T.DoubleSide,
          transparent: true,
          opacity: 0.67 + 0.23 * Math.cos(j * 0.81),
        }),
        axis,
      ).rotation.x = -Math.PI / 2
    }
    frame(3.58, 4.48)
  } else frame(3.08, 3.72)
  if (!solar && !orbit && i === 2) {
    local = []
    for (const lon of [90, 120]) {
      const arm = group(spin)
      arm.rotation.y = (lon + 90) * rad
      path(
        Array.from({ length: 91 }, (_, k) => [
          0,
          Math.sin((k - 45) * 2 * rad) * 1.012,
          Math.cos((k - 45) * 2 * rad) * 1.012,
        ]),
        '#ffc562',
        arm,
        1,
      )
      local.push(label(lon + '°E', [0, lon === 90 ? 0.33 : -0.27, 1.05], arm, 'gold'))
    }
  }
  if (!solar && i === 5) {
    path(parallel(75 * rad, 1.02), '#fff0af', axis, 1)
    marker = sphere(0.035, new T.MeshBasicMaterial({ color: 0xffb64d }), spin)
    marker.position.set(0.264, 0.99, 0)
    polarcircle = path(parallel(0), '#ffe27e', axis, 0.98, 0.028)
    polarNote = label('', [-0.66, 0.84, 0.28], track, 'gold')
  }
  if (!solar && i === 1) {
    marker = sphere(0.021, new T.MeshBasicMaterial({ color: 0xffb64d }), spin)
    marker.position.set(-0.25, 0.3, -0.952)
    motion = label('白昼', [0, 0, 0], marker, 'gold')
  }
  const vec = new T.Vector3(),
    zero = new T.Vector3()
  let previousTilt
  return (p, st, rx, ry) => {
    let tilt = solar ? [7, 1.5, 23.5, 25, 3, 26.7][i] : st.param
    guide.visible = st.layers[0]
    lattice.visible = st.layers[1]
    extra.visible = st.layers[0] && i === 0
    pole.show = equator.show = guide.visible && !orbit && Math.abs(rx) < 1.07
    if (solar) {
      if (i === 0) uni.exposure.value = st.param / 100
      uni.detail.value = +st.layers[2]
      uni.sky.value = +(type === 'earth' && st.layers[2])
      sunDir.set(Math.sin(st.param * rad), 0.18, Math.cos(st.param * rad)).normalize()
    } else {
      uni.city.value = +st.layers[2]
      if (!orbit) {
        sunDir.copy(baseSun).applyQuaternion(root.quaternion)
        const hidden = !(sunDir.x < -0.42 && Math.abs(sunDir.y) < 0.42)
        a.hideSun(hidden)
      }
    }
    if (reference) {
      tiltText.show = reference.visible =
        st.layers[0] && Math.abs(rx) < 0.66 && Math.cos(ry) > 0.67 && tilt > 4
    }
    if (reference && previousTilt !== tilt) {
      tiltText.el.textContent = tilt + '°'
      tiltText.pin.position.set(1.29 * Math.sin((tilt * rad) / 2), 1.29 * Math.cos((tilt * rad) / 2), 0)
      const attr = wedge.geometry.attributes.position
      for (let j = 0; j < attr.count; j++) {
        const t = (j / (attr.count - 1)) * tilt * rad
        attr.setXYZ(j, 1.175 * Math.sin(t), 1.175 * Math.cos(t), 0)
      }
      attr.needsUpdate = true
    }
    if (orbit) {
      track.position.set(Math.cos(p * TAU) * 1.88, 0, -Math.sin(p * TAU) * 1.88)
      // Only need positions of the light, Earth and seasons; the renderer updates the whole tree later.
      const sunPosition = sun.getWorldPosition(vec)
      sunDir.copy(sunPosition).sub(track.getWorldPosition(zero)).normalize()
      for (const a of seasonLabels) {
        if (a.small) {
          a.dir.copy(sunPosition).sub(a.pin.parent.getWorldPosition(zero)).normalize()
          a.small.rotation.z = -tilt * rad
          a.small.visible = a.pin.parent.position.distanceTo(track.position) > 0.5
        }
      }
    }
    axis.rotation.set(0, 0, -tilt * rad)
    track.rotation.x = orbit ? 0 : solar ? 0.24 : 0.13
    spin.rotation.y = -3.72 + TAU * p * (orbit ? 6 : 1)
    uni.time.value = p
    if (polarcircle) {
      if (tilt !== previousTilt) {
        polarcircle.scale.setScalar(Math.sin(tilt * rad))
        polarcircle.position.y = Math.cos(tilt * rad)
        polarNote.el.textContent = '北极圈  ' + Number((90 - tilt).toFixed(1)) + '°N'
      }
      polarNote.show = guide.visible
    }
    previousTilt = tilt
    if (motion) {
      marker.getWorldPosition(vec)
      const phase = vec.dot(sunDir) > 0 ? '白昼' : '黑夜'
      if (motion.el.textContent !== phase) motion.el.textContent = phase
      motion.show = vec.z > 0
    }
    if (local) {
      // Subsolar longitude in the texture frame, with east positive.
      vec.copy(sunDir).applyQuaternion(spin.getWorldQuaternion(orientation).invert())
      const subsolar = Math.atan2(-vec.z, vec.x) / rad
      local.forEach((tag, k) => {
        const lon = [90, 120][k],
          minute = Math.floor((36 + (lon - subsolar) / 15) * 60) % 1440
        tag.show = tag.pin.getWorldPosition(vec).z > 0.04
        tag.el.textContent = `${lon}°E  ${('0' + Math.floor(minute / 60)).slice(-2)}:${('0' + (minute % 60)).slice(-2)}`
      })
    }
  }
}
