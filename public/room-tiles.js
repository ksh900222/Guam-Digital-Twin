import * as T from './three.module.min.js'

// Lighting is sampled on a 176 × 42 × 352 grid. Keep the original half-metre
// spacing, but only accumulate the 8×8 columns actually touched by a lamp.
// Each floor has six independent height samples.
const nx = 22, nz = 44, floors = 7
const key = (x, y, z) => (z * floors + y) * nx + x
export function roomTiles() {
  const blocks = new Map()
  function add(x, layer, j, z, dx, dy, dz, power) {
    const id = key(x >> 3, layer, z >> 3)
    let tile = blocks.get(id)
    if (!tile) blocks.set(id, tile = new Float32Array(8 * 6 * 8 * 4))
    const p = (((z & 7) * 6 + j) * 8 + (x & 7)) * 4
    tile[p] += dx
    tile[p + 1] += dy
    tile[p + 2] += dz
    tile[p + 3] += power
  }
  function finish() {
    // A one-sample border on +X and +Z lets the hardware filter across
    // tile boundaries. The preceding tile may contain only this border.
    const page = new Uint8Array(nx * floors * nz * 4)
    const tiles = []
    for (let z = 0; z < nz; z++) for (let y = 0; y < floors; y++) for (let x = 0; x < nx; x++) {
      const id = key(x, y, z)
      if (!blocks.has(id) && !(x+1<nx && blocks.has(id+1)) &&
          !blocks.has(id+nx*floors) && !(x+1<nx && blocks.has(id+nx*floors+1))) continue
      const i = tiles.length
      const origin = [(i % 24)*9, (Math.floor(i/24) % 32)*6, Math.floor(i/768)*9]
      page.set([...origin, 255], id * 4)
      tiles.push({ x, y, z, origin })
    }
    const width = 216, height = 192, depth = 9 * Math.max(1, Math.ceil(tiles.length/768))
    const data = new Uint8Array(width * height * depth * 4)
    for (const { x, y, z, origin: [a,b,c] } of tiles) {
      for (let k = 0; k <= 8; k++) for (let i = 0; i <= 8; i++) {
        const X = Math.min(x*8+i, 175), Z = Math.min(z*8+k, 351)
        const tile = blocks.get(key(X >> 3, y, Z >> 3))
        for (let j = 0; j < 6; j++) {
          const src = (((Z & 7)*6 + j)*8 + (X & 7))*4
          const dst = (((c+k)*height+b+j)*width+a+i)*4
          for (let t = 0; t < 4; t++) {
            const value = (t === 3 ? 0 : 128) + (tile ? tile[src+t]*60 : 0)
            data[dst+t] = Math.max(0, Math.min(255, Math.round(value)))
          }
        }
      }
    }
    blocks.clear()
    const texture = new T.Data3DTexture(data, width, height, depth)
    texture.minFilter = texture.magFilter = T.LinearFilter
    const lookup = new T.Data3DTexture(page, nx, floors, nz)
    lookup.needsUpdate = texture.needsUpdate = true
    return { texture, lookup }
  }
  return { add, finish }
}

export const readRoomTile = `
  uniform highp sampler3D roomPage;
  vec4 fluxAt(vec3 at){
    at=clamp(at,vec3(0.),vec3(175.,41.,351.));
    vec3 size=vec3(8.,6.,8.);
    vec3 cell=floor(at/size);
    vec4 origin=texelFetch(roomPage,ivec3(cell),0);
    if(origin.w<.5)return vec4(0.);
    vec3 coords=round(origin.xyz*255.)+(at-cell*size)+.5;
    return (texture(emitters,coords/vec3(textureSize(emitters,0)))*255.-vec4(128.,128.,128.,0.))/60.;
  }`
