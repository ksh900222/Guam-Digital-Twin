// Keep transforms and colours paired across culling, LOD, reflection and
// shadow passes. No WebGL context required.
import assert from 'node:assert/strict'
import * as T from '../public/three.module.min.js'
import { indexInstances, instancePass } from '../public/instance-visibility.js'
import { regions } from '../public/regions.js'

const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 600)
for (let i = 0; i < mesh.count; i++) {
  mesh.setMatrixAt(i, new T.Matrix4().makeTranslation((i % 3 - 1) * 30, 0, -10))
  mesh.setColorAt(i, new T.Color(i, 0, 0))
}
mesh.computeBoundingBox()
const matrix = mesh.instanceMatrix, colors = mesh.instanceColor
const index = indexInstances(mesh, mesh.geometry)
assert.ok(index)
const draw = instancePass([{ mesh, index, box: mesh.boundingBox }])
const camera = new T.PerspectiveCamera(50, 1, .1, 100)
function check(x, pass, count, group) {
  camera.position.x = x
  camera.updateMatrixWorld()
  const view = new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  )
  mesh.count = count
  draw(camera, view, pass, () => {
    const visible = Array.from({ length: count }, (_, i) => i).filter(i => i % 3 === group)
    assert.equal(mesh.visible, visible.length > 0)
    if (!mesh.visible) return
    assert.equal(mesh.count, visible.length)
    for (const [i, id] of visible.entries()) {
      assert.equal(mesh.instanceMatrix.array[i * 16 + 12], x)
      assert.equal(mesh.instanceColor.getX(i), id)
    }
  })
  assert.equal(mesh.count, count)
  assert.equal(mesh.instanceMatrix, matrix)
  assert.equal(mesh.instanceColor, colors)
  assert.equal(mesh.visible, true)
}
check(0, 'main', 600, 1)
const version = index.main.matrix.version
check(30, 'mirror', 600, 2)
check(0, 'main', 600, 1)
assert.equal(index.main.matrix.version, version)
check(0, 'main', 133, 1)
check(90, 'main', 600, -1)
check(-30, 'main', 600, 0)
console.log('Instance visibility, LOD, mirror independence and restoration passed')

// The sun atlas can clear needsUpdate before the main camera renders.
// Never change a shadow caster’s buffer during that same frame.
mesh.count = 600
const scene = new T.Scene()
scene.add(mesh)
const u = { shadowVersion: 1 }
let expected
const renderer = {
  shadowMap: { needsUpdate: false },
  render() {
    assert.equal(mesh.count, expected)
    assert.equal(mesh.instanceMatrix === matrix, expected === 600)
  },
}
const stream = regions(scene, renderer, u)
for (const [version, count] of [[1, 600], [1, 200], [2, 600], [2, 200]]) {
  u.shadowVersion = version
  expected = count
  stream.update(camera, 0, 0, [])
  stream.drawMirror(camera)
  stream.drawVisible(camera, renderer.render)
  assert.equal(mesh.instanceMatrix, matrix)
}
console.log('Shadow refresh and subsequent camera uploads passed')
