// Exercise the real route controller and camera. Skip intermediate GPU passes
// only during accelerated walking, never during initialisation or UI checks.
import { chromium, devices, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
import { avenueViews, south, station, vehicles, streetSignals, roadSeats } from '../public/route14-plan.js'
const base = (process.env.SIMULATOR_URL || 'http://localhost:5000').replace(/\/+$/, '')
const wk = !!process.env.WK
const browser = wk
  ? await webkit.launch()
  : await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage(wk ? devices['iPhone 14'] : { viewport: { width: 1120, height: 630 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 500))
  })
  await p.route('**/main.js', async (r) => {
    const response = await r.fetch()
    const body =
      (await response.text()).replace(
        '  sky.advance(elapsed,',
        '  if(window.fastWalk)return\n  sky.advance(elapsed,',
      ) +
      `
    window.runTours=()=>{
      const results=[]
      for(let i=0;i<avenueViews.length;i++){
        teleport(avenueStart+i)
        const [key,,a,b,,,,points]=avenueViews[i]
        const [X,Z]=points.at(-1)
        const start=state()
        walk(1)
        window.fastWalk=true
        let n=0,step=0,prev=start.height
        while(auto && ++n<5000){
          render(then+65)
          step=Math.max(step,Math.abs(floorY-prev))
          prev=floorY
        }
        results.push([key,n,step,Math.hypot(x-X,z-Z),Math.hypot(a-start.x,b-start.z)])
        window.fastWalk=false
      }
      then=performance.now()
      return results
    }
    window.read=state
    window.pass=(x,z,wade)=>grounds.allowed(x,z,x,z,wade,0)
    `
    await r.fulfill({ response, body })
  })
  await p.goto(base + '/?place=r14-jp&time=13:00&speed=0')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 55000 })
  await p.click('#aerial')
  assert(await p.evaluate(() => window.read().overhead))
  await p.click('#aerial')
  await p.click('#place')
  const count = () => p.locator('#destinations button:visible').count()
  assert.equal(await count(), 12)
  await p.click('#toRoad')
  assert((await count()) >= avenueViews.length)
  await p.selectOption('#subArea', { label: '큰길 주요 지점' })
  assert.equal(await count(), avenueViews.length)
  await p.selectOption('#subArea', { label: '북관 교차로' })
  assert.equal(await count(), 15)
  await p.fill('#findPlace', '타이 누들')
  assert.equal(await count(), 1)
  await p.press('#findPlace', 'Enter')
  assert(Math.abs((await p.evaluate(() => window.read())).x - avenueViews[5][2]) < 0.01)
  await p.click('#place')
  await p.click('#allPlaces')
  assert.equal(await count(), await p.locator('[data-place]').count())
  await p.click('#place')
  const open = [
    ...Array.from({ length: 120 }, (_, i) => station(south, -14.32, 68.7 + i / 10)),
    ...Array.from({ length: 72 }, (_, i) => [219 + i * 0.1, 102 - (13 + i * 0.1) * 0.3 - 4.51]),
  ]
  const blocked = [
    ...vehicles.map(([r, d, t]) => station(r, d, t)),
    ...roadSeats.map((t) => station(south, -14.01, t)),
    station(south, -14.8, 132),
    station(south, -14.67, 220.23),
  ]
  // A pole belongs on the pavement just outside the zebra crossing.
  for (const [r, t] of streetSignals) {
    for (const side of [-1, 1]) {
      blocked.push(station(r, side * (r.half + 0.5), t + side * 3.25))
      open.push(station(r, side * (r.half + 0.5), t))
    }
  }
  for (const t of [132, 146, 218, 237, 267]) open.push(station(south, -12, t))
  assert.deepEqual(
    await p.evaluate(
      ([open, blocked]) => [
        open.filter(([x, z]) => !pass(x, z, false)),
        blocked.filter(([x, z]) => pass(x, z, false)),
      ],
      [open, blocked],
    ),
    [[], []],
  )
  const results = await p.evaluate(() => window.runTours())
  assert.equal(results.length, avenueViews.length)
  console.table(results)
  for (const [name, steps, rise, delta, start] of results) {
    assert(steps > 5 && steps < 5000 && rise < 0.21 && delta < 0.01 && start < 0.01, name)
  }
  assert.deepEqual(errors, [])
  console.log(wk ? 'WebKit phone' : 'Chrome', 'Route 14, district tabs, search and aerial view passed')
} finally {
  await browser.close()
}
