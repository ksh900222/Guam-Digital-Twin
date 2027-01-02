// Exercise the real route controller and camera. Skip intermediate GPU passes
// only during accelerated walking, never during initialisation or UI checks.
import { chromium, devices, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
import { motorLanes } from '../public/motor-lanes.js'
import { outside } from '../public/street-plan.js'
import { avenueViews, south, station, streetSignals, roadSeats, curveAt } from '../public/route14-plan.js'
import { inBed } from '../public/boulevard-plan.js'
import { drumDoors } from '../public/beach-arrival-plan.js'
import { courtOpening, courtHall, courtWalk, courtObstacle, courtCenter, rotunda, pillars, pots, portalPoint, portalSolid } from '../public/rotunda-plan.js'
import { southPath } from '../public/south-walk-plan.js'
import { planPoint, survey, localOffset, offset, planDistance } from '../public/site-grid.js'

// A seemingly small seam at the edge of the forecourt once stretched
// five metres of pavement to sixty. Check both across and along the road.
for (const [x,z,a,b] of [
  [81.5,-45,109,-11.25],[87,-25,91,-25],[87,-25,87,-21],[91,-25,87,-21],
  [142,-12,152,-7],[153,-23,158,-23],[142.25,-26.5,172.05,-21],[155.75,-11.24,155.75,-17.73],[160,-44,160,-7]]) {
  assert(Math.abs(planDistance(x,z,a,b)-Math.hypot(x-a,z-b))<1e-6)
}
// The actual intermediate waypoints must use the same translation
// as the centre of the portico, including on the reverse walk.
const [cx,cz] = survey(142.25,-26.5)
for (const [x,z] of courtWalk) {
  const [u,v] = survey(x,z)
  assert(Math.hypot(u-cx-x+142.25,v-cz-z-26.5)<1e-6, 'Portico shear at '+[x,z])
}
// Approach every pier from both sides in site metres. The eighth bay
// previously landed in the lower hall mask and admitted a walker.
for (const [x,z] of [...pillars,...pots]) {
  const u=courtCenter[0]+x-rotunda.x, v=courtCenter[1]+z-rotunda.z
  for(const [a,b] of [[0,0],[.12,.42],[.12,-.42],[-.34,0],[.34,0]])
    assert(courtObstacle(...planPoint(u+a,v+b)), 'Missing portico obstacle at '+[u,v])
}
for(const [x,z] of courtWalk)assert(!courtObstacle(x,z),'Portico passage blocked')
for (const [x,z] of [...courtHall,[137.31,-2.36],[140.50,-9],[140.80,-9]]) {
  const [a,b]=courtHall[0], [u,v]=survey(a,b), [X,Z]=survey(x,z)
  assert(Math.hypot(X-u-x+a,Z-v-z+b)<1e-6,'Aquarium shear at '+[x,z])
}
// Detectors, fixed sidelights and moving leaves share the rendered frame.
for (const {x,z,c,s} of drumDoors) {
  const u=courtCenter[0]+x-rotunda.x, v=courtCenter[1]+z-rotunda.z
  for (const side of [-1,1]) {
    assert(courtObstacle(...planPoint(u+side*s*1.05,v-side*c*1.05)))
    for(let i=0;i<=12;i++){
      const p=planPoint(u+side*c*i/10,v+side*s*i/10)
      assert(courtOpening(...p) && !courtObstacle(...p),'Closed sliding door at '+p)
    }
  }
}
for (const t of [25.9,38,50.6,195,198,253]) {
  const centre = s => survey(...station(south,0,s))
  const [x,z] = centre(t-.1), [u,v] = centre(t), [a,b] = centre(t+.1)
  assert(Math.cos(Math.atan2(v-z,u-x)-Math.atan2(b-v,a-u))>Math.cos(Math.PI/180), 'Hard corner at '+t)
}
// Check both portal piers, the return walk and the gap in the verge.
for (const u of [-3.82,3.82]) assert(portalSolid(...portalPoint(u,0)))
assert(!portalSolid(...portalPoint(0,-2)))
assert(portalSolid(...portalPoint(0,-3.8)))
for (let i=1; i<=5; i++) {
  const [x,z]=southPath[i-1], [a,b]=southPath[i]
  for (let j=0; j<=50; j++) assert(!portalSolid(x+(a-x)*j/50,z+(b-z)*j/50))
}
assert(inBed(161.97,-26) && inBed(161.97,-39) && !inBed(161.97,-31.86))
for (let x=42; x<380; x+=1.7) for (let z=-320; z<290; z+=1.3) {
  assert(Math.abs(localOffset(...survey(x,z))-offset(x,z))<1e-8)
}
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
      for(const [i,back] of avenueViews.flatMap(([id],i)=>['r14-thani','r14-abc-thani','r14-abc-hyatt','r14-coast','r14-shops','r14-hyatt','r14-resort','r14-pika','r14-terrace','r14-plaza','r14-coffee','r14-jp'].includes(id)?[[i,false],[i,true]]:[[i,false]])){
        teleport(avenueStart+i)
        const [key,,,,,,,original]=avenueViews[i]
        const points=back?[...original].reverse():original
        const [a,b]=points[0]
        if(back){ x=a;z=b;floorY=grounds.height(x,z,level) }
        const [X,Z]=points.at(-1)
        const start=state()
        walk(1)
        if(back)route=points.slice(1)
        window.fastWalk=true
        let n=0,step=0,prev=start.height,passedBay=false,passedDoor=false
        const toG=key==='r14-thani'||key==='r14-abc-thani'
        while(auto && ++n<16000){
          render(then+65)
          if(toG){
            if(level!==0 || x>226.1 || floorY>4.4) throw Error(key+' left ground approach')
            if(Math.abs(x-103.5)<.2 && z>86 && z<91.5) passedBay=true
            if(Math.abs(z-109)<.2 && Math.abs(x-71.5)<.86) passedDoor=true
          }
          step=Math.max(step,Math.abs(floorY-prev))
          prev=floorY
        }
        if(toG && !(passedBay && passedDoor)) throw Error(key+' missed G entry')
        if(toG && !back && Math.hypot(x-lobbyEsc.x-.72,z-119.65)>.02) throw Error(key+' missed up escalator')
        results.push([key+(back?'-back':''),n,step,Math.hypot(x-X,z-Z),Math.hypot(a-start.x,b-start.z)])
        window.fastWalk=false
      }
      then=performance.now()
      return results
    }
    window.pavement={T,scene,grounds,avenueViews,entranceSite}
    window.read=state
    window.pass=(x,z,wade,level=0)=>grounds.allowed(x,z,x,z,wade,level)
    `
    await r.fulfill({ response, body })
  })
  await p.goto(base + '/?place=r14-jp&time=13:00&speed=0')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 55000 })
  // Palm crowns either belong to the approach or to the boulevard as a
  // whole. Reject leftover tips even when they appear above the camera.
  const roadside = await p.evaluate(async () => {
    const { scene, T, grounds } = window.pavement
    const { inParcel } = await import('./drive-grid.js')
    const m = new T.Matrix4()
    const crowns = new Map()
    let orphaned = 0
    scene.updateMatrixWorld()
    scene.traverse(o => {
      if (!o.isInstancedMesh || !o.instanceMatrix?.array) return
      const blade = grounds.driveAssets.blades.includes(o.geometry)
      // Foxtails have 288 four-vertex leaflets and 25 pairs along the stem.
      if (!blade && o.geometry.attributes.position.count !== 288 * 4 + 25 * 2) return
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m)
        m.premultiply(o.matrixWorld)
        const [x,y,z] = m.elements.slice(12,15)
        if (x < 137 || x > 155 || y < 7 || z < 16 || z > 53 || !inParcel(x,z)) continue
        if (!blade || o.material.customProgramCacheKey().endsWith('-approach')) orphaned++
        else crowns.set(x, (crowns.get(x) || 0) + 1)
      }
    })
    return { orphaned, crowns: [...crowns.values()] }
  })
  assert.deepEqual(roadside, { orphaned: 0, crowns: [15,15] })
  // Keep Guam time frozen. Traffic must still advance in the actual WebGL batches.
  // Visible batches can be empty for a frame during the proxy handover.
  // Poll the same mesh instead of comparing two independent timeouts.
  await p.waitForFunction(
    () => {
      const starts = (window.vehicleOrigins ??= new WeakMap())
      return window.pavement.scene.children.some((m) => {
        if (!m.userData.movingVehicle || !m.visible || !m.geometry.attributes.motion || !m.count) return false
        const z = m.instanceMatrix.array[14]
        if (!starts.has(m)) starts.set(m, z)
        return Math.abs(z - starts.get(m)) > 0.1
      })
    },
    null,
    { timeout: 15000 },
  )
  const press = selector => wk ? p.tap(selector) : p.click(selector)
  await press('#aerial')
  assert(await p.evaluate(() => window.read().overhead))
  await press('#aerial')
  await press('#place')
  const count = () => p.locator('#destinations button:visible').count()
  assert.equal(await count(), 15)
  await press('#toRoad')
  assert((await count()) >= avenueViews.length)
  await p.selectOption('#subArea', { label: '큰길 주요 지점' })
  assert.equal(await count(), avenueViews.length)
  await p.selectOption('#subArea', { label: '북관 교차로' })
  assert.equal(await count(), 15)
  await p.fill('#findPlace', '타이 누들')
  // Street approach, dining room approach and interior all match.
  assert.equal(await count(), 3)
  await p.press('#findPlace', 'Enter')
  assert(Math.abs((await p.evaluate(() => window.read())).x - avenueViews[5][2]) < 0.01)
  await press('#place')
  await press('#allPlaces')
  assert.equal(await count(), await p.locator('[data-place], #arrivalTour').count())
  await press('#place')
  const open = [
    // The old parked cars must no longer block the carriageways.
    curveAt(31, -3.55),
    [166.35, -35],
    [178.73, -20],
    [165.14, -82],
    station(south, 4, 84),
    station(south, -5, 123),
    station(south, 6, 210),
    // The North arcade doors lead directly to the new through sidewalk.
    ...Array.from({ length: 148 }, (_, i) => [...outside(0.23, 1.45 + i / 10), 1]),
    ...Array.from({ length: 35 }, (_, i) => curveAt(8.6, i * 0.6 - 10)),
    ...Array.from({ length: 120 }, (_, i) => station(south, -14.32, 68.7 + i / 10)),
    ...Array.from({ length: 100 }, (_, i) => station(south, -16.6, 81 + i / 10)),
    ...Array.from({ length: 72 }, (_, i) => [219 + i * 0.1, 102 - (13 + i * 0.1) * 0.3 - 4.51]),
  ]
  // Test the full asphalt separately from both sidewalks. At the South
  // arcade a stale fence used to extend across both seaward lanes.
  for (const lane of motorLanes()) {
    for (let s = 0; s < lane.length; s += 0.25) {
      const { x, z } = lane.sample(s, {})
      open.push([x, z])
    }
  }
  const blocked = [
    curveAt(21, 0),
    [157.4, -91],
    [183.41, -24],
    ...roadSeats.map((t) => station(south, -14.01, t)),
    station(south, -14.8, 160),
    station(south, -14.67, 220.23),
  ]
  // A pole belongs on the pavement just outside the zebra crossing.
  for (const [r, t] of streetSignals) {
    for (const side of [-1, 1]) {
      blocked.push(station(r, side * (r.half + 0.5), t + side * 3.25))
      open.push(station(r, side * (r.half + 0.5), t))
    }
  }
  for (const t of [132, 146, 160, 218, 237, 267]) open.push(station(south, -12, t))
  assert.deepEqual(
    await p.evaluate(
      ([open, blocked]) => [
        open.filter(([x, z, level]) => !pass(x, z, false, level)),
        blocked.filter(([x, z]) => pass(x, z, false)),
      ],
      [open, blocked],
    ),
    [[], []],
  )
  // The collision plane can be clear even when the DEM covers the road.
  // Cast against the rendered terrain at both kerbs and on the centreline.
  const clearance = await p.evaluate(async () => {
    const { T, scene } = window.pavement
    const { feeder, feederHeight } = await import('./approach-plan.js')
    const { survey } = await import('./site-grid.js')
    const terrain = scene.getObjectByName('inland-terrain')
    const ray = new T.Raycaster()
    ray.ray.direction.set(0, -1, 0)
    let min = Infinity
    for (let x = 162; x <= 226; x += 2) {
      for (const d of [-4.51, 0, 4.51]) {
        const [X,Z] = survey(x,feeder(x)+d)
        ray.ray.origin.set(X, 40, Z)
        const [hit] = ray.intersectObject(terrain, false)
        if (!hit) throw Error('Missing terrain sample at ' + [x,d])
        min = Math.min(min, 4.26 + feederHeight(x) - hit.point.y)
      }
    }
    return min
  })
  console.log('Minimum clearance above terrain on the Dusit feeder', clearance)
  assert(clearance > 0)
  // Navigation can pass over a missing slab. Independently ray-test the
  // actual opaque instances, including both sides of each station break.
  const counts = await p.evaluate(async () => {
    const { survey } = await import('./site-grid.js')
    const { T, scene, grounds, avenueViews, entranceSite } = window.pavement
    const { onApproach } = await import('./drive-grid.js')
    const exterior=new Set()
    entranceSite.site.traverse(o=>exterior.add(o))
    const mesh = new T.Mesh(undefined, new T.MeshBasicMaterial({ side: T.DoubleSide }))
    const ray = new T.Raycaster()
    ray.ray.direction.set(0, -1, 0)
    ray.far = 0.4
    const slabs = []
    scene.updateMatrixWorld()
    scene.traverse((o) => {
      if (exterior.has(o) && o.isMesh && !o.isInstancedMesh && !o.material.transparent) {
        const g=o.geometry
        if(!g.boundingBox)g.computeBoundingBox()
        slabs.push({box:g.boundingBox.clone().applyMatrix4(o.matrixWorld),g,m:o.matrixWorld,filmed:true})
      }
      if (!o.isInstancedMesh || !o.instanceMatrix?.array || o.material.transparent) return
      const g = o.geometry
      if (!g.boundingBox) g.computeBoundingBox()
      for (let i = 0; i < o.count; i++) {
        const m = new T.Matrix4()
        o.getMatrixAt(i, m)
        m.premultiply(o.matrixWorld)
        const box = g.boundingBox.clone().applyMatrix4(m)
        if (box.max.x < 126 || box.max.y < 3 || box.min.y > 21) continue
        if (box.max.x - box.min.x < .001 || box.max.z - box.min.z < .001) continue
        slabs.push({ box, g, m, filmed:exterior.has(o) })
      }
    })
    const supported = (u, v) => {
      const inside=onApproach(u,v,0)
      const y = inside ? entranceSite.floor : grounds.height(u, v, 0)
      const [x,z] = survey(u,v)
      ray.ray.origin.set(x, y + 0.2, z)
      for (const { box, g, m, filmed } of slabs) {
        if(filmed!==inside)continue
        if (
          x < box.min.x ||
          x > box.max.x ||
          z < box.min.z ||
          z > box.max.z ||
          y + 0.2 < box.min.y ||
          y - 0.2 > box.max.y
        )
          continue
        mesh.geometry = g
        mesh.matrixWorld.copy(m)
        if (ray.intersectObject(mesh, false).length) return true
      }
      return false
    }
    return avenueViews
      .filter(([key]) =>
        ['r14-coast', 'r14-shops', 'r14-hyatt', 'r14-pika', 'r14-terrace', 'r14-plaza', 'r14-coffee', 'r14-jp'].includes(
          key,
        ),
      )
      .map(([key, , , , , , , path]) => {
        let samples = 0
        for (let i = 1; i < path.length; i++) {
          const [x, z] = path[i - 1],
            [a, b] = path[i]
          if (key === 'r14-hyatt' && a < 171) break
          const n = Math.ceil(Math.hypot(a - x, b - z) / 0.23)
          for (let j = 0; j < n; j++) {
            const u = x + ((a - x) * j) / n,
              v = z + ((b - z) * j) / n
            if (!supported(u, v)) throw Error('Missing pavement ' + [key, u, v])
            samples++
          }
        }
        return [key, samples]
      })
  })
  console.log('Supported pavement samples', counts)
  const results = await p.evaluate(() => window.runTours())
  assert.equal(results.length, avenueViews.length + 12)
  console.table(results)
  for (const [name, steps, rise, delta, start] of results) {
    assert(steps > 5 && steps < 16000 && rise < 0.21 && delta < 0.01 && start < 0.01, name)
  }
  assert.deepEqual(errors, [])
  console.log(wk ? 'WebKit phone' : 'Chrome', 'Route 14, district tabs, search and aerial view passed')
} finally {
  await browser.close()
}
