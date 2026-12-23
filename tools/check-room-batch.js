import assert from 'node:assert/strict'
import * as T from '../public/three.module.min.js'
import { RoomBatch } from '../public/room-batch.js'

const parts = Array.from({ length: 17 }, (_, i) => [
  new T.Matrix4().makeRotationY(i / 7).setPosition(i, 2, 6 - i / 3),
  new T.Color(i / 20, 0.5, 0.8),
])
for (const rows of [parts, Array(12).fill(parts[0])]) {
  const batch = new RoomBatch(new T.BoxGeometry(), new T.MeshBasicMaterial(), rows)
  const matrix = new T.Matrix4()
  for (let lap = 0; lap < 3; lap++) {
    assert.equal(batch.instanceMatrix.count, 0)
    rows.forEach(([m], i) => {
      batch.getMatrixAt(i, matrix)
      assert.deepEqual(matrix.elements, m.elements.map(Math.fround))
    })
    batch.activate()
    assert.equal(batch.count, rows.length)
    assert.deepEqual(batch.instanceMatrix.array, new Float32Array(rows.flatMap(([m]) => m.elements)))
    assert.deepEqual(batch.instanceColor.array, new Float32Array(rows.flatMap(([, c]) => c.toArray())))
    batch.retire()
  }
}
