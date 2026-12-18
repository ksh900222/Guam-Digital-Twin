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
      body: (await res.text()) + '\nwindow.grounds=grounds; window.readScene=state;',
    })
  })
  await p.goto(base + '/?place=bay&time=night&look=moon&speed=0')
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 60000 })
  const read = () => p.evaluate(() => window.readScene())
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
  await p.selectOption('#speed', '1440')
  await p.waitForFunction((time) => window.readScene().utc > time + 1200000, a.utc)
  const b = await read()
  assert(b.moonAlt < a.moonAlt - 2 && b.sunAlt > a.sunAlt + 2)
  await p.selectOption('#speed', '0')
  await p.click('[data-time="1"]')
  await p.waitForFunction(() => window.readScene().sunAlt > 0)
  await p.click('#time')
  await p.click('#findSun')
  const c = await read()
  assert(Math.abs(Math.sin(c.pitch) - c.sun[1]) < 0.001 && c.daylight > 0.95)
  await p.click('#time')
  await p.fill('#date', '2026-12-09')
  await p.waitForFunction(() => window.readScene().phase < 0.05)
  await p.click('#now')
  await p.waitForFunction(() => window.readScene().speed === 1)
  assert(Math.abs(Date.now() - (await read()).utc) < 3000)
  console.log('Local time, pause, date, moving sun and moon, illumination and focus passed')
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
    const { advanceFloor, hotelViews, spaWalk, diningWalk, linkWalk } = await import('./hotel-route.js')
    for (const [key, , x, z, , , level] of hotelViews) {
      if (!grounds.allowed(x, z, x, z, false, level)) throw Error('Invalid hotel position ' + key)
    }
    for (const [points, start, end] of [
      [spaWalk, 0, 1],
      [diningWalk, 1, 2],
      [linkWalk, 1, 0],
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
      [65, 124.1, 1],
      [64, 121.82, 0],
      [80, 109, 0],
      [71.5, 112.55, 1],
      [79.97, 119.65, 1],
    ]) {
      if (grounds.allowed(x, z, x, z - 0.04, false, l)) throw Error('Missing solid or railing ' + [x, z, l])
    }
  })
  console.log('Hotel views, landings, atrium guards, two-way stairs and connecting walk passed')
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
