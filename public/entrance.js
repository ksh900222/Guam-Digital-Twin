import * as T from './three.module.min.js'
import { interiorFinish, floorReflections } from './interior-light.js'

import { rise } from './hotel-route.js'

const pi = Math.PI,
  { sin, cos } = Math
const cream = 0xe9dfcf,
  oak = 0xa87247,
  walnut = 0x553129,
  bronze = 0x473936,
  gold = 0xd2a462,
  ink = 0x282426,
  silk = 0xfff5df,
  terra = 0xb85638

export function entrance(scene, u, kit) {
  const { block, put, pole, cushion, D, flush, pane } = kit
  const base = D + 0.09,
    first = scene.children.length
  const [plaster, wood, floor, metal] = ['PLASTER', 'TIMBER', 'PAVING', 'METAL'].map((key) =>
    interiorFinish(u, key, base, rise),
  )
  const glow = new T.MeshBasicMaterial({ color: new T.Color(2.35, 2.14, 1.9) })
  const glass = pane.clone()
  glass.userData.finish = 'doorGlass'
  glass.side = T.FrontSide
  const clear = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.15,
    color: 0x95bbc8,
    depthWrite: false,
  })
  const box = (x, y, z, w, h, d, c, m = plaster, a = 0, t = 0, r = 0) =>
    block(x, base + y, z, w, h, d, c, a, m, t, r)
  const part = (g, x, y, z, w, h, d, c, m = plaster, a = 0, t = 0, r = 0) =>
    put(g, x, base + y, z, w, h, d, c, a, m, t, r)
  const rod = (x, y, z, r, h, c, m = metal) => part(pole, x, y, z, r, h, r, c, m)
  const wall = (x, z, w, d, c = cream, y = 0, h = 3.85, m = plaster) => box(x, y + h / 2, z, w, h, d, c, m)
  const sphere = new T.SphereGeometry(1, 10, 7)
  // A central fold and arched blade catch the light on alternating sides.
  const blade = new T.PlaneGeometry(1, 1, 2, 8)
  const vertices = blade.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const t = vertices.getY(i) + 0.5,
      X = vertices.getX(i)
    vertices.setXYZ(
      i,
      X * Math.pow(Math.max(0, sin(t * pi)), 0.64),
      t - 0.5,
      (0.72 * t * t - 0.16 * Math.abs(X)) * sin(t * 1.66),
    )
  }
  blade.computeVertexNormals()
  const leaves = interiorFinish(u, 'LEAF', base, rise)
  leaves.side = T.DoubleSide
  const clay = new T.CylinderGeometry(1, 0.72, 1, 20)
  function planter(x, z, s = 1, y = 0) {
    part(clay, x, y + 0.34 * s, z, 0.33 * s, 0.68 * s, 0.33 * s, ink, wood)
    for (let j = 0; j < 10; j++)
      rod(x, y + (0.11 + j * 0.054) * s, z, (0.257 + 0.0074 * j) * s, 0.017 * s, 0x39302b, metal)
    rod(x, y + 0.68 * s, z, 0.32 * s, 0.032, bronze, plaster)
    for (let i = 0; i < 43; i++) {
      const a = i * 2.4 + x,
        k = (i % 11) / 11,
        len = (1.27 - 0.59 * k + 0.21 * sin(i * 13)) * s,
        t = 0.06 + 0.94 * k
      const r = 0.5 * len * sin(t) + 0.043 * s
      part(
        blade,
        x + sin(a) * r,
        y + 0.622 * s + 0.5 * len * cos(t),
        z + cos(a) * r,
        (0.094 + 0.075 * cos(i) ** 2) * s,
        len,
        s * 0.63,
        [0x4c7526, 0x81a637, 0x244c22, 0x68872b, 0x2f641c][i % 5],
        leaves,
        a,
        t,
        0.01 * sin(i),
      )
    }
  }
  function lamps(x0, x1, z0, z1, y = 0) {
    for (let x = 60 + 2.5 * Math.ceil((x0 - 60) / 2.5); x < x1; x += 2.5)
      for (let z = 136.65 + 2.5 * Math.ceil((z0 - 136.65) / 2.5); z < z1; z += 2.5) {
        rod(x, y + 3.774, z, 0.112, 0.038, bronze)
        rod(x, y + 3.75, z, 0.077, 0.013, 0xffe1ae, glow)
      }
  }
  function panel(x, y, z, w, h, a, paint, lit = false) {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = Math.min(1536, Math.round((768 * h) / w))
    const ctx = canvas.getContext('2d')
    ctx.scale(canvas.width / 768, canvas.height / 768)
    paint(ctx)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const material = new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      color: lit ? new T.Color(1.38, 1.25, 1.12) : 0xffffff,
    })
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), material)
    mesh.position.set(x, y + base, z)
    mesh.rotation.y = a
    scene.add(mesh)
  }
  function lettering(x, y, z, w, h, a, label, col = '#efd69b') {
    panel(x, y, z, w, h, a, (c) => {
      c.scale(1, w / h)
      c.font = '500 ' + Math.round(Math.min(130, (620 * h) / w)) + 'px Georgia, serif'
      c.fillStyle = col
      c.shadowColor = '#291a12'
      c.shadowBlur = 5
      c.shadowOffsetY = 4
      c.textBaseline = 'middle'
      c.textAlign = 'center'
      c.fillText(label, 384, (384 * h) / w, 750)
    })
  }
  function seat(x, z, a = 0, y = 0, c = cream, w = 0.91) {
    const pad = (dx, dy, dz, width, height, dep, col, t = 0) =>
      part(
        cushion,
        x + cos(a) * dx + sin(a) * dz,
        y + dy,
        z + cos(a) * dz - sin(a) * dx,
        width,
        height,
        dep,
        col,
        plaster,
        a,
        t,
      )
    pad(0, 0.19, 0, w - 0.08, 0.24, 0.76, walnut)
    pad(0, 0.38, 0, w, 0.2, 0.84, c)
    pad(0, 0.69, -0.324, w, 0.61, 0.22, c, -0.15)
    for (const s of [-1, 1]) pad(s * (w / 2 - 0.065), 0.55, 0, 0.14, 0.38, 0.84, c)
    pad(-0.08, 0.655, -0.143, 0.46, 0.422, 0.15, 0x83afbf, -0.22)
  }
  function shelf(x, z, width, y = 0, books = false) {
    wall(x, z, width, 0.16, oak, y, 2.8, wood)
    const n = Math.round(width / 1.08),
      w = width / n
    for (let j = 0; j <= n; j++) wall(x - width / 2 + j * w, z + 0.17, 0.067, 0.48, walnut, y, 2.85, wood)
    for (let j = 0; j < n; j++) {
      const X = x - width / 2 + (j + 0.5) * w
      for (let k = 0; k <= 5; k++) {
        const h = y + 0.21 + 0.51 * k
        box(X, h, z + 0.19, w, 0.047, 0.46, oak, wood)
        if (k === 5) continue
        box(X, h + 0.465, z + 0.12, w - 0.07, 0.017, 0.055, 0xffcc7a, glow)
        if (books) {
          for (let i = 0; i < 9; i++) {
            const b = 0.31 + 0.103 * cos(k * 3 + i * 5 + j)
            box(
              X + (i - 4) * w * 0.091,
              h + 0.026 + b / 2,
              z + 0.23,
              w * 0.083,
              b,
              0.26,
              [0xd4ad6d, 0x637f9f, 0xe0ddcc, 0x335374, 0xe9ddba, 0x694630][(k + i + 2 * j) % 6],
            )
          }
        } else
          for (const i of [-1, 0, 1]) {
            const b = 0.12 + 0.064 * cos(2 * j + k + i)
            rod(X + i * 0.24, h + 0.023 + b / 2, z + 0.23, 0.073, b, [silk, terra, ink][i + 1], plaster)
            rod(X + i * 0.24, h + 0.05 + b, z + 0.23, 0.042, 0.065, gold)
          }
      }
    }
  }

  // 05:58–06:13. Flush glass return at the koi pond and the paired doors.
  for (let i = 0; i < 8; i++) {
    const z = 126.25 + i * 1.15
    wall(57.36, z, 0.11, 0.058, bronze, 0, 3.8, metal)
    wall(57.36, z + 0.575, 0.019, 1.109, 0x99bfcc, 0, 3.78, glass)
  }
  for (const h of [0.06, 2.74, 3.74]) box(57.36, h, 130.85, 0.11, 0.083, 9.24, bronze, metal)
  for (const side of [-1, 1]) wall(57.36, 136.65 + side * 1.2, 0.19, 0.115, bronze, 0, 3.8, metal)
  wall(57.36, 136.65, 0.18, 2.4, bronze, 2.72, 1.08, wood)
  wall(57.36, 138.26, 0.19, 0.85, cream)
  box(55.68, 3.16, 136.65, 3.49, 0.18, 3.12, walnut, wood)
  for (let j = 0; j < 32; j++) box(54.1 + 0.103 * j, 3.045, 136.65, 0.073, 0.07, 3.1, oak, wood)
  for (const z of [135.9, 137.4]) rod(55.87, 3, z, 0.08, 0.03, 0xffd8a5, glow)
  for (const x of [56.36, 58.23]) box(x, 0.013, 136.65, 1.57, 0.024, 2.12, ink)
  const doors = []
  for (const side of [-1, 1]) {
    // One group per sliding leaf, with the frame and both sides of the pull attached.
    flush(scene, true)
    const leaf = new T.Group()
    const z = 136.65 + side * 0.57
    wall(57.23, z, 0.028, 1.112, 0x91aeb4, 0, 2.69, glass)
    for (const d of [-1, 1]) {
      wall(57.23, z + d * 0.55, 0.07, 0.043, 0xab9e8e, 0, 2.72, metal)
      box(57.23, 1.36 + d * 1.294, z, 0.07, 0.119, 1.14, 0xb9ad9d, metal)
      rod(57.23 + d * 0.104, 1.26, 136.65 + 0.148 * side, 0.024, 0.94, 0xdcdad3)
      for (const h of [0.86, 1.66]) box(57.23, h, 136.65 + 0.148 * side, 0.196, 0.031, 0.033, 0xe0ded5, metal)
    }
    flush(leaf, false)
    doors.push([leaf, side])
    scene.add(leaf)
  }
  // Sandblasted island relief, cut into three independently framed lights.
  function treePanel(c) {
    const g = c.createLinearGradient(0, 0, 768, 768)
    g.addColorStop(0, '#ffdf9e')
    g.addColorStop(0.6, '#fff6cf')
    g.addColorStop(1, '#e8ae66')
    c.fillStyle = g
    c.fillRect(0, 0, 768, 768)
    c.strokeStyle = c.fillStyle = '#412c20'
    function branch(x, y, a, l, n) {
      const X = x + l * cos(a),
        Y = y + l * 0.52 * sin(a)
      c.lineWidth = l * 0.15
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo((X + x) * 0.5 + sin(y) * 0.14 * l, (Y + y) * 0.5, X, Y)
      c.stroke()
      if (n > 0) for (const k of [-1, 1]) branch(X, Y, a + k * (0.41 + 0.24 * sin(X)), l * 0.726, n - 1)
      else {
        c.beginPath()
        c.ellipse(X, Y, 16, 4, a, 0, pi * 2)
        c.fill()
      }
    }
    branch(348, 530, -1.59, 268, 7)
    for (let j = 0; j < 21; j++) {
      c.lineWidth = 3 + (j % 5)
      c.beginPath()
      for (let i = 0; i <= 768; i += 5)
        c.lineTo(i, 518 + j * 13 + 15 * sin(i * 0.012 + j * 0.4) + 6 * cos(i * 0.026))
      c.stroke()
    }
    for (const y of [256, 512]) c.fillRect(0, y - 3, 768, 6)
  }
  function crystal(x, y, z, r) {
    rod(x, y, z, r, 0.09, gold)
    for (let j = 0; j < 82; j++) {
      const a = j * 2.4,
        d = r * Math.sqrt(j / 82),
        l = 0.26 + 0.3 * cos((1.38 * d) / r) + 0.23 * sin(j * 13) ** 2
      rod(
        x + d * sin(a),
        y - 0.5 * l,
        z + d * cos(a),
        0.014,
        l,
        j % 3 ? 0xffcf84 : 0xfff4d9,
        j % 4 ? glow : metal,
      )
    }
  }
  function slab(x1, x2, z1, z2, y, top = true) {
    const x = (x1 + x2) / 2,
      z = (z1 + z2) / 2
    box(x, y - 0.118, z, x2 - x1, 0.236, z2 - z1, cream, floor)
    if (top) box(x, y - 0.383, z, x2 - x1, 0.294, z2 - z1, 0xeee6d9)
  }
  function rail(x1, z1, x2, z2, y) {
    const a = -Math.atan2(z2 - z1, x2 - x1),
      w = Math.hypot(x2 - x1, z2 - z1),
      n = Math.ceil(w / 1.37)
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n
      box(x1 + (x2 - x1) * t, y + 0.53, z1 + (z2 - z1) * t, w / n - 0.014, 1.026, 0.035, 0x80b4be, clear, a)
    }
    for (const h of [0.07, 1.06])
      box((x1 + x2) / 2, y + h, (z1 + z2) / 2, w, 0.073, 0.071, 0xc8c2b9, metal, a)
  }
  function facade(x, z1, z2, y, h = 3.8) {
    const n = Math.ceil((z2 - z1) / 1.66),
      step = (z2 - z1) / n
    for (let i = 0; i < n; i++) {
      const z = z1 + i * step
      wall(x, z, 0.119, 0.072, bronze, y, h, metal)
      wall(x, z + step / 2, 0.027, step - 0.04, 0x95bac9, y, h, clear)
    }
    for (const l of [0.1, h * 0.737, h - 0.06])
      box(x, y + l, (z1 + z2) / 2, 0.1, 0.085, z2 - z1, bronze, metal)
  }
  // 1F, spa and reading salon opening onto the pond.
  slab(57.35, 83, 109, 146, 0, false)
  // Recessed plinths below the hotel slab and the stepped beach terrace.
  wall(70.13, 127.6, 25.88, 36.74, 0x857262, -2.26, 2.1)
  wall(71.86, 15, 20.24, 21.96, 0x806b58, -2.15, 4.47)
  wall(83.81, -0.5, 44.5, 8.94, 0xa08874, -2.11, 6.25)
  wall(57.36, 142.31, 0.18, 7.4)
  wall(70.17, 146, 25.82, 0.23)
  wall(83, 127.5, 0.23, 37)
  wall(66.67, 109, 18.66, 0.22)
  facade(57.36, 109, 126.25, 0)
  lamps(58, 82, 130.6, 145)
  wall(64.33, 126.35, 13.98, 0.18)
  wall(62, 130.72, 0.18, 8.7)
  wall(58.13, 135.08, 1.55, 0.18)
  wall(61.66, 135.08, 0.72, 0.18)
  wall(60.12, 135.08, 2.43, 0.2, walnut, 2.7, 1.1, wood)
  shelf(59.71, 126.59, 4.42, 0, true)
  for (const k of [-1, 1]) {
    const x = 60.12 + k * 1.02
    box(x, 1.35, 134.56, 1.11, 2.7, 0.116, walnut, wood, -k * 1.23)
    rod(x - 0.1 * k, 1.18, 134.15, 0.024, 0.92, 0xc2bab0)
    seat(59.72 + k * 1.17, 130.24, -k * 0.83)
  }
  rod(59.7, 0.29, 131, 0.13, 0.56, walnut)
  rod(59.7, 0.57, 131, 0.56, 0.06, cream)
  rod(58.1, 0.79, 132.44, 0.038, 1.55, ink)
  rod(58.1, 1.58, 132.44, 0.3, 0.42, 0xffe8c0, glow)
  crystal(59.67, 3.35, 130.87, 0.54)
  function counter(x, z, w, y = 0) {
    wall(x, z, w, 0.77, walnut, y, 1, wood)
    box(x, y + 1.016, z, w + 0.11, 0.08, 0.88, ink)
    box(x, y + 0.154, z + 0.4, w, 0.024, 0.04, gold, glow)
    for (let i = 0; i < 3; i++) {
      rod(x + 0.14 * i, y + 1.16, z, 0.045, 0.216, ink, plaster)
      rod(x + 0.14 * i, y + 1.285, z, 0.018, 0.05, gold)
    }
    for (const s of [-1, 1]) {
      box(x + s * w * 0.3, y + 1.25, z, 0.28, 0.4, 0.057, bronze, wood, 0, -0.21)
      box(
        x + s * w * 0.3,
        y + 1.25,
        z + 0.032,
        0.23,
        0.34,
        0.015,
        s > 0 ? cream : 0xce9d66,
        plaster,
        0,
        -0.21,
      )
    }
    planter(x - w * 0.42, z, 0.53, y + 1.07)
  }
  wall(64.29, 132.99, 4.52, 0.22, terra, 0, 3.8, wood)
  for (let i = 0; i <= 5; i++) wall(62.05 + i * 0.89, 133.11, 0.012, 0.015, walnut)
  wall(64.29, 134.12, 4.53, 2.36, cream, 2.92, 0.88)
  for (let i = 0; i < 6; i++) rod(62.43 + i * 0.75, 2.904, 133.6, 0.075, 0.032, 0xffdb95, glow)
  for (const h of [1.1, 1.4]) box(64.29, h, 133.27, 3.51, 0.065, 0.37, walnut, wood)
  lettering(64.29, 2.06, 133.15, 2.8, 0.394, 0, 'DEVARANA SPA')
  counter(64.29, 134.85, 4.29)
  wall(66.58, 130.74, 0.19, 8.73)
  shelf(68.96, 126.56, 4.44)
  for (const z of [129, 131.46]) {
    wall(68.92, z, 2.75, 0.87, walnut, 0, 0.74, wood)
    wall(68.92, z, 2.76, 0.89, 0x89bac7, 0.74, 0.41, clear)
    box(68.92, 0.747, z, 2.68, 0.02, 0.83, silk)
    for (let j = 0; j < 10; j++)
      box(67.87 + j * 0.23, 0.862, z, 0.141, 0.21, 0.13, [ink, cream, terra][j % 3])
  }
  wall(68.96, 135.07, 4.63, 0.03, 0xb1d6e4, 0, 3.8, clear)
  for (let i = 0; i < 5; i++) wall(66.63 + 1.16 * i, 135.06, 0.054, 0.083, bronze, 0, 3.8, metal)
  wall(71.31, 130.64, 0.16, 8.98)
  wall(60, 138.51, 5.4, 0.18, terra)
  wall(68.77, 138.51, 6.65, 0.18, terra)
  wall(64.09, 138.51, 2.97, 0.21, walnut, 2.97, 0.83, wood)
  wall(61.68, 142.23, 0.24, 7.42, bronze)
  wall(66.46, 142.23, 0.24, 7.42, bronze)
  for (const k of [-1, 1]) {
    const x = 64.07 + k * 1.28
    planter(x + k * 0.82, 137.97, 1.13)
    box(x, 1.51, 139.04, 1.28, 2.95, 0.14, walnut, wood, k * 1.38)
    for (let j = 0; j < 14; j++)
      wall(x - 0.07 * k + j * 0.016, 138.53 + j * 0.08, 0.066, 0.041, oak, 0.22, 2.57, wood)
    seat(64.07 + k * 1.62, 142, -k * 1.56, 0.26)
  }
  wall(64.08, 138.68, 2.76, 0.48, bronze, 0, 0.13)
  wall(64.08, 142.39, 4.62, 6.98, 0x584438, 0, 0.26)
  counter(64.05, 144.66, 3.37, 0.26)
  wall(64.05, 145.74, 4.64, 0.19, terra, 0, 3.8, wood)
  lettering(64.05, 2.24, 145.63, 2.61, 0.34, 0, 'DEVARANA SPA')
  crystal(64.07, 3.59, 142, 0.71)
  rod(64.07, 0.55, 142, 0.56, 0.58, ink, wood)
  wall(68, 138.05, 1.22, 1.22, walnut, 0, 3.81, wood)
  panel(68, 1.87, 137.427, 1.13, 3.46, pi, treePanel, true)
  panel(67.38, 1.87, 138.05, 1.13, 3.46, -pi / 2, treePanel, true)
  planter(71.28, 137.98, 1.25)
  planter(74.98, 137.98, 1.25)
  wall(77.45, 138.5, 11.14, 0.22)
  panel(73.14, 1.91, 138.36, 2.12, 1.98, pi, (c) => {
    c.fillStyle = '#96391d'
    c.fillRect(0, 0, 768, 768)
    for (let i = 0; i < 64; i++) {
      c.fillStyle = ['#be6333', '#7b321d', '#a64421', '#cf8c4c'][i % 4]
      c.fillRect(i * 12, 386 + sin(i) * 150, 12, 122 + cos(i * 2) * 106)
    }
  })
  flush(scene, false)
  // Keep the two atrium openings real, including the underside of the landing.
  function mezzanine(y, a, b, c, d) {
    slab(57.35, 83, 109, c, y)
    slab(57.35, 83, d, 146, y)
    slab(57.35, a, c, d, y)
    slab(b, 83, c, d, y)
    rail(a, c, a, d, y)
    rail(a, c, b, c, y)
    rail(a, d, b, d, y)
    rail(b, c, b, c + 0.39, y)
    if (d > c + 3.25) rail(b, c + 3.25, b, d, y)
  }
  const second = rise,
    third = rise * 2
  mezzanine(second, 61, 70, 120, 125.84)
  mezzanine(third, 65, 74, 112, 115.65)
  box(70.17, third + 3.04, 127.5, 25.92, 0.22, 37.14, cream)
  function flight(x, z, y, escalator) {
    const angle = Math.atan2(rise, 9),
      length = Math.hypot(rise, 9),
      n = 26
    for (let j = 0; j < n; j++) {
      const X = x + (9 * (j + 0.5)) / n,
        H = y + (rise * (j + 1)) / n
      box(X, H - 0.102, z, 0.351, 0.203, 2.83, escalator ? 0x55565a : oak, escalator ? metal : wood)
      box(X - 0.168, H + 0.001, z, 0.026, 0.012, 2.83, escalator ? 0xf5c441 : gold, metal)
      if (escalator) for (const k of [-1, 1]) box(X, H + 0.003, z + k * 0.04, 0.35, 0.009, 0.021, 0xc9af65)
    }
    box(x + 4.5, y + rise / 2 - 0.22, z, length, 0.32, 2.87, walnut, wood, 0, 0, angle)
    for (const k of escalator ? [-1, 0, 1] : [-1, 1]) {
      const Z = z + 1.422 * k
      box(x + 4.5, y + rise / 2 + 0.57, Z, length, 0.91, 0.055, 0xb2e3e2, clear, 0, 0, angle)
      for (let j = 0; j <= 6; j++) rod(x + 1.5 * j, y + (rise * j) / 6 + 0.6, Z, 0.026, 1.05, bronze)
      for (const h of [0.12, 1.13])
        box(
          x + 4.5,
          y + rise / 2 + h,
          Z,
          length,
          0.079,
          0.108,
          escalator ? ink : bronze,
          escalator ? plaster : metal,
          0,
          0,
          angle,
        )
    }
  }
  flight(61, 121.82, 0, true)
  flight(65, 113.82, second, false)
  // The patisserie case is visible below the lobby's glass guard.
  lamps(58, 82, 109, 119.99)
  lamps(71, 82, 120, 130)
  for (const y of [0, second]) {
    for (const x of [60, 70, 77.5])
      for (const z of [119.15, 126.65]) {
        wall(x, z, 0.88, 0.87, 0xd3c6b8, y, 3.8)
        box(x, y + 3.695, z, 0.917, 0.088, 0.907, 0xff8753, glow)
        box(x, y + 0.082, z, 0.94, 0.143, 0.94, bronze, metal)
      }
    for (const z of [119.64, 125.99]) box(65.5, y + 3.736, z, 11.78, 0.072, 0.073, 0xff9260, glow)
  }
  box(65.5, second + 3.683, 122.85, 11.86, 0.162, 6.15, walnut, wood)
  for (let j = 0; j < 17; j++) box(60 + j * 0.69, second + 3.54, 122.85, 0.435, 0.157, 6.14, oak, wood)
  for (const z of [121.12, 124.42])
    for (let i = 0; i < 9; i++) rod(60 + i * 1.38, second + 3.454, z, 0.045, 0.023, 0xffd1a3, glow)
  for (let j = 0; j < 16; j++) {
    const a = (pi * j) / 8
    rod(65.8 + 1.36 * cos(a), 3.12, 124.48 + 0.91 * sin(a), 0.261, 0.45, 0xffd780, glow)
    rod(65.8 + 1.36 * cos(a), 5.68, 124.48 + 0.91 * sin(a), 0.007, 4.7, bronze)
  }
  function dining(x, z, y = 0, c = 0x869246) {
    rod(x, y + 0.36, z, 0.098, 0.71, ink)
    rod(x, y + 0.724, z, 0.585, 0.062, 0x926a45, wood)
    rod(x, y + 0.058, z, 0.295, 0.084, ink)
    for (const k of [-1, 1]) {
      rod(x + 0.351 * k, y + 0.77, z, 0.145, 0.018, silk, plaster)
      seat(x + 0.946 * k, z, (-k * pi) / 2, y, c, 0.706)
    }
  }
  for (const x of [65.7, 69.45, 73.38]) dining(x, 124.36)
  for (const x of [59.32, 63.2]) dining(x, 113.32, 0, 0xa29380)
  shelf(74.33, 109.32, 3.21)
  wall(77.39, 111.87, 6.12, 0.95, walnut, 0, 0.49, wood)
  wall(77.39, 111.87, 6.12, 0.95, 0x9ccee0, 0.48, 1.04, clear)
  for (const h of [0.46, 0.91, 1.41]) {
    box(77.39, h, 111.87, 6.17, 0.064, 0.98, ink)
    box(77.39, h + 0.036, 111.95, 6.04, 0.02, 0.75, 0xc2defe, glow)
  }
  for (let j = 0; j <= 3; j++) wall(74.36 + j * 2.02, 111.87, 0.067, 1.02, ink, 0.41, 1.08)
  for (let j = 0; j < 27; j++)
    for (let k = 0; k < 2; k++) {
      const x = 74.56 + j * 0.216,
        h = k * 0.45 + 0.517
      rod(x, h + 0.1, 112.14, 0.072, 0.2, [0xa03a28, 0x2a6e44, 0xf59336, cream, 0x632918][j % 5], plaster)
      rod(x, h + 0.219, 112.14, 0.046, 0.04, cream)
      part(sphere, x, h + 0.084, 111.79, 0.109, 0.081, 0.107, k ? 0xc78336 : 0xf2d4af)
    }
  wall(77.46, 111.98, 6.42, 0.35, walnut, 2.63, 0.78, wood)
  lettering(77.46, 3.01, 112.18, 3.74, 0.48, 0, 'DUSIT GOURMET')
  for (const z of [112.5, 120.16]) planter(58.13, z, 1.49)
  // 2F lounge, warm perimeter coves, reception and lift bank.
  facade(57.36, 109, 137, second)
  wall(57.36, 141.5, 0.19, 9, cream, second)
  wall(70.17, 146, 25.82, 0.22, cream, second)
  wall(83, 127.5, 0.23, 37, cream, second)
  wall(68.04, 109, 21.48, 0.2, cream, second)
  wall(82.15, 109, 1.71, 0.22, cream, second)
  lamps(58, 82, 116.1, 145, second)
  lamps(58, 64.9, 109, 116, second)
  lamps(74.4, 82, 109, 116, second)
  for (let i = 0; i < 8; i++) {
    const z = 119.68 + i * 0.812
    part(cushion, 60.16, second + 0.342, z, 0.8, 0.33, 0.81, 0xc5a477)
    part(cushion, 60.49, second + 0.618, z, 0.17, 0.71, 0.8, 0xcbaa81)
    box(60.16, second + 0.126, z, 0.78, 0.245, 0.8, walnut, wood)
  }
  for (const z of [117.5, 127.9, 134.79]) planter(58.24, z, 1.68, second)
  function lounge(x, z, y) {
    box(x, y + 0.013, z, 5.29, 0.025, 3.91, 0x394657)
    for (let i = 0; i < 15; i++)
      box(x + sin(i) * 0.4, y + 0.027, z + (i - 7) * 0.24, 3 + 0.99 * cos(i), 0.003, 0.038, 0x7f8885)
    seat(x, z - 1.33, 0, y, 0x7b834a, 2.57)
    for (const k of [-1, 1]) {
      seat(x + 1.91 * k, z, -1.47 * k, y, 0xc67343, 1.02)
      part(cushion, x + 0.61 * k, y + 0.251, z + 1.26, 0.91, 0.48, 0.73, 0x95a84d)
    }
    box(x, y + 0.22, z, 1.53, 0.43, 0.73, walnut, wood)
    box(x, y + 0.44, z, 1.6, 0.049, 0.76, 0xaf8c66, wood)
  }
  lounge(65.73, 129.37, second)
  lounge(64.21, 116.91, second)
  for (const z of [116.46, 129.68, 135.98]) planter(69.45, z, 1.45, second)
  counter(74.68, 119.65, 4.88, second)
  counter(79.99, 119.65, 4.88, second)
  wall(77.44, 117.88, 11, 0.22, 0xe1cdb1, second)
  panel(77.45, second + 2.03, 118.01, 10.77, 3.39, 0, (c) => {
    c.fillStyle = '#efdfc9'
    c.fillRect(0, 0, 768, 768)
    for (let j = 0; j < 3400; j++) {
      const x = j % 768,
        y = 145 + 370 * (j % 2) + 86 * cos(0.029 * x) + 41 * sin(0.063 * x) + 73 * sin(j * 4.8)
      c.fillStyle = ['#c18b62', '#936645', '#67493b', '#daa667', '#ffe0a5'][j % 5]
      c.fillRect(x, y, 4, 9)
    }
  })
  for (const x of [73.7, 75.68, 79.21, 81.1]) {
    box(x, second + 1.32, 119.64, 0.55, 0.35, 0.066, ink)
    rod(x, second + 1.136, 119.64, 0.026, 0.2, bronze)
  }
  for (let j = 0; j < 4; j++) {
    const z = 125.21 + j * 2.67
    wall(82.77, z, 0.31, 2.68, walnut, second, 3.8, wood)
    for (const k of [-1, 1]) wall(82.57, z + k * 0.444, 0.094, 0.87, 0x464344, second, 2.61, metal)
    box(82.49, second + 1.32, z + 1.08, 0.06, 0.335, 0.13, gold, metal)
    box(82.452, second + 1.32, z + 1.08, 0.027, 0.063, 0.07, 0xffba51, glow)
    box(82.55, second + 2.89, z, 0.083, 0.14, 0.27, ink)
    lettering(82.5, second + 2.89, z, 0.22, 0.112, -pi / 2, '2')
  }
  // Suspended brass pebbles over both flights and the cut-outs in the stair wall.
  wall(69.43, 111.81, 11.54, 0.21, 0xc7b292, second, 7.15)
  for (let j = 0; j < 5; j++) {
    box(69.43, second + 0.95 + 1.28 * j, 111.93, 9.75, 0.34, 0.05, bronze, wood)
    box(69.43, second + 1.13 + 1.28 * j, 111.98, 9.75, 0.032, 0.03, 0xffcd85, glow)
  }
  for (let j = 0; j < 30; j++) {
    const x = 65.29 + (j % 15) * 0.558,
      z = 115.317 + 0.18 * (j % 2),
      y = second + 0.52 + 0.257 * (j % 15) + 1.489 * Math.floor(j / 15)
    rod(x, (y + third + 2.89) / 2, z, 0.006, third + 2.89 - y, bronze)
    part(sphere, x, y, z, 0.26, 0.087, 0.145, gold, metal, j * 0.72, 0, 0.23 * cos(j))
  }
  flush(scene, false)
  // Upper restaurant threshold, beyond the brass stair.
  facade(57.36, 109, 134, third, 2.94)
  wall(57.36, 140, 0.21, 12, bronze, third, 2.95)
  for (const z of [109, 146]) wall(70.17, z, 25.82, 0.21, cream, third, 2.95)
  wall(83, 127.5, 0.23, 37, cream, third, 2.95)
  wall(79.61, 127.4, 0.19, 36.8, cream, third, 2.95)
  for (const [z, d] of [
    [117.22, 3.15],
    [125.48, 7.08],
    [133.48, 3.1],
  ]) {
    wall(74.11, z, 0.27, d, ink, third, 2.94, wood)
    for (let j = 0; j < 6; j++) {
      box(74.33, third + 0.25 + 0.487 * j, z, 0.38, 0.35, d, 0x5d4032, wood)
      if (j === 1 || j === 2) box(74.525, third + 0.074 + 0.487 * j, z, 0.04, 0.021, d, 0xffc485, glow)
    }
  }
  wall(65.69, 124.81, 16.77, 0.23, walnut, third, 2.94, wood)
  wall(65.69, 134.06, 16.77, 0.23, walnut, third, 2.94, wood)
  wall(65.69, 116.02, 16.77, 0.23, cream, third, 2.94)
  for (const z of [117.4, 123.28, 126.29, 132.89]) {
    for (const x of [59.57, 63.14, 66.75, 70.76]) dining(x, z, third, z > 125 ? 0x694b42 : 0x3e9b9b)
  }
  for (let i = 0; i < 6; i++) box(59 + i * 2.6, third + 2.81, 129.37, 0.26, 0.23, 9.02, walnut, wood)
  for (const x of [60.06, 64.67, 69.08]) {
    rod(x, third + 2.52, 129.31, 0.017, 0.78, ink)
    rod(x, third + 2.11, 129.31, 0.29, 0.22, 0xffde99, glow)
  }
  for (const x of [62.5, 67.5]) {
    wall(x, 118.19, 0.75, 0.96, oak, third, 2.94, wood)
    for (let j = 0; j < 7; j++) box(x, third + 0.24 + 0.38 * j, 118.69, 0.84, 0.076, 0.22, 0xffb65c, glow)
  }
  for (let j = 0; j < 5; j++) box(65.68, third + 0.46 + j * 0.541, 133.9, 16.62, 0.026, 0.082, 0xffaf55, glow)
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 7; j++)
      box(73.42 - 1.26 * i, third + 0.008, 116.58 + j * 1.23, 0.57, 0.013, 0.57, 0x525053)
  shelf(69, 115.98, 4.85, third)
  for (const z of [120.01, 130.36]) {
    planter(73.35, z + 1.63, 1.26, third)
    wall(73.98, z, 0.28, 3.12, walnut, third + 2.44, 0.48, wood)
    lettering(74.146, third + 2.67, z, 2.47, 0.379, pi / 2, z < 125 ? 'aqua' : 'ALFREDO’S')
    rod(74.98, third + 0.57, z + 1, 0.036, 1.1, bronze)
    box(74.98, third + 1.122, z + 1, 0.5, 0.051, 0.72, ink, wood, 0, 0, -0.39)
    box(74.99, third + 1.159, z + 1, 0.45, 0.015, 0.67, cream, plaster, 0, 0, -0.39)
  }
  box(76.97, third + 2.892, 124, 1.74, 0.06, 22, walnut, wood)
  for (const x of [75.99, 77.92]) box(x, third + 2.859, 124, 0.065, 0.04, 22, 0xff9780, glow)
  for (let i = 0; i < 19; i++)
    for (const x of [75.12, 78.82]) rod(x, third + 2.899, 111 + i * 1.69, 0.058, 0.03, 0xffdeb9, glow)
  box(79, third + 0.83, 129, 0.82, 0.12, 3.65, walnut, wood)
  for (const z of [127.52, 130.42]) wall(79, z, 0.64, 0.13, walnut, third, 0.84, wood)
  for (let i = 0; i < 8; i++) {
    const z = 127.56 + i * 0.393
    box(78.82, third + 0.914, z, 0.31, 0.014, 0.28, cream)
    wall(79.16, z, 0.055, 0.244, i % 3 ? gold : ink, third + 0.89, 0.33)
  }
  flush(scene, false)

  // The sheltered vehicle court passes under the 2F connection at 11:04.
  const drive = 0x666560
  wall(80, 94, 8, 30, drive, -1.35, 1.34)
  wall(80, 80, 9.32, 0.29, 0x42622c, 0, 6.21)
  for (let j = 0; j < 10; j++) planter(76.44 + j * 0.79, 80.37, 1.86 + cos(j))
  wall(80, 108.85, 8.19, 0.31, drive, -1.45, 1.44)
  wall(92.58, 108.88, 17.08, 0.34, drive, -1.54, 13.76)
  wall(99.81, 104.1, 0.34, 9.41, drive, -1.54, 13.76)
  for (const x of [75.86, 84.14]) {
    wall(x, 95.95, 0.3, 26.19, drive, -1.6, 10.13)
    for (let j = 0; j < 24; j++)
      for (let i = 0; i < 15; i++)
        box(
          x + (x < 80 ? 0.16 : -0.16),
          0.46 + j * 0.34,
          84 + i * 0.893,
          0.05,
          0.333,
          0.882,
          [0x737372, 0x757674, 0x686968][(i * 13 + j * 7 + i * j) % 3],
        )
  }
  function car(x, z, c) {
    part(cushion, x, 0.579, z, 1.93, 0.86, 4.57, c, metal)
    part(cushion, x, 1.15, z, 1.76, 0.839, 2.97, 0x27343b)
    part(cushion, x, 1.556, z, 1.74, 0.14, 2.69, c, metal)
    for (const k of [-1, 1]) {
      box(x + k * 0.686, 0.682, z + 2.305, 0.45, 0.17, 0.042, 0xffebe1, glow)
      box(x + k * 0.891, 1.211, z, 0.06, 0.62, 0.091, c, metal)
      for (const s of [-1, 1])
        part(pole, x + 0.92 * k, 0.36, z + 1.46 * s, 0.35, 0.18, 0.35, ink, plaster, 0, 0, pi / 2)
    }
    box(x, 0.532, z + 2.318, 0.934, 0.27, 0.062, ink)
  }
  car(78.1, 93.15, 0xada99e)
  for (let i = 0; i < 4; i++) wall(76.09, 91.6 + 0.91 * i, 0.09, 0.892, 0x263640, 0, 2.91, metal)
  box(76.11, 2.93, 93.05, 0.13, 0.16, 3.8, ink)
  for (let i = 0; i < 18; i++) box(80, 0.009, 82.23 + i * 0.83, 7.78, 0.014, 0.013, ink)
  wall(80, 88.37, 8.25, 9.1, oak, 8.19, 0.15, wood)
  for (let i = 0; i < 18; i++) box(80, 8.182, 84.1 + i * 0.51, 8, 0.031, 0.028, bronze)
  car(78.39, 85, 0x3e484e)
  car(81.51, 85, 0xadb4b8)
  for (let j = 0; j < 11; j++) planter(83.33, 89.12 + j * 1.427, 1.43 + 0.3 * cos(j))
  wall(80, 94.33, 8.4, 10, oak, 8.19, 0.19, wood)
  for (let j = 0; j < 10; j++) box(80, 8.171, 89.52 + 0.89 * j, 8.39, 0.055, 0.038, bronze)
  for (const x of [77.34, 82.66]) box(x, 8.11, 92.98, 0.073, 0.055, 6.68, silk, glow)
  wall(84.15, 97, 0.59, 3.13, cream, second + 3.02, 0.26)
  wall(80, 99.37, 8.11, 0.21, drive, second - 0.56, 0.42)
  for (const x of [79.36, 80.64]) wall(x, 108.88, 1.24, 0.046, 0x94adb3, second, 2.72, clear)
  for (const x of [78.7, 81.3]) wall(x, 108.88, 0.081, 0.094, bronze, second, 2.9, metal)
  wall(80, 108.88, 2.65, 0.092, bronze, second + 2.72, 0.34, wood)
  slab(78.5, 81.5, 95.5, 109, second, false)
  slab(81.5, 101.5, 95.5, 98.5, second, false)
  slab(101.5, 104.5, 4, 98.5, second, false)
  wall(78.5, 102.25, 0.23, 13.5, cream, second)
  wall(81.5, 103.75, 0.23, 10.5, cream, second)
  rail(78.55, 95.56, 84.26, 95.56, second)
  wall(92.79, 95.5, 17.4, 0.16, cream, second, 2.61)
  wall(92.99, 98.5, 23, 0.19, cream, second, 2.61)
  // High vents continue around the dogleg. The drive side stays open
  // below the slats so the lower door and the vehicle lane remain visible.
  for (const [cx, length, z] of [
    [92.79, 17.42, 95.5],
    [92.99, 23.02, 98.5],
  ]) {
    for (const h of [2.67, 2.804, 2.938]) box(cx, second + h, z, length, 0.074, 0.128, walnut, wood)
    const n = Math.ceil(length / 3.6)
    for (let j = 0; j <= n; j++) wall(cx + (j / n - 0.5) * length, z, 0.18, 0.22, cream, second, 3.09)
    const zRail = z + (z < 97 ? 0.156 : -0.156)
    box(cx, second + 0.935, zRail, length, 0.048, 0.052, 0x9c9993, metal)
    for (let j = 0; j < n; j++)
      box(cx + ((j + 0.5) / n - 0.5) * length, second + 0.876, zRail, 0.052, 0.126, 0.164, bronze, metal)
  }
  for (const k of [-1, 1]) {
    box(80 + k * 1.27, second + 0.935, 103.68, 0.046, 0.048, 9.98, 0xa59a8d, metal)
    for (let i = 0; i < 4; i++)
      box(80 + k * 1.33, second + 0.87, 99.76 + i * 2.78, 0.16, 0.12, 0.049, bronze, metal)
  }
  wall(104.32, 97.04, 0.19, 2.95, cream, second, 3.11)
  wall(101.52, 94.8, 0.15, 1.64, cream, second, 3.04)
  wall(104.46, 94.8, 0.15, 1.64, cream, second, 3.04)
  box(81.35, second + 2.857, 95.54, 5.79, 0.41, 0.22, oak, wood)
  {
    wall(104.2, 97.04, 0.056, 2.16, walnut, second + 1.17, 1.11, wood)
    lettering(104.15, second + 1.86, 97.04, 1.97, 0.206, -pi / 2, 'DUSIT PLACE')
    lettering(104.15, second + 1.51, 97.04, 1.86, 0.174, -pi / 2, '←    DUSIT BEACH')
  }
  box(80, second + 3.15, 102.21, 3.12, 0.21, 13.62, oak, wood)
  box(92.99, second + 3.15, 97, 23.02, 0.21, 3.14, oak, wood)
  for (let j = 0; j < 8; j++) box(81.4 + 2.98 * j, second + 3.031, 97, 2.36, 0.024, 0.091, silk, glow)
  for (let j = 0; j < 4; j++) box(80, second + 3.03, 99.91 + 2.5 * j, 0.082, 0.018, 1.85, silk, glow)
  planter(78.92, 97.49, 0.85, second)
  planter(80.92, 107.94, 1.23, second)
  wall(103, 97.01, 3.06, 3.11, oak, second + 3.04, 0.22, wood)
  for (let j = 0; j < 19; j++) {
    const z = 6.41 + j * 4.816
    wall(103, z, 3.21, 4.82, oak, second + 3.04, 0.224, wood)
    wall(101.52, z, 0.17, 4.82, cream, second, 0.91)
    wall(104.48, z, 0.17, 4.82, cream, second, 2.41)
    box(103, second + 3.028, z, 0.118, 0.02, 3.4, 0xfff6e1, glow)
    for (const x of [101.52, 104.48]) {
      wall(x, z - 2.39, 0.25, 0.24, cream, second, 3.09)
      box(x + (x < 103 ? 0.14 : -0.14), second + 0.95, z, 0.048, 0.05, 4.82, 0xa6a19b, metal)
    }
    for (let i = 0; i < 10; i++) box(101.52, second + 1.021 + i * 0.212, z, 0.082, 0.116, 4.83, walnut, wood)
    for (let i = 0; i < 3; i++) box(104.48, second + 2.531 + i * 0.212, z, 0.082, 0.116, 4.83, walnut, wood)
    box(103, second + 0.005, z - 2.39, 2.87, 0.012, 0.182, bronze)
    if (j % 3 === 0) wall(103, z, 2.4, 1.24, 0x867463, -5.9, 10)
  }
  flush(scene, false)
  // Dusit Beach: retail arcade, curved lights, reception, Palm Café and stone terrace.
  const deck = 2.49
  slab(61.55, 106, -5, 4, second, false)
  slab(61.55, 82, 4, 26, deck, false)
  box(83.8, second + 3.41, -0.5, 44.65, 0.24, 9.21, cream)
  box(71.77, deck + 3.91, 15, 20.46, 0.22, 22.08, cream)
  wall(83.74, -4.81, 44.61, 0.22, cream, second, 3.43)
  wall(106, -0.5, 0.24, 9, cream, second, 3.43)
  wall(91.74, 4, 19.5, 0.22, cream, second, 3.43)
  wall(105.24, 4, 1.52, 0.22, cream, second, 3.43)
  wall(61.55, -0.5, 0.24, 9, cream, second, 3.43)
  wall(82, 15, 0.24, 22, cream, deck)
  wall(71.78, 26, 20.48, 0.22, cream, deck)
  for (const [x, w] of [
    [65.76, 8.42],
    [77.79, 8.42],
  ])
    wall(x, 4, w, 0.19, cream, deck, 5.25)
  for (let i = 0; i < 12; i++)
    wall(
      71.78,
      4.15 + i * 0.34,
      3.65,
      0.352,
      0xe0cfb7,
      deck - 0.035,
      ((second - deck) * (12 - i)) / 12 + 0.035,
    )
  for (const x of [69.96, 73.6]) wall(x, 6, 0.18, 4, walnut, deck, 3.53, wood)
  facade(61.55, 4, 19.73, deck)
  facade(61.55, 22.28, 26, deck)
  box(61.55, deck + 3.2, 21, 0.24, 1.23, 2.6, bronze, metal)
  box(60.57, deck - 0.091, 21, 2.15, 0.182, 3.05, cream, floor)
  box(61.75, deck + 0.015, 21, 1.31, 0.024, 2.26, ink)
  for (const z of [19.72, 22.28]) {
    wall(61.55, z, 0.136, 0.094, bronze, deck, 3.3, metal)
    planter(60.09, z, 1.26, deck)
  }
  for (let i = 0; i < 5; i++) {
    const x = 84.58 + i * 4.48
    wall(x, -4.41, 4.11, 0.221, walnut, second, 3.24, wood)
    shelf(x, -4.18, 3.91, second)
    wall(x, -3.05, 4.16, 0.036, 0x9dc4da, second, 2.85, clear)
    wall(x - 2.12, -3.73, 0.38, 2.44, bronze, second, 3.34, wood)
    box(x, second + 3.03, -3.06, 3.94, 0.29, 0.11, 0xffebc8, glow)
  }
  for (let j = 0; j < 26; j++) {
    const a = (j - 12.5) * 0.053,
      x = 74.39 + sin(a) * 10,
      z = -10.51 + cos(a) * 10
    box(x, second + 2.71, z, 0.56, 1.17, 0.34, 0xe8ebed, plaster, a)
    for (let k = 0; k < 3; k++)
      part(
        sphere,
        x + 0.18 * sin(a),
        second + 2.28 + 0.41 * k,
        z + 0.185 * cos(a),
        0.067,
        0.061,
        0.068,
        silk,
        glow,
      )
    if (j % 7 === 0) rod(x, second + 1.06, z, 0.184, 2.16, oak, wood)
  }
  for (const x of [65, 70, 75, 80, 85, 90, 95, 100, 105])
    for (const z of [-2, 1.56]) rod(x, second + 3.28, z, 0.089, 0.029, 0xffe6c9, glow)
  planter(79.66, 3.18, 1.26, second)
  planter(100.74, 3.3, 1.34, second)
  counter(65.61, 6.69, 6.22, deck)
  wall(65.58, 4.23, 6.97, 0.15, walnut, deck, 3.7, wood)
  lettering(65.52, deck + 2.07, 4.328, 4.9, 0.56, 0, 'DUSIT BEACH RESORT')
  lamps(62, 82, 5, 26, deck)
  for (const x of [63.77, 69.35, 75.44])
    for (const z of [10.25, 17.5]) {
      wall(x, z, 0.66, 0.68, oak, deck, 3.8, wood)
      box(x, deck + 3.52, z, 1.061, 0.19, 0.99, bronze)
      box(x, deck + 0.16, z, 0.79, 0.32, 0.82, walnut, wood)
    }
  lounge(66.41, 13.68, deck)
  lounge(76.59, 12.76, deck)
  for (const x of [65.68, 71.62, 75.95]) dining(x, 23.88, deck, 0xa5774c)
  for (let i = 0; i < 4; i++) {
    const z = 21.11 + i * 1.13
    wall(81.49, z, 0.112, 1.1, walnut, deck, 2.82, wood)
    for (let j = 0; j < 36; j++) box(81.41, deck + 0.13 + j * 0.071, z, 0.054, 0.041, 1.04, 0x472a1c, wood)
  }
  wall(81.44, 22.81, 0.26, 4.59, bronze, deck + 2.81, 0.72)
  lettering(81.291, deck + 3.15, 22.81, 3.09, 0.47, -pi / 2, 'PALM CAFÉ')
  for (const z of [19.89, 25.24]) planter(80.86, z, 1.07, deck)
  // Shallow curved reception island, model sailboat and timber canopy.
  for (let j = 0; j < 18; j++) {
    const a = (j - 8.5) * 0.16,
      x = 74.37 + 2.51 * sin(a),
      z = -2.51 + 1.26 * cos(a)
    box(x, second + 0.459, z, 0.43, 0.91, 0.228, oak, wood, a * 0.67)
    box(x, second + 0.94, z, 0.51, 0.08, 0.47, cream, metal, a * 0.67)
  }
  part(sphere, 74.42, second + 1.047, -2.31, 1.41, 0.25, 0.348, 0x894728, wood)
  rod(74.52, second + 1.973, -2.31, 0.025, 1.98, gold)
  for (const k of [-1, 1]) {
    const sail = new T.BufferGeometry()
    sail.setAttribute(
      'position',
      new T.Float32BufferAttribute([0, 0, 0, 1.18 * k, 0.126, 0, 0.02 * k, k < 0 ? 1.68 : 1.47, 0], 3),
    )
    sail.computeVertexNormals()
    part(sail, 74.52 + k * 0.039, second + 1.31, -2.28, 1, 1, 1, silk, leaves)
  }
  for (const x of [66.78, 81.48]) {
    planter(x, 1.08, 1.09, second)
    rod(x, second + 1.72, -2, 0.49, 3.42, oak, wood)
  }
  for (let i = 0; i < 4; i++) {
    const x = 86.48 + i * 4.21
    box(x, second + 1.86, 3.87, 2.84, 2.6, 0.084, walnut, wood)
    panel(x, second + 1.87, 3.78, 2.68, 2.43, pi, (c) => {
      c.fillStyle = ['#20353c', '#815635', '#2b5561', '#53463a'][i]
      c.fillRect(0, 0, 768, 768)
      c.fillStyle = '#dfc8a0'
      c.font = '44px Georgia'
      c.textAlign = 'center'
      c.fillText(['T U M O N', 'G U A M', 'D U S I T', 'P L A C E'][i], 384, 180)
      for (let k = 0; k < 34; k++) {
        c.strokeStyle = '#d7b686'
        c.beginPath()
        for (let j = 0; j <= 768; j += 9) c.lineTo(j, 311 + k * 15 + 61 * sin(j / 128 + i + k * 0.14))
        c.stroke()
      }
    })
    planter(x + 1.77, 3.36, 0.91, second)
  }
  for (let i = 0; i < 2; i++) box(93.74, second + 0.004, 0.95 + 1.62 * i, 24, 0.01, 0.093, walnut, wood)
  for (const z of [6.33, 9.48, 12.53, 15.61, 18.71, 21.88, 24.56]) {
    box(71.6, deck + 3.732, z, 4.49, 0.115, 1.69, walnut, wood)
    for (let i = 0; i < 12; i++) box(71.6, deck + 3.64, z - 0.771 + i * 0.14, 4.46, 0.119, 0.088, oak, wood)
    for (const x of [70, 73.16]) rod(x, deck + 3.58, z, 0.078, 0.021, silk, glow)
  }
  for (const x of [70.07, 73.48]) box(x, deck + 1.83, 6.09, 0.063, 0.069, 4.55, gold, metal, 0, 0.42)
  // The roller shade, art, and table seen in the spa return view.
  for (const x of [74.72, 78.33, 81.68]) {
    wall(x, 138.317, 2.8, 0.101, 0x984529, 0.61, 2.23, wood)
    for (let i = 0; i < 21; i++)
      box(
        x - 1.24 + 0.12 * i,
        1.72 + 0.42 * sin(i * 0.445 + x),
        138.235,
        0.048,
        0.561 + 0.29 * cos(i),
        0.035,
        gold,
        metal,
      )
  }
  for (let i = 0; i < 3; i++) {
    const x = 75.21 + i * 2.68
    wall(x, 126.5, 2.36, 0.28, walnut, 0, 3.7, wood)
    box(x, 2.12, 126.34, 1.98, 1.38, 0.082, 0x604334)
    for (let j = 0; j < 13; j++)
      box(x + (j - 6) * 0.12, 2.12, 126.28, 0.077, 0.87 + 0.34 * cos(j + i), 0.062, oak, wood)
  }
  for (const x of [72.37, 81.74]) planter(x, 110.29, 1.24)
  for (const z of [112.92, 115.08, 117.54]) seat(81.97, z, -pi / 2, 0, 0xa6845a, 1.47)
  // Yellow and rose ceiling coves and stone piers.
  for (const y of [0, second]) {
    for (const x of [60, 70, 77.5])
      for (const z of [119.15, 126.65]) {
        for (let j = 1; j < 7; j++) box(x, y + 0.54 * j, z, 0.884, 0.009, 0.875, 0x937d69)
        for (const k of [-1, 1]) rod(x + 0.47 * k, y + 0.097, z + 0.439, 0.052, 0.054, 0xffc25e, glow)
      }
  }
  for (const z of [119.51, 126.08]) box(65.41, second + 3.532, z, 11.79, 0.077, 0.056, 0xff8760, glow)
  for (const x of [60.07, 70.63]) box(x, second + 3.52, 122.8, 0.037, 0.069, 6.48, 0xff996a, glow)
  for (let i = 0; i < 6; i++) {
    const X = 72.87 + i * 1.67
    rod(X, second + 0.512, 121.09, 0.037, 1.03, gold)
    rod(X, second + 0.034, 121.09, 0.226, 0.063, bronze)
    part(sphere, X, second + 1.03, 121.09, 0.072, 0.072, 0.072, gold, metal)
    if (i === 2 || i === 5) continue
    for (let j = 0; j < 10; j++)
      box(
        X + (j + 0.5) * 0.167,
        second + 0.99 - 0.213 * sin((pi * (j + 0.5)) / 10),
        121.09,
        0.181,
        0.027,
        0.031,
        0x742f2a,
        plaster,
        0,
        0,
        -0.38 * cos((pi * j) / 10),
      )
  }
  // Lobby return: repeat the vent strips and perimeter light under the beams.
  for (const z of [111.26, 127.67, 134.34, 140.32]) {
    for (const x of [61.43, 73.09, 79]) {
      for (let i = 0; i < 3; i++) box(x, second + 3.779, z + i * 0.072, 4.78, 0.032, 0.043, bronze)
    }
  }
  for (const x of [59.65, 65.93, 72.57, 79.28]) {
    wall(x, 139.31, 0.91, 0.91, 0xcdb79d, second)
    box(x, second + 3.625, 139.31, 0.974, 0.089, 0.968, 0xff8244, glow)
    wall(x, 140.25, 1.6, 0.28, walnut, second, 0.38, wood)
    seat(x, 140.29, 0, second, 0xcab998, 1.87)
  }
  for (const x of [62.66, 69.19, 75.44, 80.68]) {
    wall(x, 145.77, 4.07, 0.16, 0x7d543d, second + 0.36, 2.93, wood)
    panel(x, second + 1.82, 145.66, 3.86, 2.71, pi, treePanel, true)
    planter(x - 2.34, 145.14, 1.37, second)
  }
  // Guest-service station on the quieter side of the lounge.
  counter(63.61, 135.92, 4.32, second)
  for (const z of [130.13, 133.33, 136.5]) {
    seat(58.94, z, 1.57, second, 0xdfd5be, 1.13)
    rod(58.92, second + 0.26, z + 1.28, 0.29, 0.54, bronze, wood)
    rod(58.92, second + 0.52, z + 1.28, 0.41, 0.045, cream)
  }
  // Open the café service wall to the drop-off court. Continue the
  // mullions and expose the same parked vehicles to both levels.
  for (let j = 0; j <= 5; j++) wall(76 + j * 1.34, 109, 0.058, 0.12, bronze, 0, 3.8, metal)
  wall(79.35, 109, 6.66, 0.03, 0x93b8cd, 0, 3.79, clear)
  for (const h of [0.1, 2.67, 3.71]) box(79.35, h, 109, 6.71, 0.084, 0.1, bronze, metal)
  for (const x of [78.29, 78.61]) rod(x, 1.26, 109.13, 0.029, 0.94, 0xcebb97)
  // Concealed shelving lights and the backlit café menu.
  for (let i = 0; i < 3; i++) {
    const x = 75.63 + i * 1.75
    panel(x, 2.083, 110.18, 1.674, 0.83, 0, (c) => {
      c.fillStyle = '#281c17'
      c.fillRect(0, 0, 768, 768)
      c.fillStyle = '#f2c990'
      c.font = '53px Georgia'
      c.textAlign = 'center'
      c.fillText(['Coffee', 'Pâtisserie', 'Tea'][i], 384, 94)
      for (let j = 0; j < 10; j++) {
        c.fillStyle = j % 3 ? '#faeedc' : '#ba8a54'
        c.fillRect(61 + 366 * (j % 2), 157 + 85 * Math.floor(j / 2), 145 + 43 * cos(j), 6)
        c.fillRect(296 + 366 * (j % 2), 157 + 85 * Math.floor(j / 2), 39, 6)
      }
    })
  }
  for (const z of [111.81, 117.22, 123.21]) {
    box(69.4, 3.686, z, 5.5, 0.129, 1.68, walnut, wood)
    for (let i = 0; i < 10; i++) box(69.4, 3.567, z - 0.77 + i * 0.17, 5.39, 0.121, 0.1, oak, wood)
  }
  for (const x of [66.79, 69.91]) planter(x, 110.61, 1.44)
  for (let i = 0; i < 4; i++) {
    const x = 59.6 + i * 3.98
    wall(x, 109.13, 3.63, 0.19, walnut, 0, 3.76, wood)
    for (let j = 0; j < 11; j++) wall(x - 1.51 + j * 0.3, 109.281, 0.046, 0.132, oak, 0.06, 3.55, wood)
    box(x, 2.95, 109.42, 3.4, 0.042, 0.083, 0xffbd6d, glow)
  }
  // Warm display niches and slender louvres at the two spa entrances.
  for (let i = 0; i < 4; i++) {
    const z = 128.06 + i * 1.79
    wall(66.74, z, 0.16, 1.64, oak, 0.32, 2.66, wood)
    for (let j = 0; j < 5; j++) {
      box(66.94, 0.423 + j * 0.54, z, 0.46, 0.046, 1.62, walnut, wood)
      box(66.91, 0.895 + j * 0.54, z, 0.035, 0.038, 1.58, 0xffc178, glow)
      for (const k of [-1, 0, 1]) rod(66.95, 0.56 + j * 0.54, z + k * 0.39, 0.086, 0.227, k ? cream : bronze)
    }
  }
  for (const x of [61.6, 66.53])
    for (let j = 0; j < 8; j++) wall(x + j * 0.096, 138.362, 0.064, 0.093, walnut, 0, 3.6, wood)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4
    part(
      sphere,
      62.51 + sin(a) * 0.134,
      1.887 + cos(i * 0.87) * 0.108,
      134.85 + cos(a) * 0.141,
      0.083,
      0.036,
      0.061,
      0xf596a6,
      plaster,
      a,
      0.52,
    )
  }
  // Extend the back of the spa hall to a finished stone return.
  wall(79.96, 136.52, 5.91, 0.148, bronze, 2.97, 0.8, wood)
  for (const z of [126.5, 134.5]) planter(82.06, z, 1.02)
  flush(scene, false)
  const polish = floorReflections(scene, scene.children.slice(first), floor, base, rise, u)
  return (renderer, camera) => {
    const { x, y, z } = camera.position
    polish(renderer, camera)
    const slide =
      1.12 * (1 - T.MathUtils.smoothstep(Math.hypot(x - 57.23, z - 136.65, y - base - 1.64), 0.76, 2.39))
    for (const [leaf, k] of doors) leaf.position.z = k * slide
  }
}
