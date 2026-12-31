// Run with the local server, or set SIMULATOR_URL to the Pages root.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { well, galleryJoin, rise as deck, hotelHeight } from '../public/hotel-route.js'
import { planDistance } from '../public/site-grid.js'
import { walkPlacement,endZ } from '../public/drive-arrival.js'
import { stairPlan } from '../public/skywalk.js'

const center = (well.left + well.right)/2
const at = (x,z) => hotelHeight(x,z,1,-.09)
for (let i=0; i<=200; i++) {
  const z = well.foot + (well.head-well.foot)*i/200
  const y = at(center,z)
  assert(y >= 0 && y <= deck)
  if (Math.abs(z-(well.head+well.foot)/2) <= well.rest/2) assert(Math.abs(y-deck/2)<1e-6)
  assert.equal(at(104.24,z),deck)
  const distance=stairPlan.length*i/200
  const p=walkPlacement(center,z,1)
  if(distance>=stairPlan.mid && distance<=stairPlan.mid+stairPlan.landing)
    assert(Math.abs(p.rise+deck-(stairPlan.deck+stairPlan.bottom)/2)<.001)
  assert(Math.abs(walkPlacement(104.24,z,1).rise+deck-stairPlan.deck)<.001)
}
assert.equal(at(center,well.foot),0)
assert.equal(at(center,well.head),deck)
for(const offset of [-1,-.45,0,.45,1]) {
  const x=galleryJoin.x+offset
  for(const [X,Z,dx,dz] of [[x,galleryJoin.z,0,.001],[x,endZ,0,.001],[99.6,12.3+offset,.001,0]]) {
    const a=walkPlacement(X-dx,Z-dz,1), b=walkPlacement(X+dx,Z+dz,1)
    assert(Math.hypot(a.site[0]-b.site[0],a.site[1]-b.site[1],a.rise-b.rise)<.005)
    assert(Math.abs(a.turn-b.turn)<.002)
  }
  assert(planDistance(x,galleryJoin.z-.01,x,galleryJoin.z+.01)<.021)
  assert(planDistance(99.59,12.2,99.61,12.2)<.021)
}
const base = (process.env.SIMULATOR_URL || 'http://localhost:5000').replace(/\/+$/, '')
const browser = await chromium.launch({channel:'chrome', args:['--enable-gpu']})
try {
  const p = await browser.newPage({viewport:{width:960,height:540}})
  const errors = []
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{ if (m.type()==='error') errors.push(m.text().slice(0,200)) })
  await p.goto(base+'/?place=desk-view&time=13:00&speed=0&auto=1&pace=4',{timeout:90000})
  await p.waitForFunction(()=>document.querySelector('#loading').hidden,null,{timeout:90000})
  await p.evaluate(async()=>{
    const {state} = await import('./main.js')
    window.walkState=state
    window.visits=[]
    let last
    function read(){
      const {x,z,level,bridge,auto,camera,site,joined}=state()
      if (!joined) throw Error('Lost entrance model during walk')
      if (Math.hypot(camera[0]-site[0],camera[2]-site[1])>.001)
        throw Error('Camera left the walking grid')
      if (last && Math.hypot(camera[0]-last[0],camera[2]-last[2])>1.1)
        throw Error('Discontinuous walk '+[x,z,last,camera])
      last=camera
      if(bridge) visits.push([x,z,level,bridge.s,bridge.d,bridge.y])
      if(auto) requestAnimationFrame(read)
    }
    read()
  })
  await p.waitForFunction(()=>!walkState().auto,null,{timeout:180000})
  const result = await p.evaluate(()=>[walkState(),visits])
  assert(Math.hypot(result[0].x-58.64,result[0].z-20.99)<.01)
  assert(result[1].length>16)
  assert(result[1].some(([,z])=>z>galleryJoin.z-1.2))
  assert(result[1].some(([x])=>x<100.8))
  const walk = result[1].filter(([,z])=>z>=well.foot && z<=well.head)
  assert(walk.length>6 && walk.every(([, ,level,,d,y])=>level===1 && d>1.4 && Math.abs(y-stairPlan.deck)<1e-6))
  await p.click('#place')
  await p.click('[data-place="95"]')
  await p.waitForFunction(()=>walkState().bridge && document.querySelector('#loading').hidden)
  await p.click('#auto')
  await p.waitForFunction(()=>walkState().level===0 && walkState().bridge?.y<.25)
  await p.waitForFunction(()=>!walkState().auto)
  const s = await p.evaluate(()=>walkState())
  assert(s.level===1 && Math.abs(s.bridge.y-stairPlan.deck)<1e-6 && !s.free)
  await p.keyboard.press('Home')
  await p.waitForFunction(()=>!walkState().bridge && walkState().z===70)
  assert.deepEqual(errors,[])
  console.log('Both flights, level bypass, lobby to Dusit Beach and stair round trip passed')
} finally {
  await browser.close()
}
