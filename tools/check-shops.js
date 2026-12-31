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
    window.testShops={T,scene,grounds,u,shopViews,run(){
      const results=[]
      for (let [i,v] of shopViews.entries())for(let reverse of [false,true]){
        teleport(roadShopStart+i)
        let path=reverse?[...v[7]].reverse():v[7]
        const [X,Z]=path.at(-1)
        if(reverse){[x,z]=path[0];floorY=grounds.height(x,z,0)}
        walk(1)
        if(reverse)route=path.slice(1)
        window.fastWalk=true
        let n=0,step=0,prev=floorY
        while(auto&&++n<2000){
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
  await p.goto(base + '/?place=r14-shop-pika&time=13:00&speed=0')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 60000 })
  await p.waitForFunction(() => !!window.testShops)
  await p.click('#place')
  await p.click('#toRoad')
  await p.selectOption('#subArea', { label: '길가 매장과 실내' })
  assert.equal(
    await p.locator('#destinations button:visible').count(),
    await p.evaluate(() => window.testShops.shopViews.length),
  )
  await p.click('#place')
  const result = await p.evaluate(async () => {
    const { T, grounds, scene, u, run } = window.testShops
    const { survey, localOffset, deltaX, deltaZ } = await import('./site-grid.js')
    const { shops } = await import('./shop-plan.js')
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
        if (box.max.x < 108 || box.max.y < 3 || box.min.y > 24) continue
        blocks.push({ g, m: m.clone(), box })
      }
    })
    for (const q of shops) {
      // Navigation is in plan metres. Rendered bounds and rays use the surveyed grid.
      const [cx, cz] = survey(q.site.x, q.site.z)
      const nearby = blocks.filter(
        ({ box }) =>
          box.max.x > cx - 24 &&
          box.min.x < cx + 24 &&
          box.max.z > cz - 24 &&
          box.min.z < cz + 24,
      )
      let a = q.path[0]
      const solid = [[q.left + 0.44, q.front], [q.door, q.back + 0.14], ...q.fixtures.map((f) => [f.x, f.z])]
      if (q.takeout) solid.push([q.door, q.front - 0.6])
      for (const [i, j] of solid) {
        const [x, z] = q.site.at(i, j)
        if (grounds.allowed(x, z, x, z, false, 0) || grounds.explorable(x, z, 0, x, z))
          bad.push([q.id, 'passable fixture', i, j])
      }
      function check(A, B) {
        const [u, v] = q.site.at(A, B),
          [x, z] = survey(u, v),
          y = grounds.height(u, v, 0)
        if (!grounds.allowed(u, v, u, v, false, 0) || !grounds.explorable(u, v, 0, u, v)) return 'blocked'
        let support = false
        const hits = []
        for (const { g, m, box } of nearby) {
          if (
            x < box.min.x ||
            x > box.max.x ||
            z < box.min.z ||
            z > box.max.z ||
            box.max.y < y - 0.19 ||
            box.min.y > y + 1.9
          )
            continue
          mesh.geometry = g
          mesh.matrixWorld.copy(m)
          ray.ray.origin.set(x, y + 0.196, z)
          ray.ray.direction.set(0, -1, 0)
          ray.far = 0.39
          hits.length = 0
          mesh.raycast(ray, hits)
          support ||= hits.length > 0
          if (box.max.y < y + 0.21) continue
          ray.ray.direction.set(0, 1, 0)
          ray.far = 1.68
          hits.length = 0
          mesh.raycast(ray, hits)
          if (hits.length) {
            const e = m.elements
            const shift = localOffset(e[12], e[14])
            return [
              'obstruction',
              ...q.site.local(e[12] - shift * deltaX, e[14] - shift * deltaZ),
              e[13] - q.site.y,
              ...new T.Vector3().setFromMatrixScale(m).toArray(),
            ].map((t) => (typeof t === 'number' ? +t.toFixed(3) : t))
          }
        }
        if (!support) return 'missing floor'
      }
      if (!mobile()) {
        // Probe walkable clearances off the centre line as well. This
        // detects neighbouring proxy blocks and vegetation inside rooms.
        for (let x = q.left + 0.33; x < q.right - 0.3; x += 0.22)
          for (let z = q.back + 0.33; z < q.front - 0.2; z += 0.22) {
            const h = check(x, z)
            if (h && h !== 'blocked' && bad.length < 20) bad.push([q.id, x, z, h])
          }
      }
      for (const b of q.path.slice(1)) {
        const count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.09)
        for (let i = 0; i <= count; i++) {
          const x = a[0] + ((b[0] - a[0]) * i) / count,
            z = a[1] + ((b[1] - a[1]) * i) / count
          const failure = check(x, z)
          n++
          if (failure) {
            bad.push([q.id, +x.toFixed(3), +z.toFixed(3), failure])
            break
          }
        }
        a = b
      }
    }
    return { tours, bad, n }
  })
  console.log(
    JSON.stringify({
      failed: result.tours.filter(
        ([, , steps, rise, error]) => steps < 1 || steps >= 2000 || rise > 0.21 || error > 0.01,
      ),
      bad: result.bad,
      samples: result.n,
      tours: result.tours.length,
      errors,
    }),
  )
  assert.deepEqual(result.bad, [])
  for (const [name, , steps, rise, error] of result.tours)
    assert(steps > 0 && steps < 2000 && rise < 0.21 && error < 0.01, name)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
