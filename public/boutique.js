import { artBay, shopBay } from './boutique-plan.js'
import * as T from './three.module.min.js'

const pi = Math.PI,
  { sin, cos } = Math
const umber = 0x402a22,
  honey = 0xab794b,
  plaster = 0xc9b597,
  black = 0x211b19,
  gold = 0xb78852

// Three separate backlit sheets wrap around the corner. Render a crown,
// a single leafy shoot and low ripples in the proportions of the fixture.
function lampPanel(c) {
  const g = c.createRadialGradient(389, 314, 60, 391, 350, 510)
  g.addColorStop(0, '#fffdd0')
  g.addColorStop(0.77, '#e4df99')
  g.addColorStop(1, '#98875c')
  c.fillStyle = g
  c.fillRect(0, 0, 768, 768)
  c.strokeStyle = c.fillStyle = '#382719'
  function twig(x, y, a, r, d, h) {
    const X = x + r * cos(a),
      Y = y + r * sin(a) * h
    c.beginPath()
    c.lineWidth = r * 0.074
    c.moveTo(x, y)
    c.quadraticCurveTo((x + X) / 2 + sin(x) * r * 0.08, (y + Y) / 2, X, Y)
    c.stroke()
    if (d)
      for (const k of [-1, 1])
        twig(X, Y, a + k * (0.45 + 0.11 * sin(X)), r * (0.698 + 0.042 * cos(Y + k)), d - 1, h)
    else {
      c.beginPath()
      c.ellipse(X, Y, 22, 9, a, 0, pi * 2)
      c.fill()
    }
  }
  for (let j = 0; j < 2; j++) {
    c.save()
    c.beginPath()
    c.rect(0, 263 * j, 768, 243)
    c.clip()
    if (j === 0) {
      twig(705, 268, -2.47, 253, 7, 0.35)
      twig(702, 265, -1.966, 211, 7, 0.384)
      twig(664, 249, -2.21, 231, 7, 0.357)
    } else {
      twig(8, 427, -0.19, 221, 5, 0.55)
      twig(187, 408, -0.95, 133, 3, 0.66)
      twig(403, 428, -0.65, 155, 3, 0.67)
      twig(430, 434, -2.49, 155, 4, 0.48)
      c.fillRect(0, 463, 768, 5)
    }
    c.restore()
  }
  for (let i = 0; i < 14; i++) {
    c.lineWidth = 3
    c.beginPath()
    for (let x = 0; x <= 770; x += 5)
      c.lineTo(x, 538 + i * 18 + 6 * sin(x * 0.022 + i * 0.18) + 2.6 * cos(x * 0.031))
    c.stroke()
  }
}

// Original brushwork. Only the colour masses are legible in the video.
function painting(c, red) {
  const g = c.createLinearGradient(0, 0, 640, 760)
  g.addColorStop(0, red ? '#722618' : '#c3b9af')
  g.addColorStop(0.45, red ? '#d84915' : '#f3eee5')
  g.addColorStop(1, red ? '#28151a' : '#c1b1ae')
  c.fillStyle = g
  c.fillRect(0, 0, 768, 768)
  for (let j = 0; j < 630; j++) {
    const t = sin(j * 76.81),
      m = cos(j * 0.372),
      d = sin(j * 2.86)
    c.globalAlpha = 0.062 + 0.2 * Math.abs(d)
    c.lineWidth = 1 + 11 * m * m
    c.strokeStyle = red
      ? ['#e79932', '#31130a', '#54121a', '#221615', '#a9250e'][j % 5]
      : ['#533832', '#3d3331', '#762521', '#efe8de', '#1d1415'][j % 5]
    c.beginPath()
    if (red) {
      c.moveTo(j % 3 ? -40 + t * 172 : 267 + t * 64, j % 3 ? 101 + m * 229 : 820)
      c.quadraticCurveTo(354 + m * 62, 376 + t * 93, 818, 471 + 173 * d)
    } else {
      c.moveTo(363 + 320 * t, 815)
      c.quadraticCurveTo(331 + 185 * m, 560 + 57 * d, 412 + 327 * d, 379 - 301 * m)
    }
    c.stroke()
  }
}
export function galleryCorner(ctx) {
  const { box, rod, part, panel, wall, planter, wood, stone, metal, glow, u } = ctx
  const {
    post: [x, z],
    art,
    back,
    side,
    far,
    opening: [jamb, end],
  } = artBay
  // 06:44. A pair of tall ribbed lanterns stands in the return beside
  // the console. A dark mirror doubles their silhouettes from the corridor.
  box(73.47,1.48,140.46,.041,2.96,.768,0x36332d,metal)
  const wire=new T.TorusGeometry(1,.024,5,28)
  const shade=new T.CylinderGeometry(.098,.154,1.011,20)
  for(const [px,pz] of [[73.119,140.535],[73.164,140.043]]){
    rod(px,.051,pz,.204,.102,black,metal)
    part(shade,px,1.123,pz,1,1,1,0xffe2a2,glow)
    for(const [h,r] of [[.14,.137],[.66,.204],[1.33,.218],[1.86,.166],[2.34,.089]])
      part(wire,px,h,pz,r,r,r,umber,metal,0,pi/2)
    for(let j=0;j<18;j++){
      const a=j*pi/9
      for(const [h,r,height,t] of [[.399,.17,.54,.128],[.994,.211,.69,.021],[1.594,.192,.55,-.098],[2.102,.128,.5,-.159]])
        box(px+r*sin(a),h,pz+r*cos(a),.012,height,.012,umber,metal,a,t)
    }
    u.roomLights.add(px-.15,1.02,pz,.86)
  }
  // The original straight wall crossed the art and put the plant in front of it.
  wall(68.0, (138.42 + back) / 2, 0.18, back - 138.42, plaster)
  wall((68 + side) / 2, back, side - 68 + 0.2, 0.18, plaster)
  wall((83 + far) / 2, 138.5, 83 - far, 0.22)
  wall(far, 139.19, 0.18, 2.67, plaster)
  wall((side + far) / 2, end + 0.08, far - side, 0.18, plaster)
  wall((side + far) / 2, jamb - 0.13, far - side, 0.28, plaster)
  wall(side, (end + back) / 2, 0.18, back - end, plaster)
  wall(side, (jamb + end) / 2, 0.21, end - jamb, plaster, 2.49, 1.32)
  box(side, 2.48, (jamb + end) / 2, 0.235, 0.08, end - jamb, umber, wood)
  for (const Z of [jamb, end]) box(side, 1.24, Z, 0.225, 2.48, 0.08, umber, wood)
  // Only the shallow lighted return is resolved beyond this opening.
  box((side + far) / 2, 0.009, 139.05, far - side, 0.017, 1.82, 0x654438, wood)
  box(far - 0.117, 1.35, 139.04, 0.06, 2.7, 1.81, umber, wood)
  box(far - 0.161, 1.42, 139.02, 0.06, 2.39, 1.13, 0xcbb696, stone)
  for (const k of [-1, 1]) box(far - 0.18, 1.42, 139.02 + 0.65 * k, 0.02, 1.38, 0.046, 0xe1ab64, glow)
  // At the sharp viewing angle from the boutique the side jamb masks
  // the end of the recess. The illuminated edge turns onto its return.
  box(side + 0.84, 1.22, end - 0.049, 1.42, 2.44, 0.071, umber, wood)
  box(side + 0.84, 1.135, end - 0.099, 0.92, 2.22, 0.048, 0xb39973, stone)
  for (const k of [-1, 1]) {
    box(side + 0.84 + k * 0.521, 1.02, end - 0.091, 0.046, 1.57, 0.028, 0xfcb455, glow)
    box(side + 0.84 + k * 0.596, 1.02, end - 0.119, 0.042, 1.62, 0.06, gold, metal)
  }
  u.roomLights.add(side + 0.84, 1.66, end - 0.35, 0.46)
  u.roomLights.add(far - 0.36, 1.61, 139.02, 0.85)
  box(x, 1.91, z, 1.22, 3.82, 1.22, umber, wood)
  for (let i = 0; i <= 3; i++) {
    const a = (i * pi) / 2
    panel(x + 0.615 * sin(a), 1.926, z + 0.615 * cos(a), 1.055, 3.52, a, lampPanel, true)
    for (const h of [0.153, 1.35, 2.53, 3.702])
      box(x + 0.62 * sin(a), h, z + 0.62 * cos(a), 1.057, 0.064, 0.029, umber, wood, a)
    if (i !== 0) u.roomLights.add(x + 0.88 * sin(a), 1.95, z + 0.88 * cos(a), 0.74)
  }
  for (const k of [-1, 1])
    for (const m of [-1, 1]) box(x + k * 0.576, 1.9, z + m * 0.576, 0.118, 3.8, 0.118, umber, wood)
  box(x, 0.054, z, 1.31, 0.108, 1.31, gold, metal)
  const face = back - 0.16
  box(art, 2.082, face, 1.74, 1.974, 0.106, umber, wood)
  panel(art, 2.082, face - 0.056, 1.7, 1.936, pi, (c) => painting(c, true))
  box(art, 0.437, back - 0.375, 2.42, 0.78, 0.538, 0x38261f, wood)
  box(art, 0.852, back - 0.375, 2.49, 0.058, 0.563, 0x211e1e, stone)
  for (let i = 0; i <= 4; i++) box(art - 1.16 + i * 0.58, 0.427, back - 0.652, 0.012, 0.746, 0.012, black)
  // The return has a strip of wood flooring under a low soffit.
  box((side + far) / 2, 2.56, 139.04, far - side, 0.134, 1.84, 0x574230, wood)
  for (let i = 0; i < 13; i++) box(side + 0.11 + i * 0.153, 0.023, 139.04, 0.007, 0.005, 1.833, black, wood)
  for (const k of [-1, 1]) box(far - 0.256, 1.44, 139.025 + k * 0.61, 0.135, 1.82, 0.091, 0xeda453, glow)
  for (const px of artBay.palms) {
    const pz = back - 0.81
    planter(px, pz, 1.22, 0, 1)
    for (let i = -1; i <= 1; i++) {
      const h = 1.19 + 0.27 * cos(px + 1.7 * i)
      rod(px + 0.178 * i, 0.73 + h * 0.5, pz, 0.023, h, 0x514627, wood)
      const size = i === 0 ? 1.19 : 1.035
      planter(px + 0.178 * i, pz, size, h + 0.73 - 0.59 * size, 1, true)
    }
  }
  for (const px of [68.61, 70.56, 71.07, 73.03]) {
    const pz = back - 1.22
    rod(px, 3.77, pz, 0.042, 0.018, black)
    rod(px, 3.751, pz, 0.025, 0.015, 0xffe0a3, glow)
    u.roomLights.add(px, 3.72, pz, 0.72)
  }
}

export function boutique(ctx) {
  const {
    box,
    wall,
    rod,
    part,
    panel,
    lettering,
    wood,
    stone,
    metal,
    glow,
    clear,
    railPane,
    sphere,
    u,
    cloth,
  } = ctx
  const b = shopBay
  const {
    left,
    front,
    rear,
    wall: right,
    sign,
    signWidth: w,
    caseX: cx,
    caseZ: cz,
    caseW: cw,
    caseD: cd,
  } = b
  const [west, east] = b.exit,
    [l, r] = b.gates
  const mid = (front + rear) / 2,
    run = front - rear,
    len = Math.hypot(run, b.returnLength)
  const angle = -Math.atan2(b.returnLength, run)
  const X = (d, t) => left + b.returnLength / 2 + cos(angle) * d + sin(angle) * t
  const Z = (d, t) => mid + cos(angle) * t - sin(angle) * d
  const bay = (d, y, t, width, h, depth, color, m) =>
    box(X(d, t), y, Z(d, t), width, h, depth, color, m, angle)
  bay(-0.05, 1.9, 0, 0.16, 3.8, len + 0.08, plaster)
  wall((left + west) / 2, rear, west - left, 0.16, plaster, 0, 3.8, stone)
  wall((right + east) / 2, rear, right - east, 0.18, plaster, 0, 3.8, stone)
  wall(right, mid, 0.16, run, plaster)
  panel(right - 0.09, 2.19, 133.56, 1.84, 1.14, -pi / 2, (c) => painting(c, false))
  // A dark recessed tray, surrounded by a perimeter strip of small spots.
  box(70.965, 3.686, mid, 4.81, 0.038, 2.54, 0x30201b, wood)
  for (const s of [-1, 1]) {
    box(70.965, 3.718, mid + s * 1.282, 4.87, 0.15, 0.061, umber, wood)
    box(70.965 + s * 2.405, 3.718, mid, 0.061, 0.15, 2.56, umber, wood)
  }
  function flask(x, y, z, i) {
    const c = [0xffe8be, 0x70553d, 0x5c4631, 0xf5eae1][i % 4]
    part(sphere, x, y + 0.075, z, 0.084, 0.081, 0.084, c, stone)
    rod(x, y + 0.15, z, 0.033, 0.046, c, stone)
    rod(x, y + 0.179, z, 0.039, 0.024, gold)
  }
  // Three lighted niches alternating with two wider, flush panel doors.
  let edge = -len * 0.485
  for (let j = 0; j < 5; j++) {
    const width = len * (j % 2 ? 0.23 : 0.17),
      t = edge + width / 2
    edge += width
    bay(0.077, 1.24, t, 0.067, 2.408, width - 0.019, 0x79563c, wood)
    for (const k of [-1, 1])
      bay(0.151, 1.24, t + (k * (width - 0.044)) / 2, 0.238, 2.406, 0.024, umber, wood)
    bay(0.151, 2.451, t, 0.24, 0.038, width - 0.022, umber, wood)
    if (j % 2) {
      bay(0.19, 1.242, t, 0.151, 2.366, width - 0.062, 0x916b4b, wood)
      for (const k of [-1, 1]) bay(0.269, 1.242, t + k * width * 0.321, 0.015, 2.358, 0.014, 0x644632, wood)
    } else {
      bay(0.184, 2.17, t, 0.175, 0.503, width - 0.06, 0x765135, wood)
      for (let i = 0; i < 3; i++) {
        const y = 0.026 + i * 0.62
        bay(0.225, y, t, 0.313, 0.044, width - 0.043, honey, wood)
        bay(0.291, y + 0.583, t, 0.094, 0.012, width - 0.083, 0xffd38a, glow)
        if (i > 0) flask(X(0.241, t), y + 0.026, Z(0.241, t), i === 1 ? 3 : j)
        bay(0.123, y + 0.304, t, 0.008, 0.55, width - 0.067, 0xd7b787, wood)
        u.roomLights.add(X(0.349, t), y + 0.494, Z(0.349, t), 0.83)
      }
    }
    rod(X(0.57, t), 3.658, Z(0.57, t), 0.043, 0.027, black)
    rod(X(0.57, t), 3.64, Z(0.57, t), 0.025, 0.016, 0xffefcb, glow)
    u.roomLights.add(X(0.57, t), 3.604, Z(0.57, t), 0.76)
  }
  // Low glazed square case. The centre bars divide four lined trays.
  wall(cx, cz, cw - 0.072, cd - 0.072, umber, 0, 0.579, wood)
  box(cx, 0.59, cz, cw, 0.032, cd, 0x51372d, wood)
  for (const k of [-1, 1]) {
    box(cx + (k * cw) / 2, 0.779, cz, 0.012, 0.36, cd, 0x73848b, clear)
    box(cx, 0.779, cz + (k * cd) / 2, cw, 0.36, 0.012, 0x73848b, clear)
    for (const m of [-1, 1]) {
      box(cx + k * cw * 0.25, 0.614, cz + m * cd * 0.25, cw * 0.463, 0.021, cd * 0.458, 0x9b7765, cloth)
      box(cx + (k * cw) / 2, 0.773, cz + (m * cd) / 2, 0.031, 0.39, 0.031, umber, metal)
      if (k === m) {
        for (let a = 0; a < 3; a++)
          box(
            cx + k * 0.242,
            0.662 + a * 0.062,
            cz + m * 0.318,
            0.336,
            0.061,
            0.223,
            [0x992b24, 0xe4c7a1, 0x492421][a],
            cloth,
            0.08 * k,
          )
      } else for (let a = -1; a <= 1; a++) flask(cx + k * 0.262, 0.622, cz + m * 0.322 + 0.16 * a, a + 1)
    }
  }
  box(cx, 0.956, cz, cw, 0.009, cd, 0xaec5bf, railPane)
  for (const m of [-1, 0, 1]) {
    box(cx + (m * cw) / 2, 0.959, cz, 0.03, 0.032, cd, umber, metal)
    box(cx, 0.959, cz + (m * cd) / 2, cw, 0.032, 0.03, umber, metal)
  }
  for (const [i, [px, pz]] of b.stands.entries()) {
    box(px, 0.037, pz, 0.481, 0.074, 0.481, honey, wood)
    box(px, 0.681, pz, 0.232, 1.266, 0.223, 0x926037, wood)
    for (const y of [0.763, 1.306]) box(px, y, pz, 0.511, 0.012, 0.48, 0x819c92, railPane)
    box(px, 1.33, pz, 0.251, 0.036, 0.235, black)
    box(px, 1.474, pz, 0.244, 0.253, 0.239, 0xabc6ad, clear)
    flask(px, 1.354, pz, 2 * i)
    for (const k of [-1, 1])
      for (const m of [-1, 1]) box(px + k * 0.119, 1.476, pz + m * 0.119, 0.005, 0.254, 0.005, gold, metal)
  }
  // The two openings frame different views back into the corridor.
  wall(sign, front, w, 0.174, 0x98442f, 0, 3.8)
  for (const s of [-1, 1])
    for (const y of [1.04, 2.321, 3.52])
      box(sign, y, front + s * 0.092, w, s > 0 ? 0.044 : 0.01, 0.011, umber, wood)
  wall(sign, front - 0.24, w + 0.081, 0.421, honey, 0, 0.947, wood)
  box(sign, 0.963, front - 0.245, w + 0.142, 0.055, 0.483, black, stone)
  for (const s of [-1, 1])
    box(sign + s * (w / 2 + 0.035), 1.015, front - 0.246, 0.073, 0.121, 0.484, black, stone)
  box(sign, 1.0, front - 0.243, w - 0.18, 0.018, 0.334, honey, wood)
  box(sign + 0.508, 1.012, front - 0.234, 0.531, 0.019, 0.26, black, stone)
  lettering(sign, 1.77, front - 0.099, 2.08, 0.24, pi, 'DEVARANA  SPA', '#97653b')
  for (const s of [-1, 1]) box(sign + s * 0.986, 1.77, front - 0.098, 0.013, 3.49, 0.01, 0x653026, wood)
  for (const [a, d] of [
    [l, sign - w / 2],
    [sign + w / 2, r],
  ])
    box((a + d) / 2, 3.704, front, d - a, 0.163, 0.179, black, wood)
  for (const x of [l, sign - w / 2, sign + w / 2, r]) wall(x, front, 0.093, 0.192, black, 0, 3.8, wood)
  wall((66.54 + l) / 2, front, l - 66.54, 0.18, plaster, 0, 3.8, stone)
  wall((right + r) / 2, front, right - r, 0.18, plaster, 0, 3.8, stone)
}
