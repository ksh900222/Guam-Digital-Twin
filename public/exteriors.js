// Fixed street silhouettes. One small indexed buffer, shared by camera,
// shadows and reflections. Measurements in tools/bake-exteriors.py are local.
import * as T from './three.module.min.js'

const shells = new Map()
const finish = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.77 })

export async function loadExteriors() {
  if (shells.size) return
  const url = new URL('./assets/exteriors.bin', import.meta.url)
  const response = await fetch(url)
  if (!response.ok) throw Error('Exterior mesh ' + response.status)
  const buffer = await response.arrayBuffer()
  const src = new DataView(buffer)
  let offset = 0
  while (offset < buffer.byteLength) {
    const name = new TextDecoder().decode(new Uint8Array(buffer, offset, 12)).replace(/\0+$/, '')
    const n = src.getUint32(offset + 12, true)
    const count = src.getUint32(offset + 16, true)
    offset += 20
    if (!n || n > 65535 || count % 3 || offset + n * 12 + count * 2 > buffer.byteLength)
      throw Error('Incomplete exterior ' + name)
    const p = new Float32Array(n * 3)
    const normal = new Int8Array(n * 3)
    const tint = new Uint8Array(n * 3)
    for (let j = 0; j < n; j++, offset += 12) {
      for (let a = 0; a < 3; a++) {
        p[3 * j + a] = src.getInt16(offset + a * 2, true) * 0.001
        normal[3 * j + a] = src.getInt8(offset + 6 + a)
        tint[3 * j + a] = src.getUint8(offset + 9 + a)
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(p, 3))
    geo.setAttribute('normal', new T.BufferAttribute(normal, 3, true))
    geo.setAttribute('color', new T.BufferAttribute(tint, 3, true))
    geo.setIndex(new T.BufferAttribute(new Uint16Array(buffer, offset, count), 1))
    geo.userData.siteShell = true
    shells.set(name, geo)
    offset += count * 2
  }
}

export function exterior(put, name, x, y, z, angle = 0) {
  put(shells.get(name), x, y, z, 1, 1, 1, 0xffffff, angle, finish)
}
