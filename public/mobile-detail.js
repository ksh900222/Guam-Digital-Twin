import * as T from './three.module.min.js'
import { lite } from './render-profile.js'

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

// A material can be shared across several sign faces or several batches.
// Its closest user decides residency. Leave the small image in place on
// teleports until the detailed replacement is ready.
export function mobileDetail(scene, stats) {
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
  stats.upgrades = stats.evictions = 0
  function change(item, full) {
    const { map, source } = item
    const next = full ? source.raster(1) : source.preview
    map.dispose()
    if (!full) map.image.width = map.image.height = 0
    map.image = next
    map.needsUpdate = true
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
      if (item.full) {
        if (near > 29 && ahead > 22) change(item, false)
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
