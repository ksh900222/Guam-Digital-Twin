import * as T from './three.module.min.js'
import {
  north,
  south,
  station,
  section,
  median,
  vehicles,
  corridor,
  roadPass,
  roadFloor,
} from './route14-plan.js'
import { plants } from './hyatt-botany.js'
import { pavingMap } from './mobile-detail.js'
const pi = Math.PI,
  cream = 0xf5e9d1,
  iron = 0x333339,
  white = 0xf5f2ea,
  gold = 0xffbd36
export function route14(scene, u, hotels, kit) {
  const k = { ...kit, ...plants(u, kit.put), ...surfaces(u, hotels.streetAggregate), ...signs(scene, u) }
  for (const r of [north, south]) street(scene, r, k)
  buildings(scene, k)
  k.finish()
  k.frame(0, 0, 0)
  for (const [i, [r, d, t, kind]] of vehicles.entries()) {
    const [x, z] = station(r, d, t),
      [, y, m] = section(r, t)
    const pitch = Math.sign(d) * Math.atan2(section(r, t + 1)[1] - y, Math.hypot(1, m))
    k.car(
      kind,
      x,
      y - 0.15,
      z,
      r.yaw + Math.atan(m) + (d > 0 ? Math.PI : 0),
      [0x286392, 0xeae9e6, 0x767672, 0xa33126, 0x272c35][i % 5],
      pitch,
    )
  }
  k.car(1, 166.35, 4.114, -35, 0, 0x7d939c)
  k.car(0, 178.73, 4.114, -20, pi, 0x9c2e1c)
  k.car(0, 165.14, 6.381, -82, 0, 0xf3f1de, 0.064)
  k.frame(161, 7.09, -114, -Math.atan2(0.8, 0.6))
  k.car(1, -22, 0, -23, 2.09, 0x146093)
  k.car(0, -16.2, 0, -26.6, 2.09, 0xaab2b4)
  k.car(0, 9, 0, -23.1, 0.637, 0xbd4032)
  k.frame(south.start[0], 4.11, south.start[1], south.yaw)
  k.car(1, 5.85, 0, 22, pi, 0xb5a38a)
  k.car(0, -3.4, 0, 33, 0, 0x2c3643)
  k.car(2, 3.84, 0, 59, pi, white)
  k.frame(0, 0, 0)
  k.flush(scene, true)
  return {
    ...hotels,
    allowed(x, z, ...args) {
      const q = corridor(x, z)
      return q ? roadPass(q) : hotels.allowed(x, z, ...args)
    },
    explorable(x, z, ...args) {
      const q = corridor(x, z)
      return q ? roadPass(q) : hotels.explorable(x, z, ...args)
    },
    height(x, z, level) {
      const q = corridor(x, z)
      return q ? roadFloor(q) : hotels.height(x, z, level)
    },
  }
}
// Model the first few metres behind the shop glass in window coordinates.
// Muntins, door handles, canopies and the entrance steps remain real meshes.
const shopGlass = `
 vec3 reflected = (vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
 vec3 eye = (vec4(normalize(vViewPosition),0.)*viewMatrix).xyz;
 vec3 n = (vec4(normal,0.)*viewMatrix).xyz;
 vec3 tangent = cross(vec3(0.,1.,0.),n);
 vec2 shift = vec2(dot(eye,tangent),eye.y)/max(.27,dot(eye,n));
 vec2 p = shopUV-1.34*shift;
 float id=fract(sin(dot(floor(shopOrigin.xz),vec2(.229,.751)))*38.);
 vec2 q=vec2(p.x+id*6.,p.y);
 float trims=smoothstep(.456,.478,abs(fract(q.x*.65)-.5));
 vec3 interior=mix(vec3(.031,.022,.018),vec3(.14,.082,.045),id);
 float ceiling=step(1.38,p.y);
 float spot=(1.-smoothstep(.046,.12,length(fract(q*vec2(.54,1.52))-.5)))*ceiling;
 float bay=fract(sin(floor(q.x*.65)*8.7+id)*719.);
 float shelf=step(.25,bay)*step(.23+.35*bay,fract(q.y*1.87))*step(-1.21,p.y)*step(p.y,.63);
 vec2 goods=floor(q*vec2(5.4,1.87));
 float tint=fract(sin(dot(goods,vec2(.94,1.7)))*82.);
 interior+=mix(vec3(.11,.052,.025),vec3(.38,.27,.15),tint)*shelf*step(.14,fract(5.4*q.x));
 float display=step(.64,bay)*step(abs(p.y-.08),.85)*step(abs(fract(q.x*.65)-.5),.367);
 vec3 poster=mix(vec3(.48,.093,.035),vec3(.062,.213,.236),step(.8,bay));
 poster+=vec3(.32,.22,.14)*step(.7,fract(p.y*7.))*step(.35,p.y);
 interior=mix(interior,poster,display);
 interior=mix(interior,vec3(.26,.197,.146),ceiling);
 interior*=1.-.78*trims;
 interior+=vec3(1.,.79,.49)*spot*2.;
 float sky = smoothstep(-.08,.4,reflected.y);
 float foliage=sin(reflected.x*22.+reflected.z*9.)*.07+sin(reflected.z*42.)*.05;
 vec3 viewColor=mix(vec3(.031,.058,.041),vec3(.28,.41,.54),smoothstep(.05,.17,reflected.y+foliage));
 float f=.18+.72*pow(1.-max(0.,dot(eye,n)),3.);
 outgoingLight=.32*outgoingLight+mix(interior*(.42+.64*dusk),viewColor*(1.-.96*dusk),f+.18*sky);
`
function surfaces(u, aggregate) {
  const map = pavingMap('street')
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  const paving = new T.MeshLambertMaterial({ map })
  const pane = new T.MeshPhongMaterial({ shininess: 64, specular: 0x75879a })
  const lit = new T.MeshLambertMaterial()
  // Project the existing concrete detail in metres, including end walls and eaves.
  const plaster = new T.MeshLambertMaterial({ map: aggregate })
  plaster.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <uv_vertex>',
      `
      #include <uv_vertex>
      #ifdef USE_MAP
      vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
      vec3 axis=abs(normalize(mat3(instanceMatrix)*normal));
      vMapUv=(axis.y>.65?p.xz:vec2(axis.x>axis.z?p.z:p.x,p.y))*.24;
      #endif
    `,
    )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #ifdef USE_MAP
        float grain=texture2D(map,vMapUv).r;
        float stain=texture2D(map,vMapUv*.32).r;
        diffuseColor.rgb*=.765+.24*smoothstep(.02,.47,grain)+.145*smoothstep(.085,.316,stain);
      #endif
    `,
    )
  }
  const asphalt = new T.MeshLambertMaterial({ map: aggregate })
  // Light footprints use the same staggered lamp stations as the fixtures.
  const streetLamps = [north, south].flatMap((r) =>
    r.trees.map((t, i) => station(r, (i % 2 ? -1 : 1) * (r.half - 0.57), t)),
  )
  for (const [name, m] of Object.entries({ pane, lit, paving, asphalt })) {
    m.customProgramCacheKey = () => 'r14-' + name
    m.onBeforeCompile = (s) => {
      s.uniforms.dusk = u.night
      let code = 'outgoingLight+=diffuseColor.rgb*(.35+2.4*dusk);'
      const vary = 'varying vec2 shopUV; varying vec3 shopOrigin;\n'
      s.vertexShader =
        vary +
        s.vertexShader.replace(
          '#include <uv_vertex>',
          `
        #include <uv_vertex>
        shopUV=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
        shopOrigin=instanceMatrix[3].xyz;
        #ifdef USE_MAP
          vMapUv=(instanceMatrix*vec4(position,1.)).xz*.38;
        #endif`,
        )
      let prefix = vary + 'uniform float dusk;\n'
      if (m === pane) code = shopGlass
      if (m === asphalt && aggregate) {
        s.fragmentShader = s.fragmentShader.replace(
          '#include <map_fragment>',
          `
          float gritFine=texture2D(map,vMapUv).r;
          float repair=texture2D(map,vMapUv*.12).r;
          float tracks=abs(abs(mod(abs(shopUV.x)-1.25,4.)-2.)-.80);
          diffuseColor.rgb*=.69+.41*smoothstep(.06,.42,gritFine)+.27*smoothstep(.08,.38,repair);
          diffuseColor.rgb*=.89+.11*smoothstep(.08,.52,tracks);
        `,
        )
      }
      if (m === paving || m === asphalt) {
        s.uniforms.streetLamps = { value: streetLamps.map((p) => new T.Vector2(...p)) }
        prefix += 'uniform vec2 streetLamps[' + streetLamps.length + '];\n'
        code = `
       vec2 p=(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz).xz;
       float grit=fract(sin(dot(floor(p*480.),vec2(1.89,3.717)))*429.);
       outgoingLight*=.95+.10*grit;
       if(dusk>.001){
        float litRoad=.054;
        for(int i=0;i<${streetLamps.length};i++){
          vec2 d=streetLamps[i]-p;
          float t=max(0.,1.-.006*dot(d,d));
          litRoad+=.79*t*t*t;
        }
        outgoingLight+=dusk*litRoad*diffuseColor.rgb*vec3(1.,.72,.44);
       }`
      }
      s.fragmentShader =
        prefix + s.fragmentShader.replace('#include <opaque_fragment>', code + '\n#include <opaque_fragment>')
    }
  }
  return { pane, lit, paving, asphalt, plaster }
}
// All shop names and compact traffic signs share one small canvas.
function signs(scene, u) {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const g = c.getContext('2d'),
    position = [],
    uv = [],
    index = []
  let n = 0
  function label(x, y, z, yaw, w, h, text, bg, fg = '#fff9e6') {
    const a = (n % 2) * 512,
      b = Math.floor(n / 2) * 80
    g.fillStyle = bg
    g.fillRect(a, b, 512, 80)
    g.fillStyle = fg
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'bold 55px Arial'
    g.save()
    g.translate(a + 256, b + 41)
    g.scale(Math.min(472 / g.measureText(text).width, (6.9 * h) / w), 1)
    g.fillText(text, 0, 0)
    g.restore()
    for (let i = 0; i < 4; i++) {
      const p = ((i % 2) - 0.5) * w
      position.push(x + p * Math.cos(yaw), y + (i < 2 ? -0.5 : 0.5) * h, z - p * Math.sin(yaw))
      uv.push((a + 4 + 504 * (i % 2)) / 1024, 1 - (b + (i < 2 ? 76 : 4)) / 1024)
    }
    index.push(...[0, 1, 2, 2, 1, 3].map((i) => 4 * n + i))
    n++
  }
  function finish() {
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(position, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(index)
    geo.computeVertexNormals()
    const mat = new T.MeshLambertMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: 0xffffff,
      emissiveIntensity: 0.27,
    })
    mat.onBeforeCompile = (s) => {
      s.uniforms.dusk = u.night
      s.fragmentShader =
        'uniform float dusk;\n' +
        s.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.+2.*dusk;',
        )
    }
    scene.add(new T.Mesh(geo, mat))
  }
  return { label, finish }
}
function street(scene, r, k) {
  const { frame, block: B, put, palm, plant, flush, pole, paving, lit } = k
  const W = r.half
  frame(r.start[0], 0, r.start[1], r.yaw)
  // A station break is shared by every band, including the kerb returns.
  function band(d, a, b, w, h, top, col, mat) {
    const [x, y] = section(r, a),
      [X, Y] = section(r, b)
    B(d + (x + X) / 2, (y + Y - h) / 2 + top, (a + b) / 2, w, h, b - a, col, 0, mat, 0, 0, [X - x, Y - y])
  }
  const starts = r.knots.map((p) => p[0]),
    lo = starts[0],
    hi = starts.at(-1)
  const cuts = [
    ...new Set([
      ...starts,
      ...r.crossings.flatMap((t) => [t - 5, t - 2.2, t + 2.2, t + 5]),
      ...(r === south ? [110, 193, 208, 258] : []),
    ]),
  ].sort((a, b) => a - b)
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i],
      t = (a + b) / 2
    const cross = r.crossings.some((q) => Math.abs(q - t) < 2.2)
    const split = median(r, t)
    band(0, a, b, 2 * W, 1, -0.16, 0x555457, k.asphalt)
    if (split) band(0, a, b, 2.27, 0.113, -0.055, 0x809342)
    for (const side of [-1, 1]) {
      const drive = side < 0 && r === south && ((t >= 98 && t < 110) || (t >= 193 && t < 208))
      const back = drive ? 9 : 6
      band(
        side * (W + back / 2),
        a,
        b,
        back,
        0.92,
        drive ? -0.082 : cross ? -0.15 : 0,
        drive ? 0x827e78 : 0xc48269,
        drive ? k.asphalt : paving,
      )
      if (!drive && !cross) band(side * W, a, b, 0.21, 0.19, 0.012, 0xf0bb74)
      if (cross) band(side * (W + 4.1), a, b, 4, 0.159, 0, 0xe1ad77, paving)
      if (split) band(side * 1.22, a, b, 0.18, 0.16, -0.009, 0xcbb08a)
      if (!cross) {
        band(side * (W - 0.31), a, b, 0.108, 0.009, -0.148, white)
        band(side * (split ? 1.45 : 0.17), a, b, 0.122, 0.009, -0.148, gold)
      }
    }
  }
  if (r === south) B(-12.32, 3.86, 77, 5.53, 0.8, 2, 0xc48269, 0, paving)
  // Painted arrows on the approaches face the direction of travel.
  for (const t of r.crossings) {
    for (const side of [-1, 1]) {
      const a = t + side * 8
      if (a - 1.62 < lo || a + 1.62 > hi) continue
      const [off, h, m] = section(r, a)
      const x = off + side * W * 0.78,
        angle = Math.atan(m) + (side > 0 ? pi : 0)
      band(side * W * 0.78, a - 1.13, a + 1.13, 0.19, 0.012, -0.141, white)
      for (const j of [-1, 1]) {
        const z = a - side * 0.68
        B(
          x - side * 0.68 * m + j * 0.24,
          section(r, z)[1] - 0.146,
          z,
          0.168,
          0.015,
          1.05,
          white,
          angle - j * 0.49,
          undefined,
          side * (section(r, a + 1)[1] - h),
        )
      }
    }
    for (let d = -W + 0.6; d < W; d += 1.04) band(d, t - 1.8, t + 1.8, 0.51, 0.013, -0.145, white)
    for (const side of [-1, 1])
      band(side * W * 0.515, t + side * 3.2 - 0.19, t + side * 3.2 + 0.19, W * 0.87, 0.013, -0.145, white)
  }
  for (let t = lo + 2; t < hi - 3; t += 5.7)
    if (r.crossings.every((q) => Math.abs(q - t) > 5.2))
      for (const s of [-1, 1]) band(s * W * 0.562, t - 1.25, t + 1.25, 0.112, 0.011, -0.146, white)
  for (const [i, t] of r.trees.entries()) {
    const [off, h, slope] = section(r, t)
    for (const s of [-1, 1]) {
      const x = off + s * (W + 1.05)
      if ((i + (s > 0 ? 1 : 0)) % 2) {
        B(x, h + 0.075, t, 1.45, 0.19, 1.81, 0x897b5d, Math.atan(slope))
        palm(x, t, 6.8 + 1.2 * Math.sin(t), 0.86, false, h - 0.37, true, 1, false, 1, 1, 0.2)
        for (let j = -1; j <= 1; j++) plant(x, h + 0.15, t + j * 0.57, 0.51, 0.65, j, 0x87a134)
      } else {
        put(pole, x, h + 3.5, t, 0.081, 7, 0.081, iron)
        put(pole, x, h + 0.49, t, 0.164, 1, 0.164, iron)
        B(x - s * 0.81, h + 6.97, t, 1.78, 0.081, 0.09, iron)
        B(x - s * 1.62, h + 7.04, t, 1, 0.21, 0.51, iron)
        B(x - s * 1.62, h + 6.917, t, 0.87, 0.05, 0.42, 0xffdfab, 0, lit)
        B(x + s * 0.56, h + 4.7, t, 0.93, 2.02, 0.056, i % 3 ? 0x017c87 : 0xbc492d)
        B(x + s * 0.56, h + 5.63, t, 1, 0.08, 0.08, cream)
        for (let j = -1; j <= 1; j++) B(x + s * 0.56, h + 4.2 + j * 0.15, t, 0.66, 0.064, 0.078, cream)
        B(x + s * 0.56, h + 5.02, t, 0.4, 0.42, 0.064, 0xebad45, 0, undefined, 0, 0.785)
      }
      const d = s * (W - 0.68)
      band(d, t + 1, t + 1.84, 0.47, 0.012, -0.144, iron)
      for (let j = 0; j < 6; j++)
        band(d, t + 1.03 + j * 0.14, t + 1.075 + j * 0.14, 0.44, 0.014, -0.14, 0x939598)
    }
    if (median(r, t))
      for (let j = -1; j <= 1; j++) plant(off + j * slope, h - 0.07, t + j, 0.85, 0.77, i + j, 0x6d8c39)
  }
  flush(scene, true)
}

// In each shop frame, +Z faces the street. The road-facing elevation is
// located independently from its rear service volume.
function buildings(scene, k) {
  const { frame, put, palm, plant, flush, pole, pane, lit, label } = k
  const B = (x, y, z, w, h, d, color, yaw, mat = k.plaster, ...angles) =>
    k.block(x, y, z, w, h, d, color, yaw, mat, ...angles)
  const dark = 0x342820,
    stone = 0xc7aa86
  let sign
  function lot(r, d, t, turn = 0) {
    const [, y, slope] = section(r, t),
      [x, z] = station(r, d, t)
    const angle = r.yaw + Math.atan(slope) - (Math.sign(d) * pi) / 2 + turn
    frame(x, y, z, angle)
    const c = Math.cos(angle),
      s = Math.sin(angle)
    sign = (a, b, q, w, h, ...rest) =>
      label(x + a * c + q * s, b + y, z - a * s + q * c, angle, w, h, ...rest)
  }
  function facade(w, h, depth, color, top = true) {
    B(0, h / 2 - 2, -depth / 2, w, h + 4, depth, color)
    B(0, h - 0.21, -depth / 2, w + 0.45, 0.42, depth + 0.8, cream)
    if (top) {
      B(0, h + 0.7, -depth * 0.65, w * 0.45, 1.41, depth * 0.36, 0xbbafa0)
      for (let i = -1; i <= 1; i++) B(i * w * 0.14, h + 1.49, -depth * 0.65, w * 0.1, 0.19, 1.6, 0x827973)
    }
    B(0, -1.61, 1.92, w, 3.21, 3.85, stone)
    B(0, -1.75, 3.26, w + 0.02, 2.71, 7.03, 0x997f68)
  }
  function glass(x, y, z, w, h, n) {
    for (let i = 0; i < n; i++) {
      const a = x - w / 2 + (w * (i + 0.5)) / n
      B(a, y + h / 2, z, w / n - 0.035, h, 0.12, [0x2e4148, 0x425058, 0x202d34, 0x453f39][i % 4], 0, pane)
      B(a - w / n / 2, y + h / 2, z + 0.084, 0.075, h, 0.111, iron)
      B(a, y + 0.8 * h, z + 0.085, w / n, 0.061, 0.086, iron)
      if (i === Math.floor(n / 2) || i === Math.floor(n / 2) - 1)
        B(a, y + 1.05, z + 0.144, 0.063, 0.64, 0.097, cream)
    }
    B(x, y + h, z + 0.06, w, 0.126, 0.22, iron)
  }
  function arcade(w, h, n, color, canopy) {
    facade(w, h, 15, color)
    glass(0, 0.04, 0.062, w - 0.23, 3.55, n * 3)
    glass(0, 5.1, 0.06, w - 0.48, 2.78, n * 2)
    B(0, 4.14, 1.31, w + 0.3, 0.4, 3.03, canopy)
    B(0, 4.42, 1.56, w + 0.54, 0.14, 3.31, cream)
    B(0, 3.78, 1.22, w, 0.15, 2.56, iron)
    B(0, h - 0.81, 0.36, w, 0.19, 1.01, stone)
    for (const side of [-1, 1]) {
      B(side * (w * 0.5 - 0.52), 0.32, 2.38, 1.55, 0.82, 1.41, 0xb59e84)
      plant(side * (w * 0.5 - 0.52), 0.62, 2.39, 1.01, 1.72, side)
    }
    for (let i = 0; i <= n; i++) {
      const a = -w / 2 + (w * i) / n
      B(a, 2, 2.29, 0.48, 4, 0.51, color)
      B(a, 1, 2.29, 0.54, 2, 0.57, stone)
      B(a, 6.72, 0.31, 0.41, 4.9, 0.59, color)
      if (i < n) B(a + w / n / 2, 3.93, 1.86, 0.61, 0.05, 0.32, 0xffdd9c, 0, lit)
    }
  }
  // On the seaward side the stepped hotel presents its END to the road.
  // Wrap the exposed blank returns with stone ribs and a lower glazed arcade.
  lot(north, -15.05, -29)
  B(0, 2.69, -1.19, 26, 5.53, 2.38, stone)
  glass(0, 0.18, 0.09, 25.12, 4.07, 16)
  B(0, 4.68, 1.13, 26.34, 0.33, 2.71, dark)
  for (let i = -4; i <= 4; i++) {
    B(3.09 * i, 2.33, 0.37, 0.34, 4.71, 0.63, cream)
    B(3.09 * i, 4.43, 1.3, 0.42, 0.16, 0.32, 0xfcd89a, 0, lit)
  }
  for (let j = 0; j < 5; j++) B(0, 4.84 + j * 0.186, 0.19, 26.48, 0.088, 0.31, 0x745439)
  for (let j = 0; j < 2; j++) {
    const a = j ? 6.21 : -5.89
    B(a, 22.4, -2.5, 9.62, 33, 4.55, 0xeadfc5)
    for (let i = 0; i < 10; i++) {
      B(a, 7.42 + i * 3.14, -0.17, 7.77, 2.26, 0.17, 0x334457)
      B(a, 6.3 + i * 3.14, 0.21, 9.9, 0.28, 1.51, cream)
    }
    for (let i = -2; i <= 2; i++) B(a + i * 2.01, 21.71, 0.2, 0.237, 32.24, 0.89, cream)
  }
  flush(scene, true)
  // JP Superstore: two stone flights, a low landing and the projecting
  // louvred gallery above the three stone piers.
  lot(north, 19.5, -33)
  facade(20.7, 10.9, 19, 0xe2c893)
  glass(0, 1.52, 0.11, 16, 4.09, 12)
  B(0, 6, 0.76, 18.1, 0.59, 2.73, dark)
  B(0, 8.39, 0.52, 17.15, 4.13, 0.81, iron)
  for (let j = 0; j < 11; j++) B(0, 6.44 + j * 0.363, 1.19, 17, 0.084, 0.42, 0x987c60, 0, undefined, -0.14)
  for (let j = -4; j <= 4; j++) {
    B(j * 2.07, 8.26, 1.54, 0.113, 4.11, 0.16, dark)
    B(j * 2.07, 8.26, 1.634, 0.056, 4.14, 0.045, 0xa69379)
  }
  for (let j = 0; j < 3; j++) B(0, 6.36 + j * 1.86, 1.51, 17.26, 0.072, 0.22, 0x907863)
  for (const i of [-1, 0, 1]) {
    B(8 * i, 2.85, 1, 0.85, 5.75, 1.34, stone)
    for (let j = 0; j < 24; j++)
      B(
        8 * i,
        0.12 + j * 0.236,
        1.69,
        0.84,
        0.226,
        0.072,
        [0xab927a, 0xcdbba4, 0xc4a48a][(i + j * 7 + 3) % 3],
      )
    B(8 * i, 10.67, 1.24, 0.2, 0.49, 1.94, dark)
  }
  B(0, 10.58, 0.81, 18.6, 0.28, 3.37, dark)
  B(0, 8.14, 1.74, 2.46, 3.19, 0.19, 0xd44813)
  sign(0, 8.45, 1.853, 2.33, 2.12, 'JP', '#cf4811')
  sign(0, 6.98, 1.86, 2.36, 0.58, 'SUPERSTORE', '#cf4811')
  for (const side of [-1, 1]) {
    for (let j = 0; j < 9; j++)
      B(side * 4, 0.084 * (9 - j), 0.41 + j * 0.429, 7.11, 0.168 * (9 - j), 0.461, 0xbdb6a8)
    for (const x of [side * 0.56, side * 4, side * 7.45]) {
      B(x, 1.77, 2.11, 0.047, 0.061, 4.24, iron, 0, undefined, 0.377)
      for (let j = 0; j < 3; j++) B(x, 1.93 - 0.647 * j, 0.5 + j * 1.63, 0.051, 1.04, 0.049, iron)
    }
    for (let j = 0; j < 7; j++) B(side * (1 + j), 5.68, 1.35, 0.17, 0.069, 0.17, 0xffe8c9, 0, lit)
    B(side * 9.29, 0.34, 2.31, 1.78, 0.76, 3.17, stone)
    for (let j = 0; j < 3; j++) plant(side * 9.27, 0.71, 1.29 + j, 1.24, 2.37 - 0.38 * j, side + j)
    k.trees.clump(side * 9.27, 0.72, 2.41, 1.19, 1.23, side)
    // Recessed vestibule, projecting lintel and dark sliding-door rails.
    B(4.04 * side, 5.17, 0.35, 7.13, 0.86, 0.49, 0x221f1b)
    for (let j = -1; j <= 1; j++) B(4.04 * side + 1.36 * j, 3.09, 0.38, 0.108, 3.17, 0.164, iron)
    B(4.04 * side, 4.66, 0.42, 3.14, 0.13, 0.24, iron)
    for (let j = 0; j < 9; j++)
      B(side * 4, 1.503 - j * 0.168, 0.647 + j * 0.429, 7.11, 0.028, 0.043, 0xe8e1cd)
  }
  B(0, 0.68, 2.17, 0.86, 1.36, 3.89, stone)
  for (let j = 0; j < 4; j++) plant(0, 1.3, 1.05 + 0.79 * j, 0.59, 0.72, j)
  lot(north, 19.6, -54)
  arcade(21, 9.86, 4, 0xd9a272, dark)
  B(2, 5.15, 1.49, 4.79, 11.2, 3.07, 0xbe8553)
  B(2, 10.84, 1.58, 5.38, 0.42, 3.83, dark)
  sign(2, 8.95, 3.07, 2.08, 2.63, 'JP', '#d24519')
  sign(-5, 4.39, 2.87, 9.04, 1.06, 'HONOLULU COFFEE', '#483127')
  lot(north, 20, -18)
  arcade(8.8, 8.51, 2, 0xf1e5cb, 0x61918a)
  sign(0, 4.4, 2.91, 5.24, 1.05, 'little pika’s', '#336763')
  // Covered bus stop with open boarding edge.
  lot(north, 10.79, -38.5)
  for (const i of [-1, 1]) B(i * 2.73, 1.53, 0, 0.123, 3.13, 0.129, iron)
  B(0, 3.04, 0.18, 6.03, 0.18, 1.98, iron)
  B(0, 2.79, 1.08, 5.93, 0.44, 0.12, 0xbe4d33)
  sign(0, 2.8, 1.151, 4.75, 0.43, 'TUMON   •   BUS STOP', '#a53222')
  B(0, 0.47, 0.27, 4.41, 0.15, 0.62, stone)
  for (const a of [-1, 1]) B(a * 1.73, 0.21, 0.27, 0.18, 0.46, 0.54, iron)
  B(2.19, 1.53, 0, 0.76, 1.28, 0.16, cream)
  for (let i = 0; i < 6; i++) B(2.19, 1.19 + i * 0.123, 0.09, 0.58, 0.034, 0.02, iron)
  flush(scene, true)
  // Meskla Dos (Lower Tumon). Slim tower, glazed upper window and dark awning.
  lot(north, 22, -116)
  arcade(23, 7.95, 5, 0xe5d0ac, 0x935044)
  B(0, 4.28, 2.42, 5.68, 9.66, 4.81, cream)
  B(0, 8.97, 2.57, 6.78, 0.39, 6.35, white)
  B(0, 9.53, 2.64, 4.55, 0.88, 3.6, white)
  for (let j = -5; j <= 5; j++) B(j * 0.6, 9.221, 2.57, 0.061, 0.13, 6.37, 0x8f7867)
  for (let j = 0; j < 4; j++) B(0, 0.062 * (4 - j), 5.16 + j * 0.41, 4, 0.123 * (4 - j), 0.47, 0xbd8b64)
  glass(0, 5.62, 4.91, 2.68, 2.41, 5)
  glass(0, 0.06, 4.91, 3.6, 3.12, 4)
  for (let j = 0; j < 6; j++) B(0, 5.79 + j * 0.396, 5.08, 2.7, 0.047, 0.052, 0x729399)
  for (let j = -4; j <= 4; j++) B(j * 0.33, 6.81, 5.08, 0.047, 2.48, 0.06, 0x708486)
  B(0, 5.53, 5.02, 3.22, 0.19, 0.56, white)
  B(0, 4.54, 4.93, 2.41, 1.92, 0.19, 0x462926)
  sign(0, 4.8, 5.04, 2.21, 1.16, 'Dos', '#61282a')
  for (let j = -6; j <= 6; j++) {
    const a = j * 0.182
    B(
      1.51 * Math.sin(a),
      7.65 + 0.93 * Math.cos(a),
      5.01,
      0.38,
      0.14,
      0.34,
      white,
      0,
      undefined,
      0,
      -a * 0.68,
    )
  }
  for (let j = 0; j < 13; j++) {
    const a = (j - 6) * 0.151
    B(
      Math.sin(a) * 3.01,
      2.24 + 1.94 * Math.cos(a),
      5.98,
      0.49,
      0.109,
      2.56,
      0x1c2330,
      0,
      undefined,
      0,
      -a * 0.69,
    )
    B(Math.sin(a) * 3.01, 2.01 + 1.94 * Math.cos(a), 7.21, 0.47, 0.49, 0.112, 0x1e2532)
  }
  sign(0, 3.67, 7.28, 1.33, 0.71, 'Dos', '#1c2330')
  for (const side of [-1, 1]) {
    B(3.93 * side, 0.11, 4.84, 1.81, 0.7, 2.54, stone)
    k.trees.clump(3.96 * side, 0.44, 4.84, 1.37, 1.34, side)
  }

  for (const a of [-1, 1]) {
    B(a * 2.27, 1.5, 6.89, 0.097, 3.22, 0.097, iron)
  }
  for (const [t, w] of [
    [-88, 18],
    [-135, 15],
    [-157, 13],
  ]) {
    lot(north, 21, t)
    arcade(w, 8.78, 4, t === -88 ? 0xcd8366 : cream, dark)
  }
  flush(scene, true)
  // The DFS arcade steps back behind the Dusit drive opening.
  lot(south, 17.85, 98)
  arcade(38, 10.78, 6, cream, iron)
  B(0, 6.02, 0.62, 12.58, 12.75, 1.06, 0x322d2b)
  glass(0, 0.06, 1.23, 11.56, 7.75, 8)
  sign(0, 10.07, 1.19, 9.89, 1.24, 'T GALLERIA   |   DFS', '#312d2b')
  for (const x of [-7.03, 7.03])
    for (let j = 0; j < 4; j++) B(x + j * 0.2, 6.23, 0.81, 0.112, 12.51, 1.29, stone)
  lot(south, 19.4, 134)
  arcade(29, 8.85, 5, 0xf0d5a4, 0xb98453)
  for (let j = 0; j < 5; j++)
    B(j * 5.76 - 11.52, 3.52, 2.6, 4.7, 0.35, 1.56, j % 2 ? 0x475249 : 0x93322a, 0, undefined, 0.24)
  lot(south, 18.9, 177)
  arcade(28, 9.6, 4, 0xd3c4ac, dark)
  lot(south, 22, 221)
  arcade(24, 8.7, 4, 0xd0b48d, 0x8d4533)
  // Hyatt frontage. Retain the low cream wall, shallow pediment and layered beds.
  lot(south, -17.65, 200)
  B(0, 0.68, -0.28, 14, 1.48, 0.77, 0xd0bea2)
  B(0, -0.65, -2.07, 16, 1.36, 8.4, 0x697336)
  B(0, -0.179, 2.187, 16, 0.51, 0.182, stone)
  B(0, 1.14, 0.11, 6.64, 2.34, 0.58, cream)
  for (const side of [-1, 1]) {
    B(side * 1.71, 2.63, 0.12, 3.68, 0.17, 0.86, 0xb59b7e, 0, undefined, 0, -0.23 * side)
    for (let j = 0; j < 18; j++) B(side * (j + 0.5) * 0.182, 2.23, 0.09, 0.184, 1.52 - 0.083 * j, 0.59, cream)
    B(side * 5.16, 1.43, -0.21, 3.93, 0.155, 0.98, stone)
  }
  sign(0.67, 1.72, 0.415, 4.31, 0.75, 'H Y A T T', '#f4e6cd', '#504d49')
  sign(0.67, 1.12, 0.415, 4.62, 0.53, 'R E G E N C Y', '#f4e6cd', '#504d49')
  B(-2.24, 1.42, 0.43, 0.92, 0.92, 0.13, 0x60776f, 0, undefined, 0, 0.785)
  for (let i = -10; i <= 10; i++)
    plant(0.69 * i, 0.03, 0.68, 0.79, 0.81 + 0.18 * Math.sin(i), i, i % 2 ? 0x789538 : 0x99ad5a)
  for (let i = -4; i <= 4; i++) {
    k.trees.clump(i * 1.67, 0.055, 1.5, 1.55, 0.51 + 0.21 * Math.cos(i * 3), i)
    if (i % 2) k.trees.clump(i * 1.38, 1.12, -3.1, 3.23, 4.5 + i * 0.36, i)
  }
  for (let i = -2; i <= 2; i++) {
    palm(i * 2.63, -2.1, 7 + 1.32 * Math.cos(i * 4), 1, false, -0.78, true)
    plant(i * 2.41, -0.19, -1.75, 1.94, 2.42, i, 0x475d29)
    for (let j = 0; j < 4; j++) k.bush(i * 2.74 + Math.sin(j * 4), 0.05, -1.75 + Math.cos(j * 4), 6.8, j)
  }
  flush(scene, true)
  // Open-sided Park Arcade, street floor food counters below the pub.
  lot(south, 20.62, 277)
  facade(26, 9.38, 16, cream)
  glass(0, 0, 0.19, 25.6, 3.17, 15)
  glass(0, 4.1, 0.19, 25.6, 3.81, 12)
  for (const y of [3.7, 8.32]) {
    B(0, y, 2.26, 26.4, 0.41, 4.86, cream)
    for (let j = -3; j <= 3; j++) B(3.99 * j, y - 0.32, 2.29, 0.63, 0.11, 0.39, 0xffe5b3, 0, lit)
  }
  for (let i = -3; i <= 3; i++) {
    B(i * 4.25, 4, 4.15, 0.58, 8.47, 0.62, cream)
    B(i * 4.25, 0.92, 4.15, 0.66, 1.91, 0.66, 0x94644e)
  }
  for (let j = -36; j <= 36; j++) B(j * 0.35, 4.48, 4.12, 0.042, 1.33, 0.042, iron)
  B(0, 5.11, 4.12, 26, 0.082, 0.084, iron)
  for (const side of [-1, 1]) {
    B(12.93 * side, 6.06, 2.04, 0.55, 4.54, 4.1, cream)
    B(12.8 * side, 1.48, 2.14, 0.16, 2.9, 4.28, cream)
  }
  for (let j = -5; j <= 5; j++) {
    B(j * 2.16, 1.28, 1.54, 1.68, 0.91, 0.39, j % 3 === 0 ? 0xf5ce6b : 0xd8afa5)
    B(j * 2.16, 1.84, 1.57, 1.83, 0.18, 0.44, iron)
    B(j * 2.16, 6.14, 0.91, 1.35, 1.48, 0.23, 0x322c28)
  }
  for (let j = 0; j < 6; j++) {
    B(1 + j * 1.85, 2.61, 4.64, 1.72, 0.57, 0.09, [0xe1b051, 0x6e872f, 0xa64b31][j % 3])
  }
  sign(-6.43, 8.56, 4.75, 10.87, 1.28, 'PARK  ARCADE', '#eee4cf', '#45464a')
  sign(4.3, 8.33, 4.78, 8.31, 1.49, 'SHAMROCKS   PUB', '#253443')
  sign(5.94, 3.73, 4.76, 11.97, 1.57, 'THAI Noodle Cuisine', '#c24433')
  sign(-4.01, 3.73, 4.76, 7.12, 1.44, 'Onigiri Seven', '#477148')
  for (const x of [-6, 0, 6]) {
    B(x, 9.89, 4, 0.073, 2.76, 0.073, iron)
    for (let j = 0; j < 3; j++)
      B(x + 0.24 + 0.48 * j, 10.57, 4, 0.49, 0.92, 0.052, [0x167644, white, 0xe37836][j])
  }
  flush(scene, true)
  // Frame the south fork with broadleaf crowns at street scale.
  for (const t of [247, 252, 257, 296, 300]) {
    lot(south, 19.5, t)
    const h = 2.7 + Math.sin(t) * 0.56
    put(pole, 0, h * 0.5 - 0.6, 0, 0.18, h + 1.2, 0.18, 0x64513a)
    k.trees.clump(0, h - 1, 0, 3.65, 3.7, t)
    k.trees.clump(1.1, h - 0.85, 0.42, 2.8, 2.7, t + 1)
    k.trees.clump(-0.9, -0.6, 0.15, 2.6, 2.1, t - 0.3)
  }
  flush(scene, true)
  // On the approach to the mall the downhill pavement meets the driveway
  // below the canopy. This short strip closes the old end of the walk.
  for (const [t, d] of [
    [-47, 19],
    [-67, 18],
    [-84, 19],
    [-103, 19],
    [-130, 20],
    [-150, 20],
    [126, 18],
    [166, 18],
    [186, 17],
    [222, 18],
    [246, 18],
    [277, 17],
  ]) {
    const r = t < 0 ? north : south
    lot(r, -d, t)
    B(0, -0.73, 0, 18, 1.57, 5.23, 0x657637)
    for (const j of [-1, 0, 1]) {
      palm(j * 6, 0.46, 5.92 + 1.94 * Math.cos(t + j), 0.83, false, -0.37, true)
      for (let i = -1; i <= 1; i++)
        plant(j * 6 + i * 1.77, 0.11, 1.09, 1.13, 0.97 + 0.51 * Math.sin(i + t), t + i, 0x6a8539)
    }
  }
  flush(scene, true)
  // A small bus shelter on the DFS side, opposite the pedestrian pergola.
  lot(south, 12.8, 52)
  for (const side of [-1, 1]) {
    B(side * 3, 1.43, 0, 0.126, 2.94, 0.17, iron)
    B(side * 2.1, 0.243, 0.15, 0.11, 0.48, 0.42, iron)
  }
  B(0, 0.49, 0.15, 4.71, 0.1, 0.48, stone)
  B(0, 2.97, 0.14, 6.6, 0.16, 1.72, iron)
  B(0, 2.79, 0.921, 6.38, 0.4, 0.183, 0xa43426)
  sign(0, 2.8, 1.033, 5.54, 0.4, 'TUMON   •   BUS STOP', '#9d3526')
  for (const t of [16, 39, 65]) {
    lot(south, 14.55, t)
    for (let i = -1; i <= 1; i++) {
      B(i * 2.73, 2.13, 0.23, 2.69, 4.21, 0.19, 0x222b35, 0, pane)
      B(i * 2.73, 4.52, 0.32, 2.76, 0.23, 1.17, stone)
      B(i * 2.73, 4.371, 0.63, 0.78, 0.06, 0.18, 0xffddb9, 0, lit)
    }
  }
  flush(scene, true)
}
