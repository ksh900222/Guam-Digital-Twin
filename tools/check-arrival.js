// Check the live WebGL tour, including the jump from a paused reference frame.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { arrivalSample } from '../public/drive-arrival.js'
import { survey } from '../public/site-grid.js'
import { sharedView, fromDropoff } from '../public/approach-plan.js'

const base = (process.env.SIMULATOR_URL || 'http://localhost:5000').replace(/\/+$/, '')
let previous, lastStep
for (let i=0; i<=800; i++) {
  const {x,z,yaw}=arrivalSample(i/20)
  const [X,Z]=survey(x,z)
  if (previous) {
    // The film passes the directory and stair four seconds apart.
    // Enforce the higher transit speed only across that measured span.
    const step=Math.hypot(X-previous.X,Z-previous.Z)
    assert(step < (i>13*20 && i<=17*20 ? .52 : .42))
    // Also reject abrupt speed changes, including at either end of the bend.
    if(lastStep!==undefined)assert(Math.abs(step-lastStep)<.03)
    lastStep=step
    assert(Math.abs(yaw-previous.yaw)<.061)
  }
  previous={X,Z,yaw}
}
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  page.on('request',r=>{
    if(/\/(arrival-site|drive-exterior|skywalk|drive-path)\.js/.test(r.url()))errors.push(r.url())
  })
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
      for(let i=0;i<=800;i++){
        const {x,z}=arrivalSample(i/20)
        if(!grounds.allowed(x,z,x,z,false,0)) throw Error('Off road at '+[i/20,x,z])
      }
      const ray=new T.Raycaster()
      ray.layers.mask=camera.layers.mask
      const solid=[]
      scene.traverseVisible(o=>{if(o.isMesh && !o.material.transparent && !o.packed)solid.push(o)})
      const up=new T.Vector3(0,1,0)
      ray.far=3.4
      // Sample the shared canopy across the seam and along the service wall.
      for(const x of [112,114,116,118,121])for(const z of [-16,-14,-12,-10.5]){
        const [X,Z]=survey(x,z)
        ray.set(new T.Vector3(X,grounds.height(x,z,0)+1.46,Z),up)
        const roof=ray.intersectObjects(solid,false)[0]
        if(!roof || roof.distance<1.65)throw Error('Missing or low canopy at '+[x,z,roof?.distance])
      }
      const A=new T.Vector3(), B=new T.Vector3()
      for(let i=0;i<=80;i++){
        const {x,z}=arrivalSample(i/2)
        const [X,Z]=survey(x,z)
        B.set(X,grounds.height(x,z,0)+1.46,Z)
        if(i){
          ray.set(A,B.clone().sub(A).normalize())
          ray.far=A.distanceTo(B)
          if(ray.intersectObjects(solid,false).length)throw Error('Car crossed a solid at '+i/2)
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
  const anchors = new Map([[0,[164.83,-62]],[5,[164.71,-28]],[13,[135.35,-16.55]],[17,[100.95,-2.5]],
    [18,[97.04425,9.46698]],[26,[72.8,61.77]],[33,[64.81,100.08]],[40,[69.72,103.15]]])
  for (const t of [0, 5, 13, 17, 18, 23, 26, 31, 33, 34, 36, 37.45, 37.5, 38, 40]) {
    const s = await page.locator('#driveTime').evaluate(async (slider, t) => {
      slider.value = t
      slider.dispatchEvent(new Event('input'))
      await new Promise(requestAnimationFrame)
      return readArrival()
    }, t)
    assert.equal(s.driveTime, t)
    assert.equal(s.auto, 0)
    const { x,z,yaw } = arrivalSample(t)
    const [X,Z] = survey(x,z)
    assert(Math.hypot(s.camera[0]-X, s.camera[2]-Z)<.001)
    assert(Math.abs(s.camera[1]-s.height-1.46)<.001)
    assert(Math.abs(s.yaw-yaw)<.0001)
    if (anchors.has(t)) {
      const [a,b] = anchors.get(t)
      assert(Math.hypot(x-a,z-b)<.002)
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
  await page.click('#place')
  await page.click('#arrivalTour')
  await page.locator('#driveTime').evaluate(e=>{e.value=17;e.dispatchEvent(new Event('input'))})
  await page.waitForFunction(()=>readArrival().driveTime===17 && Math.abs(readArrival().x-100.95)<.001)
  const car=await page.evaluate(()=>readArrival())
  await page.click('#aerial')
  await page.waitForFunction(()=>readArrival().overhead && readArrival().camera[1]>35)
  const sky=await page.evaluate(()=>readArrival())
  assert.deepEqual(sky.site,car.site)
  assert(Math.hypot(sky.camera[0]-car.site[0],sky.camera[2]-car.site[1])<12)
  await page.click('#driveWalk')
  await page.waitForFunction(()=>!readArrival().overhead && readArrival().camera[1]<10)
  const foot=await page.evaluate(()=>readArrival())
  assert.equal(foot.driveTime,null)
  assert.deepEqual(foot.site,car.site)
  assert(Math.abs(foot.yaw-car.yaw)<1e-6)
  assert.equal(foot.level,0)
  await page.keyboard.down('w')
  await page.waitForFunction(z=>readArrival().z>z+.4,foot.z)
  await page.keyboard.up('w')
  assert.deepEqual(errors, [])
  console.log('Reference camera, pickup, G doors, landing and return to normal walking passed')
} finally {
  await browser.close()
}
