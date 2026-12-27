import * as T from './three.module.min.js'
// The Plaza, lobby level. Sequence 16:54–17:38, before the North shops.
import { arcade, checkin, plaza as p } from './hotel-route.js'

const { PI: pi, cos, sin } = Math
const y = checkin.hall,
  ink = 0x211b1d,
  cream = 0xefe6ce,
  walnut = 0x553121,
  oak = 0xb37945,
  nickel = 0xbcbfc4,
  lamp = 0xffedcf,
  dark = 0x342126

export function plazaFork(h, spot) {
  const { wall, slab, frame, flight, rail, box, metal, wood, stone, glow } = h
  const {
    head,
    foot,
    axis,
    edge,
    wall: side,
    pier: [px, pz],
  } = p
  // Cut both the tile slab and the deep backing. Leave the return at
  // the bottom open across both belts so a pedestrian can change lanes.
  for (const [a, b, c, d] of [
    [45.8, head, -22.44, -4.95],
    [head, 82, -22.44, edge],
    [head, 82, side, -4.95],
  ]) {
    slab(a, b, c, d, y, false)
    wall((a + b) / 2, (c + d) / 2, b - a, d - c, 0x867769, -2, y + 1.76, stone)
  }
  slab(head, 82, edge, side, 0, false)
  frame(foot, 0, axis, pi)
  flight(0, 0, 0, true, y, foot - head)
  frame(0, 0, 0)
  rail(head, edge, 82, edge, y)
  box((head + 82) / 2, y + 1.088, edge, 82 - head, 0.065, 0.075, walnut, wood)
  wall(81.94, axis, 0.13, 3.27, cream, 2.55, 3.87)
  wall(81.84, axis, 0.12, 3.18, walnut, 2.58, 2.72, wood)
  box(81.76, 2.53, axis, 0.08, 0.065, 2.95, lamp, glow)
  h.u.roomLights.add(81.52, 2.36, axis, 1.75)
  wall((head + 82) / 2, side + 0.06, 82 - head, 0.114, cream, 0, y)
  wall(79.57, side + 0.06, 4.82, 0.114, cream, y, 3.43)
  rail(head, side, 77.14, side, y)
  wall(px, pz, 0.59, 0.54, oak, y, 3.46, wood)
  for (const a of [0.07, 1.1, 2.41, 3.41]) box(px, y + a, pz, 0.618, a < 0.1 ? 0.14 : 0.028, 0.57, ink, metal)
  for (const z of [-13.89, -16.38]) {
    box(78.77, y + 0.004, z, 6.45, 0.009, 0.298, walnut, stone)
    for (const k of [-1, 1]) box(78.77, y + 0.005, z + k * 0.186, 6.45, 0.01, 0.064, 0x937655, stone)
  }
  directory(h)
  rockShop(h, spot)
  street(h, spot)
  boutiques(h, spot)
}

function directory(h) {
  const { box, wall, panel, metal, wood, planter } = h
  const x = 79.06,
    z = -18.23,
    r = 0.96
  wall(78.17, -20.26, 0.14, 4.1, cream, y, 3.46)
  wall(80.5, z + r - 0.07, 2.9, 0.14, cream, y, 3.46)
  box(80.5, y + 0.066, z + r + 0.01, 2.92, 0.132, 0.046, dark, wood)
  box(78.09, y + 0.066, -20.26, 0.043, 0.132, 4.1, dark, wood)
  for (let i = 0; i < 14; i++) {
    const a = ((i + 0.5) * pi) / 28
    for (const [R, H, t, c] of [
      [r - 0.066, 3.46, 0.14, cream],
      [r + 0.007, 0.13, 0.04, dark],
    ])
      box(x - R * cos(a), y + H / 2, z + R * sin(a), 0.113, H, t, c, h.plaster, a - pi / 2)
  }
  planter(...p.pot, 1.34, y, 2)
  wall(81.51, -17.22, 0.78, 0.08, walnut, y, 2.34, wood)
  box(81.26, y + 1, -17.155, 0.054, 0.25, 0.073, nickel, metal)
  // Two separate standoff panels. Only include landmarks legible in
  // the reference, without inventing a current tenant directory.
  const columns = [
    [
      ['AQUARIUM', 'Aquarium of Guam', 'South', 'Dusit Thani', 'Dining', 'Aqua', 'Sea Grill'],
      ['HOTEL', 'Dusit Thani', 'Lobby Lounge', 'Gourmet', 'Spa', 'Devarana Spa'],
    ],
    [
      ['FASHION', 'Balenciaga', 'Coach', 'Gucci', 'Paul Smith', 'Shops', 'ABC Stores', 'Hard Rock'],
      ['DINING', 'Hard Rock Cafe', 'Honolulu Coffee', 'Hotel', 'Dusit Beach', 'Palm Cafe'],
    ],
  ]
  columns.forEach((cols, i) => {
    const X = 79.46 + i * 0.961
    box(X, y + 1.42, -17.234, 0.858, 1.61, 0.049, nickel, metal)
    panel(X, y + 1.42, -17.203, 0.85, 1.6, 0, (c) => {
      c.scale(1, 0.85 / 1.6)
      c.fillStyle = '#f6f3e9'
      c.fillRect(0, 0, 768, 1450)
      c.fillStyle = '#272325'
      c.textAlign = 'center'
      c.font = '58px Georgia'
      c.fillText('THE PLAZA', 384, 108)
      c.font = 'bold 82px sans-serif'
      c.fillText(i ? '↗' : '↖', i ? 677 : 90, 119)
      c.fillStyle = i ? '#9caebe' : '#b6c871'
      const bx = i ? 563 : 195
      c.beginPath()
      c.arc(bx, 557, 144, 0, pi * 2)
      c.fill()
      c.fillStyle = '#251f1f'
      c.font = '166px Georgia'
      c.fillText(i ? 'B' : 'A', bx, 613)
      c.font = '42px Georgia'
      c.fillText('D I R E C T O R Y', 384, 1370)
      c.textAlign = 'left'
      cols.forEach((list, k) =>
        list.forEach((str, j) => {
          c.font = j ? '34px Arial' : 'bold 38px Arial'
          c.fillText(str, k ? 404 : 53, (i === k ? 842 : 231) + 54 * j, 315)
        }),
      )
    })
    for (const dx of [-0.381, 0.381])
      for (const a of [0.684, 1.42, 2.156]) box(X + dx, y + a, -17.19, 0.026, 0.026, 0.021, ink, metal)
  })
}

function rockShop(h, spot) {
  const { box, wall, panel, rod, wood, metal, cloth, glow, stone, lettering } = h
  const [[a, b], [c, d]] = p.portal
  const angle = -Math.atan2(d - b, c - a),
    width = Math.hypot(d - b, c - a)
  // Splayed entrance. +u points from the sign pier to the glass exit.
  const bay = (u, v, n, w, t, l, col, m) =>
    box(
      a + u * cos(angle) + n * sin(angle),
      y + v,
      b - u * sin(angle) + n * cos(angle),
      w,
      t,
      l,
      col,
      m,
      angle,
    )
  wall((c + 82) / 2, d - 0.064, 82 - c, 0.13, oak, y, 3.46, wood)
  for (const u of [0.12, width - 0.12]) bay(u, 1.36, 0, 0.237, 2.72, 0.286, oak, wood)
  bay(width / 2, 3, 0, width, 0.92, 0.34, oak, wood)
  bay(width / 2, 2.55, 0.18, width, 0.067, 0.058, ink, metal)
  bay(width / 2, 2.406, 0.15, 0.35, 0.18, 0.051, 0x89140d)
  lettering(
    (a + c) / 2 + 0.19 * sin(angle),
    y + 2.406,
    (b + d) / 2 + 0.19 * cos(angle),
    0.28,
    0.137,
    angle,
    'EXIT',
    '#fff4da',
  )
  for (let i = 0; i < 18; i++) {
    const z = -9.965 + i * 0.164
    const start = a + (Math.max(0, z - b) * (c - a)) / (d - b)
    box((start + 81.9) / 2, y + 0.011, z, 81.9 - start, 0.019, 0.162, i % 3 ? oak : 0xcc9256, wood)
  }
  const wedge = new T.RingGeometry(0.385, 1.022, 7, 1, 0, pi / 6 - 0.008).rotateX(-pi / 2)
  rod(78.426, y + 0.026, -8.012, 1.078, 0.009, dark, stone)
  for (let i = 0; i < 12; i++)
    h.part(wedge, 78.426, y + 0.035, -8.012, 1, 1, 1, i % 2 ? 0xd2b181 : 0x994f38, stone, (i * pi) / 6)
  rod(78.426, y + 0.038, -8.012, 0.41, 0.018, walnut, stone)
  rod(78.46, y + 3.19, -8.16, 1.89, 0.24, 0xd6ae76)
  for (const x of [79.93, 81.16]) {
    box(x, y + 2.96, -8.59, 0.045, 0.059, 2.43, ink, metal)
    for (const z of [-9.52, -8.57, -7.66]) spot(x, z, 1.45, 0.57)
  }
  // Logo and video above a narrow rack on the shared return wall.
  wall(77.41, -9.68, 0.61, 0.746, oak, y, 3.28, wood)
  box(77.071, y + 1.75, -9.653, 0.074, 0.5, 0.72, ink, metal)
  panel(
    77.026,
    y + 1.75,
    -9.653,
    0.68,
    0.452,
    -pi / 2,
    (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 498, 750)
      g.addColorStop(0, '#1a2145')
      g.addColorStop(0.63, '#345a99')
      g.addColorStop(1, '#b277a7')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 768, 768)
      ctx.fillStyle = 'white'
      ctx.textAlign = 'center'
      ctx.font = '72px Georgia'
      ctx.fillText('G U A M', 384, 408)
    },
    true,
  )
  const logo = (ctx) => {
    ctx.strokeStyle = '#ff542b'
    ctx.lineWidth = 25
    ctx.shadowBlur = 41
    ctx.shadowColor = '#ff1705'
    ctx.beginPath()
    ctx.arc(384, 384, 293, 0, 2 * pi)
    ctx.stroke()
    ctx.fillStyle = '#761d10'
    ctx.fillRect(14, 279, 740, 184)
    ctx.fillStyle = '#fff2ad'
    ctx.textAlign = 'center'
    ctx.font = 'italic bold 165px Georgia'
    ctx.fillText('Hard Rock', 384, 427, 750)
    ctx.font = 'bold 63px Georgia'
    ctx.fillText('CAFE', 384, 535)
  }
  panel(77.03, y + 2.49, -9.65, 0.976, 0.82, -pi / 2, logo, true)
  box(78.13, y + 2.27, -10.079, 1.37, 1.18, 0.075, walnut, wood)
  // The curved neon is on the head pier only. On the return use
  // a framed print so it doesn't read as a second storefront.
  panel(78.13, y + 2.27, -10.124, 1.26, 1.045, pi, (ctx) => {
    ctx.fillStyle = '#271c23'
    ctx.fillRect(0, 0, 768, 768)
    ctx.fillStyle = '#ae3623'
    ctx.beginPath()
    ctx.arc(336, 393, 280, 0, pi * 2)
    ctx.fill()
    ctx.fillStyle = '#f6c886'
    ctx.font = 'bold 104px Georgia'
    ctx.fillText('GUAM', 44, 382)
    ctx.translate(513, 503)
    ctx.rotate(0.32)
    ctx.fillStyle = '#eca543'
    ctx.fillRect(-22, -450, 44, 455)
    for (const [v, w] of [
      [-94, 92],
      [37, 111],
    ]) {
      ctx.beginPath()
      ctx.arc(0, v, w, 0, pi * 2)
      ctx.fill()
    }
    ctx.fillStyle = '#362534'
    ctx.beginPath()
    ctx.arc(0, -59, 39, 0, pi * 2)
    ctx.fill()
  })
  h.u.roomLights.add(76.87, y + 2.64, -9.67, 1.24)
  for (let i = 0; i < 5; i++) {
    box(77.017, y + 0.19 + i * 0.225, -9.666, 0.194, 0.029, 0.7, walnut, wood)
    for (let j = 0; j < 4; j++)
      box(
        77.003,
        y + 0.291 + i * 0.225,
        -9.91 + j * 0.164,
        0.082,
        0.17,
        0.14,
        [dark, ink, 0x6c4740][(i + j) % 3],
        cloth,
      )
  }
  const shirt = (x, v, z, col) => {
    box(x, y + v, z, 0.113, 0.485, 0.316, col, cloth)
    for (const k of [-1, 1]) box(x, y + v + 0.129, z + k * 0.19, 0.109, 0.197, 0.121, col, cloth, 0, k * 0.4)
    box(x - 0.061, y + v + 0.053, z, 0.014, 0.071, 0.159, col === ink ? cream : walnut, cloth)
  }
  wall(81.51, -8.5, 0.51, 2.74, walnut, y, 0.85, wood)
  for (let i = 0; i < 5; i++) {
    const z = -9.62 + i * 0.54
    shirt(81.45, 1.94, z, [cream, ink, 0xb93629, cream, ink][i])
    for (let j = 0; j < 5; j++)
      box(81.52, y + 0.88 + 0.053 * j, z, 0.383, 0.052, 0.436, j % 2 ? cream : ink, cloth)
  }
  for (const z of [-9.42, -8.85, -8.25]) {
    rod(81.47, y + 1.56, z, 0.014, 0.26, nickel, metal)
    box(81.35, y + 1.43, z, 0.447, 0.037, 0.52, oak, wood)
  }
  // Side shelves follow the uninterrupted wall against the well.
  wall(79.6, -9.829, 3.89, 0.24, walnut, y, 0.76, wood)
  for (const H of [0.8, 1.19, 1.58, 2.34]) {
    box(79.6, y + H, -9.792, 3.89, 0.041, 0.346, oak, wood)
    box(79.6, y + H - 0.031, -9.654, 3.82, 0.019, 0.019, lamp, glow)
    if (H > 1.5) continue
    for (let k = 0; k < 10; k++)
      for (let j = 0; j < 4; j++)
        box(
          77.89 + k * 0.376,
          y + H + 0.057 + j * 0.064,
          -9.78,
          0.323,
          0.058,
          0.31,
          [cream, 0xad4845, 0x334362, ink][(k + j) % 4],
          cloth,
        )
  }
  for (let j = 0; j < 7; j++) {
    const x = 78.15 + j * 0.49
    box(x, y + 1.937, -9.85, 0.325, 0.521, 0.098, j % 2 ? cream : ink, cloth)
    for (const k of [-1, 1])
      box(x + k * 0.184, y + 2.073, -9.85, 0.11, 0.197, 0.093, j % 2 ? cream : ink, cloth, 0, 0, k * 0.4)
    box(x, y + 1.968, -9.792, 0.158, 0.087, 0.015, oak, cloth)
  }
  for (const z of [-9.26, -7.61]) {
    box(80.37, y + 0.07, z, 0.66, 0.068, 0.46, ink, metal)
    rod(80.37, y + 0.81, z, 0.023, 1.55, nickel, metal)
    box(80.37, y + 1.58, z, 0.86, 0.03, 0.034, nickel, metal)
    for (let i = 0; i < 7; i++) shirt(80.03 + i * 0.104, 1.293, z, i === 4 ? ink : cream)
  }
  for (const a of [0.18, 0.52, 0.851]) box(79.26, y + a, -8.54, 0.57, 0.043, 0.81, ink, metal)
  for (const k of [-1, 1])
    for (const t of [-1, 1]) {
      rod(79.26 + k * 0.241, y + 0.47, -8.54 + t * 0.36, 0.019, 0.829, nickel, metal)
      rod(79.26 + k * 0.241, y + 0.088, -8.54 + t * 0.36, 0.048, 0.112, ink)
    }
  for (const a of [0.21, 0.55])
    for (const j of [-1, 1])
      for (let i = 0; i < 4; i++)
        box(
          79.26,
          y + a + 0.033 + i * 0.062,
          -8.54 + j * 0.189,
          0.51,
          0.059,
          0.31,
          [ink, 0x704431, cream, ink][i],
          cloth,
        )
  for (const k of [-1, 1]) {
    shirt(79.24, 1.148, -8.54 + k * 0.21, k < 0 ? ink : 0x973c42)
    rod(79.24, y + 1.408, -8.54 + k * 0.21, 0.066, 0.092, 0xd4ad83)
  }
}

function street(h, spot) {
  const { wall, box, lettering, wood, metal, railPane, glow, rod } = h
  // Borrow the shallow recess behind the wall, keeping the cross
  // passage to reception clear in front of the glazed cases.
  wall(80.32, -4.18, 3.32, 0.12, walnut, y, 3.46, wood)
  wall(p.silver, -4.68, 0.12, .61, cream, y, 3.46, h.stone)
  wall(p.silver, -3.81, .12, 1.19, cream, y+3.2, .26, h.stone)
  box(80.28, y + 3, -4.59, 3.25, 0.89, .83, cream)
  box(80.27, y + 2.61, -4.91, 3.21, 0.041, 0.072, 0xe6f5ff, glow)
  box(80.26, y + 2.039, -4.26, 3.29, 1.19, 0.041, walnut, wood)
  for (const x of [78.79, 79.68, 80.83, 81.78]) wall(x, -4.97, 0.071, 0.121, ink, y, 2.57, metal)
  for (const x of [79.24, 81.31, 80.24]) {
    const z = x === 80.24 ? -4.53 : -4.702
    wall(x, z, 0.853, 0.39, ink, y, 0.44, wood)
    for (let i = 0; i < 3; i++) {
      const H = y + 0.47 + i * 0.326
      box(x, H, z, 0.85, 0.023, 0.391, nickel, metal)
      box(x, H + 0.022, z - 0.19, 0.84, 0.014, 0.018, 0x7fcfff, glow)
      for (let j = -2; j <= 2; j++) {
        const X = x + j * 0.148
        rod(X, H + 0.081, z, 0.048, 0.146, i % 2 ? ink : cream)
        box(X, H + 0.109, z - 0.053, 0.062, 0.046, 0.023, i % 2 ? nickel : 0xc28c49, metal)
      }
    }
    box(x, y + 0.428, z - 0.204, 0.85, 0.019, 0.038, 0x649aff, glow)
    wall(x, z - 0.218, 0.846, 0.018, 0xb6dfef, y + 0.43, 1.98, railPane)
    spot(x, -4.63, 1.55, 0.942)
  }
  box(80.26, y + 2.405, -4.98, 1.48, 0.296, 0.134, ink, metal)
  lettering(80.26, y + 2.407, -5.055, 1.4, 0.207, pi, 'SILVER MANIA', '#7adfff')
  lettering(79.237, y + 1.87, -4.957, 0.68, 0.31, pi, 'SALE', '#ed2034')
  for (let i = 0; i < 20; i++) box(78.82 + i * 0.153, y + 2.02, -4.27, 0.018, 1.06, 0.057, oak, wood)
  // Bright inner reveal of the exterior doors. No assumed street connection.
  wall(81.81, -5.97, 0.128, 2.04, cream, y, 3.45)
  for (const z of [-6.847, -5.98, -5.113]) wall(81.688, z, 0.111, 0.076, ink, y, 2.38, metal)
  for (const z of [-6.41, -5.55]) {
    wall(81.736, z, 0.038, 0.78, 0x7897b3, y + 0.06, 2.25, glow)
    for (const a of [0.38, 0.77, 1.23]) box(81.704, y + a, z, 0.019, 0.78 / 31, 0.78, 0x667b90, metal)
    box(81.61, y + 1.06, z, 0.092, 0.062, 0.73, ink, metal)
  }
  for (const a of [0.05, 2.32]) box(81.683, y + a, -5.98, 0.111, 0.092, 1.79, ink, metal)
  box(81.66, y + 2.55, -5.98, 0.085, 0.166, 0.403, 0xb82218)
  lettering(81.61, y + 2.55, -5.98, 0.347, 0.135, -pi / 2, 'EXIT', '#fff5ee')
  h.u.roomLights.add(81.34, y + 1.62, -5.97, 1.9)
  wall(79.92, -6.84, 0.127, 0.438, dark, y, 1.955, wood)
  for (let j = 0; j < 4; j++) {
    box(79.844, y + 0.34 + j * 0.378, -6.84, 0.039, 0.407, 0.318, j % 2 ? walnut : ink, metal)
    lettering(
      79.819,
      y + 0.35 + j * 0.378,
      -6.84,
      0.36,
      0.078,
      -pi / 2,
      ['GUAM', 'COLLECTION', 'GIFTS', 'CLASSICS'][j],
    )
  }
  lettering(79.849, y + 1.763, -6.84, 0.406, 0.079, -pi / 2, 'ROCK SHOP')
}

// JfYkAyXpAIc 14:50–15:01, reverse at 16:28. The darker corner is
// by reception. The lighter window backs onto the silver case by the
// escalator. Fit the reveals to the two existing piers, not a new room.
function boutiques(h, spot) {
  const { box, part, cushion, lettering, wood, stone, metal, cloth, glow, railPane } = h
  const { left, right, front, back } = arcade
  const width = right-left, depth = front-back, cx = (left+right)/2, cz = (front+back)/2
  const brass=0xb9975f, white=0xf9f4e6
  const palette=[0xbd6f31,0x322830,0xd8b794,0x933425,0x395049,0xd3a15e]
  const handle=new T.TorusGeometry(.076,.009,5,12,Math.PI)
  // Work in the local plane of each window, with positive offset to the aisle.
  function display(x,z,angle,span,brand,light=false,corner=false) {
    const trim=light?brass:ink, finish=light?stone:metal
    const X=(u,d)=>x+cos(angle)*u+sin(angle)*d
    const Z=(u,d)=>z-sin(angle)*u+cos(angle)*d
    const block=(u,v,d,w,H,D,c,m)=>box(X(u,d),y+v,Z(u,d),w,H,D,c,m,angle)
    block(0,2.87,-.05,span,.77,.139,light?cream:ink,finish)
    block(0,.093,-.04,span,.186,.121,trim,metal)
    block(0,1.33,-.01,span-.08,2.31,.013,0xd9e9e9,railPane)
    block(0,2.48,-.089,span,.036,.083,lamp,glow)
    const n=corner?1:Math.ceil(span/1.38)
    for(let j=0;j<=n;j++)
      block(span*(j/n-.5),1.32,0,(j===0||j===n) ? .092 : .032,2.38,.074,trim,metal)
    const title=Math.min(1.62,span*.79)
    if(!light)for(const sign of [-1,1]){
      const len=(span-title)/2-.14
      block(sign*(span/2-.071-len/2),2.86,.024,len,.47,.015,lamp,glow)
    }
    lettering(X(0,.036),y+2.86,Z(0,.036),title,.333,angle,brand,light?'#fffef0':'#ffefcb')
    for(let j=0;j<n;j++){
      const w=span/n, u=(j+.5)*w-span/2
      // Let the end window share the corner pedestal and shelving.
      if(corner)continue
      block(u,.405,-.32,w-.11,.498,.48,light?cream:walnut,light?stone:wood)
      block(u,.676,-.32,w-.09,.045,.5,brass,metal)
      if(j%2===0)spot(X(u,-.43),Z(u,-.43),1.18,.99)
      const tall=light ? j===1 : (j===1 || j===n-1)
      if(tall){
        block(u,1.65,-.535,w-.14,1.85,.029,light?0xe5ca9b:0x704637,wood)
        block(u,1.29,-.313,w*.45,1.18,.36,light?cream:ink,stone)
      }
      for(let k=0;k<(tall?1:3);k++){
        const v=tall?1.88:.703+.564*k, a=tall?u:u+(.5-(j+k)%2)*.16
        if(k>0)block(u,v-.022,-.32,w-.18,.041,.402,light?brass:ink,metal)
        const col=palette[(2*j+k+(light?2:0))%palette.length]
        const height=tall ? .288 : (j+k)%2 ? .242 : .196
        part(cushion,X(a,-.291),y+v+height/2,Z(a,-.291),tall ? .43 : .36,height,.157,col,cloth,angle)
        part(handle,X(a,-.29),y+v+height-.01,Z(a,-.29),1,1,1,col,cloth,angle)
        block(a,v+height*.63,-.207,.046,.035,.013,brass,metal)
      }
    }
  }
  // Leave the glazed end open to the eye from both sides of the crossing.
  box(cx,y-.016,cz,width,.46,depth,ink,stone)
  box(cx,y+2.87,cz,width,.8,depth,ink,metal)
  box(cx,y+1.31,cz,width-1.45,2.33,.28,0xa37141,wood)
  display(cx,front,0,width,'COACH')
  display(cx,back,pi,width,'COACH')
  display(right,cz,pi/2,depth,'COACH')
  display(left,cz,-pi/2,depth,'COACH')
  for(const x of [left+.57,right-.57])
    box(x,y+1.31,cz,.075,2.33,1.16,walnut,wood)
  display(80.32,-3.192,0,3.32,'G U C C I',true)
  display(p.silver,-3.79,-pi/2,1.19,'GUCCI',true,true)
  // Inlaid bands turn with the crossing and stop short of the well.
  for(const [r,w,col] of [[1.48,.18,walnut],[1.74,.041,brass],[1.89,.104,walnut]]){
    const arc=new T.RingGeometry(r,r+w,28,1,0,pi/2).rotateX(-pi/2)
    part(arc,78.55,y+.009,-.65,1,1,1,col,stone,pi)
    box(78.55-r-w/2,y+.005,-2.8,w,.01,4.3,col,stone)
  }
}
