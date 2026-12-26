// Interrupt initialization without pagehide cleanup, as when the browser
// discards a renderer. No browser crash or OS memory pressure is required.
import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright-core'

const base = (process.env.SIMULATOR_URL || 'http://localhost:5000').replace(/\/?$/, '/')
for (const [engine, device] of [[webkit, 'iPhone 14'], [chromium, 'Pixel 7']]) {
  const browser = await engine.launch(engine === chromium ? { channel: 'chrome' } : {})
  try {
    const p = await browser.newPage(devices[device])
    const errors = [], requests = []
    p.on('pageerror', e => errors.push(e.stack))
    p.on('crash', () => errors.push('crash'))
    p.on('console', m => { if (m.type() === 'error') errors.push([m.text(), m.location()]) })
    p.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
    p.on('request', r => requests.push(new URL(r.url()).pathname.split('/').pop()))
    await p.addInitScript(() => {
      window.addEventListener('pagehide', e => {
        if (window.interrupted) e.stopImmediatePropagation()
      }, { capture: true })
    })
    const ready = async safe => {
      await p.waitForSelector('#loading', { state: 'hidden', timeout: 90000 })
      assert.equal(await p.getAttribute('#world', 'data-safe'), String(safe))
      assert.equal(await p.getAttribute('#world', 'data-lite'), 'true')
      assert(await p.evaluate(() => {
        const gl = document.querySelector('#world').getContext('webgl2')
        return gl && !gl.isContextLost() && gl.getError() === gl.NO_ERROR
      }))
    }
    const url = base + '?time=13:00&speed=0&place=beach'
    await p.goto(url, { waitUntil: 'domcontentloaded' })
    await ready(false)
    const state = () => p.evaluate(async () => (await import('./main.js')).state())
    const start = await state()
    assert(!requests.some(file => file.startsWith('s-')))
    // An intentional reload must not be treated as an interrupted launch.
    await p.reload({ waitUntil: 'domcontentloaded' })
    await ready(false)
    // Drop session state too. This exercises the short-lived disk marker.
    await p.evaluate(() => {
      window.interrupted = true
      sessionStorage.removeItem('tumon:starting:' + location.pathname)
    })
    requests.length = 0
    await p.reload({ waitUntil: 'domcontentloaded' })
    await ready(true)
    assert(requests.includes('s-garden-gi.bin'))
    assert(!requests.some(file => /^(?:m-.*\.jpg|m-garden-gi-delta\.bin|garden-gi\.bin)$/.test(file)))
    const retry = await state()
    for (const key of ['x', 'z', 'yaw', 'pitch', 'level', 'utc']) assert.equal(retry[key], start[key], key)
    assert.equal(retry.ray, 0)
    assert(await p.isDisabled('#trace'))
    assert(await p.evaluate(() => document.querySelector('#world').width * document.querySelector('#world').height <= 300000))
    await p.evaluate(() => { window.interrupted = true })
    requests.length = 0
    await p.reload({ waitUntil: 'domcontentloaded' })
    await p.waitForSelector('#loading a', { timeout: 15000 })
    assert(!requests.some(file => file === 'main.js' || file.includes('three.') || /\.(jpg|bin)$/.test(file)))
    await p.tap('#loading a')
    await ready(true)
    assert.equal(new URL(p.url()).searchParams.get('safe'), '1')
    await p.tap('#aerial')
    assert((await state()).overhead)
    await p.tap('#aerial')
    assert(!(await state()).overhead)
    for (const id of [21, 41, 620, 0]) {
      await p.evaluate(id => document.querySelector('[data-place="' + id + '"]').click(), id)
      await p.waitForTimeout(360)
      await ready(true)
    }
    await p.goto(url + '&safe=1&trace=1&quality=high', { waitUntil: 'domcontentloaded' })
    await ready(true)
    assert.equal((await state()).ray, 0)
    // A blocked storage API must not prevent a manual recovery launch.
    await p.addInitScript(() => {
      for (const key of ['sessionStorage', 'localStorage']) {
        Object.defineProperty(window, key, { get() { throw new Error('Storage blocked') } })
      }
    })
    await p.goto(base + '?lite=1&safe=1', { waitUntil: 'domcontentloaded' })
    await ready(true)
    await p.evaluate(() => {
      const gl = document.querySelector('#world').getContext('webgl2')
      gl.getExtension('WEBGL_lose_context').loseContext()
    })
    await p.waitForSelector('#loading a')
    assert.match(await p.innerText('#loading'), /그래픽 연결/)
    assert.deepEqual(errors, [])
    console.log(device, 'reload, recovery, pause, retry, aerial and place changes passed')
  } finally {
    await browser.close()
  }
}
