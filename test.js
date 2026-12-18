import './tools/check-cove.js'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
const dir = await mkdtemp(tmpdir() + '/tumon-')
console.log('Screenshots', dir)
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 760 } })
  let errors = []
  // Hold the wave phase fixed and compare a sky patch and a water patch.
  await p.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (fn) => raf((now) => fn(window.holdTime ?? now))
  })
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(e)
  })
  p.on('console', (e) => {
    console.log(e.type(), e.text().slice(0, 1600))
    if (e.type() === 'error') errors.push(e.text())
  })
  await p.goto(process.env.SIMULATOR_URL || 'http://localhost:5000')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 10000 })
  console.log(
    await p.evaluate(() => {
      let g = document.querySelector('canvas').getContext('webgl2')
      return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    }),
  )
  const shot = async (name) => {
    await p.waitForTimeout(180)
    await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 91 })
  }
  await shot('start')
  const frames = await p.evaluate(async () => {
    const a = performance.now()
    for (let i = 0; i < 60; i++) await new Promise(requestAnimationFrame)
    return 60000 / (performance.now() - a)
  })
  console.log('mean fps', frames)
  const read = () => p.evaluate(async () => (await import('./main.js')).state())
  const start = await read()
  assert.equal(start.ray, 1)
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await p.waitForTimeout(1100)
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  const moved = await read()
  assert(moved.z < start.z - 2 && moved.footIndex > 1)
  await p.mouse.move(395, 260)
  await p.mouse.down()
  await p.mouse.move(195, 220, { steps: 4 })
  await p.mouse.up()
  assert((await read()).yaw > start.yaw + 0.5)
  await p.keyboard.press('r')
  await p.click('#auto')
  await p.waitForTimeout(700)
  assert((await read()).z < start.z - 0.35)
  await p.click('#auto')
  assert.equal((await read()).auto, 0)
  await p.click('#settings')
  await p.click('#trace')
  assert.equal((await read()).ray, 0)
  await p.click('#trace')
  await p.selectOption('#quality', '1.5')
  await p.click('#settings')
  await p.keyboard.press('h')
  assert(await p.isHidden('#hud'))
  await shot('quality')
  await p.keyboard.press('h')
  console.log('Movement, footprints, controls and quality passed', moved)
  await p.click('#place')
  await p.click('[data-place="2"]')
  await p.evaluate(() => (window.holdTime = performance.now()))
  await p.keyboard.press('h')
  const pixels = async (y) => p.screenshot({ clip: { x: 350, y, width: 550, height: 110 } })
  await p.waitForTimeout(200)
  const sky = await pixels(100),
    sea = await pixels(475)
  await p.evaluate(() => document.querySelector('#trace').click())
  await p.waitForTimeout(200)
  assert(sky.equals(await pixels(100)))
  assert(!sea.equals(await pixels(475)))
  await p.evaluate(() => {
    document.querySelector('#trace').click()
    delete window.holdTime
  })
  await p.keyboard.press('h')
  console.log('Fixed-frame comparison: ray tracing affects water, sky unchanged')
  for (let i of [1, 2, 3, 4, 5]) {
    await p.click('#place')
    await p.click('[data-place="' + i + '"]')
    if (i === 4 || i === 5) await p.keyboard.press('h')
    await shot('place' + i)
    if (i === 4 || i === 5) await p.keyboard.press('h')
  }
  const go = async (i) => {
    await p.click('#place')
    await p.click('[data-place="' + i + '"]')
  }
  await p.evaluate(async () => {
    window.readSwim = (await import('./main.js')).state
  })
  const placeCount = await p.locator('[data-place]').count()
  const swimFinish = {
    45: [47.41, 53.37],
    46: [37.76, 91.18],
    63: [31.75, 99.54],
    69: [22.64, 104.25],
    70: [22.64, 104.25],
    71: [37.76, 91.18],
    72: [37.76, 91.18],
  }
  assert(placeCount >= 73)
  for (let i = 6; i < placeCount; i++) {
    await go(i)
    await p.keyboard.press('h')
    await shot('place' + i)
    await p.keyboard.press('h')
    if (swimFinish[i]) {
      assert((await read()).inWater && (await read()).eyeHeight < 0.55)
      await p.click('#auto')
      await p.waitForFunction(() => !window.readSwim().auto, null, { timeout: 27000 })
      const finish = await read()
      const [a, b] = swimFinish[i]
      assert(finish.inWater && Math.hypot(finish.x - a, finish.z - b) < 0.05)
    }
    assert.equal(
      (await read()).height > 4,
      ![6, 8, 15, 18, 19, 29, 30, 37, 38, 39, 40, 41, 54, 56, 57, 58, 62].includes(i),
    )
  }
  await p.click('#settings')
  await p.selectOption('#quality', '.7')
  await p.click('#settings')
  await p.evaluate(async () => (window.readState = (await import('./main.js')).state))
  await go(35)
  await p.keyboard.down('Shift')
  await p.keyboard.down('s')
  await p.waitForFunction(() => window.readState().z > 60.8, null, { timeout: 8000 })
  await p.keyboard.up('s')
  await p.keyboard.up('Shift')
  // Walk into the terrace edge. The same control is accessible without
  // a keyboard when the camera is stopped by a rail or a level change.
  await go(13)
  await p.keyboard.down('w')
  await p.waitForSelector('#passage', { state: 'visible', timeout: 6500 })
  await p.keyboard.up('w')
  const edge = await read()
  assert(!edge.free && edge.height > 6.5)
  await p.click('#passage')
  assert((await read()).free)
  await p.keyboard.down('w')
  await p.waitForFunction(() => window.readState().x < 50.5, null, { timeout: 6000 })
  await p.keyboard.up('w')
  await p.keyboard.press('f')
  const lower = await read()
  assert(!lower.free && lower.height < 5 && lower.x < edge.x)
  await p.keyboard.press('f')
  await p.keyboard.press('r')
  assert(!(await read()).free)
  console.log('Terrace edge, free movement and return to walking passed')
  const beforeTurn = await read()
  await p.keyboard.down('ArrowUp')
  await p.keyboard.down('ArrowLeft')
  await p.waitForTimeout(460)
  await p.keyboard.up('ArrowUp')
  await p.keyboard.up('ArrowLeft')
  const afterTurn = await read()
  assert(
    afterTurn.x === beforeTurn.x &&
      afterTurn.z === beforeTurn.z &&
      afterTurn.yaw > beforeTurn.yaw + 0.2 &&
      afterTurn.pitch > beforeTurn.pitch + 0.13,
  )
  for (let i of [13, 14, 15, 16]) {
    await go(i)
    await p.keyboard.down('Shift')
    await p.keyboard.down('w')
    await p.waitForFunction(
      (i) => {
        let { x, z } = window.readState()
        return i === 13 ? x < 52.6 : i === 14 ? z < 128 : x < 0
      },
      i,
      { timeout: 16000 },
    )
    await p.keyboard.up('w')
    await p.keyboard.up('Shift')
    console.log('Walked through', i, (await read()).x)
  }
  await go(6)
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await p.waitForFunction(() => window.readState().x > 13, null, {
    timeout: 13000,
  })
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  assert((await read()).height > 2)
  await go(6)
  await p.click('#auto')
  await p.waitForFunction(() => window.readState().height > 4.57, null, { timeout: 26000 })
  await p.waitForFunction(() => !window.readState().auto, null, { timeout: 35000 })
  const atPool = await read()
  assert(atPool.z < 6.1 && atPool.x > 29 && atPool.height > 4)
  console.log('Beach stairs, promenade, landing and pool passed')
  await go(8)
  await p.click('#auto')
  await p.waitForFunction(() => window.readState().x > 25, null, {
    timeout: 35000,
  })
  await p.click('#auto')
  assert((await read()).height > 4.3)
  await go(27)
  await p.click('#auto')
  await p.waitForFunction(() => window.readState().x < 0, null, { timeout: 78000 })
  await p.waitForFunction(() => !window.readState().auto)
  console.log('Entrance through the palm walk and both bridges to the sea passed')
  await go(11)
  await p.click('#auto')
  await p.waitForFunction(() => window.readState().z > 139, null, {
    timeout: 10000,
  })
  await p.click('#auto')
  console.log('Both stairways, pool bridge and restaurant aisle passed')
  await p.click('#settings')
  await p.selectOption('#quality', '1.5')
  await p.click('#settings')
  await p.click('#time')
  await p.click('[data-time="1"]')
  await p.click('#place')
  await p.click('[data-place="2"]')
  await shot('sunset')
  assert.equal((await read()).evening, 1)
  await p.click('#place')
  await p.click('[data-place="1"]')
  await shot('thani')
  await p.click('#place')
  await p.click('[data-place="0"]')
  await shot('beach')
  for (const i of [4, 5, 9, 11]) {
    await p.click('#place')
    await p.click('[data-place="' + i + '"]')
    await p.keyboard.press('h')
    await shot('evening' + i)
    await p.keyboard.press('h')
  }
  await p.click('#time')
  await p.click('[data-time="2"]')
  for (const i of [8, 9, 14, 21, 23, 24]) {
    await go(i)
    await p.keyboard.press('h')
    await shot('night' + i)
    await p.keyboard.press('h')
  }
  assert.equal((await read()).evening, 2)
  // Reproduce the tablet's high setting. A coherent scanline error affects
  // the row mean even when the underlying water and sand are textured.
  await p.close()
  const tab = await browser.newPage({
    viewport: { width: 1280, height: 832 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  })
  tab.on('pageerror', (e) => errors.push(e))
  tab.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await tab.goto(process.env.SIMULATOR_URL || 'http://localhost:5000')
  await tab.waitForSelector('#loading', { state: 'hidden' })
  await tab.click('#settings')
  await tab.selectOption('#quality', '1.5')
  await tab.click('#settings')
  await tab.mouse.move(720, 305)
  await tab.mouse.down()
  await tab.mouse.move(599, 363)
  await tab.mouse.up()
  for (const height of [832, 831]) {
    await tab.setViewportSize({ width: 1280, height })
    const delta = await tab.evaluate(async () => {
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      const canvas = document.getElementById('world'),
        gl = canvas.getContext('webgl2')
      const w = canvas.width,
        h = Math.floor(canvas.height * 0.42),
        data = new Uint8Array(w * h * 4)
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data)
      let prev = 0,
        change = 0
      for (let j = 0; j < h; j++) {
        let sum = 0
        for (let i = 0; i < w; i += 4) sum += data[(j * w + i) * 4 + 1]
        const row = (sum * 4) / w
        if (j) change += Math.abs(row - prev)
        prev = row
      }
      return [w, canvas.height, change / h, prev]
    })
    console.log('High quality row brightness test', delta)
    assert(delta[0] > 2500 && delta[2] < 1.5 && delta[3] > 60)
  }
  // Walk using an actual touch instead of a mouse or simulated keys.
  const touch = await tab.context().newCDPSession(tab)
  const gesture = (type, touchPoints) => touch.send('Input.dispatchTouchEvent', { type, touchPoints })
  const getState = () => tab.evaluate(async () => (await import('./main.js')).state())
  const touchStart = await getState()
  await gesture('touchStart', [{ x: 180, y: 500 }])
  await gesture('touchMove', [{ x: 180, y: 420 }])
  await tab.waitForTimeout(840)
  await gesture('touchEnd', [])
  assert((await getState()).z < touchStart.z - 0.35)
  console.log('Touch walking passed')
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
