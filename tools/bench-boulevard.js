// Run separately against each version, on an otherwise idle GPU.
// 60 settling frames incl. entry cost, then 200 measured intervals per view.
// Force the *same* native framebuffer even on the older capped build.
// RSS on macOS sums renderer and GPU process footprints, not dedicated VRAM.
import { chromium } from 'playwright-core'
import { execFileSync } from 'node:child_process'
// Inject only into the benchmark tab so rendering can be stepped without
// publishing additional controls or measurement state in the web app.
const probe = async (a, n) => {
  window.pose = a.slice(0, 3)
  x = a[0]
  z = a[2]
  yaw = a[3]
  pitch = a[4]
  specialFov = a[5]
  resize()
  renderer.setDrawingBufferSize(1920, 1080, 1)
  const info = renderer.info
  info.autoReset = false
  const vals = []
  for (let j = 0; j <= n + 60; j++) {
    await new Promise(requestAnimationFrame)
    info.reset()
    const t = performance.now()
    const dist = Math.max(0, j - 60) * 0.023
    window.pose[0] = x = a[0] - Math.sin(yaw) * dist
    window.pose[2] = z = a[2] - Math.cos(yaw) * dist
    render(then + 1000 / 60)
    vals.push([t, info.render.calls, info.render.triangles])
  }
  const times = vals.slice(1).map(([s], i) => s - vals[i][0])
  const ms = times.slice(60).sort((a, b) => a - b),
    mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length
  return {
    fps: 1000 / mean(ms),
    low: 1000 / mean(ms.slice(-Math.ceil(n / 100))),
    entry: Math.max(...times.slice(0, 60)),
    p95: ms[Math.floor(n * 0.95)],
    calls: mean(vals.slice(60).map((a) => a[1])),
    tris: mean(vals.slice(60).map((a) => a[2])),
    heap: performance.memory.usedJSHeapSize / 1048576,
    dim: [canvas.width, canvas.height],
    ...info.memory,
    world: stream.stats.world && { ...stream.stats.world },
    ms: times.slice(60),
  }
}
const base = (process.env.SIMULATOR_URL || 'http://localhost:5000').replace(/\/+$/, '')
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--enable-precise-memory-info'] })
try {
  const browser = await b.newBrowserCDPSession()
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 2000))
  })
  const mem = async () => {
    if (process.platform !== 'darwin') return null
    const ids = (await browser.send('SystemInfo.getProcessInfo')).processInfo
      .filter((t) => ['renderer', 'GPU'].includes(t.type))
      .map((p) => p.id)
    return execFileSync('ps', ['-o', 'rss=', '-p', ids.join(',')], { encoding: 'utf8' })
      .trim()
      .split(/\s+/)
      .reduce((s, v) => s + Number(v) / 1024, 0)
  }
  await p.route('**/main.js', async (r) => {
    const response = await r.fetch()
    // Step camera motion at 1.38 m/s in simulation time but measure wall
    // time between actual browser frames, including all WebGL passes.
    const body =
      (await response.text())
        .replaceAll('requestAnimationFrame(render)', 'void 0')
        .replace(
          'camera.rotation.set(pitch, yaw, 0',
          'if(window.pose)camera.position.set(...window.pose);camera.rotation.set(pitch, yaw, 0',
        ) +
      '\nwindow.sample = ' +
      probe.toString()
    await r.fulfill({ response, body })
  })
  const start = Date.now()
  await p.goto(base + '/?place=r14-jp&time=13:00&speed=0')
  await p.waitForFunction(() => window.sample, null, { timeout: 90000 })
  const views = {
      reef: [176.16719305752125, -262.31770229738487, -2.839186890229617, -0.132, 16.47, 72],
      turn: [177, -115, 2.9037567261323423, 0.02, 8.86, 74],
      level: [160, -71, -0.3547056520109403, 0.02, 8.83, 74],
      lvWalk: [160.1, -40, -1.8631733664117665, 0.053, 5.9, 62],
      toward: [172.46, 24.529999999999994, -2.520536754423776, 0.045, 5.88, 69],
      lamp: [293.9685714285714, 185.89857142857144, -2.6530195100696057, 0, 5.3585714285714285, 69],
    },
    result = { ready: Date.now() - start }
  for (const key of Object.keys(views)) {
    const [x, z, yaw, pitch, y, f] = views[key]
    const row = await p.evaluate(([a, n]) => sample(a, n), [[x, y, z, yaw, pitch, f], 200])
    row.rss = await mem()
    result[key] = row
    if (errors.length) throw Error(errors.join('\n'))
    if (row.dim[0] !== 1920 || row.dim[1] !== 1080 || row.world?.failed) throw Error('Incomplete street run')
    console.error(key, row.fps.toFixed(1), 'fps', row.low.toFixed(1), 'low')
  }
  console.log(JSON.stringify(result, null, 2))
} finally {
  await b.close()
}
