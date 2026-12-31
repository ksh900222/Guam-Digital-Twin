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
        for(const target of view[7].slice(1)){
          let tries=0
          while(walkTarget(target)!==target || planDistance(x,z,...target)>.036){
            const [a,b]=walkTarget(target)
            yaw=bearing(x,z,a-x,b-z)
            const prev=placement().site
            render(then+34)
            const next=placement().site
            if(Math.hypot(next[0]-prev[0],next[1]-prev[1])>.2)
              throw Error('Discontinuous keyboard movement '+[view[0],x,z,...prev,...next])
            if(++tries>750)throw Error('Blocked '+[view[0],x,z,level,a,b])
          }
        }
        window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
        if(state().free||state().auto)throw Error('Expected regular walking')
      }
      window.fastWalk=false
      then=performance.now()
    }
    window.pass=(x,z)=>onApproach(x,z,0) && streetPass(x,z)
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
  await p.evaluate(async () => {
    const {station}=await import('./drive-grid.js')
    const {pose}=await import('./drive-path.js')
    const a=-Math.atan2(8.04,10.21)
    const grill=(u,d)=>[-15.51+u*Math.cos(a)+d*Math.sin(a),12.65-u*Math.sin(a)+d*Math.cos(a)]
    for(const p of [grill(-6.06,.82),grill(5,.82),[-42,-5.83],[-72,6],
      ...Array.from({length:6},(_,i)=>[-33.48+i*1.75,-3.37+i*.31])])
      if(pass(...station(...p)))throw Error('Missing pier, taxi or cone '+p)
    for(const p of [grill(0,.82),grill(0,3),...Array.from({length:10},(_,i)=>pose(8+i))])
      if(!pass(...station(...p)))throw Error('Blocked portico or drive '+p)
  })
  await p.evaluate(() => manual())
  console.log('Regular keyboard walking passed')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
