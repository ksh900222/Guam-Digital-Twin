import { lite } from './render-profile.js'
import * as T from './three.module.min.js'
import { ground } from './shore.js'
import { at, local, lobby, deck, beds, pools, terrace, stairs, floor, wet } from './hyatt-plan.js'

const { sin, cos, PI, hypot, atan2 } = Math

function surface(outline, holes, material, y, scene) {
  const points = (p) => p.map(([x, z]) => new T.Vector2(x, -z))
  const shape = new T.Shape(points(outline))
  shape.holes = holes.map((p) => new T.Path(points(p)))
  const geo = new T.ShapeGeometry(shape).rotateX(-PI / 2)
  const mesh = new T.Mesh(geo, material)
  mesh.position.y = y
  mesh.receiveShadow = true
  scene.add(mesh)
  return mesh
}

function water(u) {
  const material = new T.MeshPhongMaterial({ color: 0x329997, shininess: 90, specular: 0xddddff })
  material.onBeforeCompile = (s) => {
    s.uniforms.tide = u.clock
    s.uniforms.sparkle = u.froth
    s.uniforms.dim = u.night
    s.fragmentShader =
      'uniform float tide,dim;uniform sampler2D sparkle;\n' +
      s.fragmentShader
        .replace(
          '#include <normal_fragment_maps>',
          `
      #include <normal_fragment_maps>
      vec3 site=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec2 uvW=site.xz;
      vec2 offset=vec2(.018,-.012)*tide;
      vec2 wave=texture2D(sparkle,uvW*.079+offset).rg-texture2D(sparkle,uvW.yx*.134-offset).gr;
      wave+=.15*sin(4.3*uvW.xy+tide*2.+sin(uvW.yx*2.5));
      normal=normalize(normal+mat3(viewMatrix)*vec3(wave.x,0.,wave.y)*.23);
      float focus=texture2D(sparkle,uvW*.24+.064*wave+offset*.4).r;
      diffuseColor.rgb*=.69+focus*focus*1.65;`,
        )
        .replace(
          '#include <opaque_fragment>',
          `
      float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight=mix(outgoingLight,vec3(.36,.58,.68)*(1.-dim),edge*.65);
      outgoingLight+=vec3(.01,.12,.154)*dim*(.66+focus*focus);
      #include <opaque_fragment>`,
        )
  }
  return material
}

export function courtyard(scene, u, k) {
  const {
    origin,
    put,
    frame,
    block,
    beam,
    ball,
    pole,
    flush,
    palm,
    bush,
    broad,
    fern,
    umbrella,
    solid,
    canopy,
    glow,
    illuminated: lit,
  } = k
  const bronze = 0x79634b,
    ivory = 0xffe8c5,
    cap = 0xe5c8a6,
    dark = 0x42342c
  const stone = new T.MeshLambertMaterial({ color: 0xdbc7af })
  stone.onBeforeCompile = (s) => {
    s.uniforms.grain = u.wet
    s.uniforms.dimming = u.night
    s.fragmentShader =
      'uniform sampler2D grain;uniform float dimming;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      vec2 P=(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz).xz;
      float n=texture2D(grain,P*.12).r;
      vec2 g=P*vec2(1.12,1.57)+.07*n;
      g.x+=.5*mod(floor(g.y),2.);
      vec2 w=min(fract(g),1.-fract(g));
      diffuseColor.rgb*=(.68+.45*n+.08*sin(dot(floor(g),vec2(71.2,4.2))))*
        (.75+.25*smoothstep(.0,.018+length(fwidth(g)),min(w.x,w.y)));`,
        )
        .replace(
          '#include <opaque_fragment>',
          `
      // Pools of light along the two rows of bollards. The path remains dim between fixtures.
      vec2 row=vec2(abs(mod(P.x+1.,18.)-9.),abs(abs(P.y-209.)-5.));
      vec2 fountain=P-vec2(94.56,212.34);
      float path=exp(-.097*dot(row,row))*(1.-smoothstep(65.,88.,P.x));
      float basin=exp(-.008*dot(fountain,fountain));
      outgoingLight+=dimming*diffuseColor.rgb*(.017+vec3(1.,.56,.28)*.295*path+vec3(.08,.14,.21)*basin);
      #include <opaque_fragment>`,
        )
  }
  const blue = water(u),
    rockEdge = new T.IcosahedronGeometry(1, 1)
  surface(terrace, pools, stone, deck, scene)
  frame(0, 0, 0)
  // Raised terrace with a single sand access, aligned to the bridge.
  block(13, 1.81, 186.5, 0.44, 3.59, 40.6, cap)
  block(13, 1.81, 236.5, 0.44, 3.59, 50.6, cap)
  for (let i = 0; i < 23; i++) {
    const z = 169 + i * 4.1
    if (Math.abs(z - 209) < 4.15) continue
    block(12.79, 2.47, z, 0.16, 2.24, 4.12, 0xcbb38f)
    block(12.91, 3.62, z, 0.66, 0.15, 4.15, ivory)
    block(12.68, 2.41, z - 2, 0.48, 2.66, 0.43, ivory)
    for (let j = 0; j < 5; j++) bush(12.08, 1.08, z - 1.64 + j * 0.8, 5.5 + (i % 3), i + j)
  }
  for (let i = 0; i < 10; i++) {
    const x = 13 + 0.9 * i,
      y = floor(x, 209, ground(x, 209))
    block(x + 0.45, y - 0.12, 209, 0.91, 0.24, 4.42, cap)
    for (const sign of [-1, 1]) {
      const z = 209 + 2.22 * sign
      put(pole, x, y + 0.46, z, 0.04, 1.06, 0.04, dark)
      beam(
        new T.Vector3(x, y + 0.97, z),
        new T.Vector3(x + 0.9, floor(x + 0.9, z, ground(x + 0.9, 209)) + 0.97, z),
        0.044,
        dark,
      )
    }
  }
  for (const dir of [-1, 1]) {
    block(17.5, 2.32, 209 + dir * 2.31, 9, 2.56, 0.19, cap)
    block(17.5, 3.62, 209 + dir * 2.31, 9, 0.1, 0.25, ivory)
  }
  for (const p of pools) {
    surface(p, [], blue, deck - 0.115, scene)
    p.forEach(([x, z], i) => {
      const [a, b] = p[(i + 1) % p.length]
      if (z > 186 && z < 206 && x < 57 && i % 2 === 0) {
        put(
          rockEdge,
          x,
          deck + 0.19,
          z,
          0.87,
          0.46 + 0.22 * sin(i),
          0.83,
          i % 3 ? 0xd1bfab : 0xa59b8a,
          i,
          undefined,
          0.4 * i,
        )
        bush(x + (x < 47 ? -1 : 1), deck - 0.05, z, 10, i)
      }
      block(
        (x + a) / 2,
        deck - 0.095,
        (z + b) / 2,
        hypot(x - a, z - b) + 0.09,
        0.23,
        0.34,
        0xe3d8bd,
        atan2(z - b, a - x),
      )
    })
  }
  const arch = (x) => deck + 0.86 * sin((PI * (x - 40)) / 14)
  for (let i = 0; i < 28; i++) {
    const x = 40 + i * 0.5,
      y = arch(x),
      rise = arch(x + 0.5) - y
    block(x + 0.25, y + rise * 0.5 - 0.16, 209, 0.54, 0.32, 3.65, cap, 0, lit, 0, atan2(rise, 0.5))
    for (const z of [207.39, 210.61]) {
      put(pole, x, y + 0.46, z, 0.093, 0.96, 0.093, ivory)
      block(x + 0.25, y + 0.97 + rise * 0.5, z, 0.55, 0.18, 0.36, ivory, 0, lit, 0, atan2(rise, 0.5))
      if (i % 7 === 0 || i === 27) block(x, y + 0.55, z, 0.43, 1.1, 0.43, ivory)
    }
  }
  // Fountain basin, four low wings and a central plume, tour 11:55.
  origin()
  for (const [w, d] of [
    [12, 16],
    [16, 8],
  ]) {
    block(-35, deck + 0.27, 0, w, 0.55, d, ivory)
    block(-35, deck + (w === 12 ? 0.555 : 0.553), 0, w - 0.62, 0.065, d - 0.62, 0xadeffe, 0, blue)
    for (const side of [-1, 1]) {
      if (w === 16) block(-35 + (side * w) / 2, deck + 0.56, 0, 0.46, 0.22, d + 0.32, ivory)
      else for (const q of [-1, 1]) block(-35 + (side * w) / 2, deck + 0.56, q * 6, 0.46, 0.22, 4.27, ivory)
      if (w === 12) block(-35, deck + 0.56, (side * d) / 2, w + 0.41, 0.22, 0.48, ivory)
      else for (const q of [-1, 1]) block(-35 + q * 7, deck + 0.56, (side * d) / 2, 2.43, 0.22, 0.46, ivory)
    }
  }
  for (let j = 0; j < stairs; j++) {
    const y = deck + ((lobby - deck) * (j + 1)) / stairs
    block(-24 + ((j + 0.5) * 10) / stairs, (deck + y) / 2, 0, 10 / stairs + 0.008, y - deck, 8.5, cap)
  }
  for (const sign of [-1, 1]) {
    const z = sign * 4.1
    for (let i = 0; i <= 10; i++) put(pole, -24 + i, deck + 0.5 + i * 0.384, z, 0.044, 1, 0.044, bronze)
    beam(new T.Vector3(-24, deck + 1, z), new T.Vector3(-14, lobby + 1, z), 0.055, bronze)
    block(-18, 5.46, z * 2.3, 8.05, 3.66, 10.3, cap)
    for (const q of [-42, -28, -22]) {
      const vz = sign * (q === -22 ? 8 : 9.18)
      block(q, deck + 0.31, vz, 1.28, 0.64, 1.28, cap)
      block(q, deck + 0.68, vz, 1.48, 0.135, 1.48, ivory)
      solid(q, vz, 1.48, 1.48)
      put(pole, q, deck + 0.91, vz, 0.175, 0.42, 0.175, 0xffdb84, 0, glow)
    }
    block(-18, 7.32, z * 2.3, 8.26, 0.17, 10.45, ivory)
  }

  flush(scene, true)
  // Water jets use the shared scene clock, with a bounded point count.
  const jets = new T.BufferGeometry(),
    data = []
  for (let i = 0; i < 1460; i++) data.push(((i * 1171) % 1460) / 1460, ((i * 71) % 509) / 509, i * 2.39996)
  jets.setAttribute('position', new T.Float32BufferAttribute(data, 3))
  const spray = new T.Points(
    jets,
    new T.ShaderMaterial({
      uniforms: { t: u.clock, h: { value: 640 }, night: u.night },
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform float t,h; varying float alpha;
    void main(){
      float a=fract(position.x+t*(.39+.09*position.y));
      float r=.09+.24*a*a+position.y*.28;
      float y=4.*a*(1.-a)*(3.3+1.38*position.y);
      vec4 v=modelViewMatrix*vec4(r*cos(position.z),y,r*sin(position.z),1.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp(.064*h*projectionMatrix[1][1]/max(.1,-v.z),1.,31.);
      alpha=.7-.35*a;
    }`,
      fragmentShader: `uniform float night;varying float alpha;
    void main(){float f=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(.97,1.,1.),vec3(.31,.78,.95),night),alpha*(1.-smoothstep(.21,.5,f)));}`,
    }),
  )
  const [fx, fz] = at(-35, 0)
  spray.position.set(fx, deck + 0.59, fz)
  jets.boundingSphere = new T.Sphere(new T.Vector3(0, 2, 0), 3.1)
  spray.onBeforeRender = (r) => {
    spray.material.uniforms.h.value = r.getRenderTarget()?.height || r.domElement.height
  }
  scene.add(spray)
  // Seaside sail canopy and connected bar with a hipped green roof.
  frame(0, 0, 0)
  const tent = new T.ConeGeometry(1, 1, 4)
  for (const [x, z, r, h] of [
    [25, 251, 12, 5],
    [51, 240, 6.3, 2.2],
    [63, 199, 5, 2],
  ]) {
    put(tent, x, deck + 3 + h / 2, z, r, h, r, z === 251 ? 0xfffbef : 0x527164, PI / 4)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        put(pole, x + a * r * 0.618, deck + 1.53, z + b * r * 0.618, 0.136, 3.14, 0.136, ivory)
    if (z !== 251) {
      block(x, deck + 0.56, z, r, 1.12, r * 0.86, dark)
      block(x, deck + 1.16, z, r + 0.52, 0.12, r * 0.9, ivory)
    }
    solid(...local(x, z), r * 1.4, r * 1.4)
  }
  // Keep the lifeguard and rental rack on the beach side of the steps.
  block(11.37, 1.91, 215.75, 1.62, 1.7, 4.6, ivory)
  block(11.37, 3.1, 215.75, 2.61, 0.19, 5.58, 0x537768)
  for (const s of [-1, 1]) put(pole, 10.7, 2.2, 215.75 + s * 2, 0.085, 1.7, 0.085, dark)
  for (let j = 0; j < 5; j++)
    put(
      pole,
      10.45,
      1.74,
      214.1 + j * 0.82,
      0.37,
      0.11,
      0.37,
      [0xf1ad2a, 0xe57339, 0x4e97ba][j % 3],
      0,
      undefined,
      0,
      PI / 2,
    )
  for (const [x, z] of beds) {
    const dir = x > 72 ? -1 : 1
    umbrella(x, z, 0xfff4dc, deck, (dir * PI) / 2, 0x493a35)
    solid(...local(x, z), 3.55, 3.36)
  }
  frame(0, 0, 0)
  // Rock overhang at the river bend leaves the central bridge open.
  // A planted canopy over the limestone, with varied rock faces at the waterline.
  const rock = new T.IcosahedronGeometry(1, 1)
  for (let i = 0; i < 45; i++) {
    const x = 43 + 10 * sin(i * 0.53),
      z = 189 + 11 * cos(i * 0.53)
    if (x < 44 || z > 198) continue
    put(rock, x, deck + 0.51, z, 1.91, 1.4 + 0.7 * sin(i), 1.64, 0x91826f, i, undefined, i * 0.6)
  }
  for (let j = 0; j < 13; j++) {
    if (j % 2 === 0) {
      const h = deck + 3.9 + 0.77 * sin((j * PI) / 12)
      put(canopy, 43 + j * 0.69, h, 195.83, 1.63, 0.74 + 0.2 * cos(j), 2.14, j % 3 ? 0x456026 : 0x66883c, j)
      broad(43 + j * 0.69, h, 196.94, 2.5, j)
    }
    const t = (j * PI) / 12
    put(
      rock,
      47 + 4.8 * cos(t),
      deck + 3.36 * sin(t) + 0.24 * cos(12 * t),
      196 + 0.33 * sin(j),
      1.41 + 0.61 * cos(2 * t),
      1.24,
      2.23,
      [0xb6a795, 0xa39179, 0x8b8276][j % 3],
      j,
      undefined,
      0.51 * j,
      j * 2.1,
    )
  }
  flush(scene, true)
  const clumps = [
    [20, 189],
    [22, 197],
    [23, 221],
    [23, 232],
    [48, 173],
    [57, 196],
    [66, 202],
    [72, 181],
    [76, 210],
    [83, 237],
    [75, 247],
    [93, 237],
    [100, 233],
    [103, 194],
    [100, 185],
    [116, 241],
    [40, 202],
    [54, 188],
    [32, 188],
    [53, 201],
    [57, 238],
    [39, 218],
    [84, 245],
    [94, 242],
    [106, 231],
    [114, 226],
    [108, 194],
    [108, 188],
    [39, 254],
    [56, 252],
    [17, 236],
    [17, 201],
    [31, 204],
    [28, 215],
    [69, 236],
    [77, 186],
    [86, 206],
  ]
  for (const side of [-1, 1]) {
    for (const x of [-26, -33, -42]) clumps.push(at(x, side * 16.8))
    for (const x of [48, 55, 62]) clumps.push(at(x, side * 13))
  }
  for (const [i, [x, z]] of clumps.entries()) {
    const [q, v] = local(x, z)
    if (wet(x, z)) continue
    const y = q > 0 ? lobby + 0.25 : deck
    palm(x, z, 8 + 3.7 * (1 + sin(i * 3.83)), 0.98, false, y - 0.16, false, 0.97, false, 1, 1, 0.63)
    solid(q, v, 1.68, 1.68)
    put(canopy, x, y + 0.23, z, 1.29, 0.64, 1.28, 0x506820, i)
    for (let j = 0; j < (lite ? 5 : 9); j++) {
      const a = i * 8 + j * 2.4,
        d = 0.82 + (1.45 * (j % 3)) / 2
      const px = x + sin(a) * d,
        pz = z + cos(a) * d
      if (wet(px, pz) || wet(px - 1.12, pz) || wet(px + 1.12, pz)) continue
      if (j % 2) broad(px, y - 0.03, pz, 3.3 + sin(a) * 0.92, a)
      else bush(px, y - 0.18, pz, 7.6 + cos(a) * 1.4, a)
    }
  }
  for (const [x, z] of [
    [36, 203],
    [58, 205],
    [61, 213],
    [38, 215],
    [80, 216],
    [75, 227],
    [27, 203],
    [32, 213],
    [21, 204],
    [21, 214],
  ]) {
    put(pole, x, deck + 0.45, z, 0.082, 0.91, 0.082, dark)
    put(pole, x, deck + 0.93, z, 0.119, 0.2, 0.119, 0xffe9a9, 0, glow)
    put(pole, x, deck + 1.06, z, 0.142, 0.08, 0.142, dark)
    solid(...local(x, z), 0.2, 0.2)
  }
  for (const sign of [-1, 1]) {
    const [x, z] = at(-18, 9.5 * sign)
    palm(x, z, 10.8, 1, false, lobby - 0.3)
    for (const q of [-24, -31, -38, -45]) {
      // The bypass runs at v=10.5–11. Reserve the full eye-height
      // width of that path, including the spread of the border plants.
      const [a, b] = at(q, sign * 15.35)
      solid(q, sign * 15.35, 6.7, 4.8)
      palm(a, b, 10.9 + 2.84 * sin(q), 1, false, deck - 0.26)
      for (let n = 0; n < 8; n++) {
        const [c, d] = at(q + sin(n * 2.4) * 2.5, sign * (15.35 + cos(n * 2.4) * 1.1))
        put(
          canopy,
          c,
          deck + 0.63,
          d,
          1.57,
          1.05 + sin(n) * 0.49,
          1.49,
          [0x50752f, 0x34572a, 0x6d8a32][n % 3],
          n,
        )
      }
    }
    solid(-35.2, sign * 8.92, 17.8, 1.03)
    for (let j = 0; j < 31; j++) {
      const [p, r] = at(-43.6 + j * 0.56, sign * 8.92)
      bush(p, deck - 0.12, r, 4.75 + sin(j), j)
      put(ball, p, deck + 0.56, r, 0.56, 0.56, 0.54, 0x3e641d, j)
      for (let i = 0; i < 3; i++)
        put(
          ball,
          p + 0.29 * sin(i + j),
          deck + 1.04 + 0.09 * cos(i + 2 * j),
          r + 0.35 * cos(i + j),
          0.071,
          0.064,
          0.064,
          i % 2 ? 0xd34924 : 0xffae3b,
          j,
        )
    }
    for (const q of [-23.46, -42.4]) {
      const [p, r] = at(q, sign * 6.77)
      broad(p, deck - 0.04, r, 4.45, q)
      solid(q, sign * 6.77, 1.48, 1.48)
    }
    for (let j = 0; j < 19; j++) {
      const [x, z] = at(-14.6 - 1.65 * (j % 5), sign * (5.52 + Math.floor(j / 5) * 2.27))
      fern(x, lobby - 0.19, z, 5.4, j)
    }
  }
  flush(scene, true)
}
