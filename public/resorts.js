import { placePart } from './site-placement.js'
import { loadExteriors } from './exteriors.js'
import {traffic} from './traffic.js'
import { route14 } from './route14.js'
import { thaniRoad } from './thani-road.js'
import { hyatt } from './hyatt.js'
import { RoomBatch } from './room-batch.js'
import { nextStage } from './mobile-detail.js'
import { lite, textureRoot } from './render-profile.js'
import {watch} from './tideline-plan.js'
import {buildTideline} from './tideline.js'
import { plantProxies } from './regions.js'
import { inland } from './inland.js'
import { treeKit } from './trees.js'
import { cape, headland } from './headland.js'
import { gardens } from './gardens.js'
import { glazing } from './glazing.js'
import { architecture } from './architecture.js'
import { plantSurface } from './details.js'
import * as T from './three.module.min.js'
import { coast, ground } from './shore.js'
const { sin, cos, PI } = Math
const V = T.Vector3
let seed = 171
function rand() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
const range = (a, b) => a + rand() * (b - a)
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const box = new T.BoxGeometry(),
  pole = new T.CylinderGeometry(1, 1, 1, 10),
  ball = new T.SphereGeometry(1, 12, 8)
const matte = new T.MeshLambertMaterial({ side: T.DoubleSide })
const glass = new T.MeshPhongMaterial({ shininess: 95, specular: 0x8099af })
function coatGlass(s, u) {
  glazing(s, u)
  s.fragmentShader = s.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
   vec3 rv=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float angle=abs(dot(normal,normalize(vViewPosition)));
   vec3 reflected=facadeLight(rv,2.5);
   outgoingLight=.44*outgoingLight+reflected*glassWeight(angle,.205);
   #include <opaque_fragment>`,
  )
}
const rooms = glass.clone()
const lightLevel = { value: 0 },
  wind = { value: 0 }
function coatRooms(s, u) {
  coatGlass(s, u)
  s.uniforms.lightLevel = lightLevel
  s.vertexShader =
    'varying float lit; varying vec2 coord;\n' +
    s.vertexShader.replace(
      '#include <begin_vertex>',
      `
  #include <begin_vertex>
  lit=fract(sin(dot(instanceMatrix[3].xyz,vec3(3.08,25.6,1.326)))*464.26);
  coord=uv;
 `,
    )
  s.fragmentShader =
    'uniform float lightLevel; varying float lit; varying vec2 coord;\n' +
    s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
  vec2 local=abs(coord-.5);
  float illuminated=step(.49,lit)*lightLevel;
  float curtain=.51+.09*cos(coord.x*49.)*(1.-smoothstep(.01,.062,fwidth(coord.x)))+.26*smoothstep(.38,.49,lit-local.x);
  float window=(1.-smoothstep(.38,.5,local.y))*(1.-smoothstep(.42,.5,local.x));
  outgoingLight+=illuminated*curtain*window*vec3(1.,.57,.24)*(.23+lit*.69);
  #include <opaque_fragment>`,
    )
}
export function animateResort(elapsed, evening) {
  wind.value = elapsed
  lightLevel.value = evening
}
const bark = new T.MeshStandardMaterial({ roughness: 0.86 })
const cylinder = new T.CylinderGeometry(0.8, 1, 1, 10)

const batches = new Map()
const Q = new T.Quaternion()
let parent = new T.Matrix4()
let skipVerge=false
// Stage static instances in reusable pages. Storing a Matrix4, a Color and
// a pair for each of ~380k calls put pressure on the phone's JS heap before
// Three even allocated its attributes. Keep doubles for cell boundaries and
// sort order. Only the final instance buffers round to floats.
const pages = []
const stride = 19, pageSize = 1024
let used = 0
const placement = new T.Matrix4(), rotation = new T.Quaternion(), angles = new T.Euler()
const origin = new V(), extent = new V(), tint = new T.Color()
const page = id => pages[Math.floor(id / pageSize)]
const offset = id => (id % pageSize) * stride
function readPart(id, out) {
  const data = page(id), start = offset(id)
  for (let i = 0; i < stride; i++) out[i] = data[start+i]
}
function put(geo, x, y, z, w, h, d, color, angle = 0, mat = matte, tilt = 0, roll = 0, grade) {
  if (skipVerge) return
  const q = angle instanceof T.Quaternion ? angle : rotation.setFromEuler(angles.set(tilt, angle, roll, 'YXZ'))
  const matrix = placement.compose(origin.set(x, y, z), q, extent.set(w, h, d))
  // Sloping road slabs share vertical end planes even on changing grades.
  if(grade) {
    matrix.elements[8] += grade[0]
    matrix.elements[9] += grade[1]
  }
  matrix.premultiply(parent)
  placePart(geo,matrix,mat,(shape,part)=>stage(shape,part,mat,color),worldFrame)
}
let worldFrame
function stage(geo,matrix,mat,color) {
  let a = batches.get(geo)
  if (!a) batches.set(geo, (a = new Map()))
  if (!a.has(mat)) a.set(mat, [])
  const id = used++
  if (id === pages.length * pageSize) pages.push(new Float64Array(pageSize * stride))
  const data = page(id), start = offset(id)
  matrix.toArray(data, start)
  tint.setRGB(1, 1, 1).set(color).toArray(data, start + 16)
  a.get(mat).push(id)
}
const block = (...p) => put(box, ...p)
function frame(x, y, z, a = 0) {
  parent.makeRotationY(a).setPosition(x, y, z)
}
function beam(p, q, r, c, r2 = r) {
  const delta = q.clone().sub(p)
  const mid = p.clone().lerp(q, 0.5)
  put(pole, ...mid, r, delta.length() + 0.01, r2, c, Q.setFromUnitVectors(new V(0, 1, 0), delta.normalize()))
}
function flush(scene, shadows, layer = 0, rooms = false) {
  for (const [geo, types] of batches)
    for (const [mat, parts] of types) {
      // Group dense repeated meshes spatially so frustum culling can
      // discard entire stands of foliage in the main and mirror passes.
      const triangles = (geo.index?.count ?? geo.attributes.position.count) / 3
      const tiled = triangles * parts.length > 27000
      const cells = new Map()
      for (const part of parts) {
        const e = page(part), start = offset(part)
        const k = mat.userData.interior
          ? (e[start + 14] < 9 ? 'mall' : e[start + 14] < 96 ? 'bridge' : 'thani') +
            (triangles * parts.length > 12000 ? Math.floor(e[start + 13] / 4.33) : 0)
          : tiled
            ? Math.floor(e[start + 14] / 28)
            : 0
        if (!cells.has(k)) cells.set(k, [])
        cells.get(k).push(part)
      }
      for (const group of cells.values()) {
        const thin = tiled && !mat.userData.vehicle && (mat.userData.leaf || mat.map?.flipY === false || triangles === 16)
        if (thin) {
          // Interleave spatial neighbours in a progressive sequence. At 20%
          // density each consecutive group of five still has a representative.
          const coord = (id) => {
            const e = page(id), start = offset(id)
            return Math.floor(e[start+12] * 2) * 4096 + Math.floor(e[start+14] * 2)
          }
          group.sort((a, b) => coord(a) - coord(b))
          const runs = Array.from({ length: 5 }, () => [])
          group.forEach((part, i) => runs[(i + Math.floor(i / 5) * 3) % 5].push(part))
          // Spread the partial run over the entire cell as the viewer moves.
          for (const run of runs) {
            for (let j = run.length - 1; j > 0; j--) {
              const k = (Math.imul(j, 0x9e3779b1) >>> 0) % (j + 1)
              ;[run[j], run[k]] = [run[k], run[j]]
            }
          }
          const order = runs.flat()
          order.forEach((part, i) => (group[i] = part))
        }
        const deferred = rooms && !shadows && !thin && group.length >= 12
        const mesh = deferred ? new RoomBatch(geo, mat, group, readPart) : new T.InstancedMesh(geo, mat, group.length)
        let span = 0
        for (let i = 0; i < group.length; i++) {
          const id = group[i], data = page(id), start = offset(id)
          placement.fromArray(data, start)
          span = Math.max(span, placement.getMaxScaleOnAxis())
          if (!deferred) {
            mesh.setMatrixAt(i, placement)
            mesh.setColorAt(i, tint.fromArray(data, start + 16))
          }
        }
        if (!geo.boundingSphere) geo.computeBoundingSphere()
        // Transforms are already baked in world coordinates by put().
        mesh.matrixAutoUpdate = false
        if (scene.isScene) mesh.matrixWorldAutoUpdate = false
        mesh.userData.span = span * geo.boundingSphere.radius * 2
        mesh.userData.interior = !!mat.userData.interior
        mesh.castShadow = mesh.receiveShadow = shadows && !mat.userData.contact
        mesh.layers.set(layer)
        if (thin) {
          mesh.computeBoundingSphere()
          mesh.userData.lod = { total: group.length, distance: 54 }
        }
        scene.add(mesh)
      }
    }
  batches.clear()
  used = 0
}
// Smaller, simpler elevations at the far side of the bay. The Reef wings
// have a white concrete grid, a recessed dark top storey and broad end piers.
function resort(x, z, angle, cols, floors, kind = 'distant') {
  const near = kind !== 'distant'
  const step = near ? 4.39 : 5.18,
    W = cols * step,
    base = near ? 10.5 : 7,
    H = base + floors * 3.17
  const ivory = kind === 'westin' ? 0xeee6d7 : 0xf9f9f6
  frame(x, 0, z, angle)
  block(0, H / 2, 0, W, H, 20, ivory)
  block(0, base / 2, 0.6, W + 5, base, 26, 0x52545a)
  block(0, base + 0.34, 0.6, W + 5, 0.58, 26, 0xcec8b8)
  block(0, H + 1, 0, W + 0.35, 1.86, 22, ivory)
  block(0, H + 2.83, -1, W * 0.4, 2.69, 11, 0xe5e4dd)
  for (const s of [-1, 1]) {
    if (near) {
      block(s * (W * 0.5 + 0.089), base + (H - base) * 0.5, -7.48, 0.22, H - base, 1.68, 0xe4dece)
      block(s * (W * 0.5 + 0.062), base + (H - base) * 0.5, 3.63, 0.14, H - base, 0.23, 0xc7bdab)
    }
    block(s * (W / 2 - 0.8), H * 0.5, 9.9, 1.52, H, 4.4, ivory)
    for (let j = 0; j < floors; j++) {
      const y = base + 1.47 + j * 3.17
      for (const t of [-4, 1, 6]) block(s * (W / 2 + 0.05), y, t, 0.13, 1.81, 2.27, 0x38414a)
    }
  }
  for (let i = 0; i < cols; i++) {
    const a = (i + 0.5 - cols / 2) * step
    for (let j = 0; j < floors; j++) {
      const y = base + j * 3.17
      const c = pick([0x27333c, 0x576373, 0x17212a, 0x28313d, 0x444548])
      block(a, y + 1.57, 10.12, step, 3.12, 0.31, c, 0, rooms)
      block(a, y, 11, step, 0.224, 2, ivory)
      if (near) {
        block(a, y + 2.97, 10.94, step - 0.13, 0.24, 1.8, 0x786f62)
        block(a, y + 0.16, 11.91, step - 0.09, 0.092, 0.12, 0x817f7c)
        block(a, y + 0.65, 11.83, step, 0.94, 0.05, 0x405065, 0, glass)
        block(a - 1.86, y + 1.68, 10.43, 0.26 + 0.23 * (1 + sin(i * 8 + j * 5)), 2.88, 0.06, 0x857f78)
        block(a, y + 0.62, 11.89, 0.048, 1, 0.068, 0xbfb8b1)
        block(a, y + 1.16, 11.93, step, 0.064, 0.087, 0xb2a991)
        block(a + 0.61, y + 1.52, 10.35, 0.072, 3.01, 0.18, 0xdedfd8)
      }
    }
    if (i) block(a - step / 2, (H + base) / 2, 11.01, i % 3 === 0 ? 0.36 : 0.195, H - base, 2.15, ivory)
  }
}
// A feather atlas built from individually tapered leaflets.
function leafMaterial() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#cfce8f'
  ctx.beginPath()
  ctx.moveTo(244, 0)
  ctx.lineTo(256, 1024)
  ctx.lineTo(268, 0)
  ctx.fill()
  for (let sign of [-1, 1])
    for (let i = 0; i < 80; i++) {
      const y = i * 11.5 + 34 + 4 * sin(i * 4.91 + sign),
        t = y / 1024
      const w =
        (i % 17 === 3 ? 0.48 : 1) * sign * (45 + 190 * sin(PI * t ** 0.74) ** 0.64) * range(0.78, 1.13)
      const tip = Math.min(1023, y + range(42, 159) + t * 39)
      const tint = pick(['#b0be83', '#819657', '#a1ad64', '#849552', '#6f8440', '#bfc974'])
      const blade = ctx.createLinearGradient(256, y, 256 + w, tip)
      blade.addColorStop(0, '#495827')
      blade.addColorStop(0.39, tint)
      blade.addColorStop(0.8, tint)
      blade.addColorStop(1, '#988849')
      ctx.fillStyle = blade
      ctx.beginPath()
      ctx.moveTo(256, y)
      ctx.quadraticCurveTo(256 + w * 0.63, y + 6, 256 + w, tip)
      ctx.quadraticCurveTo(256 + w * 0.71, y + (i % 11 === 0 ? 11 : 18), 256, y + 10)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(256, y + 5)
      ctx.quadraticCurveTo(256 + w * 0.67, y + 13, 256 + w, tip)
      ctx.strokeStyle = i % 3 ? '#2335158c' : '#e7ed88bb'
      ctx.lineWidth = 1.65
      ctx.stroke()
    }
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide, alphaTest: 0.4 })
}
const leaf = leafMaterial()
leaf.onBeforeCompile = (s) => {
  s.fragmentShader = s.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
   float transmission=pow(max(0.,dot(-normalize(vViewPosition),directionalLights[0].direction)),2.);
   float backlight=max(0.,-dot(normal,directionalLights[0].direction));
   outgoingLight+=vec3(.78,.91,.33)*diffuseColor.rgb*directionalLights[0].color*(.058+.16*backlight);
   outgoingLight+=transmission*diffuseColor.rgb*directionalLights[0].color*.25;
   outgoingLight*=.91+.75*(1.-vMapUv.y);
   #include <opaque_fragment>`,
  )
  s.uniforms.wind = wind
  s.vertexShader =
    'uniform float wind;\n' +
    s.vertexShader.replace(
      '#include <begin_vertex>',
      `
  #include <begin_vertex>
  vec3 anchor=instanceMatrix[3].xyz;
  float phase=wind*1.7+anchor.z*.39+anchor.x*.17+position.z;
  transformed.y+=position.z*position.z*(.036*sin(phase)+.018*sin(phase*2.3));
  transformed.x+=position.z*.078*sin(phase*1.4);
 `,
    )
}
function branch(bend) {
  const g = new T.PlaneGeometry(1, 1, 4, 12),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    let t = 0.5 - p.getY(i),
      x = p.getX(i)
    p.setXYZ(
      i,
      x + 0.09 * t * t * sin(3.3 * bend + 2 * t),
      t * bend -
        t * t * (bend * 0.49 + 0.53) -
        Math.abs(x) * (0.29 + 0.1 * sin(t * 17 + 2 * bend) + 0.32 * t * t),
      t,
    )
  }
  g.computeVertexNormals()
  return g
}
const blades = [branch(2.32), branch(1.44), branch(0.86), branch(0.32), branch(-0.49)]
// The compact palms beside the flume have folded fronds with much
// steeper tips than the coconut palms on the beach.
const plumes = [2.18, 1.56, 1.21, 0.77, 0.38].map((bend, layer) => {
  const g = branch(bend)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = p.getZ(i)
    const side = p.getX(i)
    const curl = t * t * t * Math.min(1, 0.32 + layer * 0.25)
    p.setXYZ(
      i,
      side * (0.88 + 0.16 * sin(t * 21 + layer)),
      p.getY(i) - curl * 0.53 - Math.abs(side) * 0.27 * t,
      t - curl * 0.235,
    )
  }
  g.computeVertexNormals()
  return g
})
function hedge(size) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 512
  const c = cv.getContext('2d')
  c.fillStyle = '#263025'
  c.fillRect(0, 0, 512, 512)
  for (let j = 0; j < 5400; j++) {
    const x = rand() * 512,
      y = rand() * 512,
      brightness =
        range(0.38, 1) * (1 + 0.21 * sin(x * 0.048 + y * 0.11) + 0.16 * sin(x * 0.076 - y * 0.052)),
      rad = range(5, 15),
      angle = range(0, 6.28)
    c.fillStyle = 'rgb(' + brightness * 221 + ',' + brightness * 239 + ',' + brightness * 166 + ')'
    for (let i of [0, x < 16 ? 512 : -512])
      for (let k of [0, y < 16 ? 512 : -512]) {
        c.beginPath()
        c.ellipse(x + i, y + k, rad, rad * 0.43, angle, 0, 6.284)
        c.fill()
      }
  }
  const map = new T.CanvasTexture(cv)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(size * 2, size)
  const m = new T.MeshLambertMaterial({ map })
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
    vec3 texel=texture2D(map,vMapUv).rgb;
    diffuseColor.rgb*=pow(texel*1.7,vec3(1.78));
    `,
    )
  }
  return m
}
const shrub = hedge(2),
  cliff = hedge(6)
// Foxtail fronds have leaflets all around the midrib, in contrast to the
// two combs of the beach palms. Share four shapes across the six crowns.
function foxtail(bend) {
  const p = [],
    rgb = [],
    idx = []
  const at = (t) =>
    new V(
      0.07 * sin(3 * t) * t,
      bend * t - (0.43 + 0.46 * bend) * t * t - 0.19 * t * t * t,
      t - 0.19 * t * t * t,
    )
  const vert = (v, c) => {
    p.push(...v)
    rgb.push(c * 0.88, c, c * 0.79)
    return p.length / 3 - 1
  }
  const noise = (i) => 0.5 + 0.5 * sin(i * 174.14 + sin(i * 5.33) * 15)
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    for (const sign of [-1, 1]) {
      const v = at(t)
      v.x += sign * (0.009 - 0.007 * t)
      vert(v, 0.68)
    }
    const k = i * 2
    if (i) idx.push(k - 2, k - 1, k, k, k - 1, k + 1)
  }
  for (let i = 0; i < 288; i++) {
    const t = 0.072 + (0.925 * i) / 288
    const a = i * 2.39996 + 0.69 * noise(i)
    const f = at(t + 0.001)
      .sub(at(t))
      .normalize()
    const right = new V(1, 0, 0),
      up = f.clone().cross(right).normalize()
    const r = right.multiplyScalar(cos(a)).addScaledVector(up, sin(a))
    const w = r
      .clone()
      .cross(f)
      .multiplyScalar(0.005 + 0.008 * noise(i + 207))
    const v = at(t)
    const d = 0.213 * (0.65 + 0.46 * noise(i + 12)) * Math.pow(sin(t * PI), 0.44)
    const tip = v
      .clone()
      .addScaledVector(r, d)
      .addScaledVector(f, 0.9 * d)
    tip.y -= d * 0.34
    const m = v.clone().lerp(tip, 0.45).addScaledVector(r, 0.034)
    m.y += 0.025
    const c = (0.53 + 0.63 * noise(i + 180)) * (0.81 + 0.25 * sin(a) + 0.16 * t)
    const n = vert(v, 0.37 * c)
    vert(m.clone().sub(w), c)
    vert(m.clone().add(w), c * 0.82)
    vert(tip, c * 1.22)
    idx.push(n, n + 1, n + 2, n + 2, n + 1, n + 3)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
const tails = [1.87, 1.08, 0.68, 0.32].map(foxtail)
// Keep local blade coordinates for the wind shader. The displacement
// grows quadratically from the attachment at the crown.
for (const g of [...blades, ...plumes, ...tails]) g.userData.frond = true
const plumeMaterial = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
plumeMaterial.onBeforeCompile = (s) => {
  s.uniforms.breeze = wind
  s.vertexShader =
    'uniform float breeze;\n' +
    s.vertexShader.replace(
      '#include <begin_vertex>',
      `
   #include <begin_vertex>
   float wave=breeze*1.45+instanceMatrix[3].x+position.z;
   transformed.xy+=vec2(sin(wave),.57*cos(1.47*wave))*.046*position.z*position.z;
  `,
    )
}
function palm(
  x,
  z,
  h,
  s,
  detail = true,
  y = ground(x, z) - 0.2,
  upright = false,
  scale = 1,
  tuft = false,
  droop = 1,
  fruitScale = 1,
  leanScale = 1,
) {
  // Vary the crown above the planted footprint without changing trunk
  // segmentation or the deterministic sequence used by other props.
  const crown = sin(x * 2.31 + z * 0.81)
  const lean = cos(x * 0.74 - z * 1.54)
  const height = h * scale * (1 + (tuft ? 0.036 : 0.127) * crown)
  s *= Math.sqrt(scale)
  const dx = range(-0.41, 0.22) * (upright ? 0.13 : 1) * leanScale,
    dz = range(-0.2, 0.2) * (upright ? 0.15 : 1) * leanScale
  let point = (t) => new V(x + dx * h * scale * t * (1.6 - 0.6 * t), y + height * t, z + dz * h * scale * t)
  const n = detail ? Math.ceil(h * 0.68) : 6
  for (let j = 0; j < n; j++) {
    let r = (0.169 + 0.118 * (1 - j / n) ** 4) * s * (tuft ? 1.13 : upright ? 1.37 : 1)
    const p = point(j / n),
      q = point((j + 1) / n),
      delta = q.clone().sub(p)
    put(
      cylinder,
      ...p.clone().lerp(q, 0.5),
      r,
      delta.length() + 0.04,
      r,
      pick([0xa79383, 0xb6a393, 0xb7ada5]),
      Q.setFromUnitVectors(new V(0, 1, 0), delta.normalize()),
      bark,
    )
  }
  let top = point(1)
  const phase = rand() * 6
  if (tuft) {
    for (let i = 0; i < 16; i++) {
      const tier = Math.floor(i / 4)
      const len = (tier === 0 ? 2.54 : 3.8) * s * (1 + 0.128 * sin(i * 6.86 + x))
      put(
        tails[tier],
        ...top,
        len,
        len * (tier < 2 ? 1 : droop),
        len,
        [0x627b35, 0x375629, 0x2c4522, 0x24391b][tier],
        phase + i * 2.4,
        plumeMaterial,
        0.22 * cos(i + x),
        0.11 * sin(z + i),
      )
    }
    return
  }
  const count = upright ? 37 : detail ? 24 : 14
  for (let i = 0; i < count; i++) {
    let angle = phase + i * 2.4 + 0.36 * cos(i * 2.62 + h)
    let j = Math.floor((i * 5) / count),
      len =
        range(3.38, 5.39) *
        (upright ? 0.77 : 1) *
        s *
        (1 + 0.105 * lean + 0.113 * sin(i * 3.52 + z)) *
        (j === 0 ? 0.67 : j === 4 ? 0.66 : 1)
    put(
      upright ? plumes[j] : blades[j],
      ...top,
      range(0.87, 1.48) * s * (upright ? 1.73 : 1),
      len,
      len,
      j === 4
        ? pick([0x737530, 0xb79f55, 0xa3a644])
        : pick([0xb3dc7c, 0xbece60, 0x76ad68, 0x488d55, 0x9cc152]),
      angle,
      leaf,
      0.175 * sin(i * 4.17 + x) + 0.14 * lean,
      range(-0.85, 0.85),
    )
    if (i < 8 && detail)
      put(
        ball,
        top.x + fruitScale * 0.29 * sin(angle),
        top.y + fruitScale * (-0.26 + rand() * 0.31),
        top.z + fruitScale * 0.28 * cos(angle),
        0.145 * fruitScale,
        0.2 * fruitScale,
        0.145 * fruitScale,
        0x959337,
      )
  }
}
// Beach equipment seen below the resort in the wide shoreline reference.
function beachLife() {
  const teak = 0xa15b2d,
    iron = 0x34332f,
    enamel = 0xeee8d8
  const rod = (a, b, r, c) => beam(new V(...a), new V(...b), r, c)
  let z = 19,
    x = 8.97
  frame(x, ground(x, z) - 0.04, z, -PI / 2 + 0.08)
  // Hand-shaped planks run along the flared hull, including the raised ends.
  const hull = (t, v, sign) =>
    new V(
      (4.22 + 0.85 * v) * t,
      0.03 + 0.82 * v + Math.abs(t) ** 5 * (0.38 + 0.43 * v),
      sign * (0.16 + 0.51 * Math.sqrt(v)) * (1 - Math.abs(t) ** 2.7),
    )
  for (let sign of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      let g = new T.PlaneGeometry(1, 1, 34, 1)
      for (let row = 0; row <= 1; row++)
        for (let i = 0; i <= 34; i++) {
          let t = i / 17 - 1,
            v = (j + row) / 6
          g.attributes.position.setXYZ(i + 35 * row, ...hull(t, v, sign))
        }
      g.computeVertexNormals()
      put(g, 0, 0, 0, 1, 1, 1, [0x764226, 0x965227, 0xb96e31, 0xaa5c25, 0xcc823b, 0x8c421f][j])
      if (j === 5 || j === 4 || j === 1)
        for (let i = 0; i < 34; i++) {
          const v = (j + 1) / 6
          beam(
            hull(i / 17 - 1, v, sign),
            hull((i + 1) / 17 - 1, v, sign),
            j === 5 ? 0.044 : 0.017,
            j === 5 ? 0xd39a4c : 0x603d26,
          )
        }
    }
    for (let i = -4; i <= 4; i++) {
      let t = i * 0.165
      beam(hull(t, 0.09, sign), hull(t, 1.08, sign), 0.047, teak)
      put(ball, ...hull(t, 0.937, sign), 0.026, 0.026, 0.026, iron)
    }
  }
  for (let i = -3; i <= 3; i++)
    block(i * 1.04, 0.784 + 0.07 * Math.abs(i / 3) ** 2, 0, 0.207, 0.083, 1.41 - 0.27 * (i / 3) ** 2, teak)
  for (let sign of [-1, 1]) rod([4.19 * sign, 0.35, 0], [5.26 * sign, 1.83, 0], 0.088, 0xbc7834)
  block(0, 0.056, 0, 8.4, 0.11, 0.34, teak)
  // Tall wheeled lookout with a narrow ladder and a slatted seat.
  for(const [x,z] of [[8.91,25.96],watch]){
    frame(x, ground(x, z) - 0.05, z, -PI / 2 + 0.21)
    const bar = (a, b) => rod(a, b, 0.036, enamel)
    const tyre = new T.TorusGeometry(0.21, 0.061, 8, 20)
    for (const dx of [-1, 1]) {
      for (const dz of [-1, 1]) {
        bar([1.3 * dx, 0.15, 1.01 * dz], [0.66 * dx, 3.21, 0.62 * dz])
        bar([0.66 * dx, 3.2, 0.62 * dz], [0.66 * dx, 4.25, 0.62 * dz])
        bar([0.66 * dx, 4.24, 0.62 * dz], [0.89 * dx, 5.29, 0.91 * dz])
      }
      put(tyre, 1.33 * dx, 0.265, -1, 0.96, 0.96, 0.96, iron, PI / 2)
      for (let i = 0; i < 4; i++) {
        let a = (i * PI) / 4
        rod(
          [1.33 * dx, 0.265 - 0.21 * cos(a), -1 - 0.21 * sin(a)],
          [1.33 * dx, 0.265 + 0.21 * cos(a), -1 + 0.21 * sin(a)],
          0.013,
          enamel,
        )
      }
      bar([1.3 * dx, 0.23, -1], [0.96 * dx, 1.87, 0.79])
      for (let h of [3.28, 3.78, 4.25, 5.32]) {
        const w = h > 5 ? 0.91 : 0.66
        bar([dx * w, h, -w], [dx * w, h, w])
        bar([-w, h, dx * w], [w, h, dx * w])
      }
      rod([dx * 0.322, 0, 1.31], [dx * 0.322, 3.34, 0.63], 0.039, 0xd2472a)
    }
    for (let i = 0; i < 10; i++)
      bar([-0.32, i * 0.32 + 0.22, 1.26 - i * 0.065], [0.32, i * 0.32 + 0.22, 1.26 - i * 0.065])
    for (let j = -4; j <= 4; j++) block(j * 0.156, 3.21, 0, 0.131, 0.091, 1.4, enamel)
    for (let i = 0; i < 5; i++) block(0.18, 3.79 + i * 0.118, -0.38, 0.64, 0.088, 0.065, enamel)
    block(0.18, 3.67, -0.105, 0.66, 0.083, 0.58, enamel)
    bar([0.18, 3.24, -0.13], [0.18, 3.69, -0.13])
  }
  frame(0, 0, 0)
}
// Seamed fabric panels, slightly concave between the ribs.
function shadePanel() {
  const g = new T.PlaneGeometry(1, 1, 12, 9)
  const p = g.attributes.position
  for (let row = 0; row <= 9; row++)
    for (let i = 0; i <= 12; i++) {
      let a = i / 12,
        b = Math.min(1, row / 8),
        f = sin(a * PI)
      let x = (a - 0.5) * 1.088 * b,
        y = 2.78 - 0.77 * b - 0.061 * f * b,
        z = 1.666 * b - 0.045 * b * f
      if (row === 9) {
        y -= 0.105 + 0.039 * f
        z += 0.018 * sin(a * PI * 8)
      }
      p.setXYZ(row * 13 + i, x, y, z)
    }
  g.computeVertexNormals()
  return g
}
const fabric = shadePanel()
const cushion = new T.BoxGeometry(1, 1, 1, 10, 6, 14)
const pts = cushion.attributes.position
for (let i = 0; i < pts.count; i++) {
  let v = new V().fromBufferAttribute(pts, i)
  let center = v.clone().clampScalar(-0.406, 0.406)
  v.sub(center).normalize().multiplyScalar(0.094).add(center)
  v.y += 0.039 * sin(v.z * 21)
  pts.setXYZ(i, ...v)
}
cushion.computeVertexNormals()
function umbrella(x, z, canopy, y = ground(x, z), angle = -PI / 2 + 0.19 * sin(z), fabricColor) {
  frame(x, y, z, angle)
  const oak = 0x91603b
  put(pole, 0, 1.29, 0, 0.043, 2.86, 0.043, oak)
  for (let j = 0; j < 10; j++) {
    let a = (j * PI) / 5
    beam(new V(0, 2.765, 0), new V(sin(a) * 1.75, 1.997, cos(a) * 1.75), 0.017, 0xc89761)
    beam(new V(0, 2.017, 0), new V(sin(a) * 0.82, 2.384, cos(a) * 0.82), 0.012, oak)
    put(fabric, 0, 0, 0, 1, 1, 1, canopy, a + PI / 10)
  }
  put(ball, 0, 2.82, 0, 0.062, 0.103, 0.062, oak)
  put(pole, 0, 0.547, 0.215, 0.342, 0.032, 0.342, 0xd7cdb3)
  for (let a of [-0.86, 0.86]) {
    const seat = 0xf5efe5
    let tilt = 0.47 + 0.196 * cos(z * 2 + a)
    for (let side of [-0.354, 0.354]) {
      for (let b of [-0.22, 1.02]) {
        block(a + side, 0.17, b, 0.056, 0.47, 0.058, seat, 0, matte, b < 0 ? 0.185 : -0.185)
      }
      block(a + side, 0.355, 0.411, 0.061, 0.092, 1.47, seat)
      block(
        a + side,
        0.35 + 0.42 * sin(tilt),
        -0.32 - 0.42 * cos(tilt),
        0.061,
        0.091,
        0.89,
        seat,
        0,
        matte,
        tilt,
      )
    }
    for (let j = 0; j < 12; j++) block(a, 0.34, j * 0.117 - 0.28, 0.72, 0.043, 0.086, 0xb4a999)
    for (let j = 0; j < 7; j++)
      block(
        a,
        0.354 + j * 0.126 * sin(tilt),
        -0.32 - j * 0.126 * cos(tilt),
        0.73,
        0.042,
        0.089,
        0xb4a999,
        0,
        matte,
        tilt,
      )
    const color = fabricColor ?? (z > 0 ? 0x22757f : 0x1886ac)
    put(cushion, a, 0.434, 0.402, 0.714, 0.117, 1.45, color)
    put(
      cushion,
      a,
      0.437 + 0.44 * sin(tilt),
      -0.28 - 0.44 * cos(tilt),
      0.713,
      0.115,
      0.87,
      color,
      0,
      matte,
      tilt,
    )
    if (sin(z * 11 + a) > 0) {
      put(
        pole,
        a,
        0.61 + 0.64 * sin(tilt),
        -0.18 - 0.64 * cos(tilt),
        0.069,
        0.556,
        0.069,
        0xeee8d7,
        0,
        matte,
        0,
        PI / 2,
      )
    }
  }
}
// Rough, asymmetric crowns keep the coastal forest silhouette irregular.
const canopy = new T.SphereGeometry(1, 13, 9)
const crown = canopy.attributes.position
for (let i = 0; i < crown.count; i++) {
  const v = new V().fromBufferAttribute(crown, i)
  const d =
    1 + 0.12 * sin(v.x * 11 + v.z * 7) + 0.07 * cos(23 * v.z + v.y * 32) + 0.09 * sin(21 * v.x - v.y * 8)
  crown.setXYZ(i, v.x * d, v.y * d, v.z * d)
}
canopy.computeVertexNormals()
function hills(scene, noise) {
  // Coastal landmarks placed in local metres, approximated from OSM & resort views.
  const ends = [
    cape,
    [
      [14, 219, 3],
      [23, 439, 6],
      [52, 650, 9],
      [45, 1020, 16],
      [-42, 1270, 24],
      [-262, 1550, 31],
      [-600, 1970, 27],
      [-854, 2050, 33],
      [-1090, 1970, 34],
      [-1310, 1980, 38],
      [-1540, 2100, 42],
      [-2040, 2710, 59],
    ],
  ]
  for (const path of ends) {
    const p = [],
      colors = [],
      indices = []
    const bands = [
      [0, -2],
      [1, 0.4],
      [4, 0.85],
      [8, 0.95],
      [16, 1],
      [50, 1.06],
      [100, 1.2],
      [145, 1.4],
      [230, 1.6],
      [400, 1.1],
    ]
    let row = 0
    for (let i = 1; i < path.length; i++) {
      const [x, z, h] = path[i - 1],
        [X, Z, H] = path[i]
      let n = Math.ceil(Math.hypot(X - x, Z - z) / 4)
      for (let j = 0; j < n; j++, row++) {
        let t = j / n,
          a = x + t * (X - x),
          b = z + t * (Z - z),
          height = h + t * (H - h),
          sign = Math.sign(z)
        let off = Math.min(1, Math.abs(b) / 560)
        // Small inlets between the chapel and the point. Offset across,
        // not along, each segment so the two banks turn independently.
        const northBank = path === cape && b > -690 && b < -430
        const cove = northBank
          ? (4.6 * sin(a * 0.045 + b * 0.041) + 2.7 * cos(0.123 * b - 0.073 * a) + 1.87 * sin(a * 0.29)) *
            Math.sin((PI * (-b - 430)) / 260)
          : 0
        const length = Math.hypot(X - x, Z - z)
        a -= (cove * (Z - z)) / length
        b += (cove * (X - x)) / length

        const irregularity = sin(a * 0.12 + b * 0.14) + sin(0.34 * b - 0.13 * a) + 0.55 * sin(0.74 * a)
        for (let k = 0; k < bands.length; k++) {
          let [s, v] = bands[k]
          let high =
            Math.min(height * v, 105) + (k > 6 ? 8 + 5 * cos(b * 0.03 + a * 0.08) + 4 * sin(a * 0.11) : 0)
          if (path === cape) {
            if (b > -850) high = k ? Math.min(14, height * v) : -3
            else high = k ? Math.min(114, height * v) : -4
            if (k && b < -850) s += height * (k === 1 ? 0.08 : k === 2 ? 0.26 : 0.34) + irregularity * 2.1
            if (!k && b < -850) s += irregularity * 2.3
            if (b < -850 && k > 0 && k < 6) {
              s += sin(0.066 * b + 0.039 * a) * 9.4 + irregularity * 3.7
              high += sin(a * 0.055 - b * 0.032) * height * 0.074
            }
            if (b > -850 && k < 4) s += 1.6 * irregularity + 1.12 * sin(a * 0.085) + range(-0.93, 0.91)
          }
          if (k > 0) high += Math.min(4, high * 0.18) * (irregularity * 0.56 + range(-0.46, 0.46))
          if(path!==cape && b<312)high=Math.min(high,2.35+.062*Math.max(0,b-274))
          let u = 0.62 * off
          p.push(a + s * (1 - u * 0.65), high, b + sign * s * u)
          colors.push(
            ...new T.Color(
              k === 0
                ? 0x897861
                : b < -990 && k < 4 && irregularity + 0.64 * cos(b * 0.06) > 0.02
                  ? 0xb4a795
                  : pick([0x415633, 0x415931, 0x466239, 0x37522b, 0x566d3c]),
            ).multiplyScalar(k > 6 ? 0.91 : 1),
          )
          if (row && k) {
            const l = p.length / 3 - 1,
              r = l - bands.length
            indices.push(l - 1, l, r, r, r - 1, l - 1)
          }
        }
        if (path === cape && b > -670 && b < -430) {
          for (let j = 0; j < 5; j++) {
            const r = range(1.03, 4.73) * (0.77 + 0.34 * cos(a * 0.103 + b * 0.084) + 0.15 * sin(j * 2.73))
            put(
              canopy,
              a + range(-1, 4),
              range(0.66, 7.3) + 0.89 * sin(a * 0.15),
              b + range(-3, 3),
              r,
              r * 0.9,
              r,
              j < 2 ? 0x898171 : 0x394726,
              j,
              cliff,
            )
            put(
              canopy,
              a + range(5, 20),
              range(10.6, 16.2) + 1.81 * sin(0.081 * a - 0.064 * b),
              b - range(4, 22),
              r * 1.46,
              r * (0.96 + 0.36 * sin(a * 0.17 + j)),
              r * 1.51,
              pick([0x344521, 0x3f501a, 0x5f6632]),
              j,
              cliff,
            )
          }
        }
        if (path === cape && b < -830) {
          for (let j = 0; j < 6; j++) {
            const y = height * range(0.07, 1.02),
              r = range(3, 10)
            const q = y / height,
              d = q * q * height * 0.37 + irregularity * 1.42
            put(
              canopy,
              a + 0.59 * d,
              y,
              b - 0.62 * d,
              r,
              range(2, 7),
              r,
              irregularity > 0.96 && y < height * 0.87 ? 0xa89f89 : pick([0x38462a, 0x45542d, 0x48532d]),
              j,
              cliff,
            )
          }
        }
        // Consume the same seeds, but omit background crowns on the new parcel.
        skipVerge = b>155 && b<305
        if (Math.abs(b) > 172 && Math.abs(b) < 950) {
          for (let k = 0; k < 7; k++) {
            const depth = b < -435 ? range(4, 21) : range(7, 74)
            put(
              canopy,
              a + depth,
              height * (b < -435 ? 0.85 : 1.07),
              b + sign * off * depth * 0.48,
              range(3, 7),
              range(2, b < -435 ? 4.6 : 6.7),
              range(3, 8),
              pick([0x415a2f, 0x30452d, 0x3e522d, 0x435631]),
              0,
              cliff,
            )
          }
        }
        put(
          canopy,
          a + range(2, 8),
          height * 0.63,
          b + sign * off * 6,
          range(3, 6),
          range(1.5, 4),
          4,
          pick([0x305128, 0x536c39, 0x354822]),
          0,
          cliff,
        )
        skipVerge=false
      }
    }
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    const limestone = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
    limestone.onBeforeCompile = (s) => {
      s.uniforms.stoneNoise = { value: noise }
      s.vertexShader =
        'varying vec3 cliffPos;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncliffPos=position;')
      s.fragmentShader =
        'uniform sampler2D stoneNoise; varying vec3 cliffPos;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `
       #include <color_fragment>
       // Blend exposures at three scales on the vertical limestone faces.
       // The foam texture's blue channel stores independent random samples.
       vec2 p=vec2(cliffPos.x-cliffPos.z*.57,cliffPos.y);
       vec2 bend=vec2(texture2D(stoneNoise,p*.00034).b,texture2D(stoneNoise,p.yx*.00027).b)-.5;
       vec2 wall=(p+vec2(7.,13.)*bend)/256.;
       float mass=texture2D(stoneNoise,wall*vec2(.076,.032)).b;
       float grain=texture2D(stoneNoise,wall*.213).b;
       float fine=texture2D(stoneNoise,wall*.63).b;
       float lip=1.-smoothstep(1.7,6.6,cliffPos.y+2.*grain);
       float face=smoothstep(4.,22.,cliffPos.y)*(1.-smoothstep(83.,112.,cliffPos.y));
       float chalk=smoothstep(.631,.83,.48*mass+.31*grain+.21*fine);
       vec3 vegetation=mix(vec3(.024,.05,.025),vec3(.115,.148,.064),grain);
       diffuseColor.rgb=mix(vegetation,vec3(.425,.35,.266),max(lip,face*chalk));
       diffuseColor.rgb*=.52+.93*fine;
      `,
        )
    }
    scene.add(
      new T.Mesh(
        g,
        path === cape ? limestone : new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
      ),
    )
  }
}
// Load the indexed, static primitives of the CC0 vegetation models.
async function vegetation(name) {
  const base = 'assets/' + name
  const [geometries, map] = await Promise.all([
    plantProxies(base, async () => {
      const [gltf, buffer] = await Promise.all([
        fetch(base + '.gltf').then((r) => r.json()),
        fetch(base + '.bin').then((r) => r.arrayBuffer()),
      ])
      return decodePlants(gltf, buffer)
    }),
    new T.TextureLoader().loadAsync(textureRoot + name + '_diff_1k.jpg'),
  ])
  map.flipY = false
  map.colorSpace = T.SRGBColorSpace
  const detailed = name === 'calathea_orbifolia_01'
  const material = plantSurface(
    new T.MeshStandardMaterial({
      map,
      side: T.DoubleSide,
      roughness: detailed ? 0.86 : 0.79,
      alphaTest: detailed ? 0.52 : 0,
    }),
  )
  if (detailed) {
    const [normal, arm, alpha] = await Promise.all(
      ['nor_gl', 'arm', 'alpha'].map((t) => new T.TextureLoader().loadAsync(textureRoot + name + '_' + t + '_1k.jpg')),
    )
    normal.flipY = arm.flipY = alpha.flipY = false
    material.normalMap = normal
    material.normalScale.setScalar(0.65)
    arm.format = alpha.format = T.RGFormat
    material.roughnessMap = arm
    material.alphaMap = alpha
  }
  function decodePlants(gltf, buffer) {
    return gltf.meshes.map((mesh) => {
      const g = new T.BufferGeometry(),
        p = mesh.primitives[0]
      function attr(index, size) {
        const a = gltf.accessors[index],
          view = gltf.bufferViews[a.bufferView]
        const dtype = a.componentType === 5126 ? Float32Array : Uint16Array
        return new T.BufferAttribute(
          new dtype(buffer, (view.byteOffset || 0) + (a.byteOffset || 0), size * a.count),
          size,
        )
      }
      g.setIndex(attr(p.indices, 1))
      g.setAttribute('position', attr(p.attributes.POSITION, 3))
      g.setAttribute('normal', attr(p.attributes.NORMAL, 3))
      g.setAttribute('uv', attr(p.attributes.TEXCOORD_0, 2))
      if (name === 'shrub_04') g.translate(0.24, 0, 0)
      return g
    })
  }
  if (detailed)
    return (x, y, z, s, a) =>
      put(
        geometries[Math.floor(Math.abs(x + z * 4)) % geometries.length],
        x,
        y,
        z,
        s,
        s,
        s,
        0xd8e4ce,
        a,
        material,
      )
  const plant = (x, y, z, s, angle) =>
    put(pick(geometries), x, y, z, s, s, s, pick([0xd6dec2, 0xe4e0c6, 0xbdcda8, 0xd8e0ce]), angle, material)
  return Object.assign(plant, { geometries, material })
}
export async function resorts(scene, u) {
  ;[bark.map, bark.normalMap] = await Promise.all(
    ['palm_tree_bark', 'palm_tree_bark_nor_gl'].map((name) =>
      new T.TextureLoader().loadAsync(textureRoot + name + '.jpg'),
    ),
  )
  bark.roughnessMap = await new T.TextureLoader().loadAsync(textureRoot + 'palm_tree_bark_rough_1k.jpg')
  bark.roughnessMap.format = T.RGFormat
  bark.roughnessMap.wrapT = T.RepeatWrapping
  bark.roughnessMap.repeat.y = 0.48
  bark.normalMap.wrapT = T.RepeatWrapping
  bark.normalMap.repeat.y = 0.48
  bark.normalScale.setScalar(0.59)
  bark.map.colorSpace = T.SRGBColorSpace
  bark.map.wrapT = T.RepeatWrapping
  bark.map.repeat.y = 0.48
  const trees = treeKit(put, u.clock, bark)
  glass.onBeforeCompile = (s) => coatGlass(s, u)
  rooms.onBeforeCompile = (s) => coatRooms(s, u)
  const [bush, fern, broad, car] = await Promise.all([
    vegetation('shrub_04'),
    vegetation('fern_02'),
    vegetation('calathea_orbifolia_01'),
    traffic(u,put),
    loadExteriors(),
  ])

  await inland(scene, { block, put, frame, flush, cliff, trees })
  architecture({ tower: t => {worldFrame=t}, put, block, box, pole, ball, frame, matte, flush }, scene, u)
  const vegetationSeed = seed
  // The two white wings turn towards the play court in the aerial
  // reference. Preserve the coastal setbacks, vary the frontage angle.
  resort(14, -145, -0.58, 12, 15, 'reef')
  resort(4, -197, -0.08, 12, 15, 'reef')
  resort(-47, -295, -0.55, 14, 19, 'westin')
  resort(-151, -545, -0.49, 13, 13)
  headland(scene, u, { frame, put, block, beam, ball, pole, matte, flush })
  // Keep the distant elevations and subsequent terrain random stream stable.
  for (let i=0;i<19*12;i++)rand()
  for (let [x, z, n] of [
    [168, 579, 17],
    [130, 994, 17],
    [-53, 1468, 19],
    [-156, 1570, 29],
    [-350, 1810, 14],
    [-760, 2060, 10],
  ])
    resort(x, z, -1.9, 19, n)
  frame(0, 0, 0)
  const terrainSeed = 91539
  hills(scene, u.froth.value)
  for (let i = 0; i < 84; i++) {
    const zz = range(-383, -161),
      xx = coast(zz) + range(15, 38)
    palm(xx, zz, range(5, 15), range(0.76, 1.4), false)
  }
  // A narrow band of trees and limestone masks the hotel foundations.
  for (let i = 0; i < 246; i++) {
    const z = range(-394, -182)
    const x = coast(z) + range(6, 19)
    put(
      canopy,
      x,
      range(1.8, 4.74),
      z,
      range(1.78, 4.84),
      range(3.53, 7.9),
      range(1.78, 4.84),
      pick([0x476b32, 0x436329, 0x31552c]),
      z,
      cliff,
    )
  }
  seed = terrainSeed
  flush(scene, true)
  if (lite) await nextStage()
  beachLife()

  // Preserve the random stream and move whole plants outside the play court.
  const verge = (x,z) => z>178 && z<238 ? 14.3+.55*cos(z) : z < -6 && z > -53 ? 31.3 + .35*cos(z+x) : x
  seed = vegetationSeed
  frame(0, 0, 0)
  for (let z = -185; z < 237; z += range(2.9, 6)) {
    if (z > -10 && z < 168) continue
    skipVerge=z>199 && z<219
    let x = verge(coast(z) + range(16, 23), z)
    const scale = z > -68 && z < -30 ? .58 : 1
    if (z < 6 || z > 42) palm(x, z, range(6, 15), range(0.8, 1.17), true, undefined, false, scale)
    palm(verge(coast(z) + range(24, 35), z+1), z + 1, range(7, 16), 1, false, undefined, false, scale)
    if (z > 8 && z < 126) palm(coast(z) + range(32, 45), z + 3, range(8, 17), 1.1, false)
    for (let i = 0; i < 8; i++) {
      const raw = coast(z) + range(20, 30)
      const b = z + range(-4,4)
      const a = verge(raw,b)
      const scale = a === raw ? 1 : .46
      put(
        ball,
        a,
        ground(a, z) - 0.19,
        b,
        range(1, 3.3)*scale,
        range(0.62, 1.26)*scale,
        range(1, 4)*scale,
        pick([0x48672a, 0x3d591d, 0x698530, 0x314819]),
        rand() * 6,
        shrub,
      )
    }
    for (let i = 0; i < 14; i++) {
      let b = z + range(-3, 3),
        a = verge(coast(b) + range(16, 20) + (b > -16 && b < -5 ? 5 : 0), b)
      put(
        blades[1],
        a,
        ground(a, b) - 0.13,
        b,
        0.88,
        range(0.6, 2.1),
        range(0.86, 1.5),
        pick([0xa7c153, 0xbbcc66, 0x85a552]),
        rand() * 6,
        leaf,
      )
    }
  }
  flush(scene, true)
  if (lite) await nextStage()
  for (let z = -154; z < 222; z += range(1.5, 2.9)) {
    if (z > -9 && z < 165) continue
    skipVerge=z>202 && z<216
    let x = coast(z) + range(15.7, 17.4)
    if (z > -16 && z < -8) x += 5 // Keep the seafront path clear.
    x = verge(x,z)
    bush(x, ground(x, z) - 0.2, z, range(7, 11), 1.57 + range(-0.49, 0.49))
    for (let j = 0; j < 3; j++) {
      let a = verge(x - range(0.3, 2.3),z)
      fern(a, ground(a, z) - 0.11, z + j * 0.6, range(1.25, 3.4), rand() * 6)
    }
    if (z % 28 < 3 && z % 28 > 0) flush(scene, true)
  }
  skipVerge=false
  const beachSeats = []
  for (let z of [
    -128, -121, -110, -84, -78, -72, -66, -60, -54, 62, 67, 72, 77, 82, 141, 146, 151, 156, 174, 180, 186,
    192,
  ]) {
    let x = coast(z) + range(9.9, 11.7)
    if (z >= 62 && z <= 82) x = 10.61 + 0.34 * cos(z)
    // Open-sided beds and pruned seaside trees below the Tasi railing, 13:01.
    if (z >= 141 && z <= 156) {
      x = 7.15
      beachSeats.push([x, z])
      frame(x, ground(x, z), z)
      for (let u of [-1, 1])
        for (let v of [-1, 1]) {
          block(1.02 * u, 1.05, v * 0.9, 0.042, 2.39, 0.042, 0x524538)
          block(1.02 * u, 0.43, v * 0.9, 0.061, 0.19, 0.061, 0x9a815c)
        }
      for (let v of [-1, 1]) {
        block(0, 2.23, v * 0.91, 2.23, 0.129, 0.056, 0x877b65)
        block(1.06 * v, 2.23, 0, 0.056, 0.129, 1.81, 0x877b65)
        block(0, 0.35, 0.902 * v, 2.06, 0.09, 0.055, 0x504233)
        put(cushion, 0, 0.45, 0.415 * v, 1.95, 0.165, 0.8, 0x1873af)
        put(cushion, 0.72, 0.564, 0.415 * v, 0.458, 0.115, 0.77, 0x408ec3, 0, matte, 0.0, 0.15)
      }
      block(0, 2.29, 0, 2.22, 0.04, 1.88, 0xc0b79d)
      frame(8.39, ground(8.39, z - 2.29), z - 2.29)
      trees.beachTree(z)
      frame(0, 0, 0)
      continue
    }
    beachSeats.push([x, z])
    umbrella(x, z, z < 0 ? 0x1679a1 : z < 160 ? 0x14448d : 0xfff0d4)
  }
  buildTideline({frame,put,block,beam,pole,ball,cushion,matte,umbrella})
  // The line of trees thickens where the northern strand turns towards
  // the reef. Keep the walkable strip clear at the foot of the bank.
  frame(0, 0, 0)
  for (let i = 0; i < 67; i++) {
    const z = -91 - i * 1.64,
      x = coast(z) + 15.28 + 1.22 * cos(i * 0.17)
    const r = 1.04 + 1.87 * (0.5 + 0.5 * sin(i * 1.217))
    put(canopy, x, 2.04, z, r, 2.84 + 0.83 * cos(i * 2), r, 0x62594c, i, cliff)
    put(
      canopy,
      x + 0.7,
      5.01,
      z,
      r * 1.3,
      2.49 + 1.23 * sin(i * 3.5),
      r * 1.26,
      i % 3 ? 0x375227 : 0x4e6924,
      i,
      cliff,
    )
  }
  frame(0, 0, 0)
  flush(scene, true)
  if (lite) await nextStage()
  // Secondary planting at the feet of the towers, kept clear of the deck.
  for (let i = 0; i < 57; i++) {
    const z = range(-91, 210)
    if (z > -9 && z < 168) continue
    skipVerge=z>202
    palm(verge(coast(z) + range(20, 26),z), z, range(4.5, 9), range(0.72, 0.95), false)
  }
  skipVerge=false
  flush(scene, true)
  // Pale coral fragments and darker grains at the last tide mark.
  const chip = new T.IcosahedronGeometry(1, 0)
  for (let i = 0; i < 5100; i++) {
    const z = range(-145, 217),
      x = coast(z) + (i % 3 ? range(1.6, 12) : range(1.29, 1.85) + 0.4 * sin(z * 0.81))
    const r = 0.005 + 0.033 * rand() ** 4
    put(
      chip,
      x,
      ground(x, z) + 0.002,
      z,
      r,
      r * 0.41,
      r * range(0.5, 1.6),
      pick([0xd8b78f, 0xf2e8d1, 0xb39b75, 0x74604c, 0xfff4db, 0xe6d5b9]),
      rand() * 6,
    )
  }
  flush(scene, true)
  for (let i = -14; i <= 14; i++) {
    let z = i * 7
    put(ball, -37 + coast(z), 0.04, z, 0.152, 0.155, 0.155, i % 4 === 0 ? 0xff682c : 0xfff9dc)
  }
  flush(scene, false, 1)
  const grounds = await gardens(scene, u, {
    siteFrame: t => { worldFrame=t },
    beachSeats,
    car,
    broad,
    frame,
    put,
    ball,
    block,
    pole,
    beam,
    fern,
    palm,
    streetPalm(...args){const saved=seed; palm(...args);seed=saved},
    bush,
    trees,
    range,
    flush,
    matte,
    umbrella,
    cushion,
  })
  const roadSeed = seed
  thaniRoad(scene,u,{frame,block,put,pole,ball,palm,bush,broad,car,flush})
  seed = roadSeed
  const hotels = hyatt(scene,u,grounds,{
    frame,block,put,beam,pole,ball,cushion,matte,rooms,glass,flush,
    palm,umbrella,bush,fern,broad,cliff,canopy,car,trees,
  })
  const result = route14(scene,u,hotels,{car,trees,frame,block,put,beam,pole,ball,matte,palm,bush,broad,flush})
  // The street is the final static batch. Release the high-water mark.
  if (!used) pages.length = 0
  result.driveAssets = { night:u.night, bark, leaf, blades, crown:trees.crown, foliage:trees.material, shrub:bush, parked:car.parked }
  return result
}
