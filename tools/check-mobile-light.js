import { readFileSync } from 'node:fs'
import { unpackGrid } from '../public/mobile-grids.js'
// Grid seams, floor isolation and outer edges on the phone profile.
import assert from 'node:assert/strict'
import { roomTiles } from '../public/room-tiles.js'
import { gardenVolume, gardenLayout } from '../public/garden-volume.js'

const garden = new Uint8Array(160 * 368 * 32 * 4)
for (let i = 0; i < garden.length; i++) garden[i] = (i * 13 + Math.floor(i / 640)) % 251
const { image } = gardenVolume(garden, true)
assert.deepEqual([image.width, image.height, image.depth], [160, 186, 64])
for (let z = 0; z < 64; z++) for (let j = 0; j < 186; j++) {
  const y = Math.max(0, Math.min(367, (z >> 5) * 184 + j - 1))
  const src = ((z % 32) * 368 + y) * 640
  const dst = (z * 186 + j) * 640
  assert.deepEqual(image.data.subarray(dst, dst + 640), garden.subarray(src, src + 640))
}

const asset = name => readFileSync(new URL('../public/assets/' + name + '.bin', import.meta.url))
const compressed = new Blob([asset('m-garden-gi-delta')]).stream()
const packed = await unpackGrid(compressed, 160, 160 * 368 * 32, gardenLayout)
assert.equal(gardenVolume(packed, true).image.data, packed)
assert.deepEqual(packed, gardenVolume(asset('garden-gi'), true).image.data)

const tiles = roomTiles()
tiles.add(8, 2, 5, 16, .5, -.25, 0, 1)
tiles.add(8, 2, 5, 16, .5, -.25, 0, 1)
tiles.add(175, 6, 0, 351, 0, 0, -1, 3)
const { texture, lookup } = tiles.finish()
function sample(x, y, z, i, j, k) {
  const offset = ((z * 7 + y) * 22 + x) * 4
  const [a,b,c,valid] = lookup.image.data.subarray(offset, offset + 4)
  if (!valid) return null
  const { width, height, data } = texture.image
  const start = (((c+k)*height+b+j)*width+a+i)*4
  return Array.from(data.subarray(start, start + 4))
}
for (const x of [0, 1]) for (const z of [1, 2]) {
  assert.deepEqual(sample(x, 2, z, 8-x*8, 5, 16-z*8), [188,98,128,120])
}
assert.deepEqual(sample(0,2,1,7,5,7), [128,128,128,0])
assert.equal(sample(1,3,2,0,0,0), null)
assert.deepEqual(sample(21,6,43,8,0,8), [128,128,68,180])
console.log('Phone garden and room lighting grids passed')
