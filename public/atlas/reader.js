const $ = (id) => document.getElementById(id),
  view = $('view')
const clip = ({t, video = 'JfYkAyXpAIc'}) => t === null ? 'https://www.dusit.com/dusitthani-guamresort/dining/aqua/' : 'https://youtu.be/' + video + '?t=' + t
const get = (k) => maps.find((m) => m.k === k)
const link = (href, t, cls = '') =>
  '<a class="btn ' + cls + '" href="' + href + '" target="_blank" rel="noopener">' + t + '</a>'
const legend = (m) =>
  m.k === 'M'
    ? '<span><i class="sim"></i>모델 산책 경로</span><span>좌표 기준 · 건물 외곽 단순화</span>'
    : '<span><i></i>영상에서 이어지는 구간</span><span><i class="gap"></i>거리 · 연결 추정</span><span><i class="blue"></i>개구부 · 계단</span><span>번호 = 확인 지점</span>'
let active,
  pointNow,
  scale = 1,
  px = 0,
  py = 0,
  placing = false,
  mark = null,
  drag
const button = (name, fn) => {
  const b = document.createElement('button')
  b.textContent = name
  b.onclick = fn
  return b
}
const checked = (b, ok) => b.setAttribute('aria-pressed', String(ok))
const nav = document.querySelector('nav')
function transform() {
  const box = view.querySelector('svg')
  px = Math.min(0, Math.max(px, (1 - scale) * view.clientWidth))
  py = Math.min(0, Math.max(py, (1 - scale) * view.clientHeight))
  box.style.transform = 'translate(' + px + 'px,' + py + 'px) scale(' + scale + ')'
  view.classList.toggle('zoom', scale > 1)
  $('fit').textContent = scale === 1 ? '전체 보기' : Math.round(scale * 100) + '%'
}
function zoom(f, x = view.clientWidth / 2, y = view.clientHeight / 2) {
  const next = Math.max(1, Math.min(5, scale * f))
  px = x - ((x - px) * next) / scale
  py = y - ((y - py) * next) / scale
  scale = next
  transform()
}
function focusPin(x, y) {
  const fac = Math.min(view.clientWidth / 1080, view.clientHeight / 660)
  px = (view.clientWidth * (1 - scale)) / 2 + (540 - x) * fac * scale
  py = (view.clientHeight * (1 - scale)) / 2 + (330 - y) * fac * scale
  transform()
}
function setPinMode(on) {
  placing = on
  checked($('pin'), on)
  view.classList.toggle('pin', on)
  $('pin').textContent = on ? '표시 취소' : '수정 위치 찍기'
  $('hint').textContent = on
    ? '지도에서 고칠 위치를 한 번 누르세요. 번호 사이에도 찍을 수 있습니다.'
    : active.hint
}
function markAt(pos) {
  mark = pos
  const g = view.querySelector('.pins')
  $('editor').hidden = !mark
  g.innerHTML = ''
  if (!mark) return
  const [x, y] = mark
  g.innerHTML =
    '<g pointer-events="none" transform="translate(' +
    x +
    ' ' +
    y +
    ')"><circle r="13" fill="#ffecd4" stroke="#d33d21" stroke-width="3"/><path d="M-21 0H21M0 -21V21" stroke="#d33d21" stroke-width="2"/></g>'
  $('coord').textContent = active.k + ' · 도면 위치 (' + x + ', ' + y + ')'
}
function go(k, id, pos) {
  const key = [k, id, ...(pos || [])].join('-')
  if (location.hash === '#' + key) draw()
  else location.hash = key
}
// Match a threshold on the adjoining sheet, including the model comparison.
const transfer = {
  Z1:'X1', Z8:'Y3', Z10:'K1', K1:'Z10', K10:'F1', G2:'F1', F1:'K10', F6:'A1', G3:'A3', A1:'F6', A3:'G3', A6:'I1', I1:'A6', I7:'G4', I10:'G5', F10:'G2', Y3:'X10', Y5:'W10', X1:'V7', X10:'W10', W10:'X10',
  W1:'T2', T2:'W1',
  U7:'V1', V1:'U7', V7:'E7', V9:'L1',
  E6:'U1', U1:'E6', E5:'T4', T4:'E5', E4b:'J4', J1:'E4b', J6:'B4',
  E2:'P2', P1:'E1', P2:'E2', P7:'Q1', Q1:'P7', E3:'Q6', Q6:'E3', E4:'R2', R2:'E4', R1:'P2', R7:'H5', H3:'R2', H5:'R7',
  S1: 'C8',
  N7c: 'S3',
  '02': 'E3',
  '03': 'G1',
  '04': 'G2',
  '05': 'C2',
  '06': 'C8',
  '07': 'B2',
  '08': 'N3',
  E7: 'G1',
  E8: 'G1',
  G1: 'E8',
  G4: 'I7',
  G5: 'L2',
  G7: 'L9',
  L9: 'G7',
  L10: 'D6',
  L1: 'G5',
  L2: 'G7',
  L5: 'D1',
  L8: 'C1',
  D1: 'L5',
  D6: 'L10',
  C1: 'L8',
  C8: 'N3',
  C9: 'M5',
  B1: 'C9',
  B4: 'E3',
  B8: 'N1',
  B9: 'N1',
  N1: 'B9',
  N3: 'M3',
  N4: 'C8',
  M1: 'C2',
  M2: 'C4',
  M3: 'N3',
  M4: 'C8',
  M5: 'B1',
  M6: 'L6',
  M7: 'B6',
  M8: 'B7',
  B6: 'M7',
  B7: 'M8',
}
function draw() {
  if(location.hash==='#N-N8') history.replaceState(null,'','#S-S5')
  const [key, id, x, y] = location.hash.slice(1).split('-')
  const m = get(key) || maps[0]
  const p = m.points.find((a) => a.id === id) || m.points[0]
  const change = active !== m
  active = m
  pointNow = p
  $('msg').textContent = ''
  if (change) {
    $('title').textContent = m.title
    $('legend').innerHTML = legend(m)
    for (const [i, b] of [...nav.children].entries()) checked(b, maps[i] === m)
    view.innerHTML = svg(m)
    scale = 1
    px = py = 0
    transform()
    $('list').replaceChildren()
    for (const a of m.points) {
      const b = button('', () => {
        go(m.k, a.id)
        if (innerWidth < 1001) view.scrollIntoView({ block: 'center' })
      })
      b.innerHTML = '<b>' + a.id + '</b>' + a.name + '<span>' + fmt(a.t) + '</span>'
      b.dataset.id = a.id
      $('list').append(b)
    }
  }
  setPinMode(false)
  for (const b of view.querySelectorAll('[data-id]')) b.classList.toggle('on', b.dataset.id === p.id)
  for (const b of $('list').children) checked(b, b.dataset.id === p.id)
  $('name').textContent = p.id + '　' + p.name
  $('time').textContent = fmt(p.t)
  $('tag').textContent = p.basis
  $('tag').className = 'chip' + (p.basis.includes('추정') ? ' guess' : '')
  $('note').textContent = p.desc
  $('evidence').textContent = (p.t === null ? '식당 내부 사진 기준 · ' : '영상 재생 위치 기준 · ') + m.tab
  $('links').innerHTML =
    link(clip(p), p.t === null ? '아쿠아 공식 사진 ↗' : '영상 ' + fmt(p.t) + ' ↗') +
    (p.t === null && m.k === 'D' ? link('https://now-guam.com/blog/dusit-thani-guam-resort-aqua-2/', '창가 방문 사진 ↗') : '') +
    (p.place ? link('../?place=' + p.place + '&time=13:00&speed=0' + (p.id==='D2'?'&fov=53':''), '현재 모델 ↗') : '')
  if (p.id === 'B2' || p.id === 'B4b') {
    $('links').insertAdjacentHTML('beforeend',
      link('../?place=retail-steps&time=13:00&speed=0','전시 벽 아래 통로 ↗') +
      link('../?place=beach-terrace&time=13:00&speed=0','테라스 유리문 ↗') +
      link('../?place=fan-door&time=13:00&speed=0','살롱 옆문 ↗') +
      link('../?place=fan-profile&auto=1&time=13:00&speed=0','범선 뒤로 돌아보기 ↗') +
      link('../?place=fan-back&auto=1&time=13:00&speed=0','테라스에서 매장까지 ↗'))
  }
  if (p.id === 'B5a') {
    $('links').insertAdjacentHTML('beforeend',
      link('../?place=lounge-shops&auto=1&time=13:00&speed=0','범선에서 프런트까지 ↗') +
      link('../?place=shops-lounge&auto=1&time=13:00&speed=0','라운지로 돌아가기 ↗'))
  }
  if (p.id === 'B4a') {
    $('links').insertAdjacentHTML('beforeend',
      link('../?place=fan-bar&time=13:00&speed=0','카운터 정면 ↗') +
      link('../?place=fan-back&time=13:00&speed=0&auto=1','테라스에서 걷기 ↗'))
  }
  if (p.id === 'L30') {
    $('links').insertAdjacentHTML('beforeend',
      link('../?place=lounge-host&time=13:00&speed=0', '프런트에서 보기 ↗') +
      link('../?place=lounge-window&time=13:00&speed=0', '창가에서 보기 ↗') +
      link('../?place=ocean-bar&time=13:00&speed=0', '라운지 바 ↗'))
  }
  if (p.jump && get(p.jump)) {
    const b = button(get(p.jump).tab + ' 지도 →', () => {
      go(p.jump, transfer[p.id] || get(p.jump).points[0].id)
      if (innerWidth < 1001) view.scrollIntoView({ block: 'center' })
    })
    b.className = 'jump'
    $('links').append(b)
  }
  const xy =
    Number.isInteger(+x) && Number.isInteger(+y) && +x >= 0 && +x <= 1080 && +y >= 0 && +y <= 660
      ? [+x, +y]
      : null
  markAt(xy)
  if (scale > 1) focusPin(...(xy || [p.x, p.y]))
}
view.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || !e.isPrimary) return
  drag = { x: e.clientX, y: e.clientY, ox: px, oy: py, id: e.target.closest('[data-id]')?.dataset.id }
  view.setPointerCapture(e.pointerId)
})
view.addEventListener('pointermove', (e) => {
  if (!drag || !e.isPrimary) return
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  if (Math.hypot(dx, dy) > 6) drag.moved = true
  if (scale > 1 && drag.moved) {
    px = drag.ox + dx
    py = drag.oy + dy
    transform()
  }
})
view.onpointercancel = () => (drag = null)
view.onpointerup = (e) => {
  if (!e.isPrimary || !drag) return
  const d = drag
  drag = null
  if (d.moved) return
  if (placing) {
    const a = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      view.querySelector('svg').getScreenCTM().inverse(),
    )
    if (a.x < 0 || a.y < 0 || a.x > 1080 || a.y > 660) return
    const nearest = active.points
      .slice()
      .sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]
    go(active.k, nearest.id, [Math.round(a.x), Math.round(a.y)])
  } else if (d.id) go(active.k, d.id)
}
view.onkeydown = (e) => {
  if (['Enter', ' '].includes(e.key) && e.target.dataset.id) {
    e.preventDefault()
    go(active.k, e.target.dataset.id)
  }
}
view.addEventListener(
  'wheel',
  (e) => {
    if (!e.ctrlKey && !e.metaKey) return
    e.preventDefault()
    const r = view.getBoundingClientRect()
    zoom(Math.exp(-e.deltaY * 0.006), e.clientX - r.left, e.clientY - r.top)
  },
  { passive: false },
)
$('less').onclick = () => zoom(0.67)
$('more').onclick = () => {
  zoom(1.5)
  if (mark) focusPin(...mark)
  else focusPin(pointNow.x, pointNow.y)
}
$('fit').onclick = () => zoom(0.01)
$('pin').onclick = () => setPinMode(!placing)
$('close').onclick = () => go(active.k, pointNow.id)
async function copy(str, btn) {
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(str)
    else {
      const t = document.createElement('textarea')
      t.value = str
      t.style.position = 'fixed'
      t.style.top = '0'
      document.body.append(t)
      t.select()
      const ok = document.execCommand('copy')
      t.remove()
      if (!ok) throw Error()
    }
    const old = btn.textContent
    btn.textContent = '복사 완료'
    setTimeout(() => (btn.textContent = old), 1400)
  } catch {
    prompt('아래 내용을 복사하세요.', str)
  }
}
$('copy').onclick = () =>
  copy(location.href.split('#')[0] + '#' + [active.k, pointNow.id, ...(mark || [])].join('-'), $('copy'))
$('send').onclick = () =>
  copy(
    '투몬만 지도 2차안 / ' +
      active.tab +
      ' / ' +
      pointNow.id +
      ' ' +
      pointNow.name +
      ' 부근 / ' +
      fmt(pointNow.t) +
      ' / 도면 (' +
      mark.join(', ') +
      ')\n' +
      $('memo').value.trim() +
      '\n' +
      location.href,
    $('send'),
  )
$('print').onclick = () => window.print()
function printSheets() {
  $('prints').innerHTML = maps
    .map(
      (m, i) =>
        '<div class="paper"><div class="row"><h1>' +
        m.title +
        '</h1><strong>투몬만　/　검토용 비축척 도면　·　' +
        (i + 1) +
        ' / ' +
        maps.length +
        '</strong></div><p>' +
        m.hint +
        '</p>' +
        svg(m, true) +
        '<div class="key">' +
        legend(m) +
        '　·　아래 목록에서 시간을 누르면 영상이 열립니다.　<a href="https://www.dusitplace.com/floor-map">공식 층별도</a></div><div class="cols">' +
        m.points
          .map((p) => '<a href="' + clip(p) + '">' + p.id + '　' + fmt(p.t) + '　' + p.name + '</a>')
          .join('') +
        '</div></div>',
    )
    .join('')
}
async function init() {
  try {
    const routeData = await import('../hotel-route.js')
    revisedSheets(routeData)
    drawBoutique(await import("../boutique-plan.js"))
    s = maps.find(m=>m.k==="M")
    model(routeData)
  } catch (e) {
    console.error(e)
    maps.pop()
  }
  for (const m of maps) nav.append(button(m.tab, () => go(m.k, m.points[0].id)))
  window.onhashchange = draw
  window.onresize = transform
  draw()
  printSheets()
}
init()
