// npm start, then node tools/render-check.js previews/check
// BASE=... overrides the entire public tree with a saved version. Only
// instrument the test tab, never expose camera overrides in the live app.
import { chromium } from 'playwright-core'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
const [out, ...requested] = process.argv.slice(2)
if (!out) throw Error('Provide an output directory')
await mkdir(out, { recursive: true })
const base = process.env.BASE
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const results = {}
try {
  const page = await b.newPage({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e))
  page.on('console', (m) => {
    if (m.type() === 'error' || /INVALID_|GL_INVALID/.test(m.text())) errors.push(m.text().slice(0, 1500))
  })
  if (base)
    await page.route('**/*', (r) => {
      const path = new URL(r.request().url()).pathname
      return r.fulfill({ path: base + (path === '/' ? '/index.html' : path) })
    })
  await page.route('**/main.js', async (r) => {
    let body = base ? await readFile(base + '/main.js', 'utf8') : await (await r.fetch()).text()
    if (!body.includes('time += dt') || !body.includes('camera.rotation.set'))
      throw Error('Camera hook missing')
    body = body
      .replace('time += dt', 'time=2.2')
      .replace('function visibility() {', 'window.groups=clusters;function visibility() {')
      .replace(
        'camera.rotation.set',
        'if(window.eye) camera.position.fromArray(window.eye);camera.rotation.set',
      )
      .replace(
        'const draw =',
        `
       window.measures=[]
       let faces=0,previousTime=performance.now()
       const bind=renderer.setRenderTarget.bind(renderer)
       renderer.setRenderTarget=(target,...args)=>{if(target?.isWebGLCubeRenderTarget) faces++;bind(target,...args)}
       const draw =`,
      )
      .replace(
        '  draw()',
        `  draw()
       window.measures.push([performance.now()-previousTime,faces,camera.position.z])
       previousTime=performance.now();faces=0`,
      )
    if (process.env.LDR)
      body = body.replace(/const hdr =[^]*?\nconst supported/, 'const hdr = false\nconst supported')
    if (process.env.NO_MSAA) body = body.replace(/u.samples = .*/, 'u.samples = 0')
    await r.fulfill({ contentType: 'text/javascript', body })
  })
  await page.goto((process.env.SIMULATOR_URL || 'http://localhost:5000') + '/?place=beach&speed=0')
  const wait = (n) =>
    page.evaluate(async (n) => {
      for (let i = 0; i < n; i++) await new Promise(requestAnimationFrame)
    }, n)
  await page.waitForSelector('#loading', { state: 'hidden', timeout: 30000 }).catch((e) => {
    throw errors[0] || e
  })
  await page.keyboard.press('h')
  async function snap(name) {
    if (errors.length) throw errors[0]
    await page.screenshot({ path: out + '/' + name + '.png' })
    results[name] = await page.evaluate(async () => {
      const { x, z, yaw, pitch, utc, ray } = (await import('/main.js')).state()
      return {
        x,
        z,
        yaw,
        pitch,
        utc,
        ray,
        eye: window.eye,
        quality: document.querySelector('#quality').value,
        ...document.querySelector('#world').dataset,
      }
    })
    console.log(name, JSON.stringify(results[name]))
  }
  for (const scene of requested.length
    ? requested
    : [
        'bridge',
        'door',
        'south',
        'shore',
        'shoreOff',
        'towels',
        'slide',
        'tasi',
        'evening',
        'air',
        'entry',
        'walk',
      ]) {
    const [id, minute, fov = 64] = {
      bridge: [21, 318],
      door: [67, 318],
      south: [35, 880],
      shore: [0, 564],
      shoreOff: [0, 564],
      towels: [32, 880],
      slide: [7, 880],
      tasi: [55, 880],
      evening: [55, 318],
      air: [41, 880, 82],
      entry: [13, 880],
      walk: [21, 318],
    }[scene]
    await page.evaluate(
      ([id, minute, fov, scene]) => {
        const el = (id) => document.getElementById(id)
        window.eye = scene === 'walk' ? [28.92, 5.86, 128.95] : null
        el('hour').value = minute
        el('hour').oninput()
        el('trace').checked = scene !== 'shoreOff'
        el('trace').onchange()
        document.querySelector('[data-place="' + id + '"]').click()
        el('quality').value = '1'
        el('fov').value = fov
        el('fov').oninput()
        window.measures = []
      },
      [id, minute, fov, scene],
    )
    await wait(40)
    results[scene + 'Frames'] = await page.evaluate(() => measures.slice())
    if (process.env.BENCH && scene === 'air') {
      results.lod = await page.evaluate(async () => {
        function coverage() {
          let drawn = 0,
            total = 0,
            cells = 0,
            occupied = 0
          for (const mesh of window.groups) {
            const full = new Set(),
              visible = new Set(),
              array = mesh.instanceMatrix.array
            drawn += mesh.count
            total += mesh.userData.lod.total
            for (let i = 0; i < mesh.userData.lod.total; i++) {
              const id = Math.floor(array[i * 16 + 12]) + 8192 * Math.floor(array[i * 16 + 14])
              full.add(id)
              if (i < mesh.count) visible.add(id)
            }
            cells += full.size
            occupied += visible.size
          }
          return { drawn, total, cells, occupied }
        }
        const air = coverage()
        let peak = 0,
          previous
        for (let i = 0; i < 120; i++) {
          window.eye = [53, 30 + i * 0.5, 136]
          await new Promise(requestAnimationFrame)
          const counts = window.groups.map((o) => o.count)
          if (previous)
            peak = Math.max(
              peak,
              ...counts.map((v, i) => Math.abs(v - previous[i]) / window.groups[i].userData.lod.total),
            )
          previous = counts
        }
        return { air, peak }
      })
    }
    if (!process.env.BENCH) await snap(scene)
    if (scene === 'bridge')
      for (const q of ['.7', '1.5']) {
        await page.selectOption('#quality', q, { force: true })
        await wait(6)
        await snap(q === '.7' ? 'low' : 'high')
      }
    if (scene === 'walk') {
      if (!process.env.BENCH)
        for (const z of [128.97, 128.99, 129.01]) {
          await page.evaluate((z) => (eye[2] = z), z)
          await wait(5)
          await snap('z' + Math.round(100 * z))
        }
      results.cross = await page.evaluate(async () => {
        window.measures = []
        for (let k = 0; k < 270; k++) {
          window.eye[2] = 128.7 + (0.6 / 29) * (Math.floor(k / 30) % 2 ? 29 - (k % 30) : k % 30)
          await new Promise(requestAnimationFrame)
        }
        return window.measures
      })
      if (!process.env.BENCH)
        for (let k = 0; k < 32; k++) {
          await page.evaluate((k) => (eye[2] = 128.38 + 0.04 * k), k)
          await wait(3)
          await snap('step' + k)
        }
    }
    if (errors.length) throw errors[0]
    await writeFile(out + '/report.json', JSON.stringify(results, null, 1))
  }
} finally {
  await b.close()
}
