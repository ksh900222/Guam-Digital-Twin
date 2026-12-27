// Run on the full-detail static scene before streaming or camera culling.
// Bake in orthogonal world space. Shear only when packing the GPU texture.
export async function bakeAvenue({ width, rows, levels, start, step, axis }) {
  const T = await import('/three.module.min.js')
  const nx = 416,
    ny = 64,
    plane = nx * rows,
    n = plane * ny
  const solid = new Uint8Array(n),
    light = new Float32Array(n * 3)
  const lamps = []
  const M = new T.Matrix4(),
    C = new T.Color(),
    P = new T.Vector3()
  const X = (x) => (x - 96) / step,
    Z = (z) => (z - start) / step,
    Y = (y) => y / step
  const at = (x, z, y) => Math.floor(x) + nx * Math.floor(z) + plane * Math.floor(y)
  const inside = (x, z, y) => x >= 0 && x < nx && z >= 0 && z < rows && y >= 0 && y < ny
  const scene = window.worldScene
  scene.traverse((o) => {
    if (!o.isInstancedMesh || o.material.transparent || o.material.isShaderMaterial) return
    const g = o.geometry,
      tag = o.material.userData
    if (!g.boundingBox) g.computeBoundingBox()
    const b = g.boundingBox
    for (let i = 0; i < (o.userData.lod?.total ?? o.count); i++) {
      o.getMatrixAt(i, M)
      M.premultiply(o.matrixWorld)
      b.getCenter(P).applyMatrix4(M)
      const x = X(P.x),
        y = Y(P.y),
        z = Z(P.z)
      if (!inside(x, z, y)) continue
      const m = M.elements
      const w = Math.hypot(m[0], m[2]) * (b.max.x - b.min.x)
      const d = Math.hypot(m[8], m[10]) * (b.max.z - b.min.z)
      const h = Math.abs(m[5]) * (b.max.y - b.min.y)
      if (!w || !d || !h || !Number.isFinite(w + d + h)) continue
      const a = Math.atan2(-m[2], m[0]),
        c = Math.cos(a),
        s = Math.sin(a)
      if (tag.streetEmitter || tag.streetWindow) {
        if (o.instanceColor) o.getColorAt(i, C)
        else C.set(0xffffff)
        const span = Math.max(w, d)
        const count = Math.ceil(span / 1.1)
        const pole = h > 0.12 && h < 0.16 && w > 0.19 && w < 0.22
        for (let j = 0; j < count; j++) {
          const t = (((j + 0.5) / count - 0.5) * span) / step
          const lx = x + t * (w > d ? c : s),
            lz = z + t * (w > d ? -s : c)
          if (tag.streetWindow) {
            if (h > 1.4) lamps.push([lx, lz, y, 0.39, 0.255, 0.14, 4, false])
          } else {
            const strength = C.g < 0.16 ? 0.025 : pole ? 10 : span > 0.5 ? 1.05 : span < 0.1 ? 0.32 : 1.8
            lamps.push([
              lx,
              lz,
              y - 0.34,
              C.r * strength,
              C.g * strength * 0.83,
              C.b * strength * 0.66,
              pole ? 11 : 6,
              true,
            ])
          }
        }
        continue
      }
      // Ignore small furniture and trim. Broad horizontal parts still occlude
      // the joints between floors and cast shadow under the arcades.
      if (w * d * h < 0.16 || Math.max(w, h, d) > 80 || Math.abs(m[5]) < 0.03 || o.material.alphaTest)
        continue
      const W = Math.max(0.39, w / (2 * step)),
        D = Math.max(0.39, d / (2 * step)),
        H = Math.max(0.4, h / (2 * step))
      const dx = Math.abs(c) * W + Math.abs(s) * D,
        dz = Math.abs(s) * W + Math.abs(c) * D
      for (let iz = Math.floor(z - dz); iz <= z + dz; iz++)
        for (let ix = Math.floor(x - dx); ix <= x + dx; ix++) {
          const u = ix + 0.5 - x,
            v = iz + 0.5 - z
          if (Math.abs(c * u - s * v) > W || Math.abs(s * u + c * v) > D) continue
          for (let iy = Math.ceil(y - H - 0.5); iy <= y + H - 0.5; iy++)
            if (inside(ix, iz, iy)) solid[at(ix, iz, iy)] = 1
        }
    }
  })
  if (lamps.length < 100) throw Error('Street fixtures missing ' + lamps.length)
  for (const [x, z, y, r, g, b, radius, down] of lamps) {
    const reach = radius / step
    for (let iy = Math.floor(y - reach); iy <= y + reach; iy++)
      for (let iz = Math.floor(z - reach); iz <= z + reach; iz++)
        for (let ix = Math.floor(x - reach); ix <= x + reach; ix++) {
          if (!inside(ix, iz, iy)) continue
          const dx = ix + 0.5 - x,
            dz = iz + 0.5 - z,
            dy = iy + 0.5 - y
          const dist = Math.hypot(dx, dz, dy)
          if (dist >= reach) continue
          const cos = Math.max(0, -dy / (dist + 0.01))
          let amount = (1 - (dist / reach) ** 2) ** 2 / (1 + 0.52 * (step * dist) ** 2)
          if (down) amount *= 0.35 + 1.4 * cos * cos
          for (let k = 1.25; k < dist - 0.55; k += 0.85) {
            if (solid[at(x + (dx * k) / dist, z + (dz * k) / dist, y + (dy * k) / dist)]) {
              amount *= 0.18
              break
            }
          }
          const offset = 3 * at(ix, iz, iy)
          light[offset] += r * amount
          light[offset + 1] += g * amount
          light[offset + 2] += b * amount
        }
  }
  const output = new Uint8Array(width * rows * levels * 4)
  const rays = [plane, plane + 1, plane - 1, plane + nx, plane - nx, 1, -1, nx, -nx]
  for (let j = 0; j < rows; j++) {
    const z = start + (j + 0.5) * step
    const k = axis.findIndex((p) => p[0] >= z)
    const [a, x, y] = axis[k - 1],
      [b, u, v] = axis[k]
    const mid = X(x + ((u - x) * (z - a)) / (b - a)),
      base = Y(y + ((v - y) * (z - a)) / (b - a))
    for (let l = 0; l < levels; l++)
      for (let i = 0; i < width; i++) {
        const idx = at(mid + i + 0.5 - width / 2, j, base + l + 0.5 - levels / 8)
        const offset = 4 * (i + width * (j + l * rows))
        let sky = 1
        for (const ray of rays) {
          for (let d = 1; d < 9; d++) {
            if (solid[idx + ray * d]) {
              sky -= (ray === plane ? 0.2 : 0.1) * (1 - d / 10)
              break
            }
          }
        }
        for (let c = 0; c < 3; c++) {
          const power = light[3 * idx + c]
          output[offset + c] = Math.min(255, Math.round(Math.sqrt(power) * 159))
        }
        output[offset + 3] = Math.round(sky * 255)
      }
  }
  await fetch('/avenue-grid', { method: 'POST', body: output })
  return lamps.length
}
