import { Vector4 } from './three.module.min.js'

// The main view, mirrored pool and cube faces each have a different raster
// height and projection. Use the physical viewport after binding each target.
export function projectedPoints(points) {
  const viewport = new Vector4()
  const height = (points.material.uniforms.passHeight = { value: 1 })
  points.onBeforeRender = (renderer) => {
    height.value = renderer.getCurrentViewport(viewport).w
    points.material.uniformsNeedUpdate = true
  }
  return points
}
export const pointFootprint = `
 uniform float passHeight;
 float footprint(float diameter,float depth) {
   float pixels=diameter*.5*passHeight*abs(projectionMatrix[1][1])/max(.01,depth);
   gl_PointSize=max(2.,pixels);
   // Integrate fractional coverage when a droplet projects below two pixels.
   float f=min(1.,pixels/gl_PointSize);
   return f*f;
 }
`
