import { inSouthWalk, southPass } from './public/south-walk-plan.js'
import {marataViews} from './public/marata-plan.js'
import {shopViews,shopFloor} from './public/shop-plan.js'
import {avenueViews,corridor,roadFloor,section,north,south,junctionHeight,drive,crest} from './public/route14-plan.js'
import {hyattViews, insideViews, gardenViews, floor as hyattFloor} from './public/hyatt-plan.js'
import {railViews,railEyes} from './public/rail-plan.js'
import {boutiqueViews} from './public/boutique-plan.js'
import {spaHallViews,spaHeight} from './public/spa-plan.js'
import {readingViews} from './public/reading-plan.js'
import {forkViews} from './public/palm-junction-plan.js'
import {courtEntryViews} from './public/pond-entry-plan.js'
import {strandViews} from './public/tideline-plan.js'
import {porchViews} from './public/grill-path-plan.js'
import {spanViews} from './public/island-deck-plan.js'
import {canalViews} from './public/canal-plan.js'
import {laneViews,laneRise} from './public/cross-lane-plan.js'
import {sunViews} from './public/sundeck-plan.js'
import {ground} from './public/shore.js'
import {ochreViews,elevation,onOchre} from './public/ochre-plan.js'
import {houseViews,pathHeight} from './public/house-plan.js'
import './tools/check-cove.js'
import './tools/check-stars.js'
import './tools/check-visibility.js'
import './tools/check-traffic.js'
import './tools/check-arcade.js'
import {splashViews} from './public/splash-plan.js'
import {walkHeight} from './public/beach-gate.js'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
const dir = await mkdtemp(tmpdir() + '/tumon-')
console.log('Screenshots', dir)
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import {survey} from './public/site-grid.js'
import {feederHeight, sharedView, vehicleView, pickupRows} from './public/approach-plan.js'
import {roadside} from './public/boulevard-plan.js'
import {outside} from './public/street-plan.js'

// A wide local ribbon can pinch after the hotel grid is fitted. Check
// both kerbs against all opposite segments in the rendered metre grid.
const kerbs = [1,2].map(side => pickupRows.map(row => survey(row[side],row[0])))
for (const side of [0,1]) {
  const opposite = kerbs[1-side]
  for (const [x,z] of kerbs[side]) for (let i=1;i<opposite.length;i++) {
    const [a,b] = opposite[i-1], dx = opposite[i][0]-a, dz = opposite[i][1]-b
    const t = Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    const gap = Math.hypot(x-a-t*dx,z-b-t*dz)
    assert(gap > 5.5, 'G drop-off kerb clearance '+gap+' near '+[x,z])
  }
}

// Slopes meet at the box, the shopping street, the two hotel drives and
// the parking spur. A visually flush mesh can still have a walking step.
// The ABC and Grill entries start on the flat South arcade, before the
// sloping Route 14 pavement. Reject gaps rather than assigning sea level.
function streetHeight(x,z) {
  const shop = shopFloor(x,z)
  if (shop !== undefined) {
    assert.notEqual(shop,null, 'blocked shop preset '+[x,z])
    return shop
  }
  const surface=corridor(x,z)
  if (surface) return roadFloor(surface)
  assert(inSouthWalk(x,z) && southPass(x,z),'missing South pavement '+[x,z])
  return 4.26
}
const joins = (a,b) => assert(Math.abs(a-b) < 1e-5, 'grade seam '+a+' / '+b)
joins(section(north,-12)[1],junctionHeight(-12))
joins(junctionHeight(crest),4.26 + roadside(94))
// The ABC exit meets the inside of the bend at an oblique angle.
for (const offset of [-.85,0,.85]) {
  let previous=7.23
  for (let step=0; step<=100; step++) {
    const surface=corridor(...outside(offset, step*.05))
    const height=surface ? roadFloor(surface) : 7.23
    assert(Math.abs(height-previous)<.03, 'ABC exit step at '+offset+' / '+step)
    previous=height
  }
}
joins(section(south,98)[1],4.26 + feederHeight(226) + .073)
joins(section(south,270)[1]-.082,drive.rows[0].h)
joins(drive.rows[21].h,drive.rows[24].h)
assert(section(north,-95)[1]-junctionHeight(0)>6)
assert(junctionHeight(0)-junctionHeight(crest)>2)
assert(section(south,78)[1]-section(south,95)[1]<.4)
assert(section(south,260)[1]<section(south,301)[1])
assert(drive.rows[30].h>drive.rows[24].h+.8)
for (const [i,row] of drive.rows.entries()) {
  if(!i) continue
  const previous=drive.rows[i-1]
  const slope=(row.h-previous.h)/Math.hypot(row.x-previous.x,row.z-previous.z)
  assert(slope>=0 && slope<.08, 'Hyatt drive slope at row '+i)
}
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 760 } })
  let errors = []
  // Hold the wave phase fixed and compare a sky patch and a water patch.
  await p.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (fn) => raf((now) => fn(window.holdTime ?? now))
  })
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(e)
  })
  p.on('console', (e) => {
    console.log(e.type(), e.text().slice(0, 1600))
    if (e.type() === 'error') errors.push(e.text())
  })
  await p.goto(process.env.SIMULATOR_URL || 'http://localhost:5000')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 10000 })
  console.log(
    await p.evaluate(() => {
      let g = document.querySelector('canvas').getContext('webgl2')
      return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    }),
  )
  const shot = async (name) => {
    await p.waitForTimeout(180)
    await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 91 })
  }
  await shot('start')
  const frames = await p.evaluate(async () => {
    const a = performance.now()
    for (let i = 0; i < 60; i++) await new Promise(requestAnimationFrame)
    return 60000 / (performance.now() - a)
  })
  console.log('mean fps', frames)
  const read = () => p.evaluate(async () => (await import('./main.js')).state())
  const start = await read()
  assert.equal(start.ray, 1)
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await p.waitForTimeout(1100)
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  const moved = await read()
  assert(moved.z < start.z - 2 && moved.footIndex > 1)
  await p.mouse.move(395, 260)
  await p.mouse.down()
  await p.mouse.move(195, 220, { steps: 4 })
  await p.mouse.up()
  assert((await read()).yaw > start.yaw + 0.5)
  await p.keyboard.press('Home')
  await p.click('#auto')
  await p.waitForTimeout(700)
  assert((await read()).z < start.z - 0.35)
  await p.click('#auto')
  assert.equal((await read()).auto, 0)
  await p.click('#settings')
  await p.click('#trace')
  assert.equal((await read()).ray, 0)
  await p.click('#trace')
  await p.selectOption('#quality', '1.5')
  await p.click('#settings')
  await p.keyboard.press('h')
  assert(await p.isHidden('#hud'))
  await shot('quality')
  await p.keyboard.press('h')
  console.log('Movement, footprints, controls and quality passed', moved)
  await p.click('#place')
  await p.click('#allPlaces')
  await p.click('[data-place="2"]')
  await p.evaluate(() => (window.holdTime = performance.now()))
  await p.keyboard.press('h')
  const pixels = async (y) => p.screenshot({ clip: { x: 350, y, width: 550, height: 110 } })
  await p.waitForTimeout(200)
  const sky = await pixels(100),
    sea = await pixels(475)
  await p.evaluate(() => document.querySelector('#trace').click())
  await p.waitForTimeout(200)
  assert(sky.equals(await pixels(100)))
  assert(!sea.equals(await pixels(475)))
  await p.evaluate(() => {
    document.querySelector('#trace').click()
    delete window.holdTime
  })
  await p.keyboard.press('h')
  console.log('Fixed-frame comparison: ray tracing affects water, sky unchanged')
  for (let i of [1, 2, 3, 4, 5]) {
    await p.click('#place')
    await p.click('[data-place="' + i + '"]')
    if (i === 4 || i === 5) await p.keyboard.press('h')
    await shot('place' + i)
    if (i === 4 || i === 5) await p.keyboard.press('h')
  }
  const go = async (i) => {
    await p.click('#place')
    await p.click('[data-place="' + i + '"]')
  }
  await p.evaluate(async () => {
    window.readSwim = (await import('./main.js')).state
  })
  const hyattStart = Number(await p.locator('#hyattPlaces button').first().getAttribute('data-place'))
  const hyattIds = await p.locator('#hyattPlaces button').evaluateAll(buttons =>
    buttons.map(b => Number(b.dataset.place)).sort((a,b) => a-b))
  const allHyatt = [...hyattViews,...insideViews,...gardenViews]
  assert.equal(hyattIds.length, allHyatt.length)
  const resortViews = new Map(hyattIds.map((id,i) => [id,allHyatt[i]]))
  const placeCount = await p.locator('[data-place]').count()
  const swimFinish = {
    45: [47.41, 53.37],
    46: [37.76, 91.18],
    63: [31.75, 99.54],
    69: [22.64, 104.25],
    70: [22.64, 104.25],
    71: [37.76, 91.18],
    72: [37.76, 91.18],
  }
  const splashStart = await p.evaluate(async () => {
    const { hotelViews } = await import('./hotel-route.js')
    return 73 + hotelViews.findIndex(([key]) => key === 'splash-sign')
  })
  assert(splashStart >= 73 && placeCount >= splashStart + splashViews.length)
  const houseStart = await p.evaluate(async () => {
    const { hotelViews } = await import('./hotel-route.js')
    return 73 + hotelViews.findIndex(([key]) => key === 'house-rental')
  })
  assert(houseStart >= 73 && placeCount >= houseStart + houseViews.length)
  const ochreStart = await p.evaluate(async () => {
    const {hotelViews}=await import('./hotel-route.js')
    return 73+hotelViews.findIndex(([key])=>key==='ochre-approach')
  })
  assert(ochreStart>=73 && placeCount>=ochreStart+ochreViews.length)
  const sunStart = ochreStart + ochreViews.length
  const laneStart = sunStart + sunViews.length
  const canalStart = laneStart + laneViews.length
  const strandStart=canalStart+canalViews.length+1
  const spanStart=strandStart+strandViews.length
  const porchStart=spanStart+spanViews.length
  const forkStart=porchStart+porchViews.length
  const courtEntryStart=forkStart+forkViews.length
  const readingStart=courtEntryStart+courtEntryViews.length
  const spaStart=readingStart+readingViews.length
  const boutiqueStart=spaStart+spaHallViews.length
  const railStart=boutiqueStart+boutiqueViews.length
  assert(placeCount >= railStart+railViews.length)
  for (let i = 6; i < placeCount; i++) {
    if (process.env.FAST_VIEWS) {
      // Still visit and check every destination without encoding hundreds of individual JPEGs.
      await p.evaluate(async (id) => {
        document.querySelector('#place').click()
        document.querySelector('[data-place="' + id + '"]').click()
        await new Promise(requestAnimationFrame)
      }, i)
    } else {
      await go(i)
      await p.keyboard.press('h')
      await shot('place' + i)
      await p.keyboard.press('h')
    }
    // The downhill hotel access sidewalk joins Route 14 below lobby grade.
    if(i===hyattStart-1) {
      const v=await read()
      assert(Math.hypot(v.x-226,v.z-91.49,v.height-3.96)<.01,'thani-street')
      continue
    }
    const avenue = avenueViews[i-hyattStart-hyattViews.length]
    if (avenue) {
      const [key,,x,z] = avenue
      const v=await read()
      assert(!v.inWater && Math.hypot(v.x-x,v.z-z,v.height-streetHeight(x,z)) < .01,key)
      continue
    }
    const marataStart = placeCount - 2 - marataViews.length
    if (i === placeCount - 1) {
      const v = await read()
      assert(!v.inWater && Math.hypot(v.x-vehicleView[2], v.z-vehicleView[3]) < .01, vehicleView[0])
      continue
    }
    if (i === placeCount - 2) {
      const v = await read()
      assert(Math.hypot(v.x-sharedView[2], v.z-sharedView[3], v.height-4.26) < .01, sharedView[0])
      continue
    }
    const marataView = marataViews[i - marataStart]
    if (marataView) {
      const [key,,x,z] = marataView
      const v = await read()
      assert(!v.inWater && Math.hypot(v.x-x,v.z-z,v.height-roadFloor(corridor(x,z))) < .01,key)
      continue
    }
    const shopView=shopViews[i-marataStart+shopViews.length]
    if (shopView) {
      const [key,,x,z]=shopView, v=await read()
      const h=streetHeight(x,z)
      assert(!v.inWater && Math.hypot(v.x-x,v.z-z,v.height-h)<.01,key)
      continue
    }
    const resortView = resortViews.get(i)
    if (resortView) {
      const [key, , x, z] = resortView
      const v = await read()
      assert(!v.inWater && Math.hypot(v.x-x, v.z-z, v.height-hyattFloor(x,z,ground(x,z))) < .01, key)
      continue
    }
    if (swimFinish[i]) {
      assert((await read()).inWater && (await read()).eyeHeight < 0.55)
      await p.click('#auto')
      await p.waitForFunction(() => !window.readSwim().auto, null, { timeout: 27000 })
      const finish = await read()
      const [a, b] = swimFinish[i]
      assert(finish.inWater && Math.hypot(finish.x - a, finish.z - b) < 0.05)
    }
    if(porchViews[i-porchStart]){
      const [key,,x,z]=porchViews[i-porchStart],state=await read()
      assert(!state.inWater && Math.hypot(state.x-x,state.z-z)<.01 && Math.abs(state.height-(z<=115.95?4.331:4.17))<.01,key)
      continue
    }
    if(forkViews[i-forkStart]){
      const [key,,x,z]=forkViews[i-forkStart],state=await read()
      assert(!state.inWater && Math.hypot(state.x-x,state.z-z)<.01 && state.height>=4.16 && state.height<4.73,key)
      continue
    }
    if(courtEntryViews[i-courtEntryStart]){
      const [key,,x,z]=courtEntryViews[i-courtEntryStart],state=await read()
      assert(!state.inWater && Math.hypot(state.x-x,state.z-z)<.01 && state.height>=4.16 && state.height<4.73,key)
      continue
    }
    if(railViews[i-railStart]){
      const [key,,x,z]=railViews[i-railStart],state=await read()
      assert(!state.inWater && state.level===1 && Math.hypot(state.x-x,state.z-z,state.height-8.59)<.01,key)
      assert(Math.abs(state.eyeHeight-railEyes[i-railStart])<.01,key)
      continue
    }
    if(boutiqueViews[i-boutiqueStart]){
      const [key,,x,z]=boutiqueViews[i-boutiqueStart],state=await read()
      assert(!state.inWater && !state.level && Math.hypot(state.x-x,state.z-z,state.height-4.26)<.01,key)
      continue
    }
    if(spaHallViews[i-spaStart]){
      const [key,,x,z]=spaHallViews[i-spaStart],state=await read()
      assert(!state.inWater && Math.hypot(state.x-x,state.z-z,state.height-4.26-spaHeight(x,z))<.01,key)
      continue
    }
    if(readingViews[i-readingStart]){
      const [key,,x,z]=readingViews[i-readingStart],state=await read()
      assert(!state.inWater && Math.hypot(state.x-x,state.z-z)<.01 && Math.abs(state.height-4.26)<.01,key)
      continue
    }
    if(spanViews[i-spanStart]){
      const [key,,x,z]=spanViews[i-spanStart],state=await read()
      assert(!state.inWater && Math.hypot(state.x-x,state.z-z)<.01 && state.height>=4.16 && state.height<4.73,key)
      continue
    }
    if(strandViews[i-strandStart]){
      const [key,,x,z]=strandViews[i-strandStart],state=await read()
      const base=ground(9,124)
      const y=x>=9 && z===124 ? base+(4.17-base)*Math.min(1,(x-9+.16)/7) : ground(x,z)
      assert(!state.inWater && Math.hypot(state.x-x,state.z-z,state.height-y)<.01,key)
      continue
    }
    if(i===canalStart+canalViews.length){
      const pos=await read()
      assert(!pos.inWater && Math.hypot(pos.x-68.82,pos.z-141.74,pos.height-8.59)<.01,'Canal return at reception')
      continue
    }
    const laneView = laneViews[i - laneStart] ?? canalViews[i - canalStart]
    if (laneView) {
      const [key, , x, z] = laneView
      const state = await read()
      assert(!state.inWater && Math.hypot(state.x-x,state.z-z,state.height-4.17-laneRise(x,z)) < .01,key)
      continue
    }
    const sunView = sunViews[i - sunStart]
    if (sunView) {
      const [key, , x, z] = sunView
      const state = await read()
      const y = x < 10 ? ground(x,z) : x < 26.1 ? 4.23 : 4.17
      assert(!state.inWater && Math.hypot(state.x-x,state.z-z,state.height-y) < .01, key)
      continue
    }
    const junction = ochreViews[i-ochreStart]
    if(junction){
      const [key,,x,z]=junction
      const state=await read()
      const height=4.17+(onOchre(x,z)||junction[6]?elevation(x):0)
      assert(!state.inWater && Math.hypot(state.x-x,state.z-z,state.height-height)<.01,key)
      continue
    }
    const playView = splashViews[i - splashStart]
    const houseView = houseViews[i - houseStart]
    if (playView || houseView) {
      const [key, , x, z] = playView || houseView
      const state = await read()
      assert(Math.hypot(state.x - x, state.z - z, state.height - (houseView ? pathHeight(x,z) : walkHeight(z))) < .01, key)
      assert(!state.inWater, key)
      continue
    }
    if(i>=331 && i<=335){
      const expected=[.357,.81,2.94,2.94,3.66][i-331]
      assert(Math.abs((await read()).height-expected)<.09,'Gate height '+i)
      continue
    }
    assert.equal(
      (await read()).height > 4,
      ![6, 8, 15, 18, 19, 29, 30, 37, 38, 39, 40, 41, 54, 56, 57, 58, 62].includes(i),
    )
  }
  await p.click('#settings')
  await p.selectOption('#quality', '.7')
  await p.click('#settings')
  await p.evaluate(async () => (window.readState = (await import('./main.js')).state))
  await go(35)
  await p.keyboard.down('Shift')
  await p.keyboard.down('s')
  await p.waitForFunction(() => window.readState().z > 60.8, null, { timeout: 8000 })
  await p.keyboard.up('s')
  await p.keyboard.up('Shift')
  // Walk into the terrace edge. The same control is accessible without
  // a keyboard when the camera is stopped by a rail or a level change.
  await go(13)
  await p.keyboard.down('w')
  await p.waitForSelector('#passage', { state: 'visible', timeout: 6500 })
  await p.keyboard.up('w')
  const edge = await read()
  assert(!edge.free && edge.height > 6.5)
  await p.click('#passage')
  assert((await read()).free)
  await p.keyboard.down('w')
  await p.waitForFunction(() => window.readState().x < 50.5, null, { timeout: 6000 })
  await p.keyboard.up('w')
  await p.keyboard.press('f')
  const lower = await read()
  assert(!lower.free && lower.height < 5 && lower.x < edge.x)
  await p.keyboard.press('f')
  await p.keyboard.press('Home')
  assert(!(await read()).free)
  console.log('Terrace edge, free movement and return to walking passed')
  const beforeTurn = await read()
  await p.keyboard.down('ArrowUp')
  await p.keyboard.down('ArrowLeft')
  await p.waitForTimeout(460)
  await p.keyboard.up('ArrowUp')
  await p.keyboard.up('ArrowLeft')
  const afterTurn = await read()
  assert(
    afterTurn.x === beforeTurn.x &&
      afterTurn.z === beforeTurn.z &&
      afterTurn.yaw > beforeTurn.yaw + 0.2 &&
      afterTurn.pitch > beforeTurn.pitch + 0.13,
  )
  for (let i of [13, 14, 15, 16]) {
    await go(i)
    await p.keyboard.down('Shift')
    await p.keyboard.down('w')
    await p.waitForFunction(
      (i) => {
        let { x, z } = window.readState()
        return i === 13 ? x < 52.6 : i === 14 ? z < 128 : x < 0
      },
      i,
      { timeout: 16000 },
    )
    await p.keyboard.up('w')
    await p.keyboard.up('Shift')
    console.log('Walked through', i, (await read()).x)
  }
  await go(6)
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await p.waitForFunction(() => window.readState().x > 13, null, {
    timeout: 13000,
  })
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  assert((await read()).height > 2)
  await go(6)
  await p.click('#auto')
  await p.waitForFunction(() => window.readState().height > 4.57, null, { timeout: 26000 })
  await p.waitForFunction(() => !window.readState().auto, null, { timeout: 35000 })
  const atPool = await read()
  assert(atPool.z < 6.1 && atPool.x > 29 && atPool.height > 4)
  console.log('Beach stairs, promenade, landing and pool passed')
  await go(8)
  await p.click('#auto')
  await p.waitForFunction(() => window.readState().x > 25, null, {
    timeout: 35000,
  })
  await p.click('#auto')
  assert((await read()).height > 4.3)
  await go(27)
  await p.click('#auto')
  await p.waitForFunction(() => window.readState().x < 0, null, { timeout: 78000 })
  await p.waitForFunction(() => !window.readState().auto)
  console.log('Entrance through the palm walk and both bridges to the sea passed')
  await go(11)
  await p.click('#auto')
  await p.waitForFunction(() => window.readState().z > 139, null, {
    timeout: 10000,
  })
  await p.click('#auto')
  console.log('Both stairways, pool bridge and restaurant aisle passed')
  await p.click('#settings')
  await p.selectOption('#quality', '1.5')
  await p.click('#settings')
  await p.click('#time')
  await p.click('[data-time="1"]')
  await p.click('#place')
  await p.click('[data-place="2"]')
  await shot('sunset')
  assert.equal((await read()).evening, 1)
  await p.click('#place')
  await p.click('[data-place="1"]')
  await shot('thani')
  await p.click('#place')
  await p.click('[data-place="0"]')
  await shot('beach')
  for (const i of [4, 5, 9, 11]) {
    await p.click('#place')
    await p.click('[data-place="' + i + '"]')
    await p.keyboard.press('h')
    await shot('evening' + i)
    await p.keyboard.press('h')
  }
  await p.click('#time')
  await p.click('[data-time="2"]')
  for (const i of [8, 9, 14, 21, 23, 24]) {
    await go(i)
    await p.keyboard.press('h')
    await shot('night' + i)
    await p.keyboard.press('h')
  }
  assert.equal((await read()).evening, 2)
  // Reproduce the tablet's high setting. A coherent scanline error affects
  // the row mean even when the underlying water and sand are textured.
  await p.close()
  const tab = await browser.newPage({
    viewport: { width: 1280, height: 832 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  })
  tab.on('pageerror', (e) => errors.push(e))
  tab.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await tab.goto(process.env.SIMULATOR_URL || 'http://localhost:5000')
  await tab.waitForSelector('#loading', { state: 'hidden' })
  await tab.click('#settings')
  await tab.selectOption('#quality', '1.5')
  await tab.click('#settings')
  await tab.mouse.move(720, 305)
  await tab.mouse.down()
  await tab.mouse.move(599, 363)
  await tab.mouse.up()
  for (const height of [832, 831]) {
    await tab.setViewportSize({ width: 1280, height })
    const delta = await tab.evaluate(async () => {
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      const canvas = document.getElementById('world'),
        gl = canvas.getContext('webgl2')
      const w = canvas.width,
        h = Math.floor(canvas.height * 0.42),
        data = new Uint8Array(w * h * 4)
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data)
      let prev = 0,
        change = 0
      for (let j = 0; j < h; j++) {
        let sum = 0
        for (let i = 0; i < w; i += 4) sum += data[(j * w + i) * 4 + 1]
        const row = (sum * 4) / w
        if (j) change += Math.abs(row - prev)
        prev = row
      }
      return [w, canvas.height, change / h, prev]
    })
    console.log('High quality row brightness test', delta)
    assert(delta[0] > 2500 && delta[2] < 1.5 && delta[3] > 60)
  }
  // Walk using an actual touch instead of a mouse or simulated keys.
  const touch = await tab.context().newCDPSession(tab)
  const gesture = (type, touchPoints) => touch.send('Input.dispatchTouchEvent', { type, touchPoints })
  const getState = () => tab.evaluate(async () => (await import('./main.js')).state())
  const touchStart = await getState()
  await gesture('touchStart', [{ x: 180, y: 500 }])
  await gesture('touchMove', [{ x: 180, y: 420 }])
  await tab.waitForTimeout(840)
  await gesture('touchEnd', [])
  assert((await getState()).z < touchStart.z - 0.35)
  console.log('Touch walking passed')
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
