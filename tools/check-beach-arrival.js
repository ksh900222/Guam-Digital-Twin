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
    window.runTours=()=>{
      const results=[]
      for(const [i,[key,a,b,c,d,e,start,points]] of arrivalViews.entries()){
        teleport(arrivalStart+i)
        const [X,Z]=points.at(-1)
        walk(1)
        window.fastWalk=true
        let n=0,step=0,prev=floorY,px=x,pz=z,travel=0
        while(auto && ++n<6000){
          render(then+55)
          step=Math.max(step,Math.abs(floorY-prev))
          travel+=Math.hypot(px-x,pz-z)
          px=x;pz=z;prev=floorY
        }
        results.push({key,n,level,step,distance:Math.hypot(x-X,z-Z),x,z,travel})
        window.fastWalk=false
      }
      then=performance.now()
      return results
    }
    window.manual=()=>{
      window.fastWalk=true
      for (const [i,view] of arrivalViews.entries()){
        teleport(arrivalStart+i)
        window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
        for(const [a,b] of view[7].slice(1)){
          let tries=0
          while(planDistance(x,z,a,b)>.036){
            yaw=bearing(x,z,a-x,b-z)
            render(then+34)
            if(++tries>750)throw Error('Blocked '+[view[0],x,z,level,a,b])
          }
        }
        window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
        if(state().free||state().auto)throw Error('Expected regular walking')
      }
      window.fastWalk=false
      then=performance.now()
    }
    window.pass=(x,z)=>grounds.allowed(x,z,x,z,false,0)
    `
    await r.fulfill({ response, body })
  })
  await p.goto(base + '/?place=db-entry&time=13:00&speed=0')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 55000 })
  const journeys = await p.evaluate(() => runTours())
  console.table(journeys)
  for (const row of journeys) {
    assert.ok(row.n > 20 && row.distance < 0.01 && row.step < 0.13, row.key)
    assert.equal(row.level, ['db-exit', 'db-pickup'].includes(row.key) ? 0 : 1, row.key)
  }
  await p.evaluate(() => {
    for (const point of [
      [135.9, -26.5],
      [149, -26.5],
      [127,-19.3],
      [114.3,-10.05],
      [130.8, -17.72],
      [131, -28.87],
      [156.21, -26],
      [86, -11],
    ]) {
      if (pass(...point)) throw Error('Expected solid ' + point)
    }
    for (const point of [
      [136.14, -28.48],
      [136.14, -24.52],
      [134.3, -26.5],
      [134.3, -17.72],
      [155.75, -14.4],
      [151.16,-17.13],
      [86.82, -10.97],
      [81.95, -12.31],
    ]) {
      if (!pass(...point)) throw Error('Blocked ' + point)
    }
  })
  await p.evaluate(() => manual())
  console.log('Regular keyboard walking passed')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
