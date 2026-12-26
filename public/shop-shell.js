// Unit profiles are shared across shop lots. X runs along the display,
// the street is on +Z. Smooth only the curved return; retain hard soffit edges.
import * as T from './three.module.min.js'

function cap(rx, rz) {
  const xy = [],
    normals = [],
    indices = []
  for (let k = 0; k < 4; ++k) {
    for (let j = 0; j <= 6; ++j) {
      const a = ((k + j / 6) * Math.PI) / 2
      const c = Math.cos(a),
        s = Math.sin(a)
      const x = (k === 0 || k === 3 ? 1 : -1) * (0.5 - rx) + rx * c
      const z = (k < 2 ? 1 : -1) * (0.5 - rz) + rz * s
      const f = Math.hypot(c / rx, s / rz)
      for (const y of [-0.5, 0.5]) {
        xy.push(x, y, z, x, y, z)
        normals.push(c / rx / f, 0, s / rz / f, 0, 2 * y, 0)
      }
    }
  }
  const end = xy.length / 3
  for (let i = 0; i < end; i += 4) {
    const n = (i + 4) % end
    indices.push(i, i + 2, n, n, i + 2, n + 2)
    if (i && n) indices.push(1, i + 1, n + 1, 3, n + 3, i + 3)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xy, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geo.setIndex(indices)
  return geo
}
export const ledge = cap(0.068, 0.444),
  pier = cap(0.247, 0.247)

// Barrel-vaulted canvas, with the open ends and a rolled hem.
function barrel() {
  const vertices = [],
    faces = []
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28 - 0.5) * 2.03
    for (const d of [-0.5, 0.5]) vertices.push(Math.sin(a) * 0.585, Math.cos(a) - 0.51, d)
    const p = i * 2
    if (i) faces.push(p - 2, p - 1, p, p, p - 1, p + 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}
export const canopy = barrel()

// Small joints, drip marks and edge shadow are measured in metres and
// filtered at grazing angles. A single draw covers a whole run of panels.
export function limestone(u, stone) {
  const m = new T.MeshLambertMaterial({ map: stone })
  m.customProgramCacheKey = () => 'cut-stone'
  m.onBeforeCompile = (s) => {
    const v = 'varying vec3 panelCoord;varying vec3 halfSize;\n'
    s.vertexShader =
      v +
      s.vertexShader.replace(
        '#include <uv_vertex>',
        `
      #include <uv_vertex>
      halfSize=.5*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      panelCoord=position*2.*halfSize;
      vMapUv=(abs(normal.y)>.65?panelCoord.xz:vec2(abs(normal.x)>.65?-panelCoord.z:panelCoord.x,panelCoord.y));
    `,
      )
    s.uniforms.claddingNight = u.night
    s.fragmentShader =
      v +
      'uniform float claddingNight;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
      vec2 uv=vMapUv;
      vec2 scale=vec2(1.24,.638);
      vec2 q=uv/scale;
      vec2 delta=abs(fract(q)-.5);
      vec2 fw=max(fwidth(q),vec2(.001));
      vec2 joint=smoothstep(.494-fw,.498+fw,delta)*min(vec2(1.),.014/fw);
      float cell=fract(sin(dot(floor(q),vec2(33.13,8.731)))*437.91);
      float fine=texture2D(map,uv*.4).r;
      float streak=texture2D(map,uv*vec2(.235,.037)).r;
      float top=halfSize.y-panelCoord.y;
      float ao=1.-.35*exp(-max(0.,top)*3.9)-.23*exp(-max(0.,halfSize.y+panelCoord.y)*5.);
      diffuseColor.rgb*=ao*(.795+.062*cell+.435*fine+.176*streak)*(1.-.34*max(joint.x,joint.y));
    `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
      outgoingLight+=diffuseColor.rgb*(.074+.026*claddingNight);
      #include <opaque_fragment>`,
        )
  }
  return m
}
