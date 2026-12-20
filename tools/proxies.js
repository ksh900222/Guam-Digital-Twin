// Rebuild the always-resident plant silhouettes from the same CC0 source as
// the near meshes. Each record is [vertex count, index count, P,N,UV,indices].
import { MeshoptSimplifier as reduce } from 'meshoptimizer'
import { readFile, writeFile } from 'node:fs/promises'
await reduce.ready
for (const name of ['shrub_04', 'fern_02', 'calathea_orbifolia_01']) {
  const prefix = 'public/assets/' + name
  const g = JSON.parse(await readFile(prefix + '.gltf'))
  const bytes = await readFile(prefix + '.bin')
  const chunks = []
  function get(i, n = 1) {
    const a = g.accessors[i],
      v = g.bufferViews[a.bufferView]
    const C = a.componentType === 5126 ? Float32Array : Uint16Array
    return new C(bytes.buffer, bytes.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0), n * a.count)
  }
  for (const mesh of g.meshes) {
    const { indices, attributes: a } = mesh.primitives[0]
    const P = get(a.POSITION, 3),
      N = get(a.NORMAL, 3),
      UV = get(a.TEXCOORD_0, 2)
    const src = new Uint32Array(get(indices))
    const target = 3 * Math.floor((src.length * (name === 'shrub_04' ? 0.135 : 0.38)) / 3)
    const [idx] = reduce.simplify(src, P, 3, target, 0.15, ['Permissive', 'Prune'])
    const [map, count] = reduce.compactMesh(idx)
    console.log(name, src.length / 3, '->', idx.length / 3)
    if (!count || count > 65535) throw Error('Invalid vertex count')
    chunks.push(new Uint32Array([count, idx.length]))
    for (const [v, n] of [
      [P, 3],
      [N, 3],
      [UV, 2],
    ]) {
      const arr = new Float32Array(n * count)
      map.forEach((j, i) => {
        if (j < count) arr.set(v.subarray(i * n, i * n + n), j * n)
      })
      chunks.push(arr)
    }
    chunks.push(new Uint16Array(idx))
    if (idx.length % 2) chunks.push(new Uint16Array(1))
  }
  await writeFile(
    prefix + '-lod.bin',
    Buffer.concat(chunks.map((v) => Buffer.from(v.buffer, v.byteOffset, v.byteLength))),
  )
}
