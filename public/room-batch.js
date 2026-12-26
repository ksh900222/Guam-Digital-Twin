import * as T from './three.module.min.js'

// Store one copy of each constant component in a static room batch.
// Repeated chairs, rails, wall panels etc. often differ only in position.
// The matrices are affine. No quantization of positions, colours or angles.
const fields = [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14, 16, 17, 18]
const empty = new T.InstancedBufferAttribute(new Float32Array(0), 16)

function writePair(pair, out) {
  pair[0].toArray(out)
  pair[1].toArray(out, 16)
}

export class RoomBatch extends T.InstancedMesh {
  constructor(geometry, material, parts, write = writePair) {
    super(geometry, material, 0)
    this.total = this.count = parts.length
    this.template = new Float32Array(19)
    write(parts[0], this.template)
    const variable = new Set()
    const row = new Float32Array(19)
    for (const pair of parts) {
      write(pair, row)
      for (const k of fields) if (row[k] !== this.template[k]) variable.add(k)
    }
    this.slots = [...variable].sort((a,b) => a-b)
    this.packed = new Float32Array(this.total * this.slots.length)
    let j = 0
    for (const pair of parts) {
      write(pair, row)
      for (const k of this.slots) this.packed[j++] = row[k]
    }
    // Bounds and floor contact shadows can be calculated before any camera
    // requests the GPU layout. Construction and culling use the same precision.
    this.computeBoundingBox()
    this.computeBoundingSphere()
  }

  getMatrixAt(i, target) {
    if (!this.packed) return super.getMatrixAt(i, target)
    target.fromArray(this.template)
    let j = i * this.slots.length
    for (const k of this.slots) {
      if (k >= 16) break
      target.elements[k] = this.packed[j++]
    }
  }

  activate() {
    const matrices = new Float32Array(16 * this.total)
    const colours = new Float32Array(3 * this.total)
    let j = 0
    const row = this.template.slice()
    for (let i = 0; i < this.total; i++) {
      for (const k of this.slots) row[k] = this.packed[j++]
      for (let k = 0; k < 16; k++) matrices[i * 16 + k] = row[k]
      for (let k = 0; k < 3; k++) colours[i * 3 + k] = row[16 + k]
    }
    this.instanceMatrix = new T.InstancedBufferAttribute(matrices, 16)
    this.instanceColor = new T.InstancedBufferAttribute(colours, 3)
    this.count = this.total
    this.packed = null
  }

  retire() {
    const matrices = this.instanceMatrix.array, colours = this.instanceColor.array
    this.packed = new Float32Array(this.total * this.slots.length)
    let j = 0
    for (let i = 0; i < this.total; i++) {
      for (const k of this.slots) {
        this.packed[j++] = k < 16 ? matrices[i * 16 + k] : colours[i * 3 + k - 16]
      }
    }
    // Only release this mesh's instance buffers, never the shared geometry.
    this.dispose()
    this.instanceMatrix = empty
    this.instanceColor = null
    this.count = 0
  }
}
