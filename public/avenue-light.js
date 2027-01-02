// Follow the horizontal curves and grade with a sheared grid so that most
// texels lie within one block of the street. Linear between survey stations.
import * as T from './three.module.min.js'
import { survey } from './site-grid.js'
import { lite } from './render-profile.js'
export const grid = {
  width: 144,
  rows: 896,
  levels: 32,
  step: 0.8,
  start: -326,
  // z, approximate centre x, pavement height
  axis: [
    [-326, 195, 24],
    [-225, 207, 15],
    [-157, 187, 10],
    [-82, 160, 6],
    [5, 161, 4.3],
    [80, 218, 4],
    [236, 322, 3.7],
    [290, 356, 4],
  ].map(([z,x,h],i) => {
    if (!i) return [z,x,h] // Keep the grid's northern limit.
    const [east,south] = survey(x,z)
    return [Math.round(south),Math.round(east),h]
  }),
}

const { width, rows, levels, step, start, axis } = grid
const lookup = axis
  .slice(1)
  .map(([z, x, y], i) => {
    const [prev, a, b] = axis[i]
    return `origin+=vec2(${(x - a).toFixed(3)},${(y - b).toFixed(3)})*stationWeight(${prev}.,${z}.,p.z);`
  })
  .join('\n')
export const avenueShader = `
#define STREET_GRID
uniform highp sampler3D boulevardGI;
float stationWeight(float a,float b,float p){return clamp((p-a)/(b-a),0.,1.);}
vec3 avenueUV(vec3 p){
 vec2 origin=vec2(${axis[0][1]}.,${axis[0][2]}.);
 ${lookup}
 return vec3(p.x-origin.x,p.z-(${start}.),p.y-origin.y)/vec3(${width * step},${rows * step},${levels * step})+vec3(.5,0.,.125);
}
`
// RGB is square-root encoded irradiance. A is openness to the sky.
export const avenueBounce = `
 if(positionG.x>99. && positionG.y<46.){
   vec3 uvStreet=avenueUV(positionG+normalG*.51);
   vec3 dStreet=min(uvStreet,1.-uvStreet);
   float weight=smoothstep(.0,.052,min(min(dStreet.x,dStreet.y*5.),dStreet.z));
   vec4 irradiance=texture(boulevardGI,uvStreet);
   float openSky=mix(1.,irradiance.a,weight);
   reflectedLight.indirectDiffuse*=mix(1.,.31+.75*openSky,weight);
   vec3 indirect=irradiance.rgb*irradiance.rgb*2.56;
   // Roll off the strongest overlapping downlights without changing their hue.
   indirect/=1.+.48*max(max(indirect.r,indirect.g),indirect.b);
   float facing=.84+.16*normalG.y;
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*weight*facing*(
     indirect*mix(.135,1.,afterDark)+vec3(.049,.056,.081)*afterDark*(.3+.7*openSky));
 }
`

export async function avenueTexture(rendererLimit) {
  if (lite || rendererLimit < rows || !globalThis.DecompressionStream) return null
  try {
    const response = await fetch(new URL('./assets/avenue-gi.bin', import.meta.url))
    if (!response.ok) throw Error('Avenue GI ' + response.status)
    const raw = new Uint8Array(
      await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
    )
    if (raw.length !== width * rows * levels * 4) throw Error('Invalid avenue grid')
    const texture = new T.Data3DTexture(raw, width, rows, levels)
    texture.minFilter = texture.magFilter = T.LinearFilter
    texture.needsUpdate = true
    return texture
  } catch (error) {
    console.warn('Using base street lighting', error)
    return null
  }
}
