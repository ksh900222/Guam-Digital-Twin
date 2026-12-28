import { lookout } from './hyatt-walk.js'
import { buildCourt } from './hyatt-terrace.js'
import { waterfallSpray, cascadeFilm, droplets } from './spray.js'
import { limestone, pavilion } from './hyatt-court.js'
import { basinField, lagoonWater, poolLevel, fountainLevel } from './hyatt-optics.js'
import { lite } from './render-profile.js'
import * as T from './three.module.min.js'
import { ground } from './shore.js'
import {
  flume,
  archHeight,
  grottoWall,
  at,
  local,
  lobby,
  deck,
  beds,
  pools,
  terrace,
  floor,
  wet,
} from './hyatt-plan.js'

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

export function courtyard(scene, u, k) {
  const {
    origin,
    put,
    frame,
    block,
    beam,
    pole,
    flush,
    palm,
    bush,
    broad,
    fern,
    umbrella,
    solid,
    plant,
    glow,
    illuminated: lit,
  } = k
  const bronze = 0x79634b,
    ivory = 0xffe8c5,
    cap = 0xe5c8a6,
    dark = 0x42342c
  const { rock, weathered } = limestone(u)
  const bank = basinField()
  const stone = new T.MeshLambertMaterial({ color: 0xdbc7af })
  stone.onBeforeCompile = (s) => {
    s.uniforms.distanceMap = { value: bank }
    s.uniforms.grain = u.wet
    s.uniforms.dimming = u.night
    s.fragmentShader =
      'uniform sampler2D grain,distanceMap;uniform float dimming;\n' +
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
      float joint=min(w.x,w.y);
      float tint=sin(dot(floor(g),vec2(71.2,4.2)));
      if(P.x>61.){
        // Broken flagstone, with fine mortar seams. Use the distance
        // between the nearest two cells, not a painted square grid.
        vec2 uv=P*1.43+.064*vec2(n,texture2D(grain,P*.53).r);
        float d1=10.,nextD=10.;
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
          vec2 cell=floor(uv)+vec2(float(i),float(j));
          vec2 seed=fract(sin(vec2(dot(cell,vec2(12.31,94.21)),dot(cell,vec2(47.57,68.13))))*4371.3);
          vec2 d=cell+.14+.72*seed-uv;
          float ds=dot(d,d);
          if(ds<d1){nextD=d1;d1=ds;tint=seed.x*2.-1.;}
          else nextD=min(nextD,ds);
        }
        joint=.5*(sqrt(nextD)-sqrt(d1));
      }
      diffuseColor.rgb*=(.68+.45*n+.08*tint)*(.54+.46*smoothstep(.0,.019+length(fwidth(g)),joint));`,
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
      float ambient=exp(-.07*pow(min(distance(P,vec2(51.,240.)),distance(P,vec2(86.,231.))),2.));
      float wet=texture2D(distanceMap,(P-vec2(16.,164.))/96.).r;
      float shore=1.-smoothstep(.04,.32,wet);
      float grain2=texture2D(grain,P*.95).r;
      outgoingLight*=(.85+.29*grain2)*(1.-.26*shore*(.5+n));
      float cave=(1.-smoothstep(1.7,4.1,abs(P.y-196.)))*(1.-smoothstep(6.,10.,abs(P.x-41.5)));
      outgoingLight*=1.-.57*cave;
      vec2 trail=vec2(P.x-38.31-1.18*(P.y-196.),abs(P.y-196.)-1.65);
      outgoingLight+=dimming*diffuseColor.rgb*vec3(.55,.32,.14)*exp(-.26*dot(trail,trail));
      float bridge=exp(-.4*pow(abs(abs(P.y-209.)-1.6),2.)-.51*pow(abs(mod(P.x-38.25,3.5)-1.75),2.))*step(40.,P.x)*step(P.x,54.);
      outgoingLight+=diffuseColor.rgb*dimming*vec3(1.,.61,.32)*bridge*.41;
      outgoingLight+=diffuseColor.rgb*dimming*(vec3(1.,.58,.25)*(.47*ambient+.24*basin+.045)+vec3(.05,.19,.25)*shore);
      #include <opaque_fragment>`,
        )
  }
  const blue = lagoonWater(u, k.optics, bank)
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
    surface(p, [], blue, poolLevel, scene).layers.set(2)
    p.forEach(([x, z], i) => {
      const [a, b] = p[(i + 1) % p.length]
      if (z > 186 && z < 206 && x < 57 && (z < 189 || z > 200 || x > 48) && i % 2 === 0) {
        put(
          rock,
          x,
          deck + 0.19,
          z,
          0.87,
          0.46 + 0.22 * sin(i),
          0.83,
          i % 3 ? 0xd1bfab : 0xa59b8a,
          i,
          weathered,
          0.4 * i,
        )
        const px = x + (x < 47 ? -1.18 : 1.18)
        if ((z < 192 || x > 49) && !wet(px, z)) plant(px, deck, z, 0.92, 1.02 + 0.32 * sin(i), i)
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
  for (let i = 0; i < 28; i++) {
    const x = 40 + i * 0.5,
      y = archHeight(x),
      rise = archHeight(x + 0.5) - y
    const tilt = atan2(rise, 0.5),
      mid = y + rise * 0.5
    block(x + 0.25, mid - 0.105, 209, 0.536, 0.21, 3.53, 0xf2e9de, 0, stone, 0, tilt)
    block(x + 0.25, mid - 0.258, 209, 0.554, 0.101, 3.31, 0x426165, 0, undefined, 0, tilt)
    for (const z of [207.39, 210.61]) {
      block(x + 0.25, mid - 0.086, z, 0.56, 0.215, 0.47, 0xe2d6cd, 0, undefined, 0, tilt)
      block(x + 0.25, mid - 0.206, z, 0.55, 0.047, 0.45, 0x785e53, 0, undefined, 0, tilt)
      block(x + 0.25, mid + 1.123, z, 0.554, 0.108, 0.34, 0xf8f3ea, 0, lit, 0, tilt)
      block(x + 0.25, mid + 0.088, z, 0.554, 0.153, 0.261, 0xe3ddd4, 0, undefined, 0, tilt)
      if (i % 4 === 0 && (i <= 8 || i >= 20)) {
        put(pole, x, y + 0.56, z, 0.239, 1.55, 0.239, 0xebdfd4)
        put(pole, x, y + 1.311, z, 0.273, 0.128, 0.273, 0xf8f3ea)
        put(pole, x, y + 1.242, z, 0.253, 0.026, 0.253, 0x826c5d)
        block(x, y + 0.42, z + Math.sign(209 - z) * 0.238, 0.14, 0.075, 0.023, 0xffdc95, 0, glow)
      } else block(x, y + 0.624, z, 0.117, 0.945, 0.146, 0xefe8de, 0, lit)
    }
  }
  // At swimmer height the bridge emerges directly from two rocky banks.
  // Leave the centre clear beneath the deck and the stairs clear upstream.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const a = i * 1.76 + side
      const x = 47.2 + side * (2.99 + 0.39 * cos(a))
      const z = 205.91 + i * 0.68
      const h = Math.abs(z - 209) < 2.6 ? 0.83 : 0.72 + 0.21 * sin(a)
      if (i === 2 || i === 7) {
        put(
          rock,
          47 + 3.33 * side,
          deck + 0.37,
          z,
          1.14,
          1.03,
          0.89,
          0x6a574c,
          a,
          weathered,
          0.18,
          0.31 * side,
        )
        plant(47 + 3.77 * side, deck + 1.08, z, 1.31, 1.73, a, 0x39682c)
      }
      put(rock, x, deck + 0.12, z, 0.84, h, 1.04, 0x937d68, a, weathered, 0.18 * cos(a), 0.14 * sin(a))
      if (Math.abs(z - 209) > 2.19) {
        // Interlocking shore shelves stay outside the central swim slot.
        for (let j = 0; j < 3; j++) {
          put(
            rock,
            x + side * (0.18 + 0.44 * j),
            deck + 0.24 + j * 0.28,
            z + Math.sign(z - 209) * (0.25 + 0.42 * cos(a + j)),
            0.69 + 0.15 * j,
            0.46 + 0.18 * sin(3 * a + j),
            0.78,
            [0x837565, 0x696059, 0x80766a][j],
            a + j,
            weathered,
            0.15 * sin(j + a),
            0.18 * cos(j),
          )
        }
        const q = x + side * 1.42
        bush(q, deck + 0.02, z + 0.72 * Math.sign(z - 209), 6.75, a)
        plant(q, deck + 0.19, z + 0.37 * Math.sign(z - 209), 1.12, 1.35, a, 0x578038)
        if (!lite)
          for (let j = 0; j < 6; j++)
            k.bloom(
              q - 0.43 * side + 0.39 * sin(j),
              deck + 1.19 + 0.16 * cos(j * 4),
              z + 0.28 * cos(j),
              0.166,
              j,
              0xea2741,
            )
      }
    }
  }
  // Pool steps and polished tube handrails at the cove by the cascade.
  for (let j = 0; j < 5; j++) {
    const y = deck - 0.17 * j
    block(42.95 + j * 0.31, y - 0.12, 202.94, 0.341, 0.206, 2.21, 0xc1b090)
    block(43.09 + j * 0.31, y - 0.022, 202.94, 0.052, 0.042, 2.21, 0x938574)
  }
  const rail = new T.MeshPhongMaterial({ shininess: 82, specular: 0xd7e1ee })
  for (const z of [201.93, 203.95]) {
    const curve = new T.CatmullRomCurve3(
      [
        [42.26, 0],
        [42.26, 0.78],
        [42.44, 0.94],
        [42.86, 0.91],
        [44.19, 0.26],
        [44.41, 0.07],
        [44.43, -0.71],
      ].map(([x, y]) => new T.Vector3(x, deck + y, z)),
    )
    put(new T.TubeGeometry(curve, 24, 0.038, 9, false), 0, 0, 0, 1, 1, 1, 0xa7b2b8, 0, rail)
    put(pole, 42.26, deck + 0.024, z, 0.105, 0.051, 0.105, 0xacb5bc, 0, rail)
  }
  buildCourt(scene, k, stone, blue, surface)
  // The fork in the visitor walk (09:15) has an uphill flight beside
  // the shaded opening. Keep the lagoon open below the rock lintel.
  const st = lookout
  k.origin()
  for (let i = 0; i <= st.steps; i++) {
    const start = st.start - i * st.tread,
      end = i === st.steps ? st.end : start - st.tread
    const rise = st.rise * Math.min(st.steps, i + 1)
    block((start + end) / 2, deck + rise / 2, st.v, start - end, rise, st.half * 2, 0xb59d88, 0, stone)
    if (i < st.steps) block(start - 0.036, deck + rise + 0.005, st.v, 0.058, 0.01, st.half * 2, 0xdabfa4)
  }
  const h = deck + st.rise * st.steps,
    top = st.start - st.tread * st.steps
  const bar = (a, b) => k.beam(new T.Vector3(...a), new T.Vector3(...b), 0.032, 0xc4c2b6)
  for (const sign of [-1, 1]) {
    const v = st.v + st.half * sign
    for (const [x, y] of [
      [st.start, deck],
      [top, h],
      [st.end, h],
    ])
      bar([x, y, v], [x, y + 0.94, v])
    bar([st.start, deck + 0.94, v], [top, h + 0.94, v])
    bar([top, h + 0.94, v], [st.end, h + 0.94, v])
  }
  bar([st.end, h + 0.94, st.v - st.half], [st.end, h + 0.94, st.v + st.half])
  for (let j = 0; j < 13; j++) {
    const v = -16.45 - j * 0.56
    const y = deck + 2.53 + 0.19 * sin(j * 0.64)
    put(rock, -41.4, y, v, 1.29, 0.56, 0.95, 0x746150, j, weathered)
    plant(-41.6, y + 0.35, v, 0.96, 1.17 + 0.62 * sin(j * 1.9), j, 0x537833)
    if (j < 2 || j > 10) {
      put(rock, -41.86, deck + 0.85, v, 1.15, 1.89, 1.18, 0x87725e, j, weathered)
      solid(-41.86, v, 1.76, 1.5)
    }
  }
  frame(0, 0, 0)
  // The return from the small lagoon is screened by a limestone shoulder.
  for (let i = 0; i < 14; i++) {
    const q = -36.98 - i * 0.42,
      v = -13.12 + 0.42 * sin(i * 2.3)
    const [x, z] = at(q, v)
    put(rock, x, deck + 0.73, z, 1.06, 1.33 + 0.4 * cos(i * 2.3), 0.92, 0x96816a, i, weathered, 0.31 * sin(i))
  }
  flush(scene, true)
  // Water jets use the shared scene clock, with a bounded point count.
  const jets = new T.BufferGeometry(),
    data = []
  for (let i = 0; i < 2800; i++) data.push(((i * 1171) % 2800) / 2800, ((i * 71) % 509) / 509, i * 1.3821)
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 84; j++) data.push(j / 84, 1.5 + (j % 7) * 0.003, (i * PI) / 6)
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
      float r=.047+(.21+.67*position.y)*a*(.52+position.y);
      float y=4.*a*(1.-a)*(4.9-1.23*position.y*position.y);
      if(position.y>1.){
        a=fract(position.x+t*.94);
        r=3.21-1.85*a;
        y=4.*a*(1.-a)*(.63+position.y-1.5);
      }
      vec4 v=modelViewMatrix*vec4(r*cos(position.z),y,r*sin(position.z),1.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp((position.y>1.?.021:.036)*h*projectionMatrix[1][1]/max(.1,-v.z),1.,31.);
      alpha=position.y>1.?.31:.57-.31*a;
    }`,
      fragmentShader: `uniform float night;varying float alpha;
    void main(){float f=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(.97,1.,1.),vec3(.31,.78,.95),night),alpha*(1.-smoothstep(.21,.5,f)));}`,
    }),
  )
  const [fx, fz] = at(-35, 0)
  spray.position.set(fx, fountainLevel, fz)
  jets.boundingSphere = new T.Sphere(new T.Vector3(0, 2, 0), 5.1)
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
  ]) {
    put(tent, x, deck + 3 + h / 2, z, r, h, r, z === 251 ? 0xfffbef : 0x527164, PI / 4)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        put(pole, x + a * r * 0.618, deck + 1.53, z + b * r * 0.618, 0.136, 3.14, 0.136, ivory)
    if (z !== 251) {
      pavilion(k, x, z, r)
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
  // The old chapel bounds the far bank. Keep the planting behind
  // the coping, out of both the dry ledge and the swim lane.
  for (let j = 0; j < 14; j++) {
    const x = 33 + j * 1.06,
      z = 185.65 - 0.19 * Math.max(0, x - 42)
    plant(x, deck, z, 1.23, 1.63 + 0.56 * cos(j), j)
    bush(x, deck - 0.13, z, 12.4, j)
    if (j % 3 === 1) broad(x, deck, z, 5.33, j)
    if (j % 4 === 0) palm(x, z, 6.7 + sin(j), 0.72, false, deck - 0.2)
  }
  for (const z of [194.35, 197.65]) {
    const x = grottoWall(z) + 2.67
    put(pole, x, deck + 2.64, z, 0.103, 0.56, 0.103, dark)
    put(pole, x, deck + 2.35, z, 0.145, 0.067, 0.145, 0xffdfaa, 0, glow)
    put(pole, x, deck + 2.4, z, 0.19, 0.062, 0.19, dark)
  }
  // A low, layered limestone ceiling spans both the pool and its dry
  // western margin. No loose rocks or shrubs on the path through it.
  for (let row = 0; row < 4; row++) {
    const z = 193.55 + row * 1.59,
      west = grottoWall(z),
      east = 51.88 + 0.42 * sin(row)
    for (const side of [west, east]) {
      for (let i = 0; i < 4; i++) {
        const j = i + row * 5
        put(
          rock,
          side + 0.13 * sin(j * 2),
          deck + 0.37 + i * 0.93,
          z,
          side === west ? 1.51 : 2.02,
          1.02,
          side === west ? 1.01 : 1.51,
          i % 2 ? 0x9b8b73 : 0x897962,
          side === west ? -0.86 : 0,
          weathered,
          0.07 * sin(j),
          0.06 * cos(j),
        )
      }
    }
    for (let j = 0; j <= 10; j++) {
      const f = j / 10,
        x = west + f * (east - west),
        h = deck + 3.14 + 0.76 * sin(PI * f)
      const t = row * 11 + j
      put(
        rock,
        x,
        h,
        z + 0.16 * sin(t * 8),
        1.66,
        1.03 + 0.14 * cos(t),
        1.64,
        [0x776858, 0x9f917c, 0x847764][t % 3],
        t,
        weathered,
        0.094 * sin(t),
        0.16 * cos(t),
      )
      if ((j + row) % 2 === 0) {
        plant(x, h + 0.69, z, 1.33, 1.07 + 0.25 * cos(j), t)
        bush(x, h + 0.39, z, 9.8, t)
      }
      if (row === 3) {
        fern(x, h + 0.35, z + 0.84, 4.4, t)
        plant(x, h + 0.17, z + 1.12, 0.78, 0.69, t, 0x567925)
      }
    }
  }
  for (let i = 0; i < 13; i++) {
    const x = 51.65 + 1.48 * sin(i * 0.42),
      z = 187 + i * 1.08
    put(rock, x, deck + 0.53, z, 1.54, 1.13 + 0.35 * sin(i), 1.51, 0x95856a, i, weathered)
    if (i % 2 === 0) broad(x, deck + 1.12, z, 3.55, i)
  }
  for (let i = 0; i < 7; i++) {
    const x = 51.4 + i * 0.57,
      z = 199.7 + 0.54 * sin(i)
    plant(x, deck, z, 1.03, 1.06 + 0.33 * cos(i), i, 0x577928)
    if (i % 2 === 1) fern(x, deck, z, 5.15, i)
  }
  flush(scene, true)
  // The wet lip projects past the grotto roof. Keep both the dry western
  // ledge and the swimmable channel open behind the falling streams.
  frame(0, 0, 0)
  for (let j = 0; j < 7; j++) {
    const dx = (j - 3) * 0.65
    put(
      rock,
      47.5 + dx,
      deck + 3.17 - 0.085 * dx * dx,
      199.05 - 0.19 * dx,
      0.97,
      0.77,
      0.94,
      0x776859,
      j,
      weathered,
      0.17 * cos(j),
    )
    plant(47.5 + dx, deck + 3.71 - 0.085 * dx * dx, 199.34 - 0.19 * dx, 0.92, 1.13, j, 0x739133)
  }
  // Narrow rock face under the eastern spring. The existing grotto
  // boundary starts at x=49.4. Do not obstruct the two passages to its west.
  for (let j = 0; j < 5; j++) {
    put(
      rock,
      50.48 + 0.19 * sin(4 * j),
      deck + 0.66 * j,
      198.38 + 0.14 * cos(j),
      0.96,
      0.92,
      0.85,
      0x56493d,
      j,
      weathered,
      0.23,
      0.1,
    )
  }
  scene.add(waterfallSpray(u, poolLevel, 47.5, 199.46, 0.68))
  // Sparse, translucent, accelerating ribbons between the separate drops.
  const film = new T.PlaneGeometry(1, 1, 64, 16)
  const p = film.attributes.position
  for (let i = 0; i < p.count; i++) {
    const dx = 4.04 * p.getX(i),
      f = 0.5 - p.getY(i),
      h = 2.922 - 0.112 * dx * dx
    const speed = 2.02 + 0.08 * dx + 0.085 * sin(dx * 14.1) + 0.053 * sin(dx * 39)
    p.setXYZ(
      i,
      47.5 + dx + 0.032 * sin(dx * 19) * f,
      poolLevel + h * (1 - f * f),
      199.63 - 0.19 * dx + speed * f,
    )
  }
  scene.add(new T.Mesh(film, cascadeFilm(u, true)))
  flush(scene, true)
  poolFlume(scene, u, k, rock, weathered)
  // Screen the rear of the pool bar with a second, lower planting line.
  for (let j = 0; j < 13; j++) {
    const x = 36 + 2.4 * j,
      z = 250 + 0.67 * sin(3.65 * j)
    bush(x, deck - 0.12, z, 11.4 + cos(j), j)
    plant(x, deck, z, 1.34, 1.46 + 0.43 * sin(j), j)
    if (j % 3 === 1) {
      palm(x, z, 8.7 + 2.1 * sin(j), 0.87, false, deck - 0.14)
      solid(...local(x, z), 1.52, 1.52)
    }
  }
  const clumps = [
    [20, 189],
    [22, 197],
    [23, 221],
    [23, 232],
    [48, 173],
    [54.31, 195.6],
    [65, 194],
    [72, 181],
    [76, 215],
    [83, 237],
    [75, 247],
    [93, 237],
    [100, 233],
    [103, 194],
    [100, 185],
    [116, 241],
    [36.9, 202],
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
  }
  for (const [i, [x, z]] of clumps.entries()) {
    const [q, v] = local(x, z)
    if (
      (q > -30 && q < -5 && v > -26 && v < -15) ||
      wet(x, z) ||
      (q > -56 && Math.abs(v) < 20.3) ||
      (q > -68 && Math.abs(v) < 6.6)
    )
      continue
    const y = q > 0 ? lobby + 0.25 : deck
    palm(x, z, 8 + 3.7 * (1 + sin(i * 3.83)), 0.98, false, y - 0.16, false, 0.97, false, 1, 1, 0.63)
    solid(q, v, 1.68, 1.68)
    plant(x, y, z, 1.47, 1.61, i, i % 3 ? 0x567c25 : 0x8c9d42)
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
    [55.14, 204],
    [62, 197],
    [38, 215],
    [80, 217.6],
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
  flush(scene, true)
}

// Low, flared blue flume seen at water level. The hidden return is
// interpolated inside the planting bed, not a measured slide layout.
function poolFlume(scene, u, k, rock, weathered) {
  const { frame, put, block, bush, broad, plant, palm, pole, flush, fern } = k
  const { x, z, angle } = flume
  frame(x, poolLevel, z, angle)
  const pos = [],
    idx = []
  const curve = (t, l) => {
    const height = 1.37 * t * t * (3 - 2 * t) + 0.056 * t
    const lip = Math.max(0, Math.abs(l) - 0.62) / 0.38
    return [2.11 * t * t + l * (1.16 - 0.25 * t), height + (0.68 + 0.19 * t) * lip * lip, -5.26 * t]
  }
  for (let i = 0; i <= 44; i++) {
    for (let j = 0; j <= 32; j++) {
      pos.push(...curve(i / 44, j / 16 - 1))
      if (i && j) {
        const p = i * 33 + j
        idx.push(p - 34, p - 33, p, p, p - 1, p - 34)
      }
    }
  }
  const tray = new T.BufferGeometry()
  tray.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  tray.setIndex(idx)
  tray.computeVertexNormals()
  const resin = new T.MeshPhongMaterial({ side: T.DoubleSide, specular: 0xc2e6ff, shininess: 54 })
  put(tray, 0, 0, 0, 1, 1, 1, 0x268ad2, 0, resin)
  for (const side of [-1, 1]) {
    const edge = new T.CatmullRomCurve3(
      Array.from({ length: 18 }, (_, i) => new T.Vector3(...curve(i / 17, side))),
    )
    put(new T.TubeGeometry(edge, 40, 0.061, 8, false), 0, 0, 0, 1, 1, 1, 0x75c6f5, 0, resin)
  }
  const drops = []
  for (let i = 0; i < 560; i++) {
    const offset = 0.91 * sin(13.7 * i),
      height = 0.031 + 0.19 * cos(i * 1.483) ** 4
    drops.push(
      x + offset * cos(angle),
      poolLevel,
      z - offset * sin(angle),
      -0.26 + 0.12 * sin(i),
      height,
      0.19 + 0.08 * cos(i),
      (i * 0.618) % 1,
    )
  }
  scene.add(droplets(u, drops, 0.98))
  // Keep the launch bed and the rock skirts below the rolled rims.
  for (let j = 0; j < 6; j++) {
    const t = (j + 0.5) / 6,
      [a, h, b] = curve(t, 0)
    block(a, h * 0.5 - 0.53, b, 1.62, h + 0.12, 0.97, 0x625942, 0, weathered)
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const t = i / 8,
        [a, h, b] = curve(t, 0),
        q = a + side * (1.98 + 0.08 * sin(i))
      put(rock, q, h + 0.11, b - 0.44, 0.83, 0.59 + 0.12 * cos(i), 0.94, 0x877971, i, weathered)
      plant(q + 0.64 * side, h + 0.29, b - 0.62, 1.21, 1.43 + 0.61 * sin(i * 5), i, 0x738334)
      if (i % 2 === 0) broad(q + 1.24 * side, h + 0.19, b - 0.94, 3.26, i)
    }
    for (let j = 0; j < 6; j++) {
      const a = (2.78 + 0.89 * j) * side,
        b = -0.68 - 0.12 * j * j
      put(rock, a, 0.09, b, 0.88, 0.49 + 0.21 * sin(j), 0.95, 0x84796d, j, weathered)
      bush(a + side * 0.82, 0.12, b - 0.99, 6.7 + j * 0.4, j)
      plant(a, 0.33, b - 0.66, 1.21, 1.14 + 0.53 * sin(j * 5), j, 0x98ac45)
    }
  }
  for (let j = 0; j < 15; j++) {
    const a = (j - 7) * 1.19
    const y = 1.25 + 0.46 * cos(j * 4)
    // Keep the trough clear all the way around the return bend.
    if (a < -0.37 || a > 3.88) put(rock, a, 0.35, -4.88, 1.23, y, 1.24, 0x766c53, j, weathered)
    if (a < -1.5 || a > 3.62) bush(a, y - 0.22, -5.09, 10 + cos(j), j)
    if (j % 3 === 0 && Math.abs(a - 1.25) > 2.6) fern(a, y, -4.86, 6.2, j)
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 1.92 - 6
    bush(a, 1.14, -6.48, 11.8 + 2 * cos(i * 5), i)
    broad(a, 1.16, -5.86, 4.27 + 0.54 * sin(i), i)
  }
  palm(-4.27, -3.27, 8.31, 0.83, true, -0.2, true)
  palm(3.31, -5.76, 6.65, 0.71, true, -0.19, true)
  put(pole, 2.29, 1.22, -0.97, 0.038, 2.33, 0.038, 0xc9c8bd)
  block(2.29, 2.13, -0.97, 0.81, 0.59, 0.075, 0xf5f1e4)
  block(2.29, 2.28, -0.928, 0.68, 0.126, 0.023, 0xad3a2e)
  for (let i = 0; i < 4; i++) block(2.29, 2.13 - i * 0.063, -0.928, 0.54 - 0.051 * i, 0.019, 0.012, 0x565048)
  flush(scene, true)
  frame(0, 0, 0)
}
