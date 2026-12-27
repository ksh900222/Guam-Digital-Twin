// Exercise the real route controller and camera. Skip intermediate GPU passes
// only during accelerated walking, never during initialisation or UI checks.
import { chromium, devices, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
import { doors, dining } from '../public/hyatt-rooms.js'
import { at, hyattViews, insideViews } from '../public/hyatt-plan.js'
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
      for(const [views,index] of [[hyattViews,hyattStart],[insideViews,insideStart]])for(const [i,view] of views.entries()){
        teleport(index+i)
        const [key,,a,b,,,,points]=view
        const [X,Z]=points.at(-1)
        const start=state()
        walk(1)
        window.fastWalk=true
        let n=0,step=0,prev=start.height
        while(auto && ++n<3600){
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
    window.checkInteriors=()=>{
      window.fastWalk=true
      for (const [i,view] of insideViews.entries()){
        teleport(insideStart+i)
        keys.add('KeyW')
        const route=view[7].slice(1).concat(view[7].slice(0,-1).reverse())
        for(const [a,b] of route){
          let tries=0
          while(Math.hypot(x-a,z-b)>.035){
            yaw=Math.atan2(x-a,z-b)
            render(then+32)
            if(++tries>730)throw Error('Blocked '+[view[0],x,z,level,a,b])
            if(Math.abs(floorY-7.46)>.01)throw Error('Uneven threshold '+[view[0],floorY])
          }
        }
        keys.delete('KeyW')
      }
      window.fastWalk=false
      then=performance.now()
    }
    window.crossArch=()=>{
      teleport(hyattStart)
      window.fastWalk=true
      x=47.2; z=213; yaw=0
      $('wade').checked=true
      const samples=[]
      for(const key of ['KeyW','KeyS']){
        keys.add(key)
        for(let i=0;i<94;i++){
          render(then+50)
          const {z,inWater,height}=state()
          samples.push([z,inWater,height])
        }
        keys.delete(key)
      }
      $('wade').checked=false
      window.fastWalk=false
      teleport(hyattStart)
      then=performance.now()
      return samples
    }
    window.read=state
    window.pass=(x,z,wade)=>grounds.allowed(x,z,x,z,wade,0)
    `
    await r.fulfill({ response, body })
  })
  await p.goto(base + '/?place=hyatt-lobby&time=13:00&speed=0')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 55000 })
  await p.click('#place')
  await p.click('#toHyatt')
  const choices = p.locator('#hyattPlaces button')
  assert.equal(await choices.count(), hyattViews.length + insideViews.length)
  assert(
    await choices
      .first()
      .evaluate((b) => b.getBoundingClientRect().top > 0 && b.getBoundingClientRect().bottom < innerHeight),
  )
  await choices.first().click()
  await p.click('#aerial')
  assert(await p.evaluate(() => window.read().overhead))
  await p.click('#aerial')
  await p.click('#auto')
  await p.waitForFunction((x) => window.read().x < x - 1, hyattViews[0][2])
  await p.click('#auto')
  assert.deepEqual(
    await p.evaluate(
      (lobbyOrigin) => [
        pass(45, 209, false),
        pass(47, 204, false),
        pass(47, 204, true),
        pass(...lobbyOrigin, false),
      ],
      at(0, 0),
    ),
    [true, false, true, true],
  )
  const swim = await p.evaluate(() => window.crossArch())
  assert(
    swim[93][0] < 206 && swim.at(-1)[0] > 212 && swim.every(([, wet, h]) => wet && h === 3.62),
    'Swim beneath the deck in both directions',
  )
  // The grotto spans a dry path and a parallel swimming lane. Both
  // must remain passable when the edge stones and beds are regenerated.
  assert(
    await p.evaluate(async () => {
      const { grottoWall } = await import('./hyatt-plan.js')
      for (let i = 0; i <= 60; i++) {
        const z = 193 + i * 0.1
        if (
          !pass(grottoWall(z) + 2.54, z, false) ||
          pass(grottoWall(z), z, false) ||
          pass(46, z, false) ||
          !pass(46, z, true)
        )
          return false
      }
      // Walk out past the last pier towards the beach chairs.
      for (let i = 0; i <= 22; i++) {
        const z = 193 - i * 0.1
        if (!pass(grottoWall(z) + 2.55 - 0.03 * i, z, false)) return false
      }
      return true
    }),
    'grotto ledge, wall and water',
  )
  const checks = [
    ...doors.flatMap((x) => [25.9, 26.4, 27, 27.6, 28.2].map((z) => [x, z, true])),
    [46, 27, false],
    [46, 42, false],
    [46, 36, true],
    [64.9, 23, false],
    [8, 15, true],
    [5, 15, true],
    [1, 15, false],
    [...dining(3.48, 2.5), false],
    [...dining(6.56, 3), true],
    [...dining(9, 7), false],
  ]
  for (const [u, v, ok] of checks)
    assert.equal(await p.evaluate((xz) => pass(...xz, false), at(u, v)), ok, 'local ' + [u, v])
  await p.evaluate(() => window.checkInteriors())
  const results = await p.evaluate(() => window.runTours())
  console.table(results)
  for (const [name, steps, rise, delta, start] of results) {
    assert(steps > 5 && steps < 3600 && rise < 0.21 && delta < 0.01 && start < 0.01, name)
  }
  assert.deepEqual(errors, [])
  console.log(wk ? 'WebKit phone' : 'Chrome', 'Hyatt entry, walking, water, aerial view passed')
} finally {
  await browser.close()
}
