// Repack CC0 GLBs from https://mint.gg/free-3d-models/<slug>.
// Usage: node tools/pack-cars.js <folder with the three source GLBs>
// Position, normal and UV in 16 bytes/vertex. No model parser at runtime.
import { MeshoptSimplifier } from 'meshoptimizer'
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
const out = []
await MeshoptSimplifier.ready
for (const [i, slug] of ['realistic-modern-car', 'silver-luxury-suv', 'blue-minivan'].entries()) {
  const src = readFileSync(join(process.argv[2], slug + '.glb'))
  const size = src.readUInt32LE(12)
  const gltf = JSON.parse(src.subarray(20, 20 + size))
  const range = (id) => {
    const { byteOffset = 0, byteLength } = gltf.bufferViews[id]
    const start = 28 + size + byteOffset
    return src.subarray(start, start + byteLength)
  }
  const attribute = (id) => {
    const a = gltf.accessors[id],
      b = range(a.bufferView)
    const Type = a.componentType === 5126 ? Float32Array : Uint32Array
    return new Type(b.buffer, b.byteOffset, b.byteLength / 4)
  }
  const p = attribute(0),
    n = attribute(1),
    uv = attribute(2)
  const [indices, error] = MeshoptSimplifier.simplifyWithAttributes(
    attribute(3),
    p,
    3,
    uv,
    2,
    [0.05, 0.05],
    null,
    5400 * 3,
    0.01,
    ['Permissive'],
  )
  const seen = new Map(),
    packed = []
  const idx = indices.map((k) => {
    if (!seen.has(k)) {
      seen.set(k, seen.size)
      packed.push(
        ...p.slice(k * 3, k * 3 + 3).map((x) => Math.round(x * 30000)),
        ...n.slice(k * 3, k * 3 + 3).map((x) => Math.round(x * 32767)),
        ...uv.slice(k * 2, k * 2 + 2).map((x) => Math.round(x * 30000)),
      )
    }
    return seen.get(k)
  })
  console.log(slug, seen.size, idx.length / 3, error)
  out.push(Buffer.from(new Int16Array([seen.size, idx.length, ...packed, ...idx]).buffer))
  const dir = mkdtempSync(join(tmpdir(), 'car-'))
  try {
    const path = join(dir, 'diffuse.jpg')
    writeFileSync(path, range(gltf.images[0].bufferView))
    for (const [prefix, scale] of [
      ['', '512'],
      ['m-', '256'],
    ])
      execFileSync('sips', [
        '-Z',
        scale,
        '-s',
        'formatOptions',
        '88',
        path,
        '--out',
        'public/assets/' + prefix + 'traffic-' + i + '.jpg',
      ])
  } finally {
    rmSync(dir, { recursive: true })
  }
}
writeFileSync('public/assets/traffic.bin', Buffer.concat(out))
