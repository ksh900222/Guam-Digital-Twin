import { elephantGarden } from './thani-monument.js'
import { plants } from './hyatt-botany.js'
import * as T from './three.module.min.js'
import { ascent, splitter, feeder, feederHeight, gardenEdge } from './approach-plan.js'
import { pavingMap } from './mobile-detail.js'

const ivory = 0xe6d5b8,
  basalt = 0x514e4d,
  sand = 0xb59b7d,
  bronze = 0x75402b,
  black = 0x302a25
const pi = Math.PI,
  y0 = 4.26
const { sin, cos } = Math

// Keep the masonry courses, the bus portal's grid and the light pools
// registered in metres, including the two curved ends of the islands.
function pavement(u) {
  const map = pavingMap('street')
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mat = new T.MeshStandardMaterial({ map, roughness: 0.87, bumpMap: map, bumpScale: 0.005 })
  mat.onBeforeCompile = (s) => {
    s.uniforms.dusk = u.night
    s.vertexShader =
      'varying vec2 road;\n' +
      s.vertexShader.replace(
        '#include <uv_vertex>',
        `
  #include <uv_vertex>
  road=(instanceMatrix*vec4(position,1.)).xz;
  vMapUv=road*.43;
  vBumpMapUv=vMapUv;`,
      )
    s.fragmentShader =
      'varying vec2 road; uniform float dusk;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
  #include <map_fragment>
  vec2 dist=abs(fract((road-vec2(104.,92.6))/4.+.5)-.5);
  float band=min(dist.x,dist.y);
  diffuseColor.rgb*=mix(.76,1.24,smoothstep(.014,.023,band));
  vec2 a=vec2(abs(road.x-104.),abs(abs(road.y-92.6)-3.9));
  vec2 b=vec2(road.x-128.,road.y-105.5);
  float light=exp(-.11*dot(a,a))+exp(-.14*dot(b,b));
  // Recessed soffit lamps over the bend and the G pickup pavement.
  vec2 c=road-vec2(100.23,clamp(round((road.y-89.5)/4.),0.,2.)*4.+89.5);
  vec2 e=road-vec2(clamp(84.+round((road.x-84.)/3.)*3.,84.,96.),107.4);
  light+=.74*exp(-.17*dot(c,c))+.62*exp(-.19*dot(e,e));
  totalEmissiveRadiance+=dusk*diffuseColor.rgb*vec3(1.,.66,.4)*(.84*light+.09);`,
      )
  }
  return mat
}

export function thaniRoad(scene, u, kit) {
  const { frame, block, put, pole, bush, broad, flush } = kit
  frame(0, y0, 0)
  const paving = pavement(u),
    tar = asphalt(u)
  const pad = (x, z, w, d, c = 0xdcb3a9) => block(x, -0.33, z, w, 0.66, d, c, 0, paving)
  pad(94.9, 104.9, 14.8, 8.2)
  pad(95.1, 98.15, 14.4, 5.3)
  // Fill the blind strip between the garden return and the centre pier.
  pad((gardenEdge+102.3)/2,91.25,102.3-gardenEdge,8.5)
  pad(107.35, 92.5, 10.1, 16.6)
  pad(121.2, 92.5, 17.6, 16.6)
  block(146, -0.65, 96, 32, 1.3, 19.8, 0x88817a, 0, tar)
  block(130, -0.87, 104.92, 13, 1.739, 8.25, 0x817971, 0, tar)
  block(136.5, -0.89, 107.12, 13, 1.756, 3, 0x817971, 0, tar)
  block(87.7, -0.3, 104.9, 0.4, 0.6, 8.2, 0x958b7a)
  block(101.93, -0.27, 97.99, 0.74, 0.54, 4.96, 0x9c8777)
  const lamp = new T.MeshBasicMaterial({ color: 0xffe8bb })
  const metal = new T.MeshStandardMaterial({ roughness: 0.31, metalness: 0.46 })
  const round = new T.CylinderGeometry(1, 1, 1, 48)
  const post = (x, y, z, r, h, c, m = pole, mat) => put(m, x, y, z, r, h, r, c, 0, mat)
  const line = (x, z, X, Z, y, h, d, c, mat) =>
    block((x + X) / 2, y, (z + Z) / 2, Math.hypot(X - x, Z - z), h, d, c, Math.atan2(z - Z, X - x), mat)
  function label(x, y, z, w, h, lines, bg, fg, angle = pi / 2) {
    const canvas = document.createElement('canvas')
    canvas.width = w > 2 ? 512 : 256
    canvas.height = Math.round((canvas.width * h) / w)
    const ctx = canvas.getContext('2d')
    if (bg) {
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = fg
    for (const [t, v, scale, font = 'sans-serif'] of lines) {
      ctx.font = 'bold ' + Math.round(canvas.height * scale) + 'px ' + font
      ctx.fillText(t, canvas.width / 2, canvas.height * v, canvas.width * 0.92)
    }
    const map = new T.CanvasTexture(canvas)
    map.anisotropy = 4
    map.colorSpace = T.SRGBColorSpace
    const mat = new T.MeshBasicMaterial({ map, alphaTest: 0.38 })
    put(plane, x, y, z, w, h, 1, 0xffffff, angle, mat)
  }
  const plane = new T.PlaneGeometry()
  // The two portals share the same ground-level court. The upper driveway
  // branches off before this point. Lettering is simulator wayfinding.
  for (const z of [89.5,93.5,97.5]) {
    block(100.23,3.89,z,.34,.061,.34,bronze)
    block(100.23,3.854,z,.26,.018,.26,0xffe6bc,0,lamp)
  }
  block(100.23,3.98,93.5,4.2,.16,13.96,0x896647)
  for(const x of [93,96]) {
    block(x,4.005,104.88,3,.083,8.24,0x825335)
    for(const z of [102.4,107.4]) post(x,3.954,z,.091,.037,0xffdead,pole,lamp)
  }
  // Two-sided blade at the final bend and a directory on the centre pier.
  block(98.5,3.16,97.68,.14,.64,3.53,black)
  for(const z of [96.44,98.92]) post(98.5,3.77,z,.019,.58,black)
  label(98.58,3.16,97.68,3.5,.61,[['←   G   HOTEL ENTRANCE',.51,.35]],'#382f2b','#ffe5b4')
  for(const x of [99.5,101.18]) post(x,3.69,95.2,.019,.44,black)
  label(100.34,3.16,95.15,2.58,.6,[['G   ENTRANCE   →',.5,.36]],'#382f2b','#ffe5b4',pi)
  block(100.34,3.16,95.2,2.62,.64,.065,black)
  label(104.45,1.85,92.6,.695,1.57,[
    ['G',.2,.2,'Georgia'],['HOTEL',.43,.072],['ENTRANCE',.535,.066],['←',.78,.164]
  ],'#584439','#ffedcf')
  // G entrance recess. Keep the overhead walk and the existing two-sided
  // screen intact. This weather screen wraps the outer beam at the bend.
  block(86.22, 2.02, 109.16, 6.8, 4.06, 0.32, ivory)
  for (let j = 0; j < 6; j++) {
    block(83.46 + j * 1.1, 2, 108.97, 1.06, 3.93, 0.074, 0x47413f)
    block(83.46 + j * 1.1, 3.31, 108.92, 1.07, 0.043, 0.046, bronze)
  }
  for (let i = 0; i < 7; i++) {
    const x = 81.94 + i * 1.386
    block(x, 4.005, 104.88, 1.37, 0.083, 8.24, 0x825335)
    for (const z of [102.4, 107.41]) post(x, 3.954, z, 0.091, 0.037, 0xffdead, pole, lamp)
  }
  for (let j = 0; j < 4; j++) block(85.12, 0.005, 101.3 + j * 2.15, 5.13, 0.012, 0.026, basalt)
  for (let j = 0; j < 4; j++) block(82.55 + j * 1.37, 0.005, 104.89, 0.022, 0.012, 8.19, basalt)
  block(88.13, 2.02, 100.65, 0.69, 4.04, 0.32, ivory)
  for (const z of [100.7, 92.6, 85.22]) {
    block(103.47, 2.05, z, 1.84, 4.1, 0.79, ivory)
    block(103.47, 0.22, z, 1.93, 0.44, 0.84, sand)
    block(103.47, 3.94, z, 2.08, 0.26, 0.92, sand)
    block(104.403, 1.85, z, 0.038, 0.47, 0.16, basalt)
    block(104.424, 1.85, z, 0.018, 0.4, 0.13, 0xffdf99, 0, lamp)
  }
  // The north bay splays towards the street.
  for (const [a, b, drift] of [
    [92.6, 101.18, 0],
    [92.6, 84.8, 1.18],
  ]) {
    const X = 104.63
    for (let j = 0; j <= 16; j++) {
      const k = j / 16,
        x = X + k * drift,
        z = a + (b - a) * k
      block(x, 6.55, z, 0.092, 5.05, 0.055, 0x63321c)
      if (j % 4 === 0) block(x + 0.078, 6.48, z, 0.084, 4.98, 0.084, 0x934931)
    }
    for (let j = 0; j < 18; j++) {
      const y = 4.04 + j * 0.281
      line(X - 0.023, a, X - 0.023 + drift, b, y, j < 4 ? 0.258 : 0.073, 0.126, 0x955337)
      line(X - 0.09, a, X - 0.09 + drift, b, y + 0.1, 0.037, 0.086, 0x532f23)
    }
    line(X - 0.31, a, X - 0.31 + drift, b, 4.04, 0.16, 0.62, bronze)
    line(X, a, X + drift, b, 9.015, 0.092, 0.25, bronze)
  }
  // Side tower beside the left opening, clerestory and roof garden.
  block(105.76, 5.91, 103.75, 5.72, 11.82, 6.65, ivory)
  block(108.66, 5.66, 103.94, 0.091, 6.98, 3.94, 0x2c3840, 0, metal)
  for (let j = 0; j <= 4; j++) block(108.75, 5.66, 101.95 + j, 0.12, 7, 0.069, black)
  for (let j = 0; j < 4; j++) block(108.75, 2.16 + 2.32 * j, 103.94, 0.116, 0.061, 4, black)
  block(108.7, 6.08, 101.11, 0.23, 12.16, 1.38, ivory)
  label(
    108.825,
    2.55,
    101.11,
    1.14,
    1.12,
    [
      ['DUSIT THANI', 0.22, 0.128],
      ['BUS', 0.403, 0.197],
      ['ENTRANCE', 0.61, 0.141],
      ['➜', 0.823, 0.26],
    ],
    '#ebd099',
    '#32251b',
  )
  block(99.65, 8.72, 102.06, 6.9, 1.93, 3.73, 0x34444a, 0, metal)
  block(99.62, 9.81, 102, 8.48, 0.28, 5.32, ivory)
  for (let j = 0; j < 6; j++) block(96.51 + 1.27 * j, 8.68, 100.19, 0.071, 2.03, 0.1, bronze)
  // Planted nose between the two bus lanes.
  const [sx, sz] = splitter
  block(104.01, 0.087, sz, 2.78, 0.174, 1.41, ivory)
  post(sx, 0.087, sz, 0.705, 0.174, ivory, round)
  post(sx, 0.175, sz, 0.626, 0.019, 0x483520, round)
  bush(sx, 0.16, sz, 3.6, 1.09)
  for (let i = 0; i < 7; i++) broad(sx + 0.34 * cos(i), 0.18, sz + 0.34 * sin(i), 1.58, i)
  post(106.21, 0.5, sz + 0.361, 0.028, 1, black)
  label(
    106.24,
    0.91,
    sz + 0.361,
    0.61,
    0.72,
    [
      ['CAUTION', 0.21, 0.152],
      ['DRIVE', 0.45, 0.15],
      ['SLOWLY', 0.659, 0.157],
      ['◆', 0.84, 0.126],
    ],
    '#ffbc17',
    '#2a201b',
  )
  // The white service wing steps up behind the screen. Its horizontal
  // return joins the angled bay above the G opening, not the traffic island.
  block(117.4, 8.72, 80.39, 24.86, 9.4, 6.47, 0xf4f0e4)
  block(115.8, 13.45, 80.42, 22.01, .27, 6.78, ivory)
  block(124.56, 13.19, 79.62, 3.74, 4.67, 7.66, 0xf5f2e8)
  block(125.8, 2.17, 81.29, 7.91, 4.38, 5.76, 0xece7d9)
  for (let i=0; i<7; i++) {
    const x = 107.02 + 3.27*i
    block(x, 11.18, 83.71, 1.74, 1.55, .14, 0x37474c, 0, metal)
    block(x, 11.18, 83.8, .061, 1.55, .093, bronze)
    block(x, 11.14, 83.79, 1.79, .063, .12, bronze)
    block(x, 10.37, 83.8, 1.94, .083, .32, ivory)
  }
  block(116.8, 4.24, 84.95, 22.22, .45, 3.47, bronze)
  block(116.8, 8.64, 84.76, 22.22, .22, 3.27, 0x623d2e)
  for(let i=0;i<=44;i++) {
    const x=105.8+i*.496
    block(x,6.44,86.54,.089,4.47,.11,0x593624)
    if(i%4===0) {
      block(x,6.44,86.65,.126,4.47,.15,0x774630)
      block(x,3.98,85.43,.39,.045,.28,0xffddb4,0,lamp)
    }
  }
  for(let j=0;j<16;j++) block(116.78,4.51+j*.258,86.47,22.16,j<3?.23:.073,.13,0x8a5537)
  for(let j=0;j<6;j++) block(127.81,6.44,83.65+j*.53,.125,4.39,.106,bronze)
  for(let j=0;j<16;j++) block(127.77,4.51+j*.258,85.01,.124,j<3?.23:.071,2.95,0x8a5537)
  // Covered edge and low stone walk opposite the entrance wall.
  block(114.35, 2.01, 83.18, 18.3, 4.03, 2.17, 0x936649)
  block(114.42, 4.18, 83.55, 19.14, 0.38, 5.25, ivory)
  block(114.42, 3.973, 83.55, 19.13, 0.049, 5.18, bronze)
  for (let j = 0; j < 5; j++) {
    const x = 106.01 + j * 4.19
    block(x, 2, 84.07, 0.49, 4, 0.59, ivory)
    block(x, 1.84, 84.39, 0.132, 0.531, 0.089, 0xffe0ab, 0, lamp)
    if (j < 4) {
      block(x + 2.1, 1.923, 84.29, 3.69, 3.77, 0.061, 0x344248, 0, metal)
      for (let i = 1; i < 4; i++) block(x + i * 1.05, 1.923, 84.35, 0.062, 3.77, 0.088, bronze)
      block(x + 2.1, 2.79, 84.35, 3.71, 0.072, 0.09, bronze)
    }
  }
  for (let j = 0; j < 21; j++) block(106 + j * 1.185, 0.048, 85.08, 1.177, 0.096, 1.55, 0xcab9a7)
  for (const z of [85.91, 100.17]) block(116.8, 0.041, z, 23.1, 0.09, 0.145, 0xb14638)
  for (let j = 0; j < 52; j++) block(111, 0.007, 86.17 + j * 0.269, 0.257, 0.015, 0.19, basalt)
  for (let j = 0; j < 9; j++) block(111, 0.012, 86.7 + j * 1.524, 0.259, 0.02, 0.04, 0x766859)
  // striped marker lines lead into each opening
  for (const z of [88.66, 96.53]) {
    block(116, 0.012, z, 2.1, 0.024, 0.121, ivory)
    for (const k of [-1, 1]) line(114.89, z, 115.63, z + k * 0.384, 0.012, 0.025, 0.133, ivory)
  }
  flags(kit)
  const { plant } = plants(u, put)
  // Low planting follows the inner curb. Avoid the access lane and the
  // exposed cane stems in the centre of the arrival court.
  for (const [x, z, w, d, h] of [
    [114.8, 127.7, 9.6, 5.4, 2.6],
    [128, 124.6, 5.5, 3.41, 1.3],
    [141, 115, 3.6, 2.61, 0.65],
    [137.6, 82.48, 13.98, 3.48, 0.19],
    [156, 82.46, 7.5, 3.51, 0.23],
    [97.07, 110.36, 5.21, 1.23, 0.2],
  ]) {
    put(round, x, h - 1.76, z, w, 1.76, d, 0x547135)
    for (let j = 0; j < 32; j++) {
      const a = j * 0.19635
      plant(
        x + 0.92 * w * cos(a),
        h,
        z + 0.87 * d * sin(a),
        0.615 + 0.186 * cos(j),
        0.648 + 0.234 * sin(j),
        j,
        [0x637b25, 0x3e7129, 0x86a736, 0x7e3536][j % 4],
      )
    }
  }

  streetEnd(kit, { line, post, lamp, road: tar, label })
  upperDrive(kit, { lamp, surface: tar, u })
  elephantGarden(u, kit, { label, round, lamp, y0 })
  flush(scene, true)
  frame(0, 0, 0)
}

function upperDrive(kit, { lamp, surface, u }) {
  const { put, block, palm, bush } = kit

  function band(a, ha, b, hb, color, mat = surface, first = 0, end = ascent.length - 1) {
    const pts = [],
      tri = []
    for (let i = first; i <= end; i++) {
      for (const [o, h] of [
        [a, ha],
        [b, hb],
      ]) {
        const [x, z, y] = ascent[i](o)
        pts.push(x, y + h, z)
      }
      const j = (i - first) * 2
      if (j) tri.push(j - 2, j - 1, j + 1, j - 2, j + 1, j)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    g.setIndex(tri)
    g.computeVertexNormals()
    put(g, 0, 0, 0, 1, 1, 1, color, 0, mat)
  }
  band(-3.32, 0.009, 3.32, 0.009, 0x857e76)
  for (const k of [-1, 1]) {
    band(k * 2.88, 0.023, k * 2.98, 0.023, 0xe3be73)
    band(k * 3.18, 0, k * 3.18, 0.19, sand)
    band(k * 3.18, 0.19, k * 3.55, 0.19, ivory)
    band(k * 3.55, 0.19, k * 3.55, -1.51, 0x857567)
    band(k * 3.34, 0.18, k * 3.34, 0.79, 0x846d5a, surface, 6, k === 1 ? 30 : 73)
    band(k * 3.24, 0.8, k * 3.46, 0.8, ivory, surface, 6, k === 1 ? 30 : 73)
    if (k === 1) {
      band(3.34, 0.18, 3.34, 0.79, 0x846d5a, surface, 49, 73)
      band(3.24, 0.8, 3.46, 0.8, ivory, surface, 49, 73)
    }
    for (let i = 7; i < 74; i += 3) {
      const [x, z, y] = ascent[i](k * 3.33)
      if (k === 1 && i >= 30 && i < 50) continue
      const [X, Z] = ascent[i + 1](k * 3.33)
      block(x, y + 0.478, z, 0.3, 0.684, 0.255, sand, Math.atan2(z - Z, X - x))
      block(x, y + 0.613, z, 0.22, 0.093, 0.282, 0xffd088, Math.atan2(z - Z, X - x), lamp)
    }
  }
  // The hotel back wall is rotated relative to the G floor. Place the
  // canopy and window jambs in the wall frame, independently of the road.
  kit.frame(94.51, y0, 128, -Math.atan(0.39))
  block(-0.5, 1.96, 0, 8.8, 4.76, 29, 0xb59d81)
  block(1.99, 4.19, 0, 5.35, 0.28, 21.57, ivory)
  block(-0.34, 7.4, 0, 1, 6.11, 31, 0x343437)
  const glass = new T.MeshStandardMaterial({
    roughness: 0.21,
    metalness: 0.42,
    color: 0x96aeb9,
    emissive: 0x192129,
  })
  // Interior light is visible through the low glazing. Keep the two
  // storeys above the canopy dark and preserve the dark metal frames.
  const portal = glass.clone()
  portal.emissive.set(0xffcd90)
  portal.onBeforeCompile = shader => {
    shader.uniforms.dusk = u.night
    shader.fragmentShader = 'uniform float dusk;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        float y = (cameraPosition - (vec4(vViewPosition,0.)*viewMatrix).xyz).y;
        float sill = smoothstep(8.45,9.1,y)*(1.-smoothstep(11.95,12.84,y));
        float band = .5+.5*cos(y*6.);
        totalEmissiveRadiance *= .014 + (.075+.67*dusk)*sill*(.77+.23*band);
      `
    )
  }
  for (let j = -10; j <= 10; j++) {
    const z = j * 1.43
    block(0.192, 8.55, z, 0.089, 8.54, 1.37, 0xb8ccd7, 0, Math.abs(j)<6 ? portal : glass)
    block(0.274, 8.55, z + 0.71, 0.186, 8.71, 0.081, black)
    if (j % 4 === 0) {
      block(0.63, 8.48, z + 0.71, 0.83, 8.93, 0.789, ivory)
      block(1.075, 6.18, z + 0.71, 0.07, 0.81, 0.26, 0xffe6b8, 0, lamp)
    }
  }
  // The upper service bays are recessed between cream fins.
  for (let i = 0; i < 6; i++) {
    const y = 14.69 + i * 3.23
    block(0.24, y, 0, 0.72, 3.22, 29.76, 0xd7cbb6)
    for (let j = -5; j <= 5; j++) {
      const z = 2.612 * j
      block(0.622, y, z, 0.12, 1.83, 2.014, 0x405463, 0, glass)
      block(0.733, y, z, 0.083, 1.89, 0.063, black)
      block(0.725, y - 0.976, z, 0.29, 0.13, 2.11, ivory)
      if (j % 3 === 0) block(0.719, y, z + 1.284, 0.59, 3.24, 0.449, ivory)
    }
  }
  // Double set of recessed sliding leaves under the porte cochere.
  block(0.665, 6.39, 0, .71, 4.17, 8.41, bronze)
  for (const side of [-1, 1]) {
    for (let j=0;j<3;j++) {
      const z = side * (.62+1.29*j)
      block(1.03, 6.33, z, .14, 3.56, 1.24, j===0?0x2a3538:0x4e636a, 0, portal)
      block(1.13, 6.33, z+side*.61, .082, 3.56, .063, black)
      block(1.117, 5.53, z, .038, .097, 1.24, 0xc8b798)
    }
    block(1.16, 5.54, side*.14, .072, .67, .061, sand)
    block(1.38, 8.31, side*2, 1.18, .22, 4.16, bronze)
    block(1.89, 8.19, side*2, .074, .027, 3.92, 0xffda9f, 0, lamp)
  }
  for (const h of [4.68, 7.65, 9.68, 12.81]) block(0.28, h, 0, 0.16, 0.108, 30, black)
  for (let j = -5; j <= 5; j++) {
    const x = 0.87 + 1.16 * (j + 5)
    block(x, 9.94, 0, 1.15, 0.25, 14.14, 0x75513a)
    for (const z of [-5, -2, 2, 5]) block(x, 9.806, z, 0.21, 0.018, 0.21, 0xffe3b9, 0, lamp)
  }
  for (const z of [-7.06, 7.06]) block(6.58, 10.06, z, 13.4, 0.782, 0.331, ivory)
  for(const z of [-5.57,0,5.57]){
    block(7.1,9.785,z,9.75,.055,.23,0x422c20)
    block(7.1,9.747,z,9.57,.025,.115,0xffe3ac,0,lamp)
  }
  block(13.21, 10.06, 0, 0.36, 0.782, 14.45, ivory)
  block(13.404, 9.97, 0, 0.04, 0.145, 14.46, bronze)
  for (const z of [-5.94, 5.94]) {
    block(2.47, 7.04, z, 0.7, 5.6, 0.82, ivory)
    block(2.47, 4.775, z, 0.79, 0.68, 0.91, basalt)
    block(2.95, 6.2, z, 0.13, 0.943, 0.39, 0xffe0b5, 0, lamp)
  }
  kit.frame(0, y0, 0)
  for (const [x, z, h] of [
    [117, 121, 10.4],
    [112.6, 124.1, 7.3],
    [120, 128.2, 9.4],
    [117, 135.1, 7.4],
    [131, 125, 8.5],
    [146, 130, 8],
    [143, 138, 11],
    [111, 111.36, 10.2],
    [120, 106, 9.3],
    [115.33, 104.5, 7.6],
    [130, 82.15, 7.9],
    [138, 82.28, 6.6],
    [153, 83, 9.2],
    [145, 81.78, 10.8],
  ]) {
    const mound = z > 119 && x < 132 ? 2.5 : z > 100 && z < 110 ? 0.12 : -0.27
    palm(x, z, h, 1, false, mound - 0.38)
    for (let i = 0; i < 6; i++)
      bush(x + 1.13 * cos(i * 2), mound - 0.12, z + 1.32 * sin(i * 2), 7.1 + sin(i + x), i)
  }
}

function streetEnd(kit, { line, post, lamp, road, label }) {
  // Preserve the vertical cross-section at the two changes of heading.
  // Ordinary rotated boxes leave wedge-shaped gaps in the outer sidewalk.
  const cuts = new Map()
  const { block, put, palm, bush, pole } = kit
  // World-space asphalt grain and expansion joints continue along both
  // branches; illuminate only the pools below the lamp arms.

  for (const k of [-1, 1]) {
    for (let i = 0; i < 40; i++) {
      const x = 162 + i * 1.75

      const X = x + 1.75,
        z = feeder(x),
        Z = feeder(X)
      const h = feederHeight(x),
        H = feederHeight(X)
      const slab = (offset, width, top, depth, c, m) => {
        const key = (Z - z).toFixed(4) + ',' + (H - h).toFixed(4) + ',' + depth + ',' + width
        if (!cuts.has(key)) {
          const g = new T.BoxGeometry(1.75, depth, width)
          g.applyMatrix4(new T.Matrix4().makeShear((H - h) / 1.75, (Z - z) / 1.75, 0, 0, 0, 0))
          cuts.set(key, g)
        }
        put(
          cuts.get(key),
          (x + X) / 2,
          (h + H) / 2 + top - depth / 2,
          (z + Z) / 2 + k * offset,
          1,
          1,
          1,
          c,
          0,
          m,
        )
      }
      if ((k < 0 || i >= 11) && x < (k < 0 ? 226 : 223)) {
        slab(4.68, 1.89, 0.073, 0.48, 0xcfc3ae)
        slab(3.69, 0.162, 0.076, 0.22, i % 10 < 3 ? 0xb3462f : 0x9a9082)
        slab(3.33, 0.083, 0.018, 0.02, ivory)
      }
      // Keep the joints and drain covers in the same sheared frame as the feeder.
      if ((k < 0 || i >= 11) && x < 219) {
        block(x, h + 0.077, z + 4.68 * k, 0.021, 0.008, 1.85, 0x887e71)
        if (i % 6 === 3) {
          block(x, h + 0.016, z + 3.055 * k, 0.62, 0.024, 0.357, basalt)
          for (let j = -3; j <= 3; j++)
            block(x + 0.073 * j, h + 0.031, z + 3.055 * k, 0.038, 0.012, 0.32, black)
        }
        if (i % 4 === 1) {
          post(x, h + 0.379, z + 6 * k, 0.081, 0.68, black)
          post(x, h + 0.71, z + 6 * k, 0.081, 0.084, ivory, pole, lamp)
          post(x, h + 0.77, z + 6 * k, 0.096, 0.042, bronze)
        }
      }
      if (k > 0 && i < 38) {
        slab(0, 7.34, 0, 0.79, 0x747071, road)
      }
      if ((k > 0 && i < 13) || x > (k < 0 ? 222 : 219)) continue
      slab(7.48, 3.69, 0.029, 1.58, 0x5d7929)
      if (i % 4 === 0 && x < 218) {
        const verge = feeder(x) + 8.47 * k
        palm(x, verge, 6.2 + 1.1 * cos(i * 1.45 + k), 0.87, false, h - 1.19, true, 1, false, 1, 1, 0.2)
        for (let j = 0; j < 4; j++)
          bush(x + j * 1.76, h + 0.01, verge + 0.45 * sin(i + j), 5.9 + cos(3 * i + j), j)
      }
    }
  }
  // The signed vehicle exit runs east; the footway is two-way.
  for (const x of [171, 196, 215]) {
    const a = x - 1.53,
      b = x + 1.53,
      h = feederHeight(x) + 0.034
    line(a, feeder(a), b, feeder(b), h, 0.021, 0.191, ivory)
    for (const sign of [-1, 1])
      line(b, feeder(b), x + 0.29, feeder(x + 0.29) + sign * 0.68, h, 0.021, 0.174, ivory)
  }
  const signZ = feeder(202) - 6.42
  block(202, 1.29, signZ, 0.17, 1.19, 2.43, 0x433735)
  for (const dz of [-0.89, 0.89]) post(202, 0.36, signZ + dz, 0.071, 0.8, bronze)
  label(
    202.09,
    1.29,
    signZ,
    2.39,
    1.12,
    [
      ['Dusit Thani', 0.31, 0.34, 'Georgia'],
      ['G  ENTRANCE   ↑', 0.74, 0.18],
    ],
    '#423834',
    '#ffdfa2',
  )
  for (let i = 0; i < 5; i++) {
    const x = 144 + 17 * i,
      z = (x < 162 ? 92 : feeder(x)) - 6,
      h = feederHeight(x)
    post(x, h + 2.63, z, 0.071, 5.47, black)
    post(x, h + 0.15, z, 0.129, 0.7, basalt)
    block(x, h + 5.26, z + 0.58, 0.11, 0.13, 1.21, black)
    block(x, h + 5.16, z + 1.16, 0.411, 0.106, 0.881, black)
    block(x, h + 5.099, z + 1.16, 0.344, 0.02, 0.753, 0xffe3ac, 0, lamp)
  }
  for (let i = 0; i < 16; i++) {
    const x = 131 + i * 1.98
    block(x, 0.033, 87.43, 1.964, 0.083, 2.63, ivory)
    block(x, 0.041, 88.77, 1.98, 0.092, 0.131, 0xaa4d3f)
    if (i > 7) line(x - 1, 95, x + 0.37, 95, 0.022, 0.021, 0.088, 0xedc678)
  }
  for (let j = 0; j < 9; j++) block(132.63, 0.017, 89.43 + j * 1.23, 2.19, 0.021, 0.513, 0xe1dbca)
  for (const [x, z] of [
    [144, 98.59],
    [141, 92.5],
  ]) {
    block(x, 0.013, z, 2.8, 0.021, 0.174, ivory)
    for (const k of [-1, 1]) line(x - 1.4, z, x - 0.49, z + k * 0.556, 0.014, 0.021, 0.135, ivory)
  }
  block(154.27, 0.046, 89.94, 15.58, 0.101, 2.754, 0xb9ac99)
  for (let i = 0; i < 10; i++) block(147.35 + i * 1.49, 0.102, 89.93, 0.016, 0.012, 2.663, basalt)
  label(
    147.274,
    1.47,
    86.1,
    2.43,
    1.1,
    [
      ['←   LOBBY   /   2F', 0.28, 0.2],
      ['G   /   PICK-UP   ↑', 0.71, 0.2],
    ],
    '#403831',
    '#ecd3a1',
  )
  block(147.193, 1.47, 86.101, 0.131, 1.121, 2.45, bronze)
  for (const z of [85.35, 86.86]) post(147.15, 0.451, z, 0.053, 1.14, black)
}

function asphalt(u) {
  const m = new T.MeshStandardMaterial({ roughness: 0.87, side: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    s.uniforms.dusk = u.night
    s.fragmentShader =
      'uniform float dusk;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
  vec3 P=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
  vec2 patchPos=P.xz-vec2(144.,91.);
  patchPos.x=mod(patchPos.x+8.5,17.)-8.5;
  patchPos.y-=clamp(P.x-162.,0.,44.)*.136-min(26.,max(0.,P.x-206.))*.3;
  float light=exp(-dot(patchPos,patchPos)*.036)*smoothstep(132.,144.,P.x);
  vec3 r=fract(floor(P.xzx*58.)*vec3(.1031,.103,.0973));
  r+=dot(r,r.yzx+33.33);
  float n=fract((r.x+r.y)*r.z);
  vec2 local=P.xz-vec2(104.,128.);
  float roof=exp(-dot(local,local)*.012);
  outgoingLight+=diffuseColor.rgb*vec3(1.,.74,.47)*(.133+roof*1.78+light*1.35)*dusk;
  outgoingLight*=1.+.25*(n-.5)*(1.-smoothstep(.006,.042,length(fwidth(P.xz))));
  #include <opaque_fragment>`,
      )
  }
  return m
}

// Two short angled flagstaffs on the arcade, with creased cloth rather
// than opaque boards. Only the small colour motifs are resolved at street scale.
function flags({ put, pole }) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 320
  const g = canvas.getContext('2d')
  g.fillStyle = '#b32836'
  g.fillRect(0, 0, 256, 320)
  g.fillStyle = 'white'
  for (let j = 1; j < 13; j += 2) g.fillRect(0, (j * 160) / 13, 256, 160 / 13 + 0.2)
  g.fillStyle = '#253575'
  g.fillRect(0, 0, 109, 87)
  g.fillRect(6, 166, 244, 148)
  g.fillStyle = 'white'
  for (let j = 0; j < 9; j++)
    for (let i = 0; i < 6 - (j % 2); i++) g.fillRect(6 + i * 18 + 9 * (j % 2), 5 + 9 * j, 4, 4)
  g.fillStyle = '#ad2b39'
  g.beginPath()
  g.moveTo(128, 193)
  g.quadraticCurveTo(179, 240, 128, 287)
  g.quadraticCurveTo(77, 240, 128, 193)
  g.fill()
  g.fillStyle = '#95d8ed'
  g.beginPath()
  g.ellipse(128, 240, 19, 35, 0, 0, 2 * pi)
  g.fill()
  g.fillStyle = '#165fad'
  g.fillRect(111, 249, 34, 8)
  g.fillStyle = '#e2c293'
  g.fillRect(116, 257, 24, 7)
  g.strokeStyle = '#494229'
  g.lineWidth = 3
  g.beginPath()
  g.moveTo(131, 261)
  g.lineTo(124, 222)
  g.stroke()
  g.fillStyle = '#186028'
  for (let j = 0; j < 5; j++) {
    g.beginPath()
    g.ellipse(124 + 7 * cos(j), 221 + 3 * sin(j), 9, 2, j - 0.44, 0, 2 * pi)
    g.fill()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshStandardMaterial({ map, side: T.DoubleSide })
  const geo = new T.BufferGeometry(),
    p = [],
    uv = [],
    idx = []
  for (let k = 0; k <= 1; k++) {
    const x = 109.24 - k * 2.41
    put(pole, x, 3.534, 85.186, 0.023, 2.51, 0.023, 0xd1c0a0, 0, undefined, 1.084)
    const base = p.length / 3
    for (let i = 0; i <= 18; i++)
      for (let j = 0; j <= 8; j++) {
        const t = i / 18,
          v = j / 8
        p.push(
          x + 0.133 * sin(t * 9 + v + k) + 0.06 * v,
          4.09 - 0.641 * t - 0.894 * v + 0.024 * sin(9 * t),
          86.235 - 1.208 * t - 0.095 * v,
        )
        uv.push(t, 1 - (k + v) * 0.5)
        const a = base + i * 9 + j
        if (i * j) idx.push(a - 10, a - 9, a, a - 10, a, a - 1)
      }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  put(geo, 0, 0, 0, 1, 1, 1, 0xffffff, 0, mat)
}
