// Choose once, before the first texture decode. Window width changes on
// rotation and in iPad split view, so it must not select a different asset set.
const params = new URLSearchParams(globalThis.location?.search)
const override = params.get('lite')
const ua = globalThis.navigator?.userAgent || ''
const phone = !/iPad|Macintosh/i.test(ua) && (
  /iPhone|iPod|Android.*Mobile/i.test(ua) || globalThis.navigator?.userAgentData?.mobile === true
)
export const lite = override === '1' || (override !== '0' && phone)

// A killed renderer can't run a JS error handler. A short-lived record survives
// a reload. Fall back to local storage if WebKit also discarded the tab state.
const key = 'tumon:starting:' + globalThis.location?.pathname
const now = Date.now()
function stores() {
  const result = []
  for (const name of ['sessionStorage', 'localStorage']) {
    try {
      if (globalThis[name]) result.push(globalThis[name])
    } catch { /* Storage can be unavailable in embedded browsers. */ }
  }
  return result
}
function interrupted() {
  const reload = document.wasDiscarded || performance.getEntriesByType('navigation')[0]?.type === 'reload'
  for (const store of stores()) {
    try {
      // A fresh tab may be opened while another tab is still loading.
      if (!reload && store !== window.sessionStorage) continue
      const last = JSON.parse(store.getItem(key))
      if (last && now >= last.time && now - last.time < 90000) return last.mode
    } catch { /* Ignore malformed or inaccessible records. */ }
  }
}
const previous = lite && typeof document !== 'undefined' && interrupted()
export const safe = lite && (params.get('safe') === '1' || !!previous)
export const pauseLaunch = previous === 'safe'
export const textureRoot = safe ? 'assets/s-' : lite ? 'assets/m-' : 'assets/'

export function markLaunch() {
  if (!lite) return
  const record = JSON.stringify({ time: now, mode: safe ? 'safe' : 'normal' })
  const storage = stores()
  for (const store of storage) {
    try { store.setItem(key, record) } catch { /* Quota exceeded. */ }
  }
  function clear() {
    for (const store of storage) {
      try {
        if (store.getItem(key) === record) store.removeItem(key)
      } catch { /* Storage disabled during the visit. */ }
    }
  }
  // Navigating away intentionally is not a crash. Keep the record through
  // shader compilation, the first frame and the initial texture uploads.
  window.addEventListener('pagehide', clear, { once: true })
  window.addEventListener('tumon-ready', () => setTimeout(clear, 15000), { once: true })
}

export function offerRetry(message) {
  const url = new URL(location.href)
  url.searchParams.set('lite', '1')
  if (lite) url.searchParams.set('safe', '1')
  const link = document.createElement('a')
  link.href = url.href
  link.textContent = lite ? '안전 모드로 열기' : '경량 모드로 다시 열기'
  link.onclick = () => {
    for (const store of stores()) {
      try { store.removeItem(key) } catch { /* Storage disabled. */ }
    }
  }
  const loading = document.getElementById('loading')
  loading.replaceChildren(message, link)
  loading.hidden = false
}
