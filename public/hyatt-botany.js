import * as T from './three.module.min.js'
import { at, angle } from './hyatt-plan.js'
import { lite } from './render-profile.js'
const { sin, cos, PI } = Math

// Shared folded laminae. The tip of an older leaf bends farther under its weight.
// Colour and the rib are baked into the rosette, so a clump is one instance.
function rosette(count, petals = false) {
  const vertices = [],
    indices = [],
    colors = []
  const steps = lite ? 4 : 6
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count,
      a = petals ? t * PI * 2 : i * 2.39996
    const reach = petals ? 0.92 : 0.34 + 0.57 * t + 0.13 * sin(i * 49.1)
    const height = petals ? 0.48 : 1.05 - 0.48 * t + 0.17 * sin(23 * i)
    const base = vertices.length / 3
    for (let j = 0; j <= steps; j++) {
      const f = j / steps
      const r = f * reach
      const half =
        (petals ? 0.56 : 0.135) *
        Math.pow(Math.max(0.001, sin(PI * f)), petals ? 0.49 : 0.73) *
        (petals ? 0.4 + f : 1)
      const y = height * f * (1 + (petals ? 0.37 : 0.72) * (1 - f)) - (petals ? 0 : 0.36 * t * t * f * f * f)
      for (const side of [-1, 0, 1]) {
        const w = side * half
        vertices.push(
          sin(a) * r + cos(a) * w,
          y + Math.abs(w) * (0.26 + 0.16 * sin(a)) + w * 0.29 * sin(a + f * 4),
          cos(a) * r - sin(a) * w,
        )
        const brightness =
          (petals ? 0.55 + 0.55 * f : 0.34 + 0.51 * f + 0.22 * (1 - t) + 0.12 * sin(i * 5.9)) *
          (side ? 1 : 1.22)
        colors.push(
          brightness,
          brightness * (petals ? 0.53 + 0.52 * f : 1),
          brightness * (petals ? 0.45 + 0.57 * f : 0.87),
        )
      }
      if (j)
        for (let k = 0; k < 2; k++) {
          const v = base + 3 * j + k
          indices.push(v - 3, v, v - 2, v - 2, v, v + 1)
        }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function plants(u, put) {
  const leaves = rosette(lite ? 13 : 22),
    blossom = rosette(5, true)
  const silk = new T.MeshPhongMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    shininess: 18,
    specular: 0x444330,
  })
  silk.userData.rosette = true
  silk.onBeforeCompile = (s) => {
    s.uniforms.night = u.night
    s.fragmentShader =
      'uniform float night;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 p=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      float interior=smoothstep(-4.,1.,dot(p.xz-vec2(${at(0,0)}),vec2(${Math.cos(angle)},${-Math.sin(angle)})));
      outgoingLight+=diffuseColor.rgb*mix(.085+.062*night,.43,interior)*vec3(1.,.86,.62);
      #include <opaque_fragment>`,
      )
  }
  return {
    plant(x, y, z, w, h, angle, col = 0x659331) {
      put(leaves, x, y, z, w, h, w, col, angle, silk)
    },
    bloom(x, y, z, size, angle, col = 0xff5628, tilt = 0.73) {
      put(blossom, x, y, z, size, size, size, col, angle, silk, tilt)
    },
  }
}
