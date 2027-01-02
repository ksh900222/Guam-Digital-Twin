// Exercise the real route controller and camera. Skip intermediate GPU passes
// only during accelerated walking, never during initialisation or UI checks.
import { chromium, devices, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
import { arrivalPass } from '../public/beach-arrival-plan.js'
import { closure, grillPiers, portalPoint, portalSolid } from '../public/rotunda-plan.js'
import { offset, localOffset, survey, planDistance } from '../public/site-grid.js'
import { hotelPass, hotelHeight, well } from '../public/hotel-route.js'
import { approachViews, garageLane, inGarageLane, vehicleView, sharedView } from '../public/approach-plan.js'
const base = (process.env.SIMULATOR_URL || 'http://localhost:5000').replace(/\/+$/, '')
// Sample the left lane, diagonal taxi approach and the outer lane
// behind the cone line independently of the camera path.
for (const [x,z,u,v] of [[131,-15.25,112,-15.25],[126,-17.45,120.65,-21.25],[126,-28.76,110,-28.76]]) {
  for (let j=0;j<=100;j++) {
    const a=x+(u-x)*j/100, b=z+(v-z)*j/100
    assert.equal(arrivalPass(a,b,0,a,b),true,'Blocked lane '+[a,b])
  }
}
assert.equal(closure.length,6)
for(const [x,z] of closure)assert.equal(arrivalPass(x,z,0,x,z),false)
for(const [u] of grillPiers)assert(portalSolid(...portalPoint(u,0)))
for(const d of [0,-1,-2,-3])assert(!portalSolid(...portalPoint(0,d)))
// Getting the hotel endpoints right is insufficient. A shortened
// flight once had 10 cm treads even though both landings lined up.
for (const x of [well.left,well.right]) {
  for (let flight=0; flight<2; flight++) for (let j=0; j<well.steps; j++) {
    const z = well.foot + flight*(well.run+well.rest) + well.run*j/well.steps
    const [u,v]=survey(x,z), [a,b]=survey(x,z+well.run/well.steps)
    assert(Math.abs(a-u)<1e-8 && Math.abs(b-v-.265)<1e-8, 'Stair tread '+[x,j])
  }
}
assert(planDistance(100,2,100,26)>14, 'Taxi approach depth')
for(let z=-117;z<=111;z+=.7) for(let x=48;x<=166;x+=.7){
  assert(Math.abs(localOffset(...survey(x,z))-offset(x,z))<1e-9, 'Site inverse '+[x,z])
}
assert.equal(well.steps,15)
assert(Math.abs(well.head-well.foot-9.15)<1e-8)
// A unit normal keeps both kerbs within the side lot even at tight
// bends. A centreline-only test misses a stretched or folded strip.
for (const section of garageLane) {
  const [x,z] = section(0)
  assert(inGarageLane(x,z))
  assert.equal(hotelHeight(x,z,0,4.17),4.26)
  for(const k of [-3.32,3.32]) {
    const [a,b] = section(k)
    assert(Math.abs(Math.hypot(a-x,b-z)-Math.abs(k)) < 1e-8)
    assert(a>95 && a<162 && b>95 && b<148)
  }
}
// The straight auto walk can miss an exposed side edge of the garage lane.
// Sample across both directions of travel, including the merge at the foot.
for (let x = 96; x < 162; x += 0.1) {
  for (let z = 96; z < 145; z += 0.1) {
    if (!hotelPass(x, z, 0)) continue
    const y = hotelHeight(x, z, 0, 4.17)
    for (const [a, b] of [
      [x + 0.1, z],
      [x, z + 0.1],
    ]) {
      if (hotelPass(a, b, 0))
        assert(Math.abs(hotelHeight(a, b, 0, 4.17) - y) < 0.12, 'Driveway edge at ' + x + ',' + z)
    }
  }
}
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
      for(const [i,view] of [...approachViews,vehicleView,sharedView].entries()){
        teleport(view===vehicleView ? driveStart : view===sharedView ? sharedStart : approachStart+i)
        const [key,,a,b,,,,points]=view
        const [X,Z]=view===vehicleView ? sharedView[7].at(-1) : points.at(-1)
        const start=state()
        walk(1)
        window.fastWalk=true
        let n=0,step=0,prev=start.height,driven=0
        while(auto && ++n<3600){
          if(riding)driven++
          render(then+65)
          step=Math.max(step,Math.abs(floorY-prev))
          prev=floorY
        }
        results.push([key,n,step,Math.hypot(x-X,z-Z),Math.hypot(a-start.x,b-start.z),driven])
        window.fastWalk=false
      }
      then=performance.now()
      return results
    }
    // Offset the camera path in world metres. A local x shift alone can
    // miss the edge of the lane where the two hotel grids merge.
    window.driveClearance=()=>{
      const path=vehicleView[7]
      for(let i=1;i<path.length;i++){
        const [a,b]=path[i-1], [c,d]=path[i]
        const [A,B]=survey(a,b), [C,D]=survey(c,d)
        const length=Math.hypot(C-A,D-B)
        const n=Math.ceil(length*10)
        for(let j=0;j<=n;j++){
          const X=A+(C-A)*j/n, Z=B+(D-B)*j/n
          // Check both sides of a 1.84 m body, including a 1.05 m lateral offset.
          for(const side of [-1.97,-1.05,-.92,0,.92,1.05,1.97]){
            const u=X+side*(D-B)/length,v=Z-side*(C-A)/length
            const [x,z]=planPoint(u,v)
            if(!(onApproach(x,z,0) ? streetPass(x,z) : grounds.allowed(x,z,x,z,false,0)))throw Error('Vehicle blocked '+[i,x,z,side])
          }
        }
      }
    }
    window.traceCourt=()=>{
      teleport(sharedStart)
      window.fastWalk=true
      const points=sharedView[7]
      let checkedRoof=false
      window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
      for(const [a,b] of points.slice(1).concat(points.slice(0,-1).reverse())){
        let tries=0
        while(planDistance(x,z,a,b)>.036){
          yaw=bearing(x,z,a-x,b-z)
          render(then+34)
          if(level || ++tries>700)throw Error('Ground crossing blocked '+[x,z,level,a,b])
        }
        if(!checkedRoof && planDistance(x,z,...points[22])<.15){
          const heading=yaw
          aerial(true)
          const [X,Z]=survey(x,z)
          if(Math.hypot(overhead.position.x-X,overhead.position.z-Z)>12 ||
             pitch!==-Math.PI/2) throw Error('Lost the bridge on switching to aerial view')
          aerial(false)
          if(yaw!==heading)throw Error('Lost the walking heading')
          checkedRoof=true
          window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
        }
      }
      if(!checkedRoof)throw Error('Shared walk missed the bridge')
      window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
      window.fastWalk=false
      then=performance.now()
      return planDistance(x,z,...points[0])
    }
    // Start on the actual car lane. Approach the open foot, ascend
    // both flights and descend back to the same apron without teleporting.
    window.stairFromRoad=()=>{
      startArrival(17,false)
      window.fastWalk=true
      runArrival(0)
      walkFromCar()
      const mid=(well.left+well.right)/2
      const door=stairExit(mid,well.foot-.56), top=[mid,well.head+.36]
      const start=[x,z]
      setPace(1)
      keys.add('KeyW')
      const floors=[]
      let tries=0
      function step(){
        const last=placement()
        render(then+32)
        const now=placement()
        if(Math.abs(now.height-last.height)>.16 ||
           Math.hypot(now.site[0]-last.site[0],now.site[1]-last.site[1])>.095 || ++tries>1800)
          throw Error('Stair discontinuity at '+[x,z,level,onStair,tries,JSON.stringify(last),JSON.stringify(now)])
      }
      function go([a,b]){
        while(planDistance(x,z,a,b)>.04){
          yaw=bearing(x,z,a-x,b-z)
          step()
        }
        floors.push(level)
      }
      go(door)
      yaw=Math.PI+stairTurn
      while(!onStair)step()
      go(top)
      yaw=0
      while(level||onStair)step()
      go(door)
      go(start)
      keys.delete('KeyW')
      window.fastWalk=false
      then=performance.now()
      return floors
    }
    window.read=state
    window.pass=(x,z,wade)=>grounds.allowed(x,z,x,z,wade,0)
    `
    await r.fulfill({ response, body })
  })
  await p.goto(base + '/')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 55000 })
  const toggleAerial = () => wk ? p.tap('#aerial') : p.click('#aerial')
  await toggleAerial()
  assert(await p.evaluate(() => window.read().overhead))
  await toggleAerial()
  assert.deepEqual(
    await p.evaluate(() => [
      pass(87.41, 105, false),
      pass(104, 92.6, false),
      pass(104, 97, false),
      pass(104, 89, false),
      pass(127, 105.5, false),
      pass(159, 97, false),
      pass(199, 97, false),
      pass(73, 105.62, false),
    ]),
    [true, false, true, true, false, true, true, false],
  )
  assert.equal(await p.locator('button').filter({ hasText: '코끼리 조형물' }).count(), 1)
  const results = await p.evaluate(() => window.runTours())
  console.table(results)
  assert.equal(results.length, approachViews.length + 2)
  assert.equal(results.at(-2)[0], vehicleView[0])
  assert(Math.abs(results.at(-2)[5]*.065-40)<1.5, 'G drive duration')
  assert.equal(results.at(-1)[0], sharedView[0])
  assert(await p.evaluate(()=>window.traceCourt())<.05)
  await p.evaluate(() => window.driveClearance())
  assert.deepEqual(await p.evaluate(()=>window.stairFromRoad()), [0,1,0,0])
  for (const [name, steps, rise, delta, start] of results) {
    assert(steps > 5 && steps < 3600 && rise < 0.21 && delta < 0.01 && start < 0.01, name)
  }
  assert.deepEqual(errors, [])
  console.log(wk ? 'WebKit phone' : 'Chrome', 'Thani entrance, road, G garage, aerial view passed')
} finally {
  await browser.close()
}
