import * as T from './three.module.min.js'
import { ribbonDrops, rockEdge, crossing, deckRise, game, ladders, pods } from './pool-court-plan.js'
const { cos, sin, PI } = Math
const V = T.Vector3

export function poolCourt({
  kit,
  D,
  world,
  stop,
  round,
  tube,
  solid,
  grit,
  terraceStone,
  shape,
  wax,
  ledge,
  limestone,
  spill,
  scene,
}) {
  const { frame, put, beam, ball, block, pole, cushion, trees } = kit
  const y = D + deckRise
  world()
  const { start, end, width, z } = crossing
  const corners = [
    [start, z - width / 2],
    [end, z - width / 2],
    [end, z + width / 2],
    [start, z + width / 2],
  ]
  solid(corners, D, deckRise, terraceStone, 0xfff3d9)
  for (const k of [-1, 1]) {
    const a = z + k * (width / 2 + 0.02)
    block((start + end) / 2, y + 0.035, a, end - start, 0.12, 0.155, 0xb7a590, 0, grit)
    stop((start + end) / 2, a, (end - start) / 2 - 0.31, 0.055)
  }
  // The steel grab rails rise singly from the coping. On both sides
  // there is room to enter the pool next to the rail.
  for (const [x, b, k] of ladders) {
    const toe = b - 0.28 * k
    put(round, x, y + 0.018, toe, 0.094, 0.038, 0.094, 0xbdb9a7)
    const pts = [new V(x, y, toe), new V(x, y + 0.68, toe)]
    for (let i = 1; i <= 9; i++) {
      const a = (2.16 * i) / 9
      pts.push(new V(x, y + 0.68 + 0.19 * sin(a), toe + k * 0.19 * (1 - cos(a))))
    }
    pts.push(new V(x, y - 0.11, b + k * 1.51))
    for (let j = 1; j < pts.length; j++) tube(pts[j - 1], pts[j], 0.028)
    stop(x, b + 0.59 * k, 0.045, 0.92)
    for (let j = 0; j < 3; j++) {
      const zz = b + k * (0.33 + j * 0.4)
      block(x, y - 0.19 * (j + 1), zz, 1.88, 0.15, 0.41, 0x54888c, 0, grit)
    }
  }
  // The pale centre of the palm islet is exposed stone, not lawn.
  solid(
    [
      [41.94, 46.34],
      [43.3, 45.38],
      [44.93, 45.44],
      [46.26, 47.5],
      [45.15, 48.46],
      [43.53, 47.36],
      [42, 47.12],
    ],
    y,
    0.018,
    terraceStone,
    0xffe9ca,
  )
  for (const [x, b, a] of pods) {
    frame(x, y, b, a)
    put(round, 0, 0.189, 0, 0.83, 0.37, 0.83, 0x796047)
    put(round, 0, 0.41, 0, 0.788, 0.12, 0.788, 0xeedfc8)
    put(cushion, 0.23, 0.51, 0.06, 0.48, 0.125, 0.35, 0x17a2bd, -0.24)
    put(cushion, -0.31, 0.54, -0.14, 0.39, 0.14, 0.41, 0xe9e5d3, 0.54)
    const pt = (u, h) => {
      const r = (0.82 + 0.28 * sin(h * PI)) * Math.sqrt(1 - h)
      return new V(r * sin(u), 0.35 + h * 1.94, r * cos(u))
    }
    for (let i = 0; i < 39; i++) {
      const u = i / 38
      const knot = (h) => {
        const side = 0.96 * sin((Math.min(1, h + 0.41) * PI) / 2)
        return pt(side + (2 * PI - 2 * side) * u, h)
      }
      for (let j = 0; j < 12; j++)
        beam(knot(j / 12), knot((j + 1) / 12), i % 38 ? 0.012 : 0.028, i % 3 ? 0x978364 : 0x64513e)
    }
    for (let j = 0; j < 10; j++) {
      const h = j * 0.091
      const side = 0.96 * sin((Math.min(1, h + 0.41) * PI) / 2)
      const knot = (i) => pt(side + ((2 * PI - 2 * side) * i) / 26, h)
      for (let i = 0; i < 26; i++) beam(knot(i), knot(i + 1), 0.009, 0xb9a388)
    }
    world()
    stop(x, b, 0.84)
  }
  // Freestanding 7 by 6 board. The apertures are real holes so the
  // planting and the light behind it remain visible at grazing angles.
  const [gx, gz] = game
  frame(gx, y, gz, -0.47)
  const r = 0.099
  const tile = new T.Shape()
  tile.moveTo(-r, -r)
  tile.lineTo(r, -r)
  tile.lineTo(r, r)
  tile.lineTo(-r, r)
  tile.closePath()
  const opening = new T.Path()
  opening.absarc(0, 0, 0.077, 0, 2 * PI, true)
  tile.holes.push(opening)
  const cell = new T.ExtrudeGeometry(tile, { depth: 0.062, bevelEnabled: false, curveSegments: 10 })
  const ring = new T.TorusGeometry(0.078, 0.009, 5, 24)
  for (let j = -3; j <= 3; j++) {
    for (let i = 0; i < 6; i++) {
      const h = 0.365 + 2 * i * r
      put(cell, 2 * r * j, h, -0.031, 1, 1, 1, 0xe51c28)
      for (const s of [-1, 1]) put(ring, 2 * r * j, h, s * 0.033, 1, 1, 1, 0xff3442)
    }
    put(ball, 2 * r * j, 1.44, 0, r, 0.089, 0.04, 0xf11b22)
  }
  for (const s of [-1, 1]) {
    block(0.757 * s, 0.66, 0, 0.13, 1.29, 0.153, 0x185285)
    block(0.757 * s, 0.077, 0, 0.139, 0.15, 0.79, 0x143964)
    for (let k of [-1, 1]) {
      put(pole, 0.761 * s, 0.41, 0.26 * k, 0.022, 0.57, 0.022, 0x206595)
      for (let j = 0; j < 7; j++)
        put(pole, 0.761 * s, 0.17 + 0.049 * j, 0.26 * k, 0.094, 0.042, 0.094, k === 1 ? 0xffc21e : 0x1b9e65)
    }
  }
  world()
  stop(gx, gz, 0.91, 0.62)
  // Local leaf and blossom variation leaves the resort random stream intact.
  function spray(x, b, height, tint, flowers = false) {
    trees.clump(x, y, b, 0.91, height, b)
    for (let j = 0; j < 103; j++) {
      const a = 2.4 * j,
        s = 0.15 + (0.82 * j) / 103,
        l = flowers ? 0.11 + 0.072 * s : 0.16 + 0.179 * s
      const h = y + height * (1.09 - 0.72 * s * s + 0.14 * cos(6.53 * a))
      const tip = new V(x + 0.49 * s * sin(a), h, b + 0.49 * s * cos(a))
      beam(new V(x, y, b), tip, 0.013, 0x485823, 0.006)
      put(
        shape,
        tip.x,
        h,
        tip.z,
        0.38 * l,
        0.61 * l,
        l,
        tint[j % tint.length],
        a,
        wax,
        -0.95 + 0.88 * s,
        0.54 * sin(7 * a),
      )
      if (flowers && j % 8 === 0) {
        for (let k = 0; k < 13; k++) {
          const t = 2.4 * k,
            u = 0.018 * Math.sqrt(k)
          put(
            ball,
            tip.x + u * cos(t),
            h + 0.12 + 0.026 * cos(k),
            tip.z + u * sin(t),
            0.018,
            0.018,
            0.021,
            k % 4 ? 0xeb392d : 0xff7150,
          )
        }
      }
    }
  }
  const leaves = [0x255824, 0x48772b, 0x749d42, 0x609137]
  for (const [x, b, h] of [
    [38.56, 33.79, 0.84],
    [39.57, 33.3, 0.62],
    [40.02, 32.91, 1.24],
    [40.91, 32.47, 0.51],
    [43.86, 40, 1.46],
    [43.66, 39.47, 1.13],
    [39.25, 38.42, 1.66],
    [38.96, 37.94, 1.97],
    [39, 37.36, 1.44],
    [39.11, 36.97, 1.2],
    [38.46, 37.18, 1.65],
  ]) {
    spray(x, b, h, leaves, b < 33.7)
    stop(x, b, 0.39)
  }
  // Frame both entries, keeping the two handrails free.
  for (const [x, b, h] of [
    [39.33, 38.73, 1.86],
    [39.9, 38.94, 1.93],
    [40.34, 39, 1.74],
    [43.81, 39.88, 1.28],
    [43.8, 39.41, 1.36],
    [40.67, 32.24, 0.68],
    [40.48, 32.71, 1.04],
    [39.44, 33.46, 0.77],
  ])
    spray(x, b, h, leaves, b < 34)
  // Shade beds across the narrow arm hide the base of the waterslide.
  for (let i = 0; i < 17; i++) {
    const x = 38.23 + 0.69 * i,
      b = 26.17 - 1.04 * cos(i * 0.54) - 0.24 * i
    spray(x, b, 1.16 + 0.46 * Math.abs(sin(i)), leaves)
    stop(x, b, 0.38)
  }
  for (let i = 0; i < 8; i++)
    spray(47.96 + 0.15 * cos(i * 2.41), 32.55 + i * 0.89, 1.27 + 0.32 * cos(i), leaves, i % 2 === 0)
  solid(
    [
      [39.32, 26.74],
      [40.67, 25.7],
      [42.25, 25.66],
      [42.65, 26.38],
      [41.3, 27.8],
      [40.02, 27.91],
    ],
    D,
    0.17,
    terraceStone,
    0xf2dabb,
  )
  for (let i = 0; i < 5; i++)
    put(
      ledge[i % 4],
      40.13 + i * 0.34,
      y + 0.05,
      26.81 + 0.45 * sin(i),
      0.62,
      0.071,
      0.52,
      0xb7a891,
      i,
      limestone,
    )
  // Bank below the flowering tree. The canopy hides the shore in
  // the overhead. Tie its roots into the rock above the waterline.
  for (let i = 0; i < 9; i++) {
    const x = 35.3 + 0.31 * i,
      b = 33.55 + 0.52 * sin(i * 0.6)
    put(ledge[i % 4], x, D + 0.22, b, 0.78, 0.54 + 0.11 * sin(i), 0.83, 0x938573, 1.7 * i, limestone)
    spray(x, b, 1.14 + 0.32 * cos(3.1 * i), leaves, i % 3 === 0)
    stop(x, b, 0.44)
  }
  // The shaded return face of the first cascade is visible from the
  // stone court. Recess the dark rock beneath a broken, pale overhang.
  for (let j = 0; j <= 10; j++) {
    const s = j * 0.42 - 2.1,
      h = 1.59 + 0.18 * cos(s * 1.74)
    const [x, b] = rockEdge(s, -0.68)
    put(ledge[j % 4], x, D + 0.76, b, 0.88, 1.03, 0.91, 0x55584c, j, limestone)
    const [u, v] = rockEdge(s, 0.145)
    put(
      ledge[(j + 1) % 4],
      u,
      D + h,
      v,
      0.75,
      0.48 + 0.09 * sin(j * 2),
      0.69,
      j % 3 ? 0x99937f : 0xb0a998,
      j * 1.3,
      limestone,
    )
    if (j % 2 === 0) spray(x, b, 2.12 + 0.38 * sin(j), leaves)
  }
  const strands = spill.clone()
  strands.uniforms = spill.uniforms
  strands.fragmentShader = strands.fragmentShader
    .replace(
      'void main(){',
      `
   void main(){
     float strand=texture2D(tex,vec2(st.x*.59,st.y*.26+t*.63)).g;
     float fringe=smoothstep(.0,.21,min(st.x,1.-st.x));
   `,
    )
    .replace('.19+.41*drops+.36*mist', 'fringe*(.05+.74*smoothstep(.22,.83,strand*.67+drops*.58)+mist*.39)')
  for (const [s, w] of ribbonDrops) {
    const geo = new T.PlaneGeometry(1, 1, 6, 20)
    const pts = geo.attributes.position
    for (let i = 0; i < pts.count; i++) {
      const t = 0.5 - pts.getY(i)
      const [x, b] = rockEdge(s + pts.getX(i) * w * (1.64 - t * 0.49) + 0.008 * cos(i), 0.6 + t * 0.51)
      pts.setXYZ(i, x, D + (1.68 + 0.18 * cos(s * 1.74)) * (1 - t * t), b)
    }
    scene.add(new T.Mesh(geo, strands))
  }
  stop(37.14, 29.8, 1.28, 1.45)
  // Broad leaves behind the second handrail fill the blind side
  // of the rock bank, where the path into the deck is hidden.
  for (const [x, b, h] of [
    [40.42, 39.18, 1.71],
    [39.62, 38.64, 1.94],
    [43.7, 39.68, 1.21],
    [38.93, 37.65, 1.66],
  ]) {
    for (let j = 0; j < 22; j++) {
      const a = j * 2.4,
        rise = h * (0.54 + (0.58 * j) / 22),
        l = 0.67 * rise
      const tip = new V(x + 0.49 * sin(a), y + rise * 0.56, b + 0.49 * cos(a))
      beam(new V(x, y, b), tip, 0.019, 0x669121)
      put(shape, ...tip, 0.27 * l, 0.5 * l, l, leaves[j % 4], a, wax, -0.55 - (0.61 * j) / 22, 0.43 * sin(j))
    }
  }
  // A low planting screen below the tower windows, in front of the
  // existing slide supports. Keep the pale stone tongue uncovered.
  for (let i = 0; i < 11; i++) {
    const x = 40.5 + 0.74 * i
    trees.clump(x, y, 22.85, 1.27, 2.38 + 0.37 * sin(i * 5), i * 0.63)
  }
  // Pale forked limb framing the reverse view at 02:37.
  const foot = new V(38.95, y, 33.56),
    fork = new V(38.85, y + 1.35, 33.26)
  beam(foot, fork, 0.124, 0x827569, 0.078)
  for (let j = 0; j < 6; j++) {
    const p = new V(38.94 + 1.16 * sin(2.4 * j), y + 2.54 + 0.15 * j, 33.27 + 0.89 * cos(2.4 * j))
    beam(fork, p, 0.057, 0xada48e, 0.027)
    for (let k = 0; k < 8; k++) {
      const tip = p.clone().add(new V(0.55 * sin(2.4 * k), 0.32 + 0.26 * cos(k), 0.58 * cos(2.4 * k)))
      beam(p, tip, 0.024, 0x918474, 0.008)
      for (let i = 0; i < 8; i++) {
        const a = i * 2.4
        put(
          shape,
          tip.x + 0.14 * sin(a),
          tip.y + 0.09 * cos(i),
          tip.z + 0.14 * cos(a),
          0.065,
          0.097,
          0.176,
          leaves[i % 4],
          a,
          wax,
          -0.62 + 0.15 * i,
        )
      }
    }
  }
}

// Reuse the stone joints, with fine grit and damp patches along the
// curved steps instead of a regular checker of floor-wide colour bands.
export function courtStone(base, grit) {
  const mat = base.clone(),
    compileStone = base.onBeforeCompile
  mat.customProgramCacheKey = () => 'court-limestone'
  mat.onBeforeCompile = (s) => {
    compileStone(s)
    s.uniforms.fineGrit = { value: grit.map }
    s.fragmentShader =
      'uniform sampler2D fineGrit;\n' +
      s.fragmentShader
        .replace(
          /float fossil=[^;]+;/,
          `
     vec3 grains=texture2D(fineGrit,pavingUV*.77).rgb;
     float fossil=(grains.g-.17)*6.2+1.85*texture2D(fineGrit,pavingUV*.24).r-.79;
     float veins=texture2D(fineGrit,pavingUV*.145+grains.r*.02).g;
     grain=clamp(grain*.58+.12+veins*.51,0.,1.);
     float nearEdge=min(distance(pavingUV,vec2(43.18,31.48)),distance(pavingUV,vec2(41.96,40.04)));
     float damp=(1.-smoothstep(.42,2.8,nearEdge))*(.57+.32*sin(4.6*p.x+cos(p.y*5.3))+.3*fossil);
   `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
     #include <roughnessmap_fragment>
     diffuseColor.rgb*=1.-.32*damp;
     roughnessFactor=mix(.7,.18,smoothstep(.21,.73,damp));
   `,
        )
  }
  return mat
}
