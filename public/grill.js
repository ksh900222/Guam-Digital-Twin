import * as T from './three.module.min.js'
const { PI, cos, sin } = Math
const V = T.Vector3
export function grill(scene, u, k) {
  const {
    frame,
    world,
    put,
    block,
    beam,
    pole,
    ball,
    round,
    cushion,
    matte,
    flush,
    sign,
    stop,
    plant,
    rail,
    line,
    ellipse,
    D,
    timber,
    oak,
    grit,
    stone,
    chrome,
    glow,
    range,
    fern,
  } = k
  const first = scene.children.length
  const steel = 0xb6afa6,
    wood = 0xffe3be,
    blue = 0x154d98,
    black = 0x252123
  // Work in the restaurant's local floor plane. Shape UVs are projected in metres.
  function slab(path, y, h, mat, color, holes = []) {
    const shape = new T.Shape(line(path))
    shape.holes = holes.map((p) => new T.Path(line(p)))
    const g = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 32 }).rotateX(
      -PI / 2,
    )
    put(g, 0, D + y, 0, 1, 1, 1, color, 0, mat)
  }
  const patio = [
    [11.6, 134],
    [16, 129.4],
    [24, 129.4],
    [29.5, 136],
    [29.5, 152],
    [26, 158.5],
    [11.6, 158.5],
  ]
  world()
  slab(patio, -3.5, 3.48, stone, 0xbda68b)
  slab(patio, -0.019, 0.065, grit, 0xe5ddd7)
  slab(patio, -0.41, 0.3, matte, 0xcbbfb3)
  rail(11.64, 134, 11.64, 158.5, D + 0.04)
  rail(11.64, 134, 16, 129.4, D + 0.04)
  rail(11.64, 158.5, 26, 158.5, D + 0.04)
  block(11.59, D - 0.23, 146.25, 0.17, 0.42, 24.6, 0x49372c)
  for (let j = 0; j < 16; j++)
    for (let k of [-1, 1])
      block(11.49, D - 0.067, 134 + (24.5 * j) / 15 + k * 0.074, 0.047, 0.24, 0.129, steel, 0, chrome)
  for (let i = 0; i < 22; i++) {
    k.bush(10.8, D - 2.82, 134 + i * 1.17, 6.67, 1.57)
    fern(10, D - 3.14, 134 + i * 1.17, 2, range(0, 6))
  }
  for (let z of [154.75, 157.21]) {
    block(13.38, D + 1.93, z, 0.09, 2.37, 2.37, 0xead8b7)
    block(13.38, D + 3.17, z, 0.19, 0.14, 2.48, black)
    block(13.38, D + 1.61, z + 1.21, 0.08, 3.22, 0.07, black)
  }
  const roof = ellipse(21.6, 144, 9.63, 14.85, 96)
  const holes = [140.5, 147.5].map((z) => ellipse(21, z, 1.82, 1.82, 48))
  const soffit = timber.clone(),
    plankFinish = timber.onBeforeCompile
  soffit.onBeforeCompile = (s) => {
    plankFinish(s)
    s.uniforms.scaleUV.value = 0.63
    s.uniforms.gain.value = 1.46
  }
  slab(roof, 3.28, 0.16, soffit, 0xe9d8c6, holes)
  // Fold the curved soffit into a narrow wooden fascia. Leave a
  // continuous recessed joint below the projecting weather cap.
  slab(ellipse(21.6, 144, 9.666, 14.886, 96), 3.44, 0.193, soffit, 0xd3b396, holes)
  slab(roof, 3.633, 0.051, matte, 0x493327, holes)
  slab(ellipse(21.6, 144, 9.708, 14.928, 96), 3.684, 0.116, matte, 0xe4d2bc, holes)
  slab(roof, 3.8, 0.05, matte, 0x463b36, holes)
  const reveal = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.92 })
  for (let z of [140.5, 147.5]) {
    const tube = new T.CylinderGeometry(1.8, 1.8, 0.63, 48, 1, true)
    put(tube, 21, D + 3.55, z, 1, 1, 1, 0xfff7ec, 0, reveal)
    const lip = new T.TorusGeometry(1.807, 0.038, 8, 64).rotateX(Math.PI / 2)
    put(lip, 21, D + 3.25, z, 1, 1, 1, 0xcebfa9)
  }
  const plaster = new T.MeshPhongMaterial({ shininess: 8, specular: 0x080808 })
  plaster.onBeforeCompile = (s) => {
    s.uniforms.night = u.evening
    s.vertexShader =
      'varying vec3 local;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocal=position;')
    s.fragmentShader =
      'varying vec3 local;uniform float night;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   float d=abs(local.y-.242);
   float lobe=exp(-d*8.-9.*pow(local.z/(1.+6.*d),2.))*smoothstep(.0,.04,d);
   outgoingLight=outgoingLight*(.83-.27*pow(2.*abs(local.y),5.))+vec3(1.,.59,.235)*lobe*(1.1+1.7*night);
   #include <opaque_fragment>`,
      )
  }
  const column = new T.CylinderGeometry(0.476, 0.5, 1, 32)
  const foot = new T.CylinderGeometry(0.33, 0.33, 0.16, 32)
  for (const [x, z] of [
    [17.23, 131.67],
    [17.6, 139.9],
    [17.6, 145.2],
    [17.6, 150.8],
    [20.5, 155],
    [23.65, 131.35],
    [24.1, 142],
    [24.1, 147],
    [23.5, 153.1],
  ]) {
    frame(x, D, z)
    if (x < 21) {
      put(column, 0, 1.65, 0, 0.652, 3.31, 0.652, 0xfff9f1, 0, plaster)
      put(foot, 0, 0.096, 0, 1, 1, 1, 0xb7a797)
      put(foot, 0, 3.242, 0, 1, 0.465, 1, 0xc2b298)
    } else {
      block(0, 1.65, 0, 0.61, 3.31, 0.61, 0xfff8f1, 0, plaster)
      block(0, 0.096, 0, 0.63, 0.16, 0.63, 0xa29b90)
    }
    for (let a of [-1, 1]) {
      block(a * 0.337, 2.45, 0, 0.09, 0.304, 0.118, black)
      for (let s of [-1, 1]) block(a * 0.337, 2.45 + s * 0.155, 0, 0.087, 0.006, 0.108, 0xffe1a5, 0, glow)
    }
    stop(x, z, 0.344)
  }
  world()
  for (let j = 0; j < 42; j++) {
    let a = (j * PI) / 21
    put(round, 21.6 + 8.91 * cos(a), D + 3.269, 144 + 14 * sin(a), 0.074, 0.025, 0.074, 0xfff0c7, 0, glow)
  }
  const rotor = new T.MeshLambertMaterial()
  rotor.onBeforeCompile = (s) => {
    s.uniforms.phase = u.clock
    s.vertexShader =
      'uniform float phase;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     float a=phase*3.4;
     vec2 center=vec2(-.521,0.);
     vec2 p=(transformed.xz*vec2(.85,.139))-center;
     transformed.xz=(mat2(cos(a),sin(a),-sin(a),cos(a))*p+center)/vec2(.85,.139);`,
      )
  }
  for (let x of [15.99, 22.3, 26])
    for (let z of [137.2, 144, 150.6]) {
      if (x === 22.3 && z === 144) continue
      frame(x, D, z)
      put(pole, 0, 3.05, 0, 0.028, 0.48, 0.028, black)
      put(round, 0, 2.83, 0, 0.142, 0.149, 0.142, black)
      put(round, 0, 2.752, 0, 0.09, 0.012, 0.09, 0xffe8b5, 0, glow)
      for (let j = 0; j < 5; j++) {
        const a = j * PI * 0.4 + z
        block(0.521 * cos(a), 2.84, -0.521 * sin(a), 0.85, 0.024, 0.139, black, a, rotor, 0)
      }
    }
  world()
  // Stucco service building with bronze fish and inset access doors.
  block(28, D + 1.63, 144, 6, 3.33, 16, 0xfff9f2)
  block(25.15, D + 1.61, 152.52, 6.7, 3.37, 1.12, 0xfff9f0)
  block(26.85, D + 3.5, 144, 8, 0.54, 16.9, 0xf8efe3)
  stop(28, 144, 3.08, 8.12)
  stop(25.15, 152.5, 3.41, 0.62)
  for (let z of [137.2, 149.9]) {
    block(24.956, D + 1.19, z, 0.12, 2.38, 1.19, 0xc5b9a5)
    block(24.88, D + 1.15, z, 0.056, 2.3, 1.04, 0xf3ede6)
    block(24.816, D + 1.15, z - 0.33, 0.05, 0.36, 0.031, steel, 0, chrome)
  }
  for (let j = 0; j < 6; j++) {
    const x = 22.43 + (j % 3) * 0.71,
      y = 1.78 + 0.35 * (j % 2) + Math.floor(j / 3) * 0.62
    put(ball, x, D + y, 151.91, 0.29, 0.123, 0.052, 0x89603c)
    put(ball, x + 0.28, D + y, 151.91, 0.065, 0.112, 0.039, 0x674327)
    for (let i = -2; i <= 2; i++) put(ball, x + 0.062 * i, D + y, 151.854, 0.014, 0.09, 0.008, 0xcb9963)
  }
  // Bar with a bowed front, end returns, luminous kickboard and bottle wells.
  const counter = new T.MeshPhongMaterial({ shininess: 77, specular: 0x76706c })
  const curve = (r) =>
    Array.from({ length: 49 }, (_, i) => {
      const a = (i * PI) / 48
      return [23.3 - r * sin(a), 144 + (r + 1.2) * cos(a)]
    })
  for (const [r, h, t, m, c] of [
    [3.37, 0.04, 0.12, glow, 0xffd48a],
    [3.41, 0.16, 0.87, stone, 0xe3dbd7],
    [3.48, 1.03, 0.04, glow, 0xffe1a5],
    [3.72, 1.07, 0.094, counter, 0xe8d9bb],
  ])
    slab(curve(r), h, t, m, c)
  stop(21.67, 144, 1.9, 3.68)
  stop(22.4, 144, 1.16, 4.94)
  for (let j = 1; j <= 10; j++) {
    const a = (j * PI) / 11,
      x = 23.3 - 4.18 * sin(a),
      z = 144 + 5.37 * cos(a)
    frame(x, D, z, a - PI)
    put(cushion, 0, 0.819, 0, 0.425, 0.093, 0.42, 0x705341)
    block(0, 1.008, -0.176, 0.435, 0.342, 0.06, 0x745443, 0, timber, 0.144)
    for (let b of [-1, 1]) {
      for (let d of [-1, 1])
        beam(new V(b * 0.214, 0, d * 0.21), new V(b * 0.147, 0.794, d * 0.141), 0.015, black)
      block(0, 0.31, b * 0.18, 0.375, 0.018, 0.024, black)
      block(b * 0.18, 0.31, 0, 0.024, 0.018, 0.38, black)
    }
    stop(x, z, 0.27)
  }
  world()
  for (let j = 0; j < 3; j++) {
    block(24.58, D + 1.15 + 0.5 * j, 144, 0.78, 0.069, 5.3, 0x61412f, 0, oak)
    block(24.26, D + 1.108 + 0.5 * j, 144, 0.035, 0.018, 5.2, 0xffe3a1, 0, glow)
  }
  const bottle = new T.MeshPhongMaterial({ shininess: 115, specular: 0xeae9e3 })
  bottle.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
     vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     float horizon=1.-smoothstep(.27,.52,abs(r.y));
     outgoingLight+=horizon*(vec3(.67,.81,.95)*pow(max(0.,-r.x),18.)+vec3(1.,.78,.56)*pow(abs(r.z),46.));
     #include <opaque_fragment>`,
    )
  }
  for (let j = 0; j < 110; j++) {
    let x = j < 44 ? range(20.64, 21.21) : 24.5,
      z = j < 44 ? range(141.49, 146.51) : 141.61 + (j % 22) * 0.227
    let y = D + (j < 44 ? 1.17 : 1.19 + 0.5 * Math.floor((j - 44) / 22))
    let h = range(0.168, 0.28),
      r = range(0.036, 0.061),
      c = [0x314f20, 0x733819, 0xabc4cb, 0x281615, 0xddddbe, 0x446753][j % 6]
    put(round, x, y + h / 2, z, r, h, r, c, 0, bottle)
    put(ball, x, y + h, z, r, 0.039, r, c, 0, bottle)
    put(pole, x, y + h + 0.053, z, 0.019, 0.108, 0.019, c, 0, bottle)
    put(pole, x, y + h + 0.11, z, 0.021, 0.024, 0.021, 0xb89749)
    put(
      round,
      x,
      y + h * 0.52,
      z,
      r + 0.001,
      h * 0.48,
      r + 0.001,
      [0xe2cfa2, 0xf3f0d9, 0x843b21, black][j % 4],
    )
  }
  flush(scene, true)
  // Tumblers and stemware sit just inside the curved stone lip.
  const glass = new T.MeshPhongMaterial({
    transparent: true,
    opacity: 0.27,
    depthWrite: false,
    shininess: 120,
    specular: 0xffffff,
  })
  glass.userData.finish = 'glass'
  const rim = new T.TorusGeometry(0.037, 0.0026, 5, 18)
  const cup = new T.CylinderGeometry(0.037, 0.031, 0.116, 18, 1, true)
  for (let j = 0; j < 2; j++)
    for (let i = -24; i <= 24; i++) {
      if (Math.abs(i) % 13 > 9) continue
      const a = PI / 2 + i * 0.022,
        r = 3.59 - j * 0.096
      const x = 23.3 - r * sin(a),
        z = 144 + (r + 1.2) * cos(a)
      const stem = i < 0 ? 0.064 : 0
      put(pole, x, D + 1.169, z, 0.032, 0.009, 0.032, 0xb1cbcc, 0, bottle)
      if (stem) put(pole, x, D + 1.17 + stem / 2, z, 0.004, stem, 0.004, 0xe4f7ff, 0, bottle)
      put(cup, x, D + 1.229 + stem, z, 1, 1, 1, 0xc7e8ff, 0, glass)
      put(rim, x, D + 1.287 + stem, z, 1, 1, 1, 0xe8faff, 0, bottle, PI / 2)
      put(pole, x, D + 1.174 + stem, z, 0.031, 0.006, 0.031, 0x95afc4, 0, bottle)
    }
  flush(scene, true)
  // Soft floor occlusion under props beyond the small screen-space shading radius.
  const floorShade = new T.PlaneGeometry().rotateX(-PI / 2)
  const occlusion = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader:
      'varying vec2 v; void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 v;void main(){gl_FragColor=vec4(.015,.008,.004,.43*pow(1.-smoothstep(.01,.5,length(v)),2.));}',
  })
  for (let [x, z, s] of [
    [17.23, 131.67, 1.8],
    [17.6, 139.9, 1.8],
    [17.6, 145.2, 1.8],
    [17.6, 150.8, 1.8],
    [20.5, 155, 1.8],
    [21, 144, 6],
  ]) {
    put(floorShade, x, D + 0.049, z, s, 1, s, 0xffffff, 0, occlusion)
  }
  // Seafront table at 13:01–13:47. The viewer can stand up and walk around it.
  function lunch() {
    for (const side of [-1, 1]) {
      block(0, 0.796, side * 0.366, 0.65, 0.004, 0.408, 0xb07a4c)
      for (let j = -17; j <= 17; j++)
        block(0, 0.799, side * 0.366 + j * 0.011, 0.65, 0.001, 0.003, j % 3 ? 0xe1b87a : 0x895439)
      put(cup, 0.398, 0.858, side * 0.31, 1.18, 1, 1.18, 0xbcd9d5, 0, glass)
      put(rim, 0.398, 0.916, side * 0.31, 1.18, 1.18, 1.18, 0xf3ffff, 0, bottle, PI / 2)
      for (const k of [-1, 1]) block(k * 0.238, 0.806, 0.383 * side, 0.013, 0.008, 0.206, steel, 0, chrome)
    }
    put(round, 0, 0.809, 0.31, 0.216, 0.018, 0.142, 0xe4dbcb)
    for (const x of [-0.079, 0.034]) {
      block(x, 0.837, 0.299, 0.004, 0.004, 0.256, 0x875230)
      for (let j = 0; j < 5; j++) {
        put(
          ball,
          x,
          0.843,
          0.204 + j * 0.043,
          0.033,
          0.028,
          0.025,
          [0xaa4627, 0x793a1b, 0xd2a474, 0x713418, 0xb25620][j],
          j,
        )
        block(x, 0.868, 0.204 + j * 0.043, 0.027, 0.003, 0.005, 0x4c261b, 0.6)
      }
    }
    put(round, 0.137, 0.849, 0.33, 0.053, 0.076, 0.055, 0xd5c6ac)
    put(ball, 0.137, 0.886, 0.33, 0.05, 0.019, 0.05, 0xfffcef)
    for (let i = 0; i < 80; i++) {
      const t = 2.4 * i,
        r = 0.0054 * Math.sqrt(i)
      put(
        ball,
        0.137 + r * cos(t),
        0.906 - r * r * 6,
        0.33 + r * sin(t),
        0.002,
        0.002,
        0.005,
        i % 8 ? 0xfff6e7 : 0xc5924a,
        t,
      )
    }
    for (let i = 0; i < 18; i++) {
      const a = 2.4 * i
      put(
        ball,
        -0.142 + 0.029 * cos(a),
        0.843 + 0.011 * cos(2 * a),
        0.257 + 0.036 * sin(a),
        0.017,
        0.008,
        0.03,
        i % 2 ? 0x619839 : 0x588139,
        a,
        matte,
        a,
      )
    }
    put(round, -0.145, 0.837, 0.332, 0.036, 0.046, 0.038, 0x235252)
    put(round, -0.145, 0.861, 0.332, 0.029, 0.002, 0.031, 0x6c3322)
    put(round, 0, 0.81, -0.305, 0.205, 0.018, 0.135, 0xf1eadf)
    for (const [y, h, r, c] of [
      [0.837, 0.039, 0.072, 0xc68238],
      [0.867, 0.021, 0.079, 0x613322],
      [0.881, 0.008, 0.08, 0xf4b532],
      [0.893, 0.016, 0.067, 0xaa271a],
      [0.906, 0.008, 0.085, 0x5f8527],
      [0.927, 0.044, 0.073, 0xe59b49],
    ]) {
      put(round, 0.083, y, -0.302, r, h, r, c)
    }
    put(ball, 0.083, 0.945, -0.302, 0.072, 0.019, 0.072, 0xd88a37)
    put(pole, 0.083, 0.97, -0.302, 0.002, 0.09, 0.002, 0xe5bd77)
    block(-0.087, 0.838, -0.303, 0.115, 0.043, 0.146, 0x6f563f)
    for (let i = 0; i < 18; i++)
      block(
        -0.09 + 0.054 * cos(i * 3.9),
        0.874 + i * 0.001,
        -0.309 + 0.041 * sin(i * 2.4),
        0.011,
        0.012,
        0.121,
        i % 2 ? 0xefbc54 : 0xffd778,
        0.22 * sin(i),
        matte,
        0.25 * cos(i),
      )
    // Two round lenses and a folded frame on the ocean side.
    for (const k of [-1, 1]) put(ball, -0.422, 0.809, k * 0.034, 0.024, 0.006, 0.03, 0x242125, 0, bottle)
    block(-0.425, 0.809, 0, 0.003, 0.005, 0.04, 0x1e1a19)
    block(-0.457, 0.8, 0.293, 0.137, 0.008, 0.191, 0x282526, 0.16)
  }
  function table(x, z, a, aligned = false) {
    put(floorShade, x, D + 0.049, z, 3.22, 1, 3.22, 0xffffff, 0, occlusion)

    stop(x, z, 0.87)
    frame(x, D + 0.046, z, a)
    for (let i = -2; i <= 2; i++)
      block(i * 0.244, 0.757, 0, 0.242, 0.071, 1.22, i % 2 ? 0xffe0b5 : 0xefcb9d, 0, oak)
    block(0, 0.395, 0, 0.23, 0.714, 0.23, wood, 0, oak)
    block(0, 0.046, 0, 0.63, 0.092, 0.63, wood, 0, oak)
    if (z === 143) lunch()
    else {
      put(pole, 0, 0.865, 0, 0.035, 0.152, 0.035, 0xfff8e7)
      for (let i = 0; i < 7; i++) {
        let b = (i * PI * 2) / 7
        beam(new V(0, 0.924, 0), new V(0.062 * cos(b), 1.04, 0.062 * sin(b)), 0.004, 0x497c37)
        put(ball, 0.073 * cos(b), 1.051, 0.069 * sin(b), 0.012, 0.093, 0.009, 0x548532, b, matte, 0, -0.6)
        if (i % 2 === 0) put(ball, 0.052 * cos(b), 1.112, 0.052 * sin(b), 0.022, 0.034, 0.022, 0xffeee0)
      }
    }
    for (let i = 0; i < 4; i++) {
      const b = a + (i * PI) / 2
      frame(x, D + 0.046, z, b)
      if (z !== 143) {
        block(0, 0.796, 0.404, 0.46, 0.005, 0.332, 0x3483a5)
        put(round, 0, 0.807, 0.397, 0.116, 0.014, 0.116, 0xeeeae1)
        put(round, 0, 0.815, 0.397, 0.09, 0.004, 0.09, 0xdadbd5)
        put(round, 0, 0.847, 0.397, 0.031, 0.206, 0.031, 0x164378, 0, matte, PI / 2)
        put(round, 0, 0.847, 0.397, 0.033, 0.038, 0.033, 0x416290, 0, matte, PI / 2)
        put(pole, 0, 0.847, 0.501, 0.016, 0.003, 0.016, 0x0a213c, 0, matte, PI / 2)
        for (const s of [-1, 1]) {
          block(s * 0.167, 0.804, 0.42, 0.011, 0.009, 0.18, steel, 0, chrome)
          put(ball, s * 0.167, 0.806, 0.333, 0.018, 0.005, 0.028, steel, 0, chrome)
        }
      }
      frame(x + 0.804 * sin(b), D + 0.046, z + 0.804 * cos(b), b + (aligned ? 0.035 * cos(i * 3) : range(-0.078, 0.078)))
      put(floorShade, 0, 0.004, 0, 1.13, 1, 1.13, 0xffffff, 0, occlusion)
      put(cushion, 0, 0.468, 0, 0.46, 0.099, 0.456, blue)
      for (let s of [-1, 1]) {
        block(s * 0.226, 0.661, 0, 0.045, 0.041, 0.482, wood, 0, oak, -0.047)
        block(s * 0.226, 0.552, -0.176, 0.036, 0.207, 0.037, wood, 0, oak)
        block(s * 0.215, 0.216, -0.19, 0.043, 0.43, 0.046, wood, 0, oak, 0, s * 0.049)
        block(s * 0.215, 0.46, 0.212, 0.042, 0.912, 0.049, wood, 0, oak, 0.107)
        block(s * 0.212, 0.392, 0, 0.037, 0.065, 0.455, wood, 0, oak)
        block(0, 0.388, s * 0.197, 0.445, 0.058, 0.042, wood, 0, oak)
      }
      for (let j = 0; j < 4; j++)
        block(0, 0.58 + j * 0.095, 0.225 + 0.012 * j, 0.438, 0.066, 0.031, wood, 0, oak, 0.11)
    }
    world()
  }
  for (const [x, z] of [
    [17.91, 137.79],
    [14.72, 136.65],
    [14, 139.6],
    [13.5, 143],
    [13.87, 146.5],
    [14.64, 149.9],
    [16.46, 153.08],
    [19.47, 154.56],
    [19.89, 135.7],
    [22.77, 134.2],
    [23.83, 154.99],
    [17.66, 142.58],
    [17.68, 148.04],
  ])
    table(x, z, range(-0.12, 0.12))
  world()
  table(21.67, 132.14, -0.19, true)
  table(18.09, 134.86, 0.18, true)
  // Keep the central aisle open between the fascia posts.
  sign(17.546, D + 2.01, 131.67, PI / 2, 0.58, 0.56, 'Tasi', 'G R I L L')
  for (let [x, z] of [
    [16.59, 131.54],
    [13.79, 137.64],
    [13.42, 148.45],
    [16.04, 155],
    [24.35, 131.44],
    [25.52, 155.6],
  ])
    plant(x, z, 0.49, 0, D + 0.04)
  flush(scene, true)
  // 12:38–12:44, host station and umbrella stand under the curved eave.
  frame(20, D + 0.046, 132.79)
  const linen = new T.LatheGeometry(
    [
      [0.366, 0],
      [0.298, 0.138],
      [0.247, 0.48],
      [0.272, 0.747],
      [0.443, 1.051],
      [0.452, 1.107],
    ].map(([r, y]) => new T.Vector2(r, y)),
    40,
  )
  put(linen, 0, 0, 0, 1, 1, 1, 0x2c2030)
  put(round, 0, 1.107, 0, 0.453, 0.024, 0.453, 0x38283a)
  block(0, 1.126, 0, 0.269, 0.012, 0.375, 0x673c25)
  block(0, 1.135, 0, 0.246, 0.005, 0.348, 0xffffee)
  for (let j = 0; j < 16; j++)
    block(0, 1.138, 0.132 - 0.017 * j, j % 5 ? 0.155 : 0.088, 0.001, j % 5 ? 0.002 : 0.005, 0x48554e)
  world()
  stop(20, 132.79, 0.45)
  const beltZ = 130.63
  for (const x of [18.03, 20.96, 22.95]) {
    put(round, x, D + 0.073, beltZ, 0.143, 0.039, 0.143, black)
    put(pole, x, D + 0.53, beltZ, 0.021, 0.94, 0.021, black)
    put(round, x, D + 0.959, beltZ, 0.045, 0.119, 0.045, black)
  }
  for (let i = 0; i < 12; i++) {
    const t = (i + 0.5) / 12
    block(20.96 + 1.99*t, D + 0.96 - 0.085*sin(PI*t), beltZ, 0.169, 0.05, 0.009, black, 0, matte, 0, -0.134*cos(PI*t))
  }
  stop(18.03, beltZ, 0.13)
  stop(21.955, beltZ, 1.1, 0.13)
  put(round, 22.88, D + 0.36, 133.76, 0.214, 0.66, 0.214, 0xf2e6cf)
  for (let j = -1; j <= 1; j++) {
    put(pole, 22.88 + 0.11 * j, D + 0.81, 133.76, 0.055, 0.46, 0.055, 0x113776)
    put(pole, 22.88 + 0.11 * j, D + 1.118, 133.76, 0.014, 0.153, 0.014, 0xae692e)
  }
  for (let j = 0; j < 3; j++) block(23.79, D + 0.13 + 0.402 * j, 136, 0.77, 0.067, 1.68, 0x45392d, 0, timber)
  for (let j of [-1, 1]) block(23.79, D + 0.53, 136 + j * 0.817, 0.77, 0.9, 0.053, 0x332c28)
  stop(23.79, 136, 0.4, 0.86)
  // The low croton bed sits below the glass, outside the seating line.
  for (let j = 0; j < 38; j++) {
    const x = 11.21 + 0.165 * sin(j * 6.62),
      z = 139.11 + j * 0.079
    const h = D + 0.31 + 0.16 * cos(j * 0.47) + 0.086 * sin(j * 1.71)
    beam(new V(11.31, D - 0.38, z), new V(x, h, z), 0.009, 0x533e21)
    for (let m = 0; m < 12; m++) {
      const a = j * 3.34 + m * 2.4,
        tilt = 0.15 + 0.52 * cos(j + m * 0.5),
        len = 0.083 + 0.033 * sin(m + j * 0.46)
      const stem = new V(x, h - 0.044 * m, z)
      const tip = stem.clone().add(new V(0.064 * sin(a), 0.046, 0.064 * cos(a)))
      beam(stem, tip, 0.003, 0x727235)
      put(
        k.shape,
        tip.x + len * sin(a) * cos(tilt),
        tip.y + len * sin(tilt),
        tip.z + len * cos(a) * cos(tilt),
        0.032 + 0.011 * cos(m),
        0.062,
        len,
        [0x38582c, 0x617d31, 0x7e8437, 0x7f4634, 0x527139][(j + 3 * m) % 5],
        a,
        k.wax,
        -tilt,
        0.26 * sin(a),
      )
    }
    if (j % 13 === 2)
      for (let i = 0; i < 5; i++)
        put(
          k.shape,
          x + 0.022 * sin(i * 1.257),
          h + 0.036,
          z + 0.022 * cos(i * 1.257),
          0.021,
          0.026,
          0.03,
          0xb52529,
          i * 1.257,
          k.wax,
          -0.67,
        )
  }
  flush(scene, true)
  // Local fill from the two skylights and sunset spill from the sconces.
  // Use the same light field on the stone, furniture, ceiling and tableware.
  const lit = new Map()
  for (const mesh of scene.children.slice(first)) {
    const base = mesh.material
    if (
      !mesh.isInstancedMesh ||
      base.isMeshBasicMaterial ||
      base.transparent ||
      base === chrome ||
      base === plaster
    )
      continue
    if (!lit.has(base)) {
      const m = base.clone(),
        originalCompile = base.onBeforeCompile
      m.customProgramCacheKey = () => 'tasi' + base.customProgramCacheKey()
      m.onBeforeCompile = (s) => {
        originalCompile(s)
        if (base === oak)
          s.fragmentShader = s.fragmentShader.replace(
            '#include <color_fragment>',
            `
         #include <color_fragment>
         diffuseColor.rgb=mix(pow(diffuseColor.rgb,vec3(.76)),vec3(.53,.25,.084),.38);`,
          )
        s.uniforms.dinner = u.evening
        s.vertexShader =
          'varying vec3 diningPos;\n' +
          s.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n diningPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;',
          )
        s.fragmentShader =
          'varying vec3 diningPos;uniform float dinner;\n' +
          s.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
         vec3 p=diningPos-vec3(21.,4.17,144.);
         vec3 nw=inverseTransformDirection(normal,viewMatrix);
         // A finite opening with a 0.6 m reveal. Test visibility at its
         // bottom and attenuate by projected solid angle and facing.
         vec3 L=vec3(-p.x,3.86-p.y,sign(p.z)*3.5-p.z);
         vec2 inlet=-L.xz*(.6/max(.6,L.y));
         float aperture=(1.-smoothstep(1.15,2.15,length(inlet)))*smoothstep(.0,.65,L.y);
         float sky=aperture*max(0.,dot(nw,normalize(L)))*min(1.,7./(1.+dot(L,L)));
         float side=(1.-smoothstep(-7.,4.,p.x))*(.1+.9*max(0.,dot(nw,normalize(vec3(-1.,.42,0.)))));
         // The bar interrupts the low side light behind the counter.
         side*=1.-.87*smoothstep(-2.,-.7,p.x)*(1.-smoothstep(.84,1.6,p.y))*(1.-smoothstep(3.,4.7,abs(p.z)));
         vec3 nearLamp=vec3(p.x+3.4,p.y-2.44,mod(p.z+1.48,5.4)-2.7);
         vec3 backLamp=vec3(p.x-3.1,p.y-2.44,mod(p.z,5.)-2.5);
         if(dot(backLamp,backLamp)<dot(nearLamp,nearLamp))nearLamp=backLamp;
         float pool=(.09+.91*max(0.,dot(nw,-normalize(nearLamp))))/(1.+1.36*dot(nearLamp,nearLamp));
         float bar=exp(-1.9*abs(p.y-.22)-1.3*abs(p.x+1.42))*(1.-smoothstep(3.2,5.,abs(p.z)));
         float floorMask=smoothstep(-.31,.05,p.y);
         vec3 bounce=mix(vec3(.79,.89,1.)*(.028+.31*side+.72*sky),vec3(.025,.032,.058)*sky,dinner);
         bounce+=vec3(.176,.152,.117)*(1.-dinner)*max(-nw.y,0.)*smoothstep(2.8,3.25,p.y);
         bounce+=vec3(1.,.584,.294)*(mix(.15,2.12,dinner)*pool+.048*dinner);
         outgoingLight+=floorMask*diffuseColor.rgb*(bounce+vec3(1.,.59,.23)*bar*.97);
         #include <opaque_fragment>`,
          )
      }
      lit.set(base, m)
    }
    mesh.material = lit.get(base)
  }
  return patio
}
