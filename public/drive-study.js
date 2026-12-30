const $ = s => document.querySelector(s)
const info = $('#info'), frame = $('iframe')
const frames = Array.from({length:41}, (_,i) => i)
const params = new URLSearchParams(location.search)
let t = Math.min(40, Math.max(0, Number(params.get('t')) || 0)),
  playing = false,
  mode = 0
await new Promise(resolve => {
  frame.onload = resolve
  frame.src = './?place=thani-arrival&time=13:00&speed=0&auto=0&study=1&t=' + t
})
const doc = frame.contentDocument
if (!doc.getElementById('loading').hidden)
  await new Promise(resolve => frame.contentWindow.addEventListener('tumon-ready',resolve,{once:true}))
const buttons = frames.map((s) => {
  const el = document.createElement('button')
  el.textContent = s + '초'
  el.onclick = () => seek(s)
  $('nav').append(el)
  return el
})
function draw() {
  const slider = doc.getElementById('driveTime')
  slider.value = t
  slider.dataset.plan = mode
  slider.dispatchEvent(new Event('input'))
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
  draw()
}
draw()
if (params.has('auto')) $('#play').click()
export { seek }
