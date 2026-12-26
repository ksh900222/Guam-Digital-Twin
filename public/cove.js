import * as T from './three.module.min.js'
import * as site from './layout.js'
import { coveSpray } from './spray.js'
const V = T.Vector3
const { sin, cos, PI } = Math
const arc = (points, y) => new T.CatmullRomCurve3(points.map(([x, z]) => new V(x, y, z)))

// A moulded, open flume. Bank the outside wall into the long upper turn,
// with a lower guard at the straight outlet and an overlapping rib at each joint.
export function slideProfile(D = 0) {
  const path = arc(site.smallSlide, 0)
  path.arcLengthDivisions = (site.smallSlide.length - 1) * 20
  const distances = path.getLengths()
  // Locate the ends of the overlap by curve knot, independent of pool size.
  const station = (i) => distances[i * 20] / distances.at(-1)
  const dropStart = station(8),
    dropEnd = station(29)
  function flumeHeight(s) {
    // Keep the front rim almost level. Most of the drop takes place at
    // the rear of the turn, before the lower run crosses under the top.
    return D + 0.055 + 1.58 * (1 - s) + 1.23 * (1 - T.MathUtils.smoothstep(s, dropStart, dropEnd))
  }
  const point = (s, t) => {
    const c = path.getPointAt(s),
      f = path.getTangentAt(s)
    const angle = (t * PI) / 2
    const bank =
      0.145 *
      T.MathUtils.smoothstep(s, 0.03, 0.16) *
      (1 - T.MathUtils.smoothstep(s, 0.54, 0.76)) *
      (1 - t) *
      0.5
    const w = 0.63 * sin(angle)
    c.x -= f.z * w
    c.z += f.x * w
    c.y = flumeHeight(s) + (0.55 + bank - 0.16 * s ** 9) * (1 - cos(angle))
    return c
  }
  // Offset the entrance supports from the return lane, not just from
  // the upper rim. Keep the same positions for the clearance check.
  const supports = [
    [7, 0.79],
    [15, -0.98],
    [23, -0.87],
    [37, 0],
    [53, 0],
    [72, 0],
    [88, 0],
    [106, 0],
    [121, 0],
  ].map(([i, dz]) => {
    const anchor = point(i / 144, 0)
    anchor.z += dz
    if (dz) anchor.y -= 0.14
    return { i, anchor, dz }
  })
  return { point, path, supports }
}

function chute({ D, put, beam, pole }) {
  const { point, supports } = slideProfile(D)
  const blue = new T.MeshPhongMaterial({ side: T.DoubleSide, specular: 0x719ab6, shininess: 57 })
  const g = new T.PlaneGeometry(1, 1, 24, 144)
  const p = g.attributes.position
  const rings = []
  for (let i = 0; i <= 144; i++) {
    const row = []
    for (let k = 0; k <= 24; k++) {
      const v = point(i / 144, k / 12 - 1)
      row.push(v)
      p.setXYZ(i * 25 + k, ...v)
      if (i && (k === 0 || k === 24)) {
        beam(rings[i - 1][k], v, 0.041, 0x5896c6)
        const b = rings[i - 1][k].clone()
        b.y -= 0.09
        beam(b, v.clone().add(new V(0, -0.09, 0)), 0.016, 0x174976)
      }
      if (i % 12 === 0 && k) beam(row[k - 1], v, 0.031, 0x245378)
    }
    rings.push(row)
  }
  for (const { i, anchor: v, dz } of supports) {
    const row = rings[i],
      h = v.y - D
    if (dz) {
      put(pole, v.x, D + h / 2, v.z, 0.077, h, 0.077, 0x40596a)
      beam(new V(v.x, v.y - 0.18, v.z), row[dz < 0 ? 18 : 6], 0.05, 0x486076)
    } else {
      put(pole, v.x, D + h * 0.5, v.z, 0.089, h, 0.089, 0x385069)
      put(pole, v.x, D + 0.091, v.z, 0.17, 0.18, 0.17, 0x717878)
      for (const k of [4, 20]) beam(new V(v.x, v.y - 0.32, v.z), row[k], 0.046, 0x415a77)
    }
  }
  g.computeVertexNormals()
  put(g, 0, 0, 0, 1, 1, 1, 0x286fab, 0, blue)
}

export function slideCove(scene, u, k) {
  const {
    D,
    put,
    block,
    frame,
    world,
    stop,
    tube,
    round,
    pole,
    beam,
    cushion,
    solid,
    grit,
    stone,
    oak,
    timber,
    thatch,
    roof,
    straw,
    fibre,
    ledge,
    limestone,
    clump,
    palm,
    fern,
    trees,
  } = k
  world()
  chute(k)
  const tones = [0xe8dcca, 0xbcb9b4, 0xfdf7ea, 0xaea9a1, 0xdcd3bd]
  let n = 0
  function rock(x, y, z, w, h, d, tilt = 0) {
    n++
    put(ledge[n % 4], x, D + y, z, w, h, d, tones[n % 5], tilt, limestone, 0.08 * sin(n), 0.09 * cos(n))
  }
  // Eroded shelves, staggered faces and overhangs at the back of the pool.
  for (let i = 0; i < 9; i++) {
    const z = 87.46 + i * 0.67
    const x = 41.2 + 0.135 * (z - 89)
    rock(x, 0.53, z, 0.78, 0.95 + 0.23 * sin(i * 4), 0.8, i * 0.075)
    rock(x + 0.77, 1.33, z, 0.89, 0.62 + 0.21 * cos(i * 2), 0.96, 0.14 * i)
    if (i % 2 === 0) rock(x - 0.38, 0.12, z, 0.56, 0.48 + 0.29 * sin(i), 0.72, 0.6 * i)
  }
  // Chalky capstones and dark, undercut seams at the splash line.
  for (let i = 0; i < 8; i++) {
    const z = 87.59 + i * 0.73
    rock(41.52 + 0.16 * (z - 89), 1.87 + 0.16 * sin(i * 4), z, 0.8, 0.41 + 0.13 * cos(i), 0.72, 0.1 * i)
    if (i < 3 || i === 7) rock(40.02 + 0.14 * (z - 89), 0.32, z, 0.55, 0.48, 0.46, 0.37 * i)
  }
  for (let i = 0; i < 6; i++)
    rock(37.78 + i * 0.56, 0.53, 86.48 + 0.065 * i, 0.81, 0.78 + 0.41 * cos(i * 4), 0.84, i)
  for (const [x, z, h, w] of site.cascadeLips) rock(x + 0.41, h - 0.26, z, 0.51, 0.285, w * 0.89)
  // Split ledges below the upper falls. Leave gaps for narrow rivulets.
  for (const [x, z, w, h, d] of [
    [39.93, 89.36, 0.64, 0.69, 0.65],
    [39.98, 90.87, 0.55, 0.43, 0.34],
    [40.24, 92.32, 0.72, 0.84, 0.78],
    [39.99, 91.93, 0.38, 0.57, 0.46],
    [40.67, 93.24, 0.77, 0.51, 0.72],
    [39.89, 88.53, 0.69, 0.47, 0.55],
  ])
    rock(x, 0.13, z, w, h, d, 0.16 * sin(z * 4))
  // Chalk-white faces interrupt the darker, wet upper course.
  for (const [i, x, z, w, h] of [
    [0, 39.39, 88.94, 0.53, 0.51],
    [1, 39.22, 89.67, 0.49, 0.34],
    [2, 39.85, 91.36, 0.38, 0.32],
    [3, 40.03, 92.6, 0.57, 0.53],
  ]) {
    put(ledge[i], x, D + 0.22, z, w, h, w, 0xfff5e4, z, limestone, 0.22)
    stop(x, z, 0.75 * w, 0.75 * w)
  }
  // Recess the return behind the inner side of the upper bend.
  for (let j = 0; j < 4; j++) rock(42.44 + 0.74 * j, 0.51, 92.83, 0.79, 0.85 + 0.22 * sin(j), 0.46, 0.1 * j)
  // The spa rim stops here. There is open water all the way to the huts.
  // On the landward arc the flagstones reach the bright coping. Rocks
  // emerge only on the open pool side, below the lip, clear of the ladder.
  const [sx, sz] = site.spa
  const spaPt = (a, r) => [sx + r * cos(a), sz + r * sin(a)]
  for (let i = 0; i < 10; i++) {
    const a = 3.45 + i * 0.285
    const [x, z] = spaPt(a, 2.32 + 0.09 * sin(4 * i))
    rock(x, 0.024, z, 0.352, 0.133 + 0.041 * sin(i * 3.9), 0.46, -a)
  }
  for (let i = 0; i < 21; i++) {
    const a = -0.37 + i * 0.137,
      b = a + 0.134
    solid(
      [spaPt(a, 1.93), spaPt(b, 1.93), spaPt(b, 2.67), spaPt(a, 2.67)],
      D - 0.06,
      0.218,
      stone,
      i % 3 ? 0xffead3 : 0xfff7e5,
    )
  }
  // Two separate concentric finishes below the pale spa coping: a
  // recessed shadow course and narrow lengths of blue-green tile.
  for (let i = 0; i < 64; i++) {
    const a = ((i + 0.5) * PI) / 32
    const [x, z] = spaPt(a, 1.434)
    const [u, v] = spaPt(a, 2.021)
    block(x, D + 0.106, z, 0.046, 0.126, 0.138, i % 5 ? 0x56797b : 0x41676b, -a, stone)
    block(u, D + 0.159, v, 0.072, 0.043, 0.201, 0x55473c, -a, stone)
    if (i % 4 === 0) block(u, D + 0.047, v, 0.09, 0.172, 0.015, 0xf6f0dd, -a, stone)
  }
  for (const dz of [-0.265, 0.265]) {
    const pt = (r, y) => new V(sx + r, D + y, sz + dz)
    tube(pt(2.29, 0.15), pt(2.29, 0.72), 0.026)
    let prev = pt(2.29, 0.72)
    for (let j = 1; j <= 10; j++) {
      const a = (PI * j) / 10,
        v = pt(1.83 + 0.46 * cos(a), 0.72 + 0.21 * sin(a))
      tube(prev, v, 0.031)
      prev = v
    }
    tube(prev, pt(1.37, 0.022), 0.031)
  }
  // Short shoulders flank the steps. Both stay inside the spa footprint.
  for (const [x, z, w, h, d] of [
    [33.8, 98.87, 0.66, 0.74, 0.38],
    [33.12, 99.18, 0.67, 0.72, 0.5],
    [32.48, 99.73, 0.59, 0.71, 0.51],
    [32.37, 102.53, 0.64, 0.86, 0.44],
    [32.05, 102.98, 0.53, 0.49, 0.37],
    [32.44, 103.33, 0.49, 0.37, 0.35],
  ]) {
    rock(x, 0.127, z, w, 0.73 * h, d, 0.31 * x)
    stop(x, z, w * 0.83, d * 0.81)
  }
  // These shoulders stay on the spa side of the channel. A lower sightline
  // sees the rock before the flume, the higher hut view clears it.
  rock(34.74, 0.187, 98.83, 0.88, 0.54, 0.65, 0.38)
  // Low, pale shoulder on the pool side, with a recessed water-stained base.
  rock(33.97, 0.23, 98.36, 0.53, 0.68, 0.42, 0.24)
  rock(34.71, 0.08, 98.13, 0.48, 0.43, 0.37, -0.15)
  stop(34.26, 98.37, 0.67, 0.34)
  stop(35.86, 99.17, 0.51, 0.39)
  rock(35.86, 0.175, 99.17, 0.77, 0.36, 0.54, 0.91)
  for (const [x, z, h, w] of site.cascadeLips) {
    put(ledge[2], x + 0.22, D + h * 0.48, z, 0.31, h * 0.55, w * 0.84, 0x635749, 0.07, limestone)
  }
  for (let j = 0; j < 4; j++) {
    const x = 35.38 + 0.29 * j
    rock(x, 0.298, 102.36 + 0.17 * j, 0.59, 0.425 + 0.11 * sin(j * 4), 0.46, j)
    for (let l = 0; l < 19; l++) {
      const a = 2.4 * l + j,
        len = 0.236 + 0.077 * cos(4 * l),
        tilt = 0.9 + 0.52 * sin(l * 3 + j)
      put(
        k.shape,
        x + sin(a) * len * cos(tilt),
        D + 1.01 + len * sin(tilt),
        102.38 + 0.16 * j + cos(a) * len * cos(tilt),
        0.047,
        0.085,
        len,
        l % 2 ? 0x52622c : 0x3c5426,
        a,
        k.wax,
        -tilt,
        0.25 * sin(a),
      )
    }
  }
  scene.add(coveSpray(u, D + 0.04))
  // Open-sided, low thatched bays along the planted bank. The short
  // curled blades catch the sunlight independently of the dark soffit.
  for (const [index, [x, z]] of site.poolHuts.entries()) {
    const eave = [0.968, 1.014, 1.08][index]
    frame(x, D, z, [0.53, 0.46, 0.19][index])
    put(round, 0, 0.124, 0, 1.88, 0.254, 1.88, 0xbb8760, 0, timber)
    put(round, 0, 2.42, 0, 1.98 * eave, 0.152, 1.98 * eave, 0x674125, 0, timber)
    put(roof, 0, 2.78, 0, 0.696 * eave, 0.84, 0.696 * eave, 0xffddae, 0, thatch)
    for (let j = 0; j < 620; j++) {
      const a = j * 2.39996,
        tuft = 0.54 * sin(17 * a + x) + 0.29 * cos(31 * a + z) + 0.17 * sin(6 * a + z),
        r = (1.896 + 0.052 * cos(1.72 * j) + 0.084 * tuft) * eave
      put(
        straw,
        r * sin(a),
        2.557 + 0.03 * cos(j * 8) - 0.065 * tuft,
        r * cos(a),
        0.052 + 0.016 * sin(j),
        0.394 + 0.115 * cos(j * 4.79) + 0.175 * tuft,
        0.82,
        [0xd9b37c, 0xb38b5d, 0x896749, 0xeac99b][j % 4],
        a + 0.17 * cos(j * 4.3) + 0.24 * tuft,
        fibre,
        0.08 * sin(j),
        0.25 * sin(j * 3.1),
      )
    }
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const a = i * 1.19,
          b = j * 1.16
        put(round, a, 1.29, b, 0.17, 2.28, 0.17, 0x855330, 0, timber)
        for (let m = 0; m < 18; m++) put(pole, a, 0.365 + m * 0.115, b, 0.174, 0.011, 0.174, 0x482d20)
      }
    put(cushion, 0, 0.42, -0.14, 2.17, 0.26, 1.55, 0xb59f82)
    for (const s of [-1, 1])
      put(cushion, 0.54 * s, 0.684, -0.71, 0.93, 0.21, 0.45, 0xf7edd8, 0, k.matte, 0.34)
    block(0, 0.42, 1.15, 0.78, 0.081, 0.42, 0x895536, 0, oak)
    block(0, 0.32, 1.15, 0.21, 0.2, 0.21, 0x4e3322)
    for (let j = 0; j < 3; j++) {
      const a = (z < 89 ? -1 : 1) * (0.93 + 0.24 * j) + 0.21 * sin(x)
      put(
        ledge[j],
        1.68 * sin(a),
        0.13,
        1.68 * cos(a),
        0.42,
        0.24 + 0.19 * cos(x + j),
        0.41,
        0xb3a384,
        a,
        limestone,
      )
    }
    stop(x, z, 1.8)
    world()
  }
  // Two mosaic treads between the island and the spa.
  const tile = new T.MeshStandardMaterial({ roughness: 0.51 })
  for (let i = 0; i < 2; i++) {
    const x = 31.93 + 0.32 * i
    block(x, D + 0.243 + i * 0.19, 101.06, 0.37, 0.033, 2.38, 0xdee0c7, 0, tile)
    block(x, D + 0.088 + i * 0.19, 101.06, 0.34, 0.32, 2.38, 0xa1ad94)
    for (let j = 0; j < 29; j++)
      for (let h = 0; h < 3; h++) {
        block(
          x - 0.177,
          D + 0.042 + i * 0.19 + h * 0.081,
          99.94 + j * 0.08,
          0.029,
          0.078,
          0.078,
          [0xadae95, 0x989a82, 0x999e8e, 0xabae9b][(j * 7 + h + i) % 4],
          0,
          tile,
        )
      }
  }
  for (const z of [99.74, 102.52]) {
    rock(32.14, 0.16, z, 0.44, 0.43, 0.31, z)
    if (z < 102) continue
    tube(new V(31.45, D, z), new V(31.45, D + 0.68, z))
    tube(new V(31.45, D + 0.68, z), new V(32.55, D + 0.93, z))
    tube(new V(32.55, D + 0.93, z), new V(32.55, D, z))
  }
  stop(32.04, 101.06, 0.37, 1.22)
  // Water is at D + .04. The submerged bench extends beyond the dry
  // edge. The fascia behind it is made of individually jointed stones.
  const rim = arc(site.poolSeat, D)
  const edge = (t, d) => {
    const p = rim.getPointAt(t),
      v = rim.getTangentAt(t)
    return [p.x - v.z * d, p.z + v.x * d]
  }
  const band = (d) =>
    Array.from({ length: 49 }, (_, i) => edge(i / 48, d + 0.035 * sin(i * 0.6) + 0.018 * cos(i * 1.7)))
  const bench = [...band(-0.92), ...band(-0.41).reverse()]
  k.benches.push([bench, site.poolDepth.step])
  solid(bench, D + 0.04 - site.poolDepth.step - 0.11, 0.11, grit, 0xe0c6a3)
  // Avoid reflecting the pool a second time on the thin sand-coloured lip.
  const cap = grit.clone(),
    capFinish = grit.onBeforeCompile
  cap.userData.finish = undefined
  cap.onBeforeCompile = (s) => {
    capFinish(s)
    // Staining varies down the jointed face, fading on the dry top.
    s.vertexShader =
      'varying vec3 copingPos;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      copingPos=(modelMatrix*vec4(transformed,1.)).xyz;
      #ifdef USE_INSTANCING
        copingPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      #endif
    `,
      )
    s.fragmentShader =
      'varying vec3 copingPos;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float fleck=texture2D(map,copingPos.xz*vec2(1.7,1.9)+copingPos.y*.28).g;
      float above=copingPos.y-${D + 0.04};
      float dampEdge=1.-smoothstep(.015,.12,above+.09*(fleck-.16));
      // Runoff streaks below the rounded top of the retaining stones.
      float run=texture2D(map,copingPos.xz*vec2(.48,.77)+.026*above).r;
      float face=smoothstep(.044,.083,above)*(1.-smoothstep(.237,.297,above));
      float stain=1.-smoothstep(.065,.22,run+.33*(fleck-.16));
      diffuseColor.rgb*=mix(vec3(1.19,1.16,1.14),vec3(.48,.46,.52),face*stain);
      diffuseColor.rgb*=mix(vec3(.97,.964,1.),vec3(.69,.61,.56),dampEdge);
    `,
      )
    s.uniforms.gain.value = 2.34
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      'outgoingLight+=diffuseColor.rgb*vec3(.30,.266,.231)*max(.0,hemisphereLights[0].skyColor.b);\n#include <opaque_fragment>',
    )
  }
  solid([...band(-0.41), ...band(0.26).reverse()], D - 0.041, 0.115, cap, 0xffefcf)
  solid([...band(0.08), ...band(1.48).reverse()], D, 0.326, cap, 0xc7b396)
  for (let i = 0; i < 16; i++) {
    const t = (i + 0.5) / 16,
      [x, z] = edge(t, 0.008 + 0.036 * sin(i * 1.78))
    const v = rim.getTangentAt(t),
      a = -Math.atan2(v.z, v.x)
    const w = rim.getLength() / 16
    // Squared split stones with vertical joints and a chipped top edge.
    block(
      x,
      D + 0.21,
      z,
      w - 0.018,
      0.237 + 0.023 * sin(i),
      0.236,
      [0xb3a59e, 0xa99b92, 0x998878, 0xbaab99][i % 4],
      a,
      cap,
      0.072 * cos(i),
      0.038 * sin(i),
    )
    put(ledge[i % 4], x, D + 0.313, z, 0.53 * w, 0.046 + 0.019 * cos(i * 3), 0.158, 0xb4a38c, a, limestone)
    const [b, c] = edge(t, -0.11)
    block(b, D + 0.111, c, w - 0.016, 0.036 + 0.012 * sin(i), 0.063, 0xab9887, a, cap)
    if (i % 3 === 1) clump(x + 0.19, D + 0.26, z + 0.24, 0.27, 0.29)
  }
  for (const [x, z] of [
    [26.73, 106.18],
    [28.89, 105.21],
  ]) {
    frame(x, D + 0.326, z)
    put(round, 0, 0.459, 0, 0.609, 0.04, 0.609, 0xc0cac7)
    for (let i = 0; i < 24; i++) {
      const a = (i * PI) / 12
      const pt = (r, y, b = a) => new V(r * cos(b), y, r * sin(b))
      tube(pt(0.502, 0.018), pt(0.329, 0.27), 0.012)
      tube(pt(0.329, 0.27), pt(0.57, 0.437), 0.012)
      tube(pt(0.502, 0.017), pt(0.502, 0.017, a + PI / 12), 0.014)
    }
    for (let j = 0; j < (x < 28 ? 3 : 0); j++)
      put(
        cushion,
        0.083 * j,
        0.536 + 0.087 * j,
        0.08 * cos(j),
        0.68,
        0.139,
        0.41,
        j === 0 ? 0x359cb8 : 0x177e99,
        0.29 * j,
      )
    world()
    stop(x, z, 0.56)
  }
  const ring = new T.TorusGeometry(0.398, 0.124, 10, 40)
  for (let j = 0; j < 3; j++)
    put(
      ring,
      28.82 + j * 0.044,
      D + 0.903 + j * 0.119,
      105.18,
      1.04,
      0.81,
      0.76,
      [0xffb529, 0x1896bf, 0xffeee6][j],
      0.37 * j,
      k.matte,
      PI / 2 - 0.15 * j,
    )
  // Lifeguard platform with a steel frame and a navy parasol.
  frame(31.07, D + 0.23, 103.98, -2.83)
  for (const i of [-1, 1]) {
    for (const j of [-1, 1]) tube(new V(i * 0.509, 0, j * 0.57), new V(i * 0.47, 1.76, j * 0.41), 0.027)
    tube(new V(i * 0.47, 1.76, -0.41), new V(i * 0.47, 1.76, 0.41))
    tube(new V(i * 0.48, 1.25, 0.45), new V(i * 0.47, 1.76, 0.41))
  }
  for (let j = 1; j < 5; j++) block(0, 0.27 * j, 0.57 - j * 0.033, 0.94, 0.046, 0.148, 0xdda565)
  block(0, 1.23, 0, 1.09, 0.086, 0.92, 0xcd9959, 0, oak)
  put(cushion, 0, 1.431, -0.19, 0.72, 0.353, 0.44, 0xe89949)
  put(ring, -0.51, 1.07, 0.025, 0.58, 0.58, 0.58, 0xfff0dd, PI / 2)
  put(pole, 0, 1.29, -0.44, 0.036, 2.39, 0.036, 0x9fa4a5)
  put(new T.ConeGeometry(1.02, 0.33, 10), 0, 2.27, -0.44, 1, 1, 1, 0x15274a)
  world()
  stop(31.07, 103.98, 0.61)
  // Navy shade on the landing beside the stair (photographs 4 and 5).
  // It screens the higher treads from water level but not from the cabana.
  const umbrellaX = 40.21,
    umbrellaZ = 99.48
  put(pole, umbrellaX, D + 1.41, umbrellaZ, 0.035, 2.82, 0.035, 0x574a3c)
  put(new T.ConeGeometry(1.46, 0.51, 10), umbrellaX, D + 2.57, umbrellaZ, 1, 1, 1, 0x142645)
  put(new T.ConeGeometry(0.39, 0.18, 10), umbrellaX, D + 2.86, umbrellaZ, 1, 1, 1, 0x1e334f)
  stop(umbrellaX, umbrellaZ, 0.12)
  // The short return alongside the first flight hides the treads at
  // water level, without intruding on the landing or the swimmer lane.
  for (let i = 0; i < 5; i++) {
    const x = 40.34 + 0.84 * i,
      z = 99.93 + 0.09 * sin(i * 3)
    rock(x, 0.51 + 0.147 * i, z, 0.64, 0.83 + 0.105 * i, 0.57, 0.11 * i)
    stop(x, z, 0.56, 0.45)
  }
  rock(39.31, 0.64, 99.62, 0.57, 1.01, 0.48, 0.65)
  rock(39.47, 0.41, 99.08, 0.44, 0.67, 0.41, -0.23)
  stop(39.35, 99.43, 0.48, 0.49)
  // Solid cheeks flank the stair run seen between the trees and flume.
  for (const z of [97.94, 99.18]) {
    for (let j = 0; j < 16; j++) {
      const h = 0.179 * (j + 1) + 0.49
      block(41.44 + 0.315 * j, D + h * 0.5, z, 0.318, h, 0.18, 0x706c62, 0, stone)
    }
    block(43.81, D + 2.016, z, 5.84, 0.092, 0.232, 0xbdbbae, 0, grit, 0, 0.516)
  }
  // Retain clear space directly above the stair landing.
  block(46.61, D + 5.65, 100.64, 2.19, 0.26, 9.95, 0xe2dbce, 0, grit)
  block(46.61, D + 5.445, 100.64, 2.11, 0.18, 9.88, 0x533727, 0, timber)
  for (const z of [96.84, 104.57]) {
    block(47.24, D + 2.68, z, 0.61, 5.36, 0.61, 0xbfb4a5, 0, grit)
    stop(47.24, z, 0.31)
  }
  for (const [x, z, h, s] of [
    ...site.slidePalms,
    [26.33, 107.37, 6.54, 0.72],
    [27.61, 107.47, 7.7, 0.74],
    [29.68, 105.52, 4.59, 0.63],
    [21.19, 96.62, 6.34, 0.62],
    [22.08, 95.99, 5.9, 0.64],
    [23.35, 96.08, 7.4, 0.65],
    [30.19, 87.42, 4.85, 0.74],
    [36.69, 84.74, 7.68, 0.7],
  ]) {
    palm(x, z, h, s, true, D, true, 1, x > 43 || z > 104, x > 43 ? 1.41 : 1)
    stop(x, z, 0.207)
  }
  for (let i = 0; i < 32; i++) {
    const t = i / 31,
      x = 23 + 15 * t,
      z = 94.33 - 11.63 * t + 0.42 * sin(4.4 * i)
    clump(x, D, z, 1.67, 1.97 + 0.53 * cos(2.5 * i))
    fern(x, D, z, 2.45, i)
  }
  for (let i = 0; i < 13; i++) {
    const x = 42.4 + 0.21 * i,
      z = 102.86 + 0.36 * cos(i)
    clump(x, D, z, 1.51, 2.11 + 0.47 * sin(i))
    fern(x, D, z, 2.93, i)
  }
  for (let i = 0; i < 6; i++) {
    const x = 40.53 + 0.81 * i,
      z = 99.92 + 0.08 * sin(4 * i)
    clump(x, D + 0.63 + 0.18 * i, z, 0.58, 1.18 + 0.32 * sin(i * 2))
    fern(x, D + 1.17 + i * 0.16, z, 1.08, i)
  }
  clump(39.43, D + 1.05, 99.55, 1.02, 1.3)
  fern(39.31, D + 1.19, 99.53, 1.42, 2.04)
  trees.floweringCanopy(33.1, D, 86.74)
  stop(33.1, 86.74, 0.38)
  // Low, planted pockets between the cabana decks. Keep the water side clear.
  for (const [x, z] of [
    [29.93, 91.39],
    [34.16, 89.13],
  ]) {
    rock(x, 0.11, z, 0.65, 0.32, 0.67, 0.27)
    trees.clump(x, D + 0.19, z, 0.97, 1.14, x)
    fern(x, D + 0.24, z, 1.24, x)
    fern(x + 0.25, D + 0.23, z + 0.32, 0.77, z)
    stop(x, z, 0.5)
  }
}
