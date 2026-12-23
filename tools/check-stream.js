// Hold only optional downloads. Keep one live animation loop, physics and
// rendering on the server's normal code path while switching viewpoints.
import './check-mobile-light.js'
import './check-room-batch.js'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
let release
const held = new Promise((r) => (release = r))
try {
  const p = await b.newPage({ viewport: { width: 800, height: 450 } })
  const requested = [],
    errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.route(
    /\/(?:shrub_04|fern_02|calathea_orbifolia_01)\.(?:bin|gltf)$|\/(?:stone_pathway_02|coral_stone_wall|gravel_concrete_02)_\w+_2k\.jpg$/,
    async (r) => {
      requested.push(r.request().url().split('/').at(-1))
      await held
      await r.continue()
    },
  )
  await p.route('**/main.js', async (r) => {
    const res = await r.fetch()
    await r.fulfill({
      response: res,
      body: (await res.text()) + '\nObject.assign(window,{state,teleport,grounds,stream,atlasReady:()=>!!renderer.properties.get(u.facade.value).__webglTexture})',
    })
  })
  const base = process.env.SIMULATOR_URL || 'http://localhost:5000'
  await p.goto(base + '/?place=lounge-648&time=13:00&speed=0', { waitUntil: 'domcontentloaded' })
  await p.waitForFunction(() => window.stream && document.getElementById('loading').hidden)
  assert.deepEqual(requested, [])
  const jump = (i) =>
    p.evaluate(async (i) => {
      teleport(i)
      for (let j = 0; j < 4; j++) await new Promise(requestAnimationFrame)
      if (!document.getElementById('loading').hidden) throw Error('loading screen')
      const { x, z, height, level } = state()
      return [x, z, height, level, grounds.allowed(x, z, x, z, false, level)]
    }, i)
  const pose = await jump(73)
  assert.deepEqual(pose, [54.79, 136.65, 4.26, 0, true])
  assert(requested.length > 0)
  console.log('Withheld high detail, door position and floor', pose)
  await p.click('#auto')
  await p.waitForFunction(() => state().x > 58)
  await p.click('#auto')
  assert.equal(await p.evaluate(() => state().height), 4.26)
  await jump(41)
  await jump(95)
  assert.equal(await p.evaluate(() => grounds.allowed(104.43, 47.444, 104.43, 47.404, false, 1)), false)
  await jump(106)
  assert.equal(await p.evaluate(() => grounds.allowed(73.6, 123.5, 73.6, 123.46, false, 1)), false)
  assert.deepEqual(await jump(73), pose)
  release()
  await p.waitForFunction(() => stream.stats.ready === 6 || stream.stats.failed)
  const info = await p.evaluate(() => stream.stats)
  assert.equal(info.failed, 0)
  assert.equal(info.ready, 6)
  console.log('Assets ready', info)
  const count = requested.length
  await jump(41)
  await jump(106)
  assert.deepEqual(await jump(73), pose)
  assert.equal(requested.length, count)
  assert.equal(new Set(requested).size, count)
  assert.deepEqual(errors, [])
  console.log('Door crossing, barriers and jump round trip passed. Unique optional files', requested)
  // Phone signs should regain detail on return, without retaining a second
  // hotel's full-size canvases. A still clock must not prevent trace opt-in.
  let recovered = false
  await p.route('**/m-garden-gi-delta.bin', r => r.fulfill({ status: 200, body: 'broken' }))
  p.on('response', r => {
    if (r.url().endsWith('/garden-gi.bin') && r.ok()) recovered = true
  })
  await p.goto(base + '/?lite=1&place=beach&time=13:00&speed=0', { waitUntil: 'domcontentloaded' })
  await p.waitForFunction(() => window.stream && document.getElementById('loading').hidden)
  assert(recovered)
  assert.equal(await p.evaluate(() => atlasReady()), false)
  assert.deepEqual(await jump(73), pose)
  await p.waitForFunction(() => stream.stats.upgrades > 0)
  await jump(41)
  const away = await p.evaluate(() => stream.stats)
  assert(away.evictions > 0)
  assert.deepEqual(await jump(73), pose)
  await p.waitForFunction(n => stream.stats.upgrades > n, away.upgrades)
  assert(await p.evaluate(() => stream.stats.roomCount > 0))
  await p.waitForFunction(() => stream.stats.dormant < stream.stats.roomCount)
  // In landscape, part of the hotel is still in the beach frustum.
  const indoors = await p.evaluate(() => stream.stats)
  await jump(0)
  await p.waitForFunction(s => stream.stats.dormant > s.dormant && stream.stats.releases > s.releases, indoors)
  const outside = await p.evaluate(() => stream.stats.loads)
  await jump(277)
  await p.waitForFunction(() => stream.stats.pavements > 0)
  await jump(0)
  await p.waitForFunction(() => stream.stats.pavements === 0)
  assert.deepEqual(await jump(73), pose)
  await p.waitForFunction(n => stream.stats.loads > n && stream.stats.dormant < stream.stats.roomCount, outside)
  console.log('Grid fallback, room and pavement round trip passed')
  await p.evaluate(() => document.querySelector('#trace').click())
  await p.waitForFunction(() => atlasReady())
  assert.deepEqual(errors, [])
  console.log('Phone detail eviction, return and paused ray tracing passed')
} finally {
  release()
  await b.close()
}
