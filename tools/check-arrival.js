// Check the live WebGL tour, including the jump from a paused reference frame.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { arrivalSample } from '../public/drive-arrival.js'
import { driveLocal } from '../public/drive-grid.js'
import { survey } from '../public/site-grid.js'
import { sharedView, fromDropoff } from '../public/approach-plan.js'

const base = (process.env.SIMULATOR_URL || 'http://localhost:5000').replace(/\/+$/, '')
let previous, lastStep
for (let i=0; i<=800; i++) {
  const {x,z,yaw}=arrivalSample(i/20)
  const [X,Z]=survey(x,z)
  if (previous) {
    const step=Math.hypot(X-previous.X,Z-previous.Z)
    assert(step < .36)
    if(lastStep!==undefined)assert(Math.abs(step-lastStep)<.005)
    lastStep=step
    assert(Math.abs(yaw-previous.yaw)<.019)
  }
  previous={X,Z,yaw}
}
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  const modules=new Set()
  page.on('request',r=>{
    if(/\/(arrival-site|drive-exterior|skywalk|drive-path)\.js/.test(r.url()))modules.add(new URL(r.url()).pathname.split('/').pop())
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
        if(!(onApproach(x,z,0) ? streetPass(x,z) : grounds.allowed(x,z,x,z,false,0))) throw Error('Off road at '+[i/20,x,z])
      }
      const ray=new T.Raycaster()
      ray.layers.mask=camera.layers.mask
      const solid=[]
      entranceSite.site.traverseVisible(o=>{if(o.isMesh && !o.material.transparent && !o.packed)solid.push(o)})
      // Room copies are clipped to their floor and footprint in the shader.
      const hit=()=>ray.intersectObjects(solid,false).find(({object,point})=>
        !object.material.clippingPlanes?.some(plane=>plane.distanceToPoint(point)<0))
      const up=new T.Vector3(0,1,0)
      ray.far=10
      for(const t of [15.5,16,16.25,16.5,17,32,33,34,37,39]){
        const {x,z}=arrivalSample(t)
        const [X,Z]=survey(x,z)
        ray.set(new T.Vector3(X,entranceSite.floor+1.46,Z),up)
        const roof=hit()
        if(!roof || roof.distance<1.65)throw Error('Missing or low canopy at '+[t,roof?.distance])
      }
      // Inspect the built geometry, not just the poses of the two hotels.
      // At each point under the diagonal tower the union of the roof,
      // transfer beam and guest block must be solid above the room ceiling.
      const profiles=[[45,141],[49,136],[52,144],[56,138],[58,134],
        [60,124],[70,118],[76,111],[75,105],[80,105]]
      const spans=profiles.map(()=>[]), m=new T.Matrix4()
      scene.updateMatrixWorld(true)
      scene.traverse(o=>{
        if(!o.isInstancedMesh || o.geometry.type!=='BoxGeometry')return
        for(let i=0;i<o.count;i++){
          o.getMatrixAt(i,m)
          m.premultiply(o.matrixWorld)
          const e=m.elements
          if(e[14]<95 || e[14]>165 || e[12]>95 || e[12]<30)continue
          const h=Math.abs(e[5])/2, lo=e[13]-h, hi=e[13]+h
          if(hi<16.05 || lo>18.3 || Math.abs(e[1])+Math.abs(e[9])>1e-6)continue
          const inv=m.invert()
          profiles.forEach(([x,z],j)=>{
            const q=new T.Vector3(x,lo+h,z).applyMatrix4(inv)
            if(Math.max(Math.abs(q.x),Math.abs(q.z))<=.5)spans[j].push([lo,hi])
          })
        }
      })
      spans.forEach((parts,j)=>{
        let top=16.08
        for(const [lo,hi] of parts.sort((a,b)=>a[0]-b[0])){
          if(lo<=top+.001)top=Math.max(top,hi)
        }
        if(top<18.3)throw Error('Open hotel section at '+profiles[j]+' above '+top)
      })
      const A=new T.Vector3(), B=new T.Vector3()
      for(let i=0;i<=80;i++){
        const {x,z}=arrivalSample(i/2)
        const [X,Z]=survey(x,z)
        B.set(X,entranceSite.floor+1.46,Z)
        if(i){
          ray.set(A,B.clone().sub(A).normalize())
          ray.far=A.distanceTo(B)
          if(hit())throw Error('Car crossed a solid at '+i/2)
        }
        A.copy(B)
      }
    }`
    await r.fulfill({response,body})
  })
  modules.clear()
  await page.goto(link.href)
  await page.evaluate(async () => { window.readArrival = (await import('./main.js')).state })
  await page.waitForFunction(() => document.querySelector('#loading').hidden)
  assert.equal(await page.evaluate(() => readArrival().driveTime), 18)
  await page.evaluate(()=>window.driveRayTest())
  assert.deepEqual([...modules].sort(),['arrival-site.js','drive-exterior.js','drive-path.js','skywalk.js'])
  const anchors = new Map([[0,[-1.15,-43.6]],[5,[-.75,-14.15]],[13,[-25.38,3.44]],[17,[-44.18,2]],
    [18,[-49.7,2.19]],[26,[-85.96,32.25]],[33,[-98.07,62.48]],[40,[-85.665,68.65548]]])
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
      const [u,v]=driveLocal(X,Z)
      assert(Math.hypot(u-a,v-b)<.002)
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
  await page.waitForFunction(() => readArrival().driveTime === null && readArrival().z > 101)
  await page.click('#place')
  await page.click('[data-place="0"]')
  await page.waitForFunction(() => readArrival().z === 70)
  assert(await page.locator('#aerial').isEnabled())
  await page.click('#place')
  await page.click('#arrivalTour')
  await page.locator('#driveTime').evaluate(e=>{e.value=17;e.dispatchEvent(new Event('input'))})
  await page.waitForFunction(x=>readArrival().driveTime===17 && Math.abs(readArrival().x-x)<.001,arrivalSample(17).x)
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
  await page.waitForFunction(([X,Z])=>Math.hypot(readArrival().site[0]-X,readArrival().site[1]-Z)>.4,foot.site)
  await page.keyboard.up('w')
  assert.deepEqual(errors, [])
  console.log('Reference camera, pickup, G doors, landing and return to normal walking passed')
} finally {
  await browser.close()
}
