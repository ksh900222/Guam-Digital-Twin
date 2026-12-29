import * as T from './three.module.min.js'
import { survey } from './site-grid.js'
import { monument } from './approach-plan.js'
import { plants } from './hyatt-botany.js'

const { cos, sin, PI } = Math
// One cast for each pose. Oval sections are swept along the spine, ears,
// legs and tapering trunk. The two trunks have different silhouettes.
function bronzeCast(calf) {
  const p = [],
    tri = [],
    colors = []
  const hide = new T.Color(0xc99e57),
    ivory = new T.Color(0xffdf9b)
  function sweep(points, normal = [0, 0, 1], color = hide, n = 16, flute = 0) {
    const path = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)))
    const steps = (points.length - 1) * 4,
      first = p.length / 3
    for (let j = 0; j <= steps; j++) {
      const t = j / steps,
        u = t * (points.length - 1),
        a = Math.min(Math.floor(u), points.length - 2)
      const size = (i) => T.MathUtils.lerp(points[a][i], points[a + 1][i], u - a)
      const center = path.getPoint(t),
        axis = path.getTangent(t)
      const up = new T.Vector3(...normal).cross(axis).normalize(),
        side = axis.clone().cross(up)
      for (let i = 0; i < n; i++) {
        const angle = (i * 2 * PI) / n,
          k = 1 + flute * cos(i * 2.1 + t * 4) + 0.013 * sin(t * 77 + sin(angle * 3))
        const v = center
          .clone()
          .addScaledVector(up, k * cos(angle) * size(3))
          .addScaledVector(side, k * sin(angle) * size(4))
        p.push(...v)
        const shade = 0.94 + 0.06 * sin(j * 4.4 + i * 0.42)
        colors.push(color.r * shade, color.g * shade, color.b * shade)
        if (j) {
          const l = first + j * n + i,
            r = first + j * n + ((i + 1) % n)
          tri.push(l - n, r - n, l, l, r - n, r)
        }
      }
    }
  }
  sweep(
    [
      [-1.14, 1.22, 0, 0.006, 0.006],
      [-1.07, 1.21, 0, 0.36, 0.33],
      [-0.87, 1.25, 0, 0.535, 0.484],
      [-0.45, 1.29, 0, 0.59, 0.569],
      [0.06, 1.28, 0, 0.565, 0.531],
      [0.39, 1.35, 0, 0.454, 0.461],
      [0.54, 1.4, 0, 0.11, 0.13],
    ],
    undefined,
    hide,
    28,
  )
  sweep([
    [0.23, 1.46, 0, 0.25, 0.21],
    [0.51, 1.526, 0, 0.456, 0.424],
    [0.74, 1.52, 0, 0.423, 0.39],
    [0.92, 1.48, 0, 0.33, 0.31],
    [1.066, 1.403, 0, 0.165, 0.19],
    [1.14, 1.4, 0, 0.03, 0.066],
  ])
  for (const s of [-1, 1]) {
    for (const x of [-0.82, 0.21]) {
      const z = s * 0.294,
        dx = x < 0 ? (s > 0 ? -0.164 : 0.068) : s > 0 ? 0.22 : -0.036
      sweep([
        [x, 1.29, z, 0.249, 0.218],
        [x, 1.01, z, 0.235, 0.217],
        [x + dx * 0.32, 0.665, z, 0.181, 0.172],
        [x + dx * 0.88, 0.266, z, 0.15, 0.141],
        [x + dx, 0.056, z, 0.186, 0.164],
        [x + dx, 0.008, z, 0.173, 0.157],
        [x + dx, 0, z, 0.008, 0.006],
      ])
    }
    sweep(
      [
        [0.443, 1.935, s * 0.28, 0.027, 0.036],
        [0.428, 1.856, s * 0.399, 0.245, 0.078],
        [0.39, 1.675, s * 0.475, 0.325, 0.083],
        [0.44, 1.469, s * 0.53, 0.261, 0.063],
        [0.519, 1.251, s * 0.484, 0.139, 0.048],
        [0.537, 1.182, s * 0.419, 0.027, 0.009],
      ],
      undefined,
      hide,
      24,
      0.056,
    )
    sweep([
      [0.68, 1.64, s * 0.351, 0.013, 0.01],
      [0.787, 1.627, s * 0.383, 0.04, 0.024],
      [0.911, 1.581, s * 0.309, 0.01, 0.01],
    ])
    if (!calf)
      sweep(
        [
          [0.812, 1.34, s * 0.214, 0.07, 0.073],
          [1.036, 1.228, s * 0.248, 0.058, 0.051],
          [1.263, 1.19, s * 0.261, 0.037, 0.028],
          [1.492, 1.221, s * 0.253, 0.003, 0.004],
        ],
        undefined,
        ivory,
      )
  }
  sweep([
    [-1, 1.465, 0.044, 0.047, 0.034],
    [-1.126, 1.148, 0.06, 0.03, 0.022],
    [-1.2, 0.751, 0.086, 0.022, 0.024],
    [-1.27, 0.49, 0.131, 0.051, 0.04],
    [-1.308, 0.359, 0.165, 0.006, 0.008],
  ])
  const curve = calf
    ? [
        [1.18, 1.15, 0.15],
        [1.19, 0.771, 0.118],
        [1.09, 0.521, 0.089],
        [0.922, 0.55, 0.077],
        [0.904, 0.718, 0.069],
        [1.003, 0.748, 0.056],
      ]
    : [
        [1.196, 1.392, 0.147],
        [1.415, 1.49, 0.125],
        [1.51, 1.682, 0.104],
        [1.47, 1.9, 0.093],
        [1.291, 2.05, 0.082],
        [1.253, 2.202, 0.073],
        [1.352, 2.314, 0.084],
        [1.383, 2.33, 0.01],
      ]
  sweep([
    [0.819, 1.472, 0, 0.25, 0.221],
    [1.018, 1.409, 0, 0.188, 0.182],
    ...curve.map(([x, y, r]) => [x, y, 0, r, r]),
  ])
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(tri)
  g.computeVertexNormals()
  return g
}
export function elephantGarden(u, kit, { label, round, lamp, y0 }) {
  const { block, frame, put, ball, pole, bush } = kit
  const [X, Z] = monument
  const { plant } = plants(u, put)
  const gold = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.39,
    roughness: 0.41,
    side: T.DoubleSide,
  })
  gold.userData.surveyAnchor = [X,Z-2.38]
  gold.onBeforeCompile = (s) => {
    s.uniforms.dusk = u.night
    s.fragmentShader =
      'uniform float dusk;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
  vec3 P=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
  vec3 N=inverseTransformDirection(normal,viewMatrix);
  float wash=dot(N,normalize(vec3(.68,-.94,.35)));
  float striae=sin(P.y*143.+4.*sin(P.z*9.)+sin(P.x*14.));
  vec3 rim=reflect(-normalize(vViewPosition),normal);
  float glint=smoothstep(.74,.97,rim.y);
  outgoingLight+=diffuseColor.rgb*(.172+glint*.51+dusk*vec3(1.,.71,.37)*(.42+1.17*max(0.,wash)));
  outgoingLight*=1.+.062*striae;
  #include <opaque_fragment>`,
      )
  }
  frame(X, y0, Z, PI)
  // Rounded nose of the median. The stone face and gold lettering stand
  // behind the animals rather than crossing their feet.
  for (const [r, h, c] of [
    [5, 0.15, 0xb3ada0],
    [4.82, 0.165, 0x758236],
  ]) {
    put(round, 0, h - 0.77, 0, r, 1.54, r, c)
    block(0, h - 0.8, -3.8, 2 * r, 1.6, 7.6, c)
  }
  const stone = new T.MeshStandardMaterial({ roughness: 0.79 })
  stone.onBeforeCompile = (s) => {
    s.uniforms.dusk = u.night
    s.fragmentShader =
      'uniform float dusk;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec3 P=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec2 delta=vec2(abs(P.x-${survey(X,Z-2.437)[0].toFixed(2)})-.73,P.y-4.61);
    float pool=exp(-dot(delta*vec2(2.,.44),delta*vec2(2.,.44)));
    outgoingLight+=diffuseColor.rgb*vec3(1.,.54,.19)*dusk*(.29+pool*1.31);
    #include <opaque_fragment>`,
      )
  }
  block(0, 1.285, 2.12, 3.54, 2.24, 0.62, 0xddc89d)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 3; i++)
      block(
        (i - 1) * 1.18,
        0.444 + 0.56 * j,
        2.437,
        1.174,
        0.555,
        0.025,
        [0xe4cda5, 0xdcc89f, 0xdec6a0, 0xe2c9a0][(i + 3 * j) % 4],
        0,
        stone,
      )
  label(
    0,
    1.584,
    2.455,
    3.24,
    0.972,
    [
      ['Dusit Thani', 0.342, 0.405, 'Georgia'],
      ['G U A M   R E S O R T', 0.793, 0.128],
    ],
    null,
    '#4e3829',
    0,
  )
  const eyes = new T.MeshStandardMaterial({color:0xffffff})
  eyes.userData.surveyAnchor = gold.userData.surveyAnchor
  for (const [x, z, scale, dir] of [
    [-2.82, 2.298, 1.142, 1],
    [2.73, 2.441, 0.654, -1],
  ]) {
    const a = dir < 0 ? PI + 0.23 : -0.13
    put(bronzeCast(dir < 0), x, 0.161, z, scale, scale, scale, 0xffffff, a, gold)
    for (const side of [-1, 1]) {
      put(
        ball,
        x + scale * (0.802 * cos(a) + 0.373 * side * sin(a)),
        0.161 + 1.556 * scale,
        z + scale * (0.373 * side * cos(a) - 0.802 * sin(a)),
        0.026 * scale,
        0.023 * scale,
        0.026 * scale,
        0x2a1910, 0, eyes,
      )
    }
  }
  for (let j = 0; j < 18; j++) {
    const x = (j - 8.5) * 0.391
    plant(x, 0.17, 1.27, 0.69, 1.95 + 0.654 * cos(j * 4), j * 2.4, [0x6d392f, 0x8b423a, 0x579137][j % 3])
    if (Math.abs(x) < 1.69) plant(x, 0.17, 2.69, 0.393, 0.358 + 0.097 * sin(j), j, 0x814531)
  }
  for (const x of [-2.51, -0.73, 0.73, 2.51]) {
    const z = 4.39 - 0.131 * x * x
    put(pole, x, 0.212, z, 0.073, 0.105, 0.073, 0x4c443a)
    put(pole, x, 0.27, z, 0.057, 0.02, 0.057, 0xffdd99, 0, lamp)
  }
  for (let i = 0; i < 12; i++)
    bush((i % 2 ? 1 : -1) * 3.87, 0.17, -0.28 - i * 0.609, 6 + 1.8 * sin(i), i * 1.87)
  frame(0, y0, 0)
}
