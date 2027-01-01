import { hotelSites, thaniJoint } from './hotel-sites.js'
import { planDistance } from './site-grid.js'
import { elephantGarden } from './thani-monument.js'
import { plants } from './hyatt-botany.js'
import * as T from './three.module.min.js'
import { well, stopPier, cones, apronCones, courtRows, gardenRows, pickupRows, gardenKerb, parkingRows, parkingAxis, parkingEnd, ascent, splitter, feeder, feederHeight, gardenEdge } from './approach-plan.js'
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
  // The inner court is poured coral concrete, with a finer aggregate
  // than the tiled hotel apron. Preserve the world-space saw cuts.
  bool concrete = (road.y < 84.2 && road.x < 121.) || (road.x < 80. && road.y < 101.);
  if (concrete) {
    float grain = dot(diffuseColor.rgb,vec3(.3,.6,.1));
    // The coral-coloured forecourt continues past the taxi lay-by.
    // The transition is in placed metres, as are the saw joints.
    float court = smoothstep(75.,81.,road.x)*(1.-smoothstep(99.,104.,road.x));
    float grey = mix(smoothstep(43.,54.,road.y),smoothstep(69.,76.,road.y),court);
    diffuseColor.rgb = mix(vec3(.64,.447,.377),vec3(.63,.61,.56),grey)*(.58+.53*grain+.043*sin(road.x*2.+sin(road.y)));
  }
  vec2 dist=abs(fract((road-vec2(104.,92.6))/4.+.5)-.5);
  float band=min(dist.x,dist.y);
  float joint=concrete ? .003 : .014;
  diffuseColor.rgb*=mix(.76,1.24,smoothstep(joint,joint+.009,band));
  vec2 a=vec2(abs(road.x-104.),abs(abs(road.y-92.6)-3.9));
  vec2 b=road-vec2(92.,59.);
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
  // North approach from the aquarium. The lane and verges use the same
  // sections as pedestrian collision, including the undercroft at each end.
  const { plant } = plants(u, put)
  sharedDrive({ plant, block, put, line, post, label, paving, lamp, palm: kit.palm, bush, broad })
  // The two portals share the same ground-level court. The upper driveway
  // branches off before this point. Lettering is simulator wayfinding.
  // Return the timber soffit under the L-shaped walk. The garden
  // side of the drive remains visible through both upper screens.
  for (const [x,z] of [[101.85,89.5],[101.85,93.5],[100.23,97.5]]) {
    block(x,3.89,z,.34,.061,.34,bronze)
    block(x,3.854,z,.26,.018,.26,0xffe6bc,0,lamp)
  }
  block(101.71,3.98,91.01,1.24,.16,8.98,0x896647)
  block(100.23,3.98,97.99,4.2,.16,4.98,0x896647)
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
  // Leave the west end open for the screened elbow. The centreline
  // reaches x=104.65 and the outer handrail is another 1.28 m east.
  block(118.99, 8.72, 80.39, 21.68, 9.4, 6.47, 0xf4f0e4)
  block(115.8, 13.45, 80.42, 22.01, .27, 6.78, ivory)
  block(124.56, 13.19, 79.62, 3.74, 4.67, 7.66, 0xf5f2e8)
  block(125.8, 2.17, 81.29, 7.91, 4.38, 5.76, 0xece7d9)
  for (let i=1; i<7; i++) {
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
  block(118.99, 2.01, 83.18, 9.02, 4.03, 2.17, 0x936649)
  block(114.42, 4.18, 83.55, 19.14, 0.38, 5.25, ivory)
  block(114.42, 3.973, 83.55, 19.13, 0.049, 5.18, bronze)
  for (let j = 2; j < 5; j++) {
    const x = 106.01 + j * 4.19
    block(x, 2, 84.07, 0.49, 4, 0.59, ivory)
    block(x, 1.84, 84.39, 0.132, 0.531, 0.089, 0xffe0ab, 0, lamp)
    if (j < 4) {
      block(x + 2.1, 1.923, 84.29, 3.69, 3.77, 0.061, 0x344248, 0, metal)
      for (let i = 1; i < 4; i++) block(x + i * 1.05, 1.923, 84.35, 0.062, 3.77, 0.088, bronze)
      block(x + 2.1, 2.79, 84.35, 3.71, 0.072, 0.09, bronze)
    }
  }
  for (let j = 8; j < 21; j++) block(106 + j * 1.185, 0.048, 85.08, 1.177, 0.096, 1.55, 0xcab9a7)
  block(121.49,.041,85.91,13.72,.09,.145,0xb14638)
  block(116.8, 0.041, 100.17, 23.1, 0.09, 0.145, 0xb14638)
  for (let j = 0; j < 52; j++) block(111, 0.007, 86.17 + j * 0.269, 0.257, 0.015, 0.19, basalt)
  for (let j = 0; j < 9; j++) block(111, 0.012, 86.7 + j * 1.524, 0.259, 0.02, 0.04, 0x766859)
  // North bay approaches the hotel, south bay releases to the feeder.
  for (const [z,dir] of [[89.86,-1],[96.53,1]]) {
    block(116, 0.012, z, 2.1, 0.024, 0.121, ivory)
    for (const k of [-1, 1]) line(116+dir*1.11, z, 116+dir*.37, z + k * 0.384, 0.012, 0.025, 0.133, ivory)
  }
  flags(kit)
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
  // The south road retains its planted median.
  block(117.09,-.14,105.5,15.82,.54,10,0xac9985)
  block(117.09,.06,105.5,15.82,.19,9.64,0x79844b)
  post(125,-.14,105.5,5,.54,0xac9985,round)
  post(125,.06,105.5,4.82,.19,0x79844b,round)
  for(let j=0;j<9;j++) bush(125+3.7*sin(j*pi/8),.15,105.5+3.7*cos(j*pi/8),6,j)
  for(const z of [101.63,109.37])
    for(let j=1;j<=15;j++) bush(125-j,.16,z,6,j)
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
  // The upper entrance stays on the curved drive. The opposite edge
  // of this wing follows the inland face of the rotated guest block.
  const fx = 94.51, fz = 128, yaw = -Math.atan(.39)
  const [tx, tz, angle] = hotelSites.thani
  const end = side => {
    const z = fz + side * 14.85 * cos(yaw)
    const outer = fx + side * 14.85 * sin(yaw)
    const inner = tx + (-11.72 - (z - tz) * cos(angle)) / sin(angle)
    return { z, outer, inner, side }
  }
  const north = end(-1), south = end(1)
  const seat = thaniJoint.deck - y0
  const crown = 14.69 + 5 * 3.23 + 1.61
  function wing(low, high, left, right, inset, color) {
    const path = new T.Shape()
    path.moveTo(left - fx, fz - north.z)
    path.lineTo(north.outer - inset - fx, fz - north.z)
    path.lineTo(south.outer - inset - fx, fz - south.z)
    path.lineTo(right - fx, fz - south.z)
    path.closePath()
    const g = new T.ExtrudeGeometry(path, {depth: high - low, bevelEnabled: false})
    g.rotateX(-pi / 2)
    put(g, fx, low, fz, 1, 1, 1, color)
  }
  // Stop at the lobby's exterior wall below the transfer slab. Above
  // it the entire wedge bears on the hall and the entrance wing.
  wing(-.08, seat, 83.34, 83.34, .16, 0xcbbba5)
  wing(seat - thaniJoint.bearing, crown, north.inner, south.inner, .1, 0xe2d7c7)
  wing(crown - .04, crown + .32, north.inner, south.inner, -.9, ivory)
  kit.frame(fx, y0, fz, yaw)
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
  // Close the joint between the full-height panes and the service bays.
  block(.26, 12.95, 0, 1.04, .42, 29.96, ivory)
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
  // Return the window courses onto both formerly exposed ends.
  for (const {z, outer, inner, side} of [north, south]) {
    const width = outer - inner
    kit.frame((outer + inner) / 2, y0, z, side < 0 ? pi : 0)
    const count = Math.floor((width - 2) / 2.65)
    for (let i = 0; i < 6; i++) {
      const y = 14.69 + i * 3.23
      for (let j = 0; j < count; j++) {
        const x = (j - (count - 1) / 2) * 2.65
        block(x, y, .045, 2.01, 1.83, .12, 0x405463, 0, glass)
        block(x, y, .125, .063, 1.89, .083, black)
        block(x, y - .976, .13, 2.11, .13, .29, ivory)
      }
    }
    block(0, 12.95, .04, width, .42, .38, ivory)
    block(0, crown + .14, .04, width, .36, .36, ivory)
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
  const { block, frame, put, palm, bush, pole } = kit
  // One continuous surface through both changes of grade. All adjacent
  // strips share their edge vertices even when the site fit changes slope.
  const deck = new T.BufferGeometry()
  const vertices = [], indices = []
  for (let i = 0; i <= 133; i++) {
    const x = 162 + i * 0.5
    for (let j = 0; j <= 8; j++) {
      const n = vertices.length / 3
      vertices.push(x - 195, feederHeight(x), feeder(x) - 99 + (j - 4) * 0.92)
      if (i && j) indices.push(n - 10, n - 9, n, n - 10, n, n - 1)
    }
  }
  deck.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  deck.setIndex(indices)
  deck.computeVertexNormals()
  put(deck, 195, 0, 99, 1, 1, 1, 0x747071, 0, road)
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
        // A unit block carries the entire shear in its transform. The site
        // fitter can then split it at a grid seam without losing a corner.
        frame(0, y0, 0, Math.PI / 2)
        block(-(z + Z) / 2 - k * offset, (h + H) / 2 + top - depth / 2,
          (x + X) / 2, width, depth, 1.75, c, 0, m, 0, 0, [z - Z, H - h])
        frame(0, y0, 0)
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
      if ((k > 0 && i < 13) || x > (k < 0 ? 222 : 219)) continue
      slab(7.48, 3.69, 0.029, 1.58, 0x5d7929)
      if (i % 4 === 0 && x < 218) {
        const verge = feeder(x) + 8.47 * k
        // Leave the inside of the turn open above the vehicle lane.
        if (k > 0 || x < 185 || x > 195)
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
  for (const [x, z, dir] of [
    [144, 98.59, 1],
    [141, 92.5, -1],
  ]) {
    block(x, 0.013, z, 2.8, 0.021, 0.174, ivory)
    for (const k of [-1, 1]) line(x + dir*1.4, z, x + dir*.49, z + k * 0.556, 0.014, 0.021, 0.135, ivory)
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

// Two short spans frame the open, pool-facing apron. Use a continuous
// ribbon so that a bend never leaves a wedge of terrain between slabs.
function sharedDrive({ plant, block, put, line, post, label, paving, lamp, palm, bush, broad }) {
  function ribbon(rows) {
    const geometry = new T.BufferGeometry(), points = [], uv = [], indices = []
    // A long edge across a change of survey slope would cut straight
    // through the two shorter edges of the next strips. Give both sides
    // of each fork the same vertices, even across the parking island.
    const cuts = rows===courtRows
      ? [pickupRows[0][2],gardenRows[0][2],parkingRows[0][1]]
      : rows===gardenRows ? [pickupRows[0][2]] : []
    const n=8
    for (const [z,l,r] of rows) {
      const stations=[l,...cuts.map(x=>Math.max(l,Math.min(r,x))),r]
      const count=n*(stations.length-1)
      const start=points.length/3
      for(let j=0;j<=count;j++){
        const k=Math.min(Math.floor(j/n),stations.length-2)
        const x=stations[k]+(stations[k+1]-stations[k])*(j/n-k)
        const i=start+j
        points.push(x-109,0,z-36)
        uv.push((x-l)/(r-l),z)
        if(start && j)indices.push(i-count-2,i-1,i-count-1,i-1,i,i-count-1)
      }
    }
    geometry.setAttribute('position', new T.Float32BufferAttribute(points,3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uv,2))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    put(geometry,109,0,36,1,1,1,0xbcbab2,0,paving)
  }
  ribbon(courtRows)
  ribbon(gardenRows)
  ribbon(pickupRows)
  ribbon(parkingRows)
  line(101.2,31.5,104.9,31.5,.04,.17,.19,0xad4537)

  // The parking fork and garden use the exact same edges as collision.
  // Draw the two narrow islands only after the paths have separated.
  function edge(rows, side, start, end) {
    for(let i=1;i<rows.length;i++) {
      const a=rows[i-1][0],b=rows[i][0],x=rows[i-1][side],X=rows[i][side]
      if(a<start || b>end)continue
      const t=side===1?-1:1
      line(x,a,X,b,-.26,.19,.76,0x9f8678)
      line(x,a,X,b,.04,.17,.19,0xcfb6a0)
      line(x,a,X,b,.066,.084,.204,0xad4537)
      line(x-t*.19,a,X-t*.19,b,.005,.009,.074,0x70594d)
    }
  }
  edge(courtRows,1,-11.2,31.5)
  // The two fork rows are 5 cm apart. Start each island kerb after them.
  edge(gardenRows,1,31.5,40)
  edge(gardenRows,1,40.05,84.2)
  edge(pickupRows,1,40,100.8)
  edge(pickupRows,2,40,100.8)
  edge(courtRows,2,-7.2,31.5)
  edge(gardenRows,2,31.5,46)
  edge(gardenRows,2,54,84.2)
  edge(parkingRows,2,31.5,44)
  edge(parkingRows,1,31.5,50)

  // 04:30. Open grass and a palm cluster between the pool fence and the
  // curved kerb. Leave the view through the lower arcade unobstructed.
  block(99.8,-.34,45,34.2,.61,68,0x759249)
  block(111.6,-.42,20,18.9,.75,23,0x7e7946)
  block(120.87,-.51,41.1,5.53,.92,36,0x6d753f)
  for(let j=0;j<17;j++) bush(103.45+j*.71,.12,-19.52+.17*sin(j),5,j)
  // 09:56–10:00. The right side of the G drive is open lawn with separate
  // trees. The lawn fills the strip released by the hotel service wing.
  block(69,-.375,54,31,.62,54,0x759249)
  // Broad lawn along the outside of the hotel bend. Keep the low planting
  // behind the curb so the foreground stays clear from the taxi lane.
  block(81,-.375,20,23,.62,22,0x688534)
  for(const z of [22,50,62]){
    const x=gardenKerb(z)-4.75
    palm(x,z,5.9+.9*sin(z),.72,false,.26,true,1,false,1,1,.16)
    for(let j=0;j<6;j++)broad(x+cos(j),0,z+sin(j),1.08,j)
  }
  // Clear width from the kerb to the angled hotel wall in architecture.js.
  const lawn=z=>Math.min(7,4.3+.1*(z-30))
  for (let j=0;j<19;j++) {
    const z=28+2.6*j, x=gardenKerb(z)
    if(z>42 && j%3!==1)broad(x-2.5+.2*cos(j),0,z,.84+.2*sin(j),j)
    plant(x-.72,.02,z,.5,.34+.08*sin(j),j,0x76952a)
  }
  for (const [x,z,h] of [
    ...[[37,6.3],[55,5.2],[70,5.8]].map(([z,h])=>[gardenKerb(z)-lawn(z)*.65,z,h]),
    [90.7,68,7.2],[87.45,74,6.5],[84.4,79,5.3],
    [117,18,6.4],[120.8,32,6.1],[117.9,55,7.3]]) {
    palm(x,z,h,.73,false,-.38,true,1,false,1,1,.2)
    for(let j=0;j<4;j++) broad(x+.6*cos(j*2),0,z+.71*sin(j*2),1.59,j)
  }
  // ENrdGG_cBxw 03:26–03:32. Low lawn outside the bend, an
  // inset footpath and clipped planting. The path stops where the hotel
  // corner meets the verge; it must not run into the straight G drive.
  for(const [a,b,x,X] of [[13,21,88.5,82.6]]){
    line(x,a,X,b,-.04,.085,1.04,0xbeb497)
    for(let i=0;i<b-a;i++){
      const z=a+i, u=x+(X-x)*i/(b-a)
      if(i%4!==0) plant(u+.82,.02,z,.58,.46+.1*sin(z),z,0x76952a)
      if(z<36) plant(u-.77,.06,z,.96,1.04+.44*sin(z),i,0x425d1f)
      if(z<25) broad(u-.93,.02,z,1.61,i)
    }
  }
  // Drop-off apron below the screen. Separate the taxi pocket from
  // the through lane with a flush curved drain and a planted nose.
  for(let i=0;i<14;i++){
    const arc=t=>[96.04+3.91*(1-cos(t)), 26.9+9.27*sin(t)]
    const [x,z]=arc(i*.116), [X,Z]=arc((i+1)*.116)
    line(x,z,X,Z,.008,.014,.085,0x60524b)
  }
  block(99.36,.064,38.12,4.14,.136,14.1,0x947862)
  for(let i=0;i<16;i++){
    const x=97.81+.24*cos(2*i),z=31.61+.82*i
    plant(x,.13,z,.83,.94+.23*sin(i),i,0x537c21)
    bush(x+.98,.11,z,4,i)
  }
  for (const z of [31.53,38.25,43.45]){
    block(99.44,1.98,z,.38,4.14,.43,0x493936)
    block(99.44,.21,z,.49,.42,.56,0xb29b83)
  }
  // Taper of traffic cones on the outer half of the broad apron.
  // Keep the entire driving path and both pedestrian routes clear.
  for(const [x,z] of apronCones){
    block(x,.026,z,.34,.06,.34,0x403d39)
    for(let j=0;j<6;j++)post(x,.104+.098*j,z,.142-.02*j,.1,j===3?ivory:0xec501a)
  }
  // Foundation planting against the angled hotel wall, behind the lawn.
  for(let i=0;i<34;i++){
    const z=28+.89*i, x=gardenKerb(z)-lawn(z)+.4
    plant(x,.02,z,.72,.95+.22*sin(i),i,i%2?0x587929:0x3f692b)
    if(i%4===0)bush(x-.1,.02,z,4.2,i)
  }
  // The outer flank of the island is visible from the pool gate as
  // well as the drop-off lane. Keep the lawn clear of the turning line.
  block(81.8,-.36,78.55,17.5,.62,18.12,0x708544)
  // Start behind the narrow nose so that no leaf overhangs either lane.
  for (const [z,,x] of pickupRows) {
    if(z<52 || z>80)continue
    for(let k=0;k<3;k++) broad(x+1.21+k*.84,0,z+.31*sin(k),1.03+.4*k,k)
    bush(x+1.06,0,z+.35,4.1,z)
  }
  // Low planting and dark mullions along the road-facing side of the
  // actual walk. No second detached screen running beside the first one.
  for(const [a,b] of [[34,44],[66,75]]) {
    for(let j=0;j<b-a;j++) bush(101.72+.22*sin(j),.01,a+j,5.4,j)
    for(let i=0;i<3;i++){
      const z=a+1+(b-a-2)*i/2
      block(101.79,1.98,z,.29,4.06,.34,0x403736)
      block(101.79,.26,z,.39,.54,.45,0xa39783)
    }
  }
  for(let i=0;i<8;i++) bush(96.6+i*.88,0,65+i*1.1,7.3,i)
  // The only stair below the gallery is the walkable flight in entrance.js.
  // Kerb, fascia and supporting posts follow the flank of the actual stair.
  const edgeX=well.left-.36
  block(edgeX,.095,(well.foot+well.head)/2,.31,.19,well.head-well.foot,0xa54538)
  block(edgeX,4.04,17.25,.38,.42,14.7,0x342e2d)
  for(const z of [well.foot-.11,well.foot+well.run+.31,well.head-.28]){
    block(edgeX,1.99,z,.29,4.02,.29,0x53443a)
    block(edgeX,.24,z,.346,.23,.346,0x393331)
    block(edgeX,.38,z,.327,.052,.327,0xaa8f70)
    block(edgeX,3.83,z,.64,.28,.68,0x78503a)
    bush(edgeX-.27,.085,z,3.1,z)
  }
  for(const z of [12.5,16,22.5,28,33,38,75,80]){
    const x=gardenKerb(z)-1.55
    for(let i=-1;i<=1;i++){
      plant(x,.04,z+i,1.6,1.23+.39*cos(i+z),i+z,0x42672c)
      broad(x-.42,.025,z+i,1.85+.51*cos(z),i)
    }
  }
  for(const z of [3,4.5,6,7.5,9,10.5,12]){
    const x=gardenKerb(z)-1.14
    broad(x,0,z,1.84,z)
    bush(x,.06,z,5.3,z)
  }
  block(104.77,1.96,38.64,.36,4.08,10.38,0xe5ded0)
  block(102.18,1.95,39.04,.33,4.06,10.18,0xb5916a)
  for(const z of cones){
    block(96.8,.031,z,.37,.062,.37,0x493832)
    for(let j=0;j<6;j++)post(96.8,.104+.098*j,z,.144-j*.021,.101,j===2||j===4?ivory:0xed5619)
  }
  // Stepped white roofline beyond the slatted bridge. Group the high
  // windows in pairs, leaving a bare return at the projecting corner.
  block(111.86,9.57,41.1,13.37,4.28,27.5,0xf6f3eb)
  block(110.27,12.5,46,8.26,1.65,14.3,0xfffcf6)
  block(112.12,13.74,49.65,6.17,1.23,5.14,0xe2ded5)
  // Project the corner above the walkway roof. Both window rows follow
  // the return, leaving the upstairs path and its ceiling clear.
  const ax=101.65, az=32.4, angle=.99
  const corner=(u,y,v,w,h,d,c)=>
    block(ax+cos(angle)*u+sin(angle)*v,y,az-sin(angle)*u+cos(angle)*v,w,h,d,c,angle)
  corner(6,10.55,4,12,6,8,0xfffdf6)
  corner(6,13.57,4,12.12,.09,8.12,0xfffcf8)
  for(const u of [2.6,4.8,7.2,9.4]){
    corner(u,10.43,-.04,1.32,1.03,.1,0x354957)
    corner(u,10.43,-.11,.06,1.06,.05,ivory)
    corner(u,10.43,-.11,1.34,.055,.05,ivory)
  }
  corner(-.2,12.16,1.02,.46,.41,.83,0x625f5e)
  corner(-.045,10.43,2.34,.096,1.03,1.32,0x354957)
  corner(-.102,10.43,2.34,.05,1.06,.06,ivory)
  corner(-.102,10.43,2.34,.05,.055,1.34,ivory)
  for(const z of [39,41,45,47,51]) {
    for(const k of [-1,1]) block(105.15,10.44,z+k*.416,.08,1.12,.756,0x354957)
    block(105.08,9.84,z,.25,.085,1.79,ivory)
    block(105.08,10.42,z,.085,.047,1.69,ivory)
  }
  // The timber sun screen folds out over the planted verge. Its lower
  // edge follows the slab, with the supports set back from the kerb.
  for(const [x,z,X,Z] of [[101.36,29.1,99.9,39.7],[99.9,39.7,101.36,44],[101.36,44,101.36,55.4]]){
    const n=Math.max(1,Math.round(planDistance(x,z,X,Z)/.76))
    for(let j=0;j<12;j++)line(x,z,X,Z,4.06+j*.25,.082,.094,0x603c2b)
    for(let j=0;j<n;j++) {
      const a=x+(X-x)*j/n,b=z+(Z-z)*j/n
      block(a,5.58,b,.085,3.46,.062,0x503125)
      if(j%3===0)line(a,b,102,b,4.23,.115,.135,bronze)
    }
  }
  for (const z of [39.6,47.7]) {
    block(105.02,12.4,z,.48,.51,1.27,0x98938a)
    for(let j=0;j<4;j++)block(104.77,12.25+j*.092,z,.095,.046,1.18,black)
  }
  // First turn. Follow the parking axis through the front screen to
  // the bend, leaving the garden drive open along the planter's red nose.
  const z0=parkingAxis(100), z1=parkingAxis(116)
  line(100,z0,116,z1,-.098,.218,5.8,0x696663,paving)
  for(const k of [-1,1]){
    const z=z0+k*3.12, Z=z1+k*3.12
    line(100,z,116,Z,.24,.5,.26,0xdbcaab)
    line(100,z,116,Z,.514,.075,.32,ivory)
    line(100,z-.16*k,116,Z-.16*k,.055,.105,.19,0xf2bb39)
    line(102,z-.72*k,115,Z-.72*k,.015,.008,.073,0xe5cf87)
  }
  for(let i=0;i<14;i++){
    const z=47.12+i*.39
    block(101.28+.38*(z-49.7),.038,z,.26,.063,.361,i%4<2?0xf5bb3f:0x35322e,.363)
  }
  block(101.05,3.21,49.75,.16,.72,4.6,black)
  // The approach sign sits on the angled ramp cheek, visible from
  // outside the turn and below the screen (03:28).
  label(101.72,.45,52.87,2.48,.43,[['←   PARKING',.5,.67]],'#f7f1db','#83332c',2.78)
  label(100.95,3.21,49.75,4.53,.64,[['P    PARKING    ↗',.51,.55]],'#3b3937','#ffe7bd',-pi/2)
  for(const z of [48.21,51.29])post(101.05,3.77,z,.028,.54,bronze)
  for(let j=0;j<17;j++){
    const x=100.46+j*.9
    bush(x,.18,53.74-.08*j,2.65+.42*sin(j),j)
  }
  block(108.1,.13,53.68,16.3,.26,.31,0xab3c2a)
  line(100,53.32,106,51.04,.41,.77,.29,0xe6dbbf)
  line(100,53.32,106,51.04,.81,.07,.34,ivory)
  line(100,53.32,106,51.04,.09,.18,.36,0xae412d)
  for(let i=0;i<11;i++)plant(100.32+i*.48,.24,53.8-i*.18,.42,.59,i)
  for(let j=0;j<16;j++){
    const x=100.5+j, z=parkingAxis(x)+3.27
    block(x,.061,(z+53.62)/2,1,.13,53.62-z,0x73634c)
    if(j>3)broad(x,.18,z+.83,1.24,j)
  }
  // The view from the first screen crosses the drive and garden.
  // End the return at the low wall. No tower on this side of the fork.
  block(94.37,.59,72.14,11.5,1.38,2.08,0x776f61)
  block(94.37,1.29,72.14,11.56,.083,2.14,ivory)
  for(let j=0;j<11;j++)plant(89.6+j,.03,74.21,.68,1.2+.44*sin(j),j)
  block(109.44,3.875,61,18.34,.2,13.87,0x836f5a)
  block(112.1,6.17,61,13.2,4.04,13.83,0xf4ebd8)
  for(let j=0;j<15;j++)block(101.35,4.16+j*.226,60.65,.117,.082,12.6,0x653f2b)
  for(let j=0;j<13;j++)block(101.43,5.74,54.49+j*1.04,.116,3.33,.072,bronze)
  for(const z of [55.2,58.8,62.4,66]){
    block(109.45,3.71,z,18.34,.31,.31,0xd0bda4)
    for(const x of [103,111,115])block(x,3.77,z+1.06,1.23,.075,.146,0xffe7bb,0,lamp)
  }
  const [sx,sz]=stopPier
  block(sx+.91,1.95,sz,2.37,3.95,1.44,0xe9d8b2)
  block(sx+.68,.087,sz,2.99,.174,1.63,0xbaa085)
  const octagon=new T.CircleGeometry(1,8,pi/8)
  put(octagon,sx-.31,2.08,sz,.55,.55,1,0xfff3df,-pi/2)
  put(octagon,sx-.32,2.08,sz,.515,.515,1,0xb52a23,-pi/2)
  label(sx-.34,2.08,sz,.78,.35,[['STOP',.5,.81]],null,'#fffaf1',-pi/2)
  block(sx-.94,.91,sz,.121,1.52,1.41,black)
  label(sx-1.01,.91,sz,1.36,1.46,[['→   Bus Parking',.2,.108],['Guest Parking',.5,.103],['Exit to',.7,.084],['San Vitores Road',.82,.09]],'#493b2e','#fff3d6',-pi/2)
  label(sx-.3,2.98,sz-2.78,3.63,.52,[['←    LOADING AND UNLOADING ONLY',.5,.33]],'#554632','#fff3d6',-pi/2)
  block(sx-.23,2.98,sz-2.78,.116,.57,3.69,black)
  for(const z of [55.63,57.92])post(sx-.23,3.53,z,.022,.59,black)
  block(112.41,5.8,51.8,14.64,4.2,.4,0xf3eee7)
  for(const z of [30.5,36,46.7,53.45])block(109.56,7.41,z,9,.41,.35,ivory)
  block(112.6,7.28,41,14.94,.41,27.59,0xeae7e2)
  block(112.6,4.15,53.56,15,.29,4.41,ivory)
  for (const x of [108,112,116]) block(x,3.98,52.86,.13,.066,1.17,0xffdeaa,0,lamp)
  // Match the exposed garden end of the first fork.
  block(93.4,.075,-1.45,3.1,.21,14.91,0xc4b6a1)
  block(93.4,.18,-1.45,3,.043,14.62,0x4b4230)
  for(let j=0;j<21;j++) {
    const z=-8.1+j*.65
    bush(93.3,.21,z,2.2,j)
    if(j%3===1)broad(93.6,.21,z,.81,j)
  }
  // Continuous service wing on the inland side, recessed windows and a
  // timber screen turning with the bridge above the south end.
  for (const [a,b,x,X] of [[8.82,29,112.7,122.5],[29,44,122.5,121.9],[44,77.2,121.9,116.7]]) {
    if(a===44){
      const near=x+(X-x)*7.3/(b-a)
      line(near,51.3,X,b,4.95,10.4,.44,0xf0e6d2)
      line(x,a,near,51.3,7.05,6.2,.44,0xf0e6d2)
    }else line(x,a,X,b,4.95,10.4,.44,0xf0e6d2)
    line(x-.29,a,X-.29,b,4.36,.21,.81,ivory)
    line(x-.29,a,X-.29,b,10,.27,.82,ivory)
    const n=Math.round((b-a)/4.2)
    for(let j=0;j<n;j++) {
      const t=(j+.5)/n, u=x+(X-x)*t, z=a+(b-a)*t
      block(u-.37,7.63,z,.18,1.53,1.62,0x354654,Math.atan2(X-x,b-a))
      block(u-.48,7.63,z,.14,1.56,.064,bronze)
      if(a>=44 && z>51.5) {
        block(u-1.1,2,z,.23,4,.24,black)
        block(u-1.2,3.9,z,.12,.09,.46,0xffe3ac,0,lamp)
      }
    }
    if(a>=44){
      line(x-1.15,a,X-1.15,b,4.12,.27,2.4,bronze)
      for(let j=0;j<12;j++) line(x-2.32,a,X-2.32,b,4.33+j*.174,.075,.11,0x79503c)
      for(let j=0;j<42;j++) block(x-2.32+(X-x)*j/42,5.31,a+(b-a)*j/42,.093,2.31,.078,bronze)
    }
  }
  // Glazing and screened service recess on the outside of the turn.
  // Leave a narrow buffer between the raised edge and the turning lane.
  line(116.96,54.2,115.24,67,.065,.14,.24,0x9b4531)
  for(let i=0;i<7;i++){
    const z=55.35+i*1.94, x=118.88-i*.304
    block(x,1.7,z,.31,3.48,1.96,0x283136,-.155)
    block(x-.18,1.73,z,.042,3.5,.076,0x191b1c,-.155)
    block(x-.19,2.92,z,.048,.066,1.98,0x191b1c,-.155)
    if(i>2)for(let j=0;j<10;j++)block(x-.16,.24+.255*j,z,.11,.112,1.96,0x524b44,-.155)
    if(i%2===0)bush(x-1.06,.11,z,5,i)
  }
  for(let j=0;j<6;j++) {
    const x=115.55-.013*j*j
    block(x,.013,57.1+1.02*j,.088,.013,.52,0xe2d5ab,-.03*j)
  }
  // Recess the parking throat under the screen. Offset the paving
  // along z at each end, flush with the open vehicle court.
  const entry=116, end=parkingEnd
  const spur = new T.PlaneGeometry(1,1,24,8)
  spur.rotateX(-pi/2)
  const vertices = spur.attributes.position
  for(let i=0;i<vertices.count;i++){
    const x=entry+(end-entry)*(vertices.getX(i)+.5)
    vertices.setXYZ(i,x-125,0,parkingAxis(x)-50+vertices.getZ(i)*7.55)
  }
  put(spur,125,-.004,50,1,1,1,0x9d9388,0,paving)
  block(121.76,1.97,43.89,.67,4.12,.84,ivory)
  block(120.82,1.97,50.77,.76,4.12,1.48,ivory)
  for(const k of [-1,1]){
    const a=k<0?121.91:120.77
    line(a,parkingAxis(a)+k*3.32,end,parkingAxis(end)+k*3.32,1.91,4.26,.31,ivory)
    line(118,parkingAxis(118)+k*3.15,end,parkingAxis(end)+k*3.15,.054,.123,.17,0xb34430)
  }
  block(127.68,4.22,51,13.18,.56,14.95,ivory)
  for(const x of [123,127,131]) block(x,3.88,parkingAxis(x),.12,.06,2.33,0xffe2ad,0,lamp)
  block(end,1.97,parkingAxis(end),.17,4.04,6.56,black)
  for(let i=0;i<24;i++)block(end-.09,i*.154+.089,parkingAxis(end),.054,.132,6.31,0x46403c)
  label(119.32,3.31,46.27,3.78,.64,[['P    THE PLAZA    ↗',.5,.41]],'#26383e','#f4ead3',-pi/2)
  block(119.4,3.31,46.27,.13,.71,3.86,black)
  for(const z of [45,47.54]) post(119.4,3.88,z,.026,.48,black)
  // Return face visible from the Beach side of the link. Carry the
  // louvres and the high service windows around the same wing.
  for(let i=1;i<6;i++){
    const x=106.66+i*3.32
    block(x,10.84,77.09,1.36,1.53,.16,0x354654)
    block(x,10.84,76.99,.063,1.54,.071,bronze)
    block(x,10.84,76.99,1.36,.063,.071,bronze)
  }
  for(let i=6;i<38;i++) block(105.15+i*.545,5.94,77.04,.102,3.88,.16,bronze)
  for(let j=0;j<16;j++) block(116.85,4.19+j*.24,76.95,17.06,.079,.116,0x8c573d)
  block(116.85,4.09,77,17.34,.22,.31,bronze)
  block(116.85,7.94,77,17.34,.16,.31,bronze)
  // Short, lighted soffits, open in the middle. The destination blade is
  // simulator guidance, distinct from the bus sign at the aquarium.
  block(104,3.92,-8.38,10.98,.24,5.62,ivory)
  block(108.82,1.92,1.6,.13,3.84,14.44,ivory)
  for(let i=0;i<5;i++){
    const z=i*2.86-4.11
    block(108.74,1.83,z,.05,3.66,.047,sand)
    block(108.66,2.64,z,.14,.38,.18,bronze)
    block(108.58,2.64,z,.04,.32,.148,0xffdc91,0,lamp)
  }
  label(108.82,3.13,-11.42,2.7,.46,[['G   DUSIT THANI    ←',.5,.39]],'#342a21','#ffe4b0',pi)
  block(108.82,3.13,-11.35,2.76,.52,.115,black)
  for(const x of [107.7,109.94]) post(x,3.62,-11.35,.023,.52,black)
  for (const z of [-9,-5,-1,3,7,79,82]) {
    const x=z<10?104:109.6
    block(x,3.75,z,9.44,.07,.135,bronze)
    for(const k of [-1,1]) post(x+k*2.42,3.7,z,.157,.053,0xffe0af,undefined,lamp)
  }
  block(109.62,3.23,81,3.59,.59,.09,black)
  for(const x of [108.42,110.82]) post(x,3.74,81,.026,.51,black)
  label(109.62,3.23,80.94,3.54,.54,[['DUSIT THANI    G    ↗',.52,.49]],'#302622','#ffe4b0',pi)
}
