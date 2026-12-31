// Exercise the real route controller and camera. Skip intermediate GPU passes
// only during accelerated walking, never during initialisation or UI checks.
import { chromium, devices, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
import { arrivalPass } from '../public/beach-arrival-plan.js'
import { rotunda, closure, grillPiers, portalPoint, portalSolid } from '../public/rotunda-plan.js'
import { offset, localOffset, survey, planDistance } from '../public/site-grid.js'
import { hotelPass, hotelHeight, crossing, drivePoint, well } from '../public/hotel-route.js'
import { approachViews, vehicleView, sharedView, parkingAxis, monument, stopPier } from '../public/approach-plan.js'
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
// Compare like landmarks. Way 831548022 ends on the upper landing.
// The G door below it and the indoor escalator are distinct endpoints.
const hub = [rotunda.x,rotunda.z]
// Use the exit from the covered bend, not a waypoint index.
const corner = sharedView[7].find(([,z]) => z >= -3.4)
const landing = drivePoint(crossing.door,crossing.axis)
for(const [a,b,observed] of [[hub,corner,45.35],[corner,landing,63.09],[hub,landing,93.61]]){
  assert(Math.abs(planDistance(...a,...b)-observed)<3, 'Hotel registration '+[a,b])
}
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
// The straight auto walk can miss an exposed side edge of the incline.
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
          const [X,Z]=survey(a+(c-a)*j/n,b+(d-b)*j/n)
          for(const side of [-1.05,0,1.05]){
            const u=X+side*(D-B)/length,v=Z-side*(C-A)/length
            const t=localOffset(u,v),x=u-deltaX*t,z=v-deltaZ*t
            if(!grounds.allowed(x,z,x,z,false,0))throw Error('Vehicle blocked '+[i,x,z,side])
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
        if(!checkedRoof && x>112 && x<119 && z<0){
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
      const door=[mid,well.landing-2.5], top=[mid,well.head+.82]
      const start=[x,z]
      setPace(1)
      keys.add('KeyW')
      const floors=[]
      for(const [a,b] of [door,top,door,start]){
        let tries=0
        while(planDistance(x,z,a,b)>.04){
          yaw=bearing(x,z,a-x,b-z)
          const last=grounds.height(x,z,level)
          render(then+32)
          if(Math.abs(grounds.height(x,z,level)-last)>.09 || ++tries>550)
            throw Error('Stair discontinuity at '+[x,z,level,a,b])
        }
        floors.push(level)
      }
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
  // The car must finish facing along the G curb, not turn up the
  // pedestrian branch or stop before the near corner of the van.
  const [lastX,lastZ] = vehicleView[7].at(-1)
  const [previousX,previousZ] = vehicleView[7].at(-2)
  const [vanX,vanZ] = drivePoint(...crossing.van)
  assert(lastX>=vanX && lastX>previousX && Math.abs(lastZ-previousZ)<.06, 'G curb heading')
  assert(vanZ-lastZ>2.44, 'G shuttle clearance')
  const [queueX,queueZ] = drivePoint(...crossing.queue)
  assert(!hotelPass(queueX,queueZ,0) && queueX-lastX>4, 'Stop clear of the waiting shuttle')
  assert(Math.abs(queueZ-lastZ)<.5, 'Queue follows the through lane')
  await p.evaluate(() => window.driveClearance())
  const results = await p.evaluate(() => window.runTours())
  assert.equal(results.length, approachViews.length + 2)
  assert.equal(results.at(-2)[0], vehicleView[0])
  // Compare the continuous tour to the 09:34–10:14 clip at default pace.
  assert(Math.abs((results.at(-2)[1]-1)*.065-40)<1.5, 'G drive duration')
  assert.equal(results.at(-1)[0], sharedView[0])
  // G swings out on the garden side while the parking lane stays
  // inland. Both sides of the load-bearing pier must be traversable.
  for (const [x,z] of [[94,40],[112,40],[103,28.5],[103,56],[103,49.7],[108,56.7],[108,63],[116.43,42]])
    assert(hotelPass(x,z,0), 'Open driveway '+[x,z])
  for (const [x,z] of [[103,35.3],[98.55,37.5],[96.8,36],[108,59.6],[92,64],[109,51.8],[116.43,38.2]])
    assert(!hotelPass(x,z,0), 'Solid court object '+[x,z])
  // The through lane is on the pool side of the slatted return.
  // The taxi and stair must not obstruct it or become walkable.
  for (const [a,b] of [[112.6,32.3],drivePoint(...crossing.jeep),[103.5,15.9],[98,37]])
    assert(!hotelPass(a,b,0), 'Taxi, stair or garden '+[a,b])
  for (const [a,b] of [[99.87,22.73],[97.74,12.54],[94.12,18.67],[91.4,26.8],[90.85,34]])
    assert(hotelPass(a,b,0), 'Open terrace court '+[a,b])
  // Pass seaward of the elephant and enter G with the bridge ahead.
  const route = sharedView[7]
  const taxiRow=route.findIndex(([,z])=>z>=22)
  assert(taxiRow>0 && route[taxiRow][0]<94, 'Through lane must skirt taxi bay')
  const fork = route.findIndex(([x,z]) => x<96 && Math.abs(z-parkingAxis(100))<2)
  const turn = route.findIndex(([x,z]) => z>=monument[1] && x<monument[0]-5)
  const bay = route.findIndex(([x,z]) => x<66 && z>100)
  assert(fork>0 && turn>fork && bay>turn)
  assert(route.every(([x,z]) => Math.hypot(x-stopPier[0],z-stopPier[1])>12))
  const door = route.findIndex(([x,z]) => z>=108.68 && Math.abs(x-71.5)<.1)
  assert(door>bay && route.slice(bay,door).every(([x],i) => route[bay+i+1][0]>=x))
  assert(hotelPass(64,103.49,0) && hotelPass(64,106.28,0))
  // Check both shoulders through the turn. The final approach to the
  // glass door is a pedestrian path and does not need a vehicle envelope.
  for (let i=fork; i<door && route[i+1][1]<104; i++) {
    const [x,z]=route[i], dx=route[i+1][0]-x, dz=route[i+1][1]-z
    const length=Math.hypot(dx,dz)
    for(const side of [-1.48,1.48]){
      for(let j=0; j<=Math.ceil(length*10); j++){
        const t=j/Math.ceil(length*10)
        assert(hotelPass(x+t*dx+side*dz/length,z+t*dz-side*dx/length,0), 'G driveway clearance '+[i,side,t])
      }
    }
  }
  // Trace the independent first turn from the garden side.
  for (let x = 99; x < 133.6; x += .1)
    assert(hotelPass(x, parkingAxis(x), 0), 'Parking approach ' + x)
  assert(await p.evaluate(() => window.traceCourt()) < .037)
  assert.deepEqual(await p.evaluate(() => [
    pass(104, -4, false), pass(109, 24, false), pass(109, 83, false),
    pass(116.91, 32, false), pass(106, 16, false), pass(114.4, 84, false),
  ]), [true,true,true,false,true,false])
  assert.deepEqual(await p.evaluate(()=>window.stairFromRoad()), [0,1,0,0])
  console.table(results)
  for (const [name, steps, rise, delta, start] of results) {
    assert(steps > 5 && steps < 3600 && rise < 0.21 && delta < 0.01 && start < 0.01, name)
  }
  assert.deepEqual(errors, [])
  console.log(wk ? 'WebKit phone' : 'Chrome', 'Thani entrance, road, upper loop, aerial view passed')
} finally {
  await browser.close()
}
