// Exercise the real route controller and camera. Skip intermediate GPU passes
// only during accelerated walking, never during initialisation or UI checks.
import { chromium, devices, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
import { ramp } from '../public/hyatt-walk.js'
import { doors, dining } from '../public/hyatt-rooms.js'
import { at, hyattViews, insideViews, gardenViews } from '../public/hyatt-plan.js'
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
    window.runTours=(gardenOnly=false)=>{
      const results=[]
      for(const [views,index] of (gardenOnly ? [[gardenViews,gardenStart]] : [[hyattViews,hyattStart],[insideViews,insideStart],[gardenViews,gardenStart]]))for(const [i,view] of views.entries()){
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
    window.checkInteriors=async()=>{
      window.fastWalk=true
      for (const [views,index] of [[insideViews,insideStart],[gardenViews,gardenStart]]) for (const [i,view] of views.entries()){
        teleport(index+i)
        keys.add('KeyW')
        const points=view[7].slice()
        if(view[0]==='hyatt-quiet'){
          const {at}=await import('./hyatt-plan.js')
          points.push(at(-35.2,-16.32),at(-40.28,-16.32))
        }
        const route=points.slice(1).concat(points.slice(0,-1).reverse())
        for(const [a,b] of route){
          let tries=0
          while(Math.hypot(x-a,z-b)>.035){
            yaw=Math.atan2(x-a,z-b)
            const prev=floorY
            render(then+32)
            if(view[0]==='hyatt-cascade' && state().inWater)throw Error('Flooded stairs '+[x,z])
            if(Math.abs(floorY-prev)>.2)throw Error('Height jump '+[view[0],x,z,prev,floorY])
            if(++tries>730)throw Error('Blocked '+[view[0],x,z,level,a,b])
            if(index===insideStart && Math.abs(floorY-7.46)>.01)throw Error('Uneven threshold '+[view[0],floorY])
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
    window.stride=(shift,barrier)=>{
      teleport(barrier ? gardenStart+1 : gardenStart)
      const start=state()
      window.fastWalk=true
      keys.add('KeyW')
      if(shift)keys.add('ShiftLeft')
      for(let i=0;i<(barrier?15:1);i++)render(then+50)
      keys.clear()
      window.fastWalk=false
      then=performance.now()
      return Math.hypot(start.x-x,start.z-z)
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
  assert.equal(await choices.count(), hyattViews.length + insideViews.length + gardenViews.length)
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
  // Both upper flights must work. The water, rail and the two retaining
  // walls must remain solid even where the projection looks like a path.
  const checks = [
    [-12.6, 0, false],
    [-19, 0, false],
    [-35, 0, false],
    [-47, 0, false],
    [-47, 1.5, true],
    ...[-1, 1].flatMap((s) => [
      [-14, 3.78 * s, true],
      [-19, 3.78 * s, true],
      [-19, 4.94 * s, false],
      [-18, 9.6 * s, true],
      [-24, 9.6 * s, true],
      [-35, 10.6 * s, true],
      [-35, 13 * s, true],
      [-31, 12 * s, s < 0], // garden landing opens only on the north side
      [-28, 12 * s, false],
    ]),
    [-39, -16.32, true],
    [-39, -17.35, false],
    [-40.62, -16.32, false],
    [-7, -14.5, true],
    [-8.2, -14.5, false],
    [-30, -16.76, false],
    [-27.45, -13.33, false],
    ...ramp
      .slice(1, -1)
      .filter((_, i) => i % 4 === 0)
      .flatMap(([x, z, , nx, nz]) => [
        [x, z, true],
        [x + nx, z + nz, false],
        [x - nx, z - nz, false],
      ]),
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
  for (const speed of [1, 2, 4, 8]) {
    assert.equal(await p.locator('#pace b').textContent(), speed + '×')
    for (const shift of [false, true]) {
      const actual = await p.evaluate((shift) => stride(shift, false), shift)
      assert(
        Math.abs(actual - 1.66 * 0.05 * Math.min(8, speed * (shift ? 3 : 1))) < 1e-6,
        'Stride ' + [speed, shift, actual],
      )
    }
    if (speed > 1) {
      const timed = await p.evaluate(() => runTours(true))
      for (const [name, n, , delta] of timed) {
        const normal = results.find((t) => t[0] === name)[1]
        assert(
          delta < 0.01 && Math.abs((n * speed) / normal - 1) < 0.09,
          'Fast tour ' + [name, speed, n, normal, delta],
        )
      }
      console.log(
        speed + '×',
        timed.map((t) => t[1]),
      )
    }
    if (speed === 8) {
      const barrier = await p.evaluate(() => stride(false, true))
      assert(barrier > 2.5 && barrier < 2.96, 'Upper basin ' + barrier)
    }
    if (speed === 1 || speed === 4) await p.click('#pace')
    else await p.keyboard.press('r')
  }
  assert.equal(await p.evaluate(() => read().pace), 1)
  assert.deepEqual(errors, [])
  console.log(wk ? 'WebKit phone' : 'Chrome', 'Hyatt entry, walking, water, aerial view passed')
} finally {
  await browser.close()
}
