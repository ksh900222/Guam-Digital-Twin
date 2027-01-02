import { courtObstacle, courtOpening } from './rotunda-plan.js'
import { streetFinishes } from './street-finish.js'
import { printedMap, nextStage } from './mobile-detail.js'
import { lite, textureRoot } from './render-profile.js'
import {pondBasin} from './pond-entry-plan.js'
import {lilyCourt,landingCourt} from './pond-entry.js'
import {buildJunction} from './palm-junction.js'
import {entry, stairMouth} from './grill-path-plan.js'
import {buildGrillPath} from './grill-path.js'
import {buildIslandDeck} from './island-deck.js'
import {nose,caution,waterSeat} from './island-deck-plan.js'
import {onBeachGear} from './tideline-plan.js'
import {buildCanal} from './canal.js'
import {palmBed,pod} from './canal-plan.js'
import {buildCrossLane} from './cross-lane.js'
import {onApron,laneRise,planter} from './cross-lane-plan.js'
import {buildSunDeck} from './sundeck.js'
import {buildOchre} from './ochre.js'
import {ochrePass,onOchre,elevation,top as ochreTop} from './ochre-plan.js'
import { buildHouse } from './house.js'
import { carts, houseLane, atGrill, link, pathHeight, gateZ } from './house-plan.js'
import { buildSplash } from './splash.js'
import {
  rim as playRim, front as playFront, sign as playSign,
  deckY, playY, pool as play, inCourt as inSplash, isPlayWater,
} from './splash-plan.js'
import {poolCourt,courtStone} from './pool-court.js'
import {onCrossing, deckRise, loungers} from './pool-court-plan.js'
import {lowerFoot, forkHeight, walkHeight, gateHeight} from './beach-gate.js'
import {stairCourt,gateGarden} from './gate-stairs.js'
import { registerFinish } from './regions.js'
import { entrance } from './entrance.js'
import { indoor, hotelHeight, hotelPass } from './hotel-route.js'
import { slideCove } from './cove.js'
import { foliage, plantSurface, runner, warning } from './details.js'
import { walks } from './walks.js'
import { spray, waterfallSpray } from './spray.js'
import * as site from './layout.js'
import { poolField, bounceLighting } from './light.js'
import * as T from './three.module.min.js'
import { coast, ground } from './shore.js'
import { pools } from './pools.js'
import { courts } from './courts.js'
import { bankLights } from './banks.js'
import { grill } from './grill.js'
const { sin, cos, PI, hypot, abs } = Math
const V = T.Vector3,
  D = 4.17,
  gates = [site.beachGate, 124]
const line = (points) => points.map(([x, z]) => new T.Vector2(x, -z))
const loop = (points) =>
  new T.CatmullRomCurve3(
    points.map(([x, z]) => new V(x, 0, z)),
    true,
  )
    .getPoints(points.length * 7)
    .slice(1)
    .map(({ x, z }) => [x, z])
function inside(x, z, path) {
  let odd = false
  for (let i = 0, j = path.length - 1; i < path.length; j = i++) {
    const [a, b] = path[i],
      [c, d] = path[j]
    if (b > z != d > z && x < ((c - a) * (z - b)) / (d - b) + a) odd = !odd
  }
  return odd
}
async function finishes() {
  const loader = new T.TextureLoader()
  const ids = [
    'brown_planks_04',
    'coral_stone_wall',
    'stone_pathway_02',
    'thatch_roof_angled',
    'terracotta_floor_tiles',
    'wood_table',
    'gravel_concrete_02',
  ]
  const scales = [1.18, 2.1, 2, 2, 3, 1.9, 2],
    gain = [1.19, 1.4, 3.22, 1.4, 3.28, 2.1, 1.72]
  return Promise.all(
    ids.map(async (id, i) => {
      const large = [1, 2, 6].includes(i)
      const relief = large || i === 0 || i === 4
      const [map, normalMap, roughnessMap] = await Promise.all([
        loader.loadAsync(textureRoot + id + '.jpg'),
        relief ? loader.loadAsync(textureRoot + id + '_nor_gl.jpg') : null,
        relief ? loader.loadAsync(textureRoot + id + '_rough_1k.jpg') : null,
      ])
      map.wrapS = map.wrapT = T.RepeatWrapping
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 8
      const m = new T.MeshStandardMaterial({
        map,
        roughnessMap,
        side: T.DoubleSide,
        roughness: [0.84, 0.94, 0.78, 0.95, 0.79, 0.56, 0.92][i],
      })
      if (roughnessMap) {
        // MeshStandardMaterial reads roughness from green.
        roughnessMap.format = T.RGFormat
        roughnessMap.wrapS = roughnessMap.wrapT = T.RepeatWrapping
      }
      if (normalMap) {
        normalMap.wrapS = normalMap.wrapT = T.RepeatWrapping
        normalMap.anisotropy = 4
        m.normalMap = normalMap
        m.normalScale.setScalar([0.58, 0.52, 0.58, 0, 0.46, 0, 0.44][i])
      }
      if (large) registerFinish(m, 'assets/' + id)
      // Continuous metres across paving, stair treads and curved fascia panels.
      m.onBeforeCompile = (s) => {
        s.uniforms.scaleUV = { value: 1 / scales[i] }
        s.uniforms.gain = { value: gain[i] }
        s.vertexShader =
          'uniform float scaleUV;\n' +
          s.vertexShader.replace(
            '#include <project_vertex>',
            `
       #include <project_vertex>
       vec4 wp=vec4(transformed,1.);
       #ifdef USE_INSTANCING
         wp=instanceMatrix*wp;
       #endif
       wp=modelMatrix*wp;
       vec3 wn=abs(inverseTransformDirection(transformedNormal,viewMatrix));
       vMapUv=scaleUV*(wn.y>.6?wp.xz:vec2(wn.x>wn.z?wp.z:wp.x,wp.y));
       #ifdef USE_NORMALMAP
         vNormalMapUv=vMapUv;
         vRoughnessMapUv=vMapUv;
       #endif
       `,
          )
        s.fragmentShader =
          'uniform float gain;\n' +
          s.fragmentShader.replace(
            '#include <map_fragment>',
            '#include <map_fragment>\ndiffuseColor.rgb*=gain;',
          )
      }
      return m
    }),
  )
}
export async function gardens(scene, u, kit) {
  const { frame, put, ball, block, pole, beam, fern, palm, bush, range, flush, matte, umbrella } = kit
  const [timber, stone, pavers, thatch, red, oak, grit] = await finishes()
  const finishesRoad = streetFinishes(u, grit.map)
  const water = pools(scene, u, D + 0.04)
  const pane = new T.MeshPhongMaterial({
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    shininess: 110,
    specular: 0xffffff,
    side: T.DoubleSide,
  })
  const chrome = new T.MeshStandardMaterial({ metalness: 0.93, roughness: 0.19 })
  chrome.userData.finish = 'steel'
  pane.userData.finish = 'glass'
  for (const m of [stone, grit, pavers, red]) m.userData.finish = 'stone'
  timber.userData.finish = 'timber'
  oak.userData.finish = 'varnish'
  chrome.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
 vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 outgoingLight=outgoingLight*.32+vec3(.52,.61,.69)*(.3+.6*smoothstep(-.06,.01,r.y)+.35*sin(15.*r.y));
 #include <opaque_fragment>`,
    )
  }
  const glow = new T.MeshBasicMaterial()
  const round = new T.CylinderGeometry(1, 1, 1, 48)
  const wood = 0x77452a,
    steel = 0xc4c4bf
  const obstacles = [],
    wet = [],
    benches = []
  function stop(x, z, w, d = w) {
    obstacles.push([x, z, w + 0.21, d + 0.21])
  }
  const world = () => frame(0, 0, 0)
  function sign(x, y, z, angle, w, h, name, small = '') {
    const map = printedMap(1024, Math.round((1024 * h) / w), (t, width, height) => {
      t.fillStyle = '#888584'
      t.fillRect(0, 0, width, height)
      t.strokeStyle = '#555454'
      t.lineWidth = 4
      t.strokeRect(10, 10, 1004, height - 20)
      t.fillStyle = '#0757ac'
      t.textAlign = 'center'
      t.textBaseline = 'middle'
      t.font = 'bold 456px "Bradley Hand", "Comic Sans MS", cursive'
      t.fillText(name, 512, height * (small ? 0.37 : 0.51), 930)
      if (small) {
        t.font = 'bold 94px Arial'
        t.fillText(small, 512, height * 0.76, 913)
      }
    }, 128)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    mesh.rotation.y = angle
    mesh.position.set(x, y, z)
    scene.add(mesh)
  }
  function rail(x, z, X, Z, y = D, h = 1.06) {
    const patio = x === 11.64
    const L = hypot(X - x, Z - z),
      a = Math.atan2(z - Z, X - x)
    frame((x + X) / 2, y, (z + Z) / 2, a)
    const n = Math.ceil(L / 1.65)
    block(0, h, 0, L + 0.018, patio ? 0.021 : 0.048, patio ? 0.027 : 0.052, steel, 0, patio ? matte : chrome)
    block(0, 0.05, 0, L, 0.08, 0.044, 0x58483c)
    for (let j = 0; j < n; j++) {
      const k = L * ((j + 0.5) / n - 0.5)
      block(k, h * 0.5, 0, L / n - 0.014, h - 0.09, 0.013, 0xbadde5, 0, pane)
      for (let b of [0.22, h - 0.12]) block(k + (L / n) * 0.5, b, 0, 0.077, 0.061, 0.044, steel, 0, chrome)
      block(k + (L / n) * 0.5, 0.5 * h, 0, 0.015, h, 0.026, steel, 0, chrome)
    }
    world()
  }
  function plant(x, z, s = 1, tree = 0, y = D) {
    world()
    put(round, x, y + 0.17, z, s, 0.35, s, 0xb0a197, 0, grit)
    put(round, x, y + 0.36, z, s * 0.91, 0.04, s * 0.91, 0x513429)
    if (tree) palm(x, z, tree, 0.92, false, y + 0.31)
    bush(x, y + 0.3, z, Math.min(6.2, s * 4.2), range(0, 6))
    for (let i = 0; i < 7; i++)
      fern(
        x + s * 0.64 * cos(i * 0.9),
        y + 0.32,
        z + s * 0.64 * sin(i * 0.9),
        s * range(0.88, 1.57),
        range(0, 6),
      )
    stop(x, z, s * 0.91)
  }
  // Platform and the two breaks in the retaining wall.
  world()
  const gate = site.beachGate
  // Cut the seaward platform back at the second stair flight.
  block(44.45, 1.85, 78, 47.1, 4.06, 174, 0xdacfc2, 0, grit)
  for (const [a, b] of [
    [-9, gate - 1.45],
    [gate + 1.45, 165],
  ]) {
    const lo = Math.max(a, 86.45)
    if (b > lo) block(18.45, 1.85, (lo + b) * 0.5, 4.9, 4.06, b - lo, 0xb68d69, 0, grit)
    block(18.45, D - 0.15, (a + b) / 2, 4.9, 0.3, b - a, 0xf5dec5, 0, a < 0 ? red : stone)
  }
  for (const [start, end, mat, color] of [
    [-9, 48, red, 0xfff6e4],
    [48, 82, pavers, 0xf3d9bc],
    [82, 165, stone, 0xbec5cb],
  ]) {
    block(44.45, D - 0.15, (start + end) / 2, 47.1, 0.3, end - start, color, 0, mat)
  }
  for (const [a, b] of [
    [86.45, 122.8],
    [125.2, 165],
  ]) {
    block(16, 2, (a + b) / 2, 0.35, 4.32, b - a, 0xbdad97, 0, stone)
    block(16, D - 0.052, (a + b) / 2, 0.49, 0.15, b - a, 0xcbbbaa)
  }

  // Open bays above the lower promenade, split at the flight of steps.
  // Carry the deck back to the recessed wall. Keep the promenade traversable.
  for (const [lo, hi] of [
    [-9, gate - 1.49],
    [gate + 1.49, 60.7],
  ]) {
    const length = hi - lo,
      mid = (lo + hi) * 0.5,
      bays = Math.round(length / 3.84)
    block(20.82, 2.44, mid, 0.17, 2.88, length, 0x433f39, 0, stone)
    block(16.01, D - 0.17, mid, 0.37, 0.4, length, 0xb8895f, 0, timber)
    block(16.01, D + 0.046, mid, 0.42, 0.07, length, 0xd1c0a2)
    for (let j = 0; j <= bays; j++) {
      const z = lo + 0.24 + (j * (length - 0.48)) / bays
      block(16.42, 2.67, z, 0.43, 2.49, 0.42, 0xdfc7a0, 0, grit)
      block(16.42, 1.86, z, 0.58, 0.48, 0.56, 0x9e8871, 0, stone)
      block(16.42, 3.63, z, 0.59, 0.39, 0.65, 0xe4c69e, 0, grit)
      block(18.59, 3.73, z, 4.66, 0.26, 0.34, 0x80553a, 0, timber)
      if (j < bays) block(20.68, 2.73, z + (length / bays) * 0.49, 0.16, 1.66, length / bays - 0.5, 0x24292a)
    }
  }
  // The open seaward face follows the photographed sun deck. Leave the
  // walking polygon and upper surface unchanged. Recess the retaining wall.
  const edgeAt = (z) => 15.23 + (z - 60.73) * 0.082
  block(20.77, 1.77, 73.575, 0.29, 4.1, 25.75, 0x45352c, 0, grit)
  block(16.09, D - 0.23, 73.575, 0.38, 0.43, 25.91, 0x81543c, 0.082, timber)
  for (let j = 0; j <= 7; j++) {
    const z = 61 + j * 3.58
    const x = edgeAt(z) + 0.43
    block(x, 2.38, z, 0.5, 3.11, 0.54, 0xd6b792, 0, grit)
    block(x, 3.59, z, 0.64, 0.32, 0.76, 0x8f6249, 0, grit)
    block(x, 1.55, z, 0.64, 0.58, 0.72, 0x83573a, 0, stone)
    block((x + 20.77) / 2, 3.74, z, 20.99 - x, 0.31, 0.41, 0x5e4131, 0, timber)
  }
  for (let i = 0; i < 6; i++) block(17.22 + i * 0.65, 3.84, 73.57, 0.11, 0.24, 25.75, 0x533c30, 0, timber)

  // Stair profiles share their landing and run with the walking surface.
  const flights = [
    { z: gate, foot: lowerFoot, top: 12.4, y: forkHeight, n: 12 },
    { z: 124, foot: 9, top: 16, y: D, n: 19 },
  ]
  function tube(p, q, r = 0.035) {
    const diff = q.clone().sub(p)
    put(
      pole,
      ...p.clone().lerp(q, 0.5),
      r,
      diff.length() + 0.012,
      r,
      steel,
      new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), diff.normalize()),
      chrome,
    )
  }
  const rubber = new T.MeshPhongMaterial({ color: 0x302e2c, shininess: 12 })
  rubber.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 matCoord;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nmatCoord=(instanceMatrix*vec4(position,1.)).xz*26.;',
      )
    s.fragmentShader =
      'varying vec2 matCoord;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float d=length(fract(matCoord)-.5);
      diffuseColor.rgb*=mix(.16,1.,smoothstep(.28,.34,d))+.86*exp(-abs(d-.38)*43.);
    `,
      )
  }
  const strip = new T.MeshBasicMaterial({ color: 0xffe6bd })
  strip.onBeforeCompile = (s) => {
    s.uniforms.lightsOn = u.evening
    s.fragmentShader =
      'uniform float lightsOn;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      outgoingLight*=.35+lightsOn*4.85;
      #include <opaque_fragment>`,
      )
  }
  for (const { z, foot, top, y, n } of flights) {
    const start = ground(foot, z),
      step = (top - foot) / n
    for (let i = 0; i < n; i++) {
      const h = start + ((y - start) * (i + 1)) / n
      block(
        foot + step * (i + 0.5),
        h / 2,
        z,
        step + 0.001,
        h,
        2.36,
        z === 124 ? 0x786e64 : 0xd8cbbb,
        0,
        grit,
      )
      if (z === 124 && i >= 6)
        block(foot + step * (i + 0.5), h + 0.008, z, step - 0.016, 0.018, 1.97, 0xffffff, 0, rubber)
    }
    for (let k of [-1, 1]) {
      let a = z + k * 1.045
      tube(new V(foot, start + 1, a), new V(top, y + 0.91, a))
      tube(new V(top, y + 0.91, a), new V(top + 0.44, y + 0.91, a))
      tube(new V(top + 0.44, y + 0.91, a), new V(top + 0.44, y, a))
      for (let i = 0; i < n; i += 4) {
        const h = start + ((y - start) * i) / n,
          x = foot + step * i
        tube(new V(x, h, a), new V(x, h + 1, a), 0.026)
      }
      if (z === 124) {
        // Lower steps are open to the sand. The stone cheeks begin
        // behind the free-standing lower rail, above the fifth tread.
        const wall = foot + 5 * step
        const rise = (y - start) / n
        for(let j=5;j<n;j++){
          const h=start+rise*(j+1)+.18, x=foot+(j+.5)*step
          block(x,h/2,z+k*1.44,step,h,.55,0xd7d5cb,0,grit)
          block(x,h,z+k*1.44,step,.05,.56,0xa09b90,0,grit)
        }
        const lip=start+rise*6+.18
        block(wall - 0.035, lip + 0.04, z + k * 1.44, 0.16, 0.058, 0.41, 0x493e33)
        block(wall - 0.09, lip - 0.001, z + k * 1.44, 0.063, 0.03, 0.32, 0xffffff, 0, strip)
        block(wall - 0.018, lip - 0.31, z + k * 1.44, 0.034, 0.44, 0.42, 0xb49172, 0, chrome)
        for (let i = 0; i < 5; i++) fern(14.1 + i * 0.45, D - 0.28, z + k * 2.18, 2, range(0, 6))
      }
    }
  }
  stairCourt({block,put,tube,grit,D,chrome,stone})
  for (let z = -9; z < 40; z += 1.05)
    if (z > 6 && abs(z - gate) > 3.25) {
      bush(16.32, 2.36, z, 4.2, 1.57)
      fern(15.85, 2.45, z, 1.27, z)
    }
  for (let j = 0; j < 2; j++)
    block(16.5, D + 0.017, 123.46 + j * 1.08, 0.98, 0.034, 1.07, 0xffffff, 0, rubber)
  palm(9.32, 125.98, 7.2, 0.92)
  block(16.64, D + 0.51, 125.53, 0.62, 1.02, 0.65, 0x302926, 0, timber)
  for (let i = 0; i < 5; i++)
    put(kit.cushion, 16.64, D + 1.05 + i * 0.054, 125.53, 0.53, 0.062, 0.52, 0x149eb2)
  stop(16.64, 125.53, 0.33)
  // Stacked stone shower, to the right when facing the bay.
  for (let i = 0; i < 29; i++)
    block(
      16.42,
      D + 0.044 + i * 0.089,
      121.82,
      0.49 + range(0, 0.04),
      0.087,
      0.46 + range(0, 0.04),
      i % 3 ? 0xbdb6a3 : 0x918579,
      0,
      stone,
    )
  block(16.45, D + 2.34, 122.14, 0.23, 0.16, 0.38, 0xb8b3a4, 0, chrome)
  for (let k of [-1, 1])
    tube(new V(16.42 + 0.175 * k, D + 0.36, 122.12), new V(16.42 + 0.175 * k, D + 1.39, 122.12), 0.021)
  put(round, 16.42, D + 1.07, 122.1, 0.062, 0.1, 0.062, steel, 0, chrome, PI / 2)
  stop(16.42, 121.82, 0.39)
  for (let z = -7; z < 165; z += range(1.42, 2.28)) {
    if (gates.some((g) => abs(g - z) < 3.8) || (z > 129 && z < 161)) continue
    if (z < 40) continue
    const x = range(14, 15.6),
      y = ground(x, z)
    const underDeck = z < 86.45
    bush(x, y - 0.23, z, range(8, 12) * (underDeck ? 0.35 : 1), 1.56 + range(-0.44, 0.44))
    for (let j = 0; j < 3; j++)
      fern(x - range(0.2, 1.1), y - 0.21, z + 0.5 * j, range(1.6, 3.1) * (underDeck ? 0.56 : 1), range(0, 6))
    if (z < 8 || (z > 40 && z < 60) || (z > 86 && z < 98) || (z > 115 && z < 121)) {
      bush(16.34, D - 0.13, z, range(5, 7), range(0, 6))
      if (sin(z * 2.4) > 0.36) palm(x, z, range(8, 14), range(0.82, 1.18))
    }
  }
  flush(scene, true)
  if (lite) await nextStage()
  // Spline perimeters drive both rendering and collision.
  const rock = new T.IcosahedronGeometry(1, 1)
  function basin(path, islands, width, depth) {
    const contour = new T.Shape(line(path))
    for (const island of islands) contour.holes.push(new T.Path(line(island)))
    water.fill(contour)
    wet.push([path, islands, depth])
    for (const ring of [path, ...islands]) {
      if (ring === site.chaiseShelf) continue
      ring.forEach(([x, z], i) => {
        const [a, b] = ring[(i + 1) % ring.length]
        const angle = Math.atan2(z - b, a - x),
          len = hypot(x - a, z - b)
        if (x < 18.25 && z > 100 && z < 113.36) {
          frame((x + a) / 2, D, (z + b) / 2, angle)
          block(0, 0.015, 0, len + 0.03, 0.056, 0.27, 0x9a947f, 0, grit)
          for (let i = 0; i < len * 12; i++) {
            for (let k = 0; k < 3; k++) {
              put(
                rock,
                i / 12 - len * 0.5,
                0.042 + 0.014 * sin(i),
                -0.21 - 0.081 * k,
                0.062,
                0.047,
                0.056,
                (i + k) % 2 ? 0x585354 : 0x363331,
                i,
              )
            }
          }
          world()
          return
        }
        // The beach-facing island has a continuous, partly submerged shelf.
        if (islands.includes(ring) && x < 31.9 && z > 102 && z < 106.98) return
        if (islands.length && islands.includes(ring) && z < 63) {
          const count = Math.ceil(len / 0.053)
          frame((x + a) / 2, D, (z + b) / 2, angle)
          for (let n = 0; n < count; n++) {
            block(
              len * ((n + 0.5) / count - 0.5),
              0.076,
              0,
              len / count - 0.001,
              0.069,
              width + 0.008,
              [0x145566, 0xd6ddd1, 0x29859a, 0x9cc3bc][(n + i) % 4],
            )
          }
          world()
        }
        if (depth === site.poolDepth.spa) {
          block((x + a) / 2, D + 0.098, (z + b) / 2, len + 0.09, 0.195, width + 0.12, 0x716555, angle, stone)
          block(
            (x + a) / 2,
            D + 0.219,
            (z + b) / 2,
            len + 0.057,
            0.074,
            width + 0.161,
            0xfff3df,
            angle,
            matte,
          )
          return
        }
        if(z===entry.lip && b===entry.lip) return
        if(onApron((x+a)/2,(z+b)/2)) return
        // Flush, open treads between the planted margins of the water entry.
        if(islands.includes(ring) && x>50 && (z+b)/2>115.6 && (z+b)/2<117.24) return
        block((x + a) / 2, D + 0.078, (z + b) / 2, len + 0.054, 0.16, width, 0xe7ddca, angle, grit)
      })
    }
  }
  const ellipse = (x, z, w, d, n = 40) =>
    Array.from({ length: n }, (_, i) => [x + w * cos((i * 2 * PI) / n), z + d * sin((i * 2 * PI) / n)])

  basin(loop(site.beachPool), site.beachIslets.map(loop), 0.29, site.poolDepth.beach)
  basin(stairMouth(loop(site.lagoon)), [loop(site.island), site.chaiseShelf], 0.29, site.poolDepth.lagoon)
  basin(ellipse(...site.spa, 1.72, 1.72), [], 0.45, site.poolDepth.spa)
  function solid(path, y, depth, mat, tint) {
    const g = new T.ExtrudeGeometry(new T.Shape(line(path)), { bevelEnabled: false, depth }).rotateX(-PI / 2)
    put(g, 0, y, 0, 1, 1, 1, tint, 0, mat)
  }
  function flume(points, high) {
    const course = points.map(
      ([x, z], i) => new V(x, 0.565 + (high - 0.565) * (1 - i / (points.length - 1)), z),
    )
    const track = new T.CatmullRomCurve3(course)
    const slide = new T.TubeGeometry(track, 144, 0.63, 28, false)
    // Sweep a semicircle about the local tangent, keeping the lip horizontal.
    const verts = slide.attributes.position
    for (let i = 0; i <= 144; i++) {
      const center = track.getPointAt(i / 144),
        along = track.getTangentAt(i / 144)
      const right = new V(-along.z, 0, along.x).normalize()
      if (i % 12 === 0 && i < 134 && center.y > 1.15)
        put(pole, center.x, D + center.y / 2 - 0.31, center.z, 0.092, center.y - 0.62, 0.092, 0x807671)
      for (let k = 0; k <= 28; k++) {
        let a = (k / 28 - 0.5) * PI
        const p = center.clone().addScaledVector(right, 0.63 * sin(a))
        verts.setXYZ(i * 29 + k, p.x, p.y - 0.58 * cos(a) + D, p.z)
      }
    }
    slide.computeVertexNormals()
    put(
      slide,
      0,
      0,
      0,
      1,
      1,
      1,
      0x009fea,
      0,
      new T.MeshPhongMaterial({ side: T.DoubleSide, specular: 0xb3e4ff }),
    )
  }
  flume(site.flume, 4.15)
  const steps = new T.CatmullRomCurve3(site.slideSteps.map(([x, z]) => new V(x, 0, z))).getSpacedPoints(20)
  for (let i = 0; i < 20; i++) {
    const p = steps[i],
      q = steps[i + 1],
      a = Math.atan2(p.z - q.z, q.x - p.x)
    frame((p.x + q.x) / 2, D + (i + 1) * 0.18, (p.z + q.z) / 2, a)
    block(0, -0.06, 0, 0.68, 0.12, 1.6, wood, 0, timber)
    for (let k of [-1, 1]) {
      block(0, 0.47, 0.74 * k, 0.07, 1, 0.07, wood)
      block(0, 0.96, 0.74 * k, 0.71, 0.07, 0.09, wood, 0, matte, 0, 0.31)
    }
    stop(p.x, p.z, 0.85)
  }
  world()
  const mosaic = new T.MeshPhongMaterial({ specular: 0x86bdd1, shininess: 59 })
  mosaic.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 tiles;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ntiles=(instanceMatrix*vec4(position,1.)).xyz;',
      )
    s.fragmentShader =
      'varying vec3 tiles;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
       #include <color_fragment>
       vec2 t=(abs(tiles.y-6.75)<.001?tiles.xz:vec2(tiles.z+tiles.x,tiles.y))*14.;
       vec2 cell=floor(t);
       float f=fract(52.982*fract(dot(cell,vec2(.06711,.005837))));
       vec2 seam=abs(fract(t)-.5);
       diffuseColor.rgb*=.47+f*.98+.49*smoothstep(.414,.495,max(seam.x,seam.y));
    `,
      )
  }
  // The stair landing and the terrace used to overlap at the same
  // elevation. Trace the exposed perimeter once for both layers.
  const paving = [
    ...site.terraceEdge, [ochreTop,site.parapet.z+.1],
    [ochreTop,4.03], [52.54,4.03], [52.54,11.7], site.shallow.at(-1),
  ]
  solid(paving, D, 2.58, mosaic, 0x61b0c0)
  const terraceStone = new T.MeshStandardMaterial({ roughness: 0.66 })
  terraceStone.userData.finish = 'stone'
  terraceStone.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 pavingUV;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npavingUV=position.xz;')
    s.fragmentShader =
      'varying vec2 pavingUV;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      // Jittered stone centres, with a thin mortar border at the nearest bisector.
      vec2 p=pavingUV/vec2(.89,.66);
      vec2 cell=floor(p),f=fract(p);
      float d1=8.,d2=8.,grain=0.;
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 id=vec2(float(i),float(j));
        vec2 seed=fract(sin(mod(mat2(71.1,13.2,29.3,63.1)*(id+cell),91.))*1231.71);
        vec2 v=id+.14+.72*seed-f;
        float d=dot(v,v);
        if(d<d1){d2=d1;d1=d;grain=seed.x;}else d2=min(d2,d);
      }
      float joint=sqrt(d2)-sqrt(d1);
      float fossil=sin(27.*p.x+9.*p.y+sin(37.*p.y+sin(42.*p.x)));
      diffuseColor.rgb*=mix(vec3(.49,.323,.219),vec3(1.,.98,.97),grain)+.092*fossil;
      diffuseColor.rgb=mix(vec3(.51,.46,.39),diffuseColor.rgb,smoothstep(.007,.025+fwidth(joint),joint));
    `,
      )
  }
  solid(paving, D + 2.578, 0.014, terraceStone, 0xfff4e1)
  for (const u of [41, 132])
    for (let j = 0; j < 5; j++) plant(...site.beach(u, 354 + 92 * j), 0.85, 0, D + 2.58)
  for(let i=1;i<site.terraceEdge.length-1;i++)
    rail(...site.terraceEdge[i], ...site.terraceEdge[i+1], D + 2.58)
  // Both photographed spans have a crown. Walk height, rubber runner,
  // tile margins, glazing, handrails and lights share one profile.
  const matting = runner()
  const tile = new T.MeshStandardMaterial({
    roughness: 0.48,
    normalMap: grit.normalMap,
    normalScale: new T.Vector2(0.085, 0.085),
  })
  tile.userData.finish = 'stone'
  const arch = (t, l) => 0.065 + (l > 10 ? 0.43 : 0.32) * 4 * t * (1 - t)
  for (const [[x, z], [a, b]] of site.bridges) {
    const len = hypot(a - x, b - z),
      angle = Math.atan2(z - b, a - x)
    frame((x + a) / 2, D, (z + b) / 2, angle)
    const count = Math.ceil(len / 1.12),
      dx = len / count
    for (let j = 0; j < count; j++) {
      const left = j * dx - len / 2,
        mid = left + dx * 0.5,
        y0 = arch(j / count, len),
        y1 = arch((j + 1) / count, len)
      const slope = Math.atan2(y1 - y0, dx),
        span = hypot(dx, y1 - y0),
        y = (y0 + y1) / 2
      const band = (h, k, w, d, color, mat, gap = 0) =>
        block(mid, y + h, k, span - gap, w, d, color, 0, mat, 0, slope)
      band(-0.156, 0, 0.3, 2.5, 0x68635a, grit, -0.014)
      band(0.007, 0, 0.045, 2.25, 0x716352, grit, 0.002)
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const q = ((i - 1) * span) / 3
          block(
            mid + q * cos(slope),
            y + 0.033 + q * sin(slope),
            side * 0.895,
            span / 3 - 0.005,
            0.012,
            0.451,
            [0xb6aa91, 0xaa9f86, 0xbbae93][(j * 2 + i) % 3],
            0,
            tile,
            0,
            slope,
          )
        }
      }
      band(0.045, 0, 0.019, 1.34, 0x27262b, matting, -0.001)
      for (const k of [-1, 1]) {
        band(0.09, k * 1.18, 0.23, 0.149, 0x524637, grit, -0.012)
        band(0.215, k * 1.18, 0.055, 0.117, 0xe6dcc6, chrome, -0.01)
        band(0.243, k * 1.18, 0.013, 0.083, 0x203434, matte)
        band(0.254, k * 1.166, 0.016, 0.026, 0xd5bd96, strip, 0.047)
        band(0.259, k * 1.199, 0.022, 0.013, 0x36484a, chrome, 0.005)
        band(0.724, k * 1.18, 0.94, 0.024, 0xbadde5, pane, 0.014)
        band(1.202, k * 1.18, 0.042, 0.041, steel, chrome, -0.008)
        tube(new V(left, y0 + 0.935, k * 1.03), new V(left + dx, y1 + 0.935, k * 1.03), 0.029)
        tube(new V(left, y0 + 0.88, k * 1.18), new V(left, y0 + 0.916, k * 1.03), 0.016)
        // Circular clamp, dark gasket and fastening screw under the round rail.
        const joint = (k, z1, z2, r) =>
          tube(new V(left, y0 + 0.881, k * z1), new V(left, y0 + 0.881, k * z2), r)
        joint(k, 1.148, 1.194, 0.047)
        joint(k, 1.126, 1.148, 0.031)
        joint(k, 1.194, 1.204, 0.015)
        if (j > 0) block(left, y0 + 0.727, k * 1.18, 0.011, 0.935, 0.026, 0x285c56)
        if (j === 0 || j === count - 1) {
          const end = j === 0 ? left : left + dx,
            h = j === 0 ? y0 : y1
          tube(new V(end, h, k * 1.03), new V(end, h + 0.935, k * 1.03), 0.029)
          put(round, end, h + 0.033, k * 1.03, 0.077, 0.025, 0.077, steel, 0, chrome)
          block(end, h + 0.725, k * 1.18, 0.04, 0.96, 0.046, steel, 0, chrome)
        }
      }
    }
    world()
  }
  // Follow the black runner across the flagstones to the top stair.
  {
    // 05:16. A strip of exposed flagstone separates the two runners.
    const [endX, endZ] = site.bridges[0][0],
      x = endX - .91, z = endZ + .39,
      a = 16.94,
      b = 123.82
    block(
      (x + a) / 2,
      D + 0.013,
      (z + b) / 2,
      hypot(x - a, z - b),
      0.025,
      1.34,
      0x27262b,
      Math.atan2(z - b, a - x),
      matting,
    )
  }
  // Loungers and blue towels, shaded bays and shade structures.
  const roof = new T.ConeGeometry(3.04, 0.72, 48, 1, true)
  // Curled tips bend over the eaves. Each tapered blade has a different
  // radial extent, twist and length, with its own silhouette in the sun.
  const straw = new T.PlaneGeometry(1, 1, 1, 5)
  const blade = straw.attributes.position
  for (let j = 0; j < blade.count; j++) {
    const t = 0.5 - blade.getY(j)
    blade.setXYZ(j, blade.getX(j) * (1 - t * t), -t * t, 0.36 * (1 - (1 - t) ** 3))
  }
  straw.computeVertexNormals()
  const fibre = new T.MeshLambertMaterial({ side: T.DoubleSide })
  function cabana(x, z) {
    frame(x, D, z)
    put(roof, 0, 2.86, 0, 1, 1, 1, 0xffefdb, 0, thatch)
    put(round, 0, 2.443, 0, 2.96, 0.115, 2.96, 0x7c5432, 0, timber)
    for (let j = 0; j < 1060; j++) {
      const a = j * 2.3999632,
        r = 2.72 + 0.065 * cos(j * 1.72)
      put(
        straw,
        r * sin(a),
        2.534 + 0.033 * sin(j * 8),
        r * cos(a),
        0.056 + 0.023 * cos(j * 1.61),
        0.32 + 0.149 * sin(j * 3.78) + 0.087 * sin(j * 14.415),
        1 + 0.17 * cos(j * 3),
        [0xd0ac78, 0x997348, 0xb18d65, 0xe2c292, 0x876647][j % 5],
        a + 0.21 * sin(j * 4.82),
        fibre,
        0.12 * cos(j * 4),
        0.28 * sin(j * 5),
      )
    }
    for (const a of [-1.5, 1.5]) {
      block(a, 2.33, 0, 0.19, 0.17, 4.21, 0x432718, 0, timber)
      block(0, 2.33, a, 4.21, 0.17, 0.19, 0x432718, 0, timber)
      for (const b of [-1.5, 1.5]) {
        put(round, a, 1.22, b, 0.153, 2.44, 0.153, 0x90613d, 0, timber)
        for (let t = 0; t < 15; t++) put(round, a, 0.11 + 0.15 * t, b, 0.156, 0.011, 0.156, 0x442b1e)
      }
    }
    // Teak table and four slatted armchairs.
    block(0, 0.75, 0, 1.15, 0.079, 1.15, 0xb0794b, 0, oak)
    block(0, 0.36, 0, 0.18, 0.72, 0.18, wood, 0, timber)
    for (let j = 0; j < 4; j++) {
      const a = (j * PI) / 2
      frame(x, D, z, a)
      block(0, 0.793, 0.37, 0.41, 0.006, 0.31, 0x226776)
      for (const k of [-1, 1]) {
        block(k * 0.246, 0.58, 0.84, 0.046, 0.043, 0.52, wood, 0, timber)
        block(k * 0.222, 0.291, 0.646, 0.045, 0.579, 0.045, wood)
        block(k * 0.222, 0.444, 1.042, 0.05, 0.89, 0.05, wood, 0, timber, 0.09)
      }
      for (let m = 0; m < 6; m++) {
        block(0, 0.42, 0.645 + m * 0.077, 0.495, 0.047, 0.066, 0xa6744e, 0, oak)
        block(0, 0.503 + m * 0.078, 1.051 + m * 0.007, 0.48, 0.056, 0.033, 0x9d6843, 0, oak, 0.09)
      }
    }
    stop(x, z, 1.68)
    world()
  }
  function beds(x, z, a) {
    frame(x, D + 0.08, z, a)
    for (const k of [-0.57, 0.57]) {
      for (let i = 0; i < 18; i++) {
        const y = (t) => 0.25 + 0.47 * Math.exp(-0.035 * t * t) + 0.115 * cos((t - 13) * 0.42)
        const angle = -Math.atan2(y(i + 1) - y(i), 0.116)
        block(k, y(i), i * 0.116 - 0.98, 0.83, 0.154, 0.14, 0x4c352b, 0, matte, angle)
        block(k, y(i) + 0.099, i * 0.116 - 0.98, 0.79, 0.082, 0.135, 0x856259, 0, matte, angle)
      }
      for (let b of [-0.64, 0.88]) block(k, 0.15, b, 0.74, 0.29, 0.071, 0x432e21)
      put(pole, k, 0.555, 0.1, 0.089, 0.55, 0.089, 0x2d99c5, 0, matte, 0, PI / 2)
    }
    stop(x, z, 1.08)
    world()
  }
  function pergola(x, z) {
    frame(x, D, z)
    for (let a of [-1.81, 1.81]) {
      for (let b of [-1.82, 1.82]) {
        block(a, 1.62, b, 0.18, 3.24, 0.18, wood)
        stop(x + a, z + b, 0.14)
      }
      block(a, 3.14, 0, 0.14, 0.25, 4.56, wood)
    }
    for (let j = -7; j <= 7; j++) block(0, 3.34, j * 0.31, 4.65, 0.21, 0.084, wood)
    world()
  }
  // Woven daybed on the edge of the island. Each rib is threaded through
  // a stack of open hoops, with a wide cutout facing the pool.
  function daybed(x, z, a = PI / 2, furnished = false) {
    frame(x, D + 0.064, z, a)
    put(round, 0, 0.068, 0, 1.3, 0.26, 1.3, 0x794932, 0, timber)
    put(round, 0, 0.256, 0, 1.093, 0.172, 1.093, 0xf3d4af)
    if (furnished) {
      for (const side of [-1,1]) {
        put(kit.cushion, side*.42,.633,-.56,.77,.64,.207,0xffedd7,-side*.33,matte,-.24)
        put(kit.cushion, side*.71,.529,-.12,.29,.4,.44,0xe2bd8d,-side*.42,matte,-.14,side*.19)
      }
    }
    const pt = (t, a) => new V(1.24 * sin(a) * cos(t), 1.06 + 1.16 * sin(t), 1.24 * cos(a) * cos(t))
    for (let i = 0; i < 42; i++) {
      const a = 0.92 + (i * (PI * 2 - 1.84)) / 41
      for (let j = 0; j < 16; j++)
        beam(pt(-0.82 + j * 0.15, a), pt(-0.82 + (j + 1) * 0.15, a), 0.026, i % 3 ? 0x854d2a : 0x603219)
    }
    for (let j = 0; j < 18; j++)
      for (let i = 0; i < 24; i++) {
        const a = 0.92 + (i * (PI * 2 - 1.84)) / 24,
          t = -0.79 + j * 0.12
        beam(pt(t, a), pt(t, a + (2 * PI - 1.84) / 24), 0.014, 0x88502c)
      }
    for (let j = 0; j < 9; j++) {
      const t = -0.74 + j * 0.043
      for (let i = 0; i < 28; i++) {
        const a = 0.92 + (i * (2 * PI - 1.84)) / 28
        beam(pt(t, a), pt(t, a + (2 * PI - 1.84) / 28), 0.018, j % 2 ? 0x5e3725 : 0x763e23)
      }
    }
    stop(x, z, 1.21)
    world()
  }
  // Porous rock lip and moving sheets of falling water. Parametric time
  // follows free fall, so the current stretches out as it accelerates.
  const [lipX, lipZ] = site.waterfall
  const basalt = (x, y, z, r, h) =>
    put(rock, x, D + y, z, r, h, r * 0.89, range(0, 1) > 0.5 ? 0x857e6e : 0x57554a, range(0, 6), grit, 0.32)
  // Broken faces, angled strata and pockets on the cascade. Deform each
  // unit boulder continuously so the triangular faces share the same edges.
  const ledge = Array.from({ length: 4 }, (_, n) => {
    const geom = new T.IcosahedronGeometry(1, 5),
      v = geom.attributes.position
    const shades = []
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i),
        y = v.getY(i),
        z = v.getZ(i)
      const ridge = sin(x * 4.1 + y * 6.7 + z * 2.3 + n * 2.2)
      const layer = sin(19 * y + z * 3 + n)
      const pits = cos(y * 12 + n * 0.76 + sin(x * 6)) * cos(z * 14.3 + x * 3)
      const r = 1 + 0.15 * ridge + 0.092 * pits + 0.043 * layer
      v.setXYZ(i, x * r, 0.81 * r * y + 0.11 * Math.tanh(4 * y) + 0.089 * x, z * r)
      const occl = 0.79 + 0.16 * ridge + 0.117 * pits + 0.078 * layer
      shades.push(occl, occl * 0.982, occl * 0.94)
    }
    geom.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
    geom.computeVertexNormals()
    return geom
  })
  const limestone = new T.MeshStandardMaterial({
    map: grit.map,
    roughness: 0.64,
    normalMap: grit.normalMap,
    normalScale: new T.Vector2(0.79, 0.79),
    roughnessMap: grit.roughnessMap,
    vertexColors: true,
  })
  limestone.onBeforeCompile = grit.onBeforeCompile
  limestone.userData.finish = 'stone'
  // Broad crown over the northern bank of the southern pool, seen at 2:51.
  // Trace the same ledge in the foam shader. Four streams with broken edges.
  for (let i = 0; i < 68; i++) {
    const dx = range(-2.75, 2.75),
      level = range(0.07, 1.99) * Math.sqrt(1 - (dx * dx) / 8)
    put(
      ledge[i % 4],
      lipX + dx,
      D + level,
      lipZ + range(-1.55, 0.35) - 0.19 * dx,
      0.66 + range(0, 0.68),
      0.9,
      0.88,
      i % 3 ? 0xaca895 : 0x838a78,
      i * 1.618,
      limestone,
      0.17 * i,
      0.29 * i,
    )
  }
  for (let i = 0; i < 13; i++) {
    const dx = i * 0.395 - 2.37
    put(
      ledge[i % 4],
      lipX + dx,
      D + 2.483 - 0.11 * dx * dx,
      lipZ + 0.19 - 0.19 * dx,
      0.8,
      0.429,
      0.74,
      0xc1baa0,
      i,
      limestone,
      0.13,
    )
  }
  scene.add(waterfallSpray(u, D + 0.07, lipX, lipZ))
  // Narrow detached strands follow ballistic arcs. A slower inner layer
  // clings to the convex stone lip and runs down its face.
  for (let k = 0; k < 8; k++) {
    const film = k >= 4,
      lane = k % 4
    const sheet = new T.PlaneGeometry(1, 1, 36, 28),
      pos = sheet.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const a = pos.getX(i),
        t = 0.5 - pos.getY(i)
      const dx =
        (lane - 1.5) * 1.015 +
        a * ((film ? 1.17 : 0.84) + 0.13 * cos(lane * 4) + t * 0.15) +
        0.046 * sin(24 * a + k * 3)
      const out = film
        ? 0.19 + 0.68 * Math.sqrt(1 - (1 - t) ** 4) + 0.095 * sin(dx * 5 + t * 7)
        : 0.21 + t * (1.84 + 0.092 * k)
      pos.setXYZ(
        i,
        lipX + dx,
        D + (2.992 - 0.112 * dx * dx + 0.06 * sin(a * 19)) * (1 - t * t),
        lipZ + out - 0.19 * dx + 0.09 * cos(11 * a + k),
      )
    }
    sheet.computeVertexNormals()
    const mat = new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
      uniforms: {
        clock: u.clock,
        foam: u.froth,
        phase: { value: k * 0.137 },
        dusk: u.evening,
        film: { value: +film },
      },
      vertexShader: `varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D foam; uniform float clock,phase,dusk,film; varying vec2 coord;
        void main(){
          float t=1.-coord.y;
          float x=coord.x+.009*t*sin(phase*51.+t*12.-clock*9.);
          float drift=t-clock*mix(1.31,.76,film);
          vec2 v=vec2(x,drift);
          float stream=texture2D(foam,vec2(x*.38,.018*clock+.031*t)+phase).g;
          float thread=texture2D(foam,vec2(x*2.7,t*.07-clock*.104)+phase).g;
          float drops=texture2D(foam,v*vec2(3.3,.51)+phase).r;
          float sparkle=texture2D(foam,v*vec2(4.7,.92)+phase).g;
          float air=smoothstep(.25,1.,t)*(.25+.75*sparkle);
          float flow=smoothstep(.21,.73,stream+.42*thread+.17*drops-.35*air);
          float edge=smoothstep(.0,.13,min(x,1.-x));
          float alpha=edge*mix((.17+.69*flow+.41*drops)*(.57+.43*thread),.18+.29*flow,film);
          alpha*=mix(smoothstep(.13,.41,thread+.21*flow+.19*drops),1.,film);
          float scatter=clamp(.12+.36*air+.20*thread+.28*drops+.36*flow-.32*film,0.,1.);
          vec3 tint=mix(vec3(.019,.115,.133),vec3(.87,.977,1.),mix(scatter*scatter,.9,air*(1.-film)));
          tint+=vec3(.42,.57,.67)*smoothstep(.65,.99,sparkle+.35*drops);
          gl_FragColor=vec4(tint*mix(vec3(1.),vec3(.38,.34,.3),dusk),alpha);
          #include <colorspace_fragment>
        }`,
    })
    const plume = new T.Mesh(sheet, mat)
    scene.add(plume)
  }
  // Preserve the landscape seed used after the old spa stones.
  for (let i = 0; i < 12 * 4 + 18 * 2; i++) range(0, 1)
  for (let i = 0; i < 28; i++) {
    let a = (PI * i) / 14
    fern(lipX + 2.4 * cos(a), D + 0.76, lipZ - 1.23 + 0.86 * sin(a), range(1, 2.2), a)
  }
  // The low S-shaped bed below the lobby sightline (07:47). Keep
  // root positions, trunk collisions and the seeded planting order.
  function canalScale(x, z, h) {
    if (x < 40 || x >= 48 || z <= 126.4 || z >= 126.9) return 1
    return Math.min(1, (x < 41 ? 2.02 : .78 + .13 * sin(2 * x)) / h)
  }
  function tree(x, z, h = 8, leanScale = 1) {
    // Low planting behind the fall leaves a clear strip of sky between crowns.
    const bank = (x >= 40 && z >= 79 && z < 94) || (x >= 26 && x < 31 && z > 86 && z < 93)
    const scale = bank ? Math.min(1, (2.79 + 0.63 * sin(x * 4)) / h) : canalScale(x, z, h)
    const dwarf = !bank && scale < 1
    const size = dwarf ? .56 : z > 87 && z < 126 ? .59 : .94
    palm(x, z, h, size, true, D - .04, false, scale, false, 1, dwarf ? .22 : 1, leanScale)
    stop(x, z, 0.24)
    for (let j = 0; j < 5; j++)
      fern(x + 0.43 * cos(j * 1.26), D, z + 0.43 * sin(j * 1.26), range(0.62, 1.24), j)
  }
  const leaf = new T.SphereGeometry(1, 6, 4)
  const { shape, wax } = foliage(u.clock)
  function blossoms(x, z, col, height = 3.2, spread = 1) {
    const base = new V(x, D, z),
      stem = base.clone().add(new V(0.16, height * 0.45, 0.08))
    stop(x, z, 0.18)
    const wood = kit.trees.wood()
    wood.limb([base, base.clone().add(new V(0.025, height * 0.23, 0.12)), stem], 0.123, 0.084, 0.6)
    const leaders = Array.from({ length: 4 }, (_, n) => {
      const a = (n * PI) / 2
      const v = stem.clone().add(new V(0.29 * cos(a), height * (0.087 + 0.02 * n), 0.29 * sin(a)))
      wood.fork(stem, v, 0.061, a)
      return v
    })
    for (let i = 0; i < 11; i++) {
      const angle = i * 2.4,
        reach = range(0.35, 1.75) * spread
      const b = stem.clone().add(new V(reach * cos(angle), height * range(0.08, 0.56), reach * sin(angle)))
      wood.fork(leaders[Math.round((angle * 2) / PI) % 4], b, 0.039, angle)
      for (let j = 0; j < 10; j++) {
        const heading = j * 2.4 + i,
          radius = 0.41 + 0.128 * sin(j * 4.2 + i)
        const top = b.clone().add(new V(radius * cos(heading), range(0.03, 0.71), radius * sin(heading)))
        wood.fork(b, top, 0.021, j * 2.4)
        for (let n = 0; n < 12; n++) {
          const a = n * 2.4 + i + 0.47 * j
          const length = 0.179 + 0.047 * sin(a * 1.6 + z)
          const lift = range(-0.15, 0.09),
            tilt = range(-0.56, 0.72),
            roll = range(-0.6, 0.6)
          const axil = b.clone().lerp(top, 0.43 + 0.051 * n + lift * 0.26)
          put(
            shape,
            axil.x + length * 0.92 * sin(a),
            axil.y - tilt * length * 0.81,
            axil.z + length * 0.92 * cos(a),
            length * 0.38,
            length * 0.59,
            length,
            n % 3 ? 0x52722d : 0x849c40,
            a,
            wax,
            tilt,
            roll,
          )
        }
        if (j % 2) {
          const tilt = 0.74 + 0.55 * sin(i + j)
          const face = new T.Quaternion().setFromEuler(new T.Euler(tilt, -heading, 0, 'YXZ'))
          const centre = top.clone().add(new V(0, 0.045, 0).applyQuaternion(face))
          wood.fork(top, centre, 0.006, heading)
          for (let n = 0; n < 5; n++) {
            const rot = face
              .clone()
              .multiply(new T.Quaternion().setFromEuler(new T.Euler(-0.48, (2 * PI * n) / 5, 0.33, 'YXZ')))
            const petal = centre.clone().add(new V(0, 0, 0.052).applyQuaternion(rot))
            put(shape, ...petal, 0.046, 0.042, 0.062, col, rot, wax)
          }
          put(leaf, ...centre, 0.032, 0.024, 0.032, 0xffbf3c, face, matte)
        }
      }
    }
    wood.finish()
  }
  blossoms(36, 33.55, 0xe41238, 3.8)
  blossoms(16.68, 115.52, 0xf790a3, 3.86)
  blossoms(28.52, 132.44, 0xfffaf4, 3.25, .61)
  for (let [x, z, h] of [
    [45, 46, 12],
    [42.2, 46.2, 10],
    [47.58, 38.85, 9],
    [38.45, 33.72, 11],
    [44.53, 31.17, 10],
    [36.95, 30.65, 9],
    [37.5, 12, 11],
    [47.4, 17, 12],
    [19.4, 16, 10],
    [19.9, 33, 9],
    [23, 39, 8],
    [32, 53, 10],
    [23.18, 128.1, 7],
    [24.37, 128.8, 8.5],
    [17.84, 115.71, 7],
    [26.5, 109, 6.15],
    [27.4, 112, 5.6],
    [31.9, 115.6, 8.4],
    [38, 109, 5.8],
    [44, 114, 9.5],
    [45, 126.8, 8],
    [45.8, 102.16, 7.3],
    [28.7, 91.4, 9.5],
    [42.25, 89.8, 11],
    [26.65, 92.47, 7],
    [18.1, 91, 10],
  ])
    tree(x, z, h, z===128.1 || z===128.8 ? .12 : 1)
  for (const [x, z] of [
    [46.1, 48.3],
    [41.45, 46.9],
    [47.74, 37],
    [47.22, 32.4],
    [38.78, 37.93],
    [47.14, 32.07],
    [34.04, 41.05],
    [36.5, 30.9],
    [23.4, 35],
    [37, 53],
    [29.1, 92.43],
    [42.1, 102.35],
    [44.6, 109],
    [37, 108.4],
    [33.41, 88.2],
    [27, 111.8],
    [25.7, 110],
    [23.67, 118.72],
    [22.94, 127.32],
    [16.93, 126.7],
    [17.75, 120.06],
    [18.64, 120.2],
    [19.48, 120.06],
  ]) {
    bush(x, D - 0.12, z, x > 47 && z < 38 ? 3.35 : 6.4, range(0, 6))
    stop(x, z, 0.56)
  }
  for (let i = 0; i < 30; i++) {
    const x = 21 + range(-0.28, 0.28),
      z = 123.56 + i * 0.1
    fern(x, D, z, 0.77, range(0, 6))
    put(leaf, x, D + range(0.41, 0.62), z, 0.043, 0.048, 0.043, 0xa281db)
  }
  stop(21, 125.04, 0.47, 1.45)
  // Upright pale stone pieces beside the flowering border.
  const flame = new T.Shape()
  flame.moveTo(-0.15, 0)
  flame.bezierCurveTo(-0.07, 0.55, -0.41, 0.92, 0.085, 1.33)
  flame.bezierCurveTo(-0.08, 0.89, 0.035, 0.57, 0.115, 0.67)
  flame.bezierCurveTo(0.25, 0.8, 0.16, 0.88, 0.236, 0.92)
  flame.bezierCurveTo(0.39, 0.58, 0.05, 0.61, 0.14, 0)
  flame.closePath()
  const carving = new T.ExtrudeGeometry(flame, {
    depth: 0.065,
    bevelThickness: 0.02,
    bevelSize: 0.017,
    bevelSegments: 3,
  })
  for (let i = 0; i < 8; i++)
    put(
      carving,
      21.38 + 0.14 * i + 0.15 * sin(i * .55),
      D,
      123.52 + i * 0.22,
      0.9,
      range(.81, 1.28),
      1,
      0xfff2df,
      1.03 + sin(i) * 0.39,
      matte,
    )
  for (let [x, z] of [
    [31.5, 114.3],
    [38.4, 113.23],
    [44.34, 112.54],
    planter,
  ]) {
    plant(x, z, 1.02)
    put(round, x, D + 0.35, z, 1.09, 0.112, 1.09, 0xb27152)
  }
  // The two timber shade bays and life ring at 2:45–2:52.
  for (const [u, v, a] of [
    [610, 154, 0.55],
    [644, 235, -0.14],
  ]) {
    const [x, z] = site.beach(u, v)
    frame(x, D, z, a)
    for (const k of [-1, 1]) {
      for (const j of [-1, 1]) {
        block(k * 1.65, 1.55, j * 1.64, 0.185, 3.1, 0.185, 0xac5f33, 0, oak)
        for (let b = -1; b <= 1; b++)
          block(k * 1.65 + 0.058 * b, 1.55, j * 1.74, 0.049, 3.1, 0.02, 0x995134, 0, oak)
        block(k * 1.65, 0.132, j * 1.64, 0.22, 0.264, 0.22, 0x3d3128)
      }
      block(k * 1.65, 3.05, 0, 0.179, 0.25, 4.18, wood, 0, oak)
      for (let i = -1; i <= 1; i++) block(k * 1.65 + 0.44 * i, 3.31, 0, 0.12, 0.16, 4.21, wood, 0, timber)
      block(k * 0.55, 0.361, 0, 0.85, 0.117, 2.08, 0x36aacb)
      for (let d of [-0.82, 0.82]) block(k * 0.55, 0.159, d, 0.78, 0.307, 0.08, 0xe0ded6)
    }
    for (let j = -7; j <= 7; j++) block(0, 3.203, j * 0.27, 4.33, 0.16, 0.118, 0x65341a, 0, timber)
    if (v === 154) {
      put(new T.TorusGeometry(0.337, 0.092, 12, 40), 1.78, 1.51, -1.64, 1, 1, 1, 0xff5522, PI / 2)
      for (let k of [-1, 1]) {
        block(1.78, 1.51 + 0.337 * k, -1.64, 0.19, 0.19, 0.105, 0xfaf4e9)
        block(1.78, 1.51, -1.64 + 0.337 * k, 0.19, 0.105, 0.19, 0xfaf4e9)
      }
    }
    // Only the two beds and the four corner posts occupy the ground.
    stop(x, z, 1.02, 1.08)
    for (const k of [-1, 1])
      for (const j of [-1, 1])
        stop(x + 1.65 * k * cos(a) + 1.64 * j * sin(a), z - 1.65 * k * sin(a) + 1.64 * j * cos(a), 0.1)
    world()
  }
  cabana(18.14, 117.65)
  for (let z of [11.7, 41.5]) {
    const x = z===11.7?19.56:18.6
    pergola(x, z)
    beds(x, z, PI / 2)
  }
  for (let [x, z] of [
    [38.13, 117.76],
    [42.2, 117.13],
    [45.32, 116.98],
    [30.45, 107.16],
  ]) {
    umbrella(x, z, 0x14346a, D, -PI / 2, z>116 && z<118 ? 0x1497b6 : 0x544338)
    world()
    stop(x, z, 1.22)
  }
  daybed(29.14, 110.97, -0.25, true)
  for (let [x, z] of [
    [39.3, 120],

    [41.55, 114.68],
    [31, 104.6],
  ])
    beds(x, z, -PI * 0.5)
  for (let [x, z] of [
    [36.24, 117.53],
    [32.6, 110.6],
    [27.8, 133.14],
    [41.73, 119.23],
    [43.97, 115.92],
  ]) {
    if (x === 32.6) {
      const float = new T.TorusGeometry(0.285, 0.11, 10, 36)
      put(float, x, D + 0.76, z, 1, 1, 1, 0xffc40c, 0, matte, PI / 2)
      put(float, x + 0.05, D + 0.97, z + 0.03, 0.87, 0.87, 0.87, 0x1099dc, 0, matte, PI / 2 - 0.06)
    }
    put(round, x, D + 0.63, z, 0.39, 0.035, 0.39, 0xeee9de)
    for (let j = 0; j < 15; j++) {
      const a = (j * 2 * PI) / 15
      const pos = (h, r) => new V(x + r * cos(a), D + h, z + r * sin(a))
      tube(pos(0.02, 0.27), pos(0.44, 0.145), 0.009)
      tube(pos(0.44, 0.145), pos(0.62, 0.32), 0.009)
    }
    stop(x, z, 0.31)
  }
  flush(scene, true)
  if (lite) await nextStage()
  // Separate sprays grow out from the interior of short shrubs. Vary the
  // branch tips and let gaps show through between overlapping leaves.
  const sprig = new T.OctahedronGeometry(1)
  const shrubLeaves = [0x43582c, 0x526a33, 0x607645, 0x72844b]
  function clump(x, y, z, r, h) {
    const direction = sin(x * 1.73 + z * 2.41) * PI
    kit.trees.clump(x, y, z, r, h, direction)
    const sprays = Array.from({ length: 7 }, (_, i) => {
      const angle = i * 2.4 + direction
      const spread = (0.46 + 0.12 * sin(i * 3.1 + z)) * r
      const height = (0.82 + 0.19 * cos(i * 4.17 + x)) * h
      return { angle, spread, height }
    })
    const base = new V(x, y - 0.05, z)
    for (const { angle, spread, height } of sprays) {
      const tip = new V(x + spread * sin(angle), y + height, z + spread * cos(angle))
      beam(base, tip, Math.min(0.021, 0.012 * r), 0x59623c)
    }
    for (let j = 0; j < 86; j++) {
      const { angle, spread, height } = sprays[j % sprays.length]
      const heightJitter = range(0.08, 1.27),
        size = range(0.75, 1.02),
        tilt = range(-1.14, 0.52),
        roll = range(-1, 1)
      // Consume the same four layout samples as the original foliage so
      // scenery generated later keeps its existing positions.
      if (j % 4 === 0) continue
      const t = 0.19 + 0.05 * Math.floor(j / sprays.length) + 0.13 * heightJitter
      const leafAngle = angle + (j % 2 ? -1 : 1) * (0.63 + 0.47 * size)
      const length = r * size * (0.23 - 0.086 * t)
      const width = length * (0.35 + 0.15 * sin(j * 1.77 + direction))
      put(
        shape,
        x + sin(angle) * spread * t + sin(leafAngle) * length * 0.82,
        y + height * t - tilt * length * 0.62,
        z + cos(angle) * spread * t + cos(leafAngle) * length * 0.82,
        width,
        length * 0.69,
        length,
        shrubLeaves[(j + Math.floor(direction + PI)) % shrubLeaves.length],
        leafAngle,
        wax,
        tilt * 0.83,
        roll * 0.72,
      )
    }
  }
  for (let z = -6; z < 162; z += 0.85) {
    if (z < 7 || abs(z - gate) < 2.9 || abs(z - 124) < 1.87) continue
    const tasi = z > 133,
      x = tasi ? 10.65 : z < 40 ? 16.54 : 14.85
    const underDeck = z < 86.45
    const ht = underDeck
      ? (z < 40 ? 1.16 : 0.73) + 0.22 * sin(1.43 * z)
      : (tasi ? 2.33 : 2.56) + 0.35 * cos(0.78 * z) + 0.19 * sin(3.33 * z)
    clump(x, ground(x, z), z, range(0.99, 1.41), ht)
    if (!tasi && !(z > 59 && z < 86) && !(z > 98 && z < 114))
      clump(16.34, D - 0.14, z, 0.86, range(0.74, 1.24))
  }
  for (const [a, b, w, d, h, samples] of [
    [20.99, 124.99, 0.65, 1.45, 0.61],
    [17.13, 127.65, .54, 1.65, .7, 4],
    [18.54, 120.14, 1.18, .47, .66, 5],
    [24.46, 110, 0.68, 2.05, 0.86],
    [31, 114.76, 0.72, 1.25, 0.65],
    [37.88, 110, 1.16, 2.2, 0.94],
    [44.93, 113.8, 1.25, 1.55, 0.86],
    [47.5, 35.83, .52, 3.37, 1.24, 25],
    [36.54, 40.05, 1.05, 1.45, 2.14],
    [38.84, 15.5, 2.43, 2.12, 1.26],
    [43.4, 20.81, 5.45, 2.26, 1.72],
    [34.18, 30.7, 1.3, 1.16, 1.23],
    [31.12, 34.32, 3.65, 3.15, 2.19],
    [24, 39, 2.8, 3.7, 2.67],
    [34.4, 54.7, 1.21, 1.05, 1.39],
    [47.77, 103.1, 2.18, 2.59, 2.8],
    [23.93, 93, 2.72, 2.74, 2.2],
    [34, 81, 3.05, 1.42, 2.56],
    [30, 60.7, 2.21, 1.36, 2.14],
    [43, 72, 1.1, 4, 2.24],
    [31.67, 130.16, 1.03, 1, 0.78],
  ]) {
    const density = samples ?? w * d * 1.9
    for (let i = 0; i < Math.ceil(density); i++) {
      const t = Math.sqrt(i / density),
        x = a + w * cos(i * 2.4) * t,
        z = b + d * sin(i * 2.4) * t
      if (wet.some(([ring, holes]) => inside(x, z, ring) && !holes.some((h) => inside(x, z, h)))) continue
      // Keep the crossing through the planted neck clear.
      const bank = a===47.77 ? 103.5+(z-b)*.26 : a===31.12 && z>33.92 ? 33.92-(z-33.92)*.43 : z
      // Keep the same samples, tucking foliage behind the seat backs.
      const rowX = a===47.77 ? 44.32+(x-a)*.23 : a===44.93 ? 44.33+(x-a)*.64 : a === 47.5 ? 47.86 + (x - a) * .36 : x
      clump(rowX, D - 0.09, bank, range(0.66, 1.02), range(0.68, 1.17) * h)
      if (i % 3 === 0) fern(rowX, D + 0.12, bank, range(1.73, 2.88), range(0, 6))
      if (i % 4 === 0) bush(rowX, D, bank, h * (a === 31.12 || a === 47.5 || a===47.77 ? 2.28 : 5), range(0, 6))
    }
  }
  for (let z of [10, 21, 27, 38, 51, 56, 58, 62, 78, 83, 89]) tree(17 + sin(z) * 0.3, z, range(7, 13))
  for (let z of [9, 16, 24, 29, 38, 46, 54, 59, 63, 76, 81, 92, 109, 117, 129]) {
    const x = z > 100 ? 46 : 48
    if (!inside(x, z, site.lagoon) && !inside(x, z, site.beachPool)) tree(x, z===9?3.04:z, range(7, 14))
  }
  for (let z of [24, 32, 39, 45]) umbrella(56.31, z, 0xfff8ee, D + 2.58, -PI / 2, 0x308aac)
  world()
  for (let [x, z] of [
    [21.6, 16.45],
    [21.07, 7.11],
    [32.7, 51.9],
    [39, 54.1],
  ]) {
    umbrella(x, z, 0xeae4d6, D, -1.2, 0x37bad3)
    world()
    stop(x, z, 1.1)
  }
  // Glass and square piers behind the south landing, viewed from the bridge.
  // The lounge slab at D+4.42 caps this porch. Keep the ground floor
  // fascia below its soffit rather than running a second roof into the seats.
  block(40.78,D+3.89,143.82,20,.21,7.16,0x764b37,0,timber)
  block(40.78,D+4.04,143.82,20.14,.105,7.3,0xf0d3b0)
  block(40.78,D+4.13,143.82,20.26,.071,7.4,0x754838)
  for (const x of [31.8, 37.31, 42.82]) block(x, D + 2.11, 140.68, 0.68, 4.24, 0.72, 0xd1c6b9, 0, grit)
  for (const x of [36.07, 37.28]) {
    for (let i = 0; i < 10; i++) {
      const ring = new T.TorusGeometry(0.53 + 0.012 * i, 0.014, 4, 32, PI * 1.42)
      put(ring, x, D + 0.3 + 0.038 * i, 134.86, 1, 1, 1, 0x876645, 0.88, matte, -PI / 2)
    }
    put(round, x, D + 0.22, 134.86, 0.53, 0.41, 0.53, 0xaf8d6b)
    put(round, x, D + 0.45, 134.86, 0.49, 0.067, 0.49, 0xf6dbbd)
    stop(x, 134.86, 0.51)
  }

  // Planted point between the two bridge landings, seen at 5:06.
  for (let [x, z] of [
    [32.68, 119.48],
    [32.16, 119.13],
    [33.08, 120.25],
  ]) {
    clump(x, D, z, 0.82, 0.91)
    fern(x, D + 0.13, z, 1.53, z)
    stop(x, z, 0.46)
  }
  tree(32.91, 119.85, 6.1, .17)
  // Rounded planted banks and a stone margin at the coping.
  solid(wet[0][1][0], D, deckRise, grit, 0x85a14b)
  const isletStone=courtStone(terraceStone,grit)
  solid(wet[0][1][1], D, deckRise, isletStone, 0xfff3d9)
  for (const [x,z] of loungers) {
    umbrella(x, z, 0xeae6dc, D + deckRise, -PI / 2, 0x28bcd6)
    world()
    stop(x, z, 1.18,1.26)
  }
  for (let z of [126.8, 127.7, 128.5, 129.22]) {
    clump(16.91, D, z, .75, .91)
    fern(17.16, D + 0.26, z, 2.26, range(0, 6.28))
  }
  for (let i = 0; i < 21; i++) {
    const a = 2.4 * i
    fern(lipX + 2.31 * cos(a), D + 1.58, lipZ - 1.6 + 0.67 * sin(a), range(2.1, 3.62), a)
  }
  for (let [x, z] of [
    [25.7, 112],
    [27.6, 110.5],
    [27.2, 108.8],
    [31.35, 115.38],
    [37.74, 113.52],
    [33, 108.8],
    [42.7, 121.87],
    [46.03, 119.74],
  ]) {
    clump(x, D + 0.05, z, 0.88, 0.81)
    fern(x, D + 0.36, z, 1.93, z)
  }
  for (const [x, z] of [
    [16.91, 119.86],
    [16.67, 117],
    [16.65, 116],
    [16.58, 115],
    [16.5, 97],
    [16.45, 93],
    [17.05, 127.81],
    [38.11, 136.21],
    [40.34, 136.29],
    [31.9, 137.97],
    [30.92, 133.02],
    [30.35, 132.95],
    [29.74, 132.54],
    [46.01, 48.13],
    [46.33, 46.64],
  ]) {
    clump(x, D, z, 1.21, 1.55)
    bush(x, D, z, x > 29 && x < 32 && z > 132 ? 3.21 : 7.4, 1.51)
  }
  // The sea-facing overflow lip is flush with the water. Pebbles sit on
  // the dry side. The low stone platform is separate from the deck.
  function infinityPool() {
    // Narrow joints, two risers and a wet stone surface just over the water.
    solid(site.chaiseShelf, D - 0.025, 0.102, grit, 0x625847)
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 11; j++) {
        const rise = i < 2 ? 0.012 : 0.057
        const color = [0xb0a798, 0xb6aa9a, 0xafa28f, 0xbdb3a5, 0xa79e91][(i * 13 + j * j + j * i) % 5]
        block(
          19.14 + (i + 0.5) * 0.544,
          D + 0.077 + rise / 2,
          102.9 + ((j + 0.5) * 9.04) / 11,
          0.539,
          rise,
          9.04 / 11 - 0.005,
          color,
          0,
          tile,
        )
      }
    // Narrow crossing at the near edge of the platform. Water still
    // flows under the two short end spans.
    const [[walkX, start], [, end]] = site.shelfWalk
    const step = (end - start) / 25
    for (let j = 0; j < 25; j++)
      block(
        walkX,
        D + 0.101,
        start + (j + 0.5) * step,
        0.81,
        0.119,
        step - 0.004,
        j % 3 ? 0x817768 : 0x877e72,
        0,
        tile,
      )
    block(walkX, D + .04, end + .18, .81, .08, .36, 0x887d71, 0, tile)
    // Side rail visible at the end nearest the slide.
    tube(new V(20.17, D, 97.86), new V(20.17, D + 0.88, 97.86))
    tube(new V(20.17, D + 0.88, 97.86), new V(20.17, D + 0.88, 98.44))
    tube(new V(20.17, D + 0.88, 98.44), new V(20.17, D - 0.05, 100.1))
    stop(20.17, 98.92, 0.056, 1.08)
    for (let i = 0; i < 9; i++) {
      const x = 17.56 + 0.046 * i * i,
        z = 99.45 - i * 0.193
      clump(x, D, z, 0.64, 1.12)
      for (let j = 0; j < 8; j++) {
        const a = j * 2.4
        for (let m = 0; m < 5; m++) {
          const t = m * PI * 0.4
          put(
            leaf,
            x + 0.42 * cos(a) + 0.039 * sin(t),
            D + 0.77 + 0.23 * sin(i + j) + 0.039 * cos(t),
            z + 0.42 * sin(a),
            0.027,
            0.04,
            0.022,
            j % 3 ? 0xffffed : 0xed2437,
            a,
            matte,
            0,
            -t,
          )
        }
      }
    }
  }
  infinityPool()
  // Details visible in the daytime terrace views and the evening walk.
  daybed(...waterSeat, true)
  for (let i = 0; i < 7; i++) basalt(26.9 + 0.22 * i, 0.14, 127.02 + 0.18 * i, 0.36, 0.27)
  function panel(x, y, z, a, w, h, rows, background = '#512e22') {
    const map = printedMap(512, Math.round((512 * h) / w), (ctx, width, height) => {
      const dy = height / rows.length
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'center'
      rows.forEach((label, j) => {
        ctx.fillStyle = background
        ctx.fillRect(0, j * dy, 512, dy - 6)
        ctx.fillStyle = '#fff3da'
        ctx.font = dy * 0.5 + 'px Georgia'
        ctx.fillText(label, 256, dy * (j + 0.5), 455)
      })
    }, 128)
    map.anisotropy = 8
    map.colorSpace = T.SRGBColorSpace
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map, alphaTest: 0.5 }))
    m.position.set(x, y, z)
    m.rotation.y = a
    scene.add(m)
  }
  for (const [x, y, z, a] of [
    [25.93, D, 130.16, PI / 2],
    [11.82, ground(11.82, 122.02), 122.02, -PI / 2],
  ]) {
    block(x, y + 0.91, z, 0.08, 1.82, 0.084, 0x512e22)
    block(x, y + 1.53, z, 0.11, 0.59, 1, 0x512e22)
    panel(x + 0.058 * sin(a), y + 1.53, z, a, 1, 0.59, ['Dusit     ➜', 'BEACH HOUSE   ➜', 'TABU     ➜'])
    stop(x, z, 0.13, 0.49)
  }
  block(34.62, D + 0.566, 133.6, 0.43, 1.13, 0.19, 0x8e6247)
  panel(34.62, D + 0.76, 133.7, 0, 0.42, 0.69, ['↑', 'Hot Tub', 'Slide', 'Tasi Grill', 'Beach'], '#835b42')
  stop(34.62, 133.6, 0.22)
  for (let k of [-1, 1]) {
    const z = 124 + k * 1.44
    panel(
      10.8,
      ground(9,124)+(D-ground(9,124))*6/19-.13,
      z,
      -PI / 2,
      0.4,
      0.41,
      k === 1 ? ['Dusit Thani'] : ['Private Property', 'Guests Only'],
      '#947652',
    )
    for (let i = 0; i < 5; i++) {
      const x = 9.64 + i * 0.67
      clump(x, ground(x, z), 124 + k * (1.87 + 0.128 * i), 0.72, 0.71 + i * 0.26)
    }
  }
  // Broad leaves under the palms framing the two photographed bridges.
  // Keep each clump within the established planters, clear of the runner.
  for (const [cx, cz, r] of [
    [20.94, 125.13, 0.62],
    [23.18, 118.48, 0.69],
    [23.45, 125.12, 0.79],
    [32.66, 119.58, 0.43],
    [31.21, 132.14, 0.42],
    [37.24, 133.86, 0.7],
    [39.77, 134.26, 0.56],
    [41.45, 134.81, 0.65],
    [44.15, 134.99, 0.74],
    [17.17, 127.21, 0.46],
    [34.11, 112.39, 0.65],
    [28.71, 91.48, 0.67],
    [43.68, 40.06, 0.68],
    [35.2, 54.33, 0.68],
    [28.44, 33.18, 0.86],
  ]) {
    for (let i = 0; i < 7; i++) {
      const a = 2.4 * i + cz,
        r0 = r * Math.sqrt(i / 7)
      kit.broad(cx + sin(a) * r0, D, cz + cos(a) * r0, 1.91 - 0.14 * i + 0.32 * cos(a), a)
    }
  }
  // Burgundy ti plants clustered along the photographed garden border.
  for (const [x, z] of [
    [23.88, 123.95],
    [19.49, 119.73],
    [25.03, 108.38],
    [37.68, 132.8],
    [40.2, 134.5],
    [42.41, 135.13],
    [45.3, 135.74],
  ]) {
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4 + sin(x + z) * 1.72,
        tilt = 0.21 + i * 0.031 + 0.2 * sin(a + z),
        len = 0.31 + 0.078 * cos(4 * a) + 0.045 * sin(i * 3.77 + x)
      put(
        shape,
        x + sin(a) * len * cos(tilt),
        D + 0.21 + len * sin(tilt) + i * 0.009,
        z + cos(a) * len * cos(tilt),
        0.082 + 0.022 * cos(a + x),
        0.09,
        len,
        [0x723949, 0x632b3a, 0x873d45, 0x8d4c3d][i % 4],
        a,
        wax,
        -tilt,
        sin(a) * 0.36,
      )
    }
  }
  // 05:22. Yellow marker beyond the island landing.
  const [cxSign,czSign] = caution
  block(cxSign, D + 0.04, czSign, 0.386, 0.072, 0.386, 0x402f23)
  put(new T.CylinderGeometry(0.074, 0.237, 0.86, 4), cxSign, D + 0.5, czSign, 1, 1, 1, 0xffac13, PI / 4)
  warning(scene, cxSign, D, czSign)
  block(cxSign, D + 0.102, czSign, 0.359, 0.062, 0.359, 0xffb820)
  block(cxSign, D + 0.935, czSign, 0.108, 0.034, 0.108, 0xffbd15)
  stop(cxSign, czSign, 0.18)
  for (let [x, z, h, lift = 1] of [
    [23.11, 117.96, 3.7],
    [23.76, 118.34, 3.46],
    [24.72, 126.66, 3.6, 1.87],
    [31.21, 131.05, 4.7],
    [30.08, 131.95, 6.3],
    [36.8, 133.42, 6.52],
    [38.55, 134.41, 5.8],
    [40.5, 134.47, 7.88],
    [41.1, 134.81, 5.75],
    [42.35, 135.38, 7.74],
    [43.3, 135.6, 5.45],
    [44.71, 135.36, 6.51],
    [17.21, 113.81, 6.6],
    [17.15, 99.91, 6.95],
  ]) {
    // Compact crowns in the narrow planting strip alongside the lounge.
    const underWindow=x>37 && z>134
    const entryPalm=z===117.96 || z===118.34
    palm(x, z, h, underWindow ? .41 : entryPalm ? .34 : h < 5 ? 0.48 : 0.65, true, D - 0.04, false, underWindow ? 2.74/h : x>34 && z>133 ? Math.min(1,5.36/h) : lift, false, 1, 1, entryPalm || underWindow ? .14 : 1)
    clump(x, D, z, 0.98, 1.17)
    fern(x, D, z, 2.5, z)
    stop(x, z, 0.42)
  }
  for (let j = 0; j < 11; j++) {
    const x = 21.94 + 0.344 * j,
      z = 124.44 + 0.23 * j
    clump(x, D, z, 0.78, 0.72)
    fern(x, D + 0.12, z, 1.51, j)
  }
  // Pleated silver fan leaves in the circular planter.
  function fan(x, z, height) {
    put(pole, x, D + height * 0.5, z, 0.104, height, 0.104, 0x736047, 0, timber)
    for (let j = 0; j < 12; j++) {
      const a = j * 2.4,
        t = 0.19 + j * 0.115,
        R = 0.96 * cos(t)
      const root = new V(x + sin(a) * R, D + height + 0.92 * sin(t), z + cos(a) * R)
      beam(new V(x, D + height - 0.23, z), root, 0.024, 0x798957)
      for (let i = -14; i <= 14; i++) {
        const ang = 0.091 * i
        const dir = new V(sin(ang), cos(ang) * sin(t), cos(ang) * cos(t)).applyAxisAngle(new V(0, 1, 0), a)
        const len = range(0.39, 0.52)
        const q = new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), dir)
        put(
          sprig,
          ...root.clone().addScaledVector(dir, len),
          0.041,
          len,
          0.02,
          i % 2 ? 0x889c80 : 0x698576,
          q,
        )
      }
    }
  }
  fan(31.5, 114.3, 1.28)
  fan(38.4, 113.23, 1.46)
  fan(36.27, 133.16, 3.64)
  // Pair of wave loungers facing the hotel bridge at 2:35.
  beds(36.25, 114.69, 0.05)
  for (const side of [-1, 1]) {
    const x = 36.25 + side * 1.23
    put(pole, x, D + 1.34, 113.65, 0.035, 2.71, 0.035, 0x453731)
    put(new T.CylinderGeometry(0.045, 0.17, 1.44, 10), x, D + 2.076, 113.65, 1, 1, 1, 0x192b52)
    put(pole, x, D + 1.79, 113.65, 0.145, 0.073, 0.145, 0x4b5572)
    stop(x, 113.65, 0.16)
  }
  fan(36.47, 112.26, 1.14)
  for (let i = -3; i <= 3; i++) clump(36.47 + 0.47 * i, D, 112.26, 0.714, 1)
  stop(36.47, 112.26, 0.38, 0.46)
  // The lifeguard platform and parasol are on the rock ledge.
  // Low hibiscus and violet flowers leave a view across the overflow.
  function flowers(x, z, h, color) {
    for (let i = 0; i < 38; i++) {
      const a = i * 2.4 + x,
        r = 0.63 * Math.sqrt(i / 38)
      const y = D + h * (0.98 - 0.51 * r + 0.098 * sin(i * 3.4))
      const cx = x + sin(a) * r,
        cz = z + cos(a) * r
      beam(new V(x, D, z), new V(cx, y, cz), 0.008, 0x405823)
      for (let j = 0; j < 6; j++) {
        const b = a + j * 2.4
        put(
          shape,
          cx + 0.088 * sin(b),
          y - 0.042 * j,
          cz + 0.088 * cos(b),
          0.033 + 0.009 * cos(b),
          0.059,
          0.094,
          [0x41641b, 0x629320, 0x83a13b, 0x264a16][(i + j) % 4],
          b,
          wax,
          -0.36 - 0.41 * cos(b + i),
          0.34 * sin(i),
        )
      }
      if (i % 3) continue
      const size = color === 0xe61a28 ? 1 : 0.63
      frame(cx, y + 0.05, cz, a)
      for (let m = 0; m < 5; m++) {
        const b = m * PI * 0.4
        put(
          shape,
          0.025 * size * sin(b),
          0,
          0.025 * size * cos(b),
          0.029 * size,
          0.015 * size,
          0.034 * size,
          color,
          b,
          wax,
          -0.61,
        )
      }
      put(pole, 0, 0.036, 0, 0.004, 0.078, 0.004, 0xffbf41)
      world()
    }
  }
  for (const [x, z, h] of [
    [18.03, 120.09, 1.02],
    [18.84, 120.38, 1.05],
    [19.51, 119.61, 1.04],
    [19.54, 115.85, 0.86],
    [23.72, 118.18, 0.68],
    [25.02, 107.4, 0.675],
    [25.27, 106.6, 0.72],
    [42.35, 46.13, 0.93],
    [43.03, 46.76, 0.79],
  ])
    flowers(x, z, h, h > 0.9 ? 0xe61a28 : 0x934cd7)
  // Small bulbs trace foliage on both sides of the bridge approach.
  for (let [x, z, rad] of [
    [21.1, 124.94, 1],
    [19.55, 119.64, .64],
    [23.56, 125.49, 0.96],
    [31.33, 132.07, 1],
    [37.3, 134.18, 1],
    [40.37, 134.63, 1],
    [18.08, 127.63, 0.97],
    [18.88, 119.63, 1],
    [31.62, 114.77, 0.86],
  ]) {
    for (let i = 0; i < 135; i++) {
      const a = i * 2.4,
        t = range(0.28, 1.52),
        r = rad * range(0.9, 1.09) * sin(t)
      // Keep the seeded landscape unchanged while thinning secondary bulbs.
      if (i % 9 !== 0) continue
      put(
        leaf,
        x + cos(a) * r,
        D + 0.37 + 0.78 * cos(t),
        z + sin(a) * r,
        0.016,
        0.017,
        0.016,
        0xe0a565,
        0,
        strip,
      )
    }
  }
  bankLights(scene, u, D, kit, strip)
  // Tasi Grill portal, seen from the building. Continuous flagstone
  // ribbon follows the outside of the pool to the bridge.
  const bend = new T.CatmullRomCurve3(site.doorstep.map(([x, z]) => new V(x, D, z))).getPoints(65)
  const edges = [[], []]
  bend.forEach((p, i) => {
    const dir = bend[Math.min(65, i + 1)]
      .clone()
      .sub(bend[Math.max(i - 1, 0)])
      .normalize()
    for (let k of [-1, 1]) {
      const x = p.x + dir.z * k * 1.12,
        z = p.z - dir.x * k * 1.12
      const edge = edges[(k + 1) / 2]
      if (i > 0 && p.x < 50.7 && p.x > 34 && !(k>0 && x>46.16 && x<50.13)) {
        const [a, b] = edge.at(-1)
        const l = hypot(x - a, z - b),
          angle = Math.atan2(b - z, x - a)
        block((x + a) / 2, D + 0.061, (z + b) / 2, l + 0.011, 0.044, 0.061, 0x564331, angle)
        block((x + a) / 2, D + 0.087, (z + b) / 2, l + 0.012, 0.013, 0.026, 0xffce9a, angle, strip)
      }
      edges[(k + 1) / 2].push([x, z])
    }
  })
  solid([...edges[0], ...edges[1].reverse()], D + 0.018, 0.041, pavers, 0xfffefa)
  block(52.25, D + 0.037, 136.65, 3.06, 0.072, 2.65, 0xeee4cd)
  // Pool return, 14:04–14:08. Runner, separate door mat and pierced metal lights.
  for(const x of [53.31,55.63]){
    block(x,D+.083,136.65,1.91,.018,1.55,0x262524)
    for(let i=0;i<42;i++)block(x-.9225+i*.045,D+.093,136.65,.014,.002,1.53,0x353332)
  }
  for(const [x,z] of [[54.03,135.49],[55.79,135.49]]){
    put(round, x, D + 0.432, z, 0.104, 0.71, 0.104, 0xffefcb, 0, strip)
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4
      for (const k of [-1, 1]) {
        const line = []
        for (let j = 0; j <= 10; j++) {
          const b = a + 0.28 * k * sin(1.2566 * j)
          line.push(new V(x + 0.115 * cos(b), D + 0.114 + 0.065 * j, z + 0.115 * sin(b)))
          if (j) beam(line[j - 1], line[j], 0.011, 0x42372f)
        }
      }
    }
    for (const h of [0.127, 0.773]) put(round, x, D + h, z, 0.128, 0.065, 0.128, 0x443c30)
  }
  // Freestanding wood frame beside the drain, facing the returning guest.
  frame(50.18, D + 0.06, 135.86, -1.44)
  for (const side of [-1, 1])
    block(0, 0.307, side * 0.073, 0.382, 0.62, 0.038, 0x834025, 0, oak, -side * 0.24)
  block(0, 0.316, 0.096, 0.305, 0.49, 0.024, 0xd7b886, 0, matte, -0.24)
  for (let i = 0; i < 5; i++)
    block(0, 0.235 + 0.037 * i, 0.128 - 0.009 * i, 0.221 - 0.013 * i, 0.01, 0.006, 0x63442f)
  world()
  stop(50.18, 135.86, 0.17, 0.18)
  block(50.64, D + 0.065, 136.65, 0.31, 0.033, 1.72, 0x292624)
  for (let i = 0; i < 16; i++) block(50.64, D + 0.088, 135.85 + i * 0.106, 0.32, 0.026, 0.092, 0xaca8a2)
  for (let k of [-1, 1]) {
    const z = 136.65 + k * 1.53
    block(50.94, D + 1.64, z, 0.53, 3.3, 0.91, 0x282420)
    for (let j = 0; j < 56; j++)
      block(
        50.94,
        D + 0.03 + 0.058 * j,
        z,
        0.59 + 0.018 * sin(j),
        0.052,
        0.955 + 0.01 * cos(j),
        j % 3 ? 0x756e64 : 0x625b58,
        0,
        grit,
      )
    const pot = 136.65 + k * 1.61
    put(round, 51.94, D + 0.44, pot, 0.38, 0.74, 0.38, 0x463e37, 0, grit)
    for (let j = 0; j < 7; j++) fern(51.94, D + 0.73, pot, 1.8, j)
    block(52.7, D + 3.25, z, 0.1, 0.34, 0.11, 0x333231)
  }
  sign(51.25, D + 1.98, 135.12, PI / 2, 0.755, 0.782, 'Tasi', 'G R I L L')
  for (const k of [-1, 1])
    for (const j of [-1, 1])
      put(ball, 51.255, D + 1.98 + 0.339 * k, 135.12 + 0.33 * j, 0.012, 0.019, 0.019, steel, 0, chrome)
  block(51.34, D + 2.62, 135.12, 0.28, 0.042, 0.044, 0x312c29)
  put(round, 51.44, D + 2.56, 135.12, 0.072, 0.176, 0.072, 0x242426)
  put(round, 51.44, D + 2.467, 135.12, 0.059, 0.011, 0.059, 0xffefcf, 0, strip)
  for (let i = 0; i < 26; i++)
    block(50.72 + i * 0.134, D + 3.09, 136.65, 0.07, 0.114, 4.18, 0x75503b, 0, timber)
  block(52.31, D + 3.24, 136.65, 3.63, 0.21, 4.24, 0x403632)
  for (let [x, z, r] of [
    [49.5, 134.65, 0.91],
    [50.62, 134.37, 0.81],
    [48.65, 134.83, 0.65],
    [44.82, 128.8, 0.46],
    [47.44, 128.77, 0.41],
    [50.05, 114.2, 0.38],
  ])
    basalt(x, 0.19, z, r, r * 0.71)
  // Short palm and gravel at the inside of the bend. Planting on the
  // building side is set back from the open centre of the walkway.
  for (let [x, z, h] of [
    [45.8, 135.91, 2.52],
    [43.65, 135.48, 4.2],
    [45.93, 141.08, 5],
    [41.2, 140.96, 6.5],
    [38.45, 140.13, 6.9],
    [37.05, 139, 5.3],
    [34.82, 138.23, 5.5],
    [41.7, 123.18, 6.22],
    [39.85, 124.42, 7.5],
    [47.93, 126.65, 5.9],
    [...palmBed, 6.5],
  ]) {
    const canal = canalScale(x,z,h)
    const small = x === palmBed[0] || x === 41.7 || x === 39.85
    const scale = (x===34.82 || x===37.05) ? .33 : small ? (x===palmBed[0] ? .377 : .28) : z > 134 ? Math.min(1,2.68/h) : canal
    palm(x, z, h, small ? .327 : h < 3 ? .52 : .66, true, D, false, scale, false, 1, Math.sqrt(scale))
    fern(x, D, z, canal < 1 || x===45.93 ? 1.31 : 2.4, 1.7)
    stop(x, z, 0.21)
  }
  for (let j = 7; j < 60; j++) {
    const p = bend[j],
      q = bend[j + 1],
      v = q.clone().sub(p).normalize()
    for (const k of [-1, 1]) {
      const x = p.x + v.z * k * 1.49,
        z = p.z - v.x * k * 1.49
      if (x > 46.42 && x < 50.67 && z > 137.85) continue
      if (z > 141.42 || z < 134.93 || (k === 1 && x > 48.76)) continue
      for (let i = 0; i < 8; i++)
        put(
          rock,
          x + range(-0.19, 0.19),
          D + 0.03,
          z + range(-0.23, 0.23),
          0.071,
          0.045,
          0.056,
          i % 2 ? 0x998470 : 0xc8b095,
          i,
        )
      fern(x, D + 0.057, z, range(0.84, 1.51), j)
      if (k === 1 && j % 2 === 0) {
        clump(x, D, z, 0.67, range(1.12, 2.06))
        if (j % 4 === 0) palm(x, z, range(2.1, 3.1), 0.31, false, D)
      }
    }
  }
  // Front of the towel desk, to the left on leaving the glass door.
  function towelDesk() {
    const {x:cx,z:cz,yaw,led}=site.towelStand
    frame(cx,D,cz,yaw)
    // The front and return share a dark worktop. Both faces are open.
    const dark=0x362f2c, taupe=0xb89783, cap=0x484748
    block(-.878,1.134,-.86,1.01,2.27,.127,dark)
    block(.995,1.134,-.86,.762,2.27,.127,dark)
    block(.12,1.929,-.86,1.02,.69,.127,dark)
    block(.12,.349,-.86,1.02,.698,.127,dark)
    block(0,.057,.42,3.42,.088,2.92,0xb67554)
    block(1.45,.057,-.69,.52,.088,1.76,0xb67554)
    block(-1.314,1.134,0,.13,2.27,1.726,dark,0,timber)
    block(0,.495,.697,2.66,.99,.292,taupe)
    block(1.157,.495,-.109,.346,.99,1.336,taupe)
    block(0,.867,.847,2.66,.037,.032,0xc0a379)
    block(0,.142,.85,2.66,.102,.034,0x59473b)
    block(0,led[1],led[2],led[0]*2,.026,.042,0xffedc7,0,glow)
    block(.587,1.886,-.673,.261,.423,.194,0xaaa196)
    block(-.66,1.543,-.743,.405,.232,.033,0x335d49)
    block(-.66,1.541,-.719,.356,.181,.016,0xefe9d7)
    for(let i=0;i<5;i++)block(-.66,1.502+i*.021,-.709,.213,.006,.006,0x6a6359)
    block(.99,1.277,.659,.104,.421,.132,0xe2d7b6)
    block(-.042,1.125,.834,.303,.022,.206,0xe3e9da)
    block(0,1.008,.668,3.032,.075,.677,cap)
    block(1.189,1.008,-.277,.654,.075,1.212,cap)
    for(const x of [-1.289,1.289])for(const z of [-.772,.678]){
      block(x,1.175,z,.238,2.35,.214,taupe)
      block(x,1.542,z,.239,.445,.218,0xf4efe5)
      for(let i=0;i<5;i++)block(x,1.458+i*.031,z+.111,.143,.009,.005,dark)
    }
    block(0,2.325,0,2.966,.26,1.932,dark)
    block(0,2.464,0,3.37,.084,2.332,0x634535,0,timber)
    for(const x of [-1.09,-.65])block(x,1.59,-.788,.453,.327,.021,0xe9e0cd)
    put(round,-.34,2.013,-.765,.116,.044,.116,0xfff2df,0,matte,Math.PI/2)
    for(const a of [.27,1.9])block(-.34+.035*sin(a),2.013+.035*cos(a),-.739,.009,.079,.008,dark,0,matte,0,-a)
    for(const [x,z,n] of [[-.896,.692,4],[-.46,.681,5],[.652,.656,3],[1.206,.007,3]]){
      for(let i=0;i<n;i++){
        const X=x+.016*sin(i*8),h=1.084+i*.075
        put(kit.cushion,X,h,z,.426,.083,.309,i%3?0x03bbcf:0x0799cd,.027*cos(i))
        put(kit.cushion,X,h+.018,z+.132,.397,.045,.064,0x21c6dd)
      }
    }
    block(.076,1.081,.657,.342,.07,.23,0x24232b)
    // Rescue float under the eave and return bins beyond the side window.
    put(kit.cushion,1.46,2.169,-.011,.142,.157,1.636,0xd21f19)
    for(const z of [-.54,.54])block(1.46,2.176,z,.159,.165,.061,dark)
    for(const x of [-.88,.027,.94]){
      block(x,.661,-1.35,.838,1.31,.74,x<.5?0x27754e:0x1656b7)
      block(x,1.332,-1.35,.884,.098,.791,x<.5?0xe4bb26:0x2879c7)
      block(x,1.178,-.972,.372,.077,.011,0x122438)
    }
    block(0,2.527,0,3.464,.117,2.456,0xaf8957,0,thatch)
    const roofHip=new T.CylinderGeometry(.28,1,1,4,1,false,Math.PI/4)
    put(roofHip,0,2.887,0,2.528,.759,1.828,0xeac890,0,thatch)
    const straw=new T.CylinderGeometry(1,.035,1,4)
    for(let i=0;i<490;i++){
      const a=i*2.39996323, h=.134+.262*(.5+.5*sin(i*87.41))
      const edge=1/Math.max(Math.abs(sin(a)),Math.abs(cos(a)))
      put(straw,1.758*sin(a)*edge,2.56-h*.5,1.257*cos(a)*edge,.026,h,.017,
        [0x977b55,0xd9b98c,0xb39472,0x806649][i%4],a,matte,-.18+.13*sin(29*i))
    }
    world()
    stop(cx,cz,1.45,1.02)
    stop(cx-1.3*sin(yaw),cz-1.3*cos(yaw),1.31,.68)
  }
  towelDesk()
  // Round alcove, planted island and low rocks across the channel.
  daybed(...pod, -2.54)
  // Follow both banks of the planter rather than spilling across the
  // narrow path to the pod. Keep the number of seeded calls unchanged.
  const ridge = new T.CatmullRomCurve3([
    [37.84,122.24],[38.87,123.68],[40.77,123.01],[42.89,121.98],
    [44.43,120.23],[45.87,119.62],[46.09,121.35],[44.19,122.63]
  ].map(([x,z])=>new V(x,0,z)))
  for(let i=0;i<22;i++){
    const p=ridge.getPointAt(i/21), x=p.x+.28*sin(3.7*i), z=p.z+.33*cos(2.8*i)
    clump(x,D+.23,z,.83,range(.53,1.09))
    fern(x,D+.23,z,range(1.21,1.89),i)
  }
  blossoms(...planter, 0xfff9c9, 4.35)
  for (let [x, z] of [
    [45.18, 119.64],
    [44.09, 122.01],
    [39.33, 123.75],
  ])
    fan(x, z, 1.02)
  const spill = new T.ShaderMaterial({
    uniforms: { t: u.clock, tex: u.froth, late: u.evening },
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    vertexShader:
      'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 st;uniform float t,late;uniform sampler2D tex;
    void main(){
      float f=texture2D(tex,vec2(st.x*2.3,st.y*.26+t*.47)).r;
      float drops=texture2D(tex,vec2(st.x*5.7,st.y*.62+t*.83)).g;
      float mist=pow(1.-st.y,22.);
      gl_FragColor=vec4(vec3(.71,.85,.91)*(.36+f+mist)*mix(1.,.33,late),.19+.41*drops+.36*mist);
    }`,
  })
  // Pebble beds, low variegated leaves and palms along the entrance curve.
  const bedsides = [
    [45.76, 135.69, 2.41, 0.78],
    [42.52, 135.86, 1.59, 1.24],
    [39.49, 134.69, 1.41, 1.38],
    [37.52, 132.66, 1.64, 1.45],
    [40.33, 127.34, 0.81, 0.4],
    [46.55, 127.63, 1.45, 0.84],
    [21.55, 119, 0.87, 1.1],
    [23.54, 123.44, 1.2, 0.55],
    [32, 115.82, 0.88, 0.72],
    [29.61, 114.75, 1.16, 1.16],
  ]
  // Variegated ribbon leaves, growing from a single foot. Curved lengthwise,
  // creased down the central vein, with a cream margin that wraps the tip.
  const ribbon = new T.PlaneGeometry(1, 1, 4, 7)
  const colors = []
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 5; i++) {
      const s = j / 7,
        t = (i - 2) * 0.5
      const width = 0.11 + 0.86 * Math.pow(sin(PI * s), 0.72)
      ribbon.attributes.position.setXYZ(
        j * 5 + i,
        t * width + 0.34 * s * s,
        0.36 * sin(PI * s) - 0.37 * s * s - 0.07 * abs(t) * width,
        s * (1.23 + 0.6 * s),
      )
      const light = (0.59 + 0.4 * s) * [1.16, 0.77, 0.89, 0.76, 1.03][i]
      const rim = Math.max(0, abs(t) * 2 - 1)
      colors.push(light * (0.79 + 0.39 * rim), light, light * (0.8 + 0.43 * rim))
    }
  ribbon.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  ribbon.computeVertexNormals()
  const leaves = plantSurface(
    new T.MeshStandardMaterial({ roughness: 0.63, side: T.DoubleSide, vertexColors: true }),
    u.clock,
  )
  for (const [x, z, a, b] of bedsides) {
    put(round, x, D + 0.039, z, a, 0.086, b, 0xb9a685, 0, grit)
    for (let j = 0; j < 130; j++) {
      const t = 2.4 * j,
        r = Math.sqrt(j / 130)
      put(
        ball,
        x + a * r * cos(t),
        D + 0.081,
        z + b * r * sin(t),
        0.053,
        0.026,
        0.042,
        [0x615649, 0xbaa283, 0x867767, 0x8a755b][j % 4],
        j,
      )
    }
    for (let j = 0; j < 24; j++) {
      const t = 2.4 * j + sin(x + z) * 1.7,
        r = 0.81 * Math.sqrt(j / 24),
        cx = x + cos(t) * a * r,
        cz = z + sin(t) * b * r,
        density = 8 + Math.floor(3 * (1 + cos(j * 2.1 + z)))
      for (let i = 0; i < 16; i++) {
        const angle = i * 2.4 + t * 0.7,
          length = range(0.18, 0.36) * (1.16 - 0.39 * r),
          elev = range(0.35, 1.36)
        if (i >= density || sin(j * 1.63 + x * 1.2 + z * 0.73) < -0.36) continue
        put(
          ribbon,
          cx,
          D + 0.065,
          cz,
          0.038 + 0.011 * cos(j + i),
          length,
          length,
          [0x647347, 0x71824f, 0x879758, 0x879071][(i + j) % 4],
          angle,
          leaves,
          -elev,
          0.34 * sin(angle),
        )
      }
    }
  }
  for (const [x, z] of [
    [46.83, 126.48],
    [45.41, 122.45],
    [38.82, 123.88],
    [32.31, 114.62],
    [47.71, 127.11],
    [24.54, 124.58],
    [23.85, 123.97],
    [23.35, 118.85],
    [40.74, 135.68],
    [43.16, 136.31],
    [39.11, 135.95],
    [44.65, 135.7],
    [46.23, 135.71],
  ]) {
    const h = range(2.37, 4.59)
    const low = (x > 45 && x < 48 && z > 122 && z < 128) || x === 38.82
    const height = x === 38.82 ? .73 : .58
    const width = range(0.32, 0.58)
    const byRail = x===23.35 && z===118.85
    palm(x, z, h, byRail ? .29 : width, false, D, false, low ? height/h : 1, false, 1, 1, byRail ? .12 : 1)
    fern(x, D + 0.01, z, low ? 1.23 : 2.4, z)
  }
  for (let i = 0; i < 7; i++) {
    const z = 131 + i * 0.64
    palm(53.08, z, 3.5 + 0.41 * sin(i), 0.42, false, D)
    clump(53.04, D, z, 0.95, 1.22)
    fern(52.91, D, z, 1.45, i)
  }
  // The ochre kiosk, safety chair, coping and fall in the 2:02 pool view.
  function beachDetails() {
    world()
    const ring = wet[0][0]
    const border = ring.map(([x, z], j) => {
      const [a, b] = ring[(j + 1) % ring.length],
        [c, d] = ring[(j + ring.length - 1) % ring.length]
      const r = hypot(b - d, a - c)
      return [x + ((b - d) * 0.86) / r, z - ((a - c) * 0.86) / r]
    })
    const edge = new T.Shape(line(border))
    edge.holes.push(new T.Path(line(ring)))
    put(new T.ShapeGeometry(edge).rotateX(-PI / 2), 0, D + 0.012, 0, 1, 1, 1, 0xe9d4be, 0, pavers)
    // The foreground lip is opposite the bar, separately visible from the inner fall.
    for (let i = 0; i < 32; i++) {
      const a = i * 2.4,
        r = range(0.18, 1.36)
      const colour=range(0,1)>.5?0x908878:0x666858
      put(ledge[i%4],31.2+cos(a)*r,.54+D+i%3*.27,29.91+sin(a)*r,1.12,1.93-r*.58,.93,colour,range(0,6),limestone,.14*i,.06*i)
    }
    for (let i = 0; i < 7; i++) fern(30.2 + i * 0.36, D + 1.85, 30.04, 1.52, i)
    stop(31.2, 29.91, 1.95)
    for (let j = 0; j < 3; j++) {
      const f = new T.Mesh(new T.PlaneGeometry(2.06 - j * 0.29, 2.2, 10, 22), spill)
      const pos = f.geometry.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const t = 0.5 - pos.getY(i) / 2.2
        pos.setZ(i, -t * 1.03 + 0.068 * sin(i * 5))
        pos.setY(i, 1.1 - 2.2 * t * t + 0.016 * cos(i))
      }
      f.position.set(30.48, D + 1.14, 28.12 - j * 0.095)
      f.rotation.y = -0.22
      scene.add(f)
    }
    for (let j = 0; j < 5; j++) {
      const x = 29.46 + j * 0.48
      put(ledge[j%4], x, D + 1.83 + 0.046 * sin(j * 4), 28.39 + j * 0.11, 0.73, 0.52, 0.74, 0xaca285, j, limestone)
    }
    const plaque = 0x547e91
    block(27.36, D + .94, 27.85, 0.88, 0.84, 0.06, plaque)
    for (let k of [-1, 1]) block(27.36 + k * 0.33, D + 0.38, 27.85, 0.046, 0.76, 0.045, plaque)
    panel(27.36, D + .94, 27.883, 0, 0.85, 0.81, ['Dusit', 'POOL', 'CLOSED'], '#537c99')
    frame(22.43, D, 19.95, PI / 2)
    for (let k of [-1, 1]) {
      for (let r of [-1, 1])
        block(0.48 * k, 0.58, 0.46 * r, 0.073, 1.25, 0.082, 0xf7efe2, 0, matte, -r * 0.21)
      block(0.5 * k, 1.4, 0, 0.08, 0.085, 1.05, 0xfff9e9)
    }
    block(0, 1.2, 0, 1.04, 0.106, 1, 0xfffee3)
    for (let i = 0; i < 4; i++) block(0, 0.22 + i * 0.246, 0.66 - 0.05 * i, 1.06, 0.07, 0.23, 0xfffae8)
    for (let i = 0; i < 5; i++) block(0, 1.31 + i * 0.099, -0.45, 0.99, 0.078, 0.065, 0xfffae8)
    put(pole, 0, 2.03, -0.57, 0.035, 2.37, 0.035, 0x766241)
    put(new T.CylinderGeometry(0.034, 0.18, 1.48, 8), 0, 2.61, -0.57, 1, 1, 1, 0x1e2938)
    world()
    stop(22.43, 19.95, 0.75)
    for(const z of [21.36,22.39]){
      for(const x of [22.11,23.46]){
        for(const k of [-1,1])block(x,D+.18,z+k*.33,.058,.35,.052,0xebe5d6)
      }
      block(23.04,D+.34,z,1.54,.069,.79,0xfff3d4)
      put(kit.cushion,23.04,D+.407,z,1.52,.115,.76,0x40bace)
      block(21.91,D+.595,z,.79,.068,.79,0xfff3d4,0,matte,0,-.68)
      put(kit.cushion,21.97,D+.659,z,.79,.114,.76,0x40bace,0,matte,0,-.68)
      stop(22.74,z,1.17,.42)
    }
    // Low planting behind the kiosk, along the hedge on the beach side.
    for (let i = 0; i < 16; i++) {
      const x = 18.3 + 1.38 * i
      const bank = i>12 ? -.73 : i>=3 ? 3.14 : 3.94
      clump(x, D, bank, 1.18, range(1.15, 2.16))
      fern(x, D + 0.44, bank+.32, range(1.33, 2.32), i)
      if (i % 4 === 0) palm(x, bank, range(6, 10), 0.78, false, D)
    }
    for (const z of [27.9, 26.74, 25.72, 24.66, 23.61]) {
      clump(23.26, D, z, 0.78, 1.2)
      fern(23.36, D + 0.23, z, 1.52, z)
    }
    for (const z of [14.2, 18.55, 23.1]) clump(19.36, D, z, 0.76, 1.05)
    // Damp tropical border and rental equipment on the seaward side of the promenade.
    for (let i = 0; i < 23; i++) {
      const z = 6 + i * 1.02
      clump(16.7, D - 0.17, z, 0.98, 1.12)
      if (i % 3 === 0) fern(17.1, D + 0.12, z, 2.05, i)
      if (i % 6 === 0) clump(21.81, D - 0.08, z, 0.82, 0.85)
    }
    world()
    for (let z of [13, 23.6, 38.2]) palm(10.98, z, range(8, 11), 0.86)
    world()
  }
  beachDetails()
  poolCourt({kit,D,world,stop,round,tube,solid,grit,terraceStone:isletStone,shape,wax,ledge,limestone,spill,scene})
  gateGarden({block,put,beam,tube,shape,wax,grit,kit,D,stop,solid,ball})
  // 5:57–6:10. The planted divider runs along the pond, with the entry
  // mat at its short end. The mat continues inside the hotel.
  // 2:10–2:13. Keep the two documented dressings of the court separate.
  const lilies = new T.Group(),
    sprays = new T.Group()
  function pond(showSpray) {
    lilies.visible = !showSpray
    sprays.visible = showSpray
    water.fountains.value = +showSpray
  }
  function fountainCourt() {
    block(55.38, D + 0.055, 131.65, 0.39, 0.105, 7.23, 0x68634f, 0, grit)
    block(55.9, D + 0.128, 129.36, 2.78, 0.255, 4.2, 0xc9bda5, 0, grit)
    for (const z of [127.6, 130.85]) {
      block(55.34, D + 2.17, z, 0.54, 4.34, 0.5, 0xe6e0d2, 0, stone)
      for (let j = 0; j < 8; j++) fern(55.37, D + 0.248, z + 0.3, 1.06, j * 0.8)
      block(56.38, D + 0.64, z, 1.48, 0.77, 0.145, 0x392a22, 0, timber)
      const side = z > 130 ? -1 : 1
      put(kit.cushion, 56.38, D + 0.56, z + side * 0.47, 1.32, 0.19, 0.65, 0xfff3e4)
      for (const dx of [-0.33, 0.33])
        put(
          kit.cushion,
          56.38 + dx,
          D + 0.801,
          z + side * 0.175,
          0.64,
          0.45,
          0.168,
          0xe8dfd1,
          0,
          matte,
          side * 0.13,
        )
      for (const dx of [-0.705, 0.705])
        block(56.38 + dx, D + 0.53, z + side * 0.45, 0.094, 0.52, 0.85, 0x403027, 0, timber)
    }
    for (const [x, z] of site.jets) put(pole, x, D + 0.073, z, 0.023, 0.083, 0.023, 0x342e27)
    for (const [x, z] of [
      [53.99, 130.32],
      [54, 133.38],
      [55.37, 131.88],
      [56.97, 134.46],
    ]) {
      put(round, x, D + 0.212, z, 0.237, 0.4, 0.237, 0x362922)
      for (let j = 0; j < 7; j++) fern(x, D + 0.4, z, 1.01, j * 0.9)
    }
    for (const x of [54, 55.39]) {
      put(round, x, D + 0.296, 135.49, 0.102, 0.446, 0.102, 0xd0b990)
      put(ball, x, D + 0.524, 135.49, 0.115, 0.101, 0.115, 0x3d2e25)
      for (let j = 0; j < 10; j++) {
        const a = j * PI * 0.2
        for (let i = 0; i < 5; i++)
          put(
            leaf,
            x + 0.101 * sin(a),
            D + 0.14 + 0.076 * i,
            135.49 + 0.101 * cos(a),
            0.033,
            0.062,
            0.011,
            0x32251c,
            a,
            matte,
            0,
            i % 2 ? 0.72 : -0.72,
          )
      }
    }
    flush(sprays, true)
    sprays.add(spray(u, D + 0.067))
    scene.add(lilies, sprays)
    pond(true)
  }
  let updateDoors
  async function entryCourt() {
    world()
    const {wall:left,glass:right,end}=pondBasin
    const border = [
      [left, 127.05],
      [right, 127.05],
      [right, end],
      [left, end],
    ]
    water.fill(new T.Shape(line(border)))
    wet.push([border, [], site.poolDepth.pond])
    block(55.38, D + 0.037, 136.83, 4.29, 0.074, 2.98, 0xfff2d4, 0, grit)
    // Narrow joints and the bronze door sill break up the landing.
    for (let i = 0; i < 6; i++) block(53.36 + i * 0.75, D + 0.075, 136.83, 0.006, 0.004, 2.95, 0x806f5b)
    for (let i = 0; i < 4; i++) block(55.38, D + 0.075, 135.76 + i * 0.75, 4.27, 0.004, 0.007, 0x806f5b)
    block(55.49, D + 0.13, 127, 3.92, 0.27, 0.32, 0x7b745c, 0, grit)
    for (let i = 0; i < 6; i++) {
      const x = 53.9 + i * 0.64
      clump(x, D, 126.74, 0.83, 1.88)
      fern(x, D + 0.81, 127.03, 2.18, i)
    }
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 11; j++) {
        block(
          left - 0.125,
          D + 0.154 + i * 0.307,
          127.3 + j * 0.716,
          0.23 + 0.055 * cos(i + j * 4),
          0.301,
          0.707,
          (i + 2 * j) % 5 === 0 ? 0x97938e : 0xb2afa7,
          0,
          grit,
        )
      }
    landingCourt({D,kit,round,grit,strip,timber,ribbon,leaves,chrome})
    flush(scene, true)
    if (lite) await nextStage()
    updateDoors = await entrance(scene, u, { ...kit, pane, D, streetFinishes: finishesRoad })
    world()
    lilyCourt({D,kit,round,grit,chrome,leaves,ribbon})
    flush(lilies, true)
    fountainCourt()
  }
  await entryCourt()
  // Steep white chapel gable immediately south of the restaurant.
  frame(30, 0, 179, -PI / 2)
  block(0, 2.1, -5, 13, 4.2, 21, 0xc1b091, 0, stone)
  block(0, 7.14, -5, 11.9, 5.9, 19.9, 0xfffcf5)
  for (let s of [-1, 1]) {
    block(s * 3.24, 13, -5, 10.15, 0.53, 21.8, 0x343237, 0, matte, 0, -s * 0.855)
    block(s * 3.24, 13, 5.93, 10.45, 0.61, 0.47, 0xffffff, 0, matte, 0, -s * 0.855)
  }
  for (let i = -8; i <= 8; i++) {
    let h = 11.43 - Math.abs(i) * 0.75
    block(i * 0.652, 4.24 + h / 2, 5.09, 0.68, h, 0.39, 0xf8f7ef)
    block(i * 0.652, 4.26 + h / 2, 5.36, 0.56, h - 0.64, 0.21, 0x3e5262)
  }
  block(0, 13.7, 5.62, 0.13, 3.3, 0.15, 0xfffdf8)
  block(0, 14.37, 5.62, 1.94, 0.17, 0.15, 0xfffdf8)
  world()
  // Pool basketball backboard and hanging net beside the mosaic wall.
  frame(51.77, D, 43.56, -PI / 2)
  block(0, 1.02, 0.13, 0.082, 2.08, 0.079, 0x1b90bb)
  block(0, 1.89, 0.47, 0.077, 0.08, 0.86, 0x1b90bb)
  block(0, 2.06, 0.89, 1.04, 0.67, 0.072, 0xfaf9ef)
  for (const k of [-1, 1]) {
    block(0.22 * k, 2.02, 0.93, 0.025, 0.315, 0.01, 0x44677a)
    block(0, 2.02 + k * 0.155, 0.93, 0.46, 0.025, 0.01, 0x44677a)
  }
  const rim = new T.TorusGeometry(0.227, 0.014, 6, 32)
  put(rim, 0, 1.856, 1.173, 1, 1, 1, 0xde5221, 0, matte, PI / 2)
  const tie = (a, t) =>
    new V((0.226 - 0.089 * t) * sin(a), 1.855 - t * 0.373, 1.173 + (0.226 - 0.089 * t) * cos(a))
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 4; j++) {
      const a = (PI * (i + 0.5 * (j % 2))) / 6
      for (let k of [-1, 1]) beam(tie(a, j / 4), tie(a + (k * PI) / 12, (j + 1) / 4), 0.004, 0xfafafa)
    }
  world()

  flush(scene, true)
  if (lite) await nextStage()
  const patio = grill(scene, u, {
    ...kit,
    shape,
    wax,
    round,
    timber,
    stone,
    oak,
    grit,
    glow,
    chrome,
    pane,
    sign,
    rail,
    world,
    stop,
    plant,
    ellipse,
    line,
    D,
  })

  const detail = walks(scene, {
    ...kit,
    D,
    world,
    round,
    stop,
    tree,
    clump,
    foliageShape: shape,
    foliageMaterial: wax,
    grit,
    timber,
    oak,
    rail,
    solid,
    stone,
  })
  function project(x, z, [[a, b], [c, d]]) {
    const len = hypot(c - a, d - b)
    return [
      ((x - a) * (c - a) + (z - b) * (d - b)) / len,
      abs((x - a) * (b - d) + (z - b) * (c - a)) / len,
      len,
    ]
  }
  const islandBed = loop(site.kidney)
  const onPath = (x, z, p, r) =>
    p.slice(1).some((b, i) => {
      const [u, v, l] = project(x, z, [p[i], b])
      return hypot(v, Math.max(0, -u, u - l)) < r
    })
  function bridge(x, z) {
    for (let seg of site.bridges) {
      const [u, v, l] = project(x, z, seg)
      if (u >= -0.1 && u <= l + 0.1 && v < 1.34) return v < 0.88
    }
    return null
  }
  // Project movement onto the actual slanted rail when walking against it.
  function slideBridge(x, z, dx, dz) {
    for (const seg of site.bridges) {
      const [u, v, l] = project(x, z, seg)
      if (u < -0.48 || u > l + 0.48 || v >= 1.02) continue
      const [[a, b], [c, d]] = seg,
        tx = (c - a) / l,
        tz = (d - b) / l
      const run = dx * tx + dz * tz
      if (Math.abs(run) < 0.18 * Math.hypot(dx, dz)) return null
      // The rail ends next to a basket and a planter. On contact only,
      // let the walker slide toward the runner at either end of the span.
      const lateral = (x - a) * tz - (z - b) * tx
      const nearEnd = Math.min(u, l - u) < 0.85
      const along = nearEnd ? run * 0.8 : run
      const inward = nearEnd ? T.MathUtils.clamp(lateral, -0.6 * abs(run), 0.6 * abs(run)) : 0
      return [x + tx * along - tz * inward, z + tz * along + tx * inward]
    }
    return null
  }
  const poolContains = (x, z, [ring, holes]) => inside(x, z, ring) && !holes.some((h) => inside(x, z, h))
  const [[shelfX, shelfStart], [, shelfEnd]] = site.shelfWalk
  const onShelfWalk = (x, z) => abs(x - shelfX) < 0.405 && z >= shelfStart && z <= shelfEnd
  function inPool(x, z) {
    if (isPlayWater(x, z)) return true
    if (onApron(x,z) || onCrossing(x,z) || onShelfWalk(x, z)) return false
    return (
      x >= 17 &&
      x < 56 &&
      z > 7 &&
      z < 136 &&
      bridge(x, z) === null &&
      (poolContains(x, z, wet[0]) || poolContains(x, z, wet[1])) &&
      !poolContains(x, z, wet[2])
    )
  }
  // Do not apply the resort's world-X limits to the curving beach. The
  // surface changes only at actual stair mouths and retaining walls.
  function sand(x, z) {
    return (
      (z < -12 || z > 165 || x < (z <= 40 ? 12.4 : 16)) &&
      !inside(x, z, patio) &&
      !inside(x, z, site.deck) &&
      !flights.some((f) => x >= f.foot && abs(z - f.z) < 1.15)
    )
  }
  const beachObstacles = [
    ...kit.beachSeats.map(([x, z]) => [x, z, 1.46, 1.49]),
    ...[141, 146, 151, 156].map((z) => [8.39, z - 2.29, 0.36, 0.36]),
    [8.97, 19, 1.17, 5.24],
    [8.91, 25.96, 1.49, 1.64],
    [9.24, 8.91, 1.55, 5.3],
    [8.68, -21.9, 2.24, 9.48],
    [9.32, 125.98, 0.42, 0.42],
    ...[13, 23.6, 38.2].map((z) => [10.98, z, 0.36, 0.36]),
  ]
  function openSand(x, z) {
    const edge = z < -12 || z > 165 ? coast(z) + 13.2 : z <= 40 ? 12.18 : z >= 129 && z <= 159 ? 11.3 : 12.53
    if (z > -46.8 && z < 17 && x > (z < -31 ? 5.91 : 10.13)) return false
    if (x > edge || beachObstacles.some(([a, b, w, d]) => abs(x - a) < w && abs(z - b) < d)) return false
    return !flights.some((f) => x >= f.foot && abs(z - f.z) < 1.4)
  }
  const stairTop = 48.41,
    run = 0.343,
    terraceSteps = 16,
    runEnd = stairTop + terraceSteps * run
  const stairY = (z) => 2.58 * (1 - T.MathUtils.clamp((z - stairTop) / (runEnd - stairTop), 0, 1))
  function height(x, z, level = 0) {
    if (indoor(x, z, level)) return hotelHeight(x, z, level, D)
    if (onOchre(x,z)) return D + elevation(x)
    if (abs(x - 53.46) < 1.21 && z > 47.8 && z < runEnd) return D + stairY(z)

    if (houseLane(x,z) || link(x,z) || atGrill(x,z)) return pathHeight(x,z)
    if (inSplash(x, z)) return isPlayWater(x, z) ? playY : deckY
    if (z < -12 || z > 165) return ground(x, z)
    if (z > 59 && z < 87 && inside(x, z, site.deck)) return D + 0.06
    if (z >= -12 && z <= 40 && x >= 12.4 && x < 15.5) return walkHeight(z)
    if (abs(z - gate) < 1.45 && x >= 15.5 && x < 24.28)
      return gateHeight(x)
    if (x >= 24.28 && x < 26.87 && z > 28.345 && z < 32.455) return D + 0.51 * Math.min(1, (z - 28.345) / 1.2)
    if (inside(x, z, site.shallow)) return D + 2.58
    if (x < 16 && !inside(x, z, patio)) {
      for (let f of flights)
        if (abs(z - f.z) < 1.15 && x >= f.foot)
          return T.MathUtils.lerp(
            ground(f.foot, f.z),
            f.y,
            Math.min(1, (x - f.foot + 0.16) / (f.top - f.foot)),
          )
      return ground(x, z)
    }
    for (let seg of site.bridges) {
      const [u, v, l] = project(x, z, seg)
      if (v < 1.22 && u > -0.4 && u < l + 0.4)
        return (
          D +
          (arch(T.MathUtils.clamp(u / l, 0, 1), l) + 0.054) *
            T.MathUtils.smoothstep(Math.min(u, l - u), -0.4, 0.04)
        )
    }
    if (onApron(x,z)) return D+laneRise(x,z)
    if (onShelfWalk(x, z)) return D + 0.161
    if (abs(x-shelfX)<.405 && z>shelfEnd && z<=shelfEnd+.36) return D+.08
    if (x >= 19.14 && x <= 21.86 && z >= 102.9 && z <= 111.94) return D + (x < 20.228 ? 0.089 : 0.134)
    if (onCrossing(x,z) || (z > 28 && z < 51 && wet[0][1].some((r) => inside(x, z, r)))) return D + deckRise
    return D
  }
  // A separate camera mode can cross terraceSteps and solid props, but remains
  // over rendered ground. The unlocated wall segment stays independent.
  function explorable(x, z, level = 0, px = x, pz = z) {
    if (indoor(x, z, level)) return hotelPass(x, z, level, true, px, pz)
    if (detail.visible) return onPath(x, z, site.wallLane, 1.05)
    if (z < -140 || z > 207 || x < coast(z) - 10) return false
    if (inSplash(x, z) || houseLane(x,z) || atGrill(x,z)) return true
    if (z < -12 || z > 165) return x < coast(z) + 14
    return x < (z < 94 ? 63.45 : z < 141 ? 57.45 : 29.3)
  }
  function allowed(x, z, px, pz, wade = false, level = 0) {
    if (!level && courtObstacle(x,z)) return false
    if (!level && courtOpening(x,z)) return true
    if (indoor(x, z, level)) return hotelPass(x, z, level, false, px, pz)
    if (detail.visible) return onPath(x, z, site.wallLane, 0.9)
    if (z < -140 || z > 207 || x < coast(z) - 10) return false
    if (onBeachGear(x,z)) return false
    if (x <= coast(z) + 5.8) return true
    if (abs(height(x, z) - height(px, pz)) > 0.36) return false
    const blocked = () => obstacles.some(([a, b, w, d]) => abs(x - a) < w && abs(z - b) < d)
    if (Math.hypot(x - playSign[0], z - playSign[1]) < 0.28) return false
    const junction=ochrePass(x,z,onPath)
    if (junction!==null) return junction && !blocked()
    if (link(x,z)) return true
    if (houseLane(x,z)) return !blocked()
    if (atGrill(x,z)) {
      return z < -31.82 && z > -46.36 && x < 22.28 &&
        (x > 13.62 || abs(z-gateZ)<.93) && !blocked()
    }
    if (carts.some(([a,b])=>abs(x-a)<.54 && abs(z-b)<.76)) return false
    if (z < -9 && z > -12 && x>=8.04 && x<12.4) return false
    if (inSplash(x, z)) {
      if (x < 12.64 || x > play.east - 0.04 || z < play.far + 0.21 || (z > -9.36 && x > 15.16)) return false
      if (x > play.west - 0.27 && Math.abs(z - playFront(x) - 0.08) < 0.37) return false
      if (z < -12.86 && x < 18.06) return false
      return !blocked() && (wade || !isPlayWater(x, z))
    }
    if (sand(x, z)) return openSand(x, z)
    if (z >= 47.78 && z < runEnd && abs(x - 53.46) < 1.28) return abs(x - 53.46) < 0.9 && !blocked()
    if (z >= 59 && z <= 87 && inside(x, z, site.deck)) return x > 15.63 + 0.08 * (z - 60) && !blocked()
    // The covered walks, lawn and stone paths share a continuous base.
    // Permit crossing the existing ground without extending the roofs.
    if (z >= 87 && z < 94.6 && x > 55) return x < 56.27 && !blocked()
    if (z >= 48.6 && z <= 93 && x > 55 && x < 63.3) return !blocked()
    if (z > 48 && z < 93 && x > 22 && site.paths.some((p) => onPath(x, z, p, 1.06))) return !blocked()
    if (z >= -11.8 && z <= 39.8 && x >= 12.65 && x <= 15.16) {
      if (x < 12.99 && Math.abs(Math.abs(z - gate) - 1.045) < .25) return false
      if (x < 13.49 && z > 26.35 && z < 29.36) return false
      return true
    }
    if (z > 28 && z < 34 && x >= 15.06 && x < 24.28) return abs(z - gate) < 1.01
    if (x >= 24.28 && x <= 26.87 && z > 28.12 && z < 32.65)
      return z < 32.12 && (z > 29.8 || abs(x - 25.58) < 0.94)
    if (x < 16.32 && !inside(x, z, patio)) {
      if (abs(z - gate) < 0.8 && x < 15) return true
      return abs(z - 124) < 0.86
    }
    if (inside(x, z, site.shallow)) {
      if (z < 12.06 || z > 47.87 || !inside(x-.38,z,site.shallow) || x > 59.65) return false
      if (abs(z - 16.94) < 0.96 && x > 52.88 && x < 58.69) return false
      if ([14.18, 19.64].some((c) => abs(z - c) < 0.33) && (abs(x - 52.98) < 0.34 || abs(x - 58.36) < 0.34))
        return false
      if ((abs(z - 21) < 2.93 && abs(z - 21) > 2.03 && x > 58.34) || hypot(x - 58.29, z - 23.45) < 0.74)
        return false
      return ![24, 32, 39, 45].some((b) => abs(z - b) < 1.47 && abs(x - 56.31) < 1.38) && !blocked()
    }
    if (z < 4 || z > 158 || x > 55) return false
    if (z > 129 && x < 17 && (!inside(x - 0.33, z, patio) || z > 158)) return false
    // Include the full tiled landing and the curved approach to the door.
    if (z > 130 && x > 26 && !(wade && inPool(x, z))) {
      const landing = x >= 31 && x <= 37 && z >= 134.23 && z <= 137.83
      const bank = x < 39 && z < 135.85 && !(x > 29 && x < 31.8 && z < 134.23)
      if (!landing && !bank && !onPath(x, z, site.doorstep, 1.1)) return false
    }
    if (z < 5 || (z < 59 && x < 16.49)) return false
    if (x>=16.32 && x<27.18 && z>28.12 && z<32.88) return false
    if (hypot((x - lipX) * 0.71, z - lipZ) < 2.61) return false
    const span = bridge(x, z)
    if (span !== null) return span && !inPool(px, pz)
    if (x>31 && x<34 && z>118 && z<121 && inside(x,z,nose)) return false
    if (blocked() || onPath(x, z, site.smallSlide, 0.79)) return false
    if (x>37 && x<48 && z>117 && z<126 && inside(x,z,islandBed)) return false
    if (onApron(x,z) || onCrossing(x,z) || onShelfWalk(x, z)) return true
    if (onPath(x, z, site.poolSeat, 0.24)) return false
    if (wade && inPool(x, z)) {
      if (bridge(px, pz) !== null || onPath(x, z, site.smallSlide, 1) || onPath(x, z, site.flume, 0.84))
        return false
      if (hypot(x - site.spa[0], z - site.spa[1]) < 2.55 || (x > 40.2 && z >= 86 && z <= 94)) return false
      return true
    }

    return !wet.some((w) => poolContains(x, z, w))
  }
  world()
  courts({
    ...kit,
    D,
    world,
    round,
    stop,
    tree,
    clump,
    grit,
    oak,
    solid,
    basalt,
    stone,
    strip,
    tube,
    loop,
  })
  blossoms(43.66, 47.57, 0xf4102a, 3.35)
  slideCove(scene, u, {
    ...kit,
    D,
    round,
    world,
    stop,
    tube,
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
    benches,
    limestone,
    clump,
    shape,
    wax,
  })
  flush(scene, true)
  if (lite) await nextStage()
  // Connect the raised terrace to the lower garden. The runner terminates at
  // the coping, with a separate landing so the walker can turn towards the pool.
  world()
  rail(54.56, 48.26, 59.94, 47.92, D + 2.58)
  block(53.46, D + 2.54, 48.25, 2.14, 0.09, 0.36, 0xe2cbb5, 0, grit)
  for (let i = 0; i < terraceSteps; i++) {
    const z = stairTop + i * run,
      h = stairY(z)
    block(53.46, D + h * 0.5, z + run * 0.5, 2.08, h, run + 0.003, 0xba775a, 0, red)
    block(53.46, D + h, z + run - 0.025, 2.08, 0.021, 0.054, 0xf4cd98, 0, grit)
  }
  for (const side of [-1, 1]) {
    const x = 53.46 + side
    for (let i = 0; i <= terraceSteps; i += 4) {
      const z = stairTop + i * run,
        h = D + stairY(z)
      tube(new V(x, h - 0.12, z), new V(x, h + 0.96, z))
    }
    for (let h of [0.36, 0.94]) tube(new V(x, D + 2.58 + h, stairTop), new V(x, D + h, runEnd))
  }
  // End the new landing where the original pool deck begins.
  for (let i = 3; i <= 5; i++) {
    const [x, z] = site.poolApproach[i - 1],
      [a, b] = site.poolApproach[i]
    block(
      (x + a) / 2,
      D + 0.016 + i * 0.001,
      (z + b) / 2,
      hypot(a - x, b - z) + 0.61,
      0.038,
      2.15,
      0xf6c0a5,
      Math.atan2(z - b, a - x),
      red,
    )
  }
  // Blue pool sign and two uprights, keyed to the garden-side video.
  frame(51.15, D, 53.62, 2.83)
  for (const s of [-1, 1]) block(s * 0.86, 0.93, 0, 0.052, 1.86, 0.055, 0x247bba)
  block(0, 1.36, 0, 1.84, 1.05, 0.083, 0x176898)
  for (let i = 0; i < 2; i++) {
    const map = printedMap(768, 420, (ctx) => {
      ctx.fillStyle = '#14679b'
      ctx.fillRect(0, 0, 768, 420)
      ctx.textAlign = 'center'
      ctx.fillStyle = '#f6f7e5'
      ctx.font = '32px Georgia'
      ctx.fillText('DUSIT BEACH RESORT', 384, 85)
      ctx.fillRect(58, 122, 652, 2)
      ctx.font = 'bold 56px Arial'
      ctx.fillText(i ? '←    POOL' : 'POOL    →', 384, 241)
      ctx.font = '28px Arial'
      ctx.fillText('T U M O N    B A Y     ·     G U A M', 384, 353)
    }, 128)
    map.colorSpace = T.SRGBColorSpace
    const panel = new T.Mesh(new T.PlaneGeometry(1.81, 1.02), new T.MeshLambertMaterial({ map }))
    panel.rotation.y = 2.83 + i * PI
    panel.position.set(51.15 + 0.047 * sin(panel.rotation.y), D + 1.36, 53.62 + 0.047 * cos(panel.rotation.y))
    scene.add(panel)
  }
  world()
  stop(51.15, 53.62, 0.91, 0.29)
  flush(scene, true)
  // Continuous planting at the service end beyond the accessible path.
  world()
  solid(
    [
      [16.4, -8.7],
      [60, -8.7],
      [60, 0.35],
      [50,-.44],
      [36,-.36],
      [33, 1.08],
      [23, 3.25],
      [16.4, 2.18],
    ],
    D,
    0.072,
    grit,
    0x4d5930,
  )
  for (let i = 0; i < 50; i++) {
    const x = 18 + (i % 25) * 1.66,
      z = -6.4 + 4.24 * Math.floor(i / 25) + 1.04 * sin(i * 4.31)
    clump(x, D, z, 1.92, 1.8 + 0.76 * cos(i))
    fern(x + 0.23, D + 0.12, z + 1.14, 2.57, i * 2.4)
    if (i % 7 === 2) palm(i===23?41.3:x, z, 5.4 + 2.18 * sin(i * 2), 0.77, false, D)
  }
  // Islands of understory along the outer red path, leaving a corridor
  // beside the photographed pool, stair run and the slide entrance.
  world()
  for (const [cx, cz, w, d, h, count] of [
    [55.7, 5.61, 3.25, 4.6, 1.49],
    [19.5, 10.6, 2.49, 6.7, 1.27],
    [20, 20.67, 2.84, 3.79, 0.92],
    [32.7, 1.27, 2.87, 2.44, 1.3],
    [39.16, -2.1, 3.22, 2.53, 1.17],
    [49.41, -3.57, 3.29, 3.04, 1.38, 18],
    [47.95, 21.57, 2.11, 2.3, 0.76],
    [35.52, 33.33, 2.74, 1.32, 0.81],
  ]) {
    const ring = Array.from({ length: 28 }, (_, j) => {
      const a = (2 * PI * j) / 28,
        r = 1 + 0.053 * cos(5 * a + cx)
      return [cx + w * cos(a) * r, cz + d * sin(a) * r]
    })
    solid(ring, D + 0.001, 0.058, grit, 0x524a30)
    for (let j = 0; j < (count ?? Math.ceil(w * d * 0.92)); j++) {
      const a = j * 2.4,
        r = Math.sqrt(j / (count ?? w * d)) * 0.87
      const x = cx + w * r * sin(a),
        z = cz + d * r * cos(a)
      if (inPool(x, z) || onPath(x, z, site.slideSteps, 1.24) || onPath(x, z, site.dbAccess, 1.16)) continue
      clump(x, D, z, 0.74 + 0.22 * cos(j), h * (0.88 + 0.3 * sin(3.9 * j)))
      fern(x + 0.11, D + 0.072, z, 1.64 + 0.48 * sin(j * 3.6), a)
      if (j === 0) stop(x, z, 0.39)
    }
  }
  // Ground cover around existing raised planters. Do not cover water,
  // the bridge approaches or any of the walking lanes.
  world()
  for (const [x, z, w, d] of [
    [43.4, 20.81, 4.56, 1.7],
    [47.56, 35.71, .61, 3.88],
    [38.84, 15.5, 2, 1.76],
    [24, 39, 2.36, 2.87],
    [31.12, 33.59, 3, 1.54],
    [34.11, 112.39, 0.61, 0.47],
    [25.42, 106.6, 0.64, 0.5],
    [28.71, 91.48, 0.47, 0.63],
    [19.49, 119.65, 0.66, 0.55],
  ]) {
    const count = Math.ceil(12 * w * d) + 9
    for (let j = 0; j < count; j++) {
      const a = j * 2.4,
        r = Math.sqrt((j + 0.5) / count),
        cx = x + w * r * Math.cos(a),
        cz = z + d * r * Math.sin(a)
      if (inPool(cx, cz)) continue
      const h = 0.12 + 0.13 * (1 - r) + 0.076 * Math.cos(4 * a)
      put(ball, cx, D + 0.022, cz, 0.23, 0.059, 0.21, 0x443c23, a)
      for (let m = 0; m < 9; m++) {
        const rot = a + 2.4 * m,
          t = 0.12 + 0.13 * (m % 4) + 0.31 * Math.cos(rot),
          l = 0.09 + 0.059 * Math.sin(m + a) + 0.056 * h
        const v = new V(Math.sin(rot), 0, Math.cos(rot))
        const base = new V(cx, D + 0.046, cz)
        const tip = base
          .clone()
          .addScaledVector(v, 0.087)
          .add(new V(0, h * (0.6 + 0.06 * m), 0))
        beam(base, tip, 0.004, 0x657039)
        const mid = tip.clone().addScaledVector(v, l * cos(t))
        put(
          shape,
          mid.x,
          mid.y + l * sin(t),
          mid.z,
          m % 3 ? 0.023 : 0.054,
          0.062,
          l,
          [0x7b9135, 0x3b6533, 0x648139, 0x476927][m % 4],
          rot,
          wax,
          -t,
          0.21 * cos(m),
        )
      }
    }
  }
  flush(scene, true)
  if (lite) await nextStage()
  // Staggered roadside palms below the gallery, clear of the bridge glazing.
  world()
  for (const [x, z, h] of [
    [86.36,12,9], [80.3,25.8,6], [69.6,50.5,7], [87.1,47.2,6.2],
    [90.19,66.57,7], [98.65,65.45,8.2], [99.75,69.85,9.4],
    [100.34,84,5.1], [92.78,93.17,4.75],
  ]) {
    palm(x, z, h, 0.64, true, 2.34, true)
  }
  // Viewed first along, then across the lane through the timber screens.
  // Keep the outside planting independent of the pool's random stream.
  for(const [x,z,h,r] of [[91.86,85.72,3.88,1.73],[94.66,82.42,4.1,1.62],
    [95.66,79.2,4.2,1.44],[91.6,93.23,3.12,1.3],[93.59,86.88,2.62,1.1],
    [90.18,88.19,3.84,1.62],[92.22,80.46,4.14,1.56]]){
    const tree=kit.trees.wood(), root=new V(x,D+.05,z)
    const joint=root.clone().add(new V(.096,h*.53,.14))
    tree.limb([root,root.clone().lerp(joint,.6).add(new V(.18,0,-.08)),joint],.17,.11,.63)
    for(let i=0;i<9;i++){
      const a=i*2.4+x,reach=r*(.53+.27*cos(3*a))
      const tip=joint.clone().add(new V(reach*cos(a),h*(.18+.159*cos(i*4.2)),reach*sin(a)))
      tree.fork(joint,tip,.069,a)
      kit.trees.clump(tip.x,tip.y-.42,tip.z,r*.91,h*.29,a)
    }
    tree.finish()
  }
  for(let i=0;i<17;i++){
    const t=80.73+i*.82
    kit.trees.clump(90.76+.13*sin(i),D+.05,t,.91,1.12+.48*cos(i*4),i*1.92)
  }
  flush(scene, true)
  // Low hedge keeps both handrails visible above the island turn.
  world()
  for(const [x,z] of [[32.02,119.36],[32.5,119.22],[32.88,119.36],[32.71,120.13],
    [32.32,119.89],[32.01,119.02],[32.95,118.98]]) {
    clump(x,D+.163,z,.76,1.05+.14*cos(9*x))
    fern(x,D+.24,z,1.47,z)
  }
  flush(scene,true)
  // Distinct water level and mirror. Reuse the caustics texture and lighting field.
  const playWater = pools(scene, u, playY, water.patch)
  world()
  buildSplash({ kit, scene, u, world, stop, shape, wax, red, timber, grit, round, walkHeight })
  flush(scene, true)
  buildHouse({kit, world, stop, shape, wax, timber, grit, chrome, stone:pavers, glow, panel})
  flush(scene,true)
  buildSunDeck({kit,scene,D,round,world,solid,rail,clump,stop,stone,timber})
  flush(scene,true)
  buildOchre({kit,world,tube,solid,clump,D,grit,timber,red,pane,scene})
  flush(scene,true)
  buildCrossLane({kit,D,world,stop,round,stone,grit,timber,glow,clump,solid,pavers})
  flush(scene,true)
  playWater.fill(new T.Shape(line([...playRim, [play.east, play.far], [play.west, play.far]])))
  buildIslandDeck({kit,D,world,stop,chrome,leaves,clump,grit,timber})
  buildGrillPath({kit,D,world,stop,chrome,leaves,clump,grit,matting,solid,leaf,round})
  buildJunction({kit,scene,D,world,stop,chrome,leaves,grit,timber,stone,pane,solid,round,ribbon})
  buildCanal({kit,scene,D,u,world,stop,round,chrome,tube,grit,stone,timber,matting,ribbon,leaves,solid})
  flush(scene,true)
  if (lite) await nextStage()
  water.field.value = poolField(wet, benches)
  playWater.field.value = water.field.value
  const light = bounceLighting(scene, u, water)
  return {
    pond,
    streetFinishes: finishesRoad,
    detail,
    explorable,
    slideBridge,
    inPool,
    caustics: water.patch.map,
    allowed,
    height,
    updateDoors,
    reflect(renderer, camera, wingVisitor) {
      updateDoors(renderer, camera, wingVisitor)
      // The hotel podium hides both pools from Route 14 and the Hyatt garden.
      // Pass zero to clear the mirror weights, including after a teleport.
      if (!u.streetLevel) light(renderer, camera)
      water.reflect(renderer, camera, u.poolsHidden ? 0 : 1)
      playWater.reflect(renderer, camera, u.poolsHidden ? 0 : 1 - T.MathUtils.smoothstep(camera.position.z, 6, 21))
    },
  }
}
