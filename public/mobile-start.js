import { lite, safe, pauseLaunch, markLaunch, offerRetry } from './render-profile.js'
import { modules, images, grids } from './mobile-files.js'

// The link and its eventual consumer must use the same URL and CORS mode.
// Keep the PC and tablet request graph free of phone images and grid data.
function hint(href, as) {
  const link = document.createElement('link')
  link.rel = as ? 'preload' : 'modulepreload'
  if (as) link.as = as
  link.crossOrigin = 'anonymous'
  link.href = href
  document.head.append(link)
}

function preload() {
  for (const name of modules) hint(name)
  for (const name of grids) {
    if (!name.endsWith('-delta.bin') || typeof DecompressionStream === 'function')
      hint('assets/' + name, 'fetch')
  }
  // Only the shore is requested by the first construction stage. Let later
  // material maps decode on demand instead of queuing all 37 together.
  for (const name of images) {
    if (/puresky|sand|waternormals|lroc/.test(name)) hint('assets/' + name, 'image')
  }
}

// Decide before importing Three or preloading any scene assets. A second
// interruption must leave a working HTML page, even without a GL context.
if (pauseLaunch) {
  offerRetry('장면을 여는 중에 여러 번 중단되어 자동 로딩을 멈췄어요.')
} else {
  markLaunch()
  if (safe) document.getElementById('loading').textContent = '안전 모드로 투몬만 해변을 불러오는 중…'
  else if (lite) preload()
  import('./main.js').catch(error => {
    console.error(error)
    offerRetry('장면을 불러오지 못했습니다. 인터넷 연결과 WebGL 2 지원을 확인해 주세요.')
  })
}
