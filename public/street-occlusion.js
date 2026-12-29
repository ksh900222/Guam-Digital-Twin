import { toWorld } from './site-grid.js'
// Occlude only with solid, full-height store shells. Each vertical side sits
// just inside its wall. Test an entire world-space box against the cone from
// the eye through a side, including the plane behind that side. No depth readback.
import * as T from './three.module.min.js'

export function streetBlocks() {
  const panels = []
  const active = []
  function add(x, y, z, yaw, width, height, depth) {
    const sin = Math.sin(yaw),
      cos = Math.cos(yaw)
    const w = width * 0.49,
      d = depth * 0.49,
      h = height * 0.49
    const corner = (a, b) => toWorld(new T.Vector3(x + cos * a + sin * b, y - h, z - sin * a + cos * b))
    const points = [corner(-w, -d), corner(w, -d), corner(w, d), corner(-w, d)]
    for (let i = 0; i < 4; i++) {
      const a = points[i],
        b = points[(i + 1) % 4]
      const c = b.clone(),
        f = a.clone()
      c.y = f.y = y + h
      const side = new T.Plane().setFromCoplanarPoints(a, b, c)
      panels.push({
        points: [a, b, c, f],
        side,
        planes: [side, new T.Plane(), new T.Plane(), new T.Plane(), new T.Plane()],
        bounds: new T.Box3().setFromPoints([a, b, c, f]),
      })
    }
  }
  function update(eye, frustum) {
    active.length = 0
    for (const wall of panels) {
      const d = wall.side.distanceToPoint(eye)
      if (d > -0.5 || d < -180 || !frustum.intersectsBox(wall.bounds)) continue
      const { points, planes } = wall
      for (let i = 0; i < 4; i++) planes[1 + i].setFromCoplanarPoints(eye, points[i], points[(i + 1) % 4])
      active.push(planes)
    }
  }
  function hidden({ min, max }) {
    next: for (const planes of active) {
      for (let j = 0; j < 5; j++) {
        const { normal: n, constant: c } = planes[j]
        if (
          n.x * (n.x < 0 ? max.x : min.x) +
            n.y * (n.y < 0 ? max.y : min.y) +
            n.z * (n.z < 0 ? max.z : min.z) +
            c <
          0.1
        )
          continue next
      }
      return true
    }
    return false
  }
  return { add, update, hidden }
}
