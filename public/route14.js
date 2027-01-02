import { tropicalPanel, menuDishes, canvasHem, planterWood, sunsetPlaque } from './retail-finishes.js'
import { paintShop } from './retail-art.js'
import { survey } from './site-grid.js'
import { buildMarata } from './marata.js'
import { marataFloor } from './marata-plan.js'
import { lotFrame, shopFloor } from './shop-plan.js'
import { buildShops } from './shops.js'
import { lite, safe } from './render-profile.js'
import { exterior } from './exteriors.js'
import { ledge, pier, canopy as vault } from './shop-shell.js'
import { junction } from './road-bend.js'
import { arrivalCourt } from './hyatt-approach.js'
import { lantern, roadside, rainTree } from './avenue.js'
import * as T from './three.module.min.js'
import {
  pika,
  pikaLevel,
  jpLevel,
  jpApron,
  junctionHeight,
  apronHeight,
  jpCorner,
  jpFront,
  jpCoffee,
  north,
  south,
  station,
  section,
  median,
  corridor,
  landingDepth,
  landingEdge,
  driveway,
  roadPass,
  roadFloor,
} from './route14-plan.js'
import { plants } from './hyatt-botany.js'
const pi = Math.PI,
  cream = 0xf5e9d1,
  iron = 0x333339,
  white = 0xf5f2ea,
  gold = 0xffbd36
export function route14(scene, u, hotels, kit) {
  const k = {
    driveTime: u.clock,
    ...kit,
    ...plants(u, kit.put),
    ...hotels.streetFinishes,
    ...signs(scene, u),
  }
  for (const r of [north, south]) street(scene, r, k)
  buildings(scene, k)
  buildShops(scene, k)
  junction(scene, k)
  roadside(scene, k)
  arrivalCourt(scene, k)
  buildMarata(scene, k)
  k.finish()
  // Parked by the northern feeder road.
  k.frame(161, 7.09, -114, -Math.atan2(0.8, 0.6))
  k.car(1, -22, 0, -23, 2.09, 0x146093)
  k.car(0, -16.2, 0, -26.6, 2.09, 0xaab2b4)

  k.frame(0, 0, 0)
  k.flush(scene, true)
  return {
    ...hotels,
    allowed(x, z, ...args) {
      const floor = shopFloor(x, z)
      if (floor !== undefined) return floor !== null
      const q = corridor(x, z)
      return q ? roadPass(q) : marataFloor(x, z) != null || hotels.allowed(x, z, ...args)
    },
    explorable(x, z, ...args) {
      const floor = shopFloor(x, z)
      if (floor !== undefined) return floor !== null
      const q = corridor(x, z)
      return q ? roadPass(q) : marataFloor(x, z) != null || hotels.explorable(x, z, ...args)
    },
    height(x, z, level) {
      const floor = shopFloor(x, z)
      if (floor != null) return floor
      const q = corridor(x, z)
      return q ? roadFloor(q) : (marataFloor(x, z) ?? hotels.height(x, z, level))
    },
  }
}
// All shop names and compact traffic signs share one small canvas.
function signs(scene, u) {
  const c = document.createElement('canvas')
  // Label coordinates and UVs stay in the same 1024 x 2048 design grid.
  const density = safe ? 0.375 : lite ? 0.5 : 1
  c.width = 1024 * density
  c.height = 2048 * density
  const g = c.getContext('2d'),
    position = [],
    uv = [],
    index = []
  g.scale(density, density)
  let n = 0
  function label(x, y, z, yaw, w, h, text, bg, fg = '#fff9e6') {
    const a = (n % 2) * 512,
      b = Math.floor(n / 2) * 80
    g.fillStyle = bg
    g.fillRect(a, b, 512, 80)
    if (!paintShop(g, text, w / h, bg, a + 4, b + 4, 504, 72)) {
      g.fillStyle = fg
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font =
        text === 'JP'
          ? 'italic bold 49px Georgia'
          : text.includes('GALLERIA') || text.includes('PARK')
            ? '48px Arial'
            : 'bold 55px Arial'
      // Cast type and a narrow highlight along the top of the sign cabinet.
      g.fillStyle = '#ffffff35'
      g.fillRect(a, b + 4, 512, 2)
      g.fillStyle = fg
      g.save()
      g.translate(a + 256, b + (text === 'JP' && h > w ? 34 : 41))
      g.scale(Math.min(472 / g.measureText(text).width, (6.9 * h) / w), 1)
      g.shadowColor = '#130e0fc4'
      g.shadowBlur = 3 * density
      g.shadowOffsetY = 3 * density
      g.fillText(text, 0, 0)
      g.restore()
      // Only the tall coffee-side panel lacks a separate SUPERSTORE strip.
      if (text === 'JP' && h > w) {
        g.save()
        g.translate(a + 256, b + 66)
        g.scale(4.8, 1)
        g.font = 'bold 9px Arial'
        g.fillText('SUPERSTORE', 0, 0)
        g.restore()
      }
    }
    for (let i = 0; i < 4; i++) {
      const p = ((i % 2) - 0.5) * w
      const [X,Z] = survey(x + p * Math.cos(yaw), z - p * Math.sin(yaw))
      position.push(X, y + (i < 2 ? -0.5 : 0.5) * h, Z)
      uv.push((a + 4 + 504 * (i % 2)) / 1024, 1 - (b + (i < 2 ? 76 : 4)) / 2048)
    }
    index.push(...[0, 1, 2, 2, 1, 3].map((i) => 4 * n + i))
    n++
  }
  function finish() {
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(position, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(index)
    geo.computeVertexNormals()
    const mat = new T.MeshLambertMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: 0xffffff,
      emissiveIntensity: 0.27,
    })
    mat.onBeforeCompile = (s) => {
      s.uniforms.dusk = u.night
      s.fragmentShader =
        'uniform float dusk;\n' +
        s.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.+2.*dusk;',
        )
    }
    scene.add(new T.Mesh(geo, mat))
  }
  return { label, finish }
}
function street(scene, r, k) {
  const { frame, block: B, put, palm, plant, flush, pole, paving, lit } = k
  const W = r.half
  frame(r.start[0], 0, r.start[1], r.yaw)
  // A station break is shared by every band. A half-millimetre overlap
  // keeps independent float32 instance transforms watertight at the joins.
  function band(d, a, b, w, h, top, col, mat) {
    const [x, y,, left] = section(r, a),
      [X, Y,, right] = section(r, b)
    // Join the two projected widths at the same chainages as the kerbs.
    if (left !== right && w >= 1) {
      const g = new T.BoxGeometry(w,h,b-a+.0005)
      const p = g.attributes.position
      for(let i=0;i<p.count;i++){
        const far=p.getZ(i)>0
        p.setX(i,(d+p.getX(i))*(far?right:left)+(far?X:x))
        p.setY(i,p.getY(i)+(far?Y:y))
      }
      g.userData.siteShell=true
      k.put(g,0,top-h/2,(a+b)/2,1,1,1,col,0,mat)
      return
    }
    // Across the southern survey transition, adjacent paving stations
    // share a tessellated surface instead of two skewed slab edges.
    if(r===south && a<122 && b>0 && w>=6 && h>=.9) {
      const span=b-a+.001
      const g=new T.BoxGeometry(w,h,span,Math.ceil(w/.8),1,Math.ceil(span/.8))
      const p=g.attributes.position
      for(let i=0;i<p.count;i++){
        const t=p.getZ(i)/span
        p.setX(i,p.getX(i)+t*(X-x))
        p.setY(i,p.getY(i)+t*(Y-y))
      }
      g.userData.siteShell=true
      k.put(g,d+(x+X)/2,(y+Y-h)/2+top,(a+b)/2,1,1,1,col,0,mat)
      return
    }
    B((d*(left+right) + x + X) / 2, (y + Y - h) / 2 + top, (a + b) / 2, w*(left+right)/2, h, b - a + 0.0005, col, 0, mat, 0, 0, [
      X - x + d*(right-left),
      Y - y,
    ])
  }
  // Pave the fan between the lowered crosswalk and both continuations
  // of the hotel walk. Each row shares the collision profile above.
  function landingBand(a,b,cross) {
    const kerb = W + (cross ? 2 : 0)
    for (const part of cross ? ['ramp','walk','border','grass'] : ['walk','border','grass']) {
      const g = new T.BoxGeometry(1, .18, b-a+.0005)
      const p = g.attributes.position
      for (let i=0;i<p.count;i++) {
        const t = p.getZ(i)>0 ? b : a
        const limit = landingDepth(t) ?? landingEdge.at(-1)[1]
        const [shift,y,,scale] = section(r,t)
        const inner = part==='ramp' ? W+1 : part==='walk' ? kerb : part==='border' ? limit : limit+.12
        const outer = part==='ramp' ? kerb : part==='walk' ? limit : part==='border' ? limit+.12 : 27
        const near=p.getX(i)>0
        p.setX(i, shift-scale*(near ? inner : outer))
        p.setY(i, y+p.getY(i)-.09+(part==='border' ? .024 : part==='grass' ? -.012 : part==='ramp' && near ? -.15 : 0))
      }
      g.userData.siteShell=true
      const tint=part==='ramp' ? 0xd9b689 : part==='walk' ? 0xdac0a5 : part==='border' ? 0xb6a590 : 0x8da653
      k.put(g,0,0,(a+b)/2,1,1,1,tint,0,part==='walk' ? paving : k.plaster)
    }
  }
  const starts = r.knots.map((p) => p[0]),
    lo = starts[0],
    hi = starts.at(-1)
  const cuts = [
    ...new Set([
      ...starts,
      ...(r === south ? landingEdge.map(([t])=>t) : []),
      ...starts.slice(1, -1).flatMap((t) => [-9, -6, -3, 3, 6, 9].map((delta) => t + delta)),
      ...r.crossings.flatMap((t) => [t - 5, t - 2.2, t + 2.2, t + 5]),
      ...(r === south ? [85, 89, 98, 110, 117, 117.5, 118, 118.5, 119, 119.5, 149, 176, ...Array.from({length:33},(_,i)=>194+i*2), 195, 209, 215.2, 220.8, 257, 258, 283] : [-140.35, -129.65]),
    ]),
  ].sort((a, b) => a - b)
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i],
      t = (a + b) / 2
    const cross = r.crossings.some((q) => Math.abs(q - t) < 2.2)
    const split = median(r, t)
    band(0, a, b, 2 * W, 1, -0.16, 0x555457, k.asphalt)
    if (split) band(0, a, b, 2.27, 0.113, -0.055, 0x7c963f, k.plaster)
    for (const side of [-1, 1]) {
      const landing = r === south && side < 0 && landingDepth(t) !== undefined
      const drive = side < 0 && r === south && driveway(t)
      const reef = r === north && side < 0 && Math.abs(t + 135) < 5.35
      const plaza = r === south && side < 0 && t < 98
      const back = plaza ? (t < 89 ? 10.94 : 9) : drive && t < 130 ? 9 : 6
      if (!landing || cross) band(
        side * (W + (landing ? 1 : back) / 2),
        a,
        b,
        landing ? 1 : back,
        0.92,
        drive ? -0.082 : cross ? -0.15 : 0,
        drive ? 0x827e78 : 0xede6df,
        drive ? k.asphalt : paving,
      )
      if (landing) landingBand(a,b,cross)
      if (!drive && !cross && !reef) {
        band(side * W, a, b, 0.21, 0.19, 0.012, 0xb9ac95, k.plaster)
        band(side * (W - 0.28), a, b, 0.36, 0.012, -0.153, 0x897e70, k.plaster)
        band(side * (W + 0.19), a, b, 0.21, 0.022, 0.006, 0xcab9aa, k.plaster)
        if (side < 0 && r === north && t < -43) band(-W - 9.05, a, b, 6.22, 1.55, -0.038, 0x779553, k.plaster)
        if (!landing && !plaza && side < 0 && (r === south || t < -52) && !(r === south && Math.abs(t - 218) < 2.8)) {
          band(-W - 5.12, a, b, 1.82, 0.067, 0.027, 0x759434, k.plaster)
          band(-W - 4.18, a, b, 0.09, 0.08, 0.029, 0xac9b7e)
        }
      }
      if (reef) {
        // The pavement crosses the drop kerb without a step.
        band(-W - 0.2, a, b, 0.4, 0.04, 0.003, 0xbfaa90, k.paving)
      }
      if (plaza) {
        for (const j of [1.35, 3.1, 6.63, 8.74]) band(-W - j, a, b, 0.125, 0.024, 0.008, 0xd0b189, k.plaster)
      }
      if (cross && !landing)
        band(side * (W + 4.1), a, b, 4, 0.159, 0, r === north && t > -21 ? 0xf2ebe1 : 0xe1ad77, paving)
      if (split) band(side * 1.22, a, b, 0.18, 0.16, -0.009, 0xcbb08a)
      if (!cross) {
        if (!drive) band(side * (W - 0.31), a, b, 0.108, 0.009, -0.148, 0xd9d2c6, k.plaster)
        band(side * (split ? 1.45 : 0.17), a, b, 0.122, 0.009, -0.148, gold)
      }
    }
  }
  // Drop the last few metres into the painted extension. The low end
  // is buried in the terrain, so there is no exposed vertical end face.
  const t0 = r === north ? lo : hi
  const dir = r === north ? -1 : 1
  const end = (d, w, rise, col, mat) => {
    const [x, y,, scale] = section(r, t0),
      [u, h] = section(r, t0 + dir * 6)
    B(d*scale + (x + u) / 2, (y + h) / 2 + rise - 0.75, t0 + dir * 3, w*scale, 0.9, 6, col, 0, mat, 0, 0, [
      dir * (u - x),
      dir * (h - y - 0.6),
    ])
  }
  end(0, 2 * W, -0.16, 0x555457, k.asphalt)
  for (const side of [-1, 1]) {
    end(side * (W + 2.97), 5.94, 0, 0xede6df, paving)
    end(side * (W - 0.31), 0.108, -0.148, white)
  }
  if (r === south) {
    B(-13.34, 3.86, 77, 7.56, 0.8, 2.01, 0xede6df, 0, paving)
    B(-16.08, 3.854, 73, 2.48, 0.8, 6.03, 0xede6df, 0, paving)
  }
  // Painted arrows on the approaches face the direction of travel.
  for (const t of r.crossings) {
    for (const side of [-1, 1]) {
      const a = t + side * 8
      if (a - 1.62 < lo || a + 1.62 > hi) continue
      const [off, h, m, scale] = section(r, a)
      const x = off + side * W * 0.78 * scale,
        angle = Math.atan(m) + (side > 0 ? pi : 0)
      band(side * W * 0.78, a - 1.13, a + 1.13, 0.19, 0.012, -0.141, white)
      for (const j of [-1, 1]) {
        const z = a - side * 0.68
        B(
          x - side * 0.68 * m + j * 0.24,
          section(r, z)[1] - 0.146,
          z,
          0.168,
          0.015,
          1.05,
          white,
          angle - j * 0.49,
          undefined,
          side * (section(r, a + 1)[1] - h),
        )
      }
    }
    // Brick table and worn edge stripes on the JP side of the junction.
    if (r === north && t === -17) {
      band(0, t - 2.02, t + 2.02, 2 * W - 0.01, 0.014, -0.144, 0xf2b4ac, paving)
      for (const side of [-1, 1]) {
        band(0, t + side * 2 - 0.105, t + side * 2 + 0.105, 2 * W, 0.011, -0.138, 0xe5ddd0, k.plaster)
        band(side * (W + 1), t - 2.1, t + 2.1, 2, 0.147, 0.001, 0xd4c5ad, paving)
      }
    } else {
      if (r === south && t === 188)
        band(0, t - 2.02, t + 2.02, 2 * W, 0.01, -0.152, 0xb45b48, paving)
      for (let d = -W + 0.6; d < W; d += 1.04)
        band(d, t - 1.8, t + 1.8, 0.51, 0.013, -0.145, 0xe2dcd0, k.plaster)
    }
    for (const side of [-1, 1])
      band(side * W * 0.515, t + side * 3.2 - 0.19, t + side * 3.2 + 0.19, W * 0.87, 0.013, -0.145, white)
  }
  for (let t = lo + 2; t < hi - 3; t += 5.7)
    if (r.crossings.every((q) => Math.abs(q - t) > 5.2))
      for (const s of [-1, 1]) band(s * W * 0.562, t - 1.25, t + 1.25, 0.112, 0.011, -0.146, white)
  // Flush covers and double gutters interrupt the long runs of pavers.
  for (let t = lo + 5; t < hi - 2; t += 12.52) {
    if (r.crossings.some((a) => Math.abs(t - a) < 5)) continue
    const [off, h, m, scale] = section(r, t)
    const tilt = -Math.atan2(section(r, t + 1)[1] - h, Math.hypot(1, m))
    const x = off + (W + 1.69)*scale
    put(pole, x, h + 0.001, t, 0.33, 0.012, 0.33, 0x524b43, Math.atan(m), undefined, tilt)
    put(pole, x, h + 0.006, t, 0.294, 0.009, 0.294, 0x746e63, Math.atan(m), k.plaster, tilt)
    for (let j = -2; j <= 2; j++)
      band(W + 1.69, t + j * 0.076 - 0.012, t + j * 0.076 + 0.012, 0.43, 0.006, 0.013, 0x4d4741)
  }
  for (const [i, t] of r.trees.entries()) {
    const [off, h, slope, scale] = section(r, t)
    for (const s of [-1, 1]) {
      const x = off + s * (W + 1.05)*scale
      if ((i + (s > 0 ? 1 : 0)) % 2) {
        B(x, h + 0.075, t, 1.45, 0.19, 1.81, 0x897b5d, Math.atan(slope))
        // Allow for the folded tips of the lowest fronds above the footway.
        palm(x, t, 8.45 + 0.85 * Math.sin(t), 0.86, !!k.display, h - 0.37, true, 1, false, 1, 1, 0.2)
        for (let j = -1; j <= 1; j++) plant(x, h + 0.15, t + j * 0.57, 0.51, 0.65, j, 0x87a134)
      } else {
        lantern(k, x, h, t, s, slope)
      }
      k.contact(
        put,
        x,
        h + 0.003,
        t,
        1.85,
        1.9,
        Math.atan(slope),
        -Math.atan2(section(r, t + 1)[1] - h, Math.hypot(1, slope)),
      )
      const d = s * (W - 0.68)
      band(d, t + 1, t + 1.84, 0.47, 0.012, -0.144, iron)
      for (let j = 0; j < 6; j++)
        band(d, t + 1.03 + j * 0.14, t + 1.075 + j * 0.14, 0.44, 0.014, -0.14, 0x939598)
    }
    if (median(r, t)) {
      for (let j = -2; j <= 2; j++) {
        const [shift, Y] = section(r, t + j)
        k.trees.clump(shift, Y - 0.19, t + j, 1.21, 0.66 + 0.15 * Math.cos(i + j), i + j)
        plant(shift + 0.51, Y - 0.06, t + j, 0.47, 0.56, i + j, 0x9cb646)
      }
    }
  }
  flush(scene, true)
}

// In each shop frame, +Z faces the street. The road-facing elevation is
// located independently from its rear service volume.
function buildings(scene, k) {
  const { frame, put, palm, plant, flush, pole, pane, lit, label } = k
  const B = (x, y, z, w, h, d, color, yaw, mat = k.plaster, ...angles) =>
    k.block(x, y, z, w, h, d, color, yaw, mat, ...angles)
  const dark = 0x342820,
    stone = 0xc7aa86
  let sign, display, bound
  function lot(r, d, t, turn = 0, rise = 0) {
    const { x, y, z, yaw: angle } = lotFrame(r, d, t, turn, rise)
    frame(x, y, z, angle)
    const c = Math.cos(angle),
      s = Math.sin(angle)
    bound = (mid, h, q, w, d) => k.solids?.add(x + q * s, y + mid, z + q * c, angle, w, h, d)
    display = (a, b, q, w, h, depth, kind) =>
      k.display(kind, x + a * c + q * s, b + y, z - a * s + q * c, angle, w, h, depth)
    sign = (a, b, q, w, h, text, bg, fg, turn = 0) =>
      label(x + a * c + q * s, b + y, z - a * s + q * c, angle + turn, w, h, text, bg, fg)
  }
  function facade(w, h, depth, color, top = true, recess = 0, lintel = 3.68) {
    bound(h / 2 - 2, h + 4, -(depth + recess) / 2, w, depth - recess)
    B(0, h / 2 - 2, -(depth + recess) / 2, w, h + 4, depth - recess, color)
    if (recess) B(0, (h + lintel) / 2, -recess / 2, w, h - lintel, recess, color)
    B(0, h - 0.21, -depth / 2, w + 0.45, 0.42, depth + 0.8, cream)
    if (top) {
      B(0, h + 0.7, -depth * 0.65, w * 0.45, 1.41, depth * 0.36, 0xbbafa0)
      for (let i = -1; i <= 1; i++) B(i * w * 0.14, h + 1.49, -depth * 0.65, w * 0.1, 0.19, 1.6, 0x827973)
    }
    B(0, -1.61, 1.92, w, 3.21, 3.85, stone, 0, k.plaster)
    B(0, -1.75, 3.26, w + 0.02, 2.71, 7.03, 0xc9b098, 0, k.paving)
    if (recess)
      for (let i = 0; i < 3; i++) {
        B(0, -0.08 - 0.131 * i, 4.016 + 0.36 * i, w, 0.18, 0.39, 0xcbb299, 0, k.plaster)
        B(0, 0.008 - 0.131 * i, 4.154 + 0.36 * i, w, 0.027, 0.068, 0xe7d7bd)
      }
  }
  function glass(x, y, z, w, h, n) {
    for (let i = 0; i < n; i++) {
      const a = x - w / 2 + (w * (i + 0.5)) / n
      B(
        a,
        y + h / 2,
        z,
        w / n - 0.035,
        h,
        0.12,
        [0x2e4148, 0x425058, 0x202d34, 0x453f39][i % 4],
        0,
        y > 4 ? k.upper : pane,
      )
      B(a - w / n / 2, y + h / 2, z + 0.084, 0.075, h, 0.111, iron)
      B(a, y + 0.8 * h, z + 0.085, w / n, 0.061, 0.086, iron)
      if (i === Math.floor(n / 2) || i === Math.floor(n / 2) - 1)
        B(a, y + 1.05, z + 0.144, 0.063, 0.64, 0.097, cream)
    }
    B(x, y + h, z + 0.06, w, 0.126, 0.22, iron)
  }
  function arcade(w, h, n, color, canopy, cafe = false, interior = '') {
    const coffee = interior === 'coffee',
      dos = interior === 'dos',
      walk = !!interior
    const recess = walk ? 8.45 : k.display ? 3.65 : 0
    facade(w, h, 15, color, true, recess, coffee ? 4.62 : dos ? 4.17 : 3.68)
    if (!walk) glass(0, 0.04, 0.062 - recess, w - 0.23, 3.55, n * 3)
    else {
      // Keep closed bays outside the walk-in tenant and close both end returns.
      for (const side of [-1, 1]) B(side * (w / 2 - 0.06), 1.93, -4.2, 0.12, 5.55, 8.49, color)
      if (coffee) glass(4.98, 0.01, 0.08, 10.72, 3.64, 6)
      if (dos) {
        glass(-7.9, 0.01, 0.08, 7.1, 3.64, 4)
        glass(9.02, 0.01, 0.08, 4.89, 3.64, 3)
      }
    }
    if (recess) {
      B(0, 0.033, 1.647, w - 0.17, 0.08, 3.23, 0xc8ae8f, 0, k.paving)
      if (!walk) {
        B(0, 0.097, 0.089, w, 0.112, 0.241, 0x835e38)
        B(0, 3.68, -1.78, w, 0.22, 3.81, color)
        B(0, 0, -1.79, w, 0.14, 3.84, stone)
        for (let j = 0; j <= n; j++) {
          const u = (j / n - 0.5) * w
          B(u, 1.83, -1.76, 0.19, 3.67, 3.84, color)
          if (j === n) break
          const a = u + (0.5 * w) / n
          if (w === 38 && Math.abs(a) < 7) continue
          if ((j + n) % 4 !== 1 || cafe)
            display(
              a,
              0.071,
              0.09,
              w / n - 0.2,
              3.51,
              3.56,
              cafe ? 'cafe' : ['salon', 'fashion', 'leather'][j % 3],
            )
          for (const i of [-1, 1]) B(a + (i * w) / n / 6, 1.81, 0.118, 0.054, 3.55, 0.08, iron)
          B(a, 2.88, 0.145, w / n, 0.06, 0.056, iron)
        }
      }
    }
    glass(0, 5.1, 0.06, w - 0.48, 2.78, n * 2)
    put(ledge, 0, 4.14, 1.31, w + 0.3, 0.4, 3.03, canopy, 0, k.tile)
    put(ledge, 0, 4.42, 1.56, w + 0.54, 0.14, 3.31, cream, 0, k.plaster)
    put(ledge, 0, 3.78, 1.22, w, 0.15, 2.56, iron, 0, k.plaster)
    // Alternate taller shadow lines with broad eaves on the restaurant lots.
    const lip = cafe ? 1.78 : w === 38 ? 0.85 : 1.29
    put(ledge, 0, h - 0.06, 0.19, w + 0.81, 0.21, lip * 2, cafe ? 0xb36442 : cream, 0, k.plaster)
    put(ledge, 0, h - 0.227, 0.12, w + 0.71, 0.103, lip * 2 - 0.16, 0x74553f, 0, k.plaster)
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * w) / n - w * 0.5
      B(a, 4.951, 0.36, w / n - 0.39, 0.175, 0.967, stone, 0, k.tile)
      B(a, 5.093, 0.73, w / n - 0.42, 0.08, 0.079, 0x3f3630)
      if (cafe || w === 29) {
        for (let j = -3; j <= 3; j++)
          B(a + (j * (w / n - 0.63)) / 7, h - 0.41, 0.68, 0.105, 0.37, lip + 0.64, 0x634431)
        if (w === 21)
          for (let j = 0; j < 5; j++)
            B(a, 5.51 + j * 0.53, 0.176, w / n - 0.51, 0.049, 0.295, 0x564135, 0, k.matte, -0.29)
      } else {
        for (let j = 0; j < 4; j++) B(a, 5.43 + j * 0.172, 0.74, w / n - 0.5, 0.04, 0.058, iron)
        for (let j = -1; j <= 1; j++) B(a + (j * (w / n - 0.58)) / 2, 5.54, 0.739, 0.061, 0.977, 0.063, iron)
      }
    }
    B(0, h - 0.81, 0.36, w, 0.19, 1.01, stone)
    for (const side of [-1, 1]) {
      B(side * (w * 0.5 - 0.52), 0.32, 2.38, 1.55, 0.82, 1.41, 0xb59e84)
      plant(side * (w * 0.5 - 0.52), 0.62, 2.39, 1.01, 1.72, side)
    }
    for (let i = 0; i <= n; i++) {
      const a = -w / 2 + (w * i) / n
      if ((w === 38 && i === 3) || (w === 29 && i > 0 && i < n)) continue
      put(pier, a, 1.98, 2.29, 0.48, 3.94, 0.52, color, 0, k.tile)
      put(pier, a, 0.632, 2.29, 0.59, 1.28, 0.63, stone, 0, k.tile)
      for (const h of [0.174, 1.29, 3.49, 3.65])
        put(pier, a, h, 2.29, 0.64, 0.097, 0.67, h < 1 ? stone : cream, 0, k.plaster)
      B(a, (h + 4.47) / 2, 0.31, 0.41, h - 4.47, 0.59, color, 0, k.tile)
    }
    // Recessed heads follow the actual underside. Gift has a second, lower fascia.
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      const y = w === 29 && x > -5.8 ? 3.04 : 3.7
      for (const side of [-1, 1]) {
        const a = x + ((side * w) / n) * 0.23
        put(pole, a, y, 1.91, 0.15, 0.043, 0.15, iron)
        put(pole, a, y - 0.026, 1.91, 0.106, 0.022, 0.106, 0xffe2bc, 0, lit)
      }
      if (!lite) {
        B(x, 4.661, 0.241, w / n - 0.11, 0.071, 0.47, 0x725541)
        for (const side of [-1, 1]) {
          const a = x + side * ((w / n) * 0.5 - 0.33)
          B(a, 6.47, 0.264, 0.092, 2.89, 0.338, 0x564236)
          B(a, 6.47, 0.444, 0.037, 2.89, 0.042, 0xbc9761)
        }
      }
    }
  }
  // On the seaward side the stepped hotel presents its END to the road.
  // Wrap the exposed blank returns with stone ribs and a lower glazed arcade.
  lot(north, -15.05, -29)
  B(0, 2.09, -1.19, 26, 6.73, 2.38, stone)
  glass(0, 0.18, 0.09, 25.12, 4.07, 16)
  B(0, 4.68, 1.13, 26.34, 0.33, 2.71, dark)
  for (let i = -4; i <= 4; i++) {
    B(3.09 * i, 2.33, 0.37, 0.34, 4.71, 0.63, cream)
    B(3.09 * i, 4.43, 1.3, 0.42, 0.16, 0.32, 0xfcd89a, 0, lit)
  }
  for (let j = 0; j < 5; j++) B(0, 4.84 + j * 0.186, 0.19, 26.48, 0.088, 0.31, 0x745439)
  for (let j = 0; j < 2; j++) {
    const a = j ? 6.21 : -5.89
    B(a, 22.4, -2.5, 9.62, 33, 4.55, 0xeadfc5)
    for (let i = 0; i < 10; i++) {
      B(a, 7.42 + i * 3.14, -0.17, 7.77, 2.26, 0.17, 0x334457)
      for (let room = 0; room < 4; room++) {
        const x = a + 2.01 * (room - 1.5),
          h = 7.42 + i * 3.14
        const key = Math.sin(i * 9 + j * 3 + room * 57)
        if (key > 0.63) B(x, h, -0.062, 1.73, 2.14, 0.066, key > 0.92 ? 0x997551 : 0x735339, 0, lit)
        for (const d of [-0.72, 0, 0.72]) B(x + d, h, -0.013, 0.044, 2.17, 0.064, iron)
        B(x, h - 0.25, 0.815, 2.01, 0.044, 0.052, iron)
        B(x, h - 0.65, 0.815, 0.052, 0.8, 0.052, iron)
      }
      B(a, 6.3 + i * 3.14, 0.21, 9.9, 0.28, 1.51, cream)
    }
    for (let i = -2; i <= 2; i++) B(a + i * 2.01, 21.71, 0.2, 0.237, 32.24, 0.89, cream)
  }
  flush(scene, true)
  // JP Superstore: two stone flights, a low landing and the projecting
  // louvred gallery above the three stone piers.
  lot(north, ...jpFront)
  const JP = k.display ? 3.63 : 0
  const jpBase = section(north, jpFront[1])[1]
  B(0, -0.55, 4.47, 16.83, 1.1, 1.08, 0xd2c4ae, 0, k.paving)
  for (let i = 0; i < 22; i++) {
    const x = (i - 10.5) * 0.765
    const rise = jpApron(x, 8.54) - jpBase
    B(x, (rise - 1.54) / 2, 6.77, 0.766, 1.54, 3.55, 0xd2c4ae, 0, k.paving, 0, 0, [0, rise])
  }
  facade(20.7, 10.9, 19, 0xe9d5ac, true, JP, 5.68)
  glass(0, 1.52, 0.11 - JP, 16, 4.09, 12)
  if (JP) {
    B(0, 1.425, -1.57, 20.7, 0.19, 4.12, stone, 0, k.tile)
    B(0, 5.66, -1.55, 20.7, 0.15, 4.23, cream)
    for (const side of [-1, 1]) {
      B(side * 9.15, 3.58, -1.72, 2.36, 4.16, 4.01, stone, 0, k.tile)
      display(side * 5.966, 1.51, 0.072, 3.83, 4.02, 3.51, side < 0 ? 'fashion' : 'salon')
      display(side * 2.038, 1.51, 0.072, 3.87, 4.02, 3.51, side < 0 ? 'market' : 'leather')
      for (const a of [1.95, 5.92]) B(a * side, 4.98, 0.205, 3.83, 0.039, 0.052, 0xffe7bd, 0, lit)
    }
  }
  for (const side of [-1, 1]) {
    put(pier, side * 9.47, 5.426, 0.284, 1.98, 10.92, 1.76, cream, 0, k.tile)
    for (const h of [1.2, 5.8, 6.07, 10.7])
      put(pier, side * 9.47, h, 0.3, 2.17, 0.154, 2, 0xb49e80, 0, k.plaster)
  }
  for (const [h, w, d, col] of [
    [10.96, 22.1, 4.4, 0x45382b],
    [11.18, 22.43, 4.58, 0xc6b49b],
    [11.37, 22.61, 4.7, cream],
  ])
    put(ledge, 0, h, 0.145, w, 0.192, d, col, 0, k.plaster)
  for (let j = -14; j <= 14; j++) B(j * 0.7, 10.785, 1.26, 0.129, 0.22, 1.73, dark)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) B(side * (i * 0.769 + 0.853), 5.821, 1.721, 0.457, 0.109, 0.593, 0x725944)
    B(side * 4.014, 5.753, 1.981, 6.897, 0.054, 0.081, 0xf4d5a3, 0, lit)
  }
  B(0, 6, 0.76, 18.1, 0.59, 2.73, dark)
  B(0, 8.39, 0.52, 17.15, 4.13, 0.81, 0x232226)
  for (let j = -4; j <= 4; j++) {
    B(j * 1.82, 8.38, 0.962, 1.77, 3.98, 0.064, 0x192223, 0, k.upper)
    if (j % 2 === 0) B(j * 1.82, 10.4, 1.81, 0.32, 0.061, 0.16, 0xffdfab, 0, lit)
  }
  for (const x of [-7.2, -3.6, 0, 3.6, 7.2]) {
    B(x, 8.46, 0.966, 0.123, 4.25, 0.25, 0x493321)
    B(x, 6.14, 1.83, 0.218, 0.37, 1.52, 0x3e281d)
  }
  for (let j = 0; j < 11; j++) B(0, 6.44 + j * 0.363, 1.19, 17, 0.079, 0.336, 0x6f5b48, 0, undefined, 0.085)
  for (let j = -4; j <= 4; j++) {
    B(j * 2.07, 8.26, 1.54, 0.113, 4.11, 0.16, dark)
    B(j * 2.07, 8.26, 1.634, 0.056, 4.14, 0.045, 0xa69379)
  }
  for (let j = 0; j < 3; j++) B(0, 6.36 + j * 1.86, 1.51, 17.26, 0.072, 0.22, 0x907863)
  for (const i of [-1, 0, 1]) {
    B(8 * i, 2.85, 1, 0.85, 5.75, 1.34, stone)
    for (let j = 0; j < 24; j++)
      B(
        8 * i,
        0.12 + j * 0.236,
        1.69,
        0.84,
        0.226,
        0.072,
        [0xa69783, 0xd0c6b4, 0xbeb19e][(i + j * 7 + 3) % 3],
      )
    B(8 * i, 10.67, 1.24, 0.2, 0.49, 1.94, dark)
  }
  // Dark transoms and door pulls in front of the recessed retail displays.
  for (const side of [-1, 1]) {
    for (const j of [0, 1, 2, 3, 4]) {
      const x = side * (0.65 + 1.674 * j)
      B(x, 3.44, 0.31, 0.072, 3.86, 0.137, 0x252322)
      if (j === 2) for (const d of [-1, 1]) B(x + d * 0.15, 2.68, 0.446, 0.045, 1.19, 0.067, 0xcbbfa5)
    }
    for (const h of [1.556, 4.52, 5.21]) B(4 * side, h, 0.32, 6.89, 0.096, 0.17, 0x242120)
    for (let j = 0; j < 9; j++)
      B(4 * side, 1.512 - j * 0.168, 0.628 + j * 0.429, 7.08, 0.041, 0.067, 0x827566)
  }
  for (const i of [-1, 0, 1]) {
    B(i * 8, 3.93, 1.87, 0.36, 0.36, 0.25, iron, 0, k.matte, 0, Math.PI / 4)
    B(i * 8, 3.72, 1.89, 0.24, 0.055, 0.21, 0xffedc3, 0, lit)
  }
  // Continue the recessed, louvred upper bays around the corner.
  // Lower window reveals are split by a broad stone course.
  for (const side of [-1, 1]) {
    const x = 10.35 * side
    for (let j = 0; j < 4; j++) {
      const v = -3.195 - 3.79 * j
      B(x, 5.06, v, 0.18, 9.92, 3.69, 0xc6a478, 0, k.tile)
      B(x + side * 0.103, 7.98, v, 0.117, 4.068, 3.34, 0x3b3633)
      B(x + side * 0.116, 2.821, v, 0.111, 3.387, 3.13, 0x3d4345, 0, k.upper)
      for (const y of [1.152, 4.481, 5.792, 10.105]) B(x + side * 0.137, y, v, 0.434, 0.167, 3.775, 0x825338)
      for (let m = -6; m <= 6; m++) B(x + side * 0.234, 7.98, v + 0.251 * m, 0.161, 4.17, 0.076, 0x684427)
      for (let m = -1; m <= 1; m++) B(x + side * 0.159, 2.826, v + 0.778 * m, 0.098, 3.316, 0.07, iron)
      B(x + side * 0.186, 2.56, v, 0.13, 0.079, 3.19, iron)
    }
    for (const v of [-1.29, -5.08, -8.87, -12.66, -16.45])
      put(pier, x + side * 0.206, 5.174, v, 0.465, 10.448, 0.433, 0xebd0a7, 0, k.tile)
    for (let j = 0; j < 11; j++) {
      B(9.25 * side, 11.019, 2.94 - 0.954 * j, 4.46, 0.172, 0.114, 0x413028)
    }
  }
  // Shallow hipped eaves with a continuous tile drip and ridge. The roof
  // crosses the stone piers, beyond the front of the louvre screen.
  exterior(put, 'hip', 0, 11.29, -2.715)
  B(0, 11.189, -2.715, 23.94, 0.164, 13.08, 0x68513f)
  B(0, 11.13, 3.803, 23.98, 0.098, 0.116, 0xcbad7a)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = side * (1.63 + j * 1.129)
      B(x, 10.704, 2.12, 0.095, 0.2, 2.326, 0x48372b)
      B(x, 5.768, 1.61, 0.051, 0.057, 1.82, 0x644933)
    }
    B(side * 4.013, 5.723, 2.124, 6.946, 0.034, 0.081, 0xffce80, 0, lit)
    put(pier, side * 8, 8.17, 1.552, 0.619, 4.602, 0.567, 0xdab180, 0, k.tile)
    for (const h of [6.15, 10.28]) B(side * 8, h, 1.552, 0.817, 0.14, 0.697, 0x6c4f38)
  }
  B(0, 10.58, 0.81, 18.6, 0.28, 3.37, dark)
  for (const side of [-1, 1]) {
    B(side * 1.01, 10.16, 1.79, 0.079, 1.06, 0.099, iron)
    B(side * 1.33, 8.22, 1.78, 0.057, 3.31, 0.032, 0xc99b57)
  }
  B(0, 8.22, 1.74, 2.64, 3.28, 0.19, 0xb01f0f)
  sign(0, 8.45, 1.853, 2.33, 2.12, 'JP', '#e52c17')
  sign(0, 6.98, 1.86, 2.36, 0.58, 'SUPERSTORE', '#c4200e')
  for (const side of [-1, 1]) {
    for (let j = 0; j < 9; j++)
      B(side * 4, 0.084 * (9 - j), 0.41 + j * 0.429, 7.11, 0.168 * (9 - j), 0.461, 0xbdb6a8)
    for (const x of [side * 0.56, side * 4, side * 7.45]) {
      B(x, 1.77, 2.11, 0.047, 0.061, 4.24, iron, 0, undefined, 0.377)
      for (let j = 0; j < 3; j++) B(x, 1.93 - 0.647 * j, 0.5 + j * 1.63, 0.051, 1.04, 0.049, iron)
    }
    for (let j = 0; j < 7; j++) B(side * (1 + j), 5.68, 1.35, 0.17, 0.069, 0.17, 0xffe8c9, 0, lit)
    B(side * 9.29, 0.34, 2.31, 1.78, 0.76, 3.17, stone)
    for (let j = 0; j < 3; j++) plant(side * 9.27, 0.71, 1.29 + j, 1.24, 2.37 - 0.38 * j, side + j)
    k.trees.clump(side * 9.27, 0.72, 2.41, 1.19, 1.23, side)
    // Recessed vestibule, projecting lintel and dark sliding-door rails.
    B(4.04 * side, 5.17, 0.35, 7.13, 0.86, 0.49, 0x221f1b)
    for (let j = -1; j <= 1; j++) B(4.04 * side + 1.36 * j, 3.09, 0.38, 0.108, 3.17, 0.164, iron)
    B(4.04 * side, 4.66, 0.42, 3.14, 0.13, 0.24, iron)
    for (let j = 0; j < 9; j++)
      B(side * 4, 1.503 - j * 0.168, 0.647 + j * 0.429, 7.11, 0.028, 0.043, 0xe8e1cd)
  }
  // Warm soffit and continuous rails over the two recessed entrances.
  for (const k of [-1, 1]) {
    B(4 * k, 5.084, 0.625, 6.88, 0.052, 0.067, 0xffe4bd, 0, lit)
    for (let j = 0; j < 3; j++) {
      const x = k * (1.2 + j * 2.79)
      B(x, 4.728, 0.654, 0.312, 0.065, 0.355, dark)
      B(x, 4.683, 0.654, 0.245, 0.028, 0.227, 0xffedc7, 0, lit)
    }
  }
  B(0, 0.68, 2.17, 0.86, 1.36, 3.89, stone)
  for (let j = 0; j < 4; j++) plant(0, 1.3, 1.05 + 0.79 * j, 0.59, 0.72, j)
  // The coffee shop and these stairs share a recessed podium, not
  // separate freestanding buildings with a strip of ungraded land.
  lot(north, 24, -90.5)
  B(0, 3.05, -10, 12.6, 14.2, 22, 0xc19664)
  glass(0, 0.41, 1.15, 9.1, 4.1, 6)
  for (let i = 0; i < 8; i++) B(0, 5.6 + i * 0.48, 1.14, 8.1, 0.19, 0.37, 0x765137)
  B(0, 4.94, 1.65, 9.1, 0.31, 1.97, dark)
  B(0, -1.12, 4, 8.5, 1.68, 11, stone, 0, k.tile)
  lot(north, ...jpCoffee)
  B(0, -0.829, 1.564, 21, 1.685, 3.308, 0x93623e, 0, k.tile)
  arcade(21, 9.86, 4, 0xe1c797, dark, true, 'coffee')
  put(pier, 2, 5.15, 1.49, 4.79, 11.2, 3.07, 0xd6b989, 0, k.tile)
  for (const a of [-1, 1]) {
    put(pier, 2 + a * 1.83, 5.21, 2.69, 0.49, 10.58, 0.85, 0xe5d1a9, 0, k.tile)
    for (let j = 0; j < 5; j++) B(2 + a * 1.825, 5.26 + j * 1.084, 3.11, 0.39, 0.124, 0.12, dark)
  }
  for (let j = 0; j < 9; j++) B(2, 1.02 + 0.282 * j, 3.036, 2.96, 0.15, 0.083, 0x865e3f)
  put(ledge, 2, 10.57, 1.72, 5.58, 0.16, 4.02, cream, 0, k.plaster)
  B(2, -0.728, 1.49, 4.79, 1.78, 3.071, 0xd8b890, 0, k.tile)
  B(2, 10.84, 1.58, 5.38, 0.42, 3.83, dark)
  sign(2, 8.95, 3.07, 2.08, 2.63, 'JP', '#df301b')
  B(-6.31, 3.04, 0.362, 2.45, 0.34, 0.43, iron)
  sign(-6.31, 3.041, 0.59, 2.06, 0.283, 'JP SUPERSTORE', '#32241d')
  sign(-5, 4.343, 3.28, 9.04, 1.06, 'HONOLULU COFFEE', '#2d251f')
  // The covered coffee entrance wraps down to the sidewalk. At the
  // uphill edge the plinth hides the join with the terrain behind the lot.
  for (let j = 0; j < 4; j++) {
    B(-6.36, -0.54 - 0.04 * j, 3.47 + j * 0.398, 7.98, 1.176 - 0.06 * j, 0.409, 0xb99273, 0, k.tile)
    B(-6.36, 0.053 - 0.07 * j, 3.65 + j * 0.398, 7.98, 0.026, 0.052, 0xe6c8a9)
  }
  for (const i of [-1, 1]) {
    const x = -6.37 + i * 3.76
    B(x, 0.944, 4.02, 0.058, 0.057, 1.85, iron, 0, undefined, 0.195)
    for (const j of [0, 1]) put(pole, x, 0.51 - j * 0.128, 3.29 + j * 1.406, 0.033, 1.04, 0.033, iron)
  }
  // A framed menu stands behind the handrail on the landing.
  B(-7.548, 0.697, 2.51, 0.771, 1.253, 0.088, 0x7c573d, 0.24, k.tile, 0.15)
  B(-7.532, 0.71, 2.56, 0.686, 1.114, 0.024, 0x271f1a, 0.24, k.matte, 0.15)
  for (let i = 0; i < 7; i++) {
    B(
      -7.522,
      1.106 - 0.126 * i,
      2.528 + 0.019 * i,
      i === 0 ? 0.511 : 0.354 + 0.065 * Math.cos(i),
      0.033,
      0.02,
      cream,
      0.24,
      k.matte,
      0.15,
    )
  }
  const boards = planterWood()
  for (const x of [-9.22, -3.32]) {
    B(x, 0.39, 1.217, 1.151, 0.771, 0.84, 0x644a38, 0, boards)
    for (let i = -1; i <= 1; i++) plant(x + 0.358 * i, 0.69, 1.18, 0.59, 0.887 - 0.136 * i, i)
  }
  for (const x of [-7.93, -6.63, -5.33, -4.03]) {
    put(pole, x, 3.373, 1.634, 0.016, 0.71, 0.016, iron)
    put(pole, x, 2.99, 1.634, 0.147, 0.214, 0.147, 0x68472e)
    put(pole, x, 2.875, 1.634, 0.133, 0.022, 0.133, 0xffd69d, 0, lit)
  }
  B(-8.788, 1.414, 0.308, 0.842, 1.27, 0.091, 0x392c23)
  for (let i = 0; i < 7; i++) {
    B(-8.883, 1.826 - i * 0.137, 0.359, 0.397 + 0.052 * Math.sin(i), 0.019, 0.012, cream)
    B(-8.493, 1.826 - i * 0.137, 0.359, 0.093, 0.019, 0.012, cream)
  }
  flush(scene, true)
  // A single shopping block, with a recessed, oblique entrance beyond
  // the bus stop. The lower ice cream outlet faces the paved forecourt.
  lot(north, ...jpCorner, jpLevel - section(north, jpCorner[1])[1])
  facade(16.1, 11.86, 17, 0xc39968, false, 5.9, 4.45)
  B(0, 0.015, -2.8, 16.3, 0.12, 6.5, stone, 0, k.tile)
  B(-4.05, 4.39, -1.99, 8.4, 0.31, 8.6, 0x53392b)
  B(6.18, 4.39, -1.99, 4.13, 0.31, 8.6, 0x53392b)
  B(2.14, 4.39, 0.89, 4.16, 0.31, 2.84, 0x53392b)
  glass(0, 0.07, -5.7, 15.7, 4.06, 10)
  for (const s of [-1, 1]) {
    put(pier, s * 7.4, 5.58, 1.29, 1.3, 11.3, 1.3, cream, 0, k.tile)
    for (const h of [1.1, 4.42, 10.77]) put(ledge, s * 7.4, h, 1.29, 1.63, 0.26, 1.63, dark, 0, k.tile)
    glass(s * 5, 5.24, 0.09, 3.56, 5.61, 3)
    for (let j = 0; j < 11; j++) B(s * 5, 5.39 + 0.51 * j, 0.265, 3.78, 0.089, 0.29, 0x684632)
  }
  for (let i = -11; i <= 11; i++) B(i * 0.694, 11.59, 1.04, 0.145, 0.26, 3.61, dark)
  put(ledge, 0, 11.92, -0.32, 17.9, 0.39, 6.52, cream, 0, k.plaster)
  B(0, 8.1, 0.33, 5.1, 6.9, 0.84, 0xd0965e)
  sign(0, 8.41, 0.782, 3.65, 3.41, 'JP', '#e55c1b')
  sign(0, 6.39, 0.782, 3.65, 0.68, 'SUPERSTORE', '#e55c1b')
  B(2.36, 2.47, -5.86, 3.87, 4.63, 0.33, 0x211722)
  B(2.36, 4.05, -0.16, 4.61, 0.54, 1.62, dark)
  sign(2.36, 4.05, 0.686, 3.85, 0.46, 'JP SUPERSTORE   ↑', '#33291d')
  for (let i = 0; i < 5; i++) B(2.36, 4.21, -i * 0.12, 3.67, 0.052, 0.09, 0xffe6b9, 0, lit)
  // Recess the up escalator past the return of the Häagen-Dazs shop.
  for (let j = 0; j < 21; j++) B(2.36, 0.115 + j * 0.084, -j * 0.25, 2, 0.17 + j * 0.168, 0.26, 0x6a6c68)
  for (const x of [1.24, 3.48]) {
    B(x, 2.27, -2.5, 0.133, 1.49, 6.22, 0x334049, 0, pane, 0.588)
    B(x, 2.86, -2.5, 0.16, 0.161, 6.27, iron, 0, undefined, 0.588)
  }
  B(-3, 3.79, 0.66, 6.6, 0.86, 1.76, 0x781c32)
  sign(-3, 3.79, 1.553, 5.1, 0.75, 'Häagen-Dazs', '#79182e')
  // The setback between the two JP facades is an open pedestrian apron.
  // A single cambered mesh ties the sloping pavement to the flat shop
  // landings. Keep the trees and expansion joints on that same surface.
  frame(north.start[0], 0, north.start[1], north.yaw)
  const apron = new T.BufferGeometry(),
    pos = [],
    index = []
  const widths = [14.09, 15, 16, 17, 18, 35.7, 42.88]
  for (let i = 0; i <= 54; i++) {
    const t = i - 63
    for (let j = 0; j < widths.length; j++) {
      const d = widths[j],
        id = pos.length / 3,
        back = id - widths.length
      pos.push(d, apronHeight(d, t) - 0.013, t)
      if (i && j) index.push(back - 1, id - 1, id, back - 1, id, back)
    }
  }
  apron.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  apron.setIndex(index)
  apron.computeVertexNormals()
  put(apron, 0, 0, 0, 1, 1, 1, 0xd9bf9e, 0, k.paving)
  B(25.34, 8.36, -9.04, 21.06, 4.4, 0.23, 0xb4886c)
  for (const [d, t] of [
    [17.81, -58],
    [17.16, -38],
    [20.93, -29],
  ]) {
    const h = apronHeight(d, t)
    B(d, h + 0.12, t, 2.3, 0.87, 4.65, 0xb79068, 0, k.tile)
    if (t !== -29) palm(d, t, 7.64 + Math.cos(t), 0.91, true, h + 0.36, true)
    for (let i = -3; i <= 3; i++)
      k.trees.clump(d - 0.38, h + 0.53, t + i * 0.62, 1.12, 0.82 + 0.18 * Math.sin(i), i)
  }
  // Keep the angled return behind the ice cream parlour, including
  // its projecting lower display panels.
  lot(north, 34.56, -60.1, 0.19)
  B(0, 5.15, -11, 27, 15.2, 23, 0xe5b779)
  for (let j = -3; j <= 3; j++) {
    const a = j * 3.31
    B(a, 6.53, 0.77, 2.97, 9.43, 0.33, 0xb8956a, 0, k.tile)
    B(a, 7.38, 1.06, 2.58, 4.17, 0.29, 0x534738, 0, k.upper)
    for (let i = -4; i <= 4; i++) B(a + i * 0.28, 7.37, 1.23, 0.086, 4.3, 0.19, dark)
    B(a, 3.27, 1.07, 2.81, 3.64, 0.25, 0x374348, 0, k.upper)
    B(a, 5.26, 1.67, 3.35, 0.23, 1.62, cream)
    B(a, 11.33, 1.28, 3.48, 0.37, 1.72, dark)
  }
  B(0, 12.94, -10.8, 27.52, 0.42, 23.46, cream)
  flush(scene, true)
  // The TGI Fridays terrace and its higher hotel backdrop sit behind
  // the small, independently roofed building right at the intersection.
  lot(north, 39.6, -23, 0.11)
  B(0, 4.47, -12.3, 29, 15.2, 25.1, 0xe4b270)
  B(0, 12.13, -12.3, 29.5, 0.33, 25.7, cream)
  B(1, 7, -0.44, 21, 13.98, 10.89, 0xd8ad7a)
  B(1, 13.97, -0.34, 21.3, 0.26, 11.28, cream)
  // Divide the high blank stucco into inset bays below the parapet.
  for (let j = -3; j <= 2; j++) {
    const x = j * 2.99 + 0.11
    B(x, 10.82, 5.044, 0.069, 6.16, 0.106, 0xb38b61)
    B(x, 13.53, 5.17, 2.99, 0.081, 0.4, 0xf0cf9b)
    if (j % 2 === 0) B(x, 13.466, 5.27, 0.21, 0.038, 0.12, 0xffdfad, 0, lit)
  }
  // Recessed window ribbon in the rough stone stair core behind Pika's.
  // The side facing the feeder is visible all the way across the junction.
  B(9.8, 6.64, 3.7, 6.63, 14.64, 4.42, 0x998572, 0, k.tile)
  const limestone = [0xb29880, 0x8f786d, 0xbaa18e, 0xbda99a, 0x958273, 0xa68c7e]
  for (let j = 0; j < 26; j++) {
    const h = 4.18 + j * 0.38
    if (h > 9.48 && h < 10.75) continue
    for (let i = 0; i < 6; i++) {
      const x = 6.53 + i * 1.1 + (j % 2) * 0.52
      const w = Math.min(1.08, 13.11 - x)
      B(
        x + w / 2,
        h,
        5.93,
        w,
        0.368,
        0.088 + 0.038 * Math.sin(i + j),
        limestone[(j * 7 + i * 5) % 6],
        0,
        k.tile,
      )
    }
  }
  B(9.8, 9.44, 6.1, 6.64, 0.13, 0.46, stone)
  for (const x of [7.18, 9.8, 12.43]) {
    B(x, 9.331, 6.192, 0.214, 0.086, 0.184, iron)
    B(x, 9.276, 6.192, 0.16, 0.036, 0.149, 0xffe7bf, 0, lit)
  }
  // The service face steps up to the set-back Guam Plaza tower.
  B(-9.64, 12.78, -8.37, 7.49, 11.66, 8.54, 0xdab891)
  B(-9.64, 18.66, -8.37, 7.68, 0.15, 8.73, cream)
  sign(-9.64, 17.11, -4.071, 5.92, 0.96, 'GUAM PLAZA', '#d6b690', '#385273')
  for (let i = 0; i < 5; i++) {
    B(14.61, 4.16, -3.02 - i * 4.8, 0.38, 15.65, 0.62, 0xd1a66d)
    B(14.57, 6.76, -3.92 - i * 4.8, 0.38, 5.32, 0.55, 0x584133)
  }
  for (let i = 0; i < 4; i++) B(14.58, 3.3 + i * 2.88, -12.29, 0.46, 0.086, 24.46, 0xc29664)
  // A raised hedge on the corner, below the five dark clerestory openings.
  palm(11.32, 7.18, 6.16, 0.78, true, -0.4, true)
  for (let i = 0; i < 8; i++)
    k.trees.clump(10.67 + Math.sin(i * 1.7), 0.49, 6.69 + i * 0.58, 2.28, 2.38 + Math.cos(i), i)
  for (let i = -2; i <= 2; i++) B(9.8 + i * 1.04, 10.12, 5.972, 0.73, 0.87, 0.181, 0x1f2d3a, 0, k.upper)
  for (let i = -7; i < 7; i++) B(i * 0.96 - 4, 7.84, 5.17, 0.74, 2.1, 0.17, 0xb33926, 0, undefined, 0, -0.42)
  sign(-4.59, 7.84, 5.32, 6.98, 1.49, 'TGI FRIDAYS', '#fff7e9', '#251e1a')
  glass(-0.64, 0.84, 5.16, 16.1, 3.72, 11)
  // Two diagonal eaves converge at the side street. A raised crease
  // splits the triangular red roof into the two visible pitches.
  const canopy = new T.BufferGeometry()
  const peak = [-9, 5.85, 6.1],
    corner = [-1.5, 4.45, 16.53],
    end = [13.46, 4.45, 5.31],
    start = [-11.8, 4.45, 5.31]
  canopy.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [...start, ...corner, ...peak, ...peak, ...corner, ...end, ...end, ...peak, ...start],
      3,
    ),
  )
  canopy.computeVertexNormals()
  const canvas = k.matte.clone()
  canvas.side = T.DoubleSide
  put(canopy, 0, 0, 0, 1, 1, 1, 0xbe462c, 0, canvas)
  for (const [x, , z] of [start, end]) {
    const dx = x - corner[0],
      dz = z - corner[2],
      w = Math.hypot(dx, dz),
      a = Math.atan2(-dz, dx)
    B(x - dx / 2, 4.37, z - dz / 2, w, 0.21, 0.23, 0x923623, a)
    B(x - dx / 2, 2.02, z - dz / 2, w, 0.081, 0.096, iron, a)
    B(x - dx / 2, 0.32, z - dz / 2, w, 1.06, 0.37, 0xa44032, a)
    for (let j = 0; j < 24; j++) {
      const b = x - (j * dx) / 24,
        c = z - (j * dz) / 24
      if (j % 4 === 0) B(b, 2.51, c, 0.132, 3.89, 0.136, iron)
      B(b, 1.42, c, 0.044, 1.19, 0.052, iron)
      if (j % 2 === 0) k.trees.clump(b, 0.64, c, 1.81, 1.36 + 0.21 * Math.sin(j), j)
      const du = peak[0] - b,
        dv = peak[2] - c,
        l = Math.hypot(du, dv)
      B(
        b + du / 2,
        5.18,
        c + dv / 2,
        Math.hypot(l, 1.4),
        0.055,
        0.058,
        0xda5f3b,
        Math.atan2(-dv, du),
        undefined,
        0,
        Math.atan2(1.4, l),
      )
    }
  }
  for (let i = 0; i < 17; i++) {
    const z = 5.6 + i * 0.64,
      w = 24.99 * (1 - i / 17)
    B(0.79 - 0.128 * i, 0.21, z, w, 1.14, 0.67, 0xa44e32, 0, k.tile)
  }
  // Recessed shop windows and a masonry return between food and retail.
  for (let i = 0; i < 4; i++) {
    B(-12.17 + i * 1.56, 7.56, 1.23, 1.27, 3.1, 0.12, 0x394147, 0, k.upper)
    B(-12.17 + i * 1.56, 7.53, 1.33, 0.054, 3.1, 0.069, dark)
  }
  flush(scene, true)
  // Little Pika's. Front steps face across the junction, the red side
  // awning shelters a separate, shallower approach along the street.
  lot(north, ...pika, pikaLevel - section(north, pika[1])[1])
  const pikaHem = canvasHem(),
    dishes = menuDishes(),
    red = 0x985046,
    wood = 0x4d3026
  B(0, -0.68, 0, 11.96, 3.55, 8.43, 0xffebcc)
  B(0, 1.101, 0, 12.07, 0.093, 8.53, 0x9e553e, 0, k.tile)
  // Four folded standing-seam roof planes, with seams cut at the hips.
  const roof = new T.BufferGeometry(),
    verts = []
  for (const side of [-1, 1]) {
    const a = [-6.45, 4.49, 4.79 * side],
      b = [6.45, 4.49, 4.79 * side],
      c = [1.66, 6.64, 0],
      d = [-1.66, 6.64, 0],
      e = [6.45 * side, 4.49, -4.79],
      f = [6.45 * side, 4.49, 4.79]
    for (const tri of [
      [a, b, c],
      [c, d, a],
      [e, f, side > 0 ? c : d],
    ]) {
      const [v, w, t] = tri.map((p) => new T.Vector3(...p))
      if (w.sub(v).cross(t.sub(v)).y < 0) tri.reverse()
      verts.push(...tri.flat())
    }
    for (let j = -23; j <= 23; j++) {
      const x = j * 0.27,
        len = Math.min(4.79, 6.45 - Math.abs(x))
      B(
        x,
        4.523 + len * 0.224,
        side * (4.79 - len / 2),
        0.035,
        0.045,
        len * 1.096,
        0xb5b2a8,
        0,
        undefined,
        0.422 * side,
      )
      if (Math.abs(x) < 4.79) {
        const l = 4.79 - Math.abs(x)
        B(
          side * (6.45 - l / 2),
          4.525 + l * 0.224,
          x,
          l * 1.096,
          0.042,
          0.036,
          0xb5b2a8,
          0,
          undefined,
          0,
          -0.422 * side,
        )
      }
    }
  }
  roof.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  roof.computeVertexNormals()
  put(roof, 0, 0, 0, 1, 1, 1, 0xd5d0c2, 0, k.matte)
  B(0, 4.413, 0, 12.92, 0.17, 9.57, wood)
  // Thin standing seam edge and dark, regularly spaced canopy brackets.
  for (const side of [-1, 1]) {
    B(0, 4.526, 4.81 * side, 13, 0.106, 0.126, 0xd5cbb9)
    B(6.47 * side, 4.526, 0, 0.126, 0.106, 9.67, 0xd5cbb9)
    for (let j = -7; j <= 7; j++)
      B(j * 0.79, 3.84, 4.67 * side, 0.082, 0.118, 1.74, wood, 0, k.matte, side * 0.18)
  }
  B(0, 3.96, 4.01, 12.39, 0.154, 2.93, red, 0, undefined, 0.164)
  B(0, 3.573, 5.44, 12.36, 0.34, 0.126, red, 0, pikaHem)
  for (let i = -24; i <= 24; i++) put(k.ball, 0.251 * i, 3.42, 5.45, 0.141, 0.09, 0.059, red)
  for (const x of [-5.86, -2.68, 1.41, 5.86]) {
    B(x, 2.79, 4.03, 0.163, 3.26, 0.18, wood)
    B(x, 4.25, 4.07, 0.29, 0.22, 0.38, wood)
  }
  for (let i = 0; i < 7; i++) {
    const h = (7 - i) * 0.163
    B(0.11, h * 0.5, 4.35 + i * 0.31, 1.98, h, 0.335, 0x764637, 0, k.tile)
    B(0.11, h, 4.498 + i * 0.31, 2, 0.026, 0.046, 0xc29a74)
  }
  for (const s of [-1, 1]) {
    const x = 0.11 + s * 1.09
    B(x, 0.54, 5.27, 0.174, 1.26, 2.25, cream, 0, undefined, 0.479)
    B(x, 1.55, 5.27, 0.07, 0.068, 2.53, wood, 0, undefined, 0.479)
    for (let i = 0; i <= 2; i++) B(x, 1.46 - 0.48 * i, 4.23 + 0.96 * i, 0.071, 0.946, 0.071, wood)
    B(s * 3.58, 2.19, 4.172, 4.8, 0.088, 0.11, wood)
    for (let j = 0; j <= 20; j++) B(s * (1.34 + j * 0.226), 1.62, 4.164, 0.068, 1, 0.066, wood, 0, boards)
    for (let j = 0; j < 5; j++)
      k.trees.clump(s * (2.01 + 0.831 * j), 0.01, 4.86, 1.46, 1.35 + 0.12 * Math.sin(j), j)
  }
  // Twin lanterns and suspended sockets at the edge of the café terrace.
  for (const side of [-1, 1]) {
    const x = side * 1.26
    B(x, 2.86, 4.282, 0.29, 0.53, 0.17, wood)
    B(x, 2.87, 4.39, 0.17, 0.399, 0.09, 0xffde99, 0, lit)
    B(x, 3.15, 4.34, 0.36, 0.081, 0.32, iron)
  }
  for (let i = -7; i <= 7; i++) {
    const h = 3.32 + 0.106 * Math.cos(i * 0.92)
    B(i * 0.79, h + 0.132, 5.27, 0.034, 0.264, 0.034, iron)
    put(k.ball, i * 0.79, h, 5.27, 0.057, 0.075, 0.057, 0xffc478, 0, lit)
  }
  // Menu photographs in the reference occupy a single board on the rail.
  B(-3.55, 1.91, 4.32, 2.56, 0.86, 0.08, cream)
  for (let i = -2; i <= 2; i++)
    for (const j of [-1, 1])
      put(
        k.ball,
        -3.55 + i * 0.48,
        1.91 + j * 0.195,
        4.383,
        0.215,
        0.17,
        0.019,
        [0xffceac, 0xffffdb, 0xb6ffc6][(i + 5 + j) % 3],
        0,
        dishes,
      )
  put(k.ball, 4.31, 1.59, 4.32, 0.767, 0.767, 0.124, 0xfff7ed, 0, sunsetPlaque())
  sign(4.31, 1.56, 4.46, 1.25, 0.36, 'little PIKA’S', '#f8993f', '#612a22')
  for (let i = 0; i < 12; i++) {
    const f = i / 11
    B(5.6 + 0.64 * f, 0.29, 4.96 - 6 * f, 1.67, 1.13, 0.57, cream)
    k.trees.clump(5.67 + 0.64 * f, 0.67, 4.96 - 6 * f, 1.61, 1.43 - 0.48 * f, i)
  }
  // Café service side, with its own lower stair and kerb-side tables.
  lot(north, pika[0], pika[1], pika[2] - pi / 2, pikaLevel - section(north, pika[1])[1])
  for (const side of [-1, 1]) {
    B(side * 2.51, 0.565, 7.21, 2.84, 1.12, 0.24, cream)
    k.trees.clump(side * 2.51, 0.36, 7.53, 1.51, 1.57, side)
    B(side * 1.12, 1.45, 7.68, 0.048, 0.057, 1.97, iron, 0, undefined, 0.59)
    for (const j of [0, 1]) B(side * 1.12, 1.52 - 0.86 * j, 7.08 + 1.27 * j, 0.052, 0.93, 0.055, iron)
    for (let j = 0; j < 5; j++) B(side * 3.32, 2.36, 3.31 + 0.767 * j, 0.094, 2.48, 0.092, wood)
  }
  B(0, 3.8, 5.36, 8.7, 0.164, 4.31, red, 0, undefined, 0.176)
  B(0, 3.303, 7.46, 8.7, 0.318, 0.13, red, 0, pikaHem)
  for (let j = -4; j <= 4; j++) {
    B(j * 0.936, 3.611, 5.83, 0.067, 0.087, 3.15, wood, 0, undefined, 0.176)
    put(k.ball, j * 0.936, 3.122, 7.35, 0.054, 0.072, 0.054, 0xffcb8e, 0, lit)
  }
  sign(0.3, 3.48, 7.55, 3.43, 0.732, 'little PIKA’S', '#fff7e5', '#ae4e33')
  for (const s of [-1, 1]) {
    B(s * 4.08, 2.29, 7.12, 0.116, 2.73, 0.136, wood)
  }
  for (const side of [-1, 1]) {
    B(side * 2.57, 0.74, 7.64, 2.7, 0.99, 0.86, 0x854939)
    for (let i = 0; i < 5; i++)
      k.trees.clump(side * (1.38 + 0.593 * i), 1.111, 7.65, 0.78, 0.66 + 0.14 * Math.sin(i), i)
  }
  B(0, 0.065, 6.63, 8.4, 2.09, 1.31, 0x995243)
  B(0, 1.125, 6.62, 8.41, 0.044, 1.34, 0x9e553e, 0, k.tile)
  for (let i = 0; i < 6; i++) B(0, 0.095 * (6 - i), 7.405 + i * 0.283, 2.1, 0.19 * (6 - i), 0.29, 0x8c4833)
  flush(scene, true)
  // The tall blank return across the side road belongs to DFS. Step it
  // back behind the last bay of the arched frontage, facing the crosswalk.
  lot(north, 43, 12.61, -pi / 2, junctionHeight(0) - section(north, 12.61)[1])
  B(0, 3.83, -10.82, 31.3, 14.84, 21.65, 0xeeeae5)
  B(0, 11.32, -10.82, 31.57, 0.24, 21.88, white)
  B(-7.1, 4.18, 0.36, 10.8, 14.73, 0.87, 0xf9f7f4)
  for (const x of [-7.1, 7.82]) {
    const z = x < 0 ? 0.81 : 0.016
    B(x, 8.36, z, 0.49, 3.04, 0.18, 0x48454b)
    B(x, 9.94, z, 2.64, 0.49, 0.18, 0x48454b)
    sign(x, 5.76, z + 0.045, 6.53, 0.86, 'G A L L E R I A', '#f3f0ee', '#4d4444')
    for (const side of [-1, 1]) B(x + side * 4.64, 4.76, z, 0.048, 10.66, 0.095, 0xcec8bd)
  }
  B(0, 0.04, 1.07, 31.38, 0.29, 2.33, 0xebdbce)
  // Covered bus stop with open boarding edge.
  lot(north, 10.79, -38.5)
  for (const i of [-1, 1]) B(i * 2.73, 1.39, 0, 0.123, 3.41, 0.129, iron)
  B(0, 3.04, 0.18, 6.03, 0.18, 1.98, iron)
  B(0, 2.79, 1.08, 5.93, 0.44, 0.12, 0xbe4d33)
  sign(0, 2.8, 1.151, 4.75, 0.43, 'TUMON   •   BUS STOP', '#a53222')
  B(0, 0.47, 0.27, 4.41, 0.15, 0.62, stone)
  for (const a of [-1, 1]) B(a * 1.73, 0.11, 0.27, 0.18, 0.66, 0.54, iron)
  B(2.19, 1.53, 0, 0.76, 1.28, 0.16, cream)
  for (let i = 0; i < 6; i++) B(2.19, 1.19 + i * 0.123, 0.09, 0.58, 0.034, 0.02, iron)
  flush(scene, true)
  // Meskla Dos. The older arched entry and the later red canvas return
  // are visible from different sides of the building.
  lot(north, 22, -143)
  arcade(23, 7.95, 5, 0xe5d0ac, 0x935044, true, 'dos')
  put(pier, 0, 6.3, 2.42, 5.68, 5.62, 4.81, cream, 0, k.tile)
  for (const s of [-1, 1]) B(s * 2.4, 1.74, 2.42, 0.88, 3.6, 4.81, cream, 0, k.tile)
  B(0, 8.97, 2.57, 6.78, 0.39, 6.35, white)
  // Open steel cupola above Dos' white return. Keep the view through it.
  for (const side of [-1, 1]) {
    for (const x of [-0.78, 0.78]) B(x, 10.61, 3.01 + side * 0.76, 0.095, 1.42, 0.095, iron)
    B(0.49 * side, 11.62, 3.01, 1.33, 0.092, 2.18, iron, 0, k.matte, 0, -0.647 * side)
    B(0, 11.18, 3.01 + side * 0.79, 1.71, 0.119, 0.133, iron)
  }
  B(0, 9.53, 2.64, 4.55, 0.88, 3.6, white)
  for (let j = -5; j <= 5; j++) B(j * 0.6, 9.221, 2.57, 0.061, 0.13, 6.37, 0x8f7867)
  for (let j = 0; j < 4; j++) B(0, 0.062 * (4 - j), 5.16 + j * 0.41, 4, 0.123 * (4 - j), 0.47, 0xbd8b64)
  glass(0, 5.62, 4.91, 2.68, 2.41, 5)
  B(0, -0.155, 6.91, 4, 0.31, 0.66, stone, 0, k.tile)
  B(0, -0.224, 7.38, 4, 0.16, 0.39, stone, 0, k.tile)
  for (let j = 0; j < 6; j++) B(0, 5.79 + j * 0.396, 5.08, 2.7, 0.047, 0.052, 0x729399)
  for (let j = -4; j <= 4; j++) B(j * 0.33, 6.81, 5.08, 0.047, 2.48, 0.06, 0x708486)
  B(0, 5.53, 5.02, 3.22, 0.19, 0.56, white)
  B(0, 4.54, 4.93, 2.41, 1.92, 0.19, 0x462926)
  sign(0, 4.8, 5.04, 2.21, 1.16, 'Dos', '#61282a')
  for (let j = -6; j <= 6; j++) {
    const a = j * 0.182
    B(
      1.51 * Math.sin(a),
      7.65 + 0.93 * Math.cos(a),
      5.01,
      0.38,
      0.14,
      0.34,
      white,
      0,
      undefined,
      0,
      -a * 0.68,
    )
  }
  // Continuous convex fabric with a dark underside and piped valance.
  const fabric = new T.MeshLambertMaterial({ side: T.DoubleSide })
  put(vault, 0, 3.24, 5.973, 5.08, 1.94, 2.56, 0x202839, 0, fabric)
  for (let j = -12; j <= 12; j++) {
    const angle = 0.0812 * j
    B(2.9718 * Math.sin(angle), 2.049 + 1.94 * Math.cos(angle), 7.214, 0.251, 0.435, 0.091, 0x1e2532)
  }
  for (const side of [-1, 1]) {
    B(side * 1.977, 3.109, 5.565, 0.063, 0.086, 2.05, 0xe9c892, 0, lit)
    for (const h of [0.47, 4.14, 8.81])
      put(pier, side * 2.49, h, 4.384, 0.68, 0.113, 0.87, 0xce9d72, 0, k.plaster)
  }
  sign(0, 3.67, 7.28, 1.33, 0.71, 'Dos', '#1c2330')
  B(-3.93, -0.14, 4.84, 1.81, 1.2, 2.54, stone)
  k.trees.clump(-3.96, 0.44, 4.84, 1.37, 1.34, -1)

  for (const a of [-1, 1]) {
    B(a * 2.27, 1.5, 6.89, 0.097, 3.22, 0.097, iron)
  }
  // South-facing terrace in front of the Dos return. Keep the through walk open.
  // On the sloping block this terrace sits three risers below the
  // arcade. Step it again towards the downhill pavement.
  lot(north, 22, -143, 0, -0.59)
  B(6.4, -0.544, 4.42, 7.48, 1.131, 5.09, 0xaf6442, 0, k.tile)
  for (let j = 0; j < 5; j++) {
    const v = 7.092 + j * 0.309
    B(8.52, -0.534 - 0.074 * j, v, 3.31, 1.079 - 0.148 * j, 0.313, 0xb65e3c, 0, k.tile)
    B(8.52, 0.014 - 0.148 * j, v + 0.14, 2.943, 0.026, 0.053, 0xde9a74)
  }
  for (let j = 0; j < 4; j++)
    B(6.36, 0.072 * (4 - j), 2.15 + j * 0.284, 7.22, 0.144 * (4 - j), 0.293, 0xc58b65, 0, k.tile)
  for (let j = 0; j < 16; j++) B(6.4, 0.026, 2.24 + j * 0.303, 7.47, 0.011, 0.014, 0x724230)
  for (const x of [3.015, 9.916]) {
    put(pier, x, 0.466, 6.509, 0.421, 0.959, 0.398, 0xb8643e, 0, k.tile)
    put(pier, x, 0.98, 6.509, 0.496, 0.079, 0.453, 0xe19961, 0, k.tile)
    // Solid cheeks contain the tread ends down to the sidewalk.
    const edge = x < 5 ? 6.928 : 10.016
    B(edge, -0.452, 7.686, 0.411, 0.953, 1.917, 0xb06141, 0, k.tile, 0.44)
    B(edge, 0.019, 7.868, 0.443, 0.067, 1.955, 0xe29b6b, 0, k.tile, 0.44)
  }
  for (const x of [4.34, 6.53, 8.72]) {
    B(x, 2.08, 2.956, 1.87, 2.86, 0.122, 0x30211c)
    B(x, 2.14, 3.038, 1.738, 2.461, 0.056, 0x3e352e, 0, k.pane)
    for (const y of [1.16, 2.64, 3.21]) B(x, y, 3.09, 1.82, 0.066, 0.084, 0x201d1d)
    B(x, 2.08, 3.089, 0.071, 2.84, 0.084, 0x231e1d)
  }
  B(6.35, 3.58, 4.42, 7.62, 0.094, 5.38, 0x972631, 0, undefined, 0.19)
  for (let j = 0; j <= 10; j++) {
    const x = 2.625 + 0.748 * j
    B(x, 3.499, 4.42, 0.049, 0.058, 5.38, 0x3c3029, 0, undefined, 0.19)
    put(pole, x, 2.884, 7.076, 0.194, 0.119, 0.194, 0x9b222c, 0, k.plaster, pi / 2)
  }
  B(6.35, 3.02, 7.08, 7.68, 0.224, 0.113, 0x8b2531)
  for (let j = 0; j < 19; j++) B(9.94 - j * 0.397, 2.91, 7.091, 0.368, 0.109, 0.104, 0xab303b)
  for (const x of [9.92, 3.03]) {
    B(x, 1.56, 6.91, 0.07, 3.12, 0.07, iron)
    B(x, 1.927, 6.4, 0.057, 1.61, 0.059, iron, 0, undefined, -0.67)
    B(x, 0.16, 4.72, 0.29, 0.32, 3.52, 0xb86141)
    B(x, 0.927, 4.72, 0.32, 0.113, 3.52, 0xc67c53)
    for (let j = 0; j < 9; j++) {
      B(x, 0.581, 3.22 + j * 0.37, 0.137, 0.61, 0.136, cream)
      B(x, 0.447, 3.22 + j * 0.37, 0.181, 0.157, 0.18, cream)
    }
  }
  // The side view shows a red return, with the brick balusters
  // continuing behind the first column. Table tops sit below the sill.
  for (const dx of [-1, 1]) {
    const u = 6.35 + 3.782 * dx
    B(u, 3.428, 4.47, 0.103, 0.342, 5.26, 0x992a31, 0, undefined, 0.19)
    for (let j = 0; j < 14; j++) {
      const z = 2.085 + 0.367 * j
      B(u, 3.23 - (z - 4.47) * 0.192, z, 0.115, 0.095, 0.327, 0xb43238)
    }
  }
  for (const x of [4.17, 6.161, 8.37]) {
    B(x, 0.782, 4.721, 0.921, 0.079, 1.066, 0x945d42)
    B(x, 0.395, 4.721, 0.106, 0.783, 0.106, iron)
    B(x, 0.063, 4.721, 0.551, 0.071, 0.55, iron)
    for (const d of [-1, 1]) {
      B(x, 0.46, 4.721 + d * 0.768, 0.52, 0.079, 0.524, 0x4d3826)
      B(x, 0.726, 4.721 + d * 0.998, 0.524, 0.622, 0.072, 0x4d3826)
      for (const s of [-1, 1]) B(x + s * 0.217, 0.209, 4.721 + d * 0.768, 0.049, 0.422, 0.489, iron)
    }
  }
  // The half wall under the awning returns across the side facing the road.
  // Leave the downhill end open at the foot of the steps.
  B(5.04, 0.154, 6.53, 3.92, 0.324, 0.386, 0xab583c, 0, k.tile)
  B(5.04, 0.93, 6.53, 3.99, 0.104, 0.425, 0xdd8a64, 0, k.tile)
  for (let j = 0; j < 10; j++) {
    const x = 3.36 + 0.361 * j
    put(pole, x, 0.59, 6.53, 0.094, 0.593, 0.094, cream)
    for (const h of [0.34, 0.825]) B(x, h, 6.53, 0.176, 0.115, 0.185, cream)
    put(pole, x, 0.46, 6.53, 0.129, 0.217, 0.129, cream)
  }
  put(pier, 6.982, 0.463, 6.53, 0.369, 0.929, 0.387, 0xb9684a, 0, k.tile)
  // Small bed in front of the return, kept inside the lot.
  B(4.946, -0.34, 7.214, 3.829, 0.782, 1.129, 0xb65940, 0, k.tile)
  B(4.946, 0.052, 7.214, 3.744, 0.058, 1.021, 0x553c31)
  for (let j = 0; j < 5; j++) plant(3.43 + j * 0.738, 0.072, 7.237, 0.729, 0.391 + 0.174 * Math.cos(j), j)
  for (const x of [4.96, 7.87]) {
    const z = 4.71
    put(pole, x, 0.503, z, 0.064, 0.89, 0.064, iron)
    put(pole, x, 0.894, z, 0.595, 0.088, 0.595, 0x9b663b)
    put(pole, x, 0.09, z, 0.28, 0.106, 0.28, iron)
    for (const side of [-1, 1]) {
      put(pole, x, 0.294, z + side * 0.916, 0.254, 0.46, 0.254, 0x603f2b)
      put(pole, x, 0.52, z + side * 0.916, 0.298, 0.088, 0.298, 0xc57943)
      put(pier, x, 0.74, z + side * 1.147, 0.55, 0.48, 0.088, 0xaa6241, 0, k.plaster)
    }
    B(x, 1.037, z, 0.183, 0.202, 0.112, 0xffe0ac)
    B(x, 2.905, z, 0.041, 0.92, 0.041, iron)
    put(pole, x, 2.437, z, 0.233, 0.106, 0.233, 0xffe4a6, 0, lit)
  }
  lot(north, 22, -143)
  sign(2.28, 1.65, 4.91, 0.69, 0.93, 'M E N U', '#542d25')
  for (const [t, w] of [
    [-121.5, 13.2],
    [-161, 10],
  ]) {
    lot(north, 21, t)
    arcade(w, 8.78, 4, t === -121.5 ? 0xcd8366 : cream, dark)
  }
  flush(scene, true)
  // The entrance drive opposite the northern shops. The offset of
  // the gateway and the return to the hotel are estimated from the bend.
  lot(north, -17.8, -134)
  // Match the uphill and downhill corners to the existing sloped walk.
  // In this frame local X points uphill and Z points back to the street.
  const [, grade, slope] = section(north, -134)
  const angle = Math.atan(slope)
  const mouth = 2.8 * Math.cos(angle)
  const corners = []
  for (const front of [true, false]) {
    for (const side of [-1, 1]) {
      const u = 5.89 * side
      const t = -134 - u * Math.cos(angle) - mouth * Math.sin(angle)
      const y = section(north, t)[1] - grade
      corners.push(u, front ? y : 0.01, front ? mouth : -5)
    }
  }
  const apronFace = new T.BufferGeometry()
  apronFace.setAttribute('position', new T.Float32BufferAttribute(corners, 3))
  apronFace.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 12, 0, 0, 8, 12, 8], 2))
  apronFace.setIndex([0, 1, 2, 1, 3, 2])
  apronFace.computeVertexNormals()
  put(apronFace, 0, 0, 0, 1, 1, 1, 0x837971, 0, k.asphalt)
  const teal = 0x147a82
  // Rise above the planted bank at the back of the lot.
  B(0, -0.846, -15, 11.8, 2.11, 20.02, 0x716e69, 0, k.asphalt, 0.02)
  for (const side of [-1, 1]) {
    B(side * 5.82, 0.14, -15, 0.23, 0.42, 20.02, cream, 0, k.plaster, 0.02)
    B(side * 5.36, 0.231, -15, 0.103, 0.023, 19.98, white, 0, k.matte, 0.02)
    B(side * 6.92, -0.22, -13, 2.13, 1.02, 24, 0x839648, 0, k.plaster, 0.02)
    for (const z of [-6, -14]) palm(side * 6.85, z, 8.75, 0.78, true, 0, true)
  }
  for (const side of [-1, 1]) {
    const x = side * 7.26
    B(x, 2.4, 0, 3.13, 6.62, 1.03, white)
    B(x, 3.41, 0.544, 2.23, 4.45, 0.16, teal)
    B(x, 5.87, 0, 3.35, 0.31, 1.23, cream)
    for (const d of [-1, 1]) B(x + d * 1.41, 2.32, 0.62, 0.24, 6.92, 0.34, 0xf7f4ed)
    put(k.ball, x, 4.4, 0.66, 0.72, 0.72, 0.08, 0xe6dbc3)
    for (let j = -3; j <= 3; j++) {
      const h = Math.sqrt(0.48 - (j * 0.18) ** 2)
      B(x + j * 0.18, 4.4, 0.76, 0.12, 2 * h, 0.048, teal)
    }
    sign(x, 2.9, 0.658, 2.16, 0.52, 'Guam Reef', '#176e76')
    sign(x, 2.46, 0.658, 1.85, 0.29, 'H O T E L', '#176e76', '#ffeaad')
    for (let j = -1; j <= 1; j++) k.trees.clump(x + j * 0.86, -0.12, 1.09, 1.38, 1.07, j + side)
  }
  B(0, -0.14, -26.7, 12, 1.1, 3.5, 0x716e69, 0, k.asphalt)
  B(0, 2.65, -28.31, 13.42, 5.03, 0.67, 0x584c3e)
  glass(0, 0.4, -27.92, 12.92, 4.6, 8)
  B(0, 5.25, -23.61, 19.45, 0.75, 11.54, white)
  B(0, 4.87, -18, 19.4, 0.15, 0.44, teal)
  for (const side of [-1, 1]) {
    for (const z of [-19, -25]) put(pole, side * 5.38, 2.57, z, 0.43, 5.36, 0.43, cream)
    B(side * 10.88, 2.7, -23.6, 8.63, 6.29, 12.47, cream)
    glass(side * 10.85, 0.27, -17.29, 7.91, 4.45, 5)
    for (let i = 0; i < 4; i++) B(side * 3, 4.85, -19 - i * 2.5, 1.87, 0.05, 0.17, 0xffefd5, 0, lit)
  }
  flush(scene, true)
  // The DFS arcade steps back behind the Dusit drive opening.
  // Former DFS gallery. Leave a clear span under the dark stone portal.
  lot(south, 17.85, 98)
  arcade(38, 10.78, 6, cream, iron, false, 'row')
  B(0, 8.06, 0.62, 12.58, 8.67, 1.06, 0x322d2b)
  glass(0, 4.21, 1.23, 11.56, 3.55, 8)
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.76
    B(x, 11.79, 1.191, 1.724, 1.14, 0.099, 0x403d3c, 0, k.tile)
    B(x, 11.113, 1.414, 0.14, 0.109, 0.56, iron)
    B(x, 11.052, 1.622, 0.127, 0.044, 0.128, 0xffead1, 0, lit)
  }
  for (const h of [4.27, 7.77, 12.39]) B(0, h, 1.339, 12.48, 0.078, 0.414, 0x978573)
  sign(0, 10.07, 1.19, 9.89, 1.24, 'T GALLERIA   |   DFS', '#312d2b')
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) B(s * (6.42 + j * 0.21), 6.23, 0.81, 0.112, 12.51, 1.29, stone)
    B(s * 5.95, 1.91, 0.51, 0.68, 3.82, 1.19, 0x322d2b)
    put(ledge, s * 12.58, 3.33, 0.28, 9.62, 0.48, 0.8, iron)
    for (let j = 0; j < 3; j++) plant(s * (10 + j * 2.88), 0.09, 1.27, 0.84, 1.36, j + s)
  }
  lot(south, 19.4, 134)
  arcade(29, 8.85, 5, 0xf2eadf, 0xf07835, false, 'row')
  put(ledge, 4.35, 3.57, 1.41, 20.25, 1.05, 3.12, 0xf57836)
  for (const h of [3.066, 4.036]) B(4.31, h, 2.934, 17.57, 0.053, 0.151, 0xae4918)
  for (let i = 0; i < 5; i++) B(4.18 + 2.14 * i, 3.55, 2.979, 0.026, 0.943, 0.019, 0xbf4e17)
  sign(-0.86, 3.57, 2.984, 5.52, 0.91, 'GIFT  GUAM', '#f57836', '#2a2424')
  // Half barrel canopy with rolled seams over the side entrance.
  const hood = new T.CylinderGeometry(1, 1, 1, 28, 1, true, -pi / 2, pi)
  for (const [z, d] of [
    [1.98, 3.88],
    [3.94, 0.075],
    [2.06, 0.062],
    [0.15, 0.07],
  ])
    put(hood, -10.1, 2.67, z, 2.08, d, d > 1 ? 0.91 : 0.94, d > 1 ? 0x1e2028 : iron, 0, k.matte, -pi / 2)
  for (const s of [-1, 1])
    for (const z of [0.18, 2.08, 3.85]) put(pole, -10.1 + s * 2.04, 1.38, z, 0.053, 2.7, 0.053, iron)
  sign(-10.1, 2.98, 3.98, 2.76, 0.55, 'Puff Supply', '#191b22')
  lot(south, -15.25, 138)
  // Open the end bays to the walk. Low white garden walls with slatted screens.
  for (const s of [-1, 1]) {
    const x = s * 8.32
    B(x, 0.23, -2.6, 0.25, 1.01, 5.31, cream)
    B(x, 0.75, -2.6, 0.33, 0.081, 5.36, 0xe9dfcf)
    for (const z of [-5.05, -2.55, -0.05]) B(x, 2.08, z, 0.141, 2.72, 0.141, 0xb59058)
    for (let j = 0; j < 5; j++) B(x, 1 + j * 0.184, -2.6, 0.079, 0.1, 5.11, 0x886642)
    for (let j = 0; j < 7; j++)
      plant(x + s * 0.42, -0.03, -0.49 - j * 0.68, 0.78, 0.83 + 0.25 * Math.cos(j), j, 0x619334)
    for (const z of [-4, -1.44]) B(x, 2.21, z, 0.047, 1.65, 2.24, 0xa7c9c9, 0, k.pane)
  }
  // Three adjoining peaks over the SandCastle forecourt.
  const sail = new T.CylinderGeometry(0.045, 1, 1, 4, 1, false, pi / 4)
  for (let j = -1; j <= 1; j++) {
    put(sail, j * 5.59, 4.54, -2.21, 4.03, 1.84, 4.32, 0xfff7de)
    put(ledge, j * 5.59, 3.51, -2.21, 5.61, 0.25, 6.12, cream)
    for (const s of [-1, 1]) put(pole, j * 5.59 + s * 2.75, 1.8, 0.52, 0.071, 3.56, 0.071, 0xb59058)
  }
  sign(0, 3.52, 0.868, 4.33, 0.66, 'A N E M O S', '#fbefce', '#155469')
  lot(south, 26, 185, -0.22)
  for (const s of [-1, 1]) {
    B(0, 4.37, -3.95 + s * 2.6, 15.65, 0.21, 5.48, 0x5b402d, 0, k.tile, s * 0.296)
    for (let i = -12; i <= 12; i++)
      B(i * 0.63, 4.476, -3.95 + s * 2.6, 0.047, 0.047, 5.54, 0x856850, 0, k.matte, s * 0.296)
    for (const z of [-8, -4, -0.22]) put(pole, s * 6.93, 1.74, z, 0.144, 3.75, 0.144, 0x694329)
    rainTree(k, s * 9.98, -0.09, -4.52, 8.7 + s, 5.75, 12 + s)
    palm(s * 7.91, 1.41, 6.21 + s * 0.47, 1, true, s * 0.34, true)
    for (let i = 0; i < 11; i++) {
      const a = s * (9.52 + 0.42 * Math.sin(i))
      k.trees.clump(a, -0.23, -9 + i, 2.5, 2.1 + 0.61 * Math.cos(i * 3), i + s)
      plant(a, -0.06, -8 + i, 1.25, 1.6, i * s)
    }
    for (const z of [2.1, 6.2, 10.2]) {
      const x = 3.14 * s
      plant(x, 0, z, 1.45, 1.66, z * s)
      put(pole, x, 0.46, z, 0.09, 1, 0.09, 0x463127)
      put(pole, x, 0.98, z, 0.111, 0.18, 0.111, 0xffcc7a, 0, lit)
    }
  }
  B(0, -0.39, 5.42, 23, 0.69, 11.8, 0x736d63, 0, k.asphalt)
  for (let j = 0; j < 4; j++) B(-10.88 + j * 2.65, -0.037, 6.92, 0.09, 0.019, 5.2, cream)
  k.car(1, -7, 0, 6.8, 0.06, 0x955049)
  sign(0, 3.38, 1.32, 5.51, 0.78, 'GREEN  LIZARD', '#1d4024', '#eee292')
  B(0, 3.38, 1.24, 5.64, 0.89, 0.12, 0x45311e)
  flush(scene, true)
  // Tree-lined gaps frame the service drives instead of exposing the
  // distant, simplified inland vegetation directly behind the shops.
  for (const [t, w] of [
    [155, 11],
    [166, 10],
    [204, 14],
    [222, 22],
    [244, 16],
    [259, 7],
  ]) {
    lot(south, 21, t)
    B(0, -0.84, -4, w, 1.44, 17, 0x8a9648)
    const side = t % 2 ? 1 : -1
    rainTree(k, w * 0.18 * side, -0.15, -2.81, 8.9 + Math.cos(t), 6.1, t)
    palm(-w * 0.34 * side, 2.38, 7.7 + 1.5 * Math.cos(t), 1, true, -0.32, true)
    for (let i = 0; i < w; i++) {
      const x = i - (w - 1) / 2
      k.trees.clump(x, -0.27, -4.4 + Math.sin(i), 3.2, 3.8 + Math.cos(i * 4), i + t)
      if (i < w * 0.35 || i > w * 0.68) {
        k.trees.clump(x, -0.18, 3.36, 1.66, 0.98 + 0.43 * Math.sin(i * 7), t + i)
        plant(x, -0.01, 3.03, 0.86, 1.3 + 0.38 * Math.cos(i * 8), t + i)
      }
    }
  }
  flush(scene, true)
  // Hyatt frontage. Retain the low cream wall, shallow pediment and layered beds.
  lot(south, -20.8, 270)
  B(0, 0.68, -0.28, 14, 1.48, 0.77, 0xd0bea2)
  B(0, -0.65, -2.07, 14.3, 1.36, 8.4, 0x697336)
  B(0, -0.179, 2.187, 14.3, 0.51, 0.182, stone)
  B(0, 1.14, 0.11, 6.64, 2.34, 0.58, cream)
  for (const side of [-1, 1]) {
    B(side * 1.71, 2.63, 0.12, 3.68, 0.17, 0.86, 0xb59b7e, 0, undefined, 0, -0.23 * side)
    for (let j = 0; j < 18; j++) B(side * (j + 0.5) * 0.182, 2.23, 0.09, 0.184, 1.52 - 0.083 * j, 0.59, cream)
    B(side * 5.16, 1.43, -0.21, 3.93, 0.155, 0.98, stone)
  }
  sign(0.67, 1.72, 0.415, 4.31, 0.75, 'H Y A T T', '#f4e6cd', '#504d49')
  sign(0.67, 1.12, 0.415, 4.62, 0.53, 'R E G E N C Y', '#f4e6cd', '#504d49')
  B(-2.24, 1.42, 0.43, 0.92, 0.92, 0.13, 0x60776f, 0, undefined, 0, 0.785)
  for (let i = -10; i <= 10; i++)
    plant(0.69 * i, 0.03, 0.68, 0.79, 0.81 + 0.18 * Math.sin(i), i, i % 2 ? 0x789538 : 0x99ad5a)
  for (let i = -4; i <= 4; i++) {
    k.trees.clump(i * 1.67, 0.055, 1.5, 1.55, 0.51 + 0.21 * Math.cos(i * 3), i)
    if (i % 2) k.trees.clump(i * 1.38, 1.12, -3.1, 3.23, 4.5 + i * 0.36, i)
  }
  for (let i = -2; i <= 2; i++) {
    if (i !== 0) palm(i * 2.63, -2.1, 7 + 1.32 * Math.cos(i * 4), 1, true, -0.53, true)
    plant(i * 2.41, -0.19, -1.75, 1.94, 2.42, i, 0x475d29)
    for (let j = 0; j < 4; j++) k.bush(i * 2.74 + Math.sin(j * 4), 0.05, -1.75 + Math.cos(j * 4), 6.8, j)
  }
  flush(scene, true)
  // Open-sided Park Arcade, street floor food counters below the pub.
  lot(south, 20.62, 277)
  const food = 10.18
  // The west opening runs through to the recessed shop. The two columns
  // next to it frame the change in direction of the upper gallery.
  bound(3.2, 11.2, -13.28, 19, 6)
  B(3.26, 3.33, -8.14 - food / 2, 19.51, 11.71, 16.33 - food, cream)
  B(3.26, 6.17, -food / 2, 19.51, 5.34, food + 0.12, cream)
  B(0, -0.89, -4.62, 28.4, 1.72, 21.54, 0xb2a69c, 0, k.paving)
  B(3.22, 0.028, 0.39, 19.55, 0.153, 8.33, stone, 0, k.tile)
  B(12.94, 1.47, -5.15, 0.17, 4.22, 10.54, cream)
  B(-6.49, 1.47, -5.15, 0.17, 4.22, 10.54, cream)
  // Low white lattice cheek walls on both sides of the dining entrance.
  for (const [a, b] of [
    [-0.36, 1.75],
    [4.77, 12.58],
  ]) {
    for (const y of [0.24, 0.88]) B((a + b) / 2, y, 4, b - a, 0.11, 0.17, white)
    for (let x = a + 0.09; x < b - 0.09; x += 0.23)
      for (const turn of [-0.54, 0.54]) B(x, 0.56, 4, 0.051, 0.71, 0.046, white, 0, k.matte, 0, turn)
  }
  // Short wing behind the drive-through opening.
  B(-10.16, 5.65, -14.6, 8.11, 4.94, 7.51, 0xcdab86)
  glass(-10.16, 4.04, -10.77, 7.84, 3.49, 4)
  B(-10.16, 3.22, -9.22, 8, 0.27, 3.26, 0x9a3326)
  sign(-10.16, 3.81, -10.31, 7.26, 0.96, 'ABANDON SHIP', '#8e312d')
  // The pub has a deep terrace with a separate dark open roof deck.
  glass(3.24, 4.07, 0.15, 19.35, 3.54, 11)
  for (const h of [3.67, 8.16]) {
    const upper = h > 5
    // Stop the lower slab at the diagonal sign. Its former square corner
    // ran right through the Onigiri lettering from the opposite pavement.
    if (upper) B(0, h, 2.12, 26.44, 0.35, 4.83, cream)
    else {
      B(5.3, h, 2.12, 15.37, 0.35, 4.83, cream)
      for (let i = 0; i < 16; i++) {
        const depth = 1.05 + 0.1925 * i
        B(-5.82 + (i + 0.5) * 0.215, h, depth / 2 - 0.21, 0.216, 0.35, depth, cream)
      }
    }
    for (let j = upper ? -3 : -1; j <= 3; j++) B(j * 3.88, h - 0.24, 2.24, 0.52, 0.11, 0.33, 0xffdf96, 0, lit)
  }
  B(-9.5, 8.24, -5.55, 7.2, 0.39, 11.83, cream)
  for (const x of [-12.82, -5.82, -2.57, -0.49, 12.79]) {
    const back = x === -5.82
    const z = back ? 1.07 : 4.18
    put(pier, x, 4.08, z, 0.586, 8.38, 0.632, 0xfff6df, 0, k.tile)
    B(x, 0.72, z, 0.627, 1.51, 0.682, 0x896254)
    B(x, 7.84, z - 2.25, 0.42, 0.41, 4.89, cream)
  }
  for (let j = 0; j <= 39; j++) B(-0.56 + j * 0.34, 4.52, 4.14, 0.042, 1.32, 0.042, iron)
  for (const h of [4.39, 4.79, 5.17]) {
    B(6.22, h, 4.14, 13.61, 0.072, 0.086, iron)
    B(-1.58, h, 4.14, 2, 0.064, 0.079, 0x7f4932)
  }
  const bevel = Math.atan2(3.08, 3.27)
  B(-4.195, 3.66, 2.616, 4.54, 1.27, 0.196, 0x305884, -bevel)
  const mural = tropicalPanel()
  // The coloured mural follows the recessed return; only the fascia projects.
  B(-4.195, 5.85, 1.986, 4.54, 3.12, 0.131, 0x789f46, -bevel)
  for (let j = -2; j <= 2; j++) {
    const a = j * 0.85
    B(
      -4.195 + a * Math.cos(bevel),
      5.85,
      1.986 + a * Math.sin(bevel),
      0.826,
      3.09,
      0.152,
      [0x9b8b9e, 0xc97c50, 0x6c9955, 0xdcb050, 0x629cb2][j + 2],
      -bevel,
      mural,
    )
  }
  for (const h of [3.02, 4.31]) B(-4.195, h, 2.616, 4.59, 0.074, 0.351, cream, -bevel)
  for (const x of [-12.82, -2.57, -0.49, 12.79]) {
    B(x, 1.547, 4.18, 0.686, 0.104, 0.732, 0xc9ad81)
    B(x, 7.665, 4.18, 0.764, 0.18, 0.769, 0xf1e4cb)
  }
  for (const h of [2.907, 4.604, 9.148]) B(6.22, h, 4.586, 12.97, 0.071, 0.185, 0xe6ceab)
  for (let i = 0; i < 11; i++) {
    const x = 0.38 + 1.162 * i
    B(x, 7.85, 4.338, 0.027, 0.296, 0.029, iron)
    put(k.ball, x, 7.693, 4.338, 0.045, 0.067, 0.045, 0xffdead, 0, lit)
  }
  B(0, 8.49, 4.32, 26.42, 1.38, 0.51, cream)
  B(0, 9.06, -2.68, 26.84, 0.18, 14.9, cream)
  B(0, 11.38, -2.93, 26.72, 0.2, 14.11, 0x22232b)
  for (let i = -4; i <= 4; i++) {
    B(i * 3.2, 10.19, 3.74, 0.14, 2.21, 0.16, iron)
    B(i * 3.2, 11.21, -2.76, 0.14, 0.16, 13.79, iron)
    if (!lite)
      for (let j = 0; j < 4; j++) B(i * 3.2 + j * 0.74, 11.12, 3.72, 0.056, 0.102, 0.056, 0xffc364, 0, lit)
  }
  for (const h of [9.42, 9.81]) B(0, h, 3.74, 25.78, 0.073, 0.084, iron)
  sign(-6.43, 8.43, 4.607, 9.43, 1.16, 'PARK  ARCADE', '#eee4cf', '#59534c')
  B(4.44, 8.44, 4.77, 10.64, 2.07, 0.41, 0x172538)
  for (const h of [7.44, 9.44]) B(4.44, h, 4.982, 10.63, 0.049, 0.074, 0xc39760)
  sign(4.44, 8.82, 4.99, 8.37, 1.12, 'S H A M R O C K S', '#192941', '#ffe2a3')
  sign(4.44, 7.9, 4.99, 8.69, 0.66, 'PUB   CLUB   BEER GARDEN', '#192941', '#efce98')
  for (const x of [-0.33, 9.21]) {
    for (const dx of [-0.21, 0.21])
      for (const h of [8.81, 9.23]) put(k.ball, x + dx, h, 5.06, 0.26, 0.26, 0.08, 0x30884a)
    B(x, 8.6, 5.08, 0.065, 0.82, 0.065, 0x30884a, 0, k.matte, 0, -0.34)
  }
  B(6.22, 3.74, 4.55, 12.86, 1.78, 0.082, 0xa93b29)
  sign(6.19, 4.06, 4.602, 12.67, 0.94, 'THAI Noodle Cuisine', '#bc503c')
  sign(-4.32, 3.68, 2.758, 4.38, 1.16, 'Onigiri Seven', '#365484', '#f7eee4', -bevel)
  for (let j = 0; j < 8; j++) {
    const x = 1.14 + j * 1.44
    put(k.ball, x, 3.25, 4.61, 0.338, 0.314, 0.048, 0xfff1d7)
    put(k.ball, x, 3.25, 4.652, 0.259, 0.211, 0.048, [0xfffbd0, 0xffa088, 0xcbffc6][j % 3], 0, dishes)
  }
  for (const x of [-10, -4, 2, 8, 12]) {
    B(x, 10.34, 4.61, 0.054, 2.61, 0.054, iron)
    for (let j = 0; j < 3; j++)
      B(x + 0.2 + 0.38 * j, 11.11, 4.61, 0.39, 0.82, 0.052, [0x167644, white, 0xe37836][j])
  }
  flush(scene, true)
  // Frame the south fork with broadleaf crowns at street scale.
  for (const t of [247, 252, 257, 296, 300]) {
    lot(south, 19.5, t)
    const h = 2.7 + Math.sin(t) * 0.56
    put(pole, 0, h * 0.5 - 0.6, 0, 0.18, h + 1.2, 0.18, 0x64513a)
    k.trees.clump(0, h - 1, 0, 3.65, 3.7, t)
    k.trees.clump(1.1, h - 0.85, 0.42, 2.8, 2.7, t + 1)
    k.trees.clump(-0.9, -0.6, 0.15, 2.6, 2.1, t - 0.3)
  }
  flush(scene, true)
  // On the approach to the mall the downhill pavement meets the driveway
  // below the canopy. This short strip closes the old end of the walk.
  for (const [t, d] of [
    [-47, 19],
    [-67, 18],
    [-84, 19],
    [-103, 19],
    [-119, 20],
    [-152, 20],
    [119, 19.5],
    [169, 23],
    [228, 18],
    [240, 18],
    [295, 17],
  ]) {
    const r = t < 0 ? north : south
    lot(r, -d, t)
    B(0, -0.73, 0, 18, 1.57, 5.23, 0x657637)
    for (const j of [-1, 0, 1]) {
      palm(j * 6, 0.46, 5.92 + 1.94 * Math.cos(t + j), 0.83, false, -0.37, true)
      for (let i = -1; i <= 1; i++)
        plant(j * 6 + i * 1.77, 0.11, 1.09, 1.13, 0.97 + 0.51 * Math.sin(i + t), t + i, 0x6a8539)
    }
  }
  flush(scene, true)
  // A small bus shelter on the DFS side, opposite the pedestrian pergola.
  lot(south, 12.8, 52)
  for (const side of [-1, 1]) {
    B(side * 3, 1.43, 0, 0.126, 2.94, 0.17, iron)
    B(side * 2.1, 0.243, 0.15, 0.11, 0.48, 0.42, iron)
  }
  B(0, 0.49, 0.15, 4.71, 0.1, 0.48, stone)
  B(0, 2.97, 0.14, 6.6, 0.16, 1.72, iron)
  B(0, 2.79, 0.921, 6.38, 0.4, 0.183, 0xa43426)
  sign(0, 2.8, 1.033, 5.54, 0.4, 'TUMON   •   BUS STOP', '#9d3526')
  flush(scene, true)
}
