// From the project root, with the simulator running on port 5000.
// Use the same wave phase, camera and clock for each reference exposure.
import { chromium } from 'playwright-core'
import { photoViews } from '../public/layout.js'
import { mkdir } from 'node:fs/promises'
// Inspector views only. Keep the public list of walkable places unchanged.
const detailViews = new Map([
  ...photoViews.map(([x, z, yaw, pitch, fov], i) => ['photo' + (i + 4), [x, 4.63, z, yaw, pitch, fov]]),
  // Match the foot and head of both handrails in the 16:05 reference.
  ['slideMatch', [28.205, 5.81, 94.784, -1.333, -0.175]],
  ['spaStudy', [39.18, 6.28, 102.36, 1.258, -0.269]],
  ['tasiStudy', [15.31, 5.57, 152.76, 0.212, -0.047]],
  ['cityStudy', [-32, 182, 60, -1.55, -0.89]],
  ['gardenStudy', [36, 69, 39, -1.55, -1.567, 60]],
  ['slideBay', [29.72, 5.81, 96.68, -1.34, -0.087]],
  ['slideTop', [41, 32, 101, 1.571, -1.36]],
  ['slideShore', [26.33, 4.63, 102.63, -0.93, 0.14]],
  ['slideIsland', [24, 4.63, 102.49, -2.36, 0.2]],
  ['slideSea', [26.7, 4.63, 102.51, 2.3, 0.07]],
  ['slideFront', [34, 4.63, 96.58, -1.41, 0.12]],
  ['slideHuts', [37.63, 4.63, 96.6, 0.53, 0.15]],
  ['treeCrown', [57, 16, 73, 1.06, -0.43]],
  ['treeTrunk', [47, 5.84, 77, 0.04, 0.43]],
  ['treeBeach', [4, 2.08, 138.1, -1.72, 0.235]],
  ['treeBloom', [39.9, 5.81, 50.9, -0.83, 0.25]],
])
const [out, ...ids] = process.argv.slice(2)
if (
  !out ||
  !ids.length ||
  !ids.every((id) => detailViews.has(id) || /^(inland|\d+(?:-\d+){0,2}(?:-\d+(?:\.\d+)?)?)$/.test(id))
)
  throw new Error(
    'Usage: node tools/compare.js output-dir 0 0-0-47 2 35 21-2 inland photo4 photo5 slideTop slideMatch slideShore slideIsland slideBay slideFront slideHuts slideSea treeCrown treeTrunk treeBeach treeBloom',
  )
await mkdir(out, { recursive: true })
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await b.newPage({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', (e) => {
    console.log(e)
    errors.push(e)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text().slice(0, 1200))
      errors.push(m)
    }
  })
  // Optional isolated A/B. Keep frond shape, lighting and tint fixed.
  if (process.env.PALM_RAW === '1')
    await page.route('**/resorts.js', async (r) => {
      const response = await r.fetch()
      const source = await response.text()
      const body = source.replace('tex.colorSpace = T.SRGBColorSpace', 'tex.colorSpace = T.NoColorSpace')
      if (source === body) throw Error('Missing palm color space assignment')
      await r.fulfill({ response, body })
    })
  await page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    const source = await response.text()
    if (!source.includes('time += dt')) throw Error('Missing animation time update')
    await r.fulfill({
      response,
      body: source.replace('time += dt', 'time = window.phase ?? 2.2').replace(
        'camera.rotation.set(',
        `
      if (window.detailView) {
        const v=window.detailView
        x=v[0]; z=v[2]; yaw=v[3]; pitch=v[4]
        camera.position.set(x,v[1],z)
      }
      camera.rotation.set(`,
      ),
    })
  })
  await page.goto((process.env.SIMULATOR_URL || 'http://localhost:5000') + '/?place=beach&speed=0')
  await page.waitForSelector('#loading', { state: 'hidden', timeout: 18000 })
  await page.keyboard.press('h')
  for (const id of ids) {
    const view = detailViews.get(id)
    await page.setViewportSize(
      id.startsWith('photo') ? { width: 960, height: 1280 } : { width: 1280, height: 760 },
    )
    const [place, time = 0, fov = view?.[5] ?? 64, phase = 2.2] = (view ? '44' : id === 'inland' ? '0' : id)
      .split('-')
      .map(Number)
    await page.evaluate(
      ([place, time, fov, phase, view, match]) => {
        window.detailView = view
        window.phase = phase
        document.querySelector('[data-time="' + time + '"]').click()
        if (match) {
          const hour = document.getElementById('hour')
          hour.value = 16 * 60 + 5
          hour.dispatchEvent(new Event('input'))
        }
        document.querySelector('[data-place="' + place + '"]').click()
        const range = document.getElementById('fov')
        range.value = fov
        range.dispatchEvent(new Event('input'))
      },
      [place, time, fov, phase, view, id === 'slideMatch'],
    )
    if (id === 'inland') {
      await page.mouse.move(420, 380)
      await page.mouse.down()
      await page.mouse.move(808, 380, { steps: 10 })
      await page.mouse.up()
    }
    await page.waitForTimeout(view ? 1150 : 380)
    const data = await page.evaluate(async () => {
      const s = (await import('/main.js')).state(),
        el = document.getElementById('world')
      return [s.x, s.z, s.yaw, s.pitch, s.utc, document.getElementById('fov').value, el.width, el.height]
    })
    console.log(id, ...data)
    if (errors.length) throw Error('Render failure')
    await page.screenshot({ path: out + '/' + id + '.jpg', quality: 96 })
  }
} finally {
  await b.close()
}
