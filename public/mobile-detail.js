import { patterns } from './paving-pattern.js'
import * as T from './three.module.min.js'
import { lite, safe } from './render-profile.js'

const artwork = new WeakMap()

// The paint routine retains drawing instructions rather than a full decoded
// image. All distances share the material, UVs, sampler and colour space.
export function printedMap(w, h, paint, limit = 128) {
  function raster(scale) {
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(w * scale))
    canvas.height = Math.max(1, Math.round(h * scale))
    const ctx = canvas.getContext('2d')
    if (scale !== 1) ctx.scale(canvas.width / w, canvas.height / h)
    paint(ctx, w, h)
    return canvas
  }
  const scale = lite ? Math.min(1, limit / Math.max(w, h)) : 1
  const preview = raster(scale)
  const texture = new T.CanvasTexture(preview)
  if (scale < 1) artwork.set(texture, { preview, raster, pixels: w*h })
  return texture
}

// Keep the same height field for bump mapping and colour. Only the two
// large procedural pavements need off-thread generation.
export function pavingMap(key, radius) {
  const size = key === 'court' ? 1536 : 1024
  const map = printedMap(size, size, ctx => patterns[key](ctx, radius), size / 4)
  if (lite) artwork.get(map).job = { key, size, radius }
  return map
}

function prepare(item) {
  const { job } = item.source
  if (!job || item.ready || item.fallback || typeof OffscreenCanvas === 'undefined') return true
  if (item.worker) return false
  try {
    const worker = new Worker(new URL('./paving-worker.js', import.meta.url), { type: 'module' })
    item.worker = worker
    worker.onmessage = ({ data }) => {
      if (worker !== item.worker) return
      item.ready = data
      worker.terminate()
      item.worker = null
    }
    worker.onerror = event => {
      event.preventDefault()
      if (worker !== item.worker) return
      worker.terminate()
      item.worker = null
      item.fallback = true
    }
    worker.postMessage(job)
    return false
  } catch {
    item.worker?.terminate()
    item.worker = null
    item.fallback = true
    return true
  }
}

// A material can be shared across several sign faces or several batches.
// Its closest user decides residency. Leave the small image in place on
// teleports until the detailed replacement is ready.
export function mobileDetail(scene, stats) {
  // Recovery keeps the painted previews. Do not spawn workers or retain
  // their full-resolution ImageData during a camera jump.
  if (safe) return () => {}
  const entries = new Map()
  scene.updateMatrixWorld()
  scene.traverse(mesh => {
    const map = mesh.material?.map
    const source = artwork.get(map)
    if (!source) return
    if (!entries.has(map)) entries.set(map, { map, source, boxes: [], full: false })
    const box = new T.Box3().setFromObject(mesh)
    entries.get(map).boxes.push(box)
  })
  const items = [...entries.values()]
  const queue = []
  stats.pavements = stats.upgrades = stats.evictions = 0
  function change(item, full) {
    const { map, source } = item
    let next = source.preview
    if (full && item.ready) {
      next = document.createElement('canvas')
      next.width = next.height = source.job.size
      next.getContext('2d').putImageData(item.ready, 0, 0)
      item.ready = null
    } else if (full) next = source.raster(1)
    map.dispose()
    if (!full) map.image.width = map.image.height = 0
    map.image = next
    map.needsUpdate = true
    if (source.job) stats.pavements += full ? 1 : -1
    item.full = full
    if (full) stats.upgrades++
    else stats.evictions++
  }
  return (eye, aim, frustum) => {
    queue.length = 0
    for (const item of items) {
      let near = Infinity, ahead = Infinity, visible = false
      for (const box of item.boxes) {
        near = Math.min(near, box.distanceToPoint(eye))
        ahead = Math.min(ahead, box.distanceToPoint(aim))
        visible ||= frustum.intersectsBox(box)
      }
      if (item.source.job && near > 38 && ahead > 30) {
        item.worker?.terminate()
        item.worker = item.ready = null
        if (item.full) change(item, false)
      } else if (item.source.job && !item.full && (near < 26 || ahead < 18)) {
        if (!prepare(item)) continue
        item.rank = near
        queue.push(item)
      } else if (item.full) {
        if (!item.source.job && near > 29 && ahead > 22) change(item, false)
      } else if (near < 16 || ahead < 11) {
        item.rank = Math.min(near + (visible ? 0 : 8), ahead + 9)
        queue.push(item)
      }
    }
    queue.sort((a, b) => a.rank - b.rank)
    let remaining = 384 * 1024
    for (const item of queue) {
      change(item, true)
      remaining -= item.source.pixels
      if (remaining <= 0) break
    }
  }
}

// Yield between construction stages, not in the per-frame render loop.
export function nextStage() {
  return new Promise(resolve => setTimeout(resolve, 0))
}

// Static geometry has finished modelling by this point, before any GL upload.
// Preserve positions, custom data, wrapped UVs and all animation buffers.
export function compactSurfaces(scene) {
  const seen = new WeakSet()
  scene.traverse(({geometry:g}) => {
    if (!g || seen.has(g) || g.attributes.position?.count < 512) return
    seen.add(g)
    for (const key of ['normal','uv']) {
      const a = g.attributes[key]
      if (!a || a.usage !== T.StaticDrawUsage || a.isInterleavedBufferAttribute ||
          a.normalized || !(a.array instanceof Float32Array)) continue
      const signed = key === 'normal'
      const values = a.array
      if (values.some(v => v > 1 || v < (signed ? -1 : 0))) continue
      const integers = signed ? new Int16Array(values.length) : new Uint16Array(values.length)
      const scale = signed ? 32767 : 65535
      for (let i = 0; i < values.length; i++) integers[i] = Math.round(values[i] * scale)
      g.setAttribute(key,new T.BufferAttribute(integers,a.itemSize,true))
    }
  })
}
