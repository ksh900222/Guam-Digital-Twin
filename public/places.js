// A single location button per camera. Filtering never renumbers the
// presets used by links, guide paths, saved comparisons and test cameras.
const groups = [
  ['추천', 'featured'],
  ['해변 · 수영장', 'coast'],
  ['두짓타니', 'thani'],
  ['두짓비치', 'beach'],
  ['하얏트', 'hyatt'],
  ['상가 · 연결로', 'shops'],
  ['14번 도로', 'road'],
  ['전체', 'all'],
]
// The original cameras have stable numeric identities. Group contiguous
// photo studies without changing the route or URL associated with each one.
function category(i, key) {
  if (key.startsWith('db-')) return ['beach', '현관과 승하차장']
  if (key.startsWith('hyatt-')) return ['hyatt', '하얏트 리젠시']
  if (key.startsWith('marata-')) return ['road', '마라타 거리와 두짓타니']
  if (key.startsWith('r14-shop-')) return ['road', '길가 매장과 실내']
  if (key.startsWith('r14-')) return ['road', '큰길 주요 지점']
  if (i >= 648) return ['road', '두짓타니 진입로']
  if (i >= 295 && i <= 330) return ['road', i < 315 ? '중앙관 거리' : '남관 거리']
  if (i >= 262 && i <= 276) return ['road', '북관 교차로']
  if (i <= 72) return ['coast', '해변과 수영장 주요 지점']
  if (i >= 331 && i <= 467)
    return [
      'coast',
      i < 359
        ? '해변 계단과 중앙 섬'
        : i < 389
          ? '폭포와 풀 주변'
          : i < 419
            ? '선데크와 수로'
            : i < 445
              ? '물가와 타씨그릴'
              : '야자수 정원과 연못',
    ]
  if (i >= 277 && i <= 292) return ['beach', '현관과 승하차장']
  if (
    (i >= 168 && i <= 205) ||
    (i >= 636 && i <= 647 && i !== 640) ||
    [91, 92, 93, 94, 99, 100, 101].includes(i)
  )
    return [
      'beach',
      i < 168
        ? '주요 지점'
        : i < 178
          ? '계단과 아케이드'
          : i < 189 || i >= 636
            ? '범선과 카페'
            : '프런트와 로비',
    ]
  if ((i >= 530 && i < 570) || (i >= 145 && i < 156) || [89, 90, 95].includes(i))
    return ['shops', '연결로와 입구']
  if ((i >= 206 && i <= 261) || [98, 111, 112].includes(i))
    return ['shops', i < 230 ? '북관과 더 플라자' : i < 245 ? '커피 광장' : '상층 매장']
  if (
    (i >= 156 && i <= 167) ||
    (i >= 570 && i <= 618) ||
    i === 293 ||
    i === 294 ||
    (i >= 627 && i <= 635) ||
    [96, 97, 102, 103].includes(i)
  )
    return ['shops', i >= 584 && i <= 618 ? '아쿠아리움과 아트리움' : '남관과 전시 통로']
  if (i >= 468 && i <= 497) return ['thani', '독서실과 스파']
  if (i >= 498 && i <= 529) return ['thani', '체크인과 승강기']
  return ['thani', i <= 88 ? '주요 지점' : i <= 129 ? '홀과 계단' : '로비와 라운지']
}
export function locations(menu, views, start) {
  const featured = [0, -1, 105, 95, 41, 71, 82, 86, 92, 78, 89, 'hyatt-lobby', 'hyatt-pool', 'r14-jp', 'r14-hyatt']
  const tabs = document.createElement('div'),
    list = document.createElement('div')
  const search = document.createElement('input'),
    status = document.createElement('output')
  const filter = document.createElement('select'),
    info = document.createElement('div')
  info.id = 'placeInfo'
  filter.id = 'subArea'
  filter.setAttribute('aria-label', '세부 구역')
  info.append(status, filter)
  const buttons = [...menu.querySelectorAll('[data-place]')]
  views.forEach(([, title], i) => {
    const b = document.createElement('button')
    b.dataset.place = i + start
    b.textContent = title
    buttons.push(b)
  })
  tabs.id = 'areaTabs'
  list.id = 'destinations'
  search.type = 'search'
  search.placeholder = '전체 장소 검색'
  search.setAttribute('aria-label', search.placeholder)
  search.autocomplete = 'off'
  search.id = 'findPlace'
  status.setAttribute('aria-live', 'polite')
  menu.replaceChildren(search, tabs, info, list)
  const items = buttons
    .map((b) => {
      const i = Number(b.dataset.place),
        key = views[i - start]?.[0] ?? ''
      const [group, sub] = category(i, key)
      const aliases = groups.find((g) => g[1] === group)[0]
      const short = {
        105: '로비 → 두짓비치 구름다리',
        95: '구름다리 계단 왕복',
        71: '미끄럼틀과 야자수',
        82: '두짓타니 로비라운지',
        86: '아쿠아 뷔페',
        78: '두짓 고메',
        89: '두짓플레이스 연결로',
        'hyatt-lobby': '하얏트 로비',
        'hyatt-pool': '하얏트 야외 수영장',
      }
      const alias = short[key] || short[i] || b.textContent
      return {
        b,
        i,
        group,
        sub,
        key,
        alias,
        title: b.textContent,
        match: (aliases + ' ' + alias + ' ' + sub + ' ' + b.textContent + ' ' + key + ' ' + i).toLowerCase(),
      }
    })
    .sort((a, b) => a.i - b.i)
  // This guided journey has no single static viewpoint. Keep the numeric
  // presets and their existing deep links stable.
  const arrival = document.createElement('button')
  arrival.id = 'arrivalTour'
  const title = '두짓타니 · 14번 도로에서 G층까지'
  arrival.textContent = title
  items.unshift({ b: arrival, i: -1, key: 'thani-arrival', group: 'road', sub: '두짓타니 진입로',
    title, alias: '14번 도로 → G층', match: title.toLowerCase() + ' 진입로 승하차장 주행 실내 산책 thani-arrival' })
  const sections = {}
  for (const [name, id] of groups.slice(1, -1)) {
    const section = document.createElement('div')
    section.id = id + 'Places'
    const head = document.createElement('strong')
    head.textContent = name
    section.append(head)
    sections[id] = section
    list.append(section)
  }
  const picks = document.createElement('div')
  list.prepend(picks)
  let active = 'featured',
    previous
  const refresh = () => {
    const tokens = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean)
    const mode = tokens.length ? 'all' : active
    if (mode !== previous) {
      filter.replaceChildren(new Option('세부 구역 전체', ''))
      for (const sub of new Set(items.filter((item) => item.group === mode).map((item) => item.sub)))
        filter.add(new Option(sub, sub))
      filter.hidden = filter.length < 3
    }
    let count = 0
    for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.area === mode))
    for (const { i, b, key, group, sub, alias, title, match } of items) {
      const rank = featured.indexOf(key.startsWith('hyatt-') || key.startsWith('r14-') ? key : i)
      const parent = mode === 'featured' && rank >= 0 ? picks : sections[group]
      if (b.parentElement !== parent || (previous === 'featured' && mode !== 'featured')) parent.append(b)
      if (previous !== mode && title !== alias) b.textContent = mode === 'featured' ? alias : title
      b.hidden =
        mode === 'featured'
          ? rank < 0
          : (mode !== 'all' && mode !== group) ||
            (filter.value && sub !== filter.value) ||
            !tokens.every((t) => match.includes(t))
      b.style.order = String(parent === picks ? rank : key.startsWith('r14-') ? i - 1000 : i)
      if (!b.hidden) count++
    }
    previous = mode
    picks.hidden = mode !== 'featured'
    for (const s of Object.values(sections)) {
      s.hidden = !s.querySelector('button:not([hidden])')
      s.firstChild.hidden = mode !== 'all'
    }
    status.textContent = count
      ? (tokens.length ? '검색 결과' : groups.find((g) => g[1] === mode)[0]) + '  ·  ' + count + '곳'
      : '검색 결과가 없습니다. 다른 장소 이름을 입력해 보세요.'
    list.scrollTop = 0
    menu.scrollTop = 0
  }
  for (const [title, id] of groups) {
    const b = document.createElement('button')
    b.textContent = title
    b.dataset.area = id
    b.id = id === 'all' ? 'allPlaces' : 'to' + id[0].toUpperCase() + id.slice(1)
    b.onclick = () => {
      search.value = ''
      filter.value = ''
      active = id
      refresh()
    }
    tabs.append(b)
  }
  filter.onchange = refresh
  search.oninput = refresh
  search.onkeydown = (e) => {
    if (e.isComposing) return
    if (e.key === 'Enter') {
      e.preventDefault()
      const first = [...list.querySelectorAll('button:not([hidden])')].sort(
        (a, b) => Number(a.style.order) - Number(b.style.order),
      )[0]
      first?.click()
    }
    if (e.key === 'Escape' && search.value) {
      e.preventDefault()
      e.stopPropagation()
      search.value = ''
      refresh()
    }
  }
  refresh()
}
