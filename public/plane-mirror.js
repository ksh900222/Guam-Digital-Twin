import * as T from './three.module.min.js'

// Oblique near plane keeps the storey below a reflecting surface out of the pass.
export function reflectPlane(camera, mirror, level, vp) {
  mirror.aspect = camera.aspect
  mirror.fov = camera.fov
  mirror.position.copy(camera.position)
  mirror.position.y = 2 * level - camera.position.y
  mirror.up.set(0, -1, 0)
  const look = camera.getWorldDirection(new T.Vector3())
  look.y *= -1
  mirror.lookAt(look.add(mirror.position))
  mirror.updateMatrixWorld()
  // Leave space for ripple offsets outside the visible camera frame.
  const e = mirror.projectionMatrix.copy(camera.projectionMatrix).elements
  e[0] *= 0.86
  e[5] *= 0.86
  mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
  // Replace the near plane with the waterline (oblique clipping).
  const plane = new T.Plane(new T.Vector3(0, 1, 0), -level).applyMatrix4(mirror.matrixWorldInverse)
  const clip = new T.Vector4(...plane.normal, plane.constant)
  const q = new T.Vector4(Math.sign(clip.x), Math.sign(clip.y), 1, 1).applyMatrix4(
    mirror.projectionMatrixInverse,
  )
  clip.multiplyScalar(2 / clip.dot(q))
  e[2] = clip.x
  e[6] = clip.y
  e[10] = clip.z + 1
  e[14] = clip.w
  mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
  vp.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
}
