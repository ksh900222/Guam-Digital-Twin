// Check the live WebGL tour, including the jump from a paused reference frame.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { arrivalSample, driveRoot } from '../public/drive-arrival.js'
import { survey } from '../public/site-grid.js'
import { bay, bayAngle, pose } from '../public/drive-path.js'
import { sharedView, fromDropoff } from '../public/approach-plan.js'

const base = (process.env.SIMULATOR_URL || 'http://localhost:5000').replace(/\/+$/, '')
const [doorX,doorZ]=bay(15.6,5.9)
let previous
for (let i=0; i<=800; i++) {
  const {x,z,yaw}=arrivalSample(i/20)
  const [X,Z]=survey(x,z)
  const [a,b,h]=pose(i/20)
  const u=(a-doorX)*Math.cos(bayAngle)+(b-doorZ)*Math.sin(bayAngle)
  const v=(b-doorZ)*Math.cos(bayAngle)-(a-doorX)*Math.sin(bayAngle)
  assert(Math.hypot(X-71.5-u,Z-109-v)<1e-6)
  assert(Math.abs(yaw-bayAngle-Math.PI+h*Math.PI/180)<1e-6)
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
  await page.waitForFunction(() => document.querySelector('#stamp').textContent === '18.0초', null, {timeout:90000})
  const link = new URL(await page.locator('#hotel').evaluate(a => a.href))
  assert.equal(link.searchParams.get('place'), 'thani-arrival')
  assert.equal(Number(link.searchParams.get('t')), 18)
  link.searchParams.set('auto', '0')
  await page.route('**/main.js',async r=>{
    const response=await r.fetch()
    const body=(await response.text())+`
    window.driveRayTest=()=>{
      const ray=new T.Raycaster()
      ray.layers.set(4)
      const solid=[]
      entranceSite.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)solid.push(o)})
      const visible=hit=>{
        const mat=hit.object.material
        const planes=mat.clippingPlanes
        if(!planes)return true
        const clips=p=>p.distanceToPoint(hit.point)<0
        return !(mat.clipIntersection ? planes.every(clips) : planes.some(clips))
      }
      // Between the last bridge rib and the exit beam the driver used to
      // see sky through the roof at 17 s. Probe between beams, not on them.
      const roofGrid = new T.Matrix4().fromArray(${JSON.stringify(driveRoot.elements)})
      const floor = grounds.height(71.5,109,0)
      const up = new T.Vector3(0,1,0)
      ray.far = 3.4
      for (const x of [-52.8,-53.6,-54.8,-55.7,-56.5]) {
        for (const z of [-.5,1,2.5,3.75]) {
          ray.set(new T.Vector3(x, floor+1.46, z).applyMatrix4(roofGrid), up)
          const roof = ray.intersectObjects(solid,false).find(visible)
          if (!roof || roof.distance < 2.5) throw Error('Missing or low canopy at '+[x,z])
        }
      }
      const A=new T.Vector3(), B=new T.Vector3()
      for(let i=0;i<=80;i++){
        const {x,z}=arrivalSample(i/2)
        const [X,Z]=survey(x,z)
        B.set(X,grounds.height(71.5,109,0)+1.46,Z)
        if(i){
          ray.set(A,B.clone().sub(A).normalize())
          ray.far=A.distanceTo(B)
          if(ray.intersectObjects(solid,false).some(visible))throw Error('Car crossed a solid at '+i/2)
        }
        A.copy(B)
      }
    }`
    await r.fulfill({response,body})
  })
  await page.goto(link.href)
  await page.evaluate(async () => { window.readArrival = (await import('./main.js')).state })
  await page.waitForFunction(() => document.querySelector('#loading').hidden)
  assert.equal(await page.evaluate(() => readArrival().driveTime), 18)
  await page.evaluate(()=>window.driveRayTest())
  const anchors = new Map([[0,[94.831,-41.587]],[5,[101.989,-11.797]],[18,[67.445,26.542]],
    [26,[50.705,70.566]],[34,[57.79,103.63]],[40,[68.9,102.1]]])
  for (const t of [0, 5, 13, 18, 23, 26, 31, 34, 36, 37.45, 37.5, 38, 40]) {
    const s = await page.locator('#driveTime').evaluate(async (slider, t) => {
      slider.value = t
      slider.dispatchEvent(new Event('input'))
      await new Promise(requestAnimationFrame)
      return readArrival()
    }, t)
    assert.equal(s.driveTime, t)
    assert.equal(s.auto, 0)
    assert(s.joined)
    const { x,z,yaw } = arrivalSample(t)
    const [X,Z] = survey(x,z)
    assert(Math.hypot(s.camera[0]-X, s.camera[2]-Z)<.001)
    assert(Math.abs(s.camera[1]-s.height-1.46)<.001)
    assert(Math.abs(s.yaw-yaw)<.0001)
    if (anchors.has(t)) {
      const [a,b] = anchors.get(t)
      assert(Math.hypot(X-a,Z-b)<.002)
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
