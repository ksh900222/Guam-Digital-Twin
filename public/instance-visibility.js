import * as T from './three.module.min.js'

// A resort batch can span an entire hotel or thousands of leaves. Keep its
// draw order (also the progressive LOD order), and index the *bounds* in cells.
// Only use this for the static transforms assembled by resorts.flush.
export function indexInstances(mesh, source, plant, finish) {
  const n = mesh.count
  const faces = (source.index?.count ?? source.attributes.position.count) / 3
  if (n < 4 || (!plant && !finish && n * faces < 5500)) return null
  if (!source.boundingBox) source.computeBoundingBox()
  const bounds = source.boundingBox.clone()
  // Cover wind displacement in local coordinates before scaling the frond.
  if (mesh.material.userData.leaf) bounds.expandByScalar(.09)
  if (source.type === 'PlaneGeometry') {
    const z = Math.max(Math.abs(bounds.min.z), Math.abs(bounds.max.z))
    bounds.expandByScalar(.08 * z + .055 * z * z)
  }
  const matrix = new T.Matrix4(), box = new T.Box3(), center = new T.Vector3()
  const ids = n <= 65535 ? new Uint16Array(n) : new Uint32Array(n)
  const grid = new Map(), cells = []
  const pitch = plant ? 1.5 : n > 1000 ? 3 : 4
  for (let i = 0; i < n; i++) {
    mesh.getMatrixAt(i, matrix)
    box.copy(bounds).applyMatrix4(matrix.premultiply(mesh.matrixWorld)).getCenter(center)
    const key = (Math.floor(center.x / pitch) * 4096 + Math.floor(center.z / pitch)) * 512 + Math.floor(center.y / pitch)
    let id = grid.get(key)
    if (id === undefined) {
      id = cells.length
      grid.set(key, id)
      cells.push(new T.Box3())
    }
    cells[id].union(box)
    ids[i] = id
  }
  if (cells.length < 2) return null
  for (const cell of cells) cell.expandByScalar(plant ? .65 : .35)
  return { cells, ids, matrix: mesh.instanceMatrix, color: mesh.instanceColor }
}

function packed(attribute, count) {
  const a = new T.InstancedBufferAttribute(new Float32Array(count * attribute.itemSize), attribute.itemSize)
  return a.setUsage(T.DynamicDrawUsage)
}

function upload(attribute, n) {
  attribute.clearUpdateRanges()
  attribute.addUpdateRange(0, n * attribute.itemSize)
  attribute.needsUpdate = true
}

// The main view and a reflected view must not share a clipped instance list.
// Reuse GPU buffers across frames, even as the LOD prefix grows or shrinks.
function select(index, frustum, guard, pass, count) {
  const { cells, ids, matrix, color } = index
  const cache = index[pass] ??= { mask: new Uint8Array(cells.length), count: -1 }
  const mask = cache.mask
  // Reuse a slightly larger set until a new cell enters view. Never
  // postpone an inclusion, but don't re-upload for each departing leaf.
  let visible = 0, missing = false
  for (let i = 0; i < cells.length; i++) {
    if (!frustum.intersectsBox(cells[i])) continue
    visible++
    if (!mask[i]) missing = true
  }
  if (!missing && visible >= cache.visible * .76 && cache.count === count) return cache
  cache.count = count
  cache.visible = visible
  if (!visible || visible > cells.length * .8) {
    mask.fill(visible ? 1 : 0)
    cache.size = visible ? count : 0
    return cache
  }
  for (let i = 0; i < cells.length; i++) mask[i] = +guard.intersectsBox(cells[i])
  let size = 0
  for (let i = 0; i < count; i++) size += mask[ids[i]]
  // Skip small savings and bound the extra storage per pass.
  if (size > count * .6) {
    cache.size = count
    return cache
  }
  cache.size = size
  if (!size) return cache
  if (!cache.matrix) {
    const capacity = Math.ceil(ids.length * .6)
    cache.matrix = packed(matrix, capacity)
    if (color) cache.color = packed(color, capacity)
  }
  const out = cache.matrix.array, src = matrix.array
  const rgb = cache.color?.array, tint = color?.array
  for (let i = 0, j = 0; i < count; i++) {
    if (!mask[ids[i]]) continue
    for (let k = 0; k < 16; k++) out[16 * j + k] = src[16 * i + k]
    if (rgb) {
      rgb[j * 3] = tint[i * 3]
      rgb[j * 3 + 1] = tint[i * 3 + 1]
      rgb[j * 3 + 2] = tint[i * 3 + 2]
    }
    j++
  }
  upload(cache.matrix, size)
  if (rgb) upload(cache.color, size)
  return cache
}

export function instancePass(records) {
  const dense = records.filter(r => r.index || r.deferred)
  const modified = [], hidden = [], guard = new T.Frustum()
  return function drawInstances(camera, frustum, pass, draw) {
    guard.copy(frustum)
    const pad = camera.position.y > 24 ? 6 : 1.25
    for (const plane of guard.planes) plane.constant += pad
    try {
      for (const r of pass === 'main' ? dense : records) {
        const { mesh, index, box } = r
        if (!mesh.visible || !camera.layers.test(mesh.layers)) continue
        if (pass === 'mirror' && !frustum.intersectsBox(box)) {
          mesh.visible = false
          hidden.push(mesh)
          continue
        }
        if (!index) continue
        const result = select(index, frustum, guard, pass, mesh.count)
        if (result.size === mesh.count) continue
        r.savedCount = mesh.count
        modified.push(r)
        if (!result.size) mesh.visible = false
        else {
          mesh.count = result.size
          mesh.instanceMatrix = result.matrix
          mesh.instanceColor = result.color ?? null
        }
      }
      return draw()
    } finally {
      for (const r of modified) {
        r.mesh.visible = true
        r.mesh.count = r.savedCount
        r.mesh.instanceMatrix = r.index.matrix
        r.mesh.instanceColor = r.index.color
      }
      modified.length = 0
      for (const mesh of hidden) mesh.visible = true
      hidden.length = 0
    }
  }
}
