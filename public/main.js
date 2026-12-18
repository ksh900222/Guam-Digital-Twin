import { hotelViews, spaWalk, diningWalk, linkWalk, advanceFloor, hotelLook } from './hotel-route.js'
import { gardenLights } from './light.js'
import { lightThroughClouds } from './daylight.js'
import * as site from './layout.js'
import { optics } from './optics.js'
import * as T from './three.module.min.js'
import { solar } from './solar.js'
import { shore, coast } from './shore.js'
import { resorts, animateResort } from './resorts.js'
const $ = (id) => document.getElementById(id)
const canvas = $('world'),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(64, 1, 0.18, 6200)
camera.layers.enable(1)
const clamp = T.MathUtils.clamp
function fail() {
  $('loading').hidden = false
  $('loading').textContent =
    '해변을 불러올 수 없습니다. WebGL 2와 하드웨어 가속을 확인한 뒤 새로고침해 주세요.'
}
window.addEventListener('error', fail)
window.addEventListener('unhandledrejection', fail)
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false
const hemi = new T.HemisphereLight(0xdbefff, 0xffeac9, 1.65)
const sun = new T.DirectionalLight(0xfff4df, 2.82)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 68, bottom: -68, near: 1, far: 380 })
sun.shadow.mapSize.set(4096, 4096)
sun.shadow.bias = -0.000024
sun.shadow.normalBias = 0.017
scene.add(sun, sun.target, hemi)
scene.fog = new T.FogExp2(0xc3ddee, 0.00042)
const { u, bake } = await shore(scene)
const gl = renderer.getContext()
// Half-float color attachments do not require multisampling. Match the
// color and depth sample counts, allowing a single-sample HDR framebuffer.
const hdr =
  renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float')
const supported = (format) =>
  Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES) || [])
const depthSamples = supported(gl.DEPTH_COMPONENT24)
const colorSamples = supported(hdr ? gl.RGBA16F : gl.SRGB8_ALPHA8)
u.samples = Math.max(0, ...colorSamples.filter((n) => n <= 4 && depthSamples.includes(n)))
canvas.dataset.samples = String(u.samples)
u.bufferFormat = hdr
  ? { type: T.HalfFloatType, colorSpace: T.LinearSRGBColorSpace }
  : { type: T.UnsignedByteType, colorSpace: T.SRGBColorSpace }
canvas.dataset.hdr = String(hdr)
const grounds = await resorts(scene, u)
await gardenLights(scene, u, site.bridges)
lightThroughClouds(scene, u)
camera.layers.enable(2)
const draw = optics(renderer, scene, camera, u)
const clusters = scene.children.filter((o) => o.userData.lod)
function visibility() {
  for (const mesh of clusters) {
    const { total, distance } = mesh.userData.lod
    const gap = mesh.boundingSphere.distanceToPoint(camera.position)
    // Reduce only fine secondary detail at range. Keep whole trunks and silhouettes.
    const ratio = 1 - T.MathUtils.smoothstep(gap, distance * 0.66, distance) * 0.8
    mesh.count = Math.ceil(total * ratio)
  }
}
let specialFov = 0,
  x,
  z,
  yaw,
  pitch,
  auto = 0,
  phase = 0,
  sound,
  ctx,
  time = 0
const sky = solar({ u, sun, hemi, scene, renderer, bake }, (dir) => {
  quiet()
  walk(0)
  // Preserve elevated observation points when looking towards a light.
  yaw = Math.atan2(-dir.x, -dir.z)
  pitch = clamp(Math.asin(dir.y), -1.56, 1.56)
})
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.fov = specialFov || +$('fov').value
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(
    Math.min(devicePixelRatio * 1.15, Math.sqrt(1950000 / (innerWidth * innerHeight))) * +$('quality').value,
  )
  renderer.setSize(innerWidth, innerHeight, false)
}
resize()
window.onresize = $('quality').onchange = resize
$('fov').oninput = () => {
  specialFov = 0
  resize()
}
$('trace').onchange = () => (u.rt.value = +$('trace').checked)
const keys = new Set()
function close() {
  for (const s of document.querySelectorAll('section')) s.hidden = true
}
function quiet() {
  close()
  $('hint').style.opacity = 0
}
for (const [btn, menu] of [
  ['settings', 'options'],
  ['place', 'places'],
  ['time', 'hours'],
]) {
  $(btn).onclick = () => {
    let open = $(menu).hidden
    quiet()
    $(menu).hidden = !open
  }
}
// Routes start on the sand or on the deck. Looking around never changes the route.
const dbStairs = site.dbAccess.slice(0, 3)
const swims = {
  45: site.beachSwim,
  46: site.thaniSwim,
  63: site.infinitySwim,
  69: site.coveSwim,
  70: site.islandSwim,
  71: site.channelSwim,
  72: site.channelSwim,
}
const hotelStart = 73
const placeList = $('interiorPlaces')
$('toCoast').onclick = () => {
  $('places').scrollTop = 0
}
$('toHotels').onclick = () => {
  $('places').scrollTop = placeList.offsetTop - 46
}
hotelViews.forEach(([, title], i) => {
  const button = document.createElement('button')
  button.dataset.place = hotelStart + i
  button.textContent = title
  const group = i < 11 ? placeList : $('linkPlaces')
  group.append(button)
})
const tours = {
  73: spaWalk,
  79: [[71.45, 121.45], ...spaWalk.slice(8)],
  74: [[63.85, 137.84], [64, 136.65], ...spaWalk.slice(3)],
  75: [[64.05, 135.72], [64, 136.65], ...spaWalk.slice(3)],
  77: [[60.13, 136.58], [54.79, 136.65], ...site.pondWalk.slice(1)],
  78: [[74.95, 115.47], [74, 117.8], ...spaWalk.slice(9)],
  81: [[70.44, 124.3], [72.3, 126.96], ...spaWalk.slice(15)],
  82: [[68.1, 132.7], ...spaWalk.slice(16), ...diningWalk.slice(1)],
  84: [[76.3, 125.34], [71.82, 122.52], ...linkWalk.slice(1)],
  87: [[77.38, 128.31], [76.76, 120.24], ...diningWalk.slice(0, 7).reverse()],
  80: spaWalk.slice(10),
  83: diningWalk,
  85: diningWalk.slice(3),
  89: linkWalk.slice(4),
  90: [[80, 96.06], [80, 97.1], ...linkWalk.slice(6)],
  91: [[99.8, 1.8], ...linkWalk.slice(9)],
  92: [[70.81, 10.33], [71.75, 11.31], ...linkWalk.slice(11)],
  93: [[76.18, 21.18], ...linkWalk.slice(11)],
  94: [
    [63.52, 20.98],
    [58.64, 20.99],
  ],
  68: site.poolApproach,
  66: site.doorstep.slice(0, 7).reverse().concat(spaWalk),
  67: [[49.39, 136.85], site.doorstep[1], site.doorstep[0], [54.62, 136.65]],
  59: site.gardenCrossing,
  60: site.wallBend,
  42: site.deckWalk,
  43: site.fork,
  44: site.lawn,
  47: site.eastRoof,
  48: site.shadeWalk,
  49: site.wallLane,
  50: [...site.sidePath, ...site.fork.slice(5)],
}
const strolls = [
  ...Object.values(tours),
  [...site.fromDoor].reverse().slice(1),
  site.fromDoor,
  [[19.47, 122.97], ...site.lagoonToSea.slice(1, -5).reverse(), [33, 135.1]],
  [[29.06, 118.25], ...site.lagoonToSea.slice(0, 5).reverse()],
  ...site.tours,
  site.upperWalk,
  [[17.75, 124], ...site.lagoonToSea.slice(-4)],
  site.dbAccess,
  site.pondWalk,
  site.bridgeFork,
  site.seaBridgeWalk,
  [...dbStairs].reverse().concat([[-1.7, site.beachGate]]),
  [[33.9, 126.9], ...site.lagoonToSea.slice(2)],
  [[34.65, 112.3], [33.1, 117.5], ...site.lagoonToSea.slice(4)],
]
let route = [],
  guide = false
let normalFov = 64
let level = 0,
  safeLevel = 0
let preset = -1,
  eyeHeight = 1.64
function leaveView() {
  if ([38, 39, 41, 56, 57, 58, 62].includes(preset)) {
    specialFov = 0
    $('fov').value = normalFov
    pitch = 0
    resize()
  }
  preset = -1
}
let overhead = null
function aerial(enable) {
  if (enable === !!overhead) return
  quiet()
  if (enable) {
    walk(0)
    overhead = { yaw, pitch, specialFov, fov: $('fov').value }
    yaw = Math.PI / 2
    pitch = -1.13
    specialFov = camera.aspect < 0.95 ? 80 : 61
    $('fov').value = specialFov
  } else {
    ;({ yaw, pitch, specialFov } = overhead)
    $('fov').value = overhead.fov
    overhead = null
  }
  $('aerial').setAttribute('aria-pressed', String(enable))
  $('aerial').lastElementChild.textContent = enable ? '돌아가기' : '항공뷰'
  resize()
}
$('aerial').onclick = () => aerial(!overhead)
function walk(a) {
  if (a) aerial(false)
  guide = !!a
  if (a) {
    route = []
    let best = 0.94
    for (const path of strolls)
      if ((path === site.wallLane) === grounds.detail.visible)
        for (let i = 0; i < path.length - 1; i++) {
          let [a, b] = path[i],
            d = Math.hypot(a - x, b - z)
          if (d < best) {
            route = path.slice(i + 1)
            best = d
          }
        }
  }
  if (a) {
    // Paired routes share waypoints, but the beach and the door face opposite ways.
    const choices = {
      6: site.dbAccess.slice(1),
      7: [...site.dbAccess.slice(0, 10)].reverse().concat([[-1.7, site.beachGate]]),
      15: [
        [10, site.beachGate],
        [-1.7, site.beachGate],
      ],
      26: site.dbAccess.slice(7),
      31: site.pondWalk.slice(1),
      32: site.fromDoor.slice(3),
      33: site.seaBridgeWalk.slice(1),
      27: site.pondWalk.slice(1),
      28: site.bridgeFork.slice(1),
      29: [[13.88, site.beachGate], ...site.dbAccess.slice(3)],
      30: [
        [13.88, 6],
        [13.88, -10.5],
      ],
      8: [...site.pondWalk].reverse().slice(2),
      14: site.lagoonToSea.slice(1),
      23: site.fromDoor.slice(1),
      24: site.fromDoor.slice(2),
      25: [[49.1, 136.9], ...site.fromDoor.slice(3)],
    }
    route = swims[preset]?.slice(1) ?? tours[preset]?.slice(1) ?? choices[preset] ?? route
    leaveView()
  }
  auto = a
  $('auto').lastElementChild.textContent = a ? '산책 정지' : '자동 산책'
  $('play').setAttribute('d', a ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 5 19 12 7 19Z')
}
// Free movement is an explicit exploration aid. It changes no geometry
// or guided route, and never leaves the user inside a prop on exit.
const free = $('free'),
  passage = $('passage')
let blockedTime = 0,
  hintUntil = 0,
  safeX,
  safeZ,
  floorY
function updatePassage() {
  passage.hidden = !free.checked && time >= hintUntil
  const label = free.checked ? '자유 이동 중 · 일반 보행으로' : '막힌 곳 통과 · 자유 이동'
  if (passage.textContent !== label) passage.textContent = label
}
function toggleFree(enabled) {
  walk(0)
  quiet()
  free.checked = enabled
  blockedTime = hintUntil = 0
  if (enabled) {
    safeLevel = level
    safeX = x
    safeZ = z
  } else {
    level = safeLevel
    x = safeX
    z = safeZ
    floorY = grounds.height(x, z, level)
  }
  updatePassage()
}
free.onchange = () => toggleFree(free.checked)
passage.onclick = () => toggleFree(!free.checked)
function teleport(i) {
  aerial(false)
  document.querySelector('[data-place][aria-current]')?.removeAttribute('aria-current')
  document.querySelector('[data-place="' + i + '"]').setAttribute('aria-current', 'location')
  preset = i
  walk(0)
  let d
  ;[d, z, yaw, pitch] = [
    [2.06, 70, -0.018, 0.149],
    [1.8, 60, -2.71, 0.16],
    [0.55, -8, 1.7, -0.074],
    [-10, 44, -1.55, 0.34],
    [-1.7, 49, -0.53, 0.265],
    [-3, 43, -2.36, 0.355],
    [3.7, site.beachGate, -Math.PI / 2, 0.245],
    [...site.poolside[4], -1.94, -0.13],
    [3.7, 124, -Math.PI / 2, 0.245],
    [33.9, 126.9, 1.38, -0.135],
    [34.65, 112.3, 1.35, -0.14],
    [16.13, 135.82, -2.986, -0.084],
    [...site.canopyPath[0], -2.5, -0.05],
    [...site.upperWalk[0], 0.92, -0.24],
    [...site.lagoonToSea[0], -0.105, -0.092],
    [13.88, site.beachGate, Math.PI / 2, -0.19],
    [17.75, 124, Math.PI / 2, -0.225],
    [31.1, 47.15, -0.955, 0.12],
    [-9.2, 113, -1.59, 0.47],
    [1.3, 148, -1.39, 0.312],
    [33.77, 127.99, 3.04, 0.095],
    [19.47, 122.97, -1.115, -0.115],
    [29.06, 118.25, -1.115, -0.09],
    [...site.doorstep[0], 1.49, -0.113],
    [...site.doorstep[1], 1.17, -0.101],
    [48.81, 136.48, -0.124, -0.027],
    [...site.dbAccess[6], -0.235, -0.094],
    [...site.pondWalk[0], 0.045, -0.48],
    [...site.bridgeFork[0], 2.49, -0.1],
    [13.88, 34.85, -0.49, -0.08],
    [13.88, 8.5, 0.067, -0.081],
    [...site.pondWalk[0], -0.26, -0.33],
    [...site.doorstep[2], 2.84, -0.12],
    [...site.seaBridgeWalk[0], 1.993, -0.17],
    [19.51, 98.32, 2.96, -0.177],
    [35.87, 51.3, -0.21, -0.048],
    [16.95, 103.15, -1.32, 0.055],
    [2.2, 68, 0.693, 0.032],
    [2.2, 68, 0.692, -0.033],
    [2.2, 68, 0.512, -0.038],
    [1.9, 56, 0.487, 0.026],
    [2.2, 68, 0.94, -0.68],
    [...site.deckWalk[0], 1.71, -0.09],
    [...site.fork[0], 1.17, -0.105],
    [...site.lawn[0], -0.54, -0.09],
    [36.95, 46.43, -0.08, 0.091],
    [...site.thaniSwim[0], -1.17, 0.165],
    [...site.eastRoof[0], -0.76, -0.1],
    [...site.shadeWalk[0], -0.87, -0.071],
    [...site.wallLane[0], -1.78, -0.056],
    [...site.sidePath[0], 3.06, -0.079],
    [26.1, 107.3, 1.47, -0.14],
    [30.1, 129.78, 0.25, -0.17],
    [24.37, 118.8, 1.21, -0.08],
    [6, 124, 1.57, -0.13],
    [16.15, 142.65, -1.78, -0.047],
    [3.7, 80, 1.113, -0.623],
    [3.7, 124, 1.537, -1.327],
    [3.7, 31, 0.29, -0.277],
    [...site.chessWalk[0], 2.3, -0.092],
    [...site.wallBend[0], -2.51, -0.08],
    [...site.wallBend.at(-1), -0.38, 0.035],
    [3.7, 106, 1.555, -1.045],
    [...site.infinitySwim[0], -1.31, 0.044],
    [20.09, 131.25, 3.08, -0.118],
    [13.19, 144.23, 1.01, -0.318],
    [...site.doorstep[6], -1.68, -0.069],
    [49.39, 136.85, -1.495, -0.275],
    [...site.poolApproach[0], 2.84, -0.43],
    [...site.coveSwim[0], -0.93, 0.14],
    [...site.islandSwim[0], -2.36, 0.2],
    ...site.photoViews,
    ...hotelViews.map((v) => v.slice(2, 6)),
  ][i]
  safeLevel = level = hotelViews[i - hotelStart]?.[6] ?? 0
  if (i === 27 || i === 31 || i >= hotelStart) grounds.pond(i === 31)
  grounds.detail.visible = i === 49
  if (swims[i]) $('wade').checked = true

  eyeHeight = swims[i] ? 0.46 : i === 36 ? 0.52 : i === 65 ? 1.36 : 1.64
  if (!specialFov) normalFov = +$('fov').value
  specialFov = { 3: 85, 37: 11, 38: 10, 39: 13, 40: 26, 41: 82, 56: 78, 57: 73, 58: 74, 62: 48 }[i] || 0
  $('fov').value = specialFov || normalFov
  resize()
  x = i < 6 ? coast(z) + d : d
  safeX = x
  safeZ = z
  floorY = grounds.height(x, z, level)
  blockedTime = hintUntil = 0
  updatePassage()
  sky.advance(0, z, true)
}
const landmarks = {
  ...Object.fromEntries(hotelViews.map(([key], i) => [key, hotelStart + i])),
  beach: 0,
  'deck-front': 0,
  resort: 4,
  bay: 2,
  'beach-stairs': 6,
  'beach-pool': 7,
  'thani-stairs': 8,
  'thani-pool': 9,
  island: 10,
  tasi: 11,
  garden: 12,
  'beach-entry': 13,
  'beach-door': 68,
  'thani-entry': 14,
  'beach-exit': 15,
  'thani-exit': 16,
  waterfall: 17,
  tower: 18,
  terrace: 19,
  porch: 20,
  'pool-path': 21,
  'glass-bridge': 22,
  'pool-door': 23,
  lagoon: 24,
  cascade: 25,
  'pool-landing': 26,
  koi: 27,
  bridges: 28,
  promenade: 29,
  boats: 30,
  fountains: 31,
  towels: 32,
  'to-beach': 33,
  infinity: 34,
  'pool-south': 35,
  'pool-view': 36,
  nikko: 37,
  cliff: 38,
  tsubaki: 39,
  skyline: 40,
  aerial: 41,
  deck: 42,
  fork: 43,
  lawn: 44,
  'beach-water': 45,
  'thani-water': 46,
  'pool-garden': 47,
  pergolas: 48,
  'green-wall': 49,
  shelter: 50,
  'tasi-host': 64,
  'tasi-table': 65,
  'pool-return': 66,
  'door-lights': 67,
  'infinity-water': 63,
  'lagoon-overhead': 62,
  'pool-link': 59,
  'garden-bend': 60,
  'blue-slide': 61,
  'slide-cove': 69,
  'island-seat': 70,
  'cove-palms': 71,
  'cove-tree': 72,
  'beach-plan': 58,
  'lagoon-plan': 57,
  overlook: 56,
  bar: 55,
  waterline: 54,
  cabana: 53,
  lanterns: 52,
  'infinity-view': 51,
}
const query = new URLSearchParams(location.search)
const initialFov = Number(query.get('fov'))
if (query.get('trace') === '0') {
  $('trace').checked = false
  $('trace').onchange()
}
if (query.get('quality') === 'low') $('quality').value = '.7'
if (query.get('quality') === 'high') $('quality').value = '1.5'
const startPlace = query.get('place')
teleport(Object.hasOwn(landmarks, startPlace) ? landmarks[startPlace] : 0)
if (startPlace === 'deck-front') yaw = -Math.PI / 2
if (initialFov >= 5 && initialFov <= 85) {
  $('fov').value = initialFov
  $('fov').oninput()
}
if (query.get('auto') === '1' && (swims[preset] || tours[preset])) walk(1)
const lookAt = query.get('look')
if (lookAt === 'moon') $('findMoon').click()
if (lookAt === 'sun') $('findSun').click()
for (const b of document.querySelectorAll('[data-place]'))
  b.onclick = () => {
    quiet()
    teleport(+b.dataset.place)
  }
$('auto').onclick = () => {
  quiet()
  walk(auto ? 0 : Math.cos(yaw) > 0 ? -1 : 1)
}
$('full').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
$('hide').onclick = $('restore').onclick = () => {
  quiet()
  $('hud').hidden = !$('hud').hidden
  $('restore').hidden = !$('hud').hidden
}
$('audio').onclick = async () => {
  if (!ctx) {
    ctx = new AudioContext()
    const data = ctx.createBuffer(2, ctx.sampleRate * 7, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const p = data.getChannelData(c)
      for (let i = 0; i < p.length; i++) p[i] = Math.random() * 2 - 1
    }
    const s = ctx.createBufferSource()
    s.buffer = data
    s.loop = true
    sound = ctx.createGain()
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 1150
    f.Q.value = 0.4
    s.connect(f).connect(sound).connect(ctx.destination)
    s.start()
  } else if (ctx.state === 'running') await ctx.suspend()
  else await ctx.resume()
  const on = ctx.state === 'running'
  $('audio').ariaLabel = on ? '파도 소리 끄기' : '파도 소리 켜기'
  $('noise').setAttribute('d', on ? 'M15 8q4 4 0 8m3-11q7 7 0 14' : 'm16 10 5 5m0-5-5 5')
}
window.onkeydown = (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || (e.target.type === 'range' && e.code.startsWith('Arrow'))) return
  if (e.code === 'Escape') {
    aerial(false)
    quiet()
    walk(0)
  }
  if (e.code === 'KeyH' && !e.repeat) $('hide').click()
  if (e.code === 'KeyF' && !e.repeat) toggleFree(!free.checked)
  if (e.code === 'KeyR') {
    free.checked = false
    teleport(0)
  }
  if (/^(Key[WASD]|Arrow.*)$/.test(e.code)) {
    quiet()
    if (e.code.startsWith('Arrow')) guide = false
    else walk(0)
    e.preventDefault()
  }
  keys.add(e.code)
}
window.onkeyup = (e) => keys.delete(e.code)
window.onblur = () => {
  keys.clear()
  drag = null
  endStick()
}
let drag,
  stick,
  forward = 0,
  sideways = 0
function endStick() {
  stick = null
  forward = sideways = 0
  $('stick').hidden = true
}
if (matchMedia('(pointer: coarse)').matches)
  $('hint').textContent = '왼쪽 드래그로 이동 · 오른쪽 드래그로 둘러보기'

canvas.onpointerdown = (e) => {
  quiet()
  canvas.setPointerCapture(e.pointerId)
  if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.39 && !stick) {
    walk(0)
    stick = [e.clientX, e.clientY, e.pointerId]
    Object.assign($('stick').style, { left: e.clientX + 'px', top: e.clientY + 'px' })
    $('stick').firstElementChild.style.transform = ''
    $('stick').hidden = false
    return
  }
  drag = [e.clientX, e.clientY, e.pointerId]
}
const sensitivity = () => Math.min(1, camera.fov / 64)
canvas.onpointermove = (e) => {
  if (stick?.[2] === e.pointerId) {
    let x = e.clientX - stick[0],
      y = e.clientY - stick[1],
      r = Math.max(40, Math.hypot(x, y))
    sideways = x / r
    forward = -y / r
    $('stick').firstElementChild.style.transform =
      'translate(' + sideways * 30 + 'px,' + -forward * 30 + 'px)'
    return
  }
  if (drag?.[2] !== e.pointerId) return
  guide = false
  yaw -= (e.clientX - drag[0]) * 0.004 * sensitivity()
  pitch = clamp(pitch - (e.clientY - drag[1]) * 0.004 * sensitivity(), -1.39, 1.56)
  drag = [e.clientX, e.clientY, e.pointerId]
}
canvas.onlostpointercapture = (e) => {
  if (stick?.[2] === e.pointerId) endStick()
  if (drag?.[2] === e.pointerId) drag = null
}
canvas.onwheel = (e) => {
  specialFov = 0
  $('fov').value = clamp(+$('fov').value + e.deltaY * 0.024 * sensitivity(), 5, 85)
  resize()
}
let travelled = 0,
  sole = 1,
  footIndex = 0
let then = performance.now()
// Export read-only diagnostics for local integration tests.
export function state() {
  return {
    x,
    z,
    yaw,
    pitch,
    auto,
    ...sky.state(),
    ray: u.rt.value,
    overhead: !!overhead,
    footIndex,
    level,
    height: grounds.height(x, z, level),
    eyeHeight,
    inWater: grounds.inPool(x, z),
    free: free.checked,
    frames: renderer.info.render.frame,
  }
}
function render(now) {
  const elapsed = Math.max(0, now - then)
  const dt = Math.min(0.07, elapsed / 1000)
  then = now
  time += dt
  u.clock.value = time
  animateResort(time, u.evening.value)
  const key = (a, b) => +(keys.has(a) || keys.has(b))
  yaw += dt * 1.45 * sensitivity() * (+keys.has('ArrowLeft') - keys.has('ArrowRight'))
  pitch = clamp(
    pitch + dt * 1.09 * sensitivity() * (+keys.has('ArrowUp') - keys.has('ArrowDown')),
    -1.39,
    1.56,
  )
  let f = forward + keys.has('KeyW') - keys.has('KeyS'),
    r = sideways + keys.has('KeyD') - keys.has('KeyA')
  if (f || r) aerial(false)
  let v = key('ShiftLeft', 'ShiftRight') ? 4.2 : 1.66,
    step = (dt * v) / Math.max(1, Math.hypot(f, r))
  let dx = step * (r * Math.cos(yaw) - f * Math.sin(yaw)),
    dz = step * (-r * Math.sin(yaw) - f * Math.cos(yaw))
  // If switched off while in a pool, let the walker reach the bank.
  const wading = $('wade').checked || grounds.inPool(x, z)
  const bypass = free.checked && !auto
  const pass = (a, b) =>
    bypass ? grounds.explorable(a, b, level, x, z) : grounds.allowed(a, b, x, z, wading, level)
  if (auto && route.length) {
    const [a, b] = route[0],
      d = Math.hypot(a - x, b - z)
    const move = Math.min(1, (1.58 * dt) / Math.max(0.00001, d))
    dx = (a - x) * move
    dz = (b - z) * move
    if (guide) {
      const look = hotelLook(x, z, level, dx, dz)
      const turn = (look ? Math.atan2(x - look[0], z - look[1]) : Math.atan2(-dx, -dz)) - yaw
      yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 3.5)
      pitch +=
        ((look
          ? look[2]
          : x > 60 &&
              x < 74.1 &&
              (Math.abs(z - 121.82) < 1.4 || Math.abs(z - 113.82) < 1.4) &&
              Math.abs(dx) > Math.abs(dz)
            ? Math.sign(dx) * 0.26
            : x > 52.4 && z > 46 && z < 54 && dz > 0
              ? -0.47
              : x < 16 && dx > 0 && z < 130
                ? 0.18
                : x < 20 && dx < 0
                  ? -0.265
                  : -0.088) -
          pitch) *
        Math.min(1, dt * 2)
    }
    if (move === 1) {
      route.shift()
      if (!route.length) walk(0)
    }
    if (!pass(x + dx, z + dz)) {
      walk(0)
      dx = dz = 0
    }
  } else if (auto && x > coast(z) + 7.7) {
    dx = -dt * 1.55 * Math.sin(yaw)
    dz = -dt * 1.55 * Math.cos(yaw)
    if (!pass(x + dx, z + dz)) {
      walk(0)
      dx = dz = 0
    }
  } else if (auto) {
    dz = dt * auto * 1.55
    dx = coast(z + dz) - coast(z) + clamp(coast(z) + 2.35 - x, -1, 1) * dt
    if (z + dz > 207 || z + dz < -140) walk(0)
  }
  const oldX = x,
    oldZ = z
  // Check a diagonal as a single motion before resolving a slide along
  // either axis. Substeps keep low frame rates from skipping thin obstacles.
  const steps = Math.ceil(Math.hypot(dx, dz) / 0.085)
  for (let i = 0; i < steps; i++) {
    const lastX = x,
      lastZ = z
    const a = dx / steps,
      b = dz / steps
    if (pass(x + a, z + b)) {
      x += a
      z += b
    } else {
      const next = !bypass && grounds.slideBridge(x, z, a, b)
      if (next && pass(...next)) {
        ;[x, z] = next
      } else if (b && pass(x, z + b)) z += b
      else if (a && pass(x + a, z)) x += a
      else break
    }
    level = advanceFloor(x, z, level, lastX, lastZ)
  }
  const stride = Math.hypot(x - oldX, z - oldZ)
  if (stride > 0.0001) {
    leaveView()
    if (free.checked && grounds.allowed(x, z, x, z, true, level)) {
      safeLevel = level
      safeX = x
      safeZ = z
    }
  }
  if (!free.checked) {
    blockedTime = (f || r) && stride < 0.9 * Math.hypot(dx, dz) ? blockedTime + dt : 0
    if (blockedTime > 0.58) hintUntil = time + 3.5
    if (passage.hidden !== time >= hintUntil) updatePassage()
  }
  travelled += stride
  if (travelled > 0.69) {
    const a = Math.atan2(z - oldZ, x - oldX)
    if (x < coast(z) + 9)
      u.foot.value[footIndex++ % 24].set(
        x - 0.09 * sole * Math.sin(a),
        z + 0.09 * sole * Math.cos(a),
        a,
        sole,
      )
    sole *= -1
    travelled = 0
  }
  phase += stride * 4.15
  const swimming = grounds.inPool(x, z)
  if (preset !== 36 && preset !== 65) eyeHeight = T.MathUtils.damp(eyeHeight, swimming ? 0.46 : 1.64, 5, dt)
  const floor = grounds.height(x, z, level)
  floorY = free.checked ? T.MathUtils.damp(floorY, floor, 10, dt) : floor
  camera.position.set(
    x,
    floorY + eyeHeight + (!swimming && $('bob').checked ? 0.019 * Math.sin(phase * 2) : 0),
    z,
  )
  if (preset === 38 || preset === 39) camera.position.set(59, 68, 120)
  if (preset === 41) camera.position.set(53, 83, 136)
  if (preset === 56) camera.position.set(67.76, 65.61, 101.31)
  if (preset === 57) camera.position.set(38.29, 79.72, 105.25)
  if (preset === 58) camera.position.set(59, 63, 101.66)
  if (preset === 62) camera.position.set(56.3, 64.5, 110.9)
  if (overhead) camera.position.set(56.3, 68, clamp(z, -120, 191))
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  sky.advance(elapsed, z)
  if (sound)
    sound.gain.value =
      (0.15 + 0.055 * Math.sin(1.63 * time) + 0.027 * Math.sin(2.39 * time)) *
      clamp(1 - (x - coast(z)) * 0.047, 0.5, 1.15)
  visibility()
  grounds.reflect(renderer, camera)
  draw()
  $('loading').hidden = true
  requestAnimationFrame(render)
}
requestAnimationFrame(render)
