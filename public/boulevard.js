import * as T from './three.module.min.js'
import {
  flights,
  terraceRise as H,
  stairY,
  roadside,
  edge,
  lamps,
  benches,
  upperPlanter,
} from './boulevard-plan.js'
const stone = 0xeee7dc,
  white = 0xfffdf8,
  black = 0x242427,
  brass = 0xbc9253,
  blue = 0x203b50
const { PI, sin, cos } = Math

// Paint is continuous across the lower plaza and the path by the kerb.
// World-space coordinates keep brick courses aligned on curved cuts.
function pavement() {
  const mat = new T.MeshLambertMaterial({ emissive: 0x17100c })
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 plazaUV;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    plazaUV=(instanceMatrix*vec4(position,1.)).xz*vec2(1.,-1.);`,
      )
    s.fragmentShader =
      'varying vec2 plazaUV;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    vec2 p=plazaUV-vec2(150.,33.);
    float hashP=fract(sin(dot(floor(plazaUV*101.),vec2(43.13,22.1)))*8821.);
    vec2 q=vec2(p.x+.55*sin(.68*p.y),p.y+.62*cos(.82*p.x));
    float rim=min(length((q-vec2(-4.,-2.))*vec2(1.,.71))-5.5,length((q-vec2(2.,15.))*vec2(.91,1.16))-4.75);
    rim=min(rim,length(q-vec2(10.,6.))-5.55);
    float green=abs(q.x-2.55*sin(q.y*.43)+1.68)-1.88;
    vec3 shade=mix(vec3(.48,.29,.046),vec3(.029,.139,.116),1.-smoothstep(-.025,.025,min(green,rim+.12)));
    shade=mix(shade,vec3(.33,.076,.062),1.-smoothstep(-.19,-.13,rim));
    float scuff=smoothstep(.75,.91,.61*hashP+.22*sin(p.x*13.)*cos(p.y*18.)+.16*sin(p.y*3.+p.x));
    diffuseColor.rgb=mix(shade,vec3(.57,.52,.44),.7*scuff)*(.84+.26*hashP);
    if(plazaUV.y>=63.19 && plazaUV.x<160.5){
      vec2 c=vec2(p.x+p.y,p.y-p.x)*vec2(2.05,4.1);
      c.x+=.5*mod(floor(c.y),2.);
      float block=fract(sin(dot(floor(c),vec2(52.7,31.69)))*2854.);

      vec2 line=1.-smoothstep(vec2(0.),vec2(1.),(.5-abs(fract(c)-.5))/max(vec2(.02),fwidth(c)));
      float grout=max(line.x,line.y)*clamp(1.-max(fwidth(c.x),fwidth(c.y)),0.,1.);
      diffuseColor.rgb=vec3(.39,.173,.093)*(.71+.39*block+.11*hashP)*mix(1.,.51,grout);
    }
  `,
      )
  }
  return mat
}

export function boulevard(ctx) {
  const { box, cyl, panel, orb, put, pole, ball, matte, metal, light } = ctx
  // +s points towards the crosswalk, opposite to the scene's +Z.
  const B = (x, h, s, w, y, d, c, m = matte, a = 0, t = 0) => box(x, h, -s, w, y, d, c, m, a, t)
  const C = (x, h, s, r, y, c, m) => cyl(x, h, -s, r, y, c, m)
  const E = (x, h, s, r, y, d, c, m) => orb(x, h, -s, r, y, d, c, m)
  const rod = ([x, y, s], [X, Y, S], r, c, m = metal) => {
    const delta = new T.Vector3(X - x, Y - y, s - S)
    put(
      pole,
      (X + x) * 0.5,
      (Y + y) * 0.5,
      -(S + s) * 0.5,
      r,
      delta.length() + 0.005,
      r,
      c,
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize()),
      m,
    )
  }
  const text = (x, h, s, w, d, a, name, fg = '#f7f3e9', bg, face = 'Georgia') =>
    panel(x, h, -s, w, d, a, (c) => {
      if (bg) {
        c.fillStyle = bg
        c.fillRect(0, 0, 768, 768)
      }
      c.scale(1, w / d)
      c.fillStyle = fg
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'bold ' + Math.round(Math.min((527 * d) / w, 1140 / name.length)) + 'px ' + face
      c.fillText(name, 384, (389 * d) / w, 718)
    })
  const paint = pavement()
  const rail = (path, col = white, vertical = true) => {
    for (let j = 1; j < path.length; j++) {
      const [x, h, s] = path[j - 1],
        [X, H, S] = path[j]
      for (const k of vertical ? [0.105, 1.02] : [0.32, 0.67, 1.02])
        rod([x, h + k, s], [X, H + k, S], k === 1.02 ? 0.039 : 0.022, col)
      const n = Math.ceil(Math.hypot(X - x, S - s) / (vertical ? 0.188 : 1.4))
      for (let i = 0; i <= n; i++)
        C(
          x + ((X - x) * i) / n,
          h + ((H - h) * i) / n + 0.51,
          s + ((S - s) * i) / n,
          vertical ? 0.017 : 0.032,
          1.016,
          col,
          metal,
        )
    }
  }
  const slope = (l, r, start, end, y, h, c, m = matte, depth = 0.27) => {
    const angle = Math.atan2(h - y, end - start)
    B(
      (l + r) / 2,
      (h + y) / 2 - (depth * 0.5) / Math.cos(angle),
      (start + end) / 2,
      r - l,
      depth,
      Math.hypot(end - start, h - y) + 0.003,
      c,
      m,
      0,
      angle,
    )
  }
  // The lower level runs around the outside of the drum. Avoid covering
  // the radial tilework under the portico.
  B(155.6, -0.22, 26.75, 13.5, 0.41, 16.04, white, paint)
  B(151.99, -0.049, 29.65, 5.94, 0.097, 11.1, white, paint)
  B(160.29, -0.13, 20.11, 4.39, 0.255, 2.79, white, paint)
  B(144.39, -0.08, 33.78, 8.68, 0.156, 1.923, white, paint)
  B(154.5, -0.18, 33.51, 9.75, 0.343, 2.58, white, paint)
  B(149.14, -0.226, 34, 17, 0.442, 1.82, white, paint)
  B(145.68, -0.25, 44.9, 23.64, 0.5, 20.24, white, paint)
  B(157, -0.36, 14.56, 12, 0.49, 8.35, 0xb98775)
  for (const f of flights) {
    const { x, w, foot, top, n, y, gap } = f
    const tread = (top - foot - gap) / n,
      step = (H - y) / n
    for (let i = 0; i < n; i++) {
      const s = foot + (i + 0.5) * tread + (i >= n / 2 ? gap : 0),
        h = y + (i + 1) * step
      B(x, h / 2 - 0.16, s, w, h + 0.32, tread + 0.004, gap ? 0xb9866a : 0xb26453)
      B(x, h - 0.017, s - tread * 0.5 + 0.021, w, 0.037, 0.046, gap ? 0xdec493 : 0xecd9cc)
    }
    const mid = (foot + top) / 2
    if (gap) B(x, H * 0.25 - 0.1, mid, w, H / 2 + 0.2, gap, 0xb99572)
    for (const side of [-1, 1]) {
      const r = x + side * (w / 2 - 0.052)
      const chain = [foot, mid - gap / 2, ...(gap ? [mid + gap / 2] : []), top].map((s) => [
        r,
        stairY(f, s) + 0.07,
        s,
      ])
      rail(chain, white, !!gap)
      for (let j = 1; j < chain.length; j++) {
        const [l, a, b] = chain[j - 1],
          [, c, d] = chain[j]
        slope(l - 0.086, l + 0.086, b, d, a, c, stone, matte, 0.31)
      }
    }
  }
  // Upper walk with curved white guard overlooking the secondary stair.
  B(153.67, H / 2 - 0.16, 64.6, 7.66, H + 0.32, 2.8, white, paint)
  B(154.79, H / 2 - 0.16, 68, 11.18, H + 0.32, 4, white, paint)
  B(157.64, 0.35, 58.5, 0.43, 1.59, 7.16, stone)
  B(156.86, 0.753, 58.53, 2.28, 1.98, 9.06, 0x918577)
  B(156.94, 1.69, 58.56, 2.12, 0.15, 9.05, 0x658033)
  B(142.25, -0.19, 59.21, 17.44, 0.38, 8.47, white, paint)
  const curve = []
  for (let i = 0; i <= 36; i++) {
    const s = 70 + i * 0.5,
      x = edge(s)
    curve.push([x - 0.08, H, s])
    if (i)
      B((149 + edge(s - 0.25)) / 2, H / 2 - 0.16, s - 0.25, edge(s - 0.25) - 149, H + 0.32, 0.501, white, paint)
  }
  rail(curve)
  rail([
    [157.35, H, 63.2],
    [157.35, H, 66],
    [158.27, H, 66],
  ])
  rail([
    [160.34, H, 66],
    [160.34, H, 70],
    [edge(70) - 0.08, H, 70],
  ])
  rail([
    [155.6, H, 63.2],
    [157.35, H, 63.2],
  ])
  C(156.14, 0.54 + H, 78.44, 0.313, 1.09, 0x34383b, metal)
  C(156.14, H + 1.08, 78.44, 0.336, 0.069, black)
  C(156.14, H + 1.12, 78.44, 0.215, 0.024, 0x0d0f13)
  // Sloping footpath and boulevard, with a break in the median at the drive.
  for (const [a, b] of [
    [7, 44],
    [44, 62],
    [62, 68],
    [68, 94],
  ]) {
    const l = roadside(a),
      r = roadside(b)
    slope(162.5, 181.6, a, b, l - 0.16, r - 0.16, 0x585656, ctx.road.asphalt)
    slope(162.5, 181.6, a, b, l - 0.43, r - 0.43, 0x75635a, matte, 1.28)
    slope(157.54, 162.49, a, b, l - 0.277, r - 0.277, 0x615046, matte, 1.6)
    slope(181.6, 187.4, a, b, l, r, white, ctx.road.paving)
    if (a > 7) slope(160.39, 162.5, a, b, l, r, white, paint)
    if (a < 62) slope(157.49, 160.45, Math.max(a, 34.78), b, l + 0.002, r + 0.002, white, paint)
    if (a === 7) slope(160.39, 162.5, 21, b, l, r, white, paint)
    for (const x of [162.51, 181.61]) slope(x - 0.07, x + 0.07, a, b, l + 0.01, r + 0.01, 0xe6b53b)
    if (b >= 44) {
      const A = Math.max(a, 32)
      slope(170.69, 173.41, A, b, l + 0.009, r + 0.009, 0xdbac39)
      slope(170.79, 173.31, A, b, l + 0.018, r + 0.018, 0x789844)
    }
  }
  for (let s = 24; s < 92; s += 4)
    for (const x of [166.65, 177.72])
      slope(x - 0.066, x + 0.066, s, s + 1.84, roadside(s) - 0.15, roadside(s + 1.84) - 0.15, white)
  for (const [s, x] of [
    [44, 155.97],
    [64.8, 156.92],
    [68.2, 161.52],
    [80, 160.7],
  ]) {
    const length = s === 44 ? 20 : s === 64.8 ? 5.8 : s === 68.2 ? 3.6 : 18
    const width = s === 44 ? 1.25 : s === 64.8 ? 1.38 : s === 68.2 ? 0.63 : 1.9
    const y = s === 44 ? 0.46 : s === 64.8 ? 1.84 : roadside(s) + 0.44
    B(x, y * 0.5 - 0.08, s, width * 2, y + 0.16, length, 0x594f44)
    B(x, y, s, width * 2 + 0.04, 0.115, length, 0x908373)
    for (let i = 0; i < length * 4; i++) {
      const u = x + width * 0.75 * sin(i * 2.4),
        v = s - length / 2 + i * 0.25
      E(u, y + 0.117, v, 0.31, 0.23, 0.45, i % 2 ? 0x658335 : 0x48682c)
      for (let k = 0; k < 4; k++)
        put(
          ball,
          u + 0.15 * sin(k * 2),
          y + 0.35,
          v,
          0.083,
          0.027,
          0.369,
          k % 2 ? 0x497027 : 0x799436,
          i + k * 2.4,
          matte,
          0.5 + k * 0.19,
        )
      if (i % 3 === 1) E(u + 0.1, y + 0.58, v, 0.082, 0.069, 0.075, 0xed6846)
    }
  }
  for (const s of benches) {
    for (let j = 0; j < 6; j++) B(153.96 + 0.097 * j, 0.49, s, 0.084, 0.054, 2.55, 0x493020)
    for (let j = 0; j < 4; j++) B(154.52, 0.62 + j * 0.107, s, 0.065, 0.089, 2.55, 0x563b2b)
    for (const k of [-1, 1]) {
      B(154.25, 0.228, s + k, 0.46, 0.456, 0.065, black, metal)
      B(154.53, 0.57, s + k, 0.076, 0.968, 0.066, black, metal)
    }
  }
  B(upperPlanter[0], H + 0.22, upperPlanter[1], 0.95, 0.44, 1.35, 0x48372b)
  for (const s of lamps) {
    const x = s < 55 ? 156.21 : 161.53,
      h = s < 55 ? 0.5 : roadside(s) + 0.4
    C(x, h + 0.31, s, 0.249, 0.68, black)
    C(x, h + 2.63, s, 0.088, 4.99, black, metal)
    for (const k of [-1, 1]) {
      rod([x, h + 4.47, s], [x, h + 4.89, s + 0.57 * k], 0.046, black)
      C(x, h + 4.93, s + 0.57 * k, 0.159, 0.167, black)
      E(x, h + 5.27, s + 0.57 * k, 0.198, 0.36, 0.198, 0xffcf87, light)
      C(x, h + 5.62, s + 0.57 * k, 0.176, 0.064, black)
      C(x, h + 5.71, s + 0.57 * k, 0.041, 0.169, black)
    }
    text(x - 0.14, h + 3.17, s, 0.711, 1.71, PI / 2, 'DUSIT PLACE', '#ffe9bf', '#253e45')
  }
  storefronts({ ...ctx, B, C, E, text, rod })
}

// West shop fronts face +X. Looking out towards the boulevard, north is left.
function storefronts({ B, C, E, rod, text, put, matte, soft, metal, glass, panel, lamp }) {
  const east = PI / 2
  const windowBay = (x, s, w, base, h, lines, frame = black) => {
    B(x, base + h / 2, s, 0.072, h, w, 0x264455, metal)
    for (let j = 0; j <= lines; j++)
      B(x + 0.069, base + h / 2, s + w * (j / lines - 0.5), 0.113, h, 0.072, frame, metal)
    for (let j = 0; j < 3; j++)
      B(x + 0.07, base + h * (j === 2 ? 1 : j * 0.72), s, 0.116, 0.065, w, frame, metal)
  }
  const sign = (x, y, s, w, h, name, fg, bg) => text(x, y, s, w, h, east, name, fg, bg)
  // The successive recesses here form the long sightline from the stairs
  // to the rounded glass corner just beyond Gucci.
  B(136.43, 5.58, 44.96, 6.09, 11.18, 20.22, stone)
  for (let j = 0; j < 9; j++) {
    const a = ((j + 0.5) * PI) / 18,
      x = 136.49 + 4.27 * sin(a),
      s = 38.61 - 4.27 * cos(a)
    B(x, 5.46, s, 0.778, 10.94, 0.146, stone, matte, a)
    for (const y of [1.65, 5.16, 8.35]) {
      B(x + 0.11 * sin(a), y, s - 0.11 * cos(a), 0.76, 2.99, 0.086, blue, metal, a)
      B(x + 0.18 * sin(a), y, s - 0.18 * cos(a), 0.053, 3.02, 0.077, white, matte, a)
    }
  }
  for (const [x, s, w, col] of [
    [140.72, 39.91, 3.25, white],
    [141.12, 44.68, 6.31, stone],
    [142.37, 51.42, 7.22, black],
  ]) {
    B((x + 138.94) / 2, 5.87, s, x - 138.94, 11.84, w, col)
    windowBay(x + 0.06, s, w - 0.64, 0.09, 2.99, 4)
    B(x + 0.111, 3.43, s, 0.27, 0.745, w - 0.46, col)
    B(x + 0.095, 6.43, s, 0.19, 5.21, w - 0.53, black)
    for (let i = -2; i <= 2; i++)
      B(x + 0.227, 7.57, s + (i * (w - 0.8)) / 5, 0.098, 2.41, (w - 0.92) / 5, 0x7e9395)
    for (let j = 0; j < 4; j++) {
      const v = s - w * 0.364 + j * w * 0.241
      B(x + 0.091, 0.635, v, 0.138, 0.365, w * 0.183, 0x5b5147)
      B(x + 0.143, 1.01, v, 0.119, 0.321, w * 0.096, j % 2 ? 0x90704b : 0x433730, soft)
      B(x + 0.097, 1.688, v, 0.068, 2.57, w * 0.22, 0x7e99a9, glass)
    }
    if (col === black) {
      sign(x + 0.28, 5.99, s, 4.7, 0.855, 'COACH')
      for (let i = -2; i <= 2; i++) B(x + 0.21, 4.66, s + i * 1.21, 0.111, 1.32, 1.17, 0x76786e)
      sign(x + 0.17, 1.45, s - 1.7, 2.33, 2.69, 'COACH', '#181d20', '#dddad3')
    } else {
      sign(x + 0.267, 3.445, s, w - 1.29, 0.662, w > 5 ? 'G U C C I' : 'BALENCIAGA', '#33291e')
      for (let j = -1; j <= 1; j++)
        E(x + 0.256, 4.94, s + j * w * 0.235, 0.046, 0.977, 0.554, [0x304364, 0x8e7154, 0x3f454a][j + 1], soft)
    }
  }
  // ABC below the deep upper loggia. Spring the arches from the same
  // piers used by the storefront below; keep the space behind the rails open.
  B(141.7, 5.8, 62.34, 15.8, 11.71, 10.47, stone)
  B(146.69, 10.86, 60.16, 6.57, 8.86, 4.27, 0xbd935c)
  B(146.42, 12.3, 56.96, 7.83, 3.26, 4.68, 0xb89159)
  text(146.42, 13.47, 54.566, 4.11, 0.4, 0, 'DUSIT PLACE', '#251e1d')
  B(146.35, 6.44, 57.046, 8.88, 6.41, 0.275, 0x826044)
  B(146.26, 3.37, 55.97, 9.36, 0.34, 2.3, white)
  B(146.4, 1.56, 56.66, 8.87, 3.128, 0.135, 0x2a4350)
  for (let i = -4; i <= 4; i++) B(146.4 + i * 1.03, 1.56, 56.55, 0.099, 3.121, 0.143, white)
  for (let j = -3; j <= 3; j++) {
    const x = 146.4 + j * 1.03
    B(x, 0.99, 56.44, 0.934, 1.76, 0.06, 0x182635)
    for (let i = 0; i < 5; i++) {
      B(x, 0.357 + i * 0.32, 56.388, 0.911, 0.026, 0.067, brass)
      for (let k = -2; k <= 2; k++)
        B(
          x + k * 0.182,
          0.461 + i * 0.32,
          56.413,
          0.124,
          0.171,
          0.083,
          [0x675442, 0x313b46, 0x876256, 0x8b8c83][(i + j + k + 8) % 4],
        )
    }
    lamp(x, 2.54, -55.41, 0.069)
  }
  B(146.42, 2.858, 55.37, 8.96, 0.35, 2.85, 0x154b96)
  B(146.42, 2.73, 53.93, 8.96, 0.725, 0.11, 0x1857ac)
  text(146.42, 2.75, 53.844, 7.4, 0.749, 0, 'A B C   S T O R E S')
  for (const x of [142.18, 146.414, 150.65]) {
    B(x, 5.294, 55.08, 0.592, 10.651, 0.78, white)
    B(x, 0.434, 55.08, 0.742, 0.868, 0.95, stone)
  }
  const arch = (w, h, d) => {
    const p = new T.Shape()
    p.moveTo(-w / 2, 0)
    p.quadraticCurveTo(0, 1.9, w / 2, 0)
    p.lineTo(w / 2, h)
    p.lineTo(-w / 2, h)
    p.closePath()
    return new T.ExtrudeGeometry(p, { depth: d, bevelEnabled: false })
  }
  const span = arch(3.71, 2.29, 0.71)
  for (const x of [144.296, 148.524]) {
    put(span, x, 8.24, -55.44, 1, 1, 1, white)
    B(x, 4.01, 55.055, 3.74, 1.276, 0.64, white)
    B(x, 5.16, 55.195, 3.73, 1.084, 0.043, 0x58413a)
    for (const y of [4.77, 5.64]) B(x, y, 55.08, 3.69, 0.093, 0.103, brass, metal)
    for (let i = -8; i <= 8; i++) B(x + i * 0.207, 5.21, 55.08, 0.041, 0.878, 0.065, brass, metal, 0, 0)
    for (let i = -3; i <= 3; i++)
      rod([x + i * 0.476 - 0.237, 4.8, 54.985], [x + i * 0.476 + 0.237, 5.61, 54.985], 0.026, brass)
    lamp(x, 9.13, -56.15, 0.12)
  }
  B(146.42, 10.296, 55.57, 9.205, 1.557, 1.76, white)
  for (let j = 0; j < 3; j++)
    B(146.407, 10.82 + j * 0.226, 55.23, 9.61 + j * 0.206, 0.142, 1.536 + j * 0.22, brass)
  text(146.43, 10.19, 54.624, 6.34, 0.479, 0, 'LOVE ALL    SERVE ALL', '#251d1a')
  panel(146.43, 11.978, -53.986, 5.31, 3.137, 0, (c) => {
    c.fillStyle = '#b33d26'
    c.strokeStyle = '#f7bb6c'
    c.lineWidth = 21
    c.beginPath()
    c.ellipse(384, 384, 189, 352, 0, 0, 2 * PI)
    c.fill()
    c.stroke()
    c.textAlign = 'center'
    c.fillStyle = '#fff1b4'
    c.font = 'italic bold 151px Georgia'
    c.fillText('Hard Rock', 384, 400)
    c.font = 'bold 89px Georgia'
    c.fillText('CAFE', 384, 550)
  })
  // Rounded return of the loggia, tangent to the long window beside the stairs.
  B(149.221, 5.23, 59.83, 2.48, 10.5, 5.43, white)
  B(149.87, 1.65, 59.87, 1.64, 3.36, 5.41, white)
  B(149.87, 9.978, 59.87, 1.64, 1.524, 5.41, white)
  windowBay(150.578, 59.875, 4.83, 3.29, 5.973, 5)
  for (let j = 0; j < 10; j++) {
    const a = (PI * (j + 0.5)) / 20
    for (const [r, y, h, col] of [
      [1.84, 1.73, 3.46, white],
      [1.84, 6.35, 5.78, blue],
      [1.84, 10.072, 1.67, white],
      [2, 10.87, 0.18, brass],
      [2.04, 11.15, 0.14, brass],
    ]) {
      B(148.77 + r * sin(a), y, 57.06 - r * cos(a), 0.334, h, 0.174, col, matte, a)
    }
    for (const y of [3.62, 6.47, 9.2])
      B(148.77 + 1.941 * sin(a), y, 57.06 - 1.941 * cos(a), 0.34, 0.103, 0.062, stone, matte, a)
    B(148.77 + 1.929 * sin(a), 6.412, 57.06 - 1.929 * cos(a), 0.035, 5.57, 0.066, black, metal, a)
  }
  for (const y of [10.87, 11.15]) B(150.77, y, 59.83, 0.217, 0.166, 5.74, brass)
  C(149.278, 0.717, 52.69, 0.117, 1.438, 0x70685c)
  for (const a of [PI * 0.89, -PI * 0.11])
    panel(149.278 + 0.044 * sin(a), 1.857, -52.69 + 0.044 * cos(a), 1.83, 1.02, a, (c) => {
      c.fillStyle = '#183877'
      c.strokeStyle = 'white'
      c.lineWidth = 21
      c.beginPath()
      c.ellipse(384, 384, 369, 338, 0, 0, 2 * PI)
      c.fill()
      c.stroke()
      c.fillStyle = '#fff'
      c.textAlign = 'center'
      c.font = 'bold 251px Arial'
      c.fillText('ABC', 384, 403)
      c.font = 'bold 127px Arial'
      c.fillText('STORES', 384, 555)
    })
  // High walk. The gold fin wall sits above a single shop window and
  // twin glass doors. The separate side entry has its own shallow canopy.
  B(141.54, 6.526, 74.27, 13.95, 13.135, 25.13, stone)
  B(149.057, 7.55, 64.173, 1.32, 10.69, 5.1, white)
  windowBay(149.963, 64.154, 3.68, H + 0.12, 8.118, 3)
  const lintel = arch(3.86, 1.74, 0.271)
  put(lintel, 150.06, H + 7.51, -64.154, 1, 1, 1, white, east)
  for (const s of [62.3, 66.1]) B(149.819, H + 4.513, s, 0.642, 9.026, 0.281, white)
  for (const y of [H + 0.3, H + 3.11, H + 6.78]) B(150.092, y, 64.189, 0.097, 0.071, 3.717, black, metal)
  B(149.346, H + 6.84, 70.28, 1.893, 6.27, 7.62, 0xcfb78f)
  for (let j = 0; j < 37; j++) {
    const s = 66.61 + j * 0.205
    B(150.314, H + 6.782, s, 0.116, 6.13, 0.155, j % 2 ? 0xf5e0be : 0xe7d2aa, matte, 0.36)
  }
  for (let j = 0; j < 14; j++) B(150.351, H + 3.784 + j * 0.462, 70.265, 0.115, 0.03, 7.55, 0x93754b)
  sign(150.483, H + 4.275, 68.583, 3.74, 0.405, 'BOTTEGA VENETA', '#2c231a')
  B(149.14, 10.28, 76.274, 1.688, 5.51, 4.58, white)
  for (const s of [66.49, 69.93, 74.16, 78.39]) B(149.49, H + 1.93, s, 1.675, 3.895, 0.476, white)
  B(148.665, H + 1.82, 70.295, 0.224, 3.65, 7.51, 0x795437, soft)
  B(149.19, H + 3.53, 70.274, 1.45, 0.125, 7.43, 0xf4ecdc)
  B(149.19, H + 0.031, 70.274, 1.45, 0.061, 7.43, 0xc1ae98)
  for (let i = 0; i < 4; i++) {
    B(149.09, H + 0.65 + i * 0.59, 71.16, 0.658, 0.055, 1.84, stone)
    B(149.3, H + 0.78 + i * 0.59, 71.46, 0.277, 0.239, 0.508, i % 2 ? brass : 0x562811)
    lamp(149.23, H + 3.45, -67.92 - i * 1.61)
  }
  for (const s of [72.76, 73.41]) {
    B(149.378, H + 1.036, s, 0.252, 1.986, 0.379, 0xbba180)
    B(149.561, H + 1.526, s, 0.156, 0.41, 0.42, 0x664129)
  }
  for (const [s, w] of [
    [68.16, 2.852],
    [72, 3.66],
  ]) {
    B(149.99, H + 1.772, s, 0.039, 3.49, w, 0xa7bec7, glass)
    for (const d of [-1, 1]) B(150.065, H + 1.761, s + (d * w) / 2, 0.147, 3.521, 0.121, black, metal)
    for (const h of [0.069, 3.452]) B(150.076, H + h, s, 0.166, 0.137, w, black, metal)
  }
  B(150.064, H + 1.757, 68.16, 0.111, 3.492, 0.071, black)
  for (const k of [-1, 1]) B(150.185, H + 1.273, 68.16 + 0.116 * k, 0.138, 0.495, 0.119, brass, metal)
  windowBay(149.89, 76.28, 3.719, H, 4.398, 4)
  for (const k of [-1, 1]) B(150.158, H + 1.341, 76.28 + k * 0.142, 0.097, 1.184, 0.061, stone, metal)
  B(150.049, H + 1.743, 76.28, 0.036, 3.431, 3.72, 0x557886, glass)
  B(150.083, H + 3.45, 76.28, 0.126, 0.119, 3.911, black)
  for (let j = -2; j <= 2; j++) B(150.074, H + 3.919, 76.28 + j * 0.941, 0.124, 0.927, 0.052, black)
  B(150.478, H + 4.773, 76.27, 2.169, 0.078, 4.411, 0xe7dcbd)
  for (const j of [-2, -1, 0, 1, 2]) B(150.538, H + 4.704, 76.26 + j * 1.038, 2.248, 0.123, 0.121, brass, metal)
  B(145.89, H + 1.67, 83.846, 12.148, 3.34, 10.72, white)
  B(145.89, H + 6.59, 83.846, 12.102, 6.52, 10.72, 0x242429)
  for (let i = 0; i < 4; i++) B(151.99, H + 4.5 + i * 1.56, 83.844, 0.099, 0.036, 10.704, black)
  panel(152.02, H + 1.763, -81.643, 4.4, 1.397, east, (c) => {
    c.fillStyle = '#e3ded5'
    c.fillRect(0, 0, 768, 768)
    c.strokeStyle = '#726e69'
    c.lineWidth = 6
    c.strokeRect(9, 9, 750, 750)
    c.scale(1, 3.15)
    c.fillStyle = '#544b47'
    c.font = 'bold 28px Georgia'
    c.textAlign = 'center'
    for (const [i, name] of [
      'DUSIT',
      'AQUA',
      'GUCCI',
      'COACH',
      'ABC',
      'HARD ROCK',
      'PLACE',
      'CAFE',
      'LOBBY',
    ].entries())
      c.fillText(name, 128 + 256 * (i % 3), 57 + 74 * Math.floor(i / 3))
  })
  sign(152.02, H + 1.763, 86.213, 4.37, 1.397, 'COMING   SOON', '#494945', '#ece9e4')
  // The opposite arcade and median supply a bearing in the reverse view.
  for (let i = 0; i < 12; i++) {
    const s = 9 + i * 7,
      y = roadside(s)
    B(193.3, y + 4.3, s, 11.94, 10.67, 7.006, white)
    B(187.23, y + 3.9, s, 0.29, 6.7, 5.126, blue)
    for (let j = -1; j <= 1; j++) B(187.065, y + 3.81, s + 1.75 * j, 0.215, 6.85, 0.082, stone)
    B(187.11, y + 5.164, s, 0.29, 0.088, 5.285, stone)
    if (i > 7) B(186.68, y + 4.89, s, 1.46, 0.46, 7.06, stone)
    if (i === 3) text(187.02, y + 8.23, s, 6.55, 0.932, -east, 'LOUIS VUITTON', '#201b19')
    if (i === 7) text(186.94, y + 5.16, s, 6.1, 6.605, -east, 'Cartier', '#3d3026', '#ccb696')
    if (i === 9 || i === 11) text(186.34, y + 7.68, s, 3.351, 2.616, -east, 'T  GALLERIA', '#1f2021', '#fafafa')
    if (i === 5 || i === 6) {
      B(186.91, y + 5.72, s, 0.269, 6.49, 6.9, i === 5 ? 0xec8065 : 0x9d2b5a)
      for (let q = 0; q < 7; q++)
        E(
          186.698,
          y + 4.83 + sin(q) * 1.63,
          s - 2.2 + q * 0.72,
          0.131,
          0.92,
          0.61,
          [brass, 0xc48969, 0x683347][q % 3],
        )
    }
  }
  for (const s of [12, 20, 24, 37, 44, 51, 56, 67, 72, 81]) {
    const y = roadside(s)
    B(183.41, y + 0.24, s, 1.53, 0.51, 3.85, stone)
    for (let j = 0; j < 14; j++)
      E(183.44 + 0.31 * sin(j), y + 0.744, s + 1.7 * cos(1.51 * j), 0.386, 0.328, 0.49, 0x53712c)
  }
  for (let j = 0; j < 7; j++) B(183.67 + j * 0.515, j * 0.102, 30, 0.532, 0.218, 8.39, 0xd5c1aa)
}
