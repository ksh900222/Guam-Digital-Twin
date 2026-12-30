import { buildExterior } from './drive-exterior.js'
import * as T from './three.module.min.js'
import { bearing, pose, frames } from './drive-path.js'
const $ = (s) => document.querySelector(s),
  canvas = $('canvas'),
  info = $('#info')
const r = new T.WebGLRenderer({ canvas, antialias: true })
r.setSize(1440, 810, false)
const scene = new T.Scene(),
  eye = new T.PerspectiveCamera(49, 16 / 9, 0.08, 430)
const map = new T.OrthographicCamera(-112, 112, 63, -63, 1, 400)
const { sin, cos, PI } = Math
map.up.set(-sin(bearing), 0, -cos(bearing))
map.position.set(-42, 220, 17)
map.lookAt(-42, 0, 17)
scene.background = new T.Color(0xc6d9e9)
const haze = new T.FogExp2(0xd8e1e6, 0.005)
const day = new T.HemisphereLight(0xe4f1ff, 0xffddbc, 1.29)
const sun = new T.DirectionalLight(0xfff2da, 3.8)
sun.target.position.set(-49, 0, 17)
sun.position.set(-98, 78, 50)
Object.assign(sun.shadow.camera, { left: -89, right: 89, top: 94, bottom: -94, near: 1, far: 220 })
sun.castShadow = true
sun.shadow.mapSize.set(3072, 3072)
sun.shadow.normalBias = 0.027
sun.shadow.bias = -0.00009
r.shadowMap.enabled = true
r.shadowMap.type = T.PCFShadowMap
r.shadowMap.autoUpdate = false
scene.add(day, sun, sun.target)
const { sky, levels } = await buildExterior(scene)
scene.background = sky
// Draw on the driving surface so roofs and bridges occlude the route in the upper plan.
const line = Array.from({ length: 401 }, (_, i) => {
  const [x, z] = pose(i / 10)
  return new T.Vector3(x, 0.3, z)
})
const overlay = new T.Group()
overlay.add(
  new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(line), 240, 0.22, 6),
    new T.MeshBasicMaterial({ color: 0x48fbfd }),
  ),
)
const marker = new T.Mesh(new T.ConeGeometry(1.7, 4, 3), new T.MeshBasicMaterial({ color: 0xf64926 }))
marker.scale.z = 0.12
overlay.add(marker)
scene.add(overlay)
const params = new URLSearchParams(location.search)
let t = Math.min(40, Math.max(0, Number(params.get('t')) || 0)),
  playing = false,
  mode = 0
const buttons = frames.map((s) => {
  const el = document.createElement('button')
  el.textContent = s + '초'
  el.onclick = () => seek(s)
  $('nav').append(el)
  return el
})
function draw() {
  const [x, z, h] = pose(t),
    a = (h * PI) / 180
  scene.fog = mode ? null : haze
  const height = 1.46
  eye.position.set(x, height, z)
  eye.lookAt(x - sin(a), height + 0.045, z + cos(a))
  marker.position.set(x, 0.64, z)
  marker.rotation.set(PI / 2, -a, 0, 'YXZ')
  overlay.visible = mode !== 0
  levels[1].visible = mode !== 1
  r.render(scene, mode ? map : eye)
  $('#stamp').textContent = t.toFixed(1) + '초'
  $('input').value = t
  $('#hotel').href = './?place=thani-arrival&time=13:00&speed=0&auto=1&t=' + t.toFixed(2)
  $('#play').textContent = playing ? '정지' : '재생'
  buttons.forEach((el, i) => el.setAttribute('aria-pressed', Math.abs(t - frames[i]) < 0.25))
  info.textContent =
    ['운전석', '지상 · 북쪽 ↑', '상층 · 지붕 아래 경로 가림 ↑'][mode] +
    '　/　' +
    (t < 8 ? '14번 도로 우회전' : t < 18 ? '연결교 · 외부 계단' : t < 30 ? '정원 진입부' : 'G층 승하차장')
}
function seek(v) {
  cancelAnimationFrame(raf)
  t = v
  playing = false
  draw()
}
let last, raf
function tick(now) {
  if (!playing) return
  t = Math.min(40, t + Math.max(0, now - last) / 1000)
  last = now
  if (t === 40) playing = false
  draw()
  if (playing) raf = requestAnimationFrame(tick)
}
$('#play').onclick = () => {
  if (playing) return seek(t)
  if (t >= 40) t = 0
  last = performance.now()
  playing = true
  raf = requestAnimationFrame(tick)
}
$('input').oninput = (e) => seek(+e.target.value)
$('#plan').onclick = () => {
  mode = (mode + 1) % 3
  $('#plan').textContent = ['평면도 ↑ 북', '상층 포함', '운전석'][mode]
  r.shadowMap.needsUpdate = true
  draw()
}
r.shadowMap.needsUpdate = true
draw()
if (params.has('auto')) $('#play').click()
export { seek, scene, eye }
