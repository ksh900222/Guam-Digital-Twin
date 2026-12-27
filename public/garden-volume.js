import * as T from './three.module.min.js'
import { lite, safe } from './render-profile.js'

// Split the long axis of garden-gi.bin so no 3D texture edge exceeds 256
// on phones. Each half includes a neighbour row for trilinear filtering.
const stride = 160 * 4
export const gardenLayout = {
  size: stride * 186 * 64,
  row(i) {
    const z = Math.floor(i / 368)
    const part = (i % 368) >= 184 ? 1 : 0
    return ((z + part * 32) * 186 + i % 184 + 1) * stride
  },
  pad(data) {
    for (let z = 0; z < 64; z++) {
      const start = z * 186 * stride
      const first = start + stride, last = start + 184 * stride
      const top = z < 32 ? first : last - 32 * 186 * stride
      const bottom = z < 32 ? first + 32 * 186 * stride : last
      data.copyWithin(start, top, top + stride)
      data.copyWithin(last + stride, bottom, bottom + stride)
    }
  },
}

export function gardenVolume(data, split = lite) {
  // The mobile delta decoder writes straight to the final upload buffer.
  // The original uncompressed grid remains a fallback for older engines.
  if (split && data.length === gardenLayout.size)
    return new T.Data3DTexture(data, 160, 186, 64)
  if (data.length !== stride * 368 * 32) throw Error('Incomplete probe grid')
  if (!split) return new T.Data3DTexture(data, 160, 368, 32)
  const packed = new Uint8Array(gardenLayout.size)
  for (let i = 0; i < 368 * 32; i += 184)
    packed.set(data.subarray(i * stride, (i + 184) * stride), gardenLayout.row(i))
  gardenLayout.pad(packed)
  return new T.Data3DTexture(packed, 160, 186, 64)
}

// Clamp to the original sample centres in Z before stacking the halves.
const stacked = lite && !safe
export const gardenCoords = stacked ? `
  vec3 gardenUV(vec3 p){
    float part=step(.5,p.y);
    return vec3(p.x,(clamp(p.y,0.,1.)*368.-part*184.+1.)/186.,
                (clamp(p.z,.5/32.,31.5/32.)+part)*.5);
  }
` : ''
export const gardenSample = uv => stacked ? 'gardenUV(' + uv + ')' : uv
