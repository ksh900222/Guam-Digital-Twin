import { projectedPoints, pointFootprint } from './projected.js'
import * as T from './three.module.min.js'

// Follow the planted edges rather than the underside of the bridges.
export const banks = [
  [
    [23, 124.11],
    [24.5, 124.98],
    [25.5, 126.07],
    [26.6, 126.95],
  ],
  [
    [22.71, 118.97],
    [22.9, 118.68],
    [24.64, 119.31],
  ],
  [
    [29.97, 116.64],
    [31.57, 119.66],
    [32.66, 120.61],
  ],
  [
    [35.38, 122.5],
    [36.42, 123.99],
    [38.82, 126.49],
  ],
  [
    [30.53, 130.42],
    [31.84, 131.54],
    [32.08, 133.09],
  ],
]

// Share the exact lamp centres with the direct and baked light fields.
export const fixtures = banks.flatMap((bank, i) => {
  const curve = new T.CatmullRomCurve3(bank.map(([x, z]) => new T.Vector3(x, 0, z)))
  return (i === 0 || i === 3 ? [0.23, 0.84] : [0.54]).map((t) => curve.getPointAt(t))
})

export function bankLights(scene, u, D, kit, strip) {
  const { block, frame } = kit
  const points = []
  for (const { x, z } of fixtures) {
    frame(x, D, z, 0.19)
    block(0, 0.323, 0, 0.081, 0.646, 0.081, 0x3a3027)
    block(0, 0.745, 0, 0.146, 0.19, 0.146, 0xffdc98, 0, strip)
    for (const y of [0.64, 0.851]) block(0, y, 0, 0.221, 0.03, 0.221, 0x302620)
    for (const a of [-0.078, 0.078])
      for (const b of [-0.078, 0.078]) block(a, 0.744, b, 0.014, 0.212, 0.014, 0x483628)
    // A small diffuser on each side, just outside the opaque lamp shade.
    for (const k of [-0.076, 0.076]) points.push(x + k, D + 0.746, z, x, D + 0.746, z + k)
  }
  frame(0, 0, 0)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const lights = new T.Points(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { on: u.evening },
      vertexShader: `${pointFootprint}
     varying float power; uniform float on;
     void main(){
       vec4 p=modelViewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*p;
       power=on*footprint(.23,-p.z);
     }`,
      fragmentShader: `varying float power;
     void main(){
       vec2 q=gl_PointCoord-.5;
       float r=dot(q,q);
       gl_FragColor=vec4(vec3(1.,.54,.16)*(.69*exp(-52.*r)+.058*exp(-19.*r)),power);
     }`,
    }),
  )
  scene.add(projectedPoints(lights))
}
