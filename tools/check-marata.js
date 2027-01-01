// Exercise the real route controller and camera. Skip intermediate GPU passes
// only during accelerated walking, never during initialisation or UI checks.
import { chromium, devices, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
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
    window.testDrive={T,scene,grounds,u,marataViews,run(){
      const results=[]
      for (let [i,v] of marataViews.entries())for(let reverse of [false,true]){
        teleport(marataStart+i)
        let path=reverse?[...v[7]].reverse():v[7]
        const [X,Z]=path.at(-1)
        if(reverse){[x,z]=path[0];floorY=grounds.height(x,z,0)}
        walk(1)
        if(reverse)route=path.slice(1)
        window.fastWalk=true
        let n=0,step=0,prev=floorY
        while(auto&&++n<5200){
          render(then+50)
          step=Math.max(step,Math.abs(floorY-prev))
          prev=floorY
        }
        results.push([v[0],reverse,n,step,Math.hypot(x-X,z-Z)])
        window.fastWalk=false
      }
      then=performance.now()
      return results
    }}
    `
    await r.fulfill({ response, body })
  })
  await p.goto(base + '/?place=marata-gate&time=13:00&speed=0')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 60000 })
  await p.waitForFunction(() => !!window.testDrive)
  const press = id => wk ? p.tap(id) : p.click(id)
  await press('#place')
  await press('#toRoad')
  await p.selectOption('#subArea', { label: '마라타 거리와 두짓타니' })
  assert.equal(
    await p.locator('#destinations button:visible').count(),
    await p.evaluate(() => window.testDrive.marataViews.length),
  )
  await press('#place')
  const result = await p.evaluate(async () => {
    const { T, grounds, scene, u, run } = window.testDrive
    const { hotelLoop } = await import('./hotel-loop.js')
    const { motorLanes } = await import('./motor-lanes.js')
    const tours = run()
    const bad = []
    let n = 0
    // A valid navigation graph alone cannot catch a solid mesh in a door.
    // Test upward from ankle to head as well as down to the rendered floor.
    const ray = new T.Raycaster()
    const mesh = new T.Mesh(undefined, new T.MeshBasicMaterial({ side: T.DoubleSide }))
    if (!mobile()) await u.stream.fullDetail()
    function mobile() {
      return document.querySelector('#world').dataset.lite === 'true'
    }
    scene.updateMatrixWorld()
    const blocks = []
    scene.traverse((o) => {
      if (!o.isInstancedMesh || o.material.transparent || !o.instanceMatrix?.array || o.packed) return
      const g = o.geometry
      if (!g.boundingBox) g.computeBoundingBox()
      const m = new T.Matrix4()
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m)
        m.premultiply(o.matrixWorld)
        const box = g.boundingBox.clone().applyMatrix4(m)
        if (o.userData.movingVehicle || box.max.x < 87 || box.max.z < 84 || box.max.y < 3 || box.min.y > 12)
          continue
        blocks.push({ g, m: m.clone(), box })
      }
    })
    const { survey } = await import('./site-grid.js')
    function check(a, b, y, key, walk = false) {
      const [x, z] = survey(a, b)
      const [X, Z] = [x.toFixed(2), z.toFixed(2)]
      if (walk && (!grounds.allowed(a, b, a, b, false, 0) || !grounds.explorable(a, b, 0, a, b)))
        bad.push([key, 'blocked', X, Z])
      let floor = false
      n++
      for (const { g, m, box } of blocks) {
        if (
          x < box.min.x ||
          x > box.max.x ||
          z < box.min.z ||
          z > box.max.z ||
          box.max.y < y - 0.17 ||
          box.min.y > y + 1.8
        )
          continue
        mesh.geometry = g
        mesh.matrixWorld.copy(m)
        ray.ray.origin.set(x, y + 0.18, z)
        ray.ray.direction.set(0, -1, 0)
        ray.far = 0.35
        if (!floor && ray.intersectObject(mesh, false).length) floor = true
        if (box.max.y <= y + 0.19) continue
        ray.ray.direction.set(0, 1, 0)
        ray.far = 1.62
        if (ray.intersectObject(mesh, false).length) {
          bad.push([key, 'obstruction', X, Z, ...m.elements.slice(12, 15).map((v) => +v.toFixed(2))])
          return
        }
      }
      if (!floor) bad.push([key, 'missing slab', X, Z, +y.toFixed(3)])
    }
    for (const v of window.testDrive.marataViews) {
      const path = v[7]
      for (let i = 1; i < path.length; i++) {
        const [x, z] = path[i - 1],
          [X, Z] = path[i],
          count = Math.ceil(Math.hypot(X - x, Z - z) / 0.25)
        for (let j = 0; j < count; j++) {
          const a = x + ((X - x) * j) / count,
            b = z + ((Z - z) * j) / count
          if (a > 158) check(a, b, grounds.height(a, b, 0), v[0], true)
        }
      }
    }
    const outer = motorLanes()[1],
      loop = hotelLoop(outer)
    for (let s = 0; s < loop.length; s += 0.28) {
      const p = loop.sample(s, {}),
        a = loop.sample(s - 1.3, {}),
        b = loop.sample(s + 1.3, {})
      const yaw = Math.atan2(b.x - a.x, b.z - a.z)
      for (const d of [-0.94, 0, 0.94]) check(p.x + d * Math.cos(yaw), p.z - d * Math.sin(yaw), p.y, 'car')
    }
    let nearest = Infinity,
      stops = 0
    for (let i = 0; i < 9000; i++) {
      outer.step(0.04, i * 0.04)
      loop.step(0.04, i * 0.04)
      for (const v of loop.cars) {
        if (Math.abs(v.s - loop.gate) < 0.05 && v.brake) stops++
        for (const c of outer.cars) nearest = Math.min(nearest, Math.hypot(c.x - v.x, c.z - v.z))
      }
    }
    return {
      tours,
      n,
      bad: bad.slice(0, 12),
      total: bad.length,
      nearest,
      stops,
      laps: loop.cars.map((v) => v.wheel / loop.length),
    }
  })
  console.log(JSON.stringify(result))
  assert.deepEqual(errors, [])
  assert.equal(result.total, 0)
  assert(result.nearest > 5 && result.stops > 300 && result.laps.every((n) => n > 2))
  for (const [, , frames, step, dist] of result.tours) assert(frames < 5200 && step < 0.21 && dist < 0.06)
} finally {
  await browser.close()
}
