// Check the live WebGL tour, including the jump from a paused reference frame.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { bay, bayAngle, pose } from '../public/drive-path.js'
import { sharedView, fromDropoff } from '../public/approach-plan.js'

const base = (process.env.SIMULATOR_URL || 'http://localhost:5000').replace(/\/+$/, '')
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  await page.goto(base + '/drive-study.html?t=18')
  await page.waitForFunction(() => document.querySelector('#stamp').textContent === '18.0초')
  const link = new URL(await page.locator('#hotel').evaluate(a => a.href))
  assert.equal(link.searchParams.get('place'), 'thani-arrival')
  assert.equal(Number(link.searchParams.get('t')), 18)
  link.searchParams.set('auto', '0')
  await page.goto(link.href)
  await page.evaluate(async () => { window.readArrival = (await import('./main.js')).state })
  await page.waitForFunction(() => document.querySelector('#loading').hidden)
  assert.equal(await page.evaluate(() => readArrival().driveTime), 18)
  const [doorX, doorZ] = bay(15.6, 5.9)
  for (const t of [0, 5, 13, 18, 23, 26, 31, 34, 36, 37.45, 37.5, 38, 40]) {
    const s = await page.locator('#driveTime').evaluate(async (slider, t) => {
      slider.value = t
      slider.dispatchEvent(new Event('input'))
      await new Promise(requestAnimationFrame)
      return readArrival()
    }, t)
    assert.equal(s.driveTime, t)
    assert.equal(s.auto, 0)
    const [x, z, h] = pose(t)
    const u = (x - doorX) * Math.cos(bayAngle) + (z - doorZ) * Math.sin(bayAngle)
    const v = (z - doorZ) * Math.cos(bayAngle) - (x - doorX) * Math.sin(bayAngle)
    assert(Math.hypot(s.site[0] - 71.5 - u, s.site[1] - 109 - v) < .001)
    assert(Math.abs(s.yaw - bayAngle + Math.PI + h * Math.PI / 180) < .0001)
  }
  assert.equal(fromDropoff.at(-1), sharedView[7].at(-1))
  await page.click('#pace')
  await page.click('#pace')
  await page.click('#auto')
  await page.waitForFunction(() => readArrival().driveTime === null && !readArrival().auto)
  const end = await page.evaluate(() => readArrival())
  assert.equal(end.level, 0)
  assert(!end.free)
  assert(Math.hypot(end.x - 68.82, end.z - 119.65) < .01)
  await page.click('#place')
  await page.click('#arrivalTour')
  await page.waitForFunction(() => readArrival().driveTime > 0)
  await page.click('#auto')
  assert.equal(await page.evaluate(() => readArrival().auto), 0)
  await page.click('#driveSkip')
  await page.waitForFunction(() => readArrival().driveTime === null && readArrival().z > 103)
  await page.click('#place')
  await page.click('[data-place="0"]')
  await page.waitForFunction(() => readArrival().z === 70)
  assert(await page.locator('#aerial').isEnabled())
  assert.deepEqual(errors, [])
  console.log('Reference camera, pickup, G doors, landing and return to normal walking passed')
} finally {
  await browser.close()
}
