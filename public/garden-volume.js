import * as T from './three.module.min.js'
import { lite, safe } from './render-profile.js'

// Split the long axis of garden-gi.bin so no 3D texture edge exceeds 256
// on phones. Each half includes a neighbour row for trilinear filtering.
export function gardenVolume(data, split = lite) {
  const row = 160 * 4
  if (data.length !== row * 368 * 32) throw Error('Incomplete probe grid')
  if (!split) return new T.Data3DTexture(data, 160, 368, 32)
  const packed = new Uint8Array(row * 186 * 64)
  for (let z = 0; z < 32; z++) for (let part = 0; part < 2; part++) {
    const src = (368 * z + part * 184) * row
    const dst = (z + part * 32) * 186 * row
    const first = src - part * row
    const last = src + (184 - part) * row
    packed.set(data.subarray(first, first + row), dst)
    packed.set(data.subarray(src, src + 184 * row), dst + row)
    packed.set(data.subarray(last, last + row), dst + 185 * row)
  }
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
