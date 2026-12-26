// Exercise actual movement while high meshes are unavailable, then test
// cell eviction and reuse in the same WebGL context.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
let unlock
const gate = new Promise((resolve) => (unlock = resolve))
try {
  const p = await browser.newPage({ viewport: { width: 1080, height: 640 } })
  const errors = [],
    loads = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 400))
  })
  await p.route('**/assets/walk-*.bin', async (r) => {
    loads.push(r.request().url())
    await gate
    await r.continue()
  })
  await p.route('**/main.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({
      response,
      body:
        (await response.text()) +
        `
      window.check={state,teleport,coast:avenueStart+avenueViews.length-2,jp:avenueStart+1,
        crowd:()=>scene.children.filter(m=>m.userData.pedestrian&&m.visible).reduce((a,b)=>a+b.count,0),
        valid:()=>grounds.allowed(x,z,x,z,false,level)&&document.querySelector('#loading').hidden}
    `,
    })
  })
  const url = process.env.SIMULATOR_URL || 'http://127.0.0.1:5000'
  const start = (place) =>
    p.goto(url + '/?place=' + place + '&time=13:00&speed=0', { waitUntil: 'domcontentloaded' })
  await start('beach')
  await p.waitForFunction(() => window.check && check.valid())
  assert.deepEqual(loads, [])
  await p.evaluate(() => check.teleport(check.coast))
  await p.waitForFunction(() => check.state().district?.active > 0)
  const pos = await p.evaluate(() => check.state())
  await p.click('#auto')
  await p.waitForFunction(
    (xz) => Math.hypot(check.state().x - xz.x, check.state().z - xz.z) > 1.2 && check.valid(),
    pos,
  )
  assert(loads.length)
  assert.equal(new Set(loads).size, loads.length)
  assert.equal(await p.evaluate(() => check.crowd()), 0)
  unlock()
  await p.waitForFunction(() => check.crowd() > 0 && check.valid())
  const near = await p.evaluate(() => check.state())
  await p.waitForFunction(
    (xz) => Math.hypot(check.state().x - xz.x, check.state().z - xz.z) > 2.4 && check.valid(),
    near,
  )
  assert(near.district.active < near.district.cells && near.district.bytes > 0)
  await p.evaluate(() => check.teleport(check.jp))
  await p.waitForFunction(() => check.state().district.instances > 1 && check.valid())
  await p.evaluate(() => check.teleport(0))
  await p.waitForFunction(
    () => check.state().district.bytes === 0 && check.state().district.batches === 0,
    null,
    { timeout: 55000 },
  )
  const far = await p.evaluate(() => check.state().district)
  assert(far.freed > 0 && !far.failed)
  await p.evaluate(() => check.teleport(check.coast))
  await p.waitForFunction(() => check.crowd() > 0 && check.valid())
  const back = await p.evaluate(() => check.state())
  assert.equal(pos.height, back.height)
  assert(back.district.ready > near.district.ready && !back.district.failed)
  console.log(
    'Resident path, moving pedestrians while walking, cell release and return',
    near.district,
    far,
    back.district,
  )
  const n = loads.length
  await start('r14-shops&lite=1')
  await p.waitForFunction(() => window.check && check.valid())
  assert.equal(loads.length, n)
  assert.deepEqual(errors, [])
} finally {
  unlock()
  await browser.close()
}
