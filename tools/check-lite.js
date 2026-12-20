// Exercise both launch profiles without injecting hooks into the simulator.
import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright-core'

const base = process.env.SIMULATOR_URL || 'http://localhost:5000/'
for (const [engine, device, phone] of [
  [chromium, 'Pixel 7', true],
  [webkit, 'iPhone 14', true],
  [webkit, 'iPad Pro 11', false],
]) {
  const browser = await engine.launch(engine === chromium ? { channel: 'chrome' } : {})
  try {
    const p = await browser.newPage(devices[device])
    const errors = []
    let files = new Set()
    p.on('pageerror', e => errors.push(e.message))
    p.on('crash', () => errors.push('Page crashed'))
    p.on('response', r => {
      if (r.status() >= 400) errors.push(r.url())
      files.add(r.url().split('/').pop())
    })
    for (const lite of [phone, !phone]) {
      files = new Set()
      const url = new URL(base)
      url.search = 'place=lobby-lounge&time=13:00&speed=0'
      // First load the regular link. Then explicitly ask for the other profile.
      if (lite !== phone) url.searchParams.set('lite', lite ? '1' : '0')
      await p.goto(url.href, { waitUntil: 'domcontentloaded' })
      await p.waitForSelector('#loading', { state: 'hidden', timeout: 60000 })
      const state = () => p.evaluate(async () => (await import('./main.js')).state())
      const start = await state()
      assert.equal(await p.getAttribute('#world', 'data-lite'), String(lite))
      assert.equal(start.ray, lite ? 0 : 1)
      assert.equal(start.x, 62.6)
      const sky = 'kloofendal_48d_partly_cloudy_puresky.jpg'
      assert(files.has(lite ? 'm-' + sky : sky))
      if (!lite) {
        await p.setViewportSize({width: 414, height: 834})
        assert.equal(await p.getAttribute('#world', 'data-lite'), 'false')
        assert(![...files].some(name => name.startsWith('m-')))
        console.log(device, 'original textures and lighting passed')
        continue
      }
      await p.tap('#auto')
      await p.waitForTimeout(1300)
      await p.tap('#auto')
      assert((await state()).x < start.x - .2)
      for (const [width, height] of [[1194, 834], [414, 834], [834, 1194]]) {
        await p.setViewportSize({ width, height })
        await p.tap('#aerial')
        assert((await state()).overhead)
        await p.tap('#aerial')
        assert(!(await state()).overhead)
        assert(await p.evaluate(() => {
          const c = document.getElementById('world')
          return c.width * c.height <= 720000 && c.dataset.samples === '0' &&
            !c.getContext('webgl2').isContextLost()
        }))
      }
      for (const id of [21, 41, 0, 620, 21, 0]) {
        await p.evaluate(id => document.querySelector('[data-place="' + id + '"]').click(), id)
        await p.waitForTimeout(300)
        assert(await p.isHidden('#loading'))
        assert.equal(await p.locator('[data-place][aria-current]').getAttribute('data-place'), String(id))
      }
      for (const name of files) {
        if (name.endsWith('.jpg')) assert(name.startsWith('m-'), name)
        assert(!name.endsWith('.gltf'), name)
      }
      console.log(device, 'lite assets, walk, aerial, rotation and place changes passed')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
