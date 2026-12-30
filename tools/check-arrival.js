// Check the live WebGL tour, including the jump from a paused reference frame.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { arrivalSample } from '../public/drive-arrival.js'
import { survey } from '../public/site-grid.js'
import { hotelPass } from '../public/hotel-route.js'
import { sharedView, fromDropoff } from '../public/approach-plan.js'

const base = (process.env.SIMULATOR_URL || 'http://localhost:5000').replace(/\/+$/, '')
let previous
for (let i=0; i<=800; i++) {
  const {x,z,yaw}=arrivalSample(i/20)
  const [X,Z]=survey(x,z)
  if (i>170) assert(hotelPass(x,z,0), 'Obstructed vehicle lane '+[x,z])
  if (previous) {
    assert(Math.hypot(X-previous.X,Z-previous.Z)<.42)
    assert(Math.abs(yaw-previous.yaw)<.11)
  }
  previous={X,Z,yaw}
}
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
  const anchors = new Map([[0,[164.83,-62]],[5,[164.71,-28]],[18,[100.95,-2.5]],
    [26,[76.02,50.07]],[34,[64.36,99.16]],[40,[68.9,102.72]]])
  for (const t of [0, 5, 13, 18, 23, 26, 31, 34, 36, 37.45, 37.5, 38, 40]) {
    const s = await page.locator('#driveTime').evaluate(async (slider, t) => {
      slider.value = t
      slider.dispatchEvent(new Event('input'))
      await new Promise(requestAnimationFrame)
      return readArrival()
    }, t)
    assert.equal(s.driveTime, t)
    assert.equal(s.auto, 0)
    const { x,z,yaw } = arrivalSample(t)
    const [X,Z] = survey(x,z)
    assert(Math.hypot(s.camera[0]-X, s.camera[2]-Z)<.001)
    assert(Math.abs(s.camera[1]-s.height-1.46)<.001)
    assert(Math.abs(s.yaw-yaw)<.0001)
    if (anchors.has(t)) {
      const [a,b] = survey(...anchors.get(t))
      assert(Math.hypot(X-a,Z-b)<.8)
    }
  }
  assert.equal(fromDropoff.at(-1), sharedView[7].at(-1))
  await page.click('#pace')
  await page.click('#pace')
  await page.click('#auto')
  await page.waitForFunction(() => readArrival().driveTime === null && !readArrival().auto,null,{timeout:90000})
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
