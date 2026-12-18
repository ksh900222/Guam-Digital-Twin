import * as T from './three.module.min.js'

// East/south metres from the map extract, registered to the local beach axis.
// Building fronts and shoreline © OpenStreetMap contributors (ODbL).
export const north = (east, south) => [
  0.83 * (east + 100) + 0.558 * (south + 7),
  -0.558 * (east + 100) + 0.83 * (south + 7),
]
export const cape = [
  [-33, -167, 3],
  [-120, -380, 12],
  ...[
    [56, -464, 11],
    [65, -510, 12],
    [57, -569, 12],
    [32, -619, 12],
    [17, -632, 13],
    [-30, -624, 14],
    [-78, -628, 15],
    [-119, -642, 14],
    [-155, -662, 14],
    [-186, -670, 14],
    [-220, -672, 14],
    [-248, -684, 12],
    [-250, -707, 12],
    [-256, -737, 12],
    [-269, -765, 11],
    [-276, -781, 11],
    [-235, -814, 14],
    [-229, -952, 24],
    [-192, -1114, 33],
    [-246, -1185, 38],
    [-262, -1260, 41],
    [-279, -1589, 63],
    [-258, -1829, 75],
    [-287, -1962, 81],
    [-370, -2077, 95],
    [-394, -2130, 109],
    [-418, -2280, 113],
    [-387, -2397, 110],
    [-240, -2475, 106],
    [-108, -2601, 95],
  ].map(([x, z, h]) => [...north(x, z), h]),
]
const { PI, cos, sin } = Math

// All fronts follow piecewise curves in plan. The two hotel wings have
// different slab profiles, room spacing and patterns of occupancy at night.
export function headland(scene, u, { frame, put, block, beam, ball, pole, matte, flush }) {
  const V = T.Vector3
  const ivory = 0xfff9ec
  const windowMat = new T.MeshLambertMaterial()
  windowMat.onBeforeCompile = (s) => {
    s.uniforms.dusk = u.evening
    s.uniforms.dark = u.night
    s.vertexShader =
      'varying vec2 st; varying float seed;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    st=uv;
    seed=fract(sin(dot(instanceMatrix[3].xyz,vec3(1.27,7.83,4.05)))*4321.1);`,
      )
    s.fragmentShader =
      'varying vec2 st; varying float seed; uniform float dusk,dark;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float curtain=step(.31+.17*seed,abs(st.x-.5));
      vec3 tint=mix(vec3(1.,.85,.71),vec3(.69,.78,.81),step(.67,seed));
      outgoingLight=mix(outgoingLight,tint*.46,curtain*(1.-dusk)*.75);
      float warm=step(.56,seed);
      float lamp=exp(-length((st-vec2(.24+.53*seed,.67))*vec2(7.,4.)));
      float mullion=step(.023,abs(st.x-.51));
      vec3 light=mix(vec3(.34,.55,.88),vec3(1.,.47,.164),step(.624,seed));
      float mask=smoothstep(.01,.13,st.y)*smoothstep(.0,.047,1.-st.y);
      outgoingLight+=mix(.21,1.,dark)*dusk*mask*warm*light*(.06+seed*.19+lamp*4.)*(1.-curtain*.82)*mullion;
      #include <opaque_fragment>`,
      )
  }
  const warm = new T.MeshLambertMaterial(),
    blue = new T.MeshLambertMaterial()
  for (const m of [warm, blue]) {
    m.onBeforeCompile = (s) => {
      s.uniforms.intensity = u.evening
      s.uniforms.lamp = {
        value: m === blue ? new T.Vector3(0.18, 0.1, 2.67) : new T.Vector3(3.8, 1.71, 0.53),
      }
      s.fragmentShader =
        'uniform float intensity;uniform vec3 lamp;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
      outgoingLight+=intensity*lamp;
      #include <opaque_fragment>`,
        )
    }
  }
  function facade(points, n, rooms) {
    const curve = new T.CatmullRomCurve3(
      points.map(([x, z]) => {
        const [X, Z] = north(x, z)
        return new V(X, 0, Z)
      }),
    )
    const p = curve.getSpacedPoints(n)
    for (let i = 0; i < n; i++) {
      const mid = p[i].clone().lerp(p[i + 1], 0.5),
        d = p[i + 1].clone().sub(p[i])
      frame(mid.x, 0, mid.z, Math.atan2(-d.z, d.x))
      rooms(i, d.length())
    }
  }
  // Nikko. Rounded west end, black vertical lift glazing and stepped east wing.
  facade(
    [
      [-164, -779],
      [-181, -760],
      [-183, -743],
      [-175, -724],
      [-155, -712],
      [-117, -713],
      [-96, -707],
      [-76, -699],
      [-48, -677],
    ],
    40,
    (i, w) => {
      const count = Math.min(11, 40 - i),
        floor = 3.33,
        base = 22,
        top = base + floor * count
      block(0, (top + 10) / 2, -8, w + 1.44, top - 10, 15.94, ivory)
      block(0, 18, 0, w + 0.11, 8, 1, 0xe1daca)
      block(0, 19.6, 0.56, w - 0.37, 1.75, 0.15, 0x465156, 0, windowMat)
      for (let f = 0; f < count; f++) {
        const y = base + f * floor
        block(0, y + 1.63, 0.19, w + 0.05, 3.17, 0.35, 0x3b4146, 0, windowMat)
        block(0, y, 1.21, w + 0.33, 0.33, 2.91, ivory)
        block(0, y + 0.345, 2.57, w + 0.28, 0.693, 0.174, ivory)
        for (let j = -3; j <= 3; j++) block((j * w) / 7, y + 0.91, 2.57, 0.048, 0.398, 0.068, ivory)
        block(0, y + 1.11, 2.59, w + 0.19, 0.048, 0.106, 0xbdbbaf)
        block(-w * 0.5, y + 1.67, 1.3, 0.129, 3.3, 2.17, ivory)
        block(0.61, y + 1.7, 0.413, 0.091, 2.89, 0.078, 0xd0d4d7)
        put(ball, -w * 0.5 + 0.21, y + 2.23, 2.23, 0.32, 0.291, 0.21, 0xfff3cd, 0, warm)
      }
      block(0, top + 0.28, 0.5, w + 0.34, 1.11, 4.52, ivory)
      if (i < 24) {
        block(0, top + 2.24, -3, w + 0.38, 3, 9.45, 0x202b32)
        block(0, top + 4.84, -3, w + 0.55, 3.35, 11.62, ivory)
      }
      if (i === 21) {
        block(0, 40, 2.26, 7.64, 53, 4.85, ivory)
        block(0, 36.95, 4.8, 5.92, 45.74, 0.35, 0x10151b)
        for (let j = 0; j < 28; j++) block(0, 15.1 + 1.62 * j, 5, 5.87, 0.074, 0.072, 0x47484a)
        block(0, 37, 5.01, 0.15, 45, 0.1, 0x63605c)
        block(-2.04, 65.68, -2.8, 9.1, 4.12, 7.58, ivory)
      }
    },
  )
  // Tsubaki's continuous bands wrap around the bowed glass frontage.
  facade(
    [
      [-16, -725],
      [3, -699],
      [24, -687],
      [49, -682],
      [74, -687],
    ],
    23,
    (i, w) => {
      block(0, 58, -8.1, w + 1.41, 84, 16, 0x454c54)
      block(0, 16, 1, w + 0.28, 9, 6, 0xd6ccc0)
      for (let f = 0; f < 26; f++) {
        const y = 21 + f * 3.16
        block(0, y + 1.55, 0.08, w, 3.15, 0.32, 0x222934, 0, windowMat)
        block(0, y, 1.52, w + 0.36, 0.28, 3.74, 0xefe5d7)
        block(0, y + 0.64, 3.18, w + 0.18, 0.89, 0.097, 0x344552)
        block(0, y + 1.12, 3.19, w + 0.18, 0.071, 0.11, 0xdcd9cc)
        block(-w / 2, y + 1.4, 2, 0.122, 3.12, 2.55, 0x959390)
      }
      block(0, 103.35, -2, w + 0.27, 4.74, 7.36, 0x262b31, 0, windowMat)
      for (let j = 0; j < 4; j++)
        block(-w * 0.38 + j * w * 0.25, 103.67, 1.71, 0.34, 0.77, 0.163, ivory, 0, warm)
      block(0, 106.6, -3.1, w + 0.44, 2.04, 12, 0xe8e3dc)
      block(0, 23.04, 2.88, w + 0.39, 6.26, 3, 0xf3e5ce)
      block(0, 22.54, 4.5, w - 0.53, 4.74, 0.22, 0x555958, 0, windowMat)
      block(0, 17.58, 4.4, w - 0.2, 1.06, 0.53, ivory, 0, warm)
      if (i % 8 === 0) block(0, 108.43, -4, 8.4, 2.2, 6.2, 0xbbc2be)
    },
  )
  const [bx, bz] = north(-38, -670)
  frame(bx, 0, bz, -0.44)
  block(0, 18, 0, 36, 5, 11, 0xe5e2ce)
  block(0, 21.77, 0, 36, 2.92, 10, 0x45388c, 0, blue)
  block(0, 23.61, 0, 37, 0.76, 11, ivory)
  for (let j = -8; j <= 8; j++) block(j * 2, 21.83, 5.1, 0.24, 3.13, 0.32, ivory)
  // Crystal Chapel. Parabolic flared roof above pointed, glazed bays.
  const [cx, cz] = north(-215, -700)
  frame(cx, 16.55, cz, -0.13)
  block(0, 0.01, 0, 19.6, 1.2, 14.8, ivory)
  block(0, 4.64, 0, 17, 9.28, 12.4, 0x0c4659)
  const roof = new T.PlaneGeometry(1, 1, 32, 16)
  const p = roof.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * 2,
      z = p.getY(i) * 2
    p.setXYZ(i, 12.2 * x, 9.12 + 3.66 * x * x + 0.87 * z * z, 8.25 * z)
  }
  roof.computeVertexNormals()
  put(roof, 0, 0, 0, 1, 1, 1, ivory)
  for (const side of [-1, 1]) {
    frame(cx, 16.55, cz, -0.13 + (side < 0 ? PI / 2 : 0))
    const edge = side < 0 ? 8.55 : 6.26,
      w = side < 0 ? 6.22 : 8.55,
      n = side < 0 ? 2 : 4
    for (let j = 0; j <= n; j++) {
      const x = w * ((2 * j) / n - 1)
      block(x, 3.51, edge, 0.44, 7.03, 0.51, ivory)
      for (let k of [-1, 1]) {
        if ((!j && k < 0) || (j === n && k > 0)) continue
        const end = x + (k * w) / n
        block(end, 4.15, edge, 0.1, 8.31, 0.17, ivory)
        let v = new V(x, 5.81, edge)
        for (let a = 1; a <= 6; a++) {
          const t = a / 6,
            q = new V(x + ((k * w) / n) * t * t, 5.81 + 3.33 * t, edge)
          beam(v, q, 0.172, ivory)
          v = q
        }
      }
    }
    for (const y of [2.81, 5.65, 9.1]) block(0, y, edge, 2 * w, 0.14, 0.22, ivory)
  }
  frame(cx, 16.55, cz, -0.13)
  for (let i = -8; i <= 8; i++) {
    const h = 3.64 * (i / 12.2) ** 2
    block(i, 9.1 + h / 2, 0, 1.08, h + 0.53, 12.54, ivory)
  }
  for (const [x, z] of [
    [14, -4],
    [21, -1],
  ]) {
    block(x, 2.2, z, 7, 4.2, 7, ivory)
    put(new T.ConeGeometry(1, 1, 4), x, 5.2, z, 6.21, 2.6, 6.21, ivory, PI / 4)
    for (const dx of [-2, 0, 2]) block(x + dx, 2.4, z + 3.56, 1.24, 2.49, 0.21, 0x465259)
  }
  // The viewing platform just above the limestone face.
  const [ox, oz] = north(-394, -2130)
  frame(ox + 23, 113, oz - 21, -0.65)
  block(0, 0, 0, 24, 1.04, 15, ivory)
  for (const side of [-1, 1]) block(side * 6, -3.2, -2, 1.2, 6.5, 1.2, ivory)
  put(new T.ConeGeometry(6.42, 2.73, 8), 2, 4, -1, 1, 1, 1, ivory)
  for (const k of [-1, 1]) block(2 + k * 3.44, 1.72, -1, 0.63, 3.48, 0.64, ivory)
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 104
  const ctx = c.getContext('2d')
  ctx.font = 'bold 87px Georgia'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff3c7'
  ctx.fillText('THE TSUBAKI TOWER', 512, 85, 1012)
  const label = new T.Mesh(
    new T.PlaneGeometry(23, 2.38),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true }),
  )
  const [tx, tz] = north(57, -682)
  label.position.set(tx - 2.4, 106.62, tz + 4.51)
  label.rotation.y = -0.57
  scene.add(label)
  frame(0, 0, 0)
  flush(scene, false)
}
