import * as T from './three.module.min.js'
import { atCorner, outside, cornerYaw, blocks as b, aisleEdge, approach } from './street-plan.js'
import { checkin } from './hotel-route.js'

const white = 0xf6f2e8,
  bone = 0xded4bf,
  trim = 0x392f2c,
  ink = 0x171e25,
  oak = 0x674634,
  bronze = 0xbf8a4b,
  azure = 0x1755a3,
  pi = Math.PI

// A two-to-one paver interlocks with its neighbour. Reuse one seamless
// tile throughout the plaza, with bands across the walking direction.
function paving(night) {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#775d4b'
  ctx.fillRect(0, 0, 1024, 1024)
  for (let y = -1; y < 16; y++)
    for (let x = -1; x < 16; x++) {
      const k = (x - y + 16) % 4
      if (k === 1 || k === 2) continue
      const i = (x + 16) % 16,
        j = (y + 16) % 16
      ctx.fillStyle = ['#bf805e', '#a46c56', '#cc926f', '#af765c', '#be8566', '#ad684f'][
        Math.abs(((i * 37) ^ (j * 89) ^ (i * j)) % 6)
      ]
      ctx.fillRect(64 * x + 1.2, 64 * y + 1.2, (k === 0 ? 128 : 64) - 2.4, (k === 0 ? 64 : 128) - 2.4)
    }
  let seed = 42
  const d = ctx.getImageData(0, 0, 1024, 1024)
  for (let i = 0; i < d.data.length; i += 4) {
    const n = 30 * ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5)
    for (let j = 0; j < 3; j++) d.data[i + j] += n
  }
  ctx.putImageData(d, 0, 0)
  const map = new T.CanvasTexture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 8
  map.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.006, roughness: 0.86 })
  // In local metres so the portico, shop and two lanterns stay registered
  // with the paving in all passes and at every resolution.
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.streetNight = night
    shader.vertexShader =
      'varying vec2 plaza;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    plaza=vec2(position.x,-position.z);`,
      )
    shader.fragmentShader =
      `varying vec2 plaza;
      uniform float streetNight;
      float spill(vec2 origin,vec2 radius){
        vec2 d=(plaza-origin)/radius;
        return exp(-dot(d,d));
      }
    ` +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
      float warm=spill(vec2(-.63,14.36),vec2(4.7))+spill(vec2(4.87,10.51),vec2(4.2));
      float door=spill(vec2(0.,2.1),vec2(3.45,3.6));
      float storefront=spill(vec2(-16.3,4.6),vec2(4.6,3.2));
      totalEmissiveRadiance+=streetNight*diffuseColor.rgb*(vec3(1.,.74,.49)*(.56*warm+.41*door)
        +vec3(.68,.87,1.)*(.33*storefront+.052));`,
      )
  }
  return mat
}
function terrace(shape, h) {
  const path = new T.Shape(shape.map(([s, v]) => new T.Vector2(s, v)))
  const geo = new T.ExtrudeGeometry(path, { depth: h, bevelEnabled: false })
  geo.rotateX(-pi / 2)
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const a = uv.getX(i),
      b = uv.getY(i)
    uv.setXY(i, (a + b) / 2.6, (b - a) / 2.6)
  }
  return geo
}

// Build both sides of the inferred passage from its centreline. Mitred
// corners allow the street grid and the North grid to meet without steps.
function passage(kit, light) {
  const { block, put, flush, scene } = kit
  const floor = new T.MeshStandardMaterial({ roughness: 0.34, emissive: 0x4b4239 })
  const satin = new T.MeshLambertMaterial({ emissive: 0x302a23 })
  const tile = new T.MeshStandardMaterial({ emissive: 0x0b0e11, roughness: 0.21, metalness: 0.31 })
  // Envelope behind the shopfronts, kept clear of both bends and the
  // existing podium. The aerial massing is schematic between the two sites.
  const shell = (poly, y, h, col) =>
    put(
      terrace(
        poly.map(([x, z]) => [x, -z]),
        h,
      ),
      0,
      y,
      0,
      1,
      1,
      1,
      col,
    )
  // Clip the outside envelope at the vehicle court. The mitre for the
  // aisle alone would extend the east wall 2.5 m into the pickup lane.
  const wing = (w) => {
    const [, corner, bend] = aisleEdge(w)
    return [[corner[0], Math.min(corner[1], -24)], bend, outside(w, -16.85)]
  }
  const mass = [...wing(-9), ...wing(7.5).reverse(), [117, -24]]
  shell(mass, 3.8, 3.94, bone)
  shell(mass, 7.74, 0.19, white)
  shell(mass, -6.9, 6.61, 0xb5a895)
  for (const sign of [-1, 1]) {
    const edge = sign < 0 ? -9 : 7.5
    const outer = wing(edge),
      inner = wing(sign * 2.24)
    if (sign < 0) outer[0][1] = inner[0][1]
    shell([...outer, ...inner.reverse()], -0.32, 4.16, white)
  }
  block(125.25, 1.75, -25.36, 16.5, 4.14, 2.72, white)
  const edges = [aisleEdge(-2.08), aisleEdge(2.08)]
  const ribbon = (w, y, h, col, m) => {
    const poly = [...aisleEdge(-w), ...aisleEdge(w).reverse()].map(([x, z]) => [x, -z])
    put(terrace(poly, h), 0, y, 0, 1, 1, 1, col, 0, m)
  }
  ribbon(2.12, -0.23, 0.23, 0xc4b9ad, floor)
  ribbon(2.25, 3.57, 0.23, white, satin)
  ribbon(2.15, -6.3, 6, 0x998779)
  for (const [j, path] of edges.entries())
    for (let i = 0; i < 3; i++) {
      const [x, z] = path[i],
        [X, Z] = path[i + 1]
      const w = Math.hypot(X - x, Z - z),
        a = Math.atan2(z - Z, X - x),
        side = j ? 1 : -1
      function box(u, y, v, width, h, d, c, m = satin) {
        block(
          x + u * Math.cos(a) + v * side * Math.sin(a),
          y,
          z - u * Math.sin(a) + v * side * Math.cos(a),
          width,
          h,
          d,
          c,
          a,
          m,
        )
      }
      box(w / 2, 1.802, 0.12, w + 0.12, 3.61, 0.24, bone)
      box(w / 2, 0.09, -0.026, w, 0.18, 0.055, trim)
      box(w / 2, 3.31, -0.09, w, 0.48, 0.23, white)
      box(w / 2, 3.415, -0.209, w, 0.038, 0.046, white, light)
      box(w / 2, 0.005, -0.245, w - 0.55, 0.008, 0.092, trim, tile)
      const n = Math.round(w / 4.8),
        run = w / n
      for (let k = 0; k < n; k++) {
        const u = run * (k + 0.5),
          accent = k % 3 === j
        box(u, 1.56, -0.017, run - 0.29, 2.77, 0.053, accent ? 0x845640 : 0x283744, accent ? satin : tile)
        for (const e of [-1, 1]) box(u + e * (run / 2 - 0.18), 1.56, -0.065, 0.055, 2.75, 0.079, bronze)
        if (accent) {
          for (let l = -8; l <= 8; l++) box(u + l * 0.18, 1.57, -0.074, 0.073, 2.78, 0.11, oak)
        } else {
          for (const e of [-1, 0, 1]) {
            box(u + e * 0.96, 0.54, -0.134, 0.72, 0.75, 0.237, 0xd9c8b0)
            box(u + e * 0.96, 1.1, -0.142, 0.39, 0.34, 0.201, [0x844c36, 0x164853, 0xb68355][(k + e + 1) % 3])
          }
          box(u, 2.923, -0.099, run - 0.6, 0.034, 0.19, white, light)
        }
        box(u, 3.54, -1.19, 0.32, 0.034, 0.145, white, light)
      }
    }
  flush(scene, true)
}

export function street(scene, kit, panel, u) {
  const { block, put, pole, ball, cushion, frame, flush, matte, streetPalm: palm } = kit
  const base = kit.D + 0.09 + checkin.hall
  const light = new T.MeshBasicMaterial({ color: new T.Color(1.95, 1.68, 1.33) })
  const pane = new T.MeshPhongMaterial({
    color: 0x7b998f,
    transparent: true,
    opacity: 0.29,
    depthWrite: false,
    specular: 0xa6ccd5,
    shininess: 70,
  })
  const blue = new T.MeshLambertMaterial({ emissive: 0x092447 })
  const black = new T.MeshStandardMaterial({ roughness: 0.33, metalness: 0.42 })
  const doors = []
  frame(0, base, 0)
  passage({ ...kit, scene }, light)
  frame(161, base, -114, cornerYaw)
  const box = (s, y, v, w, h, d, c, m = matte, a = 0, t = 0, r = 0) => block(s, y, -v, w, h, d, c, a, m, t, r)
  const cyl = (s, y, v, r, h, c, m = matte) => put(pole, s, y, -v, r, h, r, c, 0, m)
  const orb = (s, y, v, w, h, d, c, m = matte, a = 0) => put(ball, s, y, -v, w, h, d, c, a, m)
  const pad = (s, y, v, w, h, d, c, m = matte) => put(cushion, s, y, -v, w, h, d, c, 0, m)
  const image = (s, y, v, w, h, a, paint) => {
    const [x, z] = outside(s, v)
    panel(x, checkin.hall + y, z, w, h, cornerYaw + a, paint)
  }
  const deck = (p, y, h, c, m) => put(terrace(p, h), 0, y - h, 0, 1, 1, 1, c, 0, m)
  const feet = [
    [-19.7, -17],
    [8, -17],
    [8, 1.68],
    [2.22, 1.68],
    [2.22, 0],
    [-2.22, 0],
    [-2.22, 1.68],
    [-19.7, 1.68],
  ]
  deck(feet, -0.06, 5.4, bone)
  deck(feet, 9.46, 5.82, white)
  // The projecting party walls turn back to meet the single sliding door.
  for (const side of [-1, 1]) {
    const edge = side < 0 ? -19.7 : 8
    box((2.22 * side + edge) / 2, 1.84, -7.69, Math.abs(edge) - 2.22, 3.68, 18.73, white)
    box(side * 2.135, 1.78, -0.259, 0.224, 3.61, 0.68, bone)
    box(side * b.pier, 1.86, 3.77, 0.78, 3.72, 0.91, white)
    box(side * b.pier, 0.167, 3.77, 0.82, 0.334, 0.95, 0x534236)
    box(side * 3.11, 3.48, 2.84, 0.85, 0.58, 2.95, white)
    box(side * 2.2, 0.164, 0.874, 0.094, 0.33, 1.73, trim)
    box(side * 1.635, 1.32, 0.012, 1.05, 2.59, 0.027, 0x9abfc6, pane)
    for (const s of [1.1, 2.154]) box(s * side, 1.34, 0, 0.086, 2.68, 0.13, ink, black)
    box(side * 2.144, 1.268, 0.65, 0.085, 0.344, 0.188, 0x999890, black)
  }
  box(0, 3.64, 2.18, 7.09, 0.23, 4.61, white)
  box(0, 6.58, 0.68, 4.46, 5.68, 1.59, white)
  box(0, 3.443, 4.14, 7.09, 0.55, 0.56, white)
  box(0, 6.63, 2.945, 7.09, 5.99, 2.89, white)
  box(0, 3.124, 0, 4.56, 0.928, 0.39, white)
  box(0, 2.665, 0.017, 4.42, 0.176, 0.22, ink, black)
  box(0, 0.034, 0, 4.42, 0.058, 0.225, ink, black)
  for (let j = 0; j < 8; j++) box(-0.88 + j * 0.25, 3.515, 1.67, 0.161, 0.026, 1.01, 0xb1aba0)
  for (const s of [-1.57, 1.57]) for (const v of [0.79, 2.97]) cyl(s, 3.514, v, 0.094, 0.029, white, light)
  // Slim canopy blades above the outer piers.
  for (let j = -4; j <= 4; j++) box(j * 0.872, 3.708, 5.31, 0.118, 0.153, 1.99, bronze, matte, 0, 0.067)
  box(0, 3.816, 5.336, 7.04, 0.068, 1.83, 0xe7d49a, pane, 0, 0.067)
  box(0, 3.77, 6.269, 7.18, 0.104, 0.072, bronze)
  const apron = [
    [-19.88, 1.68],
    [-2.18, 1.68],
    [-2.18, 0],
    [2.18, 0],
    [2.18, 1.68],
    [8, 1.68],
    [8, 11.77],
    [3.15, 16.16],
    [-5.81, 16.16],
    [-19.88, 11.23],
  ]
  deck(apron, -0.04, 4.6, 0xbb9c84)
  deck(apron, 0, 0.056, white, paving(u.night))
  for (const v of [-0.89, 1.14, 2.97]) box(0, 0.012, v, 3.75, 0.024, 1.69, v === 2.97 ? 0x4e4745 : 0x292b30)
  // Caution cone inside the right stile.
  box(1.74, 0.039, -0.455, 0.383, 0.076, 0.391, 0xffb015)
  put(new T.CylinderGeometry(0.066, 0.175, 0.651, 4), 1.74, 0.367, 0.455, 1, 1, 1, 0xffbd15, pi / 4)
  cyl(1.74, 0.443, -0.455, 0.132, 0.059, ink)
  flush(scene, true)
  for (const side of [-1, 1]) {
    const group = new T.Group()
    box(0.54 * side, 1.318, -0.12, 1.062, 2.526, 0.021, 0x8ac7cb, pane)
    for (const x of [0.038, 1.062]) box(x * side, 1.318, -0.128, 0.066, 2.593, 0.087, ink, black)
    for (const y of [0.099, 2.561]) box(side * 0.55, y, -0.128, 1.1, 0.1, 0.092, ink, black)
    flush(group, false)
    doors.push([group, side])
    scene.add(group)
  }
  intersection({ box, orb, pad, cyl, deck, put, pole, matte, blue, black, light })
  streetscape({ box, orb, pad, cyl, image, deck, put, pole, ball, matte, pane, light, blue, black })
  flush(scene, true)
  frame(0, 0, 0)
  for (const [s, v, h] of [
    [-12.94, 11.6, 5.7],
    [-10.82, 11.9, 4.87],
    [-4.62, 13.11, 7.8],
    [-2.39, 13.24, 8.56],
    [3.69, 12.65, 6.69],
  ]) {
    const [x, z] = outside(s, v)
    palm(x, z, h, 0.637, true, base - 0.1, true, 1, true)
  }
  flush(scene, true)
  return ({ x, z }) => {
    const [s, v] = atCorner(x, z)
    const open = 1.105 * (1 - T.MathUtils.smoothstep(Math.hypot(s * 0.44, v), 1.27, 3.1))
    for (const [g, side] of doors) g.position.set(side * 0.6 * open, 0, side * 0.8 * open)
  }
}

function streetscape({ box, orb, pad, cyl, image, put, pole, ball, matte, pane, light, blue, black }) {
  // Dark framed dessert and drink posters on the return wall.
  for (const [j, s] of [
    [0, -5.88],
    [1, -10.03],
  ]) {
    const w = j ? 3.03 : 3.54
    box(s, 1.937, 1.727, w, 3.18, 0.093, ink)
    image(s, 1.937, 1.783, w - 0.135, 3.05, pi, (c) => {
      c.fillStyle = j ? '#25433d' : '#54362a'
      c.fillRect(0, 0, 768, 768)
      for (let k = 0; k < 105; k++) {
        c.fillStyle = ['#87ac5b', '#5f3218', '#edc678', '#784522'][k % 4]
        c.beginPath()
        c.arc(
          384 + 356 * Math.cos(k),
          384 + 340 * Math.sin(k * 1.12),
          16 + 18 * Math.cos(k * 0.58) ** 2,
          0,
          2 * pi,
        )
        c.fill()
      }
      c.fillStyle = j ? '#385f41' : '#4a201a'
      c.beginPath()
      c.ellipse(384, 430, 354, 249, 0, 0, 2 * pi)
      c.fill()
      for (let i = -1; i <= 1; i++) {
        const x = 384 + i * 193,
          y = 480 - 68 * i * i
        c.fillStyle = '#ce925d'
        c.beginPath()
        c.moveTo(x - 63, y)
        c.lineTo(x + 63, y)
        c.lineTo(x, y + 145)
        c.fill()
        c.fillStyle = j ? '#abc389' : ['#e9b897', '#afe0ae', '#f5ddac'][i + 1]
        for (let q = 0; q < 5; q++) {
          c.beginPath()
          c.ellipse(x + Math.sin(q) * 7, y - q * 31, 79 - q * 12, 36, 0, 0, pi * 2)
          c.fill()
        }
      }
      c.fillStyle = 'white'
      c.font = 'italic 47px Georgia'
      c.textAlign = 'center'
      c.fillText(j ? 'Island favorites' : 'Sweet moments', 384, 139)
    })
  }
  // A short face projects at right angles to the poster wall.
  const A = b.shop,
    V = 4.6
  box(A - 1.76, 3.124, V, 3.44, 6.24, 5.89, white)
  box(A, 4.38, V, 0.197, 2.706, 5.91, 0x8cabcd)
  box(A + 0.015, 6.07, V, 0.28, 0.252, 6.03, azure, blue)
  for (const s of [-1, 1]) {
    box(A + 0.052, 3.14, V + s * 2.88, 0.21, 6.23, 0.16, azure, blue)
    box(A + 0.033, 1.42, V + s * 1.94, 0.09, 2.77, 1.51, 0x344a54)
    box(A + 0.114, 0.257, V + s * 1.94, 0.149, 0.51, 1.83, azure, blue)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 4; i++)
        box(
          A + 0.127,
          0.83 + j * 0.62,
          V + s * 1.94 + i * 0.267 - 0.41,
          0.035,
          0.463,
          0.242,
          [0xe59551, 0x85a351, 0x738cb7, 0xe7c070][(i + j) % 4],
        )
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 4; j++) box(A + 0.17, 0.525 + j * 0.62, V + side * 1.94, 0.135, 0.039, 1.51, bone)
    box(A + 0.22, 1.67, V + side * 1.94, 0.013, 2.27, 1.53, 0x9ecedc, pane)
    box(A + 0.191, 2.75, V + side * 1.94, 0.118, 0.064, 1.49, white, light)
  }
  box(A + 0.123, 2.942, V, 0.342, 0.245, 5.93, white)
  for (const d of [-1.2, 0, 1.2]) box(A + 0.165, 1.4, V + d, 0.124, 2.8, 0.092, white)
  for (const d of [-0.6, 0.6]) {
    box(A + 0.09, 1.44, V + d, 0.113, 2.763, 1.099, 0x244050)
    box(A + 0.157, 0.248, V + d, 0.119, 0.446, 1.19, white)
    box(A + 0.185, 1.29, V + d * 0.29, 0.081, 0.674, 0.047, bone, black)
    box(A + 0.16, 1.398, V + d, 0.048, 0.45, 0.584, 0xebe0c5)
  }
  image(A + 0.213, 4.423, V, 2.38, 2.38, pi / 2, (c) => {
    c.fillStyle = '#094583'
    c.beginPath()
    c.arc(384, 384, 380, 0, 2 * pi)
    c.fill()
    c.fillStyle = 'white'
    c.textAlign = 'center'
    c.font = 'bold 236px Arial'
    c.fillText('ABC', 384, 435)
    c.font = 'bold 85px Arial'
    c.fillText('S T O R E S', 384, 539)
  })
  put(new T.TorusGeometry(0.503, 0.192, 10, 30), -15.72, 0.74, -2.71, 1, 1, 1, 0xf399ab, pi / 2)
  // Posts on the planted side keep the shop approach clear.
  for (const s of [...b.shelter, -9.87]) {
    box(s, 1.407, 10.84, 0.193, 2.81, 0.21, oak)
    box(s, 2.638, 9.57, 0.198, 0.235, 3.38, oak)
    box(s, 2.005, 10.21, 0.144, 0.178, 1.86, oak, matte, 0, -0.819)
  }
  for (let i = 0; i < 16; i++)
    box(-9.826, 2.826, 7.99 + i * 0.201, 8.519, 0.148, 0.147, i % 2 ? 0x4a3224 : 0x704d36)
  box(-9.83, 2.935, 9.53, 8.41, 0.066, 3.184, 0x73614e, pane)
  for (const s of b.tables) {
    for (let j = -2; j <= 2; j++) box(s, 0.788, 9.31 + j * 0.147, 1.975, 0.092, 0.14, oak)
    for (const side of [-1, 1]) {
      box(s, 0.457, 9.31 + side * 0.684, 1.995, 0.09, 0.332, oak)
      for (const i of [-1, 1])
        box(s + 0.68 * i, 0.4, 9.31 + 0.347 * side, 0.091, 0.965, 0.109, trim, matte, 0, side * 0.702)
      box(s + side * 0.68, 0.36, 9.31, 0.113, 0.106, 1.772, trim)
    }
  }
  const [s, v] = b.bin
  pad(s, 0.396, v, 1.31, 0.791, 0.669, white)
  pad(s, 0.836, v, 1.36, 0.264, 0.696, 0x1d78b0)
  for (const i of [-1, 0, 1]) {
    pad(s + i * 0.425, 0.855, v - 0.337, i ? 0.302 : 0.156, 0.152, 0.033, ink)
    box(s + i * 0.425, 0.511, v - 0.338, 0.229, 0.212, 0.025, [0xbd482d, 0x1c71ad, 0xf5c54c][i + 1])
  }
  for (const [a, d] of [...b.beds, [-10.01, 11.62]]) {
    box(a, 0.128, d, 5.84, 0.238, 2.432, 0x525c2c)
    for (let i = 0; i < 22; i++) {
      const x = a + 2.52 * Math.sin(i * 3.73),
        z = d + 0.771 * Math.sin(1.27 * i)
      orb(x, 0.286, z, 0.46, 0.226, 0.44, i % 2 ? 0x3c6125 : 0x274a16)
      if (i % 3 === 0) orb(x, 0.551, z, 0.058, 0.056, 0.067, 0xc33427)
    }
    for (let k = 0; k < 51; k++) {
      const x = a + 2.57 * Math.sin(k * 2.16),
        z = d + Math.cos(4.78 * k) * 0.79
      for (let i = 0; i < 8; i++) {
        const p = (2 * pi * i) / 8
        put(
          ball,
          x + 0.16 * Math.cos(p),
          0.43 + 0.098 * Math.sin(k),
          -z + 0.16 * Math.sin(p),
          0.088,
          0.019,
          0.313,
          [0x365f25, 0x61863b, 0x7a9b41, 0x3b6319][(i + k) % 4],
          -p + pi / 2,
          matte,
          -0.38 + 0.32 * Math.sin(i + k),
        )
      }
    }
  }
  for (const d of [-1, 1]) box(-3.94 + d * 0.841, 0.268, 11.47, 0.107, 0.532, 0.514, ink, black)
  for (let i = 0; i < 9; i++) {
    box(-3.94, 0.508, 11.246 + i * 0.058, 2.097, 0.06, 0.049, ink, black)
    box(-3.94, 0.533 + i * 0.052, 11.73 + i * 0.011, 2.097, 0.041, 0.053, ink, black)
  }
  cyl(-2.31, 0.44, 11.34, 0.286, 0.884, ink, black)
  cyl(-2.31, 0.875, 11.34, 0.316, 0.092, trim)
  for (const s of [-0.63, 4.87]) {
    const v = s < 0 ? 14.36 : 10.51
    cyl(s, 1.88, v, 0.089, 3.77, ink, black)
    for (let j = 0; j < 4; j++) cyl(s, 0.16 + j * 0.186, v, 0.223 - 0.036 * j, 0.201, ink, black)
    box(s, 3.304, v, 1.23, 0.097, 0.104, ink, black)
    for (const i of [-1, 0, 1]) {
      cyl(s + i * 0.545, i ? 3.521 : 3.336, v, 0.088, i ? 0.432 : 1.22, ink, black)
      orb(s + i * 0.545, i ? 3.84 : 4.198, v, 0.202, 0.306, 0.202, 0xffcf87, light)
      cyl(s + i * 0.545, i ? 4.106 : 4.464, v, 0.165, 0.066, ink, black)
    }
  }
}

// The two diagonals meet at the existing Pale San Vitores bend (190,-136).
// Keep the kerb, crosswalk markings, vehicle bays and background fronts on
// this grid so they do not slide relative to each other in a reverse view.
function intersection({ box, cyl, orb, pad, deck, put, pole, matte, blue, black, light }) {
  const tar = 0x52535a,
    paint = 0xf4ecdd
  const line = (a, v, c, d, w, y, h, t) =>
    box((a + c) / 2, y, (v + d) / 2, Math.hypot(a - c, v - d), h, w, t, matte, Math.atan2(d - v, c - a))
  function road(a, v, c, d, width) {
    const length = Math.hypot(c - a, d - v),
      dx = (c - a) / length,
      dz = (d - v) / length
    line(a, v, c, d, width, -0.165, 0.033, tar)
    for (const off of [-width / 2 + 0.26, width / 2 - 0.26, -0.146, 0.146]) {
      const x = a - off * dz,
        z = v + off * dx
      line(
        x,
        z,
        x + (length - 11) * dx,
        z + (length - 11) * dz,
        0.117,
        -0.138,
        0.008,
        Math.abs(off) < 1 ? 0xe6ba58 : paint,
      )
    }
    for (let j = 3; j < length - 14; j += 5)
      for (const k of [-1, 1]) {
        const x = a + j * dx - k * dz * width * 0.242,
          z = v + j * dz + k * dx * width * 0.242
        line(x, z, x + dx * 2.82, z + dz * 2.82, 0.117, -0.136, 0.01, paint)
      }
  }
  road(-53, 6.11, 0, 36.4, 14)
  road(32, -6.84, 0, 36.4, 18)
  road(-31.2, 80.7, 0, 36.4, 18)
  road(50.4, 67.4, 0, 36.4, 14)
  box(0, -0.154, 36.4, 19, 0.018, 16.21, tar)
  deck(
    [
      [-28, 8.39],
      [-17, 12.4],
      [-6.5, 15.9],
      [3.5, 15.9],
      [8, 11.6],
      [12, 3],
      [14, 4],
      [2, 22.4],
      [-3.6, 25.36],
      [-26, 12.87],
    ],
    -0.033,
    0.13,
    0xba8475,
  )
  for (const side of [-1, 1]) {
    line(side * 1.94, 20.72, side * 1.94, 52, 0.196, -0.122, 0.017, paint)
    line(-16, 36.4 + side * 1.97, 17, 36.4 + side * 1.97, 0.179, -0.123, 0.017, paint)
  }
  for (const [s, v, a] of [
    [-22, 23, 0.517],
    [-16.2, 26.6, 0.517],
    [9, 23.1, -0.934],
    [3.09, 57, 0.54],
  ]) {
    box(s, 0.408, v, 4.73, 0.595, 1.92, s < 0 ? 0x146093 : 0xbd4032, matte, a)
    box(s, 0.98, v, 2.87, 0.65, 1.811, 0x334557, black, a)
    box(s, 1.341, v, 2.79, 0.104, 1.872, s < 0 ? 0x2b91cc : 0xe05a38, matte, a)
    const car = (x, y, z, w, h, d, c) =>
      box(s + x * Math.cos(a) - z * Math.sin(a), y, v + x * Math.sin(a) + z * Math.cos(a), w, h, d, c, black, a)
    for (const k of [-1, 1]) {
      car(k * 2.36, 0.34, 0, 0.118, 0.144, 1.99, 0x929697)
      car(0, 1, k * 0.91, 0.137, 0.658, 0.057, ink)
      for (const j of [-1, 1]) {
        car(k * 2.38, 0.611, j * 0.721, 0.06, 0.146, 0.323, k < 0 ? 0xd02e15 : white)
        const x = s + 1.51 * k * Math.cos(a) - 0.926 * j * Math.sin(a),
          z = v + 1.51 * k * Math.sin(a) + 0.926 * j * Math.cos(a)
        put(pole, x, 0.248, -z, 0.401, 0.19, 0.401, ink, a, matte, pi / 2)
        put(pole, x, 0.248, -z, 0.242, 0.209, 0.242, 0xb0b5b4, a, black, pi / 2)
      }
    }
  }
  for (const [s, v, k] of [
    [-5.1, 17, 1],
    [5, 16, -1],
    [-11, 50, 1],
    [11, 50, -1],
  ]) {
    cyl(s, 3.23, v, 0.102, 6.67, 0x697478)
    box(s + 2.24 * k, 6.35, v, 4.54, 0.124, 0.136, 0x737b7b)
    for (const off of [2.34, 4.19]) {
      box(s + k * off, 5.9, v, 0.409, 1.05, 0.21, ink)
      for (let j = -1; j <= 1; j++)
        orb(
          s + k * off,
          5.9 + j * 0.317,
          v - 0.121,
          0.126,
          0.125,
          0.042,
          j === 1 ? 0xff3223 : 0x464c3a,
          j === 1 ? light : matte,
        )
    }
  }
  // Pale staggered tower visible above the pergola. Bay counts and street
  // elevations are estimates. No guessed tenant names on the distant signs.
  for (const [s, v, a, n] of [
    [-64, 41, -0.42, 6],
    [-48, 36, -0.13, 5],
    [-34, 36, 0.31, 4],
  ]) {
    const bay = (i, y, q, w, h, d, c, m) =>
      box(s + i * Math.cos(a) - q * Math.sin(a), y, v + i * Math.sin(a) + q * Math.cos(a), w, h, d, c, m, a)
    bay(0, 20, 6, n * 3.23, 43, 12, white)
    bay(0, 5, -0.7, n * 3.38, 10.44, 2, 0x2f4148)
    for (let i = 0; i < 10; i++) {
      bay(0, 11.73 + i * 3.028, -0.107, n * 3.2, 2.52, 0.48, 0x384353)
      bay(0, 10.499 + i * 3.028, -0.34, n * 3.24, 0.248, 0.86, bone)
    }
    for (let j = 0; j <= n; j++) bay((j - n * 0.5) * 3.23, 25.21, -0.331, 0.341, 30.39, 0.77, white)
    for (let j = 0; j <= n; j++) bay((j - n * 0.5) * 3.23, 4.81, -1.986, 0.5, 10.75, 0.44, bone)
    for (const y of [3, 7, 10]) bay(0, y, -1.22, n * 3.45, 0.52, 3, white)
  }
  box(-26.6, 20.3, 42.34, 5.26, 43, 11.1, bone)
  orb(-26.55, 39.24, 36.71, 1.08, 1.08, 0.14, 0x268b84)
  for (const [s, v, w, h, t] of [
    [1, 70, 32, 12.41, 0xeac485],
    [17, 69, 17, 10.15, 0xc97548],
    [45, 34, 43, 8.27, 0xf1ecdf],
  ]) {
    const a = s > 30 ? 1.37 : 0.025
    const front = (i, y, d, W, H, D, c) =>
      box(s + i * Math.cos(a) - d * Math.sin(a), y, v + i * Math.sin(a) + d * Math.cos(a), W, H, D, c, matte, a)
    front(0, h * 0.5 - 1.5, 5, w, h + 3, 12, t)
    front(0, 2.52, -1.04, w - 0.45, 5.29, 0.21, 0x324053)
    for (let i = -w * 0.5; i <= w * 0.5; i += 3.3) front(i, 2.61, -1.25, 0.46, 5.37, 0.55, white)
    front(0, 5.43, -1.77, w + 0.31, 0.707, 3.3, bone)
    for (let j = 0; j < 4; j++)
      front(
        ((j - 1.5) * w) / 4,
        4.348,
        -1.61,
        w / 4 - 0.53,
        1.52,
        0.419,
        [0x5e2c1c, 0xd7902e, 0xad4832, 0x99522b][j],
      )
    front(0, h, -0.65, w + 0.1, 0.442, 1.143, white)
  }
  box(2.03, 7.84, 68.08, 4.56, 15.91, 5, 0xe6b563)
  box(1.81, 4.03, 62.07, 16.04, 0.54, 9.02, 0xc05537)
  for (const s of [-5.91, 9.62]) cyl(s, 1.84, 58.1, 0.217, 4.55, bone)
}
