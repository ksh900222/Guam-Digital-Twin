// Run with the local server, or set SIMULATOR_URL to the Pages root.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { bridgePose, stairPlan } from '../public/skywalk.js'
import { well, galleryJoin } from '../public/hotel-route.js'

const { length, mid, landing, deck, bottom, point } = stairPlan
const center = (well.left + well.right)/2
const sample = s => bridgePose(center, well.foot + s/length*(well.head-well.foot), 1, well)
for (let i=0; i<=200; i++) {
  const s = length*i/200
  const p = sample(s)
  assert(Math.abs(p.s-s)<1e-6 && Math.abs(p.d)<1e-6)
  assert(p.y >= bottom && p.y <= deck)
  if (s >= mid && s <= mid+landing) assert(Math.abs(p.y-(deck+bottom)/2)<1e-6)
  const bypass = bridgePose(104.24, well.foot + s/length*(well.head-well.foot), 1, well)
  assert(bypass.d>1.4 && bypass.y===deck)
}
// Check centre and off-centre crossings against the same plane in
// both frames. A lateral offset must not move the eye through the join.
const joint=bridgePose(galleryJoin.x,galleryJoin.z,1,well)
for(const offset of [-1,-.45,0,.45,1]){
  const p=bridgePose(galleryJoin.x+offset,galleryJoin.z,1,well)
  const dx=p.position[0]-joint.position[0], dz=p.position[1]-joint.position[1]
  assert(Math.abs(dx-offset*Math.cos(joint.yaw))<1e-6)
  assert(Math.abs(dz+offset*Math.sin(joint.yaw))<1e-6)
}
assert.deepEqual(point(0,0), [-50.13,8.19])
assert(Math.abs(sample(length).y-deck)<1e-6)
const base = (process.env.SIMULATOR_URL || 'http://localhost:5000').replace(/\/+$/, '')
const browser = await chromium.launch({channel:'chrome', args:['--enable-gpu']})
try {
  const p = await browser.newPage({viewport:{width:960,height:540}})
  const errors = []
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{ if (m.type()==='error') errors.push(m.text().slice(0,200)) })
  await p.goto(base+'/?place=desk-view&time=13:00&speed=0&auto=1&pace=8',{timeout:90000})
  await p.evaluate(async()=>{
    const {state} = await import('./main.js')
    window.walkState=state
    window.visits=[]
    function read(){
      const {x,z,level,bridge,auto}=state()
      if(bridge) visits.push([x,z,level,bridge.s,bridge.d,bridge.y])
      if(auto) requestAnimationFrame(read)
    }
    read()
  })
  await p.waitForFunction(()=>!walkState().auto,null,{timeout:120000})
  const result = await p.evaluate(()=>[walkState(),visits])
  assert(Math.hypot(result[0].x-58.64,result[0].z-20.99)<.01)
  const walk = result[1].filter(([,z])=>z>=well.foot && z<=well.head)
  assert(walk.length>6 && walk.every(([, ,level,,d,y])=>level===1 && d>1.4 && y===deck))
  await p.click('#place')
  await p.click('[data-place="95"]')
  await p.waitForFunction(()=>walkState().bridge && document.querySelector('#loading').hidden)
  await p.click('#auto')
  await p.waitForFunction(()=>walkState().level===0 && walkState().bridge?.y<.25)
  await p.waitForFunction(()=>!walkState().auto)
  const s = await p.evaluate(()=>walkState())
  assert(s.level===1 && s.bridge.y===deck && !s.free)
  await p.keyboard.press('Home')
  await p.waitForFunction(()=>!walkState().bridge && walkState().z===70)
  assert.deepEqual(errors,[])
  console.log('Both flights, level bypass, lobby to Dusit Beach and stair round trip passed')
} finally {
  await browser.close()
}
