import { bakeAvenue } from './avenue-bake.js'
import { gzipSync } from 'node:zlib'
import { grid } from '../public/avenue-light.js'
// Run against the local simulator. Extract static geometry and light positions in a
// private test page. No scene export endpoint or development hook in production.
import { chromium } from 'playwright-core'
import { writeFile, mkdtemp, rename, rm, stat } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
const d = await mkdtemp(tmpdir() + '/tumon-bake-')
try {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
  try {
    const p = await browser.newPage()
    p.on('pageerror', console.error)
    await p.route('**/garden-gi.bin', (r) => r.fulfill({ body: Buffer.alloc(160 * 368 * 32 * 4) }))
    await p.addInitScript(() => {
      window.bulbs = []
    })
    for (const [file, find, replace] of [
      [
        'main',
        'const draw =',
        'window.worldScene=scene; window.fullDetail=()=>u.stream.fullDetail(); const draw =',
      ],
      ['light', 'const cx = (x + 16)', 'window.bulbs.push([x,z,r,w,channel]); const cx = (x + 16)'],
    ]) {
      await p.route('**/' + file + '.js', async (route) => {
        const response = await route.fetch()
        await route.fulfill({ response, body: (await response.text()).replace(find, replace) })
      })
    }
    await p.route('**/voxels', async (r) => {
      await writeFile(d + '/grid', r.request().postDataBuffer())
      await r.fulfill({ body: 'ok' })
    })
    await p.route('**/avenue-gi.bin', (r) => r.fulfill({ status: 204 }))
    await p.route('**/avenue-grid', async (r) => {
      const raw = r.request().postDataBuffer()
      if (raw.length !== grid.width * grid.rows * grid.levels * 4) throw Error('Incomplete street grid')
      await writeFile(d + '/street.bin', gzipSync(raw, { level: 9 }))
      await r.fulfill({ body: 'ok' })
    })
    await p.goto('http://localhost:5000/?speed=0')
    await p.waitForSelector('#loading', { state: 'hidden' })
    const lights = await p.evaluate(async () => {
      const T = await import('/three.module.min.js')
      const nx = 320,
        nz = 736,
        ny = 80
      const vox = new Uint8Array(nx * nz * ny)
      const M = new T.Matrix4(),
        v = new T.Vector3(),
        c = new T.Color()
      await window.fullDetail()
      const scene = window.worldScene
      scene.updateMatrixWorld()
      // Sample triangle interiors on a 25cm lattice. Thin foliage is translucent to rays.
      scene.traverseVisible((o) => {
        if (
          !o.isMesh ||
          o.material.transparent ||
          o.material.isShaderMaterial ||
          (o.material.isMeshBasicMaterial && !o.material.userData.interior)
        )
          return
        const g = o.geometry,
          I = g.index?.array,
          P = g.attributes.position
        const pts = new Float32Array(3 * P.count)
        for (let s = 0; s < (o.userData.lod?.total ?? o.count ?? 1); s++) {
          if (o.isInstancedMesh) {
            o.getMatrixAt(s, M)
            M.premultiply(o.matrixWorld)
            if (o.instanceColor) o.getColorAt(s, c)
            else c.set(0xffffff)
            const a = M.elements
            if (a[12] < -28 || a[12] > 108 || a[13] > 96 || a[14] < -56 || a[14] > 194) continue
          } else {
            M.copy(o.matrixWorld)
            c.set(0xffffff)
          }
          const leaf = o.material.alphaTest > 0 || c.g > c.r * 1.22 || o.material.map?.flipY === false
          const type = o.material.userData.pool ? 3 : leaf ? 2 : 1
          for (let i = 0; i < P.count; i++) {
            v.fromBufferAttribute(P, i).applyMatrix4(M)
            pts[3 * i] = (v.x + 8) * 4
            pts[3 * i + 1] = (v.z + 16) * 4
            pts[3 * i + 2] = (v.y + 1) * 4
          }
          for (let i = 0; i < (I?.length ?? P.count); i += 3) {
            const a = 3 * (I ? I[i] : i),
              b = 3 * (I ? I[i + 1] : i + 1),
              e = 3 * (I ? I[i + 2] : i + 2)
            const x = pts[a],
              z = pts[a + 1],
              y = pts[a + 2]
            if (
              Math.min(y, pts[b + 2], pts[e + 2]) >= ny ||
              Math.max(y, pts[b + 2], pts[e + 2]) < 0 ||
              Math.min(z, pts[b + 1], pts[e + 1]) >= nz ||
              Math.max(z, pts[b + 1], pts[e + 1]) < 0
            )
              continue
            const ax = pts[b] - x,
              az = pts[b + 1] - z,
              ay = pts[b + 2] - y
            const bx = pts[e] - x,
              bz = pts[e + 1] - z,
              by = pts[e + 2] - y
            const steps = Math.min(
              1024,
              Math.ceil(
                1.55 *
                  Math.max(
                    Math.abs(ax),
                    Math.abs(az),
                    Math.abs(ay),
                    Math.abs(bx),
                    Math.abs(bz),
                    Math.abs(by),
                  ),
              ),
            )
            if (!steps) continue
            for (let j = 0; j <= steps; j++)
              for (let k = 0; k <= steps - j; k++) {
                const X = Math.floor(x + (j * ax + k * bx) / steps),
                  Z = Math.floor(z + (j * az + k * bz) / steps),
                  Y = Math.floor(y + (j * ay + k * by) / steps)
                if (X >= 0 && X < nx && Z >= 0 && Z < nz && Y >= 0 && Y < ny) {
                  const index = X + nx * (Z + Y * nz)
                  if (!vox[index] || type === 3) vox[index] = type
                }
              }
          }
        }
      })
      await fetch('/voxels', { method: 'POST', body: vox })
      return window.bulbs
    })
    console.log('Avenue samples', await p.evaluate(bakeAvenue, grid))
    if (lights.length < 70) throw Error('Incomplete light list')
    await writeFile(d + '/lamps', lights.map((row) => row.join(' ')).join('\n'))
    console.log('Light fixtures sampled', lights.length)
  } finally {
    await browser.close()
  }
  execFileSync('c++', ['-std=c++17', '-O3', 'tools/bounce.cpp', '-o', d + '/bake'])
  execFileSync(d + '/bake', [d + '/grid', d + '/lamps', d + '/baked.bin'], {
    stdio: 'inherit',
  })

  if ((await stat(d + '/baked.bin')).size !== 160 * 368 * 32 * 4) throw Error('Incomplete light volume')
  await rename(d + '/street.bin', 'public/assets/avenue-gi.bin')
  await rename(d + '/baked.bin', 'public/assets/garden-gi.bin')
} finally {
  await rm(d, { recursive: true, force: true })
}
