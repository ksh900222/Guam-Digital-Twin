import { chromium, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
const base = (process.env.SIMULATOR_URL || 'http://localhost:5000').replace(/\/+$/, '')
const browser = process.env.WK
  ? await webkit.launch()
  : await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 780 } })
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  // Expose the existing solver only inside the test page.
  await p.route('**/main.js', async (route) => {
    const res = await route.fetch()
    await route.fulfill({
      response: res,
      body: (await res.text()) + '\nwindow.grounds=grounds; window.walkable=(x,z,l)=>onApproach(x,z,l) ? streetPass(x,z) : grounds.allowed(x,z,x,z,false,l); window.readScene=state; window.testScene=scene; window.selectView=teleport;',
    })
  })
  await p.goto(base + '/?place=bay&time=night&look=moon&speed=0')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 60000 })
  const read = () => p.evaluate(() => window.readScene())
  const starState = () => p.evaluate(() => {
    const stars = window.testScene.getObjectByName('Bright stars')
    const rotation = stars.material.uniforms.rotation.value
    const positions = stars.geometry.attributes.position
    const first = stars.position.clone().fromBufferAttribute(positions, 0).applyMatrix4(rotation)
    return { active: stars.visible, direction: first.toArray(), count: positions.count }
  })
  const initialSky = await starState()
  assert(initialSky.active && initialSky.count === 49)
  // Sirius is low over the sea at 05:18 on the default Guam date.
  assert(initialSky.direction[0] < -.6 && Math.abs(initialSky.direction[1] - .325) < .002)
  const a = await read()
  assert(Math.abs(Math.sin(a.pitch) - a.moon[1]) < 0.001 && a.moonAlt > 0 && a.sunAlt < 0 && a.phase > 0.97)
  await p.click('#aerial')
  assert((await read()).overhead)
  await p.click('#aerial')
  const returned = await read()
  for (const key of ['x', 'z', 'pitch', 'yaw', 'utc', 'overhead']) assert.equal(returned[key], a[key])
  console.log('Aerial round trip passed')
  await p.click('#time')
  await p.waitForTimeout(270)
  assert.equal(a.utc, (await read()).utc)
  assert.deepEqual(await starState(), initialSky)
  await p.click('#findStar')
  assert(Math.sin((await read()).pitch) > .35)
  await p.click('#time')
  await p.selectOption('#speed', '1440')
  await p.waitForFunction((time) => window.readScene().utc > time + 1200000, a.utc)
  const b = await read()
  assert(b.moonAlt < a.moonAlt - 2 && b.sunAlt > a.sunAlt + 2)
  assert((await starState()).direction[1] < initialSky.direction[1] - .045)
  await p.selectOption('#speed', '0')
  await p.click('[data-time="1"]')
  await p.waitForFunction(() => window.readScene().sunAlt > 0)
  await p.click('#time')
  await p.click('#findSun')
  assert(!(await starState()).active)
  assert(await p.locator('#findStar').isHidden())
  const c = await read()
  assert(Math.abs(Math.sin(c.pitch) - c.sun[1]) < 0.001 && c.daylight > 0.95)
  await p.click('#time')
  await p.fill('#date', '2026-12-09')
  await p.waitForFunction(() => window.readScene().phase < 0.05)
  await p.click('#now')
  await p.waitForFunction(() => window.readScene().speed === 1)
  assert(Math.abs(Date.now() - (await read()).utc) < 3000)
  console.log('Local time, pause, date, moving sun, moon and stars, illumination and focus passed')
  const crossings = await p.evaluate(async () => {
    const { bridges } = await import('./layout.js')
    const { allowed, inPool, slideBridge } = grounds
    let n = 0
    for (const bridge of bridges)
      for (const dir of [-1, 1]) {
        const [[ax, az], [bx, bz]] = dir === 1 ? bridge : [...bridge].reverse()
        const l = Math.hypot(bx - ax, bz - az),
          tx = (bx - ax) / l,
          tz = (bz - az) / l
        for (const side of [-0.74, 0, 0.74])
          for (const bias of [-0.22, 0, 0.22]) {
            let x = ax - 0.28 * tx + side * tz,
              z = az - 0.28 * tz - side * tx
            for (let i = 0; i < 320; i++) {
              if ((x - bx) * tx + (z - bz) * tz > 0.26) break
              const dx = 0.06 * (tx + tz * bias),
                dz = 0.06 * (tz - tx * bias)
              let target = [x + dx, z + dz]
              if (!allowed(...target, x, z)) target = slideBridge(x, z, dx, dz)
              if (!target || !allowed(...target, x, z) || inPool(...target))
                throw Error('Blocked at ' + [x, z, dir, side, bias])
              ;[x, z] = target
            }
            if ((x - bx) * tx + (z - bz) * tz <= 0.26) throw Error('Did not reach opposite bank')
            n++
          }
      }
    return n
  })
  console.log('Crossings including off-centre rail contact', crossings)
  assert.equal(crossings, 36)
  await p.evaluate(async () => {
    const site = await import('./layout.js')
    for (const [x, z] of [...site.poolHuts, ...site.poolSeat, ...site.smallSlide]) {
      if (grounds.allowed(x, z, x - 0.04, z, true)) throw Error('Can enter solid pool feature at ' + [x, z])
    }
    for (const name of [
      'poolApproach',
      'gardenCrossing',
      'curvingRoof',
      'shelfWalk',
      'thaniSwim',
      'infinitySwim',
      'islandSwim',
      'coveSwim',
      'channelSwim',
    ]) {
      const path = site[name],
        swim = name.endsWith('Swim')
      for (const track of [path, [...path].reverse()]) {
        let [px, pz] = track[0]
        for (const [i, [x, z]] of track.entries()) {
          if (!i) continue
          const [a, b] = track[i - 1]
          const n = Math.ceil(Math.hypot(x - a, z - b) / 0.04)
          for (let j = 1; j <= n; j++) {
            const tx = a + ((x - a) * j) / n,
              tz = b + ((z - b) * j) / n
            if (!grounds.allowed(tx, tz, px, pz, swim) || grounds.inPool(tx, tz) !== swim)
              throw Error(name + ' blocked at ' + [tx, tz])
            px = tx
            pz = tz
          }
        }
      }
    }
  })
  console.log('Garden, canopy, infinity crossing and all Thani swims passed in both directions')
  // Run each flight from both landings and include the cross-hotel walk.
  await p.evaluate(async () => {
    const {
      advanceFloor,
      hotelViews,
      lobbyWindow, windowWalk, returnWalk, lobbyStair, thaniDesk, receptionTours, counterWalk, gourmet, spaWalk, poolLobby, lobbyPool, hostWalk,
      upperCourt,upperWalk,upperLoop,agencyVisit,coffeeRise,coffeeWalk,courtLoop,sideAisle,kiosk,shopSteps,shopLine,shopReturn,shopBranch,plaza,plazaWalk,plazaDown,directoryWalk,desk,deskWalk,deskReturn,palmWalk,deskCross,north,northPoint,diningWalk,stairUp,stairDown,stairPassage,stairDesk,stairDetail,stairBack,diningPlan,aquaHall,aquaAisle,northWalk,lobbyEsc,
      linkWalk, crossWalk, southWalk, liftWalk, liftExit, sideWalk, loungeWalks, liftTours, liftHall, drivePoint, crossing, courtDoorTours, courtDoorShots, crossingAngle, screenViews, screenTours, wellTours, bayTours, hallTours, reefTours, voidTours, trenchTours, coffeeCornerTours, cafePassTours, mallFlights, baySwing, southLink,
      wellWalk,
      shopWalk, aquariumWalk, aquariumReturn, southTour, landing, courtWalk, seatsWalk, fanWalk, proaWalk, fanReturn, fan, carpetLip, terraceGlassX, gatePoint, terraceGate, proaPoint, islandOffset, salonGroups, carpetSets,
      well,
      mall,
      checkin,
    } = await import('./hotel-route.js')
    const {ocean,oceanTours,seaWalk,oceanLook,loungeFootprints}=await import('./ocean-plan.js')
    for(const [x,z] of seaWalk){
      const aim=oceanLook(x,z,seaWalk.at(-1))
      if(!aim?.every(Number.isFinite)||aim[0]>=x)throw Error('Invalid terrace camera at '+[x,z])
    }
    const {streetTours,outside,blocks}=await import('./street-plan.js')
    const {beachApproach,sections,walkHeight} = await import('./beach-gate.js')
    const {dbAccess,dining,shelfWalk}=await import('./layout.js')
    const {porchTours,porchViews,entry,entryEye}=await import('./grill-path-plan.js')
    const {forkTours,forkViews,bedEdge,marker:forkMarker,post}=await import('./palm-junction-plan.js')
    for(const [x,z] of [forkMarker,post,...bedEdge.slice(0,-1)])
      if(grounds.allowed(x,z,x,z,false,0)) throw Error('Walked through palm bed or signage '+[x,z])
    for(const [i,[key,,x,z]] of forkViews.entries()){
      if(hotelViews[448-73+i]?.[0]!==key || Math.hypot(forkTours[i][0][0]-x,forkTours[i][0][1]-z)>.001)
        throw Error('Mismatched palm junction view and walk '+key)
    }
    const {railViews,railTours,balcony,stairLounge,besideRug,overlook}=await import('./rail-plan.js')
    for(const [i,[key,,x,z]] of railViews.entries()){
      if(hotelViews[498-73+i]?.[0]!==key||Math.hypot(x-railTours[i][0][0],z-railTours[i][0][1])>.001)
        throw Error('Lobby overlook '+key)
    }
    const {boutiqueViews,boutiqueTours,artBay,shopBay}=await import('./boutique-plan.js')
    for(const [i,[key,,x,z]] of boutiqueViews.entries()){
      const [a,b]=boutiqueTours[i][0]
      if(hotelViews[488-73+i]?.[0]!==key||Math.hypot(x-a,z-b)>.001)
        throw Error('Boutique view mismatch '+key)
    }
    for(const [x,z] of [...shopBay.stands,...artBay.palms.map(x=>[x,artBay.back-.81]),
        [artBay.art,artBay.back-.37],[artBay.side,137.93],[artBay.far,139.1],[shopBay.wall,133.6]]){
      if(grounds.allowed(x,z,x,z-.01,false,0))throw Error('Boutique barrier '+[x,z])
    }
    const {spaPlan:spa,spaDeck,spaHallViews,spaHallTours}=await import('./spa-plan.js')
    for(const [i,[key,,x,z]] of spaHallViews.entries()){
      const [a,b]=spaHallTours[i][0]
      if(hotelViews[478-73+i]?.[0]!==key||Math.hypot(x-a,z-b)>.001)
        throw Error('Spa view and tour mismatch '+key)
    }
    for(const [x,z] of [[spa.x,spa.rimZ],[spa.x,spa.deskZ],[spa.x-1.3,139.2],[spa.x+1.3,139.2],
      [spa.x-2.99,spa.seats[1]],[spa.x+2.99,spa.seats[1]],[spa.x-1.74,140.28],[spa.x+1.74,140.28]]){
      if(grounds.allowed(x,z,x,z-.01,false,0))throw Error('Walk through spa furniture or post '+[x,z])
    }
    const sill=grounds.height(spa.x,136.65,0)
    for(const [z,r] of [[139.62,0],[140,.122],[140.32,.244],[140.7,.366],[143.69,spaDeck]])
      if(Math.abs(grounds.height(spa.x,z,0)-sill-r)>.003)throw Error('Spa stair profile '+z)
    const {readingViews,readingTours,salonPlan:room}=await import('./reading-plan.js')
    for(const [i,[key,,x,z]] of readingViews.entries()){
      if(hotelViews[468-73+i]?.[0]!==key || Math.hypot(readingTours[i][0][0]-x,readingTours[i][0][1]-z)>.001)
        throw Error('Reading bay view and walk mismatch '+key)
    }
    for(const [x,z] of [room.bench,...room.chairs,room.lamp,room.pedestal,room.table,room.waiting,
      [58.58,room.front],[room.shelf,133.18],[60.84,room.rear]])
      if(grounds.allowed(x,z,x,z,false,0))throw Error('Reading bay obstacle '+[x,z])
    const {courtEntryViews,courtEntryTours,pondBasin}=await import('./pond-entry-plan.js')
    for(const x of [54.41,pondBasin.strip,56.54])for(const z of [130.6,133.42,135.2])for(const swim of [true,false])
      if(grounds.allowed(x,z,x,z,swim,0))throw Error('Pond open to shortcut '+[x,z,swim])
    for(const [i,[key,,x,z]] of courtEntryViews.entries()){
      if(hotelViews[458-73+i]?.[0]!==key || Math.hypot(courtEntryTours[i][0][0]-x,courtEntryTours[i][0][1]-z)>.001)
        throw Error('Mismatched pond landing view and walk '+key)
    }
    for(const [i,[key,,x,z]] of porchViews.entries()){
      if(hotelViews[438-73+i]?.[0]!==key || Math.hypot(porchTours[i][0][0]-x,porchTours[i][0][1]-z)>.001)
        throw Error('Mismatched grill path view and walk '+key)
    }
    for(const [x,z] of [[entry.left,116.84],[18.14,117.65],[21.6,130.63]])
      if(grounds.allowed(x,z,x,z,true,0)) throw Error('Crossed rail, cabana or belt '+[x,z])
    for (const dir of [-1,1]) {
      const x=(entry.left+entry.right)/2
      for(let i=0;i<=110;i++){
        const z=entry.lip+0.29-i*.02
        const wet=z<entry.lip
        if(grounds.inPool(x,z)!==wet || grounds.inPool(21.69,z) ||
          !grounds.allowed(x,z,x,z+dir*.02,true,0) || grounds.allowed(x,z,x,z+dir*.02,false,0)===wet)
          throw Error('Wet entry or dry crossing blocked '+[x,z,dir])
      }
    }
    for(let i=0;i<=entry.count;i++){
      const y=entryEye(22.86,entry.lip-(i+.5)*entry.run)
      if(Math.abs(y-(i===entry.count ? .46 : 1.64-(i+1)*entry.rise))>.001)
        throw Error('Eye height at pool tread '+i)
    }
    const {spanTours,spanViews,basket,marker,caution}=await import('./island-deck-plan.js')
    for(const [i,[key,,x,z]] of spanViews.entries()){
      if(hotelViews[428-73+i]?.[0]!==key || Math.hypot(spanTours[i][0][0]-x,spanTours[i][0][1]-z)>.001)
        throw Error('Mismatched bridge view and walk '+key)
    }
    for(const [x,z] of [basket,marker,caution,[32.35,118.62],[22,123.88]])
      if(grounds.allowed(x,z,x,z,true,0)) throw Error('Crossed bridge furniture '+[x,z])
    const {strandTours,beachGear,strandViews}=await import('./tideline-plan.js')
    const {coast}=await import('./shore.js')
    for(const [i,[key,,x,z]] of strandViews.entries()){
      if(hotelViews[418-73+i]?.[0]!==key || Math.hypot(strandTours[i][0][0]-x,strandTours[i][0][1]-z)>.001)
        throw Error('Mismatched beach view and walk '+key)
    }
    for(const [x,z] of beachGear)
      if(grounds.allowed(x,z,x,z,true,0))throw Error('Wading through beach gear '+[x,z])
    for(let z=81;z<=140;z+=.1){
      const x=coast(z)+2.35
      if(!grounds.allowed(x,z,x,z-.1,false,0))throw Error('Shoreline blocked '+z)
    }
    const {canalRoutes,palmBed,bedSign,pod,waterEntry,railZ:canalRail} = await import('./canal-plan.js')
    const canal = canalRoutes(poolLobby,lobbyPool)
    // The stair is an optional swim entry, separate from the dry route around the tree.
    for(let i=0;i<=60;i++){
      const x=waterEntry[0]+.02*i,z=waterEntry[1]
      if (!grounds.allowed(x,z,x-.02,z,true,0)) throw Error('Water stair blocked '+[x,z])
    }
    if(grounds.inPool(...waterEntry) || !grounds.inPool(51.42,waterEntry[1]) ||
      grounds.allowed(51.42,waterEntry[1],51.4,waterEntry[1],false,0)) throw Error('Wrong canal edge')
    const {laneTours, gateX, gateZ:laneGate, signs, planter, apron} = await import('./cross-lane-plan.js')
    if (grounds.inPool(apron.x,apron.z)) throw Error('Stone path treated as water')
    const {sunTours, shells, stones, rails} = await import('./sundeck-plan.js')
    const {ochreTours,foot,axis,top,rise:poolRise,kiosk:poolKiosk}=await import('./ochre-plan.js')
    for(const [x,z] of [poolKiosk,[foot+1,axis-.91],[foot+3,axis+.95],[49.87,6.17],[58.3,12.62],[45.03,4.61]]){
      if(grounds.allowed(x,z,x,z))throw Error('North pool fixture '+[x,z])
    }
    for(const k of [-.46,0,.46]){
      const z=axis+k
      for(let x=foot-.22;x<=top+.22;x+=.02){
        if(!grounds.allowed(x,z,x-.02,z)||!grounds.allowed(x,z,x+.02,z))throw Error('North pool stair '+[x,z])
        const step=grounds.height(x,z)-grounds.height(x-.02,z)
        if(step< -1e-6||step>.012)throw Error('Stair gradient '+[x,z,step])
      }
      if(Math.abs(grounds.height(top,z)-grounds.height(foot,z)-poolRise)>.001)throw Error('Terrace rise')
    }
    const {houseTours,carts,railZ,gateZ}=await import('./house-plan.js')
    for(const [x,z] of [...carts,[15.88,-12.49],[14.28,-17],[8.14,-22],[15,-36.42],[19.91,-41.45],[13.29,-39],[10,railZ+1.04]]) {
      if(grounds.allowed(x,z,x-.04,z,true))throw Error('Grill fixture '+[x,z])
    }
    const beachRamp=[[7.29,railZ],[8.04,railZ],[11.56,railZ],[13.73,railZ]]
    for(const d of [-.66,0,.66])for(let x=11.68;x<=14.1;x+=.04){
      if(!grounds.allowed(x,gateZ+d,x-.04,gateZ+d))throw Error('Grill gate '+[x,d])
    }
    const {splashTours,playY,deckY,pool:play,cannons,sign:playSign,rim:playRim}=await import('./splash-plan.js')
    for (const [x,z] of [playSign,...cannons,...playRim,[19.96,-20.06],[18.99,-14.25],[23.5,-22],[23.93,-17.6],[28.62,-19],[24,-28.42],[17.76,-17]]) {
      if(grounds.allowed(x,z,x-.04,z,true))throw Error('Splash fixture '+[x,z])
    }
    for(let j=-14;j<=14;j++){
      const x=play.west+j*.04,z=-16.62,wet=j>0
      if(grounds.inPool(x,z)!==wet || Math.abs(grounds.height(x,z)-(wet?playY:deckY))>.001 ||
         grounds.allowed(x,z,x-.04,z,false)===wet || !grounds.allowed(x,z,x-.04,z,true) ||
         !grounds.allowed(x,z,x+.04,z,true))throw Error('Splash entry '+[x,z])
    }
    const {courtWalks,ladders,game,pods,loungers}=await import('./pool-court-plan.js')
    for (const [x,z] of [game,...pods,...loungers,...ladders]) {
      if (grounds.allowed(x,z,x-.04,z,true)) throw Error('Island fixture '+[x,z])
    }
    for(const [x,z,k] of ladders){
      const a=x+.59
      if(grounds.inPool(a,z-.55*k)||!grounds.inPool(a,z+.62*k))throw Error('Island waterline '+[x,z])
      for(let j=-10;j<=12;j++){
        const b=z+j*k*.05
        if(!grounds.allowed(a,b,a,b-.05*k,true)||!grounds.allowed(a,b,a,b+.05*k,true))throw Error('Island swim entry '+[a,b])
      }
    }
    for(const [a,b,y,Y] of sections){
      for(const [x,h] of [[a,y],[(a+b)/2,(y+Y)/2],[b,Y]]){
        if(Math.abs(grounds.height(x,31)-h)>.001)throw Error('Beach landing elevation '+x)
      }
    }
    for(const z of [5,12,19,28,31,36]){
      if(Math.abs(grounds.height(13.88,z)-walkHeight(z))>.001)throw Error('Promenade grade '+z)
    }
    for(const [x,z] of [[13.03,27.79],[24.83,24.73],[27.36,27.85],[23.04,22.39],[24.1,26.98],[17.83,32.23],[24.42,29.1]]){
      if(grounds.allowed(x,z,x-.02,z))throw Error('Beach path fixture '+[x,z])
    }
    const {southAt,shadeRows,terraces,southPath,grillPoint,frontageShift}=await import('./south-walk-plan.js')
    const {boulevardTours:outdoor,flights:outsideStairs}=await import('./boulevard-plan.js')
    // The two red pavement tours share the last turn across the filmed
    // entrance. Its posts are outside the hotel collision solver.
    const curb=outdoor[17]
    for(let i=1;i<curb.length;i++){
      const [x,z]=curb[i-1], [a,b]=curb[i]
      const n=Math.ceil(Math.hypot(a-x,b-z)/.025)
      for(let k=0;k<=n;k++){
        const u=x+(a-x)*k/n, v=z+(b-z)*k/n
        if(!walkable(u,v,0))throw Error('Blocked boulevard return '+[u,v])
      }
    }
    for(const {x,w,foot,top} of outsideStairs){
      const z=-(foot+top)/2
      for(const side of [-1,1])for(const level of [0,1]){
        const edge=x+side*(w/2-.29)
        if(grounds.allowed(edge-side*.01,z,edge+side*.01,z,false,level))throw Error('Outdoor stair side entry')
      }
    }
    const {planPoint:fromSite}=await import('./site-grid.js')
    const {courtTours,pots,pillars,courtCenter,rotunda}=await import('./rotunda-plan.js')
    const {toAquariumDoor,fromAquariumDoor,hotelLook}=await import('./hotel-route.js')
    // Staggered flights do not share a ramp or a common upper comb.
    for(const f of mallFlights){
      const floor=grounds.height(121.8,1.51,0)
      const run=f.high-f.low
      for(const t of [0,.05,.25,.5,.75,.95,1]){
        const x=f.low+run*t
        if(Math.abs(grounds.height(x,f.axis,0)-floor-4.33*t)>.002)throw Error('Mall slope '+x)
        for(const k of [-1,1])for(const level of [0,1])
          if(grounds.allowed(x,f.axis+k*.42,x,f.axis+k*.91,false,level))throw Error('Mall flight side entry')
      }
    }
    const endOfAscent=fromAquariumDoor.at(-1)
    const returnLook=hotelLook(...endOfAscent,1,1,0,endOfAscent)
    if(!returnLook || returnLook[0]>=endOfAscent[0] || returnLook[1]>=endOfAscent[1])
      throw Error('Aquarium return should face the gallery from the upper landing')
    for (const [key, , x, z, , , level] of hotelViews) {
      if (!walkable(x, z, level)) throw Error('Invalid hotel position ' + key)
    }
    // Sample off-centre door approaches on both sides of the hinges.
    // The centre of a walker must stay clear even when only one leaf opens.
    for(const side of [-1,1])for(let i=-8;i<=8;i++)for(let j=0;j<=70;j++){
      const {radius:r,door,wall}=southLink
      const x=door+i*.108,z=wall+side*j*.039
      if(!grounds.allowed(x,z,x,z,false,1))throw Error('Bay door blocked '+[x,z])
      for(const k of [-1,1]){
        const a=baySwing(x,z,k)
        const dx=x-door-k*r,dz=z-wall
        const t=Math.min(r,Math.max(0,-k*dx*Math.cos(a)+k*dz*Math.sin(a)))
        if(Math.hypot(dx+k*t*Math.cos(a),dz-k*t*Math.sin(a))<.285)
          throw Error('Bay leaf sweep '+[x,z,k,a])
      }
    }
    for(const [x,z] of [[92.88,6.12],[96.51,6.08],[96.6,4.05],[87.99,9.29],[95.88,9.53]])
      if(grounds.allowed(x,z,x,z,false,1))throw Error('Vestibule wall or planter '+[x,z])
    for(const [x,z] of [[72.85,123.42],[78.61,127.14],balcony.bench,[81.94,135.02],[80.54,141.86],drivePoint(81.55,96),drivePoint(81.55,98),[102,8.818],[90.55,10.66],[105.49,16.29],[103,81.058]]){
      for(const free of [true,false])if(grounds.allowed(x,z,x,z,free,1))throw Error('Lift hall barrier '+[x,z])
    }
    // 10:48–52. The bench backs onto a void. Test both ends of the
    // newly exposed width and both walk modes along the clear approach.
    for (const free of [true,false]) {
      const {left,right,back,edge,bench,jamb}=overlook
      for(const x of [left+.1,bench[0],right-.1]){
        for(const z of [back+.17,edge-.1,edge+.08,bench[1]])
          if(grounds.allowed(x,z,x,z+.03,free,1))throw Error('Unprotected gallery edge '+[x,z])
      }
      for(let x=70.48;x<77.2;x+=.04)
        if(!grounds.allowed(x,125.79,x-.04,125.79,free,1))throw Error('Bench approach blocked '+x)
      if(grounds.allowed(jamb[0]+.16,jamb[1]-.08,...jamb,free,1))throw Error('Walk through portal jamb')
    }
    for (const free of [true,false]) {
      const {bench,nose,turnZ,insetX}=liftHall
      for(const [x,z] of [bench,[nose+.07,turnZ+.04],[insetX,121.88]])
        if(grounds.allowed(x,z,x-.04,z,free,1))throw Error('Lift furniture or return '+[x,z])
      for(const [x,z] of [[81.69,121.66],[80.88,129.15],[80.07,119.36]])
        if(!grounds.allowed(x,z,x-.04,z,free,1))throw Error('Blocked lift aisle '+[x,z])
    }
    // 08:03–04. The former opaque partition and waiting bench are the
    // outer aisle. The new bench backs onto the dark end of the gallery.
    for(const free of [true,false]){
      for(const z of [118.95,120.56,121.41,122.24])
        for(let x=77.67;x<79.94;x+=.04)
          if(!grounds.allowed(x,z,x-.04,z,free,1))throw Error('Closed lift aisle '+[x,z])
      if(!grounds.allowed(59.63,111.18,59.61,111.18,free,1))throw Error('Duplicate sofa by window')
    }
    for(const z of [96.22,97,97.78])for(let x=80.26;x<82.58;x+=.04){
      if(!grounds.allowed(...drivePoint(x,z),...drivePoint(x-.04,z),false,1))throw Error('Link threshold '+[x,z])
    }
    for (const [i,[key,,x,z]] of courtDoorShots.entries()) {
      if(hotelViews[530+i-73]?.[0]!==key||Math.hypot(courtDoorTours[i][0][0]-x,courtDoorTours[i][0][1]-z)>.001)
        throw Error('Crossing preset '+key)
    }
    for(const [i,[name,,x,z]] of screenViews.entries()){
      const [X,Z]=screenTours[i][0]
      if(!hotelViews.some(v=>v[0]===name)||Math.hypot(X-x,Z-z)>.001)
        throw Error('Screen walk origin '+name)
    }
    for(const free of [false,true]){
      for(const point of [crossing.caution,[99.25,95.5],[100.44,93.82],[101.52,91.96],[95.82,95.63],[101.64,90.68],[103,98.38]]){
        const [x,z]=point
        if(grounds.allowed(x,z,x+.01,z,free,1))throw Error('Open guard or sign '+point)
      }
      for(const [x,z] of [[95.82,96.06],[100.44,95.45],[101.61,95.36],[102.2,95.88],[103.77,94.3],[102.89,86.61]])
        if(!grounds.allowed(x,z,x,z+.02,free,1))throw Error('Screen elbow '+[x,z])
    }
    // At 11:23–27 the yellow sign enters on the right, before the pier
    // passes the viewer. Project its centre at a 16:9 vertical FOV of 74°.
    let lastSignX=1
    for(const key of ['slats-trees','slats-pier','slats-sign']){
      const [,,x,z,yaw,pitch]=screenViews.find(v=>v[0]===key)
      const dx=crossing.caution[0]-x,dz=crossing.caution[1]-z
      const depth=(-dx*Math.sin(yaw)-dz*Math.cos(yaw))*Math.cos(pitch)+(.4-1.64)*Math.sin(pitch)
      const u=.5+(dx*Math.cos(yaw)-dz*Math.sin(yaw))/(2*depth*Math.tan(37*Math.PI/180)*16/9)
      if(!(depth>0 && u>.5 && u<lastSignX))throw Error('Caution sign framing '+[key,u])
      lastSignX=u
    }
    // A reverse walk must finish facing the hotel (-X), not the blank return wall.
    const towardDoor=hotelLook(96,97.07,1,-1,0,screenTours.at(-1).at(-1))
    if(!towardDoor || towardDoor[0]>=95 || Math.abs(towardDoor[1]-97.07)>.05)
      throw Error('Reverse gallery turn '+towardDoor)
    // Trace the moving leaf including the offset of its projecting pull.
    for(const offset of [-.78,-.49,0,.49,.78]){
      for(let dx=-1.5;dx<2.9;dx+=.02)for(const k of [-1,1]){
        const x=crossing.door+dx,z=crossing.axis+offset
        const angle=crossingAngle(x,z,k)
        const dz=offset-k*crossing.radius
        const u=Math.sin(angle),v=-k*Math.cos(angle)
        const t=Math.max(0,Math.min(crossing.radius,dx*u+dz*v))
        const handle=crossing.radius-.139
        if(Math.hypot(dx-u*t,dz-v*t)<.284||Math.hypot(dx-u*handle,dz-v*handle)<.312)
          throw Error('Moving door obstructs crossing '+[k,x,z,angle])
      }
    }
    for(const free of [true,false]){
      for(const [x,z] of [crossing.insidePot,...crossing.pots,[crossing.far,96.03],[crossing.far,98.18]])
        if(grounds.allowed(...drivePoint(x,z),...drivePoint(x-.01,z),free,1))throw Error('Walk through bridge pot or reveal '+[x,z])
      for(const z of [96.57,97,97.77])
        if(!grounds.allowed(...drivePoint(crossing.far,z),...drivePoint(crossing.far-.02,z),free,1))throw Error('Opening onto screens '+z)
    }
    const aisleHeight=grounds.height(87,-18.42,1)
    for(const [x,z,rise] of [[85.75,-18.42,0],[85.41,-18.42,.15],[84.62,-18.42,.30],[87,-29,0]]){
      if(Math.abs(grounds.height(x,z,1)-aisleHeight-rise)>.01)throw Error('North threshold '+[x,z])
    }
    // 11:33–36. The previous square corner cuts through the watch display.
    // Sample the aisle, the wall itself and the opposite glass guard.
    for(const free of [false,true]){
      for(const [x,z] of [[104.74,11.23],[104.73,12.06],[well.right+.06,17],...southLink.palms])
        if(grounds.allowed(x,z,x-.05,z,free,1))throw Error('Stair gallery barrier '+[x,z])
      for(let z=13.24;z<20.86;z+=.073)for(const x of [103.92,104.41,104.82])
        if(!grounds.allowed(x,z,x,z+.01,free,1))throw Error('Right of the stair '+[x,z])
    }
    // Gallery widening, and the outer nosing of the fan stair.
    for (const [x, z] of [
      [63.54,132.96], northPoint(74.5,-14), northPoint(80,-8.6), northPoint(80,-20.7), [53,-17.37], [60.8,-17.37], [76.9,139.91],
      [71.5, 112.55],
      [79.97, 119.65],
      [64.02, 132.13],
      [73.7, 131.87],
      [73.61, 126.3],
      [75.66, 125.94],
      // Pass just inside the diagonal display wall and clear its pot.
      [103.19, 11.69],
      [104.74, 12.69],
      [104.74, 44.94],
      [105.3, 44.938],
      [105.3, 49.754],
      [102.05,52.162],[103.95,52.162],
      [104.16, 16.12],
      [103, 63],
      [73.65, 6],
    ]) {
      if (!grounds.allowed(x, z, x - 0.03, z, false, 1)) throw Error('Blocked gallery or fan stair ' + [x, z])
    }
    if (grounds.height(71.75,9.96,1)-grounds.height(67.5,9.96,1)<.2)
      throw Error('Timber treads must turn toward the side landing')
    // The six-metre ramp and the stone stair beside it share landings,
    // but only the ramp has a continuous longitudinal grade.
    const rampBase=grounds.height(74.4,10,1)
    for(let j=0;j<=40;j++){
      const x=74.4+6*j/40
      if(Math.abs(grounds.height(x,10,1)-rampBase-.24*j/40)>.002)
        throw Error('Discontinuous gallery approach '+x)
      const stairX=74.4+1.09*j/40
      if(Math.abs(grounds.height(stairX,7.68,1)-rampBase-(j<20?.12:.24))>.002)
        throw Error('Missing cafe tread '+stairX)
    }
    for(const [x,y] of [[74.2,6.99],[74.35,7.11],[74.5,7.11],[74.71,7.23],[75.18,7.23]]){
      if(Math.abs(grounds.height(x,1.269,1)-y)>.002)throw Error('Retail tread '+x)
    }
    const wood = grounds.height(checkin.center, 3.2, 1)
    for(const [x,z] of [[70.12,7.23],[71.75,7.68],[71.75,10],[74.4,10]]){
      if(Math.abs(grounds.height(x,z,1)-wood)>.001)throw Error('Step between proa and ramp')
    }
    const shop = grounds.height(76.46,1.28,1)
    for(const [x,z] of [[59.83,1.75],[checkin.center,12],[fan.door,fan.side]]){
      if(Math.abs(wood-grounds.height(x,z,1)-.24)>.001 || Math.abs(shop-wood-.24)>.001)
        throw Error('Missing one pair of hall steps '+[x,z])
    }
    for(const [x,z] of [[fan.front,1.1],[fan.door-1.23,fan.side],fan.drum,fan.windowDrum,fan.boat,...fan.bed,...fan.lowTables.map(z=>[fan.lowRow,z]),...fan.glassPlants.map(z=>[terraceGlassX(z)+.6,z]),fan.bar,fan.stage,...salonGroups,[72.54,-.887]]){
      if(grounds.allowed(x,z,x-.03,z,false,1))throw Error('Walked through hall glazing or furniture '+[x,z])
    }
    // Reproduce the former blanket furniture stops in both directions.
    // Finish the second line just short of the existing boat plinth.
    for(const [a,b,z] of [[69.12,64.4,1.64],[70.67,67.98,5.02],[68.22,65.91,2.54],[69.35,67.07,4.12]]){
      for(const sign of [-1,1]){
        let x=sign<0?a:b
        for(let j=1;j<=100;j++){
          const target=x+sign*(a-b)/100
          if(!grounds.allowed(target,z,x,z,false,1) || Math.abs(grounds.height(target,z,1)-wood)>.001)
            throw Error('Obstruction on proa timber '+[target,z])
          x=target
        }
      }
    }
    for(const {chairs,stool} of carpetSets){
      for(const {x,z} of stool?[...chairs,stool]:chairs)
        if(grounds.allowed(x,z,x-.03,z,false,1))throw Error('Walked into carpet seat '+[x,z])
    }
    if(Math.hypot(fan.windowDrum[0]-fan.hinge,fan.windowDrum[1]-fan.side)>fan.windowRadius ||
        terraceGlassX(16)-terraceGlassX(12)<3)throw Error('Disconnected drum or squared glazing')
    for(const z of [12.42,14.93]){
      const x=terraceGlassX(z)
      if(grounds.allowed(x,z,x+.04,z,false,1) || !grounds.allowed(x+.7,z,x+.74,z,false,1))
        throw Error('Sloping terrace boundary '+[x,z])
    }
    if(!grounds.allowed(70.35,9.96,70.32,9.96,false,1))
      throw Error('Former post still obstructs café sightline')
    // A free lap around all four faces of the proa, including the old
    // plinth and partition. No unmodelled step at the two floor joins.
    for(const [x,z] of [[68.5,15.91],[71.75,14.92],[74.65,14.04]]){
      if(!grounds.allowed(x,z,x,z-.03,false,1))throw Error('Old gallery partition '+x)
    }
    for(const x of [76.627,81.933]){
      if(!grounds.allowed(x,8.48,x,8.45,false,1))throw Error('Ghost café post '+x)
    }
    for(const [x,z] of [fan.galleryPier,[78.9,16.8],[67.67,16.8],[77.44,16.8]]){
      if(grounds.allowed(x,z,x,z-.03,true,1))throw Error('Gallery wall missing '+x)
    }
    for(const sign of [-1,1]){
      for(let i=-85;i<=85;i++){
        const z=fan.galleryPier[1]+i*.025
        for(const x of [71.75,74.9,75.44,76.4])
          if(!grounds.allowed(x,z,x,z-sign*.025,false,1))throw Error('Gallery passage '+[x,z])
      }
      for(let i=-60;i<=60;i++){
        const [x,z]=gatePoint(0,i*.025)
        if(!grounds.allowed(x,z,...gatePoint(0,(i-sign)*.025),false,1))throw Error('Obstructed glass door '+i)
      }
      if(grounds.allowed(...gatePoint(sign*terraceGate.half,.7),...gatePoint(sign*.75,.7),false,1))
        throw Error('Missing open door leaf')
    }
    for(const v of [-2.91,0,2.91]){
      const [x,z]=proaPoint(islandOffset(v),v)
      if(grounds.allowed(x,z,x,z-.02,false,1))throw Error('Missing rotated pedestal '+v)
    }
    for(const z of [14.31,15.62,16.92,18.41,20.98]){
      if(!grounds.allowed(71.75,z,71.75,z-.02,false,1))throw Error('Gallery to terrace '+z)
    }
    if(!grounds.allowed(67.43,18.7,67.46,18.7,false,1))throw Error('Old glass wall on the terrace')
    // Walk the timber aisle outside the two tables, then return along
    // the carpet and between the separate planter and the terminal.
    const lap=[[62.96,3.1],[63.34,.82],[68.63,.82],[70.14,5.34],[70.05,8.94],
      [68.62,9.81],[63.6,9.15],[63.48,6.1],[63.11,4.21],[62.96,3.1]]
    for(const x of [63.47,68.34]){
      for(let i=1;i<=170;i++){
        const z=-2.6-i*.02
        if(!grounds.allowed(x,z,x,z+.02,false,1) || Math.abs(grounds.height(x,z,1)-grounds.height(x,z+.02,1))>.01)
          throw Error('Blocked gap between bamboo beds '+[x,z])
      }
    }
    for(let i=1;i<lap.length;i++){
      const [x,z]=lap[i-1], [X,Z]=lap[i]
      let a=x,b=z
      for(let j=1;j<=130;j++){
        const u=x+(X-x)*j/130,v=z+(Z-z)*j/130
        const steps=[0,.4].reduce((n,d)=>n+Number(u>=carpetLip(v)+d)-Number(a>=carpetLip(b)+d),0)
        if(!grounds.allowed(u,v,a,b,false,1) ||
           Math.abs(grounds.height(u,v,1)-grounds.height(a,b,1)-.12*steps)>.026)
          throw Error('Obstruction beside proa '+[u,v])
        a=u;b=v
      }
    }
    const rise = shop - grounds.height(checkin.center, 12, 1)
    if (Math.abs(rise - 0.48) > 0.001) throw Error('Unexpected retail step rise')
    for (const [x, z, px, pz] of [
      [79,plaza.edge+.02,79,plaza.edge-.02],
      [79,plaza.axis-.72,79,plaza.edge-.03],
      [plaza.foot-.02,plaza.axis+.72,plaza.foot+.02,plaza.axis+.72],
      [81,landing.rail-.02,81,landing.rail+.02],
      [well.right - 0.02, 16, well.right + 0.02, 16],
      [102.55, well.foot + 0.02, 102.55, well.foot - 0.02],
      [mall.start + 3, mall.back + 0.02, mall.start + 3, mall.back - 0.02],
      [mall.left + 3, mall.axis + .78, mall.left + 3, mall.axis + .85],
    ])
      if (grounds.allowed(x, z, px, pz, false, 1)) throw Error('Lateral void entry ' + [x, z])
    // The old hard stop at v=18 now joins the corner sidewalk. Verify
    // the path out from the door and keep testing the adjacent lamp.
    for(let i=0;i<=30;i++){
      const [x,z]=outside(0,15+i/10)
      if(!grounds.allowed(x,z,x,z,false,1))throw Error('North apron disconnected '+[x,z])
    }
    const [laneX,laneZ]=southAt(1.4,48)
    if(!grounds.allowed(laneX,laneZ,laneX,laneZ,false,0)) throw Error('South carriageway blocked')
    // The former glass infill and planters were removed. Cross beneath
    // the oblique Sea Grill portal and check its actual piers instead.
    const through=[[-8,9],[-8,4],[-7,1],[-5.4,-1],[-4.3,-4]]
    for(let i=1;i<through.length;i++){
      const [a,b]=through[i-1], [c,d]=through[i]
      for(let j=0;j<=45;j++){
        const [x,z]=southAt(a+(c-a)*j/45,b+(d-b)*j/45)
        if(!grounds.allowed(x,z,x,z,false,0))throw Error('Sea Grill passage blocked '+[x,z])
      }
    }
    // The last two canopies now span open entries. Walk from the
    // pavement into all three doors; test actual obstacles beside them.
    for(const s of [58.57,66.76,75.4]){
      for(let i=0;i<=60;i++){
        const [x,z]=southAt(-5.47-.1*i,s)
        if(!grounds.allowed(x,z,x,z,false,0))throw Error('South shop entry blocked '+[x,z])
      }
    }
    if (!grounds.allowed(149,-16,148.97,-16,false,0)) throw Error("Former SUV bay blocks approach")
    for(const [x,z,level] of [
      ...[grillPoint(-5.39,6.27),grillPoint(-5.39,.28),grillPoint(-6.45,7.21),[-7.77+frontageShift,7.31],[-1.84,15.9],[-1.4,48],[-1.82,1.87],
        ...shadeRows.map(s=>[-2.67,s]),...terraces.filter(([a])=>a<55).map(([a,b,d])=>[d+frontageShift,(a+b)/2]),
        [-8.05,56.68],[-7.46,61.075],[-6.89,64.03],[-6.89,69.33],[-8.29,72.81],[-8.29,78.01]]
        .map(p=>[...southAt(...p),0]),
      [150.27,-4.6,0],[146.02,-6.23,0],[68.53,106.09,0],[65.4,106.99,0],
      [153.99,-43.2,0],[155.98,-52.7,0],[156.14,-78.44,1],[151.5,-80,1],[158.52,-75,1],[157.64,-73.5,1],
      ...[...pillars,...pots].map(([x,z])=>[...fromSite(courtCenter[0]+x-rotunda.x,courtCenter[1]+z-rotunda.z),0]),
      ...[[135.9,-26.5],[116.91,32],[116.43,38.2],[134,54.56],[103,35.3],[98.55,37.5],[96.8,36],[108,59.6],[92,64],[109,51.8],[139,-4.91],[124.04,-21.1],[118.52,-18.38],[117.5,-22.31],[126.02,-19.85],[114.3,-10.05],[142.04,-4.8]].map(p=>[...p,0]),
      ...[[1.6,0],[3.08,3.77],blocks.bin,...blocks.tables.map(s=>[s,9.31]),[-16.34,4.6],[-.63,14.36]].map(a=>[...outside(...a),1]),
      [...upperCourt.lounge,2], [...upperCourt.heart,2], [99.12,-27.25,2], [100.61,-24.59,2],
      ...upperCourt.tables.map(x=>[x,upperCourt.tableZ,2]),
      ...upperCourt.stands.map(x=>[x,upperCourt.front-.34,2]),
      [85.7,-20.44,1],[90.41,-22.47,1],[89.03,-31.61,1],[85,-33.42,2],
      [...plaza.pier,1],[...plaza.pot,1],[79,-11.65,1],[79,-10,1],[79.26,-8.54,1],[80,-4.76,1],
      [...landing.sign,1],[83.83,-3.96,0],[83.82,-8.15,0],[87.49,-4.14,0],[85,3.54,1],[87,-2,1],...[...landing.tables,...landing.stools].map(([x,z])=>[x,z,1]),[landing.pier,3.032,1],[78.16,4.68,1],[80,4,1],
      ...[diningPlan.display,diningPlan.tower,diningPlan.palm,diningPlan.menu,diningPlan.counter,
        diningPlan.host,diningPlan.bar,[74.18,131.94],[59.47,128.71],[59.47,131.42],[57.36,130.1],[61.7,127.61],[71.98,138.12],
        [49,140.13],[diningPlan.seaX,140.13],[diningPlan.wing.front+.01,140.13],[46,145.74],[43,134.52],[45,146],[34,142.12],[31.95,146],[42,157.45],[38,134.52],[57.35,151]].map(p=>[...p,2]),
      ...gourmet.piers.map(x=>[x,gourmet.pierZ,0]),
      ...[palmBed,bedSign,pod,[50.13,canalRail],[44.15,121.04],...signs,planter,[gateX,laneGate],[50.36,100],[46.55,102.44],[49.81,108.49],[51,113.01]].map(([x,z])=>[x,z,0]),
      ...[...shells,...stones,...rails.flat()].map(([x,z])=>[x,z,0]),
      ...gourmet.tables.map(([x,z])=>[x,z,0]),
      [gourmet.x,gourmet.face,0],[73,119,1],[71.8,119.1,1],[77.4,117.78,0]]){
      if (grounds.allowed(x,z,x-.03,z,false,level)) throw Error('Walked through fixture or void '+[x,z,level])
    }
    // The old window, former window seat and old bar are now clear floor.
    for(const [x,z,level] of [[147.72,-7.06,0],[99.87,22.73,0],[142,-16,0],[123,48.18,0],[40.5,140.13,2],[42.18,140.13,2],[44.3,148.54,1],[39,150.52,1]]){
      if(!grounds.allowed(x,z,x-.03,z,false,level))throw Error('Closed aisle '+[x,z,level])
    }
    // Connect the beach auto-walk endpoint to the north stair and continue
    // from its interior endpoint across the existing lounge, in both directions.
    const beachToHall = [...dbAccess, ...ochreTours[0].slice(2), ...fanWalk.slice(0,7).reverse()]
    for (const [points, start, end] of [
      [beachToHall,0,1], [beachToHall.slice().reverse(),1,0],
      ...forkTours.map(p=>[p,0,0]),
      ...courtEntryTours.map(p=>[p,0,0]),
      ...boutiqueTours.map(path=>[path,0,0]),
      ...railTours.flatMap(path=>[[path,1,1],[path.slice().reverse(),1,1]]),
      [[[72.45,136.65],[72.45,138.95],[74.9,138.95]],0,0],
      ...spaHallTours.map(path=>[path,0,0]),
      ...readingTours.flatMap(p=>[[p,0,0],[[...p].reverse(),0,0]]),
      ...porchTours.map(p=>[p,0,0]),
      // The dining and dry shelf walks must both connect to the first
      // bridge, even when approached from the reverse side of the host.
      [[...dining.slice().reverse(),...porchTours[0].slice(1,4),poolLobby[0]],0,0],
      [[shelfWalk[0],...porchTours[0].slice(3).reverse(),poolLobby[0]],0,0],
      ...spanTours.map(p=>[p,0,0]),
      ...strandTours.map(p=>[p,0,0]),
      ...canal.slice(0,-2).map(p=>[p,0,1]),[canal.at(-2),0,0],[canal.at(-1),1,0],
      ...laneTours.map(p=>[p,0,0]),
      [[...laneTours[0]].reverse(),0,0],
      ...sunTours.map(p=>[p,0,0]),
      ...ochreTours.map(p=>[p,p[0][0]>52?1:0,p.at(-1)[0]>52?1:0]),
      ...houseTours.map(p=>[p,0,0]),[beachRamp,0,0],[[...beachRamp].reverse(),0,0],
      ...splashTours.map(p=>[p,0,0]),
      ...courtWalks.map(p=>[p,0,0]),[dbAccess,0,0],[beachApproach,0,0],[[[13.88,38],[13.88,6],[13.88,-10.5]],0,0],
      // The lower hall and the pavement across the drive have separate
      // tours. A splice through the rotunda is not a pedestrian crossing.
      [southPath,0,0],
      [[[149.98,-21.22],...outdoor[0]],0,1],[outdoor[15],1,0],[outdoor[16],0,1],
      [[[153.3,-54],[153.3,-59.1],[153.3,-54]],0,0],
      [[[159.3,-67],[159.3,-64],[159.3,-67]],1,1],
      ...courtTours.map(path=>[path,0,0]),[toAquariumDoor,1,0],[fromAquariumDoor,0,1],
      ...streetTours.map(path=>[path,1,1]),
      [upperWalk,2,2],[upperLoop,2,2],[agencyVisit,2,2],
      [coffeeRise,1,2],[coffeeWalk,1,1],[courtLoop,1,1],[sideAisle,1,1],[shopSteps,1,1],[shopLine,1,1],[shopReturn,1,1],[shopBranch,1,1],
      [directoryWalk,1,1],[plazaDown,1,0],[plazaWalk,1,1],[deskWalk,1,1],[deskReturn,1,1],[palmWalk,1,1],[deskCross,1,0],
      [fanWalk,1,0],[fanReturn,0,1],[proaWalk,1,0],[[...proaWalk].reverse(),0,1],[courtWalk,1,1],[courtWalk.slice(0,6),1,0],[seatsWalk,1,1],
      [wellWalk, 1, 0],
      ...[...bayTours,...hallTours,...reefTours,...voidTours,...trenchTours,...coffeeCornerTours,...cafePassTours].flatMap(path=>[[path,1,1],[[...path].reverse(),1,1]]),
      ...wellTours.slice(0,-2).map(path=>[path,1,1]),
      // Extend the mid-flight preset to the upper landing. A reversed
      // traversal changes levels only after leaving the sloped surface.
      [[wellWalk[1],...wellTours.at(-2)],1,0],[wellTours.at(-1),0,1],
      [aquariumReturn, 1, 0], [aquariumWalk, 1, 1], [southTour, 1, 1], [shopWalk, 1, 1],
      [shopWalk.slice(0, 5), 1, 0],
      [
        wellWalk.slice(0, 2).concat([
          [102.65, 17],
          [102.65, 22.1],
        ]),
        1,
        1,
      ],
      [
        [
          [103, 44.938],
          [105.3, 44.938],
          [103, 44.938],
          [103, 49.754],
          [105.3, 49.754],
          [103,49.754],[102.05,52.162],[103.95,52.162],[103,54],
        ],
        1,
        1,
      ],
      [[[71.42, 105.71], [71.42,107.49], [71.55,107.49], [71.55, 112.48], [66.59, 112.48], ...spaWalk.slice(10)], 0, 1],
      [spaWalk, 0, 1],
      [counterWalk, 0, 0],
      [windowWalk, 1, 1], [returnWalk, 1, 1],
      [[[71.51,110.83],[71.51,111.94],counterWalk[0]],0,0],
      [[[78.8,116.92],[78.8,121.53],counterWalk.at(-1)],0,0],
      [hostWalk,2,2], [[[61.7,130.1],[61.7,135.33]],2,2],
      [poolLobby, 0, 1], [lobbyPool, 1, 0],
      ...receptionTours.flatMap(path=>[[path,1,1],[path.slice().reverse(),1,1]]),
      // The old queue ran across this axis.
      [[[73.5,141.24],[69.01,141.24],[65.94,140.37],[62.52,139.22]],1,1],
      // Enter left of the Devarana sign, pass between the counter and
      // case and go out through the tall door. Also test both new views.
      [[[68.51,136.65],[68.51,134.32],[72.45,134.32],...spaWalk.slice(5)],0,1],
      [[[71.75,132.35],[72.45,132.36],...spaWalk.slice(5)],0,1],
      [[[72.47,134.24],[72.45,132.36],...spaWalk.slice(5)],0,1],
      [[[60.48,136.65],[60.48,132.21]],0,0],
      [[[lobbyEsc.x+.72,119.65],[lobbyEsc.x+.72,141.74]],0,1],
      [[[59.36,125.46],[60.61,125.94],[62.52,126.09],[62.52,139.22]],1,1],
      [diningWalk, 1, 2],
      [[...besideRug.slice(0,6),...diningWalk.slice(5)],1,2],
      [stairUp,1,2], [stairDown,2,1], [stairDesk,2,1], [stairDetail,1,2], [stairBack,1,2],
      [stairPassage,1,1], [stairPassage.slice().reverse(),1,1],
      [[[69.07,140.74],...diningWalk.slice(0,-aquaHall.length).reverse()],2,1],
      [[[76.91,126.31],[69.7,126.41],[65.2,122.93],[58.41,122.93]],2,2],
      // Both sides of the service island must lead back to the lobby stairs.
      [[...diningWalk.slice(0,-2),...aquaAisle],1,2],
      [aquaAisle,2,2],
      ...oceanTours.map(path=>[path,1,1]),
      [seaWalk,1,1],[seaWalk.slice().reverse(),1,1],
      // A free path across the front of the rug to the counter and
      // back between the low bench and the performance area.
      [[[46,140.75],[46,148.03],[47.3,148.03],[47.3,140.75]],1,1],
      // Both sides of the opening remain accessible in both directions.
      ...[139.94,141.04].map(z=>[[[56,z],[53,z],[56,z]],1,1]),
      // Cross the former timber screen beside the crescent, both ways.
      [[[60,141.53],[56.5,141.53],[60,141.53]],1,1],
      [[[67.28,138.25],[67.28,136.56]],1,1],
      // Pass behind the pier, turn into the narrow strip between rock and
      // railing, follow the bend and rejoin the long side of the void.
      [[[111.28,-1.76],[111.26,1.78],[116.91,1.78],[116.91,6.16],
        [117.12,7.11],[118.33,7.54],[121.26,7.54]],1,1],
      // Bambu is on the carpet. Check the cross-aisle and the restored
      // strip in front of the timber seating on the former bar site.
      [[[59.83,1.75],[59.83,.79],[58.06,.89],[55.26,.78]],1,1],
      [[[63.46,-2.15],[68.83,-2.15],[68.83,.76]],1,1],
      [[[49.04,145.22],[49.04,149.06],[49.04,150.91]],1,1],
      [[[38.46,149.45],[38.46,ocean.far-.43],[39.23,ocean.far-.43]],1,1],
      [[[75.72,133.1],[75.72,137.75],[75.72,133.1]],1,1],
      [[[78.12,131.8],[78.12,137.75],[78.12,131.8]],2,2],
      [northWalk, 1, 2],
      // Each lane must also allow a mid-flight reversal without a floor jump.
      ...[-.72,.72].flatMap(offset=>{
        const x=lobbyEsc.x+offset, z=lobbyEsc.foot, top=lobbyEsc.head
        const point = z => northPoint(north.stairs+offset,z)
        const lower = point(north.foot+.98), upper = point(north.head-1.13)
        return [
          // Both North belts, including retreat from either landing.
          [[lower,upper],1,2],
          [[lower,point(north.head+.54),lower],1,1],
          [[upper,point(north.foot-.54),upper],2,2],
          [[[plaza.head-.54,plaza.axis+offset],[plaza.foot-.48,plaza.axis+offset],[plaza.head-.54,plaza.axis+offset]],1,1],
          [[[plaza.foot+.87,plaza.axis+offset],[plaza.head+.46,plaza.axis+offset],[plaza.foot+.87,plaza.axis+offset]],0,0],
          [[[x,z-1.2],[x,top+1.2]],0,1],
          [[[x,z-1.2],[x,top-.5],[x,z-1.2]],0,0],
          [[[x,top+1.2],[x,z+.5],[x,top+1.2]],1,1]
        ]
      }),
      ...[...loungeWalks,...liftTours,...courtDoorTours,...screenTours].map(path=>[path,1,1]), [liftWalk,1,1], [liftExit,1,1], [sideWalk,1,1],
      [crossWalk,1,1], [southWalk,1,1], [linkWalk, 1, 0],
    ]) {
      for (const reverse of [false, true]) {
        const track = reverse ? points.slice().reverse() : points
        let [px, pz] = track[0],
          level = reverse ? end : start
        for (let i = 1; i < track.length; i++) {
          const [a, b] = track[i - 1],
            [x, z] = track[i]
          const count = Math.ceil(Math.hypot(x - a, z - b) / 0.043)
          for (let j = 1; j <= count; j++) {
            const xx = a + ((x - a) * j) / count,
              zz = b + ((z - b) * j) / count
            if (!grounds.allowed(xx, zz, px, pz, false, level))
              throw Error('Hotel obstruction ' + [xx, zz, level])
            const height = grounds.height(px, pz, level)
            level = advanceFloor(xx, zz, level, px, pz)
            if (Math.abs(grounds.height(xx, zz, level) - height) > 0.16)
              throw Error('Discontinuous floor ' + [xx, zz, level])
            px = xx
            pz = zz
          }
        }
        if (level !== (reverse ? start : end)) throw Error('Wrong floor ' + level)
      }
    }
    for (const [x, z, l] of [
      [64.2, 134.87, 0],
      [70.53,135.27,0], [70.49,133.36,0], [69.49,133.13,0],
      [67.73,134.21,0], [70.45,132.35,0], [74.06,132.35,0],
      [70.92,129.38,0], [74.95,129.38,0], [67.46,137.9,0],
      [65, 124.1, 1],
      [66.4, 130, 1],
      [64.5, lobbyEsc.corner, 1], [lobbyEsc.sea, 123, 1],
      [...lobbyWindow.drift,1], [...lobbyWindow.pot,1], [...lobbyWindow.console,1],
      ...[balcony.pier,balcony.pot,...balcony.piers,...balcony.couches,...balcony.tables,...balcony.chairs,...balcony.palms,balcony.slatted,balcony.lamp,balcony.bench,[78.15,115.45],[61.45,125.28]].map(p=>[...p,1]), [65.54,128.73,1], [59.41,129.86,1],
      [73.6, 123.5, 1],
      [71.57, 130, 1],
      [75.66, 128, 1], ...[
        stairLounge.jamb,stairLounge.bench,stairLounge.pier,stairLounge.pot,stairLounge.lantern,
        stairLounge.sofa,stairLounge.table,...stairLounge.chairs,...stairLounge.stools
      ].map(p=>[...p,1]),
      [...lobbyStair.pier,1], ...thaniDesk.queue.map(p=>[...p,1]),
      [...thaniDesk.display,1],[thaniDesk.doorX,thaniDesk.wallZ,1],[...thaniDesk.bench,1],[...thaniDesk.pot,1],
      [59.85,134.43,1],[57.35,142.11,1],[37.3,142.5,1],[32.14,140,1],[39,ocean.far-.04,1],
      [...ocean.windowTable,1],[...ocean.urn,1],
      ...ocean.passage.map(z=>[ocean.glass-.61,z,1]),
      ...[ocean.welcome,ocean.work,ocean.bar,...ocean.barSeats,ocean.table,...ocean.pots,...ocean.consoles,ocean.wings,ocean.core,ocean.crescent,[51,ocean.side],[ocean.rear,136.22],[54,136.22],...loungeFootprints.map(([center])=>center),...ocean.clubs,...ocean.palms].map(p=>[...p,1]),[65.69,137.65,1],
      [lobbyEsc.x,124,0], [lobbyEsc.x,128,1],
      [80, 109, 0],
      [...thaniDesk.pier, 1],
      [65.78, 136.89, 1],
      [70.1, 142.89, 1],
      [lobbyEsc.x-1.56,120.9,0],
      [66.9, 114, 1],
      [68.71, 108.43, 0],[...drivePoint(...crossing.van),0],[74.59,101.12,0],[60.14,103.49,0],
      [65.14, 115.11, 0],
      [74, 137, 2], [78.15,115,1], [97.32,-33.4,1],[97.14,-23.82,1],[96.04,-35.29,1],[...kiosk.rest,1],[...kiosk.tables[0],1], [...northPoint(78,-14),1], [...northPoint(65.5,-14),2], [76.92,137,1],
      [75.44, 11.64, 1], [77,9.12,1], [77,11.08,1], [77.82,6.35,1],
      ...desk.belts.map(x=>[x,-14.46,1]),[desk.palm,-8.53,1], [60.84,-20,1], [68,-20.17,1],
      ...desk.piers.map(p=>[...p,1]),
      [104.75, 63, 1],
      [...fan.pier,1],[landing.coffeeEnd+.62,3.4,1],[...fan.screen.slice(0,2),1],
      [...mall.counter,0], [...mall.counter,1], [...mall.columns[0],1],
      [92.2,.5,1], [...mall.columns[1],1], ...mall.directory.map(([x,z])=>[x,z,1]), [92.98,-3.53,1], [mall.landing-1,mall.front+.1,1], [128.23,6.68,1], [119.44,mall.agency.glass,1], [122.21,3.83,0], [106,.05,1], [111.6,-3.31,1], [...mall.exhibit.pier,1], [mall.exhibit.bench,2.91,1],
      [mall.exhibit.screen,2.86,1], [mall.exhibit.end-.04,5.62,1], [112.19,3.56,1], [...mall.dais.slice(0,2),1], ...mall.cases.map(pt=>[...pt,1]), [103.8,.78,1],
      [105.49, 46.468, 1],
      [104.43, 47.444, 1],
      [104.38,52.162,1],[101.71,52.162,1],
      [102, 6.62, 1],
    ]) {
      if (grounds.allowed(x, z, x, z - 0.04, false, l)) throw Error('Missing solid or railing ' + [x, z, l])
    }
    if(!grounds.allowed(76.11,3.4,76.11,3.36,false,1))throw Error("Former coffee tip still blocks the shop floor")
  })
  console.log('Hotel views, landings, atrium guards, two-way stairs and connecting walk passed')
  // The walk solver deliberately ignores objects on a flight. Trace the
  // actual scene as well so a lower-floor partition cannot cut through it.
  await p.evaluate(async () => {
    const T = await import('./three.module.min.js')
    const {lobbyEsc: e, hotelViews, diningPlan, aquaOutline, diningWalk, aquaAisle, hostWalk,stairLounge,besideRug,turn,lobbyStair,rise} = await import('./hotel-route.js')
    window.selectView(73 + hotelViews.findIndex(v => v[0] === 'escalator-top'))
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    const solids = []
    window.testScene.traverseVisible(o => {
      if (o.isInstancedMesh && !o.material.transparent) solids.push(o)
    })
    const ray = new T.Raycaster()
    ray.layers.enableAll()
    ray.layers.disable(4) // These rays use the original hotel survey, before assembly.
    const {toWorld,planPoint:floorCoordinates} = await import('./site-grid.js')
    // Cast against the built scene, then measure the hit in the same
    // local floor plan as the dimension and clearance assertions.
    function cast(ray,from,to){
      const origin=toWorld(from.clone()),v=toWorld(to.clone()).sub(origin)
      ray.far=v.length()
      ray.set(origin,v.normalize())
    }
    function planPoint(hit){
      const {x,y,z}=hit.point, [a,b]=floorCoordinates(x,z)
      return new T.Vector3(a,y,b)
    }
    function distance(from,to){
      cast(ray,from,to)
      const hit=ray.intersectObjects(solids,false)[0]
      return hit ? from.distanceTo(planPoint(hit)) : Infinity
    }
    // A walk follows the floor-plan polyline through each change of
    // survey slope. Sightline checks above/below still use straight rays.
    function walkBlocked(start,end){
      const a=toWorld(start.clone()),b=toWorld(end.clone())
      for(const t of [.25,.5,.75]){
        const sample=start.clone().lerp(end,t)
        if(toWorld(sample.clone()).distanceTo(a.clone().lerp(b,t))>.01)
          return walkBlocked(start,sample) || walkBlocked(sample,end)
      }
      return isFinite(distance(start,end))
    }
    const {spaPlan:hall,spaDeck:lift}=await import('./spa-plan.js')
    const baseY=grounds.height(hall.x,136.65,0)
    for(const dx of [-.63,0,.63]){
      const door=new T.Vector3(hall.x+dx,baseY+1.64,136.74)
      const sign=new T.Vector3(hall.x,baseY+lift+1.98,hall.rear-.34)
      if(isFinite(distance(door,sign)))throw Error('Lost sight of inner spa sign '+dx)
    }
    for(const dx of [-1.66,1.66]){
      for(const h of [.46,1.64]){
        const a=new T.Vector3(hall.x+dx,baseY+lift+h,140.93)
        if(isFinite(distance(a,new T.Vector3(a.x,a.y,143.57))))throw Error('Spa side aisle blocked '+dx)
      }
    }
    for (const offset of [-.72,.72]) {
      const x = e.x + offset
      for (const h of [.84,1.64]) {
        const foot = new T.Vector3(x, grounds.height(x,e.foot,0)+h, e.foot)
        const head = new T.Vector3(x, grounds.height(x,e.head,1)+h, e.head)
        for (const d of [distance(foot,head),distance(head,foot)])
          if (isFinite(d)) throw Error('Mesh crosses escalator ' + [x,h,d])
      }
    }
    const x = e.x+.72, floor = grounds.height(x,e.head+1,1)
    const first = distance(new T.Vector3(x,floor+1.64,e.head+1), new T.Vector3(x,floor+.84,143))
    if (!(first > 10 && first < 11)) throw Error('Reception sightline ' + first)

    // Check the actual overhead clearance of the low passage and the
    // view to reception from the landing, in addition to walking the ramp.
    window.selectView(73 + hotelViews.findIndex(v => v[0] === 'stair-rise'))
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    solids.length = 0
    window.testScene.traverseVisible(o => {
      if (o.isInstancedMesh && !o.material.transparent) solids.push(o)
    })
    const across = (z,h) => distance(new T.Vector3(74.9,floor+h,z),new T.Vector3(78.9,floor+h,z))
    for (const z of [129.56,130.39,131.22]) {
      if (isFinite(across(z,1.95)) || !isFinite(across(z,2.63))) throw Error('Stair passage section '+z)
    }
    // The walking surface interpolates over the built treads. Sample the
    // actual mesh, including the deep plinth, rather than only its ramp.
    const {landing:halfway,slopeStart,lowerSteps,upperSteps,riser,screen}=lobbyStair
    if(halfway>=rise/2 || slopeStart-turn.start<.8)throw Error('Symmetric lobby stair')
    function checkStep(x,z,level,expected){
      const tread = new T.Vector3(x,floor+expected,z)
      const top = tread.clone().add(new T.Vector3(0,1.98,0))
      const delta=distance(top,tread.clone().add(new T.Vector3(0,-.07,0)))-1.98
      const gap=grounds.height(x,z,level)-tread.y
      if(!(Math.abs(delta)<.012 && Math.abs(gap)<.1))throw Error('Stair section '+[x,z,expected,delta,gap])
    }
    for(const d of [.34,.84])checkStep(turn.lower,turn.start+d,1,riser)
    for(let i=0;i<lowerSteps-1;i++)
      checkStep(turn.lower,slopeStart+(i+.5)*(turn.bend-slopeStart)/(lowerSteps-1),1,(i+2)*riser)
    checkStep(turn.upper,turn.top+.42,2,rise)
    for(let i=0;i<upperSteps;i++)
      checkStep(turn.upper,lobbyStair.upperStart+(i+.5)*(turn.bend-lobbyStair.upperStart)/upperSteps,2,rise-i*riser)
    for(const x of [turn.lower,(turn.lower+turn.upper)/2,turn.upper])checkStep(x,139.91,1,halfway)
    const acrossHead=h=>distance(new T.Vector3(77,floor+h,screen-.5),new T.Vector3(77,floor+h,screen+.3))
    if(isFinite(acrossHead(3.2)) || !isFinite(acrossHead(5.42)))throw Error('Openings above reception')
    for(const free of [false,true]){
      if(grounds.allowed(76.92,134.86,76.92,134.83,free,1))throw Error('Cables passable')
      if(!grounds.allowed(75.72,135.22,75.72,135.19,free,1))throw Error('Apron blocked')
    }
    // 08:05. The second jamb used to mask the entire round bench.
    const riseEye=(x,z,h)=>new T.Vector3(x,floor+h,z)
    for(const [x,z] of besideRug.slice(0,4)){
      for(const end of [riseEye(stairLounge.bench[0],stairLounge.bench[1]-.72,.27),riseEye(turn.lower,turn.start-.03,riser*.72)]){
        if(isFinite(distance(riseEye(x,z,1.64),end)))throw Error('Blocked stair approach '+[x,z,end.x])
      }
    }
    for(const free of [false,true]){
      if(!grounds.allowed(69.54,132.36,69.54,132.35,free,1))throw Error('Old pot still blocks landing')
      if(!grounds.allowed(77.13,131.95,77.13,131.94,free,1))throw Error('Old jamb still blocks approach')
    }
    console.log('Stair bench, first riser and landing clear')
    const turnEye=new T.Vector3(75.72,grounds.height(75.72,139.91,1)+1.64,139.91)
    // Test several targets behind the guard. One ray through the
    // top rail or a stanchion is expected to stop short of the desk.
    let hits=0
    for(const station of [67.3,70.21,73.12]){
      for(const dy of [.65,.82,1]){
        const target=new T.Vector3(station,floor+dy,142.89)
        const delta=turnEye.distanceTo(target)-distance(turnEye,target)
        if(delta>0 && delta<1.15)hits++
      }
    }
    window.receptionHits=hits
    if(hits<7)throw Error('Stair landing facing reception '+hits)
    // 10:31. On approach, see under the lintel as well as over the guard.
    const [,,descentX,descentZ,,,deskFloor]=hotelViews.find(v=>v[0]==='stair-desk')
    const deskEye=new T.Vector3(descentX,grounds.height(descentX,descentZ,deskFloor)+1.64,descentZ)
    for(const h of [2.3,3.62]){
      const view=riseEye(71.9,143.05,h)
      if(isFinite(distance(deskEye,view)))throw Error('Blocked reception wall at '+h)
    }
    // The upper flight itself crosses this height near its top.
    for(const [u,z] of [[74.29,134.34],[74.29,140.32],[78.12,140.32]]){
      const ceiling=new T.Vector3(u,floor+3.5,z)
      if(isFinite(distance(ceiling,ceiling.clone().add(new T.Vector3(0,1,0)))))throw Error('Fixture over stair void '+z)
    }

    // 10:57–11:03. Two recessed doors, right-hand corridor, single pair of moving leaves.
    const {liftHall: lh,crossWalk,southWalk,bendNodes,screenTours,wellTours,well,southLink} = await import('./hotel-route.js')
    const selectLobby = async key => {
      window.selectView(73+hotelViews.findIndex(v=>v[0]===key))
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    }
    await selectLobby('lifts')
    solids.length=0
    window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.material.transparent)solids.push(o)})
    const liftEye = (x,z)=>new T.Vector3(x,floor+1.51,z)
    for(const sign of [-1,1]){
      const z=lh.centre+sign*lh.spacing/2
      const depth=distance(liftEye(80,z+.22),liftEye(83,z+.22))+80
      if(Math.abs(depth-lh.face-.131)>.022)throw Error('Lift face '+[z,depth])
    }
    // 10:57. The gallery side is set back far enough to see the
    // dark bay. The monitor on the other side must project into the hall.
    const {liftTours: visits}=await import('./hotel-route.js')
    const glassDepth=distance(liftEye(80,121.48),liftEye(83,121.48))+80
    if(Math.abs(glassDepth-lh.insetX+.032)>.025)throw Error('Lift gallery return '+glassDepth)
    const sideDepth=distance(liftEye(80.54,129.74),liftEye(82.5,129.74))+80.54
    if(Math.abs(sideDepth-lh.nose)>.02)throw Error('Lift monitor corner '+sideDepth)
    if(isFinite(distance(liftEye(...visits[4][0]),liftEye(lh.insetX-.19,121.74))))
      throw Error('Pier covers left bay')
    for (const path of [visits[1],visits[2]]) for(let i=1;i<path.length;i++){
      for(const h of [.25,1.04,1.64,2.02]){
        const eye=([x,z])=>new T.Vector3(x,floor+h,z)
        if(isFinite(distance(eye(path[i-1]),eye(path[i]))))
          throw Error('Lift inspection walk obstruction '+[path[i],h])
      }
    }
    const hallEnd=distance(liftEye(80.54,126),liftEye(80.54,143))+126
    if(Math.abs(hallEnd-lh.branchEnd)>.2)throw Error('Corridor depth '+hallEnd)
    const doors=window.testScene.children.filter(o=>o.userData.linkLeaf)
    if(doors.length!==2||doors.some(o=>o.rotation.y!==0))throw Error('Duplicate or open link doors')
    // At the handles the pair is almost closed. Push the right leaf
    // and keep the left pane in its frame. Centreline users need both.
    const {crossing:spanDoor,drivePoint}=await import('./hotel-route.js')
    for(const [key,left,right] of [['link-door',0,0],['cross-handles',.048,.048],['cross-push',0,1.364],
      ['cross-mat',0,1.534],['link',1.414,1.414],['lift-return',.767,.767],['lift-side',0,0]]){
      await selectLobby(key)
      for(const leaf of doors){
        const k=leaf.userData.linkLeaf,angle=-k*leaf.rotation.y
        if(Math.abs(angle-(k<0?left:right))>.015)throw Error('Door opening '+[key,k,angle])
        const [px,pz]=drivePoint(spanDoor.door,spanDoor.axis+k*spanDoor.radius)
        const pivot=toWorld(new T.Vector3(px,floor,pz))
        if(pivot.clone().applyMatrix4(leaf.matrixWorld).distanceTo(pivot)>.001)
          throw Error('Door hinge drift '+key)
      }
    }

    // Check the sightline from the upper rail to the sedan. The rear
    // shuttle is under the deck, so check its roof from below the slab.
    await selectLobby('drive')
    solids.length=0
    window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.material.transparent)solids.push(o)})
    const railEye=new T.Vector3(79.02,floor+1.64,104.17)
    for (const [position,height] of [[spanDoor.van,5.69],[spanDoor.queue,6.21]]) {
      const [vx,vz]=drivePoint(...position)
      const target=new T.Vector3(vx,5.22,vz)
      const eye=position===spanDoor.van ? railEye : new T.Vector3(vx,7.5,vz)
      const roof=distance(eye,target)
      const expected=eye.distanceTo(target)*(eye.y-height)/(eye.y-target.y)
      if(Math.abs(roof-expected)>.17||!Number.isFinite(roof))throw Error('Car roof '+[position,roof,expected])
    }
    const gate=new T.Vector3(71.55,5.9,109.18)
    // The escalator entrance must be visible through the upper guard
    // and enter the same volume at ground level without crossing a car.
    for(const [a,b] of [[railEye,gate],[new T.Vector3(71.55,5.9,107.49),new T.Vector3(71.55,5.9,112.48)],
      [new T.Vector3(69.27,5.9,107.49),new T.Vector3(71.55,5.9,107.49)],
      [new T.Vector3(66.75,6.48,107.68),new T.Vector3(61.51,6.48,107.68)]]){
      const d=distance(a,b)
      if(isFinite(d))throw Error('G drive blocked '+[...a,...b,d])
    }
    // The garden parapet stays solid below its cap. The hall behind
    // the luggage carts has glazing on both storeys, not a second parapet.
    const parapet=h=>isFinite(distance(new T.Vector3(60.43,h,98),new T.Vector3(59.33,h,98)))
    if(parapet(floor+1.45)||!parapet(6.9))throw Error('Garden parapet')
    const panes=[]
    window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&o.material.transparent)panes.push(o)})
    for(const x of [63.45,64.75,66.25,67.75,68.71]){
      for(const y of [5.9,8.44,10.54]){
        const a=new T.Vector3(x,y,108.52), b=new T.Vector3(x,y,109.18)
        if(isFinite(distance(a,b)))throw Error('Solid across G window '+[x,y])
        cast(ray,a,b)
        if(!ray.intersectObjects(panes,false).length)throw Error('Missing G pane '+[x,y])
      }
      for(const y of [4.26+2.8,4.26+5.5]){
        if(!isFinite(distance(new T.Vector3(x,y,108.52),new T.Vector3(x,y,109.18))))
          throw Error('Missing G transom '+[x,y])
      }
    }
    console.log('Upper bridge, vehicle roof and shared G arrival doors passed')
    // 11:22. Rays between slats must reach the garden. Raise them 63 mm
    // into a horizontal rail, then lower them into the solid sill.
    await selectLobby('slats-trees')
    solids.length=0
    window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.material.transparent)solids.push(o)})
    const openSamples=h=>{
      let open=0
      for(let i=0;i<41;i++){
        const z=91.23+.075*i
        if(!isFinite(distance(new T.Vector3(103.3,floor+h,z),new T.Vector3(98.79,floor+h,z))))open++
      }
      return open
    }
    const gaps=[1.64,1.703,.41].map(openSamples)
    if(gaps[0]<30 || gaps[1]>6 || gaps[2]!==0)throw Error('Garden screen apertures '+gaps)
    await selectLobby('well-fork')
    solids.length=0
    window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.material.transparent)solids.push(o)})
    const downAt=(x,z)=>distance(new T.Vector3(x,floor+.27,z),new T.Vector3(x,floor-5,z))
    const flight=[19.79,17.39,14.99].map(z=>downAt(102.65,z))
    for(const [i,z] of [19.79,17.39,14.99].entries()){
      const y=floor-grounds.height(102.65,z,1)
      if(!(Math.abs(flight[i]-.27-y)<.178 && Math.abs(downAt(104.3,z)-.27)<.024))
        throw Error('Step or side slab '+[z,flight[i],downAt(104.3,z)])
    }
    const xFace=z=>distance(new T.Vector3(104.05,floor+.47,z),new T.Vector3(106.42,floor+.47,z))
    for(const z of [11.9,12.48,12.9]){
      const hit=xFace(z)
      if(!(Math.abs(hit+104.05-z-southLink.bevel)<.03))throw Error('Angled wall '+[z,hit])
    }
    console.log('C4 flight drops and diagonal face passed',flight)
    // C5: measure the physical doors and recess independently of the solver.
    const {bayTours:entranceWalks}=await import('./hotel-route.js')
    const bayLeaves=window.testScene.children.filter(o=>o.userData.bayLeaf)
    if(bayLeaves.length!==2)throw Error('Missing south leaves')
    for(const [key,left,right] of [['bay-handles',0,0],['bay-push',0,.984],['place-entry',1.56,1.56],['bay-back',0,0]]){
      await selectLobby(key)
      for(const leaf of bayLeaves){
        const k=leaf.userData.bayLeaf,angle=-k*leaf.rotation.y
        const pivot=toWorld(new T.Vector3(southLink.door+k*southLink.radius,floor,southLink.wall))
        if(Math.abs(angle-(k<0?left:right))>.02||pivot.clone().applyMatrix4(leaf.matrixWorld).distanceTo(pivot)>.001)
          throw Error('South entrance hinge '+[key,k,angle])
      }
    }
    await selectLobby('bay-screen')
    solids.length=0
    window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.material.transparent&&!o.parent.userData.bayLeaf)solids.push(o)})
    // The last grille ends at the door jamb. Check the built width
    // after survey compression, not just the drawing in hotel units.
    const g=southLink
    const width=toWorld(liftEye(98,g.glazing)).z-toWorld(liftEye(98,g.wall)).z
    if(width<3.6 || Math.abs(g.door-g.radius-g.end)>.33)throw Error('South gallery width or jamb '+width)
    for(const z of [11.35,12.65,14.08]){
      if(walkBlocked(liftEye(99.6,z),liftEye(94.4,z)))throw Error('South aisle obstructed '+z)
    }
    // The front shoe crosses the survey seam but stays on one plane.
    const shoeFace=[9.95,11.6,12.4,14.39].map(z=>{
      cast(ray,new T.Vector3(94,floor+.08,z),new T.Vector3(92,floor+.08,z))
      return ray.intersectObjects(solids,false)[0]?.point.x
    })
    if(!(Math.max(...shoeFace)-Math.min(...shoeFace)<.005))throw Error('Kink at end grille '+shoeFace)
    const westGap=z=>distance(liftEye(91.39,z),liftEye(89.73,z))
    if(![9.27,9.81,10.51,11.24,11.72,12.34].every(z=>!isFinite(westGap(z))))throw Error('Wall behind end grille')
    const eastHit=distance(liftEye(94.89,7.24),liftEye(97.9,7.24))
    if(Math.abs(eastHit-1.42)>.04)throw Error('Missing bronze sign '+eastHit)
    const westHit=distance(liftEye(94.4,6.31),liftEye(91.17,6.31))
    if(Math.abs(westHit-1.425)>.03)throw Error('Missing west return '+westHit)
    // Also test render geometry. Random foliage isn't part of the navigation mask.
    for(const [key,path] of [['link',crossWalk],['slats-sill',screenTours[0]],['slats-reverse',screenTours.at(-1)],['slats-reverse',bendNodes],['link-well',southWalk],['well-mat',wellTours[0]],['bay-turn',entranceWalks[0]],['bay-back',entranceWalks.at(-1)]]){
      await selectLobby(key)
      solids.length=0
      window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.material.transparent&&!o.parent.userData.bayLeaf)solids.push(o)})
      for(let n=1;n<path.length;n++)for(const h of [.24,1.04,1.64,1.97]){
        const point=([x,z])=>new T.Vector3(x,floor+h,z)
        if(isFinite(distance(point(path[n-1]),point(path[n]))))throw Error('Gallery obstruction '+[key,n,h])
      }
    }

    // At 11:54, the viewer passes the white pier and sees the ATM
    // beside the louvres, with a clear passage on both sides of the pier.
    const {hallTours,hallViews,reefTours,reefViews,voidTours,voidViews,trenchViews,trenchTours,coffeeCornerViews,coffeeCornerTours,cafePassViews,cafePassTours,landing:coffeeLanding}=await import('./hotel-route.js')
    await selectLobby('hall-split')
    solids.length=0
    window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.material.transparent)solids.push(o)})
    const atEye=(x,z)=>new T.Vector3(x,floor+1.64,z)
    const split=atEye(...hallViews[5].slice(2,4))
    for(const [x,z] of [[97.88,-9.23],[98.19,-6.51],[98.19,-7.87],[98.19,-8.83]]){
      if(isFinite(distance(split,atEye(x,z))))throw Error('Masked ATM or screen '+[x,z])
    }
    for(const x of [93.26,96.11]){
      if(isFinite(distance(atEye(x,-4.36),atEye(x,-8.56))))throw Error('Blocked far opening '+x)
    }
    if(!isFinite(distance(atEye(95.26,-4.36),atEye(95.26,-6.12))))throw Error('Missing junction pier')
    for(const [x,z] of [[90.55,-1.37],[90.55,3.96],[98.48,-6.58],[98.48,-8.26]]){
      const panes=new Set()
      const side=x<94?1:-1
      const p=atEye(x+.24*side,z),q=atEye(x-.24*side,z)
      const ray=new T.Raycaster()
      cast(ray,p,q)
      ray.layers.enableAll()
      ray.layers.disable(4)
      window.testScene.traverseVisible(o=>{
        if(!o.isInstancedMesh||!o.material.transparent)return
        for(const hit of ray.intersectObject(o,false))panes.add(o.id+'/'+hit.instanceId)
      })
      if(panes.size!==1)throw Error('Junction glazing '+[x,z,panes.size])
    }
    console.log('South junction, two openings, ATM and four single-pane sightlines passed')
    // 11:46–12:46. The route branches here. Check both the raised gallery
    // and the physical clearance under the balcony on the return flight.
    const {upperWalk,upperLoop,agencyVisit,coffeeRise,coffeeWalk,courtLoop,sideAisle,shopLine,shopSteps,shopReturn,shopBranch,plazaWalk,directoryWalk,aquariumWalk,aquariumReturn,shopWalk,southTour,mall,linkWalk,northWalk,courtWalk,seatsWalk,landingWalk,fanWalk,proaWalk,fanReturn,deskWalk,deskReturn,palmWalk,deskCross,deskFace,advanceFloor} = await import('./hotel-route.js')
    {
      // 12:01–12:19. The first run faces down the aisle, the shop stays
      // open past the post, and the curved display has no second glass wall.
      await selectLobby('reef-glass')
      solids.length=0
      const panes=[]
      window.testScene.traverseVisible(o=>{
        if(o.isInstancedMesh)(o.material.transparent?panes:solids).push(o)
      })
      const [cx,cz,radius]=mall.display
      const t0=Math.acos((cx-mall.displayWall)/radius)
      for(let i=0;i<6;i++){
        const a=t0+(i+.5)*(Math.PI/2-t0)/6
        const dir=new T.Vector3(Math.cos(a),0,Math.sin(a))
        const origin=atEye(cx,cz).addScaledVector(dir,-radius-.11)
        const ray=new T.Raycaster()
        cast(ray,origin,origin.clone().addScaledVector(dir,.22))
        ray.layers.enableAll()
        ray.layers.disable(4)
        const faces=new Set(ray.intersectObjects(panes,false).map(q=>q.object.id+'/'+q.instanceId))
        if(faces.size!==1)throw Error('Display depth '+[i,faces.size])
      }
      for(const [x,z,X,Z] of [[103.68,-3.76,107.21,-4.14],[108.27,-1.88,108.27,1.21],[99.34,-2.12,110.78,-3.33]]){
        if(isFinite(distance(atEye(x,z),atEye(X,Z))))throw Error('Blocked stair, shop or whale sightline '+[x,z,X,Z])
      }
      // 12:51–55. A freestanding pier hides the screen, then reveals
      // the exhibit, mural and exit as we back towards the small stair.
      const monitor=atEye(115.36,3.09)
      if(!isFinite(distance(atEye(114.14,-2.55),monitor)))throw Error('Missing exhibit pier')
      for(const [i,x,z] of [[3,115.36,3.09],[4,113.41,3.21],[5,111.56,3.11],[6,110.03,2.24]]){
        const eye=atEye(...trenchViews[i].slice(2,4))
        if(isFinite(distance(eye,atEye(x,z))))throw Error('Hidden exhibit landmark '+i)
      }
      // A person should see past the handrail, but no fin should
      // enter the standing space on the aisle side of the wave rail.
      for(const x of [109.96,110.39,110.67,110.97,111.23]){
        for(const z of [-2.32,-2.18,-2.04]){
          const eye=atEye(x,z)
          if(distance(eye,eye.clone().add(new T.Vector3(0,1.41,0)))<.36)
            throw Error('Orca clearance '+[x,z])
        }
      }
      for(const [x,z] of [[99.25,-2.37],[100.71,-2.06],[102.73,-1.82]]){
        const head=new T.Vector3(109.26,floor+2.45,-2.97)
        if(isFinite(distance(atEye(x,z),head)))throw Error('Hidden orca '+[x,z])
      }
    }
    const {streetTours,outside}=await import('./street-plan.js')
    const {curve,canalRoutes} = await import('./canal-plan.js')
    const {poolLobby,lobbyPool} = await import('./hotel-route.js')
    const canal=canalRoutes(poolLobby,lobbyPool)
    const {laneTours} = await import('./cross-lane-plan.js')
    const {sunTours} = await import('./sundeck-plan.js')
    const {ochreTours}=await import('./ochre-plan.js')
    const {houseTours}=await import('./house-plan.js')
    const {splashTours}=await import('./splash-plan.js')
    const {courtWalks}=await import('./pool-court-plan.js')
    const {beachApproach,gateTours}=await import('./beach-gate.js')
    const {southWalkTours}=await import('./south-walk-plan.js')
    const {boulevardTours}=await import('./boulevard-plan.js')
    const {courtTours}=await import('./rotunda-plan.js')
    const {toAquariumDoor,fromAquariumDoor}=await import('./hotel-route.js')
    // The two angled screens share a directory over three open traffic lanes.
    await selectLobby('court-fork')
    solids.length=0
    window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.material.transparent)solids.push(o)})
    const kerb=grounds.height(143.4,-19.27,0)
    // Ray across each screen, then through the directory and both islands.
    for(const [z,h,x] of [[-23.2,6.185,127.69],[-14.1,6.185,124.91],[-21.1,2.5,124.52]]){
      const rayPoint=a=>new T.Vector3(a,kerb+h,z)
      const hit=distance(rayPoint(130),rayPoint(119))
      if(!Number.isFinite(hit)||Math.abs(130-hit-x)>.52)throw Error('Vehicle bridge '+[z,h,hit])
    }
    // A filled shop plinth used to obstruct the road behind the cones.
    for(const [a,b,z,end=z] of [[131,112,-15.25],[126,120.65,-17.45,-21.25],[126,110,-28.76]]){
      for(const h of [.5,1.6,2.03]){
        const hit=distance(new T.Vector3(a,kerb+h,z),new T.Vector3(b,kerb+h,end))
        if(isFinite(hit))throw Error('Blocked fork '+[a,b,z,h,hit])
      }
    }
    // The two sliding panels must clear the centre without moving the fixed sidelights.
    for(const key of ['street-walkout','street-threshold']){
      await selectLobby(key)
      solids.length=0
      window.testScene.traverseVisible(o=>{if(o.isInstancedMesh)solids.push(o)})
      for(const s of [-1.52,-.35,.35,1.52]){
        const point=v=>{
          const [x,z]=outside(s,v)
          return new T.Vector3(x,grounds.height(x,z,1)+1.51,z)
        }
        const blocked=isFinite(distance(point(-.65),point(.65)))
        if(blocked!==(key==='street-walkout'||Math.abs(s)>1))throw Error('Street door '+[key,s,blocked])
      }
    }
    // 00:40. Check the real mesh from the stair. Stop short of the
    // visible object itself, including the front wheel and tent edge.
    const {strandTours,strandViews,boats,rental,cycle} = await import('./tideline-plan.js')
    await selectLobby('strand-awning')
    solids.length=0
    window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.material.transparent)solids.push(o)})
    const [,,sx,sz]=strandViews.find(v=>v[0]==='strand-awning')
    const beachEye=new T.Vector3(sx,grounds.height(sx,sz,0)+1.64,sz)
    for(const [[x,z],h,margin] of [[boats[0],.26,.5],[boats[1],.26,.5],[cycle,.87,1.4],[rental,2.29,.3]]){
      const target=new T.Vector3(x,grounds.height(x,z,0)+h,z)
      if(beachEye.distanceTo(target)-distance(beachEye,target)>margin)
        throw Error('Beach stair wall blocks equipment '+[x,z])
    }
    for(const [key,path] of [
      ['strand-watch',strandTours[0]],['strand-grill',strandTours[5].slice(0,3)],
      ['canal-tree',canal[0].slice(0,curve.length+1)],['canal-shade',canal[3].slice(0,5)],
      ['lane-gate',laneTours[0]], ['lane-back',laneTours.at(-1)],
      ['sun-awning',sunTours[0]], ['sun-right',sunTours[6]], ['sun-shore',sunTours[8]],
      ['ochre-approach',ochreTours[0]],['ochre-garden',ochreTours[6]],['ochre-side',ochreTours[7]],['ochre-back',ochreTours.at(-1)],
      ['house-rental',houseTours[0]],['house-fork',houseTours[3]],['house-return',houseTours.at(-1)],
      ['splash-wall',splashTours[2]],['splash-back',splashTours.at(-1)],
      ['islet-cross',courtWalks[11]],['islet-reverse',courtWalks[10]],['islet-wicker',courtWalks[9]],
      ['gate-sand',beachApproach],['gate-back',gateTours.at(-2)],
      ['sw-door',southWalkTours[0]],['sw-red',southWalkTours.at(-1)],
      ['blvd-plaza',boulevardTours[0]],['blvd-steps',boulevardTours[14]],
      ['blvd-curb',boulevardTours[15]],['blvd-red',boulevardTours[16]],
      ['court-flower',courtTours[0]],['court-outside',courtTours[11]],
      ['court-down',toAquariumDoor],['court-up',fromAquariumDoor],
      ...[0,11,12,14].map(i=>['street-threshold',streetTours[i]]),
      // Both edges of each usable gallery, including the former
      // facade crossings. Test the return direction as well.
      ...[124.56,126,127.44].map(x=>['street-link',[[x,-41],[x,-46],[x,-41]]]),
      ...[82.83,83.08,83.8].map(x=>['upper-table',[[x,-31],[x,-34],[x,-31]]]),
      ['upper-land',upperWalk],['upper-fleet',agencyVisit],['upper-table',upperLoop],
      ['cafe-turn',coffeeWalk],['coffee',coffeeRise],['cafe-rest',courtLoop],['cafe-givenchy',sideAisle],['north-steps',shopSteps],['north-door',shopLine],['north-back',shopReturn],['north-side',shopBranch],
      ['plaza-silver',directoryWalk],['plaza-down',plazaWalk],
      ['desk-approach',deskWalk],['palm-return',deskReturn],['desk-cross',deskCross],['beach-lobby',palmWalk],
      ['fan-boat',fanWalk],['fan-profile',proaWalk],['fan-back',fanReturn],['landing-esc',courtWalk],['landing-seats',seatsWalk],['north-fork',northWalk],
      ...hallTours.map((path,i)=>[hallViews[i][0],path]),
      ...reefTours.map((path,i)=>[reefViews[i][0],path]),
      ...trenchTours.map((path,i)=>[trenchViews[i][0],path]),
      ...cafePassTours.map((path,i)=>[cafePassViews[i][0],path]),
      ...coffeeCornerTours.map((path,i)=>[coffeeCornerViews[i][0],path]),
      ...voidTours.map((path,i)=>[voidViews[i][0],path]),
      ['place-entry',linkWalk.slice(linkWalk.indexOf(landingWalk[0])-5,-4)], ['south-pier',aquariumWalk],
      ['aquarium-desk',aquariumReturn.slice(0,-4)],
      ['aquarium',southTour.slice(aquariumWalk.length-1,-shopWalk.length+1)], ['south-esc',shopWalk]
    ]){
      await selectLobby(key)
      solids.length=0
      // Test fixed obstructions at all four heights. A passing visitor is
      // independently tested with the live walker in check-district.js.
      window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.material.transparent&&!o.userData.pedestrian)solids.push(o)})
      let level=hotelViews.find(v=>v[0]===key)[6]
      const levels=path.map(([x,z],i)=>i?(level=advanceFloor(x,z,level,...path[i-1])):level)
      for(let i=1;i<path.length;i++)for(const h of [.34,1.04,1.64,1.97]){
        const point=j=>{
          const [x,z]=path[j]
          return new T.Vector3(x,grounds.height(x,z,levels[j])+h,z)
        }
        if(walkBlocked(point(i-1),point(i)))throw Error('Gallery or reception obstruction '+[key,i,h])
      }
    }
    // 15:32. At eye height the belt lane looks straight at the curved
    // front, not the coffee kiosk. 15:55 only the last shutter is open.
    for(const [key,x,z,X,Z,expected] of [
      ['check-in',71.56,-9.96,71.56,-21.23,Math.abs(deskFace(71.56)+9.96)],
      ['palm-cafe',51.35,-10.31,47.68,-10.31,Infinity],
      ['palm-cafe',51.35,-8.31,47.68,-8.31,1.60]
    ]){
      await selectLobby(key)
      solids.length=0
      window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.material.transparent)solids.push(o)})
      const v=grounds.height(x,z,1)
      const d=distance(new T.Vector3(x,v+1.64,z),new T.Vector3(X,v+.82,Z))
      if(d!==expected && !(Math.abs(d-expected)<.19))throw Error('Reception sightline '+[key,x,z,d])
    }
    // Through the actual door, and across the only exterior skin.
    // Count transparent meshes too. Control rays hit the adjacent jamb.
    await selectLobby('fan-window')
    solids.length=0
    window.testScene.traverseVisible(o=>{if(o.isInstancedMesh)solids.push(o)})
    // B2, 13:38. Sample the actual high fascia from the café side.
    // The bar end is straight, then the face sweeps back across the
    // terrace. A low external podium slab used to hide the entire turn.
    const edgeX=z=>69-distance(new T.Vector3(69,13.68,z),new T.Vector3(60,13.68,z))
    const [s0,s1,a,b,c]=[1,4,11,13.6,15.6].map(edgeX)
    if(!(Math.abs(s0-s1)<.03 && a>s1+.12 && b>a+.65 && c>b+1.25 && c<68))
      throw Error('Lounge soffit lost straight or curved section '+[s0,s1,a,b,c])
    const underside=(x,z)=>10+distance(new T.Vector3(x,10,z),new T.Vector3(x,15,z))
    for(const [z,roof] of [[10,14.17],[14,14.17],[18,10.55]]){
      if(Math.abs(underside(69,z)-roof)>.08)throw Error('Roof intersects café bay '+z)
    }
    for(const x of [55,59]){
      if(Math.abs(underside(x,3.6)-13.09)>.05 || !(underside(x,1)>13.95 && underside(x,1)<14.22))
        throw Error('Missing right-angle return at stage '+x)
    }
    const {fan:salonPlan,terraceGlassX,terraceGate,gatePoint,proaPoint}=await import('/hotel-route.js')
    for(const z of [12.42,14.93]){
      const hit=69-distance(new T.Vector3(69,10.53,z),new T.Vector3(60,10.53,z))
      if(!(Math.abs(hit-terraceGlassX(z))<.04))throw Error('Terrace glass position '+[z,hit])
    }
    const throughDoor=x=>distance(new T.Vector3(x,8.39,salonPlan.side-.72),new T.Vector3(x,8.39,13.06))
    if(isFinite(throughDoor(59.32)) || !isFinite(throughDoor(58.28)))
      throw Error('Corner door or jamb missing')
    // The former ray at 1.56 now ends at the dark stage pier. Test the
    // glass on each side, including the plane of the first intersection.
    const overSeats=(x,u,z)=>distance(new T.Vector3(x,9.13,z),new T.Vector3(u,9.13,z))
    for(const z of [.41,3.9]){
      const hit=overSeats(52.74,52.28,z)
      if(isFinite(overSeats(61.91,52.74,z)) || !(Math.abs(hit-.19)<.025))
        throw Error('Salon glazing missing or doubled '+[z,hit])
    }
    if(Math.abs(overSeats(61.91,52.74,1.56)-(61.91-52.85))>.05)
      throw Error('Missing stage pier')
    // Glass ends at pier 15. Check the former wall at both eye and transom heights.
    for(const [x,z] of [[68.53,15.9],[71.75,14.92],[74.52,14.08]]){
      for(const y of [8.39,10.57]){
        if(isFinite(distance(new T.Vector3(x,y,z-.64),new T.Vector3(x,y,z+.61))))
          throw Error('Gallery glazing still present '+[x,y])
      }
    }
    for(const y of [8.39,10.57]){
      const at=v=>{const [x,z]=gatePoint(0,v);return new T.Vector3(x,y,z)}
      const d=distance(at(-.8),at(.8))
      if(y<9 ? isFinite(d) : !(Math.abs(d-.8)<.04))throw Error('Oblique door or transom '+[y,d])
    }
    // The café landing no longer carries a freestanding display.
    for(const x of [76.627,79.28,81.933]){
      for(const y of [8.87,10.84,12.45]){
        const d=distance(new T.Vector3(x,y,7.98),new T.Vector3(x,y,8.96))
        if(isFinite(d))throw Error('Obsolete café arch '+[x,y,d])
      }
    }
    // From the terminal, the three inset panels are left of the glass
    // pier, above the same passage as the low ceiling on the terrace.
    const [jamb,face]=salonPlan.galleryPier
    const center=(jamb+salonPlan.turnX)/2
    const toWall=(x,y)=>distance(new T.Vector3(x,y,face-.7),new T.Vector3(x,y,face+.8))
    // The blue edges run along X. Check the clear span and the former
    // left jamb independently of the three artwork centres.
    for(const x of [68.2,75.44,76.94]){
      if(isFinite(toWall(x,8.39)) || !(Math.abs(toWall(x,10.82)-.497)<.04))
        throw Error('Narrow passage or skewed lintel '+x)
    }
    // The red canopy fascia runs along Z, at right angles to the lintel.
    for(const z of [7.5,10.5,14.5,16.25]){
      const d=distance(new T.Vector3(77,10.87,z),new T.Vector3(79,10.87,z))
      if(!(Math.abs(d-.58)<.02))throw Error('Café canopy edge '+[z,d])
    }
    // The same beam continues above the register and stool row.
    for(const z of [3.25,5.67,7.22,8.76]){
      if(Math.abs(underside(75.62,z)-10.79)>.025)
        throw Error('Disconnected café return '+z)
    }
    for(const x of [center-3.04,center,center+3.04]){
      if(isFinite(toWall(x,8.39)) || !(Math.abs(toWall(x,10.82)-.497)<.04) ||
         !(Math.abs(toWall(x,12.54)-1.074)<.04))throw Error('Gallery opening or display '+x)
      if(!(Math.abs(underside(x,19.8)-10.55)<.05))throw Error('Gallery ceiling '+x)
    }
    for(const x of [78.82,80.35]){
      for(const y of [8.55,12.66]){
        if(!(Math.abs(toWall(x,y)-.55)<.11))throw Error('Timber wall left of gallery '+[x,y])
      }
    }
    // Test in boat space so the canvas, peak and hull keep their
    // handedness when the whole plinth turns toward the doors.
    for(const [y,v,expected] of [[9.13,-.39,true],[9.13,-2.1,false],[9.97,.6,true],[9.97,-.6,false]]){
      const pt=u=>{const [x,z]=proaPoint(u,v);return new T.Vector3(x,y,z)}
      const start=pt(1.8)
      cast(ray,start,pt(-1.8))
      const screen=ray.intersectObjects(solids,false)
      if(screen.length!==Number(expected) || screen.some(h=>!h.object.material.transparent||h.object.material.opacity>.7))
        throw Error('Sail orientation or opacity '+[y,v,screen.length])
    }
    // From the terminal the counter and the glass door bracket the bow.
    const side=(x,z,a,b)=>(salonPlan.boat[0]-x)*(b-z)-(salonPlan.boat[1]-z)*(a-x)
    if(side(63.34,.82,center,face)<0 || side(63.34,.82,76.19,6)>-12 ||
       side(63.34,.82,terraceGate.x,terraceGate.z)<3)
      throw Error('Proa landmark order')
    const barView=distance(new T.Vector3(salonPlan.door,8.39,salonPlan.side-.92),new T.Vector3(58.02,8.1,-3.87))
    if(isFinite(barView))throw Error('Bambu hidden from the terrace '+barView)
    await selectLobby('landing-void')
    solids.length=0
    window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.material.transparent)solids.push(o)})
    const [,,eyeX,eyeZ]=hotelViews.find(v=>v[0]==='landing-void')
    const eyeDoor=new T.Vector3(eyeX,grounds.height(eyeX,eyeZ,1)+1.64,eyeZ)
    if(isFinite(distance(eyeDoor,new T.Vector3(84,grounds.height(86,-5.3,0)+1.64,-5.3))))
      throw Error('Lower court entrance hidden from the upper rail')
    // Two real openings behind the shared bench, separated by a solid pier.
    // Stop immediately outside the wall so planting beyond it is irrelevant.
    {
      const point=(x,z,h=1.64)=>new T.Vector3(x,eyeDoor.y-1.64+h,z)
      const seat=point(89.56,3.27)
      for(const x of coffeeLanding.benchWindows){
        if(isFinite(distance(seat,seat.clone().lerp(point(x,11.89),1.018))))
          throw Error('Blocked window behind court bench '+x)
      }
      if(!isFinite(distance(point(84.46,11.5),point(84.46,12.1))))
        throw Error('Missing pier between bench windows')
      // Verify the rendered ramp against the walk surface, including
      // both joins. A stale guard used to block the entrance at X=82.
      for(const x of [73.92,74.43,75.7,77.04,78.4,80.36,81.62]){
        const floor=grounds.height(x,10,1)
        const hit=distance(new T.Vector3(x,floor+.5,10),new T.Vector3(x,floor-.15,10))
        if(Math.abs(hit-.5)>.012)throw Error('Ramp mesh and walking height differ '+[x,hit])
      }
      for(const z of [7.61,9.86]){
        if(isFinite(distance(point(81.14,z,1.04),point(82.59,z,1.04))))
          throw Error('Cross rail left in gallery opening '+z)
      }
      for(const [x,z] of coffeeLanding.stools){
        const floor=grounds.height(x,z,1)
        const hit=distance(new T.Vector3(x,floor+1.2,z),new T.Vector3(x,floor,z))
        if(Math.abs(hit-.301)>.03)throw Error('Rear stool height above landing '+hit)
      }
      if(isFinite(distance(point(82.42,2),point(82.42,4.35))) ||
         !isFinite(distance(point(coffeeLanding.pier,2),point(coffeeLanding.pier,4.35))))
        throw Error('Square pier should be clear of the register')
      if(isFinite(distance(point(80,1.65),point(80,6.32))) ||
         !isFinite(distance(point(80,3,.31),point(80,4,.31))) ||
         !isFinite(distance(point(77.2,4.59,.31),point(78.5,4.59,.31))))
        throw Error('Coffee counter must be open above two perpendicular cases')
    }
    await selectLobby('aquarium-desk')
    solids.length=0
    window.testScene.traverseVisible(o=>{if(o.isInstancedMesh&&!o.material.transparent)solids.push(o)})
    const [deskX,deskZ]=mall.counter
    const counterHit=distance(new T.Vector3(118.7,floor+1.64,-1.54),new T.Vector3(deskX,grounds.height(deskX,deskZ,0)+.41,deskZ-1.3))
    if(!(counterHit>7&&counterHit<8.5))throw Error('Aquarium desk sight line '+counterHit)

    // A solid pad projects from the far shore. There must be air to
    // either side and a clear view of the bottom of the near flight.
    for(const [x,z,solid] of [[125.76,3.65,true],[123.9,3.65,false],[120,1.69,false]]){
      const d=distance(new T.Vector3(x,floor+1,z),new T.Vector3(x,floor-1,z))
      if(isFinite(d)!==solid)throw Error('South landing profile '+[x,z,d])
    }
    // 07:40-47. Look across each clear pane, then through the centre
    // of the bay towards the bridge. Include a solid pier as a control.
    const {lobbyWindow: bay, windowWalk,receptionTours,thaniDesk} = await import('./hotel-route.js')
    window.selectView(73 + hotelViews.findIndex(v => v[0] === 'window-pool'))
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    solids.length = 0
    const glazing = []
    window.testScene.traverseVisible(o => {
      if (!o.isInstancedMesh) return
      if (!o.material.transparent) solids.push(o)
      else if (o.material.userData.interior) glazing.push(o)
    })
    const lobbyEye = (x,z,h=1.64) => new T.Vector3(x,floor+h,z)
    // 10:30–10:34. Verify the rendered edge of the bowed counter at
    // each station, and that the window is clear above the waiting lane.
    for(const X of thaniDesk.stations){
      const z=thaniDesk.counterZ(X)
      const d=distance(lobbyEye(X,z-1.35,.73),lobbyEye(X,z,.73))
      if(!(d>.89 && d<.95))throw Error('Check-in worktop '+[X,z,d])
    }
    for(const path of receptionTours){
      for(let i=1;i<path.length;i++)for(const h of [.34,.85,1.6]){
        const d=distance(lobbyEye(...path[i-1],h),lobbyEye(...path[i],h))
        if(isFinite(d))throw Error('Reception aisle '+[path[i],h,d])
      }
    }
    for(const z of [138.36,138.88,139.46]){
      if(isFinite(distance(lobbyEye(73.44,140.32,1.65),lobbyEye(59.7,z,1.63))))
        throw Error('Check-in to window blocked '+z)
    }
    // Two sides of the queue, then continue through the old end wall.
    for(const [a,b] of [[70.9,140.28],[71.62,139.5]]){
      if(grounds.allowed(a,b,a-.03,b,true,1))throw Error('Can step through queue')
    }
    // The dark glazing sits beyond the opening, not against the bench.
    // Check actual slab depths and doorway clearance independently of navigation.
    const {overlook: niche}=await import('./rail-plan.js')
    const {loungeWalks: walks}=await import('./hotel-route.js')
    for(const x of [niche.left+.26,niche.bench[0],niche.right-.25]){
      const throughFloor = z=>distance(lobbyEye(x,z,.18),lobbyEye(x,z,-.83))
      if(isFinite(throughFloor(niche.edge-.41)) || !isFinite(throughFloor(niche.edge+.05)))
        throw Error('Overlook floor and guard do not meet '+x)
    }
    const darkPane=distance(lobbyEye(72.68,125.85),lobbyEye(72.68,122.4))
    if(!(darkPane>2.94&&darkPane<3.14))throw Error('Overlook rear depth '+darkPane)
    const overhead=distance(lobbyEye(75.54,125.85,0.3),lobbyEye(75.54,125.85,3.5))
    if(Math.abs(overhead-2.18)>.02)throw Error('Lift reveal height '+overhead)
    for (const path of [walks[0],walks.at(-1)]){
      for(let j=1;j<path.length;j++)for(const h of [.23,.86,1.64,2.01]){
        if(isFinite(distance(lobbyEye(...path[j-1],h),lobbyEye(...path[j],h))))
          throw Error('Lounge walk intersects visible geometry '+[path[j],h])
      }
    }
    const toLift=lobbyEye(82.1,lh.centre-.5)
    if(!isFinite(distance(lobbyEye(...walks[4][0]),toLift)) ||
        isFinite(distance(lobbyEye(...walks[0].at(-1)),toLift)))
      throw Error('The near jamb should hide the lift until the turn')
    console.log('Lounge well, rear glass, lintel, two-way walk and reveal passed')
    // 06:51. The upper lounge opens above the pendant. The lateral
    // route must also clear the rendered chairs, stone and table legs.
    const {railTours: inspection}=await import('./rail-plan.js')
    for(const path of inspection)
      for(let i=1;i<path.length;i++)for(const h of [.34,.77,1.64]){
        if(isFinite(distance(lobbyEye(...path[i-1],h),lobbyEye(...path[i],h))))
          throw Error('Lobby overlook obstruction '+[path[i],h])
      }
    for(const z of [117.21,118.12,118.96]){
      const hit=distance(lobbyEye(60.83,122.84,1.97),lobbyEye(81.18,z,1.92))
      if(isFinite(hit))throw Error('Closed lobby axis '+[z,hit])
    }
    if(!isFinite(distance(lobbyEye(77.7,115.48),lobbyEye(78.8,115.48))))throw Error('Missing gallery jamb')
    for(const [index,end,h] of [[6,[77.15,127.88],1.97],[7,[60.83,122.84],1.97],[8,[75.91,115.93],1.14]]) {
      const start=inspection[index][0]
      const hit=distance(lobbyEye(...start,1.55),lobbyEye(...end,h))
      if(isFinite(hit))throw Error('Blocked 08:01–04 seating view '+[index,hit])
    }
    console.log('Two sofa groups, art recess, window and lift aisle passed')
    const through = z => distance(lobbyEye(bay.x+.38,z),lobbyEye(bay.x-.38,z))
    const span = bay.piers[3]-bay.piers[2]-bay.pierWidth
    for(let i=0;i<bay.counts[2];i++) {
      const z = bay.piers[2]+bay.pierWidth/2+span*(i+.5)/bay.counts[2]
      // Count instances, not triangles. A second glazing plane behind
      // the mullions is invisible to the opaque obstacle test below.
      cast(ray,lobbyEye(60.68,z),lobbyEye(54.68,z))
      const hits = ray.intersectObjects(glazing,false)
      const panes = new Set(hits.map(h=>h.object.id+'-'+h.instanceId))
      if(panes.size !== 1 || Math.abs(planPoint(hits[0]).x-bay.x)>.02)
        throw Error('Expected one lobby window at '+z+', got '+panes.size)
      for (const d of [-.54,0,.54])
        if(isFinite(through(z+d)))throw Error('Unexpected lobby mullion '+(z+d))
    }
    if(!isFinite(through(bay.piers[3])))throw Error('Missing lobby pier')
    for (const h of [.6,1.64]) {
      if(isFinite(distance(lobbyEye(...windowWalk[0],h),lobbyEye(...windowWalk.at(-1),h))))
        throw Error('Blocked approach to the pool window')
    }
    const {bridges} = await import('./layout.js')
    const [[ax,az],[bx,bz]] = bridges[1]
    let clear = 0
    for(let j=1;j<20;j++){
      const x=ax+(bx-ax)*j/20, z=az+(bz-az)*j/20
      const target=new T.Vector3(x,grounds.height(x,z)+1.24,z)
      if(!isFinite(distance(lobbyEye(...windowWalk.at(-1)),target))) clear++
    }
    if(clear<15) throw Error('Obstructed bridge from lobby '+clear+'/19')
    window.bridgeVisible = clear

    // The cut from the boutique to the landing hides the intervening
    // distance. The visible thresholds themselves must be real openings.
    window.selectView(73 + hotelViews.findIndex(v => v[0] === 'spa-side'))
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    solids.length = 0
    window.testScene.traverseVisible(o => {
      if (o.isInstancedMesh) solids.push(o)
    })
    const {artBay} = await import("./boutique-plan.js")
    const ground = grounds.height(69.8,134.67,0)
    for (const [a,b,c,d] of [
      [60.48,136.65,60.48,132.21], [68.51,136.65,68.51,134.32],
      [68.51,134.32,72.45,134.32], [72.45,136.65,72.45,127.87],
    ]) {
      for (const h of [.9,1.64]) {
        const hit = distance(new T.Vector3(a,ground+h,b),new T.Vector3(c,ground+h,d))
        if (isFinite(hit)) throw Error('Blocked spa opening '+[a,b,c,d,h,hit])
      }
    }
    // The near wing pier once filled the left door leaf. Check the static
    // shell behind the moving doors at shin, shoulder and eye height.
    for(const z of [135.96,136.65,137.34])for(const h of [.34,1.32,1.72]){
      const a=new T.Vector3(58.78,ground+h,z), b=new T.Vector3(57.31,ground+h,z)
      const hit=distance(a,b)
      if(isFinite(hit))throw Error('Pier across pool threshold '+[h,z,hit])
    }
    // 06:14–18. Account for the glazed cafe return as well as the wood
    // panels, the actual open bay and the narrow aisle behind the sofa.
    for(const h of [.9,1.64]){
      const beam=(x,z,X,Z)=>distance(new T.Vector3(x,ground+h,z),new T.Vector3(X,ground+h,Z))
      if(!isFinite(beam(58.43,136,58.43,134.45)) || isFinite(beam(60.835,132.26,60.835,128.85)))
        throw Error('Reading door panel or shelf aisle')
      const rear=beam(60.93,127.92,60.93,125.72)
      if(Math.abs(rear-1.57)>.06 || isFinite(beam(60.93,126.21,60.93,125.71)))
        throw Error('Reading room return glazing '+rear)
    }
    // 06:36–40. Look past the left edge of the sign to the lit tree
    // column, and from the opposite angle through the door to the sofa.
    const eye = (x,z,h=1.64) => new T.Vector3(x,ground+h,z)
    for (const [a,b,lo,hi] of [
      [eye(71.86,136.71),eye(artBay.art,141.2),4.01,4.46],
      [eye(72.45,138.95),eye(76,138.95),2.92,3.31],
      [eye(71.75,132.35),eye(67.4,138),6.4,7.0],
      [eye(72.47,134.24),eye(70.92,128,.35),4.1,5.9],
      [eye(70.53,136.6),eye(70.53,134.2),1.1,1.4],
      [eye(72.45,129.38),eye(69.85,129.38),2.1,2.4],
    ]) {
      const hit = distance(a,b)
      if (!(hit>lo && hit<hi)) throw Error('Spa sightline '+[a.x,a.z,hit,lo,hi])
    }
    // 06:51 and 06:54 must see the same ring below the balcony,
    // and the cashier must be visible between the corner benches.
    const { counterWalk, gourmet } = await import('./hotel-route.js')
    window.selectView(73+hotelViews.findIndex(v=>v[0]==='gourmet-court'))
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    solids.length=0
    window.testScene.traverseVisible(o=>{
      if(o.isInstancedMesh && !o.material.transparent)solids.push(o)
    })
    const [cx,cz]=counterWalk[0]
    for(const [a,b] of [
      [eye(61.27,118.7,6.05),eye(gourmet.x-1.55,gourmet.lampZ,gourmet.lampY)],
      [eye(cx,cz),eye(gourmet.x,gourmet.lampZ-1.56,gourmet.lampY)],
      [eye(cx,cz),eye(gourmet.x,gourmet.face-.1,1.4)],
      [eye(68.82,120.23),eye(76.1,gourmet.face-.1,1.4)],
    ]){
      const hit=distance(a,b)
      if(isFinite(hit))throw Error('Blocked cafe landmark '+[a.x,a.z,hit])
    }
    for(let i=1;i<counterWalk.length;i++){
      for(const h of [.42,.85,1.64]){
        if(isFinite(distance(eye(...counterWalk[i-1],h),eye(...counterWalk[i],h))))
          throw Error('Mesh crosses cafe aisle '+[i,h])
      }
    }
    // Check the real jambs, not just the navigation mask. A port through
    // the pier or a moved divider must not turn the room back into a box.
    window.selectView(73 + hotelViews.findIndex(v => v[0] === 'aqua-hall'))
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    solids.length = 0
    window.testScene.traverseVisible(o => {
      if (o.isInstancedMesh && !o.material.transparent) solids.push(o)
    })
    const y = grounds.height(75.18,130.36,2)
    const point = (x,z,h=1.64) => new T.Vector3(x,y+h,z)
    const [right,left] = diningPlan.door
    for (const z of [right-.19,right+.28,(right+left)/2,left-.28,left+.19]) {
      const blocked = isFinite(distance(point(75.7,z),point(73.64,z)))
      if (blocked !== (z < right || z > left)) throw Error('Aqua reveal at '+z)
    }
    // There should be exactly one exterior grid. Check both the old
    // transoms and the clear panes, including transparent instances.
    const nOpaque = solids.length
    window.testScene.traverseVisible(o => {
      if (o.isInstancedMesh && o.material.transparent) solids.push(o)
    })
    for (const h of [1.64,2.15]) {
      for (const [x,z,X,Z] of [[66,130.1,58,130.1],[61.7,131,61.7,135.33]]) {
        if (isFinite(distance(point(x,z,h),point(X,Z,h)))) throw Error('Second Aqua window '+[x,z,h])
      }
    }
    solids.length = nOpaque
    const {oceanPath,hostPath,ocean: loungePlan}=await import('./ocean-plan.js')
    // Check the open lobby aisle including the former partition and
    // header. The small angled desk now occupies the end by the glass.
    for(const z of [140.22,140.82,141.34,141.61])for(const dy of [.52,1.64,2.83,3.48]){
      const a=new T.Vector3(58.08,floor+dy,z), b=new T.Vector3(56.82,floor+dy,z)
      if(isFinite(distance(a,b)))throw Error('Partition across lounge aisle '+[dy,z])
    }
    for(const z of [137.64,138.28,139.42]){
      if(isFinite(distance(lobbyEye(58.08,z,1.64),lobbyEye(56.82,z,1.64))))
        throw Error('View above host desk blocked '+z)
    }
    // Check the actual staggered frame ends, then the clear central
    // sightline from the host desk to the first blue seating group.
    for(const [x,z] of [[54.12,141.75],[54.48,139.01]]){
      if(!isFinite(distance(lobbyEye(x+.23,z,.8),lobbyEye(x-.23,z,.8))))
        throw Error('Missing lounge entry post '+[x,z])
    }
    for(const dy of [.54,1.64,2.81]){
      if(isFinite(distance(lobbyEye(56,140.55,dy),lobbyEye(53,140.55,dy))))
        throw Error('Obstructed lounge entry '+dy)
    }
    // 02:37 from the check-in side and 00:42 from the escalator.
    for(const [x,z] of [hostPath[0],[68.54,132.84]]){
      const d=distance(lobbyEye(x,z,1.5),lobbyEye(...loungePlan.welcome,1.35))
      if(isFinite(d))throw Error('Hidden corner counter '+[x,z,d])
    }
    if(!isFinite(distance(lobbyEye(65.1,139.6),lobbyEye(65.1,135.9))))
      throw Error('Missing common reception pier')
    // Verify the actual closed stiles from the lounge, then the swung
    // leaves from the terrace. Include the transparent panes on crossing.
    const terraceView=async key=>{
      window.selectView(73+hotelViews.findIndex(v=>v[0]===key))
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      solids.length=0
      window.testScene.traverseVisible(o=>{
        if(o.isInstancedMesh && (!o.material.transparent || o.parent.name==='terrace-leaf'))solids.push(o)
      })
    }
    const doorX=loungePlan.glass,midZ=(loungePlan.passage[0]+loungePlan.passage[1])/2
    await terraceView('ocean-glass')
    const leaves=new Set(solids.map(o=>o.parent).filter(o=>o.name==='terrace-leaf'))
    if(leaves.size!==2||[...leaves].some(o=>Math.abs(o.rotation.y)>.001))throw Error('Terrace leaves not closed')
    for(const dz of [-.39,.39]){
      const d=distance(lobbyEye(doorX+.6,midZ+dz),lobbyEye(doorX-.6,midZ+dz))
      if(!(d>.55&&d<.65))throw Error('Missing closed terrace glazing '+dz)
    }
    await terraceView('ocean-terrace')
    if([...leaves].some(o=>Math.abs(Math.abs(o.rotation.y)-Math.PI/2)>.001))throw Error('Incomplete terrace opening')
    for(const h of [.15,1.11,1.64])for(const dz of [-.52,0,.52]){
      if(isFinite(distance(lobbyEye(doorX+1,midZ+dz,h),lobbyEye(doorX-1.25,midZ+dz,h))))
        throw Error('Terrace door swing crosses path '+[h,dz])
    }
    for(const dy of [.52,1.64])for(let i=1;i<oceanPath.length;i++){
      const pt=([x,z])=>new T.Vector3(x,floor+dy,z)
      const hit=distance(pt(oceanPath[i-1]),pt(oceanPath[i]))
      if(isFinite(hit))throw Error('Lounge aisle obstruction '+[i,dy,hit])
    }
    for(const x of [46,47.3])for(const dy of [.28,.56,.82,1.64]){
      const hit=distance(lobbyEye(x,140.75,dy),lobbyEye(x,148.03,dy))
      if(isFinite(hit))throw Error('Furniture across open lounge rug '+[x,dy,hit])
    }
    // The PC and chairs belong to reception. Walk past the other desk
    // to the lounge and verify the single, continuous window line.
    for(const dy of [.35,1.12,1.64]){
      const eye=([x,z])=>new T.Vector3(x,floor+dy,z)
      for(let i=1;i<hostPath.length;i++){
        if(isFinite(distance(eye(hostPath[i-1]),eye(hostPath[i]))))throw Error('Blocked host bay '+[i,dy])
      }
      // 50.19 is a mullion. Probe the clear parts of three panes.
      for(const x of [46.26,47.97,49.99,51.23]){
        // At shin height the new blue seat occupies the 47.97 ray's
        // origin. Start between that chair and its pane for this ray.
        const d=distance(eye([x,x===47.97&&dy<.9?137.49:138.22]),eye([x,136.5]))
        if(isFinite(d))throw Error('Extra opaque bay across lounge window '+[x,dy])
      }
    }
    if(!isFinite(distance(lobbyEye(47.97,138.95,.35),lobbyEye(47.97,137.49,.35))))
      throw Error('Missing blue seat between aisle and side window')
    const northPanes=[]
    window.testScene.traverseVisible(o=>{
      if(o.isInstancedMesh && o.material.transparent && o.material.userData.interior)northPanes.push(o)
    })
    for(const x of [46.26,47.97,49.99,51.23]){
      ray.set(lobbyEye(x,138.22),new T.Vector3(0,0,-1))
      ray.far=4.2
      const hits=ray.intersectObjects(northPanes,false)
      if(new Set(hits.map(h=>h.object.id+'-'+h.instanceId)).size!==1 ||
         Math.abs(hits[0].point.z-loungePlan.side)>.02)
        throw Error('Expected one lounge side window at '+x+' got '+hits.map(h=>h.point.z))
    }
    await terraceView('aqua-hall')
    // The dining slab runs out over the terrace to the sea edge.
    const wing=diningPlan.wing
    if (wing.front!==loungePlan.front) throw Error('Recessed Aqua facade')
    for (const z of [wing.near+.6,diningPlan.buffetZ,wing.far-.6]) {
      for (const x of [wing.front-.2,wing.front-.55]) {
        if (isFinite(distance(point(x,z,.82),point(x,z,-.89)))) throw Error('Aqua ledge '+[x,z])
      }
    }
    for (const x of diningPlan.bays) {
      for (const z of [wing.near-.25,wing.far+.25,wing.far+3]) {
        if (isFinite(distance(point(x,z,.82),point(x,z,-.25)))) throw Error('Aqua side slab '+[x,z])
      }
    }
    const deckX=(loungePlan.front+loungePlan.glass)/2
    const floorHit=distance(point(deckX,midZ,.52),point(deckX,midZ,-.22))
    if(!(Math.abs(floorHit-.52)<.04))throw Error('Missing Aqua extension '+floorHit)
    const deckHit=distance(point(deckX,midZ,-.65),point(deckX,midZ,-rise-.1))+.65
    if (!(Math.abs(deckHit-rise)<.04)) throw Error('Expected lounge deck below Aqua '+deckHit)
    // The adjoining restaurant divider and the outside glass remain.
    const outline = aquaOutline()
    if (outline.length !== 6 || outline.some(([x,z],i) => {
      const [X,Z]=outline[(i+1)%outline.length]
      return (x===X)===(z===Z)
    })) throw Error('Expected orthogonal Aqua walls and projecting bay')
    for (const [x,z,dx,dz] of [
      [61.84,127.61,0,1], [57.36,130.36,1,0], [70.82,127.61,0,1], [69.08,145.77,0,-1],
      [diningPlan.wing.front,140.13,1,0], [49,134.5,0,1], [49,145.77,0,-1]
    ]) {
      const h = x<=57.36 ? 2.166 : 2.15
      const hit = distance(point(x+.75*dx,z+.75*dz,h),point(x-.75*dx,z-.75*dz,h))
      if (!(hit>.52 && hit<.73)) throw Error('Aqua partition at '+[x,z,hit])
    }
    for(const h of [.82,1.64]) {
      for(const path of [diningWalk.slice(10),aquaAisle,hostWalk])for(let i=1;i<path.length;i++) {
        const start=path[i-1],end=path[i]
        const d=distance(point(...start,h),point(...end,h))
        if(isFinite(d))throw Error('Aqua obstacle '+[...start,h,d])
      }
    }
  })
  console.log('Stair passage clear below lintel, reception hits from landing',await p.evaluate(()=>window.receptionHits),'/9')
  console.log('Clear sightlines above bridge', await p.evaluate(()=>window.bridgeVisible), '/19')
  console.log('Escalator, reception, lounge to terrace, Aqua single facade, open host aisle and buffet paths passed')
  // Only local review installations have the private comparison images.
  if (new URL(base).hostname === 'localhost' && (await p.request.get(base + '/render.html')).ok()) {
    await p.goto(base + '/render.html#slideMatch')
    for (const width of [390, 1280]) {
      await p.setViewportSize({ width, height: 760 })
      const variants = p.locator('#variants button')
      assert.equal(await variants.count(), 10)
      for (let i = 0; i < 10; i++) {
        await variants.nth(i).click()
        await p.waitForFunction(
          (i) => document.querySelectorAll('#variants button')[i].getAttribute('aria-pressed') === 'true',
          i,
        )
        await p.evaluate(async () => {
          const id = location.hash.slice(1)
          const portrait = id === 'photo4' || id === 'photo5'
          const [width, height] = portrait ? [960, 1280] : [1280, 760]
          if (document.getElementById('swim').hidden === portrait) throw Error('Swim link state')
          for (const img of document.images) {
            await img.decode()
            if (
              !new URL(img.src).pathname.endsWith('-' + id + '.jpg') ||
              img.naturalWidth !== width ||
              img.naturalHeight !== height
            )
              throw Error('Unexpected comparison image ' + img.src)
          }
          const time = id === 'slideMatch' ? '16:05' : '14:40'
          if (new URL(document.querySelector('footer a').href).searchParams.get('time') !== time)
            throw Error('Unexpected comparison time for ' + id)
          if (document.documentElement.scrollWidth > innerWidth) throw Error('Comparison panel overflows')
        })
      }
    }
    console.log('Cove comparison images and times passed at mobile and desktop widths')
  } else {
    for (const [width, view] of [
      [390, 'cove-tree'],
      [1280, 'cove-palms'],
    ]) {
      await p.setViewportSize({ width, height: 760 })
      await p.goto(base + '/?place=' + view + '&time=14:40&speed=0')
      await p.waitForSelector('#loading', { state: 'hidden', timeout: 60000 })
      const position = await read()
      assert(position.inWater && position.eyeHeight < 0.55)
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    }
    console.log('Live cove views passed at mobile and desktop widths')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
