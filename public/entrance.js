import { survey, planPoint } from './site-grid.js'
import { printedMap, nextStage } from './mobile-detail.js'
import { lite } from './render-profile.js'
import {oceanLounge} from './ocean-lounge.js'
import {ocean} from './ocean-plan.js'
import { stairGuard } from './stair-guard.js'
import {balcony,overlook} from './rail-plan.js'
import {boutique,galleryCorner} from './boutique.js'
import {spaHall} from './spa.js'
import { readingBay } from './reading.js'
import {threshold} from './pond-entry-plan.js'
import {streetLift} from './beach-arrival-plan.js'
import {beachCourt} from "./rotunda.js"
import { street } from './street.js'
import { fan, terraceGlassX, upperCourt } from "./hotel-route.js"
import { northShops } from './north-shops.js'
import { beachDesk } from './beach-desk.js'
import { fanHall, crown, terraceHead } from './fan-hall.js'
import { centralCourt } from './central-court.js'
import { southWing } from './south.js'
import { buildCrossing, slattedBay, southGallery, offsetGallery } from './crossing.js'
import { bayEntrance } from './bay-entrance.js'
import { buildLiftHall } from './lift-hall.js'
import { stairHall } from './stair-hall.js'
import { aqua, restaurantFront } from './aqua.js'
import { arrivalHall, receptionHall, cafeBay } from './arrival.js'
import { windowLounge } from './window-lounge.js'
import { loungeSuite } from './lounge.js'
import * as T from './three.module.min.js'
import { roomLights, interiorFinish, floorReflections } from './interior-light.js'

import { northPoint, landing, diningPlan, rise, flights, lobbyEsc, shopBay, gourmet, cafeEdge, turn, lobbyStair, thaniDesk, lobbyWindow, north, well, galleryJoin, gallery, checkin } from './hotel-route.js'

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

export async function entrance(scene, u, kit) {
  const { block, put, pole, cushion, D, pane } = kit
  const flush = (target, shadows, layer) => kit.flush(target, shadows, layer, lite && target === scene)
  const base = D + 0.09,
    first = scene.children.length
  u.roomLights = roomLights()
  const stone = interiorFinish(u, 'STONE', base, rise)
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
  const railPane = interiorFinish(u, 'RAIL', base, rise)
  const windowPane = interiorFinish(u, 'WINDOW', base, rise)
  for (const m of [railPane, windowPane]) {
    m.transparent = true
    m.depthWrite = false
  }
  const cloth = interiorFinish(u, 'CLOTH', base, rise)
  const rug = interiorFinish(u, 'RUG', base, rise)
  const box = (x, y, z, w, h, d, c, m = plaster, a = 0, t = 0, r = 0, grade) =>
    block(x, base + y, z, w, h, d, c, a, m, t, r, grade)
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
  // Curved laminas share a buried stem. Vary the fold, droop and
  // length independently to break the radial silhouette by the glass.
  const foliage = [0,1,2].map(kind=>{
    const g=new T.PlaneGeometry(1,1,2,9), p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)*2, t=p.getY(i)+.5
      const w=Math.pow(Math.max(0,sin(pi*t)),.72)*(.36+.21*t)
      p.setXYZ(i,u*w+.11*sin(5*t+kind)*t,t,
        (.12+.064*kind)*t*t+.049*Math.abs(u)*w+u*.046*sin(t*6+kind)*t)
    }
    g.computeVertexNormals()
    return g
  })
  function planter(x, z, s = 1, y = 0, form, crownOnly=false) {
    const kind = form ?? (
      x === 79.66 || (y === 2 * rise && x === diningPlan.palm[0])
        ? 1
        : x === 80.38
          ? 0
          : Math.floor(Math.abs(sin(x * 14.21 + z * 4.2)) * 3))
    if(!crownOnly){
    if (kind === 0) part(cushion, x, y + 0.31 * s, z, 0.595 * s, 0.62 * s, 0.595 * s, 0xbfb3a3, stone)
    if (kind === 1) part(sphere, x, y + 0.32 * s, z, 0.365 * s, 0.386 * s, 0.365 * s, 0x463630, metal)
    if (kind === 2) {
      part(clay, x, y + 0.34 * s, z, 0.33 * s, 0.68 * s, 0.33 * s, ink, wood)
      for (let j = 0; j < 10; j++)
        rod(x, y + (0.11 + j * 0.054) * s, z, (0.257 + 0.0074 * j) * s, 0.017 * s, 0x39302b, metal)
    }
    rod(x, y + 0.645 * s, z, 0.32 * s, 0.032, bronze, plaster)
    }
    if(!crownOnly && x>=48 && x<=85 && z>=-22 && z<=24 && kind!==1){
      rod(x,y+.654*s,z,.29*s,.02*s,0x35261c,plaster)
      for(let i=0;i<19;i++){
        const a=i*2.399+x+.19*sin(z+i*5), t=(i+.5)/19
        const length=s*(1.42-.61*t+.16*sin(i*7.64+z))
        part(foliage[i%3],x,y+.616*s,z,s*(.17+.105*cos(a*3)**2),length,length,
          [0x66863e,0x365a2b,0x55773a,0x294c23,0x83974b][i%5],leaves,
          a,.086+.99*t+.057*sin(5*a),.17*sin(z+i))
      }
      return
    }
    for (let i = 0; i < (kind === 0 ? 18 : kind === 1 ? 9 : 32); i++) {
      const a = i * 2.4 + x,
        k = (i % 11) / 11,
        len = (1.27 - 0.59 * k + 0.21 * sin(i * 13)) * s,
        t = 0.06 + 0.94 * k
      if (kind === 1) {
        const L = s * (1.14 + 0.39 * sin(i)),
          tilt = 0.48 + 0.092 * i
        for (let j = 0; j < 12; j++) {
          const b = j / 12,
            r = L * b * sin(tilt),
            h = y + s * 0.59 + L * (b * cos(tilt) - 0.31 * b * b)
          part(
            pole,
            x + r * sin(a),
            h,
            z + r * cos(a),
            0.009 * s,
            L * 0.125,
            0.009 * s,
            0x60652c,
            plaster,
            a,
            tilt + 0.51 * b,
          )
          for (const k of [-1, 1]) {
            const l = s * (0.22 + 0.15 * sin(b * pi))
            part(
              blade,
              x + r * sin(a) + k * 0.34 * l * cos(a),
              h + 0.024,
              z + r * cos(a) - k * 0.34 * l * sin(a),
              s * 0.063,
              l,
              l * 0.51,
              j % 2 ? 0x41692b : 0x335023,
              leaves,
              a + k * 1.08,
              1.23 + 0.24 * b,
            )
          }
        }
        continue
      }
      const r = 0.5 * len * sin(t) + 0.043 * s
      part(
        blade,
        x + sin(a) * r,
        y + 0.622 * s + 0.5 * len * cos(t),
        z + cos(a) * r,
        (kind === 0 ? 0.31 : 0.072 + 0.051 * cos(i) ** 2) * s,
        len,
        s * (kind === 0 ? 0.39 : 0.61),
        [0x4c7526, 0x81a637, 0x244c22, 0x68872b, 0x2f641c][i % 5],
        leaves,
        a,
        t,
        0.094 * sin(i),
      )
    }
  }
  const openingLeft=lobbyStair.soffitX, openingRight=turn.upper+1.19, openingEnd=turn.end+1
  function lamps(x0, x1, z0, z1, y = 0) {
    for (let x = 60 + 2.5 * Math.ceil((x0 - 60) / 2.5); x < x1; x += 2.5)
      for (let z = 136.65 + 2.5 * Math.ceil((z0 - 136.65) / 2.5); z < z1; z += 2.5) {
        if (
          (y===rise && x>=recess.x0 && x<openingLeft && z>recess.z0 && z<recess.z1) ||
          (y===rise && z>141.6 && x>65 && x<80.5) ||
          (y===rise && x>75.7 && z>108 && z<142) ||
          (!y && x >= 61 && x <= 70 && z < 131.68) ||
          (!y && x>=67.2 && x<74.1 && z>131.72 && z<135.27) ||
          (!y && x === 60 && z > 132 && z < 135) ||
          (!y && x>=60 && x<76 && z>138.4) ||
          (y === rise && x > openingLeft && x < openingRight && z > turn.top && z < openingEnd)
        )
          continue
        u.roomLights.add(x, y + 3.75, z)
        if (y === rise && z > 122 && z < 134) {
          for (const k of [-1, 0, 1]) rod(x + k * 0.088, y + 3.774, z, 0.023, 0.028, silk, glow)
          continue
        }
        rod(x, y + 3.774, z, 0.112, 0.038, bronze)
        rod(x, y + 3.75, z, 0.077, 0.013, 0xffe1ae, glow)
      }
  }
  function panel(x, y, z, w, h, a, paint, lit = false, pitch = 0, project = survey) {
    const width = lite ? 256 : 768
    const height = Math.max(1, Math.min(width * 2, Math.round((width * h) / w)))
    const map = printedMap(width, height, ctx => {
      ctx.scale(width / 768, height / 768)
      paint(ctx)
    }, 80)
    map.colorSpace = T.SRGBColorSpace
    const material = new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      color: lit ? new T.Color(1.38, 1.25, 1.12) : 0xffffff,
    })
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), material)
    // Decals are standalone meshes. Fit both ends to the same wall
    // as the instanced sign cabinet, including the skew south frontage.
    const dx=w*.5*Math.cos(a), dz=-w*.5*Math.sin(a)
    const [u,v]=project(x-dx,z-dz), [U,V]=project(x+dx,z+dz)
    mesh.position.set((u+U)/2, y + base, (v+V)/2)
    mesh.scale.x=Math.hypot(U-u,V-v)/w
    a=Math.atan2(v-V,U-u)
    mesh.rotation.set(pitch, a, 0, "YXZ")
    scene.add(mesh)
    return material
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
  function seat(x, z, a = 0, y = 0, c = cream, w = 0.91, pillow = 0x83afbf) {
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
        dy < 0.22 ? wood : cloth,
        a,
        t,
      )
    pad(0, 0.22, 0, w - 0.125, 0.176, 0.76, walnut)
    const count = w > 1.52 ? 3 : 1
    for (let j = 0; j < count; j++) {
      const dx = ((j - (count - 1) / 2) * w) / count
      pad(dx, 0.378, 0, w / count - 0.012, 0.199, 0.84, c)
      pad(dx, 0.407, 0.411, w / count - 0.043, 0.009, 0.018, 0xdbb687)
      pad(dx, 0.472, 0.084, w / count - 0.12, 0.035, 0.46, c, 0.043)
    }
    pad(0, 0.69, -0.324, w, 0.61, 0.22, c, -0.15)
    for (const s of [-1, 1]) pad(s * (w / 2 - 0.065), 0.55, 0, 0.14, 0.38, 0.84, c)
    pad(-0.08, 0.655, -0.143, 0.46, 0.422, 0.15, pillow, -0.22)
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
  box(58.23, 0.013, 136.65, 1.57, 0.024, 2.12, ink)
  const doors = []
  for (const side of [-1, 1]) {
    // The pulls, frame and pane pivot as one around the outer stile (06:12).
    flush(scene, true)
    const leaf = new T.Group()
    const z = 136.65 + side * 0.57
    wall(57.23, z, 0.028, 1.112, 0x91aeb4, 0, 2.69, glass)
    for (const d of [-1, 1]) {
      wall(57.23, z + d * 0.55, 0.093, 0.083, 0x34211a, 0, 2.72, wood)
      box(57.23, 1.36 + d * 1.294, z, 0.07, 0.119, 1.14, 0x49382e, metal)
      rod(57.23 + d * 0.104, 1.26, 136.65 + 0.148 * side, 0.024, 0.94, 0xdcdad3)
      for (const h of [0.86, 1.66]) box(57.23, h, 136.65 + 0.148 * side, 0.196, 0.031, 0.033, 0xe0ded5, metal)
    }
    flush(leaf, false)
    doors.push([leaf, side, new T.Vector3(threshold.x,0,threshold.z+side*threshold.half)])
    scene.add(leaf)
  }
  // Sandblasted island relief, cut into three independently framed lights.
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
    const benchSide = y === second && x1 === sea && (z1 === rear || z1 === corner)
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n
      box(x1 + (x2 - x1) * t, y + 0.53, z1 + (z2 - z1) * t, w / n - 0.014, 1.044, 0.021, 0x80b4be, railPane, a)
      if (!benchSide) box(x1 + ((x2 - x1) * i) / n, y + 0.53, z1 + ((z2 - z1) * i) / n, 0.009, 1.02, 0.039, 0x78aeac, metal, a)
    }
    for (const h of [0.07, 1.06])
      box(
        (x1 + x2) / 2,
        y + h,
        (z1 + z2) / 2,
        w,
        h > 1 ? (benchSide ? .043 : .026) : .063,
        h > 1 ? 0.036 : 0.06,
        h > 1 ? (benchSide?0xbec6c9:0x78918d) : 0x625949,
        metal,
        a,
      )
  }
  function facade(x, z1, z2, y, h = 3.8) {
    const n = Math.ceil((z2 - z1) / 1.66),
      step = (z2 - z1) / n
    for (let i = 0; i < n; i++) {
      const z = z1 + i * step
      wall(x, z, 0.119, 0.072, bronze, y, h, metal)
      wall(x, z + step / 2, 0.027, step - 0.04, 0x95bac9, y, h, windowPane)
    }
    for (const l of [0.1, h * 0.737, h - 0.06]) box(x, y + l, (z1 + z2) / 2, 0.1, 0.085, z2 - z1, bronze, metal)
  }
  // 1F, spa and reading salon opening onto the pond.
  slab(57.35, 83, 109, 146, 0, false)
  // Recessed plinths below the hotel slab and the stepped beach terrace.
  wall(70.13, 127.6, 25.88, 36.74, 0x857262, -2.26, 2.1)
  wall(71.86, 15, 20.24, 21.96, 0x806b58, -2.15, 4.47)
  // Leave the lower door and escalator clear below the lobby.
  for (const [x,X,z,Z] of [[61.575,landing.head,-4.97,3.97],[landing.head,84.945,landing.rail,3.97],[landing.head,82,-4.97,landing.far]])
    wall((x+X)/2,(z+Z)/2,X-x,Z-z,0xa08874,-2.11,4.31)
  wall(57.36, 142.31, 0.18, 7.4)
  wall(70.17, 146, 25.82, 0.23)
  wall(83, 127.5, 0.23, 37)
  // Glazed return beside the sliding entrance, set behind the stone
  // reveal. Only the central doors at x=71.5 are a walking opening.
  wall(75.16,109.19,4.41,.042,0x765844,0,3.24,clear)
  for(const x of [72.96,74.04,75.16,76.23,77.36])
    wall(x,109.12,.082,.16,bronze,0,3.25,metal)
  for(const y of [.13,2.38,3.19])box(75.16,y,109.12,4.4,.086,.14,bronze,metal)
  wall(75.16,109.04,4.4,.45,0x938978,3.29,.68,stone)
  box(75.16,3.26,109.03,4.45,.071,.48,walnut,wood)
  for(const x of [72.98,77.36])wall(x,109.06,.16,.46,0x83796b,0,3.31,stone)
  facade(57.36, 109, 126.25, 0)
  lamps(58, 82, 132.1, 145)
  // The escalator passes through the former full-width partition.
  wall(70.56, 126.35, 1.52, 0.18)
  wall(68.32, 131.62, 3.63, 0.17, walnut, 0, 3.79, wood)
  wall(lobbyEsc.x + 1.71, 129.0, 0.16, 5.42, walnut, 0, 1.48, wood)
  wall(61.69, 130.72, 0.15, 8.7)
  // 06:13–18, open reading bay and borrowed lights looking into the cafe.
  readingBay({box,wall,rod,part,sphere,cushion,seat,wood,plaster,cloth,rug,metal,glow,windowPane,u})
  // 06:17–20. The canopy projects beyond the return, exposing the
  // orange panel from the reading room. Keep the corridor face clear.
  wall(64.136,132.12,4.852,.24,0xa95329,0,3.81,wood)
  wall(61.786,133.61,.186,2.918,0x4b4841,0,3.81,stone)
  wall(66.271,133.65,.57,3.02,0x504d46,0,3.81,stone)
  for(const x of [61.882,65.982])for(const y of [1.12,2.24,3.36])
    box(x,y,133.63,.008,.009,2.85,bronze)
  box(64.037,3.34,134.07,4.32,.917,3.56,0xbca68a)
  for(const x of [61.789,66.27]) {
    box(x,1.901,135.278,x<64?.186:.568,3.80,x<64?.42:.24,0x3c3833,stone)
    for(const h of [1.12,2.24,3.36])box(x,h,x<64?135.49:135.4,x<64?.185:.566,.009,.007,bronze)
  }
  for(const z of [132.79,135.43])for(let i=0;i<3;i++){
    const x=62.61+1.388*i
    rod(x,2.88,z,.049,.023,bronze)
    rod(x,2.865,z,.031,.01,silk,glow)
    u.roomLights.add(x,2.86,z,.68)
  }
  for (const h of [0.79, 1.11]) box(64.29, h, 132.45, 3.71, 0.052, 0.32, walnut, wood)
  lettering(64.29, 2.12, 132.255, 2.64, 0.331, 0, 'DEVARANA SPA', '#36241c')
  wall(64.29, 134.69, 3.23, 0.72, 0x40251c, 0, 0.996, wood)
  box(64.29, 1.023, 134.69, 3.39, 0.081, 0.83, ink, stone)
  for (let j = 0; j < 33; j++) wall(62.73 + j * 0.098, 135.06, 0.053, 0.038, 0x4a2a1c, 0.068, 0.902, wood)
  box(64.71, 1.25, 134.67, 0.51, 0.33, 0.095, ink)
  for (let j = 0; j < 4; j++) rod(63.65 + j * 0.14, 1.159, 134.77, 0.042, 0.213, ink)
  // 06:20. The vase is at the far end as one approaches from the pool.
  planter(65.39, 134.69, .62, 1.057, 1)
  for(let j=0;j<4;j++){
    const h=1.85+.081*j
    rod(65.29+j*.04,(h+1.08)/2,134.75,.009,h-1.08,0x44502c,plaster)
    for(let k=0;k<5;k++)part(sphere,65.29+j*.04+.033*cos(1.257*k),h+.032*sin(1.257*k),134.76,.036,.037,.024,0xeb829d,cloth)
  }
  for (const [x,a] of [[64.11,.18],[64.93,-.1]]) {
    box(x,1.279,134.8,.335,.451,.044,gold,metal,a,-.19)
    box(x,1.279,134.83,.298,.407,.024,silk,plaster,a,-.19)
    for (let i=0; i<5; i++) box(x,1.31-i*.033,134.856+i*.006,.231,.009,.006,walnut,wood,a)
  }
  wall(66.46, 130.74, 0.19, 8.73)
  const galleryKit={box,wall,rod,part,panel,lettering,planter,wood,stone,metal,glow,clear,railPane,sphere,u,cloth}
  boutique(galleryKit)
  {
    const b = shopBay
    const { rear }=b
    const [west,east]=b.exit
    // The grille behind the waiting sofa is visible in the doorway at
    // 06:39. Its far side isn't resolved. Keep the escalator enclosure
    // below sill height and borrow daylight through one glazed screen.
    const screenZ = 126.55
    const spacing = (rear - screenZ) / 5
    wall(70.15, (rear + screenZ) / 2, 0.18, rear - screenZ, walnut, 0, 0.63, wood)
    for (let i = 0; i <= 5; i++) {
      const z = screenZ + i * spacing
      wall(70.15, z, 0.145, 0.063, bronze, 0.63, 3.17, metal)
      if (i < 5) wall(70.15, z + spacing / 2, 0.022, spacing - 0.06, 0x7096ad, 0.64, 3.14, windowPane)
    }
    for (const h of [0.65, 1.66, 2.89, 3.76])
      box(70.15, h, (rear + screenZ) / 2, 0.139, 0.071, rear - screenZ, bronze, metal)
    wall(70.75, 126.53, 1.18, 0.18, cream, 0, 3.8, stone)
    for (const x of [west, east]) {
      wall(x, rear, 0.13, 0.22, bronze, 0, 3.8, wood)
      const sign=x===west?1:-1, angle=sign*b.doorAngle
      const leaf=(d,t)=>[x+sin(angle)*d+cos(angle)*t,rear+cos(angle)*d-sin(angle)*t]
      const [X,Z]=leaf(b.doorWidth/2,0)
      box(X,1.333,Z,.078,2.63,b.doorWidth,0x39211b,wood,angle)
      for(const h of [.19,1.31,2.44])rod(x,h,rear+.081,.029,.107,0x94816f)
      for(const k of [-1,1]){
        const [px,pz]=leaf(b.doorWidth-.112,k*.098)
        rod(px,1.23,pz,.016,.63,gold)
        for(const h of [.98,1.48]){
          const [sx,sz]=leaf(b.doorWidth-.112,k*.066)
          box(sx,h,sz,.075,.025,.023,gold,metal,angle)
        }
      }
    }
    box((east + west) / 2, 2.73, rear, east - west, 0.142, 0.184, bronze, wood)
    box((east + west) / 2, 3.29, rear, east - west, 0.984, 0.021, 0x95b9cc, clear)
    box((east + west) / 2, 3.29, rear, 0.054, 0.984, 0.111, bronze, metal)
    // Recessed waiting space behind the jamb, out of the main through lane.
    box(72.99, 3.71, 129.02, 5.62, 0.15, 5.22, 0xe5d3b9)
    for (const z of [127.32, 129.75, 131.15]) {
      rod(72.55, 3.617, z, 0.061, 0.036, cream, glow)
      u.roomLights.add(72.55, 3.56, z, 0.77)
    }
    wall(75.76, 129.09, 0.099, 5.25, bronze, 0, 3.81, wood)
    for (let j = 0; j < 9; j++) wall(75.65, 126.85 + j * 0.541, 0.154, 0.413, walnut, 0, 3.79, wood)
    planter(75.06, 127.76, 1.29)
    box(72.91, 0.012, b.seatZ, 5.02, 0.021, 3.09, 0x46464d, rug)
    seat(b.seatX, b.seatZ, pi / 2, 0, 0x503c31, 2.13)
    seat(74.95, b.seatZ, -pi / 2, 0, 0x503c31, 1.93)
    rod(74.1, 0.194, 129.42, 0.231, 0.37, walnut, wood)
    rod(74.1, 0.407, 129.42, 0.38, 0.051, 0xd7c3a2, stone)
  }
  spaHall({floor,box,wall,part,pole,rod,seat,planter,sphere,lettering,stone,cloth,wood,metal,glow,u})
  galleryCorner(galleryKit)
  flush(scene, false)
  if (lite) await nextStage()
  // Keep the two atrium openings real, including the underside of the landing.
  const second = rise,
    third = rise * 2
  // The car court is behind the foot of the escalators. The windows
  // continue through both levels, with a short landing back to the sea aisle.
  const [ex, ez] = flights[0]
  // Carry the window-side floor around the stair. Guard and collision
  // lines share the two inside corners of this L-shaped atrium.
  const { sea, inland, rear, head, corner, returnX } = lobbyEsc
  slab(57.35, sea, rear, head, second)
  slab(sea, returnX, corner, head, second)
  const { near, far, edge } = cafeEdge
  slab(inland, 83, rear, near, second)
  slab(edge, 83, near, far, second)
  // L6: two planters and the short bench overlook this small well.
  {
    const {left, right, back, edge, returnEnd, panes} = overlook
    slab(inland,83,far,back,second)
    slab(inland,left,back,edge,second)
    slab(right,83,back,edge,second)
    // The sconce pier stands on its own short return of the slab.
    slab(panes[1],right,back,returnEnd,second)
    slab(inland,83,edge,head,second)
    rail(left,edge,right,edge,second)
    for (const x of [left,right]) {
      const start = x===left ? back : returnEnd
      rail(x,start,x,edge,second)
      const side=x===left ? 1 : -1
      box(x+.013*side,second-.21,(edge+start)/2,.04,.39,edge-start,walnut,wood)
      box(x+.04*side,second-.39,(edge+start)/2,.029,.035,edge-start,0xff856a,glow)
    }
    box((left+right)/2,second-.19,edge-.009,right-left,.375,.026,walnut,wood)
  }
  slab(57.35, 83, head, 146, second)
  rail(sea, rear, sea, corner, second)
  rail(sea, corner, returnX, corner, second)
  rail(returnX, corner, returnX, head, second)
  rail(inland, rear, inland, near, second)
  rail(inland, near, edge, near, second)
  rail(edge, near, edge, far, second)
  rail(edge, far, inland, far, second)
  rail(inland, far, inland, head, second)
  for (const [l, r] of [
    [returnX, ex - 1.42],
    [ex + 1.42, inland],
  ]) {
    rail(l, head, r, head, second)
    box((l + r) / 2, second - 0.27, head, r - l, 0.55, 0.13, walnut, wood)
  }
  box((sea + returnX) / 2, second - 0.36, corner, returnX - sea, 0.72, 0.13, walnut, wood)

  slab(57.35, 83, 109, turn.top, third)
  slab(57.35, 83, openingEnd, 146, third)
  // 10:32–34. The cove is recessed into the suspended ceiling. Leave
  // just the structural deck at the landing edge, not a second downstand.
  const recess = thaniDesk.cove
  slab(57.35, openingLeft, turn.top, openingEnd, third, false)
  const ceilingStrip=(l,r,a,b)=>box((l+r)/2,third-.383,(a+b)/2,r-l,.294,b-a,0xeee6d9)
  ceilingStrip(57.35,recess.x0,turn.top,openingEnd)
  ceilingStrip(recess.x0,recess.x1,turn.top,recess.z0)
  ceilingStrip(recess.x0,recess.x1,recess.z1,openingEnd)
  // The narrow return over the rail is level with the structural deck.
  box((recess.x1+openingLeft)/2,third-.243,(turn.top+openingEnd)/2,
    openingLeft-recess.x1,.014,openingEnd-turn.top,0xf4efe7)
  slab(openingRight, 83, turn.top, openingEnd, third)
  // Both sides already have full-height walls (restaurantFront and stairHall).
  // The only open section is beside the top tread.
  // The solid relief over reception closes the rear of the stairwell (08:29).
  rail(openingLeft, turn.top, turn.upper - turn.half, turn.top, third)
  box(70.17, third + 3.04, 127.5, 25.92, 0.22, 37.14, cream)
  const handTurn = new T.TorusGeometry(0.5, 0.047, 8, 24, pi)
  const lobbyTurn = new T.TorusGeometry(.505,.044,8,28,pi)
  const treadMetal = interiorFinish(u, 'TREAD', base, rise)
  const newelGlass=new T.CircleGeometry(.493,28,0,pi)
  function flight(x, z, y, escalator, height = rise, run = 9, lobby = false) {
    const angle = Math.atan2(height, run),
      length = Math.hypot(height, run),
      n = Math.round(26 * run / 9)
    for (let j = 0; j < n; j++) {
      const X = x + (run * (j + 0.5)) / n,
        H = y + (height * (j + 1)) / n
      box(X, H - 0.102, z, run / n + .005, 0.203, 2.83, escalator ? 0x55565a : oak, escalator ? treadMetal : wood)
      box(X - run / n / 2 + .005, H + 0.001, z, 0.026, 0.012, 2.83, escalator ? 0xf5c441 : gold, metal)
      if (escalator) for (const k of [-1, 1]) box(X, H + 0.003, z + k * 0.04, run / n + .004, 0.009, 0.021, 0xc9af65)
    }
    box(
      x + run / 2,
      y + height / 2 - 0.22,
      z,
      length,
      0.32,
      2.87,
      escalator ? 0x91887b : walnut,
      escalator ? metal : wood,
      0,
      0,
      angle,
    )
    if (escalator) {
      for (const d of [-1.33, -1.216, 0, 1.216, 1.33])
        box(
          x + run / 2 + 0.175,
          y + height / 2 - 0.542,
          z + d,
          length,
          0.042,
          0.041,
          Math.abs(d) === 1.216 ? 0xffc899 : bronze,
          Math.abs(d) === 1.216 ? glow : metal,
          0,
          0,
          angle,
        )
      for (let j = 0; j < Math.floor(run / .594); j++)
        box(
          x + 0.555 + j * 0.594,
          y - 0.34 + (j * 0.594 * height) / run,
          z,
          0.029,
          0.037,
          2.823,
          bronze,
          metal,
          0,
          0,
          angle,
        )
    }
    for (const k of escalator ? [-1, 0, 1] : [-1, 1]) {
      const Z = z + 1.422 * k
      if (escalator) {
        box(x + run / 2, y + height / 2 - 0.06, Z, length, 0.324, 0.14, 0x95999a, metal, 0, 0, angle)
        for (const end of [-1, 1]) {
          const X = x + (end > 0 ? run : 0),
            H = y + (end > 0 ? height : 0)
          const mid = X + end * (lobby ? .298 : .293)
          part(lobby ? lobbyTurn : handTurn, mid, H+.626, Z, 1, 1, 1.16, ink, plaster, 0, 0, -end*pi/2)
          if (lobby) {
            part(newelGlass, mid, H+.625, Z, 1, 1, 1, 0x99b1b0, railPane, 0, 0, -end*pi/2)
            box(mid, H+.165, Z, .65, .196, .098, 0x484744, metal)
            for (const side of [-1,1])
              box(mid, H+.234, Z+side*.05, .643, .024, .019, 0xb9c1ba, metal)
          }
          for (const h of [0.12, 1.13]) box(X + 0.14 * end, H + h, Z, 0.31, 0.084, 0.107, ink)
          box(X + 0.125 * end, H + 0.555, Z, 0.39, 0.89, 0.051, 0x8fbfc4, railPane)
          if (!k) {
            box(X + end * 0.39, H + 0.009, Z, 0.78, 0.017, 2.86, 0x85888d, treadMetal)
            for (let i = 0; i < 86; i++)
              box(X + end * 0.104, H + 0.021, Z - 1.384 + i * 0.0325, 0.21, 0.012, 0.015, 0xe4b748, metal)
          }
        }
      }
      box(x + run / 2, y + height / 2 + 0.57, Z, length, 0.91, 0.055, 0xb2e3e2, railPane, 0, 0, angle)
      if (!lobby) for (let j = 0; j <= 6; j++) rod(x + run * j / 6, y + (height * j) / 6 + 0.6, Z, 0.026, 1.05, bronze)
      for (const h of [0.12, 1.13])
        box(
          x + run / 2,
          y + height / 2 + h,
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
  kit.frame(ex, 0, ez, -pi / 2)
  flight(0, 0, 0, true, rise, head-ez, true)
  kit.frame(0, 0, 0)
  const halls = {
    vehicle:(kind,x,z,c)=>kit.car(kind,x,base+.012,z,0,c),
    frame:kit.frame,
    box,
    part,
    wall,
    rod,
    seat,
    planter,
    panel,
    lettering,
    cushion,
    plaster,
    wood,
    stone,
    metal,
    cloth,
    rug,
    glow,
    railPane,
    second,
    u,
  }
  arrivalHall(halls)
  cafeBay(halls, cafeEdge)
  windowLounge({ ...halls, windowPane, leaves })
  const updateTerrace=oceanLounge({...halls,windowPane,slab,leaves,scene,flush,base})
  // The patisserie case is visible below the lobby's glass guard.
  lamps(58, 82, 109, 119.99)
  lamps(71, 82, 120, 130)
  for (const y of [0, second]) {
    for (const [x,z] of y ? balcony.columns : balcony.lowerColumns) {
        const display = y === second && x === overlook.pier[0] && z === overlook.pier[1]
        const width = display ? 1.42 : 0.88
        wall(x, z, width, 0.87, 0xd3c6b8, y, y ? 3.8 : second, stone)
        box(x, y + 3.695, z, width + 0.037, 0.057, 0.907, 0xff765d, glow)
        box(x, y + 0.082, z, width + 0.06, 0.143, 0.94, bronze, metal)
      }
    if (y) for (const z of [119.64, 125.99]) box(67.65, y + 3.736, z, 6.46, 0.072, 0.073, 0xff9260, glow)
  }
  // Timber spans across the opening. Leave a white soffit above the bench.
  box(67.65,second+3.707,122.85,6.46,.151,6.15,0x271b18,wood)
  for(let j=0;j<10;j++)
    box(64.754+j*.643,second+3.547,122.85,.389,.169,6.14,0x4e3327,wood)
  for (const z of [121.12, 124.42])
    for(let i=0;i<4;i++){
      const x=64.754+i*1.929
      box(x,second+3.458,z,.116,.017,.286,0x231813,metal)
      for(const k of [-1,1])rod(x,second+3.446,z+.059*k,.029,.016,0xffdcb4,glow)
    }
  // The ring visible beyond the escalator is over Gourmet (cafeBay).
  const ring = new T.TorusGeometry(1, 0.015, 6, 64)
  function dining(x, z, y = 0, c = 0x869246) {
    rod(x, y + 0.36, z, 0.098, 0.71, ink)
    rod(x, y + 0.724, z, 0.585, 0.062, 0x926a45, wood)
    rod(x, y + 0.058, z, 0.295, 0.084, ink)
    for (const k of [-1, 1]) {
      rod(x + 0.351 * k, y + 0.77, z, 0.145, 0.018, silk, plaster)
      seat(x + 0.946 * k, z, (-k * pi) / 2, y, c, 0.706)
    }
  }
  for (let j = 0; j < 2; j++) {
    const X = 63.24 + j * 1.66
    wall(X, 126.217, 1.623, 0.068, walnut, 0.1, 3.55, wood)
    wall(X, 126.152, 1.407, 0.054, 0x97775b, 0.81, 2.24, wood)
    for (const k of [0, 1, 2]) {
      box(X, 1.12 + k * 0.69, 126.024, 1.36, 0.064, 0.261, bronze, wood)
      box(X, 1.702 + k * 0.69, 126.09, 1.368, 0.033, 0.034, 0xffce88, glow)
      for (let i = -2; i <= 2; i++)
        rod(X + i * 0.193, 1.28 + k * 0.69, 126.021, 0.07, 0.241, [0xcda87c, cream, ink][(k + i + 3) % 3], plaster)
    }
  }
  for (const x of [60.13, 64.13]) dining(x, 124.62)
  box(64.04, 0.31, 125.79, 1.73, 0.577, 0.64, 0xbfa884, cloth)

  kit.frame(2*gourmet.x, 0, gourmet.face+112.39, pi)
  // Two adjoining refrigerated cases. Each tier has a quarter-round face
  // and a flat service side, with independent dark ribs and inset shelf lights.
  const curve = new T.CylinderGeometry(1, 1, 1, 24, 1, true, 0, pi / 2)
  curve.rotateZ(pi / 2)
  const display = clear.clone()
  display.side = T.DoubleSide
  display.opacity = 0.12
  const rib = new T.TorusGeometry(1, 0.033, 6, 24, pi / 2)
  rib.rotateY(-pi / 2)
  for (const s of [-1, 1]) {
    const cx = gourmet.x + s * 0.837
    wall(cx, 111.82, 1.67, 1.12, ink, 0, 0.47, wood)
    for (const y of [0.1, 0.36]) box(cx, y, 112.39, 1.64, 0.012, 0.017, 0xffdda8, glow)
    for (const upper of [0, 1]) {
      const y = 0.475 + upper * 0.574,
        z = 111.82 - upper * 0.46
      part(curve, cx, y, z, 1.65, 0.565, 0.558, 0x99b3c4, display)
      for (const k of [-1, 1]) {
        part(rib, cx + k * 0.816, y, z, 0.56, 0.565, 0.56, ink)
        box(cx + k * 0.816, y + 0.28, z - 0.067, 0.043, 0.56, 0.134, ink)
      }
      box(cx, y + 0.564, z - 0.077, 1.66, 0.044, 0.22, ink)
      box(cx, y + 0.536, z + 0.07, 1.57, 0.012, 0.036, upper ? 0xffedbe : 0xc6f9ff, glow)
      box(cx,y+.492,z+.16,1.54,.012,.016,upper?0xfff1cc:0xc8eeff,glow)
      if(!upper) box(cx,y+.115,z+.484,1.61,.022,.023,bronze,metal)
      box(cx, y + 0.25, z - 0.17, 1.62, 0.5, 0.026, 0x39261c)
      for (let row = 0; row < 2; row++) {
        const h = y + 0.015 + 0.243 * row,
          front = z + 0.385 - row * 0.145
        box(cx, h, z + 0.13 - row * 0.063, 1.62, 0.018, 0.61 - row * 0.125, 0xa5bec7, metal)
        box(cx, h + 0.012, front + 0.036, 1.62, 0.024, 0.018, bronze)
        const n = upper ? 6 : s < 0 ? 7 : 12
        for (let j = 0; j < n; j++) {
          const x = cx + 1.49 * ((j + 0.5) / n - 0.5),
            Z = front - 0.081
          // 07:12–16: cool deli trays on the left, a bank of drinks on the right.
          if (!upper && s < 0) {
            for (let line=0;line<2;line++) {
              const q=Z-.167*line
              if ((j>=4 && row) || (j===2 && !row)) {
                rod(x,h+.057,q,.061,.102,j%2?0xf8cb67:cream,plaster)
                rod(x,h+.114,q,.067,.014,silk,plaster)
                rod(x,h+.123,q,.044,.006,j%2?0xfff7e4:0x9cb6cc,plaster)
              } else {
                box(x,h+.026,q,.183,.034,.145,cream)
                box(x,h+.061,q,.164,.052,.126,j%3?0xe6a966:0x8da84a)
                box(x,h+.095,q,.184,.019,.144,0xb1a28d)
                box(x,h+.074,q,.044,.076,.149,0xbeb19f)
                box(x,h+.114,q,.046,.005,.059,0xb49169)
              }
            }
          } else if (!upper) {
            const batch=Math.floor(j/2)
            const b=[.138,.161,.151,.123,.158,.131][batch]
            const paint=[0x8c3724,0xfabc31,0xa01225,0x1c65ae,0x25805b,0x392731][(batch+row*2)%6]
            for(let line=0;line<3;line++){
              const q=Z-.111*line
              rod(x,h+b*.5,q,.048,b,paint,plaster)
              rod(x,h+b+.021,q,.028,.042,j%4<2?cream:0xc72623,plaster)
              if(!line){
                rod(x,h+b*.51,q,.049,.054,j%3?0xc5b291:0x75adca,plaster)
                box(x,h+b*.54,q+.049,.041,.022,.004,paint)
              }
            }
          } else if (s<0 && !row && j>2) {
            rod(x,h+.092,Z,.072,.167,0xffefce,plaster)
            for(let k=0;k<3;k++)rod(x,h+.053+k*.047,Z,.073,.039,[0xbbd843,0xffcc73,0xdf4e36][k],plaster)
            rod(x,h+.178,Z,.079,.012,silk,plaster)
            part(sphere,x,h+.178,Z,.077,.057,.077,0xc6e9f0,display)
          } else if (s < 0) {
            for (let k = -1; k <= 1; k++)
              part(
                sphere,
                x + 0.055 * k,
                h + 0.054,
                Z + 0.029 * k * k,
                0.065,
                0.064 - 0.014 * k * k,
                0.064,
                [0xe3a153, 0xba6528, 0xf2c481][(row + j) % 3],
              )
          } else {
            rod(x, h + 0.046, Z, 0.092, 0.075, j % 2 ? 0x542c20 : 0xe8b278, plaster)
            rod(x, h + 0.092, Z, 0.094, 0.021, silk, plaster)
            for (let k = -1; k <= 1; k++)
              part(
                sphere,
                x + 0.043 * k,
                h + 0.124,
                Z + 0.027 * k * k,
                0.026,
                0.028,
                0.023,
                j % 3 ? 0xb21e1e : 0x423039,
              )
          }
          if (upper) {
            box(x,h+.039,front+.047,.091,.047,.007,0xe3d0af)
            box(x,h+.042,front+.052,.059,.006,.004,0x52392c)
          }
        }
      }
    }
    if(s<0) {
      // Two small, straight-sided pastry hoods on the top ledge.
      for(const k of [-1,1]){
        const t=cx+.384*k
        box(t,1.66,111.29,.756,.042,.369,ink,metal)
        for(const a of [-1,1]){
          box(t+.367*a,1.783,111.29,.02,.229,.369,ink,metal)
          box(t,1.783,111.29+.179*a,.711,.228,.009,0x888883,display)
        }
        box(t,1.911,111.29,.76,.025,.37,bronze,metal)
        for(let j=-1;j<=1;j++) for (let m=-1;m<=1;m++)
          part(sphere,t+j*.212+.052*m,1.723,111.36+.027*m*m,.055,.051-.016*m*m,.059,k>0?0xc37730:0xf3ae50)
      }
      for(let j=0;j<6;j++)
        box(cx+.853+.012*j,1.796+.012*j,111.23-.021*j,.20,.322,.017,j%2?0xce934e:0xebbd78,plaster,0,.08,-.18)
      for(const y of [1.66,1.805])box(cx+.899,y,111.23,.28,.012,.236,bronze,metal)
    }
    const X = gourmet.x + s * 2.46
    wall(X, 111.84, 1.55, 1, walnut, 0, 1, wood)
    for (let j = 0; j < 5; j++) box(X, 0.18 + j * 0.174, 112.35, 1.53, 0.165, 0.022, oak, wood)
    box(X, 1.042, 111.87, 1.6, 0.083, 1.14, silk, stone)
    for (const h of [0.08, 0.99]) box(X, h, 112.373, 1.51, 0.025, 0.02, 0xffc36a, glow)
    wall(X, 110.75, 1.56, 1.12, 0xeacda9, 0, 3.79, stone)
    for (let j = 1; j < 7; j++) box(X, j * 0.59, 111.314, 1.56, 0.006, 0.008, 0x977756)
    rod(X, 3.72, 111.88, 0.063, 0.02, silk, glow)
    u.roomLights.add(2*gourmet.x - X, 3.72, 123.07, 1.47)
  }
  kit.frame(0, 0, 0)
  lettering(74.92, 2.35, 123.62, 1.06, 0.24, pi, 'DUSIT', '#925123')
  lettering(74.92, 2.11, 123.62, 1.44, 0.251, pi, 'GOURMET', '#925123')
  kit.frame(2*gourmet.x, 0, gourmet.face+112.39, pi)
  wall(77.38, 109.53, 3.4, 0.21, walnut, 0, 3.8, wood)
  for (let j = 0; j < 7; j++) {
    const h = 0.47 + j * 0.526
    box(77.38, h, 109.84, 3.38, 0.062, 0.52, oak, wood)
    box(77.38, h - 0.045, 109.95, 3.27, 0.02, 0.021, 0xffb960, glow)
    for (let i = 0; i < 6; i++) {
      wall(75.75 + i * 0.55, 109.83, 0.052, 0.47, walnut, h, 0.52, wood)
      if ((j+i)%3===0) box(76.03+i*.55,h+.216,109.9,.29,.38,.09,0xc69768)
      else for (const k of [-1,0,1]){
        const x=76.03+i*.55+k*.137
        rod(x,h+.136,109.97,.05,.217,0x36251d,plaster)
        rod(x,h+.166,109.97,.051,.072,k?0xe6cea6:0xad6948,plaster)
        rod(x,h+.273,109.97,.023,.082,0x31231c,plaster)
      }
    }
  }
  kit.frame(0, 0, 0)
  for (const z of [120.16]) planter(58.13, z, 1.49)
  // 2F lounge, warm perimeter coves, reception and lift bank.
  const lastBay=lobbyWindow.piers.at(-1)
  wall(lobbyWindow.x, (146+lastBay)/2, .19, 146-lastBay, cream, second)
  wall(70.17, 146, 25.82, 0.22, cream, second)
  wall(83, 127.5, 0.23, 37, cream, second)
  wall(75.78, 109, 5.56, 0.2, cream, second)
  wall(82.15, 109, 1.71, 0.22, cream, second)
  lamps(58, 82, 116.1, 145, second)
  lamps(58, 64.9, 109, 116, second)
  lamps(74.4, 82, 109, 116, second)
  planter(58.24, 117.5, 1.68, second)
  function lounge(x, z, y) {
    box(x, y + .017, z, 3.42, .034, 3.18, 0x525663, rug)
    seat(x, z - 1.04, 0, y, 0x7b834a, 2.57)
    for (const k of [-1, 1])
      seat(x + .88 * k, z + 1.04, Math.PI + .21 * k, y, 0xc67343, 1.02)
    box(x, y + 0.22, z, 1.53, 0.43, 0.73, walnut, wood)
    box(x, y + 0.44, z, 1.6, 0.049, 0.76, 0xaf8c66, wood)
  }
  loungeSuite({
    frame: kit.frame,
    box,
    part,
    rod,
    wall,
    lettering,
    metal,
    cloth,
    wood,
    stone,
    rug,
    railPane,
    glow,
    leaves,
    u,
    second,
  })
  // The close reverse view at 07:35 shows the glazing, the opening,
  // and the two piers on either side of the window bench.
  wall(...balcony.pier, 0.92, 0.925, 0xb8a898, second, 3.8, stone)
  box(balcony.pier[0], second + 3.73, balcony.pier[1], 0.986, 0.052, 0.982, 0xff886a, glow)
  box(68.17,second+3.79,129.1,4.34,.014,6.10,0x9d9a91,metal)
  for (let j = 0; j < 13; j++) {
    const Z = 126.22 + 0.46 * j
    box(68.19, second + 3.663, Z, 4.39, 0.08, 0.329, 0x634d3b, wood)
    if (j % 4 === 0) for (let k of [-1, 1]) rod(67.3 + k * 0.068, second + 3.59, Z, 0.026, 0.028, silk, glow)
  }
  box(65.95, second + 3.645, 129.1, 0.076, 0.072, 6.14, 0xff9275, glow)
  box(70.26, second + 3.645, 129.1, 0.076, 0.072, 6.14, 0xff9275, glow)
  {
    const X = 66.05,
      Z = 131.49
    wall(X, Z, 1.05, 1.06, 0xc8bfae, second, 3.77, stone)
    box(X, second + 3.72, Z, 1.11, 0.055, 1.12, 0xff9069, glow)
    // Open bronze cage and inner diffuser beside the sofa.
    const lx = 65.93,
      lz = 130.73
    rod(lx, second + 0.04, lz, 0.208, 0.08, walnut, metal)
    rod(lx, second + 0.55, lz, 0.084, 0.78, 0xffeed1, plaster)
    const rib = new T.LatheGeometry(
      [new T.Vector2(0.145, 0), new T.Vector2(0.22, 0.74), new T.Vector2(0.187, 1.01), new T.Vector2(0.06, 1.16)],
      2,
      0,
      0.055,
    )
    for (let i = 0; i < 23; i++) part(rib, lx, second + 0.07, lz, 1, 1, 1, 0x3c2c23, metal, (i * 2 * pi) / 23)
    rod(lx, second + 1.23, lz, 0.066, 0.047, bronze, metal)
    // Cobalt ring facing the window aisle, just clear of the landing.
    part(new T.CylinderGeometry(0.112, 0.195, 0.92, 8), 65.42, second + 0.46, 131.81, 1, 1, 1, 0x473932, metal)
    part(new T.TorusGeometry(0.353, 0.082, 10, 40), 65.42, second + 1.32, 131.81, 1, 1, 1, 0x075078, metal, -1.1)
  }
  receptionHall(halls)
  stairHall({...halls,blade,leaves})
  const updateLinkDoor=buildLiftHall(halls,scene,flush,glass)
  // Upper restaurant threshold, beyond the brass stair.
  // The stair-side dining room shares the lobby window grid and end return.
  // The wing over Tasi meets the restaurant at +Z. Stop the exterior
  // panes before its floor beam and line the recess on the dining side.
  facade(57.36, 109, diningPlan.windowEnd, third, 2.94)
  const wing = diningPlan.wing
  // Aqua projects over the lounge terrace. Its glass, floor and roof
  // terminate together at the sea edge, independent of the lounge doors.
  slab(wing.front,wing.back,wing.near,wing.far,third)
  const span=wing.back-wing.front, count=Math.ceil(span/1.64)
  // Only the room ceiling receives the indoor window wash.
  box(wing.front+span/2,third+3.045,(wing.near+wing.far)/2,span,.23,wing.far-wing.near,cream)
  box(wing.front+span/2,third+3.045,(wing.far+157.5)/2,span,.23,157.5-wing.far,cream,kit.matte)
  // Close only the lower lounge bar beyond the side window. Its ceiling
  // sits below the sill and stops at the bar wall, clear of the terrace.
  const roofX=(ocean.glass+ocean.rear)/2, roofZ=(wing.far+ocean.far)/2
  const width=ocean.rear-ocean.glass, depth=ocean.far-wing.far
  box(roofX,second+3.86,roofZ,width,.12,depth,cream)
  const pitch=Math.atan2(.11,depth), run=Math.hypot(.11,depth)
  box(roofX,second+3.925,roofZ,width,.12,run,0x585f63,kit.matte,0,pitch)
  const panels=Math.ceil(width/.55)
  for(let i=1;i<panels;i++)
    box(ocean.glass+i*width/panels,second+3.998,roofZ,.023,.032,run,0x838784,kit.matte,0,pitch)
  facade(wing.front, wing.near, wing.far, third, 2.94)
  for (const z of [wing.near, wing.far]) {
    for (let i=0; i<count; i++) {
      const w=span/count, X=wing.front+i*w
      wall(X,z,.072,.119,bronze,third,2.94,metal)
      wall(X+w/2,z,w-.054,.025,0x95bac9,third,2.94,windowPane)
    }
    for(const h of [.1,2.166,2.88])box(wing.front+span/2,third+h,z,span,.085,.1,bronze,metal)
  }
  wall(wing.back,(wing.far+157.5)/2,.19,157.5-wing.far,cream,third,2.94)
  for (const z of [109, 146]) wall(70.17, z, 25.82, 0.21, cream, third, 2.95)
  for (const x of [79.61, 83]) wall(x, 127.5, 0.19, 36.8, cream, third, 2.95)
  restaurantFront({...halls,windowPane})
  // Keep the corner clear down the entrance sight line. The 08:45
  // frame shows low dining chairs along the far window.
  for (const z of diningPlan.hostTables) dining(59.47, z, third, 0xb47550)
  planter(57.98, 128.05, .83, third)
  // Alfredo's occupies the farther opening along the same corridor.
  for (const [x,z] of diningPlan.alfredoTables) {
    dining(x,z,third,0x694b42)
    rod(x,third+.76,z,.591,.024,0xf9efdc,cloth)
    rod(x,third+.702,z,.579,.105,0xe6d4bf,cloth)
    for(const k of [-1,1])rod(x+k*.36,third+.785,z,.137,.016,0xfff6ed,plaster)
    rod(x,third+.855,z,.059,.19,0x957053,metal)
  }
  for (let i = 0; i < 6; i++) box(59 + i * 2.6, third + 2.81, 118.34, .26,.23,17.88, walnut, wood)
  for(const z of [124.38,125.89])box(65.8,third+.012,z,16.36,.014,.04,bronze,metal)

  for (const x of [60.06, 64.67, 69.08]) {
    rod(x, third + 2.52, 116.31, 0.017, 0.78, ink)
    rod(x, third + 2.11, 116.31, 0.29, 0.22, 0xffde99, glow)
    u.roomLights.add(x, third + 2.09, 116.31, 1.55)
  }
  shelf(69, 109.18, 4.85, third)
  // Recessed panels on the dining side of the divider.
  for(let i=0;i<7;i++){
    const x=58.74+2.19*i
    box(x,third+1.39,127.512,2.16,2.69,.04,0x654334,wood)
    box(x,third+.29,127.44,2.18,.04,.1,0xffc579,glow)
  }
  for (const X of [65.84, 68.25, 70.94]) {
    box(X, third + 2.834, 121.87, 0.19, 0.2, 6.433, walnut, wood)
    u.roomLights.add(X, third + 2.59, 123.27, 0.82)
  }
  aqua(halls)
  // 06:27, facing the end of the restaurant gallery (-Z).
  for(const k of [-1,1]){
    box(76.97+k*.65,third+1.46,109.19,1.289,2.92,.15,0x39241f,wood)
    box(76.97+k*.047,third+1.46,109.273,.064,2.92,.022,bronze,metal)
    box(76.97+k*.132,third+1.24,109.327,.036,1.18,.064,bronze,metal)
    const x=76.97+k*1.85
    box(x,third+1.46,109.207,.158,.77,.169,bronze,metal)
    box(x,third+1.46,109.305,.122,.538,.066,0xffcf8d,glow)
    u.roomLights.add(x,third+1.46,109.46,1.96)
  }
  for(const z of [121.76,123.38]){
    box(79.134,third+.17,z,.566,.34,1.56,walnut,wood)
    part(cushion,79.106,third+.401,z,.64,.155,1.564,0xc48643,cloth)
  }
  planter(79.04,120.09,.9,third,1)
  for(const z of [124.27,124.86])for(const x of [78.87,79.39])
    rod(x,third+.849,z,.017,1.698,bronze,metal)
  for(let i=0;i<5;i++)box(79.13,third+.136+.372*i,124.56,.544,.026,.664,walnut,wood)
  planter(79.132,124.55,.36,third+1.646,1)
  for(const r of [.108,.483,.541])part(ring,79.43,third+1.66,123.01,r,r,r,bronze,metal,pi/2)
  for(let j=0;j<28;j++){
    const t=j*pi/14
    box(79.393,third+1.66+cos(t)*.291,123.01+sin(t)*.291,.059,.414,.036,j%3?bronze:gold,metal,0,t+.23)
  }
  for(let j=0;j<64;j++)box(76.97,third+2.85,113.21+j*.287,1.57,.039,.04,oak,wood)

  box(76.97, third + 2.892, 122.74, 1.57, 0.06, 19.48, walnut, wood)
  for (const x of [75.99, 77.92]) {
    box(x, third + 2.83, 122.74, 0.123, 0.163, 19.48, oak, wood)
    for (let i = 0; i < 9; i++)
      box(x + (x < 77 ? 0.07 : -0.07), third + 2.864, 114.1 + i * 2.15, 0.025, 0.028, 1.79, 0xfca8a2, glow)
  }
  for (let i = 0; i < 19; i++)
    for (const x of [75.12, 78.82]) {
      rod(x, third + 2.899, 111 + i * 1.69, 0.058, 0.03, 0xffdeb9, glow)
      u.roomLights.add(x, third + 2.899, 111 + i * 1.69, 0.76)
    }
  box(79, third + 0.83, 129, 0.82, 0.12, 3.65, walnut, wood)
  for (const z of [127.52, 130.42]) wall(79, z, 0.64, 0.13, walnut, third, 0.84, wood)
  for (let i = 0; i < 8; i++) {
    const z = 127.56 + i * 0.393
    box(78.82, third + 0.914, z, 0.31, 0.014, 0.28, cream)
    wall(79.16, z, 0.055, 0.244, i % 3 ? gold : ink, third + 0.89, 0.33)
  }
  box(78.79, third + 0.012, 129, 1.42, 0.022, 4.04, ink, cloth)
  for (const z of [127.74, 128.13, 128.52]) {
    for (const x of [78.89, 79.18]) rod(x, third + 1.28, z, 0.014, 0.78, bronze)
    for (let i = 0; i < 3; i++) {
      box(79.035, third + 0.98 + i * 0.271, z + 0.12, 0.34, 0.023, 0.39, bronze, metal)
      box(79.02, third + 1.095 + i * 0.271, z + 0.09, 0.063, 0.205, 0.14, i === 1 ? oak : silk, wood)
    }
  }
  for (const z of [125.72, 131.32]) {
    wall(79.46, z, 0.16, 0.94, 0x7d775a, third, 2.94)
    wall(79.34, z, .1, .271, bronze, third+1.42,.474,metal)
    wall(79.26, z, .1, .205, 0xffd385, third + 1.46, 0.39, glow)
    u.roomLights.add(79.2, third + 1.66, z, 1.74)
  }
  flush(scene, false)
  if (lite) await nextStage()

  buildCrossing({...halls,rail,slab,floor,pole,blade,leaves,windscreen:interiorFinish(u,'WINDSCREEN',base,rise)})
  // Frame the gallery with actual jambs at the walking clearance.
  {
    const {x,z,width,height,depth} = galleryJoin
    for (const sign of [-1,1]) {
      const edge = x + sign*width/2
      box(edge+sign*.15,second+1.52,z,.30,3.04,depth,cream)
      box(edge+sign*.15,second+.074,z,.32,.148,depth+.02,bronze,metal)
      box(edge-sign*.025,second+.955,z,.054,.058,depth+.04,0xbeb6ac,metal)
    }
    box(x,second+height+.1,z,width,.2,depth,cream)
    box(x,second+height-.016,z,width,.032,.11,bronze,metal)
  }
  // The west stair, its glass guards and the lower landing are visible
  // from the drive as well as the level bypass.
  {
    const {left,right,head,foot,landing,steps,rest,run,tread}=well
    const mid=(left+right)/2
    slab(101.5,104.5,8.818,foot,second,false)
    slab(101.5,left,foot,head,second,false)
    slab(right,104.5,foot,head,second,false)
    slab(101.5,104.5,head,71.426,second,false)
    offsetGallery({...halls,floor})
    slab(101.5,104.5,85.874,98.5,second,false)
    slab(left,right,landing,foot,0,false)
    stairGuard(halls,well)
    // The drive model's s axis runs uphill, d towards the artwork.
    // Register that entire assembly to the real opening, including the
    // stringers, glass, half landing and the eccentric supporting post.
    const stair=(s,y,d,w,h,depth,c,m=stone,tilt=0)=>
      box(mid+d,y,foot+s,depth,h,w,c,m,0,tilt)
    const rise=second/(steps*2)
    for(let flight=0;flight<2;flight++){
      const offset=flight*(run+rest)
      for(let j=0;j<steps;j++){
        const h=(j+1+steps*flight)*rise
        const s=offset+(j+.5)*tread
        stair(s,h-.115,0,tread,.23,1.89,0x51483f)
        stair(s-tread/2,h-.014,0,.052,.03,1.89,cream,metal)
      }
      const center=offset+run/2, y=(flight+.5)*second/2
      const angle=-Math.atan2(second/2,run),len=Math.hypot(run,second/2)
      stair(center,y-.17,0,len,.28,1.89,cream,stone,angle)
      for(const d of [-.96,.96]){
        stair(center,y-.08,d,len,.41,.19,cream,stone,angle)
        stair(center,y+.57,d,len,.81,.05,0x458878,railPane,angle)
        stair(center,y+1.08,d,len,.054,.053,0x53615c,metal,angle)
        for(let j=0;j<=3;j++)
          stair(offset+run*j/3,.54+(flight*steps+j*5)*rise,d,.04,1.1,.05,bronze,metal)
      }
    }
    const center=run+rest/2, half=second/2
    stair(center,half-.14,0,rest,.28,2.05,cream)
    stair(center,(half-.28)/2,.54,.46,half-.28,.46,cream)
    for(const d of [-.96,.96]){
      stair(center,half+.57,d,rest,.94,.055,0x458878,railPane)
      stair(center,half+1.08,d,rest,.054,.053,0x53615c,metal)
    }
    // Open apron below the bridge. The stair has no glazed lobby doors.
    box(mid,second-.39,foot-.07,right-left,.31,.19,cream)
    box(mid,second-.28,11.22,.09,.04,1.34,silk,glow)
    u.roomLights.add(mid,second-.28,11.22)
  }
  // Open west lattice, solid east parapet with clerestory. Two wider
  // galleries alternate with the narrower framed spans of the bridge.
  southGallery({...halls,slab,blade,leaves,pole,clay})
  const updateBay=bayEntrance({...halls,blade,leaves,pole,clay,glass},scene,flush)
  // The bend and first two bays are built in crossing.js.
  for (let j = 4; j < 14; j++) {
    const { z, wide, column } = gallery[j]
    const x = wide ? 106.11 : 104.48
    if (wide) {
      slab(104.5, 106.25, z - 2.408, z + 2.408, second, false)
      for (const k of [-1, 1])
        if ([0, 4, 8, 10].includes(j + (k + 1) / 2)) wall(105.29, z + k * 2.408, 1.74, 0.17, cream, second, 3.1)

      if (column) wall(104.43, z - 2.31, 0.43, 0.45, cream, second, 3.08)
      wall(x - 0.12, z, 0.08, 1.66, bronze, second + 0.81, 1.68, wood)
      panel(x - 0.173, second + 1.65, z, 1.52, 1.54, -pi / 2, (c) => {
        c.fillStyle = ['#295460', '#34564a', '#774630'][j % 3]
        c.fillRect(0, 0, 768, 768)
        for (let k = 0; k < 8; k++) {
          c.fillStyle = ['#e6bd7b', '#eee7cb', '#203b47'][k % 3]
          c.beginPath()
          c.arc(195 + k * 48, 349 + sin(k) * 83, 157 - 14 * k, 0, pi * 2)
          c.fill()
        }
      })
      planter(x - 0.62, z + 1.53, 0.94 + 0.29 * sin(j * 4), second)
    }
    wall((101.52 + x) / 2, z, x - 101.21, 4.82, oak, second + 3.15, 0.224, wood)
    if(j!==4)wall(101.52, z, 0.24, 4.82, cream, second, 0.462)
    const lookout = j === 12 || j === 13
    wall(x, z, 0.17, 4.82, cream, second, lookout ? 0.71 : 2.41)
    if (lookout) {
      for (const h of [0.78, 1.29, 1.94]) box(x, second + h, z, 0.077, 0.057, 4.82, walnut, wood)
      for (const off of [-1.51, -0.18, 1.51]) wall(x, z + off, 0.105, 0.083, walnut, second + 0.71, 2.31, wood)
    }
    box(103, second + 3.028, z, 0.118, 0.02, 3.4, 0xfff6e1, glow)
    u.roomLights.add(103, second + 3.028, z, 0.88)
    for (const X of [101.52, x]) {
      if(j===4 && X===101.52)continue
      wall(X, z - 2.39, 0.315, 0.32, cream, second, 3.09)
      box(X + (X < 103 ? 0.18 : -0.14), second + 0.95, z, 0.048, 0.05, 4.82, 0xc6c4bc, metal)
    }
    if(j!==4)slattedBay(box,101.53,second,z,4.816,true)
    for (let i = 0; i < 3; i++) box(x, second + 2.531 + i * 0.212, z, 0.082, 0.089, 4.83, walnut, wood)
    if (j===4) continue
    if (z - 2.39 > well.head + 0.12 || z - 2.39 < well.foot - 0.15)
      box(103, second + 0.005, z - 2.39, 2.87, 0.012, 0.132, bronze)
    else box(104.77, second + 0.005, z - 2.39, 2.33, 0.012, 0.11, bronze)
    if (j % 3 === 0 && z > well.head) {
      // Offset only the supports below the gallery to clear both turns.
      const pier = z > 48 && z < 51 ? 45.3 : z > 63 && z < 65 ? 66.5 : z
      wall(103, pier, 2.4, 1.24, 0x867463, -5.9, 10)
    }
  }
  flush(scene, false)
  if (lite) await nextStage()
  // Dusit Beach: retail arcade, curved lights, reception, Palm Café and stone terrace.
  // The cut between Dusit Place and the resort doesn't establish their
  // separation. The wood landing absorbs the difference between model datums.
  const { deck, hall } = checkin
  southWing({...halls,slab,flight,sphere,windowPane,clay,blade,leaves,pole})
  centralCourt({...halls,slab,flight,frame:kit.frame,sphere,windowPane,rail,blade,leaves})
  // Compose the same local North frame for geometry, signs and lights.
  function northFrame(x,y,z,a=0){
    const [X,Z]=northPoint(x,z)
    kit.frame(X,y,Z,a-pi/2)
  }
  function northSign(x,y,z,w,h,a,...style){
    const [X,Z]=northPoint(x,z)
    lettering(X,y,Z,w,h,a-pi/2,...style)
  }
  function northLight(x,y,z,power){
    const [X,Z]=northPoint(x,z)
    u.roomLights.add(X,y,Z,power)
  }
  northFrame(0, 0, 0)
  // The arcade extends behind the far shop windows, under the skew tower.
  const upper = hall + rise, endNorth=58.15, midNorth=(endNorth+87.5)/2
  slab(endNorth, 87.5, -24, -4.95, hall, false)
  // Keep the full upper arcade. Recess the G service corner behind the
  // planting at the stair exit (northPoint turns this frame by 90°).
  const returnEnd=78.2
  wall((endNorth+returnEnd)/2, -14.47, returnEnd-endNorth, 19.05, 0x68584e, -2, hall + 1.72, stone)
  // Open the lower end bay as a colonnade, retaining the upper shops.
  for(const z of [-21,-12]) wall(81.8,z,.54,.54,cream,-2,hall+2,stone)
  for (const X of [endNorth,87.5]) wall(X,-14.47,.21,19.05,cream,hall,8)
  // 2F north aisle, centred on world z = -29.
  for(const [a,b] of [[endNorth,67.82],[71.98,87.5]])wall((a+b)/2,-24,b-a,.24,cream,hall,rise-.26)
  wall(69.9,-24,4.16,.24,cream,hall+3.57,.5)
  // The 3F landing runs past the end of the directory wall below.
  const end3=77.05-upperCourt.end, back3=98.9+upperCourt.rear
  slab(endNorth,back3,end3,-24,upper)
  wall((endNorth+back3)/2,end3,back3-endNorth,.24,cream,upper,3.69)
  wall(endNorth,(end3-24)/2,.21,-24-end3,cream,upper,3.69)
  wall(back3,(end3-24)/2,.21,-24-end3,cream,upper,3.69)
  box((endNorth+back3)/2,upper+3.71,(end3-24)/2,back3-endNorth,.24,-24-end3,cream)
  wall((endNorth+north.door)/2, -5.05, north.door-endNorth, 0.12, cream, hall, 8)
  wall((87.5+north.door)/2, -5.05, 87.5-north.door, 0.12, cream, hall + 3.6, 4.4)
  slab(endNorth,87.5,-24,-19.2,upper)
  const railZ=77.05-upperCourt.returnRail
  slab(endNorth,87.5,railZ,-4.95,upper)
  slab(endNorth,62.35,-19.2,railZ,upper)
  slab(68.22,87.5,-19.2,railZ,upper)
  for(const X of [62.35,68.22]){
    rail(X,-19.2,X,railZ,upper)
    // Close the short returns beside the stair, keep the landing open.
    rail(X,-19.2,X<65?64.08:66.92,-19.2,upper)
  }
  rail(62.35,railZ,68.22,railZ,upper)
  wall(back3,-14.5,.18,18.96,cream,upper,3.69)
  box(midNorth, upper + 3.71, -14.5, 87.56-endNorth, 0.24, 19.12, cream)
  northFrame(north.stairs, 0, north.foot, pi / 2)
  flight(0, 0, hall, true, rise, north.foot-north.head)
  northFrame(0, 0, 0)
  {
    const x=78.73, z=-22.62, w=5.4, text='ABC STORES', angle=0, h=hall
    northFrame(x, 0, z, angle)
    box(0, h + 1.84, -0.31, w, 3.69, 0.52, 0x353136, wood)
    box(0, h + 3, 0.02, w, 0.61, 0.24, ink)
    northSign(
      x + Math.sin(angle) * 0.157,
      h + 3,
      z + Math.cos(angle) * 0.157,
      w * 0.63,
      0.26,
      angle,
      text,
      '#fff6da',
    )
    for (let i = -2; i <= 2; i++) {
      const X = (w * i) / 5
      for (let j = 0; j < 3; j++) {
        box(X, h + 0.66 + j * 0.61, 0.14, w * 0.18, 0.047, 0.35, oak, wood)
        box(X, h + 0.8 + j * 0.61, 0.14, w * 0.083, 0.238, 0.18, j % 2 ? cream : 0x926634)
        box(X, h + 0.58 + j * 0.61, 0.247, w * 0.17, 0.017, 0.085, silk, glow)
      }
    }
    northFrame(0, 0, 0)
  }
  for (let x = 59.37; x < 87.4; x += 2.45)
    for (let z = -22.34; z < -5; z += 2.47) {
      if (x < 68.25 || (x < 82.7 && z > -16.1)) continue
      const H = hall + 3.78
      rod(x, H, z, 0.093, 0.033, silk, glow)
      northLight(x, H, z, 1.48)
    }
  kit.frame(0,0,0)
  northShops({...halls,sphere,windowPane,floor})
  flush(scene, false)
  if (lite) await nextStage()
  const ceiling = 12.36
  fanHall({...halls,slab,sphere,windowPane,floor,blade,leaves},ceiling)
  // Solid return from the display wall to the café side of the lounge.
  wall(82,14.28,.18,5.02,cream,deck,terraceHead-deck)
  wall(82,17.13,.21,.69,cream,deck,3.82)
  box(83.65,terraceHead+.09,14.28,3.32,.18,5.02,cream)
  planter(81.21,12.23,1.27,deck,1)
  // Keep the open approach from the gallery clear between the pots.
  for(const [x,z,size] of fan.terracePots)planter(x,z,size,deck,1)
  // The high window behind the proa returns into the deeper salon.
  // Keep the lower roof over the reception branch and terrace walkway.
  box(76.18,deck+3.91,21.57,11.75,.22,9.6,cream)
  box(65.925,deck+3.91,24.325,8.77,.22,4.09,cream)
  // The exhibition bay in fanHall replaces the left part of this header.
  const [jamb,face]=fan.galleryPier
  wall((jamb+82.055)/2,face,82.055-jamb,.18,cream,deck,ceiling-deck)
  wall((jamb+fan.turnX)/2,face,jamb-fan.turnX,.18,cream,crown,ceiling-crown)
  wall(82, 18.69, 0.24, 2.45, cream, deck)
  // The planter has an enclosed back. Continue the same return up to
  // the lowered ceiling rather than exposing the approach behind it.
  wall(82,22.68,.19,5.64,cream,deck,3.85,stone)
  wall(82, 25.73, 0.24, 0.56, cream, deck)
  wall(75.47,26,13.06,.22,cream,deck,1.02,stone)
  box(75.47,deck+1.05,26,13.12,.06,.3,oak,wood)
  // Pale return and recessed screen visible beyond the gallery walk.
  wall(75.47,26.26,13.06,.14,cream,deck+1,2.8,stone)
  wall(74.42,26.166,4.28,.046,0x395169,deck+1.13,2.38,metal)
  for(let i=0;i<=9;i++)wall(72.28+i*4.28/9,26.11,.047,.092,bronze,deck+1.12,2.41,metal)
  for(let i=0;i<=5;i++)box(74.42,deck+1.14+i*.471,26.11,4.33,.044,.09,bronze,metal)
  for(const x of [70.35,73.63,76.32,79.61]){
    rod(x,deck+3.78,25.42,.085,.033,silk,glow)
    u.roomLights.add(x,deck+3.61,25.42,1.7)
  }
  // Leaves crown the sill behind the tables at the back of the passage.
  box(74.56,deck+1.18,25.86,6.18,.29,.422,cream,stone)
  for(let j=0;j<9;j++)
    planter(71.85+j*.675,25.86,.36+.083*cos(j*2.4),deck+1.107,0,true)
  facade(68.94, 22.28, 26, deck)
  box(60.57, deck - 0.091, 21, 2.15, 0.182, 3.05, cream, floor)
  // Covered terrace, seen in reverse at 14:16. Keep the glazing
  // full height all the way to the second pair of doors.
  // The sheltered strip begins at the glass return, not 1.4 m
  // beyond the edge of the salon roof.
  box(59.8,terraceHead+.13,18,3.6,.26,16,cream)
  wall(61.55,16.17,.18,12.34,cream,terraceHead,ceiling-terraceHead)
  box(59.8,terraceHead+.13,9.94,3.6,.26,.16,cream)
  for(const z of [17.84,23.62])wall(58.32,z,.41,.47,0xcab290,deck,terraceHead-deck,stone)
  for (const z of [14.28,16.62,19.67,22.85,25.03]) {
    rod(59.6,terraceHead-.03,z,.08,.04,silk,glow)
    u.roomLights.add(59.6,terraceHead-.09,z)
  }
  const pavilion = new T.CylinderGeometry(0.14, 1, 1, 4, 1, false, pi / 4)
  part(pavilion, 55.67, deck + 3.027, 16.91, 4.02, 1.06, 4.13, 0xf9f6e9, cloth)
  for (const x of [52.98, 58.36]) for (const z of [14.18, 19.64]) rod(x, deck + 1.274, z, 0.047, 2.548, cream)
  for (const x of [54.35, 57.19]) dining(x, 16.94, deck, 0xd3c7b6)
  planter(58.29, 23.45, 1.6, deck)
  for (const z of [19.72, 22.28]) {
    planter(60.45, z + (z < 21 ? -0.53 : 0.58), z < 21 ? 0.59 : 0.73, deck)
  }
  // The existing terrace branch remains an independent seating bay.
  // Reception is beyond the bar, on the other side of the fan.
  const reflectShell=beachDesk({scene,base,flight,frame:kit.frame,rail,...halls,slab,sphere,windowPane,floor,blade,leaves})
  // The oblique window run is clear of sofas at 13:52. Place the
  // slender pots against the jambs and keep the route to the door open.
  wall(...fan.pier,.58,.66,oak,deck,crown-deck,wood)
  for(const z of fan.glassPlants)planter(terraceGlassX(z)+.6,z,.74,deck,2)
  lamps(70.31,82,16.95,26,deck)
  lamps(62,70.31,22.3,26,deck)
  for (const [x, z] of [
    [69.52, 22.75],
    fan.galleryPier,
  ]) {
    wall(x,z,.774,.74,oak,deck,x===jamb ? crown-deck : 3.8,wood)
    for (const h of [0.18, 1.89, 3.57]) box(x, deck + h, z, 0.81, 0.062, 0.79, bronze, metal)
  }
  // Terrace café tables, outside the diagonal. Keep the door axis clear.
  dining(63.12,16.88,deck,0xd3c7b6)
  lounge(...fan.alcove,deck)
  for (const x of [65.68, 71.62, 75.95]) dining(x, 23.88, deck, 0xa5774c)
  wall(82,22.76,.24,5.75,cream,deck)
  for(const z of [20.68,22.46,24.24]) {
    wall(81.83,z,.144,1.58,walnut,deck,3.66,wood)
    for(let j=0;j<9;j++)wall(81.71,z+(j-4)*.162,.102,.062,oak,deck,3.66,wood)
  }
  planter(80.86,19.89,.79,deck)
  for (const z of [18.71, 21.88, 24.56]) {
    box(71.6, deck + 3.732, z, 4.49, 0.115, 1.69, walnut, wood)
    for (let i = 0; i < 12; i++) box(71.6, deck + 3.64, z - 0.771 + i * 0.14, 4.46, 0.119, 0.088, oak, wood)
    for (const x of [70, 73.16]) rod(x, deck + 3.58, z, 0.078, 0.021, silk, glow)
  }
  // Beyond the art recess, along the service corridor.
  for (const x of [78.33, 81.68]) {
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
  // The inner fronds used to cross the sliding door and the centre of its mat.
  planter(73.17, 110.29, .91, 0, 1)
  planter(81.74, 110.29, 1.24)
  seat(81.97, 112.92, -pi / 2, 0, 0xa6845a, 1.47)
  // Yellow and rose ceiling coves and stone piers.
  for (const y of [0, second]) {
    for (const [x,z] of y ? balcony.columns : balcony.lowerColumns) {
        for (let j = 1; j < 7; j++) box(x, y + 0.54 * j, z, 0.884, 0.009, 0.875, 0x937d69)
        for (const k of [-1, 1]) rod(x + 0.47 * k, y + 0.097, z + 0.439, 0.052, 0.054, 0xffc25e, glow)
      }
  }
  for (const z of [119.51, 126.08]) box(67.65, second + 3.532, z, 6.46, 0.077, 0.056, 0xff8760, glow)
  for (const x of [64.42,70.88]) box(x, second + 3.52, 122.8, 0.037, 0.069, 6.48, 0xff996a, glow)
  // Lobby return: repeat the vent strips and perimeter light under the beams.
  for (const z of [111.26, 127.67, 134.34, 140.32]) {
    for (const x of [61.43, 73.09, 79]) {
      const cut=z>turn.top && z<openingEnd
      const left=cut && x>openingLeft ? openingRight : x-2.39
      const right=cut && x<openingRight ? Math.min(recess.x0,x+2.39) : x+2.39
      if(right<=left)continue
      for (let i=0;i<3;i++) box((left+right)/2,second+3.779,z+i*.072,right-left,.032,.043,bronze)
    }
  }
  // 10:08–14. The service bay beyond the glass doorway is masonry.
  wall(80.1,109,5.49,.18,0x817c72,0,3.94,stone)
  for(let j=0;j<6;j++)for(let i=0;i<6;i++)
    box(77.84+i*.902,.335+j*.652,108.878,.895,.643,.063,
      [0x918d82,0x90877a,0x9c9386][(i+j*j)%3],stone)
  // Both menu screens face the queue, with the lit shelves behind.
  for(const k of [-1,1]){
    const x=gourmet.x-.572*k
    box(x,2.37,124.38,1.127,.673,.078,ink,metal)
    box(x,2.99,124.45,.061,.63,.046,bronze,metal)
    panel(x,2.37,124.337,1.087,.635,pi,c=>{
      c.fillStyle=k<0?'#191319':'#4f3836'
      c.fillRect(0,0,768,768)
      c.textAlign='center'
      c.fillStyle='#f5e0c1'
      c.scale(1,1.71)
      if(k<0){
        c.font='italic 51px Georgia'
        c.fillText('Pizza Perfection',384,79)
        for(const [x,y,r] of [[254,256,130],[526,254,117],[381,380,92]]){
          for(const [f,color] of [[1,'#d4bc98'],[.86,'#be672c'],[.77,'#edad49']]){
            c.fillStyle=color
            c.beginPath(); c.ellipse(x,y,r*f,r*f*.62,0,0,2*pi); c.fill()
          }
          for(let j=0;j<22;j++){
            c.fillStyle=j%3?'#8e361c':'#778336'
            c.beginPath()
            c.ellipse(x+.14*r*Math.sqrt(j)*cos(2.4*j),y+.08*r*Math.sqrt(j)*sin(2.4*j),10,6,0,0,2*pi)
            c.fill()
          }
        }
      }else{
        for(const [i,name] of ['Coffee','Tea','Cold drinks'].entries()){
          const X=135+249*i
          c.font='30px Georgia'
          c.fillText(name,X,66)
          for(let j=0;j<8;j++){
            c.fillStyle=j%4?'#eaded2':'#f6c893'
            c.fillRect(X-94,102+41*j,119+24*cos(j+i),7)
            c.fillRect(X+65,102+41*j,27,7)
          }
        }
      }
    },true)
  }
  for (const x of [61.6, 66.53])
    for (let j = 0; j < 8; j++) wall(x + j * 0.096, 138.362, 0.064, 0.093, walnut, 0, 3.6, wood)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4
    part(
      sphere,
      65.52 + sin(a) * 0.134,
      1.887 + cos(i * 0.87) * 0.108,
      134.16 + cos(a) * 0.141,
      0.083,
      0.036,
      0.061,
      0xf596a6,
      plaster,
      a,
      0.52,
    )
  }
  // A recessed screen at the back of the turn catches the eye from
  // the spa aisle (06:33). The continuation behind it is not surveyed.
  wall(77.66,134.24,.21,4.21,0x90795b,0,3.8,stone)
  box(77.534,1.82,134.24,.073,1.86,2.37,bronze,wood)
  for(let i=0;i<23;i++)box(77.485,1.82,133.15+i*.099,.047,1.74,.098,
    [0x814531,0x815333,0xb26335,0xb57642,0x9a4d2e][(i*7)%5],wood)
  for(const z of [132.33,136.11]) planter(77.04,z,1.24)
  u.roomLights.add(76.96,3.56,134.22,1.32)
  rod(76.96,3.713,134.22,.061,.027,silk,glow)
  // Extend the back of the spa hall to a finished stone return.
  wall(79.96, 136.52, 5.91, 0.148, bronze, 2.97, 0.8, wood)
  for (const z of [126.5, 134.5]) planter(82.06, z, 1.02)
  flush(scene, false)
  if (lite) await nextStage()
  kit.frame(streetLift.foot,0,streetLift.axis,pi)
  flight(0,0,0,true,hall,streetLift.foot-streetLift.head,true)
  kit.frame(0,0,0)
  for(const x of [129,131.5,134.45])u.roomLights.add(x,5.7,streetLift.axis,1.85)
  flush(scene,false)
  u.roomLights.finish()
  for (const mesh of scene.children.slice(first)) mesh.userData.room = true
  const polish = floorReflections(scene, scene.children.slice(first), floor, base, rise, u)
  const updateStreet=street(scene,kit,panel,u)
  const updateCourt=beachCourt(scene,kit,panel,u)
  const visitor = new T.Vector3()
  return (renderer, camera, wingVisitor) => {
    const [px,pz]=planPoint(camera.position.x,camera.position.z)
    visitor.set(px,camera.position.y,pz)
    updateStreet(visitor)
    updateCourt(visitor)
    const { x, y, z } = camera.position
    // Pivot outside, with approach clearance for the complete swing.
    // Use distance to the clear opening rather than its centre. Off-axis
    // walkers need the leaf fully open before they enter its sweep.
    const sideGap = Math.max(0, Math.abs(z - threshold.z) - (threshold.half - .30))
    const distance = Math.hypot(x - threshold.x, sideGap, y - base - 1.64)
    const clearance = x > threshold.x ? .87 : threshold.half + .21
    const angle = (Math.PI / 2) * (1 - T.MathUtils.smoothstep(distance, clearance, 1.91))
    for (const [leaf, side, hinge] of doors) {
      leaf.rotation.y = side * angle
      leaf.position.copy(hinge).applyQuaternion(leaf.quaternion).negate().add(hinge)
    }
    updateTerrace(visitor)
    updateLinkDoor(visitor)
    updateBay(wingVisitor ?? visitor)
    if (!renderer) return
    reflectShell(renderer,camera)
    polish(renderer, camera)
  }
}
