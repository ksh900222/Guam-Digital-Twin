import { drivewayCanopy, pickupSideDoor, entrancePrint } from './drive-fixtures.js'
import { stairPlan, furnishBridge, galleryPost } from './skywalk.js'
import { road, walk } from './drive-paving.js'
import * as T from './three.module.min.js'
import { pavingMap } from './mobile-detail.js'
import { traffic } from './traffic.js'
import { bay, bayAngle } from './drive-path.js'
const { sin, cos, PI } = Math

// Match the hotel court finish in the driveway's own metre grid. The
// aggregate and seams continue under the beams, independent of camera pose.
function courtMaterial(night) {
  const map = pavingMap('street')
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mat = new T.MeshStandardMaterial({ map, roughness: .86, bumpMap: map, bumpScale: .004 })
  mat.onBeforeCompile = shader => {
    shader.uniforms.dusk = night
    shader.vertexShader = 'varying vec2 court;\n' + shader.vertexShader.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      court = position.xz;
      vMapUv = vBumpMapUv = court * .43;`)
    shader.fragmentShader = 'varying vec2 court; uniform float dusk;\n' +
      shader.fragmentShader.replace('#include <map_fragment>', `
        #include <map_fragment>
        float grain = dot(diffuseColor.rgb,vec3(.3,.6,.1));
        vec2 q = court - vec2(-35.4,2.16);
        vec2 seam = abs(fract(q / 3.6 + .5) - .5) * 3.6;
        vec2 w = max(fwidth(q), vec2(.001));
        vec2 cut = 1. - smoothstep(vec2(.008), .008 + w, seam);
        float joint = max(cut.x * min(.023/w.x,1.), cut.y * min(.023/w.y,1.));
        float tyre = abs(abs(q.y) - .97);
        float tone = .68 + .47*grain - .31*joint - .052*exp(-3.*tyre*tyre);
        vec2 lamp = vec2(q.x+clamp(round(-q.x/1.22),0.,16.)*1.22, abs(q.y)-2.04);
        float pool = 1. / (1. + .61*dot(lamp,lamp));
        diffuseColor.rgb = mix(vec3(.49,.46,.42),vec3(.42,.346,.295),smoothstep(-57.,-48.,court.x))*tone;
        // Daylight from the court fades into the covered lane.
        float sky = smoothstep(40.,57.,-court.x) * (1.-smoothstep(73.,90.,-court.x));
        float grazing = pow(1.-abs(normalize(vViewPosition).y),3.);
        float reflected = exp(-.23*q.y*q.y)*(.37+grain)*grazing;
        float edge = smoothstep(1.,3.8,abs(q.y));
        totalEmissiveRadiance += (1.-dusk)*sky*diffuseColor.rgb*(.53+.92*reflected-.25*edge);
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1.,.68,.42) *
          ((.072 + .54*dusk)*pool + .028*(1.-dusk));`)
  }
  return mat
}

// Shared by the fixed reference cameras and the optional full hotel tour.
// Build in the original survey frame, then place the entire site as one rigid group.
export async function buildExterior(scene, detail) {
  const tex = async (file) => {
    const t = await new T.TextureLoader().loadAsync('assets/' + file + '.jpg')
    t.colorSpace = T.SRGBColorSpace
    return t
  }
  const [sky, paving] = await Promise.all([tex('m-kloofendal_48d_partly_cloudy_puresky'), tex(detail?.paving || 'gravel_concrete_02')])
  sky.mapping = T.EquirectangularReflectionMapping
  paving.wrapS = paving.wrapT = T.RepeatWrapping
  paving.repeat.set(48, 48)
  const ground = new T.Mesh(
    new T.PlaneGeometry(440, 440),
    new T.MeshStandardMaterial({ map: paving, color: 0xa0aec4, roughness: 0.72 }),
  )
  ground.rotation.x = -PI / 2
  ground.receiveShadow = true
  scene.add(ground)
  const base = new T.MeshStandardMaterial({ roughness: 0.78 })
  const glass = new T.MeshPhongMaterial({ envMap: sky, reflectivity: 0.32, combine: T.MixOperation })
  // The street panes reflect less sky than the glazed link behind them.
  const streetGlass = glass.clone()
  streetGlass.reflectivity = 0.19
  const lamp = new T.MeshBasicMaterial({ color: 0xffe3a2 })
  const metal = new T.MeshStandardMaterial({ metalness: .36, roughness: .32 })
  const soffit = new T.MeshStandardMaterial({ roughness: .82, emissive: 0x24190f })
  if (detail) soffit.onBeforeCompile = shader => {
    shader.uniforms.dusk = detail.night
    shader.fragmentShader = 'uniform float dusk;\n' + shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      totalEmissiveRadiance += dusk * vec3(.22,.115,.054);`)
  }
  const white = 0xe9e5dc,
    ink = 0x282d34,
    wood = 0x78503a,
    stone = 0xc5b7a4,
    blue = 0x284257
  const cube = new T.BoxGeometry(),
    tube = new T.CylinderGeometry(1, 1, 1, 24),
    leaf = new T.IcosahedronGeometry(1, 1)
  let layer = 0
  const batches = [],
    levels = [new T.Group(), new T.Group(), new T.Group()]
  scene.add(...levels)
  function put(g, x, y, z, w, h, d, color, a = 0, m = base, tilt = 0) {
    if(detail?.barriers && layer===0 && !tilt && typeof a==='number' &&
       y-h/2<1.68 && y+h/2>.48 && (g===cube || g===tube)){
      if(g===cube)detail.barriers.add(x,z,w,d,a)
      else detail.barriers.add(x,z,2*w,2*d)
    }
    // Keep the survey crown positions and random sequence intact. Use
    // the hotel's leaf clusters in place of the solid planting volumes.
    if (detail && g === leaf && w > .6 && h > .2) {
      g = detail.crown
      m = detail.foliage
      color = 0x89ae53
    }
    if (detail && m === base && g === cube && w > 0.35 && h > 0.35) {
      if (color === stone || color === white) m = detail.masonry
      else if (color === wood) m = detail.timber
    }
    let batch = batches.find((b) => b.layer === layer && b.g === g && b.m === m)
    if (!batch) {
      batch = { layer, g, m, list: [] }
      batches.push(batch)
    }
    const rot = new T.Quaternion().setFromEuler(new T.Euler(0, a, tilt, 'YXZ'))
    batch.list.push([
      new T.Matrix4().compose(new T.Vector3(x, y, z), rot, new T.Vector3(w, h, d)),
      new T.Color(color),
    ])
  }
  const box = (...p) => put(cube, ...p)
  function beam(x, z, X, Z, y, h, w, c, m = base) {
    box((x + X) / 2, y, (z + Z) / 2, Math.hypot(X - x, Z - z), h, w, c, Math.atan2(z - Z, X - x), m)
  }
  function arc(x, z, r, a, b, y, h, w, c, n = 16, m) {
    for (let j = 0; j < n; j++) {
      const t = a + (j * (b - a)) / n,
        v = t + (b - a) / n
      beam(x + r * cos(t), z + r * sin(t), x + r * cos(v), z + r * sin(v), y, h, w, c, m)
    }
  }
  function sign(x, y, z, w, h, a, text, fg = '#192231', bg = '#f6f2e7') {
    const el = document.createElement('canvas')
    el.width = 768
    el.height = 192
    const ctx = el.getContext('2d')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 768, 192)
    ctx.fillStyle = fg
    const restaurant = text === 'SEA GRILL'
    if (restaurant) {
      ctx.fillStyle = '#c3cbd1'
      ctx.fillRect(0, 184, 768, 8)
      ctx.fillStyle = fg
      ctx.shadowColor = '#16243350'
      ctx.shadowOffsetY = 4
      ctx.shadowBlur = 2
    }
    ctx.font = restaurant ? 'bold 156px Georgia' : 'bold 127px Georgia'
    ctx.textAlign = 'center'
    ctx.fillText(text, 384, restaurant ? 149 : 137, 724)
    const t = new T.CanvasTexture(el)
    t.colorSpace = T.SRGBColorSpace
    if (restaurant || w / h > 8) t.anisotropy = 4
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t }))
    mesh.position.set(x, y, z)
    mesh.rotation.y = a
    levels[layer].add(mesh)
  }
  const prints=new Map()
  function graphic(x,y,z,w,h,a,kind){
    if(!prints.has(kind)){
      const map=new T.CanvasTexture(entrancePrint(kind))
      map.colorSpace=T.SRGBColorSpace
      map.anisotropy=4
      prints.set(kind,new T.MeshBasicMaterial({map,alphaTest:.42}))
    }
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),prints.get(kind))
    mesh.position.set(x,y,z)
    mesh.rotation.y=a
    levels[layer].add(mesh)
  }
  const car = detail ? detail.parked(put) : await traffic({ night: { value: 0 } }, put)
  let seed = 513
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  function bush(x, z, h) {
    if (detail) {
      // Preserve all later placement samples, even with a different plant mesh.
      const a = rand() * PI * 2
      for (let i = 1; i < 21; i++) rand()
      const lift = Math.max(.1, h * .18)
      put(detail.crown, x, lift + h * .28, z, h * .71, h * .46, h * .65, 0x699036, a, detail.foliage)
      detail.shrub(put, x, z, h, a)
      return
    }
    for (let j = 0; j < 7; j++)
      put(
        leaf,
        x + (rand() - 0.5) * h,
        0.42 * h,
        z + (rand() - 0.5) * h,
        h * 0.58,
        h * (0.32 + 0.31 * rand()),
        h * 0.52,
        [0x507037, 0x759148, 0x364d32][j % 3],
        j,
      )
  }
  function palm(x, z, h) {
    if (detail) {
      const site = detail.palmSite?.(x, z)
      if (site !== null) put(tube, x, h / 2, z, 0.19, h, 0.19, 0xc2b7aa, 0, site?.trunk ?? detail.bark)
      for (let j = 0; j < 15; j++) {
        // Consume the same samples even outside the connected parcel.
        const length = 2.5 + rand() * 1.4
        const tilt = (rand() - 0.5) * 0.3
        if (site === null) continue
        put(detail.blades[Math.floor(j / 3)], x, h, z, 1.3, length, length,
          j % 2 ? 0x99bf56 : 0xc6da87, j * 2.4, site?.leaves ?? detail.leaf, tilt)
      }
      return
    }
    put(tube, x, h / 2, z, 0.165, h, 0.165, 0x755742)
    for (let j = 0; j < 15; j++) {
      const a = j * 2.4,
        L = 2.5 + rand() * 1.4,
        k = rand() * 2
      for (let i = 0; i < 11; i++) {
        const t = (i + 0.5) / 11,
          b = t * L,
          f = 0.1 + 0.61 * Math.sin(t * PI)
        put(
          leaf,
          x + b * cos(a),
          h + t * (3 - k) - 3.3 * t * t,
          z - b * sin(a),
          0.29,
          0.072,
          f,
          j % 2 ? 0x36572a : 0x597531,
          a,
          base,
          Math.atan((3 - k - 6.6 * t) / L),
        )
      }
    }
  }
  function cone(x, z) {
    detail?.barriers.add(x,z,.42,.42)
    box(x, 0.04, z, 0.4, 0.08, 0.4, ink)
    for (let j = 0; j < 7; j++)
      put(
        tube,
        x,
        0.12 + j * 0.1,
        z,
        0.155 - j * 0.019,
        0.1,
        0.155 - j * 0.019,
        j === 4 || j === 5 ? white : 0xff6324,
      )
  }
  // Shared ground registration in metres, x across Route 14 and z along it.
  function slab(points, baseY, height, color, holes = [], material = base) {
    const ring = (pts) => pts.map(([x, z]) => new T.Vector2(x, -z))
    const shape = new T.Shape(ring(points))
    shape.holes = holes.map((h) => new T.Path(ring(h)))
    const geometry = new T.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false })
    geometry.rotateX(-PI / 2)
    if (material.map) {
      const { position, uv } = geometry.attributes
      for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / 440, position.getZ(i) / 440)
    }
    put(geometry, 0, baseY, 0, 1, 1, 1, color, 0, material)
  }
  const surface = new T.MeshStandardMaterial({ map: paving, roughness: 0.84 })
  const court = detail ? courtMaterial(detail.night) : surface
  function street() {
    for (const [edge, ...holes] of road) slab(edge, -0.04, 0.046, 0x737e89, holes, surface)
    for (const [edge, ...holes] of walk) slab(edge, -0.03, 0.16, 0xd79b7d, holes, surface)
    for (let i = 0; i < 10; i++) {
      const t = (i + 0.5) / 10
      beam(
        -15.32 + 2.12 * t,
        -1.39 + 8.23 * t,
        -12.42 + 2.24 * t,
        -1.96 + 8.5 * t,
        0.021,
        0.018,
        0.34,
        0xbeb8a8,
        surface,
      )
    }
    // The standalone study has its own street beyond the forecourt.
    if (!detail?.connected) {
      // Median follows the two carriageways on either side of the junction.
      const axis = (z) =>
        z < 0 ? 4.18 + 0.0119 * (z + 14) ** 2 : 3.14 + 0.0029 * (z + 1) ** 2 + Math.max(0, z - 29) * 0.27
      for (const [start, end] of [
        [-62, -14],
        [18, 100],
      ]) {
        for (let z = start; z < end; z += 1) {
          beam(axis(z), z, axis(z + 1), z + 1, 0.115, 0.23, 1.68, stone)
          beam(axis(z), z, axis(z + 1), z + 1, 0.241, 0.034, 1.44, 0x496034)
          bush(axis(z), z, 0.95)
          if ((z - start) % 6 < 3)
            for (const k of [-4.16, 4.16]) beam(axis(z) + k, z, axis(z + 1) + k, z + 1, 0.009, 0.01, 0.117, white)
        }
      }
      for (const edge of [
        [
          [-3.65, -14.98],
          [14.48, -13.64],
          [14.25, -8.84],
          [-3.98, -10.45],
        ],
        [
          [-2.65, 15.68],
          [14.72, 11.37],
          [15.79, 16.26],
          [-1.32, 20.47],
        ],
      ])
        slab(edge, 0.007, 0.014, 0xc9937d, [], surface)
      for (let j = 0; j < 30; j++) {
        const z = -14 - j * 1.9,
          x = -4 + 0.0115 * (z + 16) ** 2
        beam(x, z, -4 + 0.0115 * (z + 14.1) ** 2, z - 1.9, 0.1, 0.2, 0.25, stone)
        bush(x - 0.68, z, 0.83)
        const Z = 18 + j * 1.9
        bush(axis(Z) - 6.6, Z, 0.75)
      }
      // Opposite frontage follows the road tangent after the crossing.
      shopRow([33.34, -36.46], [24.06, -9.42], [27.42, 26.23], -1)
      shopRow([27.42, 26.23], [39, 49], [59, 84], -1)
      slab(
        [
          [35, -35],
          [52, -82],
          [98, -81],
          [57, 13],
          [93, 64],
          [59, 84],
          [28, 26],
          [25, -9],
        ],
        0,
        8.8,
        white,
      )
      shopRow([-21.3, -10.9], [-18.3, -35], [-13.2, -36], 1)
      shopRow([-13.2, -36], [-13.1, -47], [-2, -54], 1)
      shopRow([-2, -54], [10, -77], [24, -103], 1)
      for (let j = 0; j < 6; j++) {
        const z = -12 - 11 * j,
          lampX = -5.1 + 0.0115 * (z + 16) ** 2
        put(tube, lampX, 3.5, z, 0.09, 7, 0.09, ink)
        box(lampX, 7, z, 0.12, 0.1, 2.25, ink)
        for (let k of [-1, 1]) put(leaf, lampX, 6.86, z + k, 0.23, 0.35, 0.23, white)
      }
      for (let j = 0; j < 8; j++)
        car(
          j % 3,
          axis(18 + j * 11) + 5.9,
          0.015,
          18 + j * 11,
          j > 1 ? Math.atan(0.4) : 0.09,
          [0xaaaaad, white, 0x23374c][j % 3],
        )
    }
    // Preserve the roof circle and carry the recessed ground glazing
    // up to the high eave so it clears the sightline to the return.
    // The connected scene supplies the detailed entrance and its doors.
    if (!detail?.connected) {
      const cx = -21.78,
        cz = -5.64,
        radius = 5.8,
        innerRadius = radius - 2.6
      for (let i = 0; i < 36; i++) {
        const a = (i * PI) / 18
        const r = innerRadius
        box(cx + (r - 0.18) * cos(a), 4.68, cz + (r - 0.18) * sin(a), 0.16, 9.36, 0.55, 0x334f77, -a, streetGlass)
        box(cx + (r - 0.07) * cos(a), 4.68, cz + (r - 0.07) * sin(a), 0.18, 9.36, 0.09, 0xe3e6ed, -a)
        box(
          cx + (radius - 0.18) * cos(a),
          10.68,
          cz + (radius - 0.18) * sin(a),
          0.16,
          2.64,
          1.02,
          0x314f7a,
          -a,
          streetGlass,
        )
        box(cx + (radius - 0.07) * cos(a), 10.68, cz + (radius - 0.07) * sin(a), 0.18, 2.64, 0.09, 0xe3e6ed, -a)
      }
      put(tube, cx, 0.24, cz, innerRadius, 0.48, innerRadius, 0xd7dbe1)
      put(tube, cx, 4.5, cz, innerRadius, 0.25, innerRadius, 0xd7dbe1)
      for (const y of [9.36, 12]) put(tube, cx, y, cz, radius, 0.32, radius, 0xf9fafb)
    }
    // Mall footprint above the shaded forecourt.
    const mall = [
      [-65.02, -15.48],
      [-71, -26],
      [-76, -26],
      [-79, -35],
      [-116, -32],
      [-120, -41],
      [-80, -95],
      [18, -100],
      [-3, -55],
      [-14, -47],
      [-14, -37],
      [-19, -36],
      [-22, -11],
      [-27, -11.45],
    ]
    // Preserve the upper volume, but let the outside lane pass beneath it.
    layer = 1
    slab(mall, 4.8, 6.6, stone)
    layer = 0
    const setback = [
      [-27, -11.45],
      [-28.5, -20.86],
      [-33, -24.88],
      [-58, -25.64],
      [-65.02, -21.63],
    ]
    slab([...setback, ...mall.slice(1, -1)], 0, 4.8, stone)
    const backWall = new T.MeshStandardMaterial({ emissive: 0x777e80 })
    for (let i = 1; i < setback.length; i++)
      beam(...setback[i - 1], ...setback[i], 2.31, 4.62, 0.28, 0xaab5af, backWall)
    outerDrive()
    for (const z of [-15, -19, -24]) palm(-8, z, 10)
    for (let i = 0; i < 3; i++) {
      const x = -70 - i * 8
      bush(x, -14.7, 2.61)
      palm(x, -16.7, 6.31 + rand() * 2)
    }

    seaGrill()
  }
  // Use the frontage tangent for both the long masonry fascia and the
  // recessed window bays. The first bay splays out from the junction.
  function shopRow(start, bend, end, side) {
    for (const [a, b] of [
      [start, bend],
      [bend, end],
    ]) {
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        length = Math.hypot(dx, dz)
      const yaw = Math.atan2(dx, dz),
        n = Math.round(length / 3.6),
        pitch = length / n
      function panel(t, y, offset, w, h, d, c, m) {
        box(
          a[0] + sin(yaw) * t + side * cos(yaw) * offset,
          y,
          a[1] + cos(yaw) * t - side * sin(yaw) * offset,
          w,
          h,
          d,
          c,
          yaw,
          m,
        )
      }
      const H = side === 1 ? 10 : 9
      panel(length / 2, H / 2, -1.15, 1.3, H, length, white)
      panel(length / 2, H - 0.25, 0, 1, 0.5, length, stone)
      panel(length / 2, 3.95, 0, 1.1, 0.38, length, wood)
      panel(length / 2, H - 1.3, -0.17, 0.7, 1.55, length, 0x684236)
      for (let i = 0; i < n; i++) {
        const t = pitch * (i + 0.5)
        panel(t, 1.88, -0.26, 0.15, 3.58, pitch - 0.21, blue, glass)
        panel(t, 6, -0.26, 0.15, 2.6, pitch - 0.72, blue, glass)
        panel(t, 6.4, -0.11, 0.16, 0.1, pitch - 0.72, ink)
        panel(t, 1.8, -0.11, 0.12, 3.6, 0.09, ink)
        panel(i * pitch, H / 2, -0.12, 0.78, H, 0.33, white)
        for (let k = 0; k < 6; k++) panel(pitch * (i + k / 6), H - 1.29, 0.22, 0.17, 1.54, 0.13, wood)
        if (i % 4 === 1)
          palm(a[0] + sin(yaw) * t + side * cos(yaw) * 2, a[1] + cos(yaw) * t - side * sin(yaw) * 2, 8.9)
      }
    }
  }
  // The recessed Sea Grill entry and the adjacent display share a jamb.
  // The depth under the portico is inferred from the passing pillar.
  const entry = {
    rear: [-40.6, -1.04],
    jamb: [-32.14, 11.46],
    left: [-34.38, 4.84],
    fold: [-35.46, -4.62],
    right: [-25.96, -10.08],
  }
  function seaGrill() {
    // Local u runs along the front, d runs back under the upper floor.
    const angle = -Math.atan2(8.04, 10.21)
    const point = (u, d) => [-15.51 + u * cos(angle) + d * sin(angle), 12.65 - u * sin(angle) + d * cos(angle)]
    function panel(u, y, d, w, h, l, c, m) {
      const [x, z] = point(u, d)
      box(x, y, z, w, h, l, c, angle, m)
    }
    function print(u,y,d,w,h,kind){
      const [x,z]=point(u,d)
      graphic(x,y,z,w,h,angle+PI,kind)
    }
    function label(u, y, d, w, h, txt, fg, bg) {
      const [x, z] = point(u, d)
      sign(x, y, z, w, h, angle + PI, txt, fg, bg)
    }
    shopRow(point(6.5, 0), [-16.62, 26.76], [-12, 32], 1)
    shopRow([-12, 32], [2, 56], [16, 80], 1)
    // Back the shop bays all the way to the hotel. Leave the Sea Grill
    // colonnade clear, ending the solid infill at the rear of the doors.
    const retail = [
      [-32.88, 23.09],
      [-29.2, 18.5],
      [-19.6, 26.3],
      [-17.6, 27],
      [-12.8, 32],
      [15, 79.8],
      [-4, 91],
      [-36.76, 96.87],
      [-40, 86],
      [-56, 75],
      [-65, 46],
    ]
    slab(retail, 0, 8.95, white)
    layer = 1
    slab(
      [
        [-32.88, 23.09],
        [-20.62, 8.63],
        [-10.41, 16.67],
        [-16.62, 26.76],
        [-21.85, 32.36],
      ],
      9.78,
      0.4,
      stone,
    )
    layer = 0
    const back = 9.72
    const edge = -7.65
    const cheek = [-22.63, 8.37]
    const turn = point(-6.65, back)
    const gate = [-30.18, 11.75]
    const corner = [-28.32, 15.68]
    // A single covered apron runs behind the free-standing street pier.
    // The recessed glazing closes the back, including the short return by SeaTrek.
    const apron = [point(5.75, -0.15), point(5.75, back), turn, corner, gate, entry.jamb, cheek, point(edge, 0)]
    // Keep the paving joints continuous across both sides of the column.
    const tile = document.createElement('canvas')
    tile.width = tile.height = 128
    const grout = tile.getContext('2d')
    grout.fillStyle = '#585754'
    grout.fillRect(0, 0, 128, 128)
    grout.fillStyle = '#dedbd7'
    grout.fillRect(2, 2, 126, 126)
    const joints = new T.CanvasTexture(tile)
    joints.wrapS = joints.wrapT = T.RepeatWrapping
    joints.repeat.set(440 / 1.05, 440 / 1.05)
    joints.rotation = -angle
    slab(apron, 0.12, 0.06, 0x807d7b, [], new T.MeshStandardMaterial({ map: joints, roughness: 0.78 }))
    panel(0, 0.085, -0.67, 11.95, 0.17, 0.8, 0x85827b)
    // Only the aquarium side has a full-height partition.
    panel(5.67, 3.48, 5.44, 0.22, 6.96, 8.66, 0x403e3a)
    for (let j = 0; j < 3; j++) panel(5.52, 3.75, 2.2 + 2.2 * j, 0.12, 3.52, 1.81, blue, glass)
    // Painted joints in the entrance cladding, shared by the four faces.
    const finish = document.createElement('canvas')
    finish.width = 128
    finish.height = 512
    const paint = finish.getContext('2d')
    const grey = paint.createLinearGradient(0, 0, 128, 0)
    grey.addColorStop(0, '#e2e5e8')
    grey.addColorStop(.04, '#fafafa')
    grey.addColorStop(.96, '#ffffff')
    grey.addColorStop(1, '#e2e5e8')
    paint.fillStyle = grey
    paint.fillRect(0, 0, 128, 512)
    for (let y = 0; y < 512; y += 128) {
      paint.fillStyle = '#acb5be'
      paint.fillRect(0, y, 128, 1)
      paint.fillStyle = '#e6e7e7'
      paint.fillRect(0, y + 1, 128, 1)
    }
    const map = new T.CanvasTexture(finish)
    map.colorSpace = T.SRGBColorSpace
    const cladding = new T.MeshStandardMaterial({ map, roughness: .64 })
    const piers = [
      [-6.06, 3.21],
      [5, 1.68],
    ]
    for (const [pier, width] of piers) {
      panel(pier, 3.58, 0.82, width, 7, 1.7, 0xe9edf1, cladding)
      panel(pier, 0.24, 0.82, width + 0.07, 0.32, 1.9, 0x828990)
      const poster=Math.min(2.26,width*.93)
      panel(pier,1.46,-.095,poster+.05,2.05,.12,0x264e69)
      print(pier,1.81,-.17,poster,2.72,'reef')
      panel(pier,.46,-.15,poster+.08,.09,.25,0x315b72)
    }
    // The roof and ceiling span both bays. There is no wall between the pier
    // and the doors. Hide the overhead structure on the ground-only plan.
    layer = 1
    slab(apron, 6.99, 0.66, 0x2b3138)
    for (let i = 1; i <= 4; i++) panel(-0.91, 6.9, i * 2.1, 12.91, 0.18, 0.18, 0x343c46)
    for (const x of [-3.3, 3.3]) for (let j = 0; j < 3; j++) panel(x, 6.96, 1 + j * 2.1, 0.2, 0.06, 0.2, white)
    for (const [pier, width] of piers) panel(pier, 11, 0.16, width + 0.08, 7.4, 0.7, 0xf7f8fb, cladding)
    panel(0, 11, 5.7, 11.9, 7.2, 10.7, white)
    beam(...point(edge + 0.06, 0.33), ...cheek, 8.1, 2.1, 0.62, 0x342f2d)
    beam(...entry.jamb, ...cheek, 8.33, 2.55, 0.28, 0x504844)
    for (let j = 0; j < 3; j++) beam(...entry.jamb, ...cheek, 7.68 + 0.62 * j, 0.13, 0.39, 0x725f4f)
    // Four tall panes recessed inside the pale surround.
    panel(0,11.12,-.51,8.86,6.9,.21,0x1a4769,streetGlass)
    for(const u of [-4.6,4.6])panel(u,11.14,-.5,1.58,7.13,.82,0xdce3e6,cladding)
    panel(0,14.55,-.52,10.8,.94,.88,0xe5ebef,cladding)
    for(let k=-2;k<=2;k++)panel(k*1.91,11.14,-.64,.068,6.9,.15,0xc5d1d7)
    for(let k=0;k<4;k++)panel(0,8.52+k*1.76,-.69,7.69,.088,.18,0xb4cedd)
    panel(0,7.63,-.77,8.3,.87,.25,0xb6c5cd)
    print(0,7.87,-.93,8.31,1.69,'grill')
    panel(0,7.11,-.89,8.56,.083,.35,0x344354)
    label(0,6.94,-.96,4.73,.37,'R E S T A U R A N T','#9e252d','#f0eeee')
    layer = 0
    // The street-facing glazing and the doors beside SeaTrek share
    // the shaded entrance. The corner behind the pier is inferred.
    const glazing = new T.MeshPhongMaterial({ envMap: sky, reflectivity: 0.04, combine: T.MixOperation })
    function entranceBay(a, b, hasDoors) {
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        w = Math.hypot(dx, dz)
      const yaw = Math.atan2(-dz, dx)
      const at = (s, d) => [a[0] + (dx * s - dz * d) / w, a[1] + (dz * s + dx * d) / w]
      function part(u, y, d, width, h, thick, c, m) {
        const [x, z] = at(u, d)
        box(x, y, z, width, h, thick, c, yaw, m)
      }
      const mid = w / 2
      part(mid, 3.55, 0.16, w, 7.1, 0.32, 0x212732)
      const span = w - 0.3
      part(mid, 2.14, -0.04, span, 3.98, 0.08, 0x0c1821, glazing)
      for (let k = -2; k <= 2; k++) part(mid + (k * span) / 4, 1.64, -0.12, 0.09, 3.04, 0.09, 0xa2b0ae)
      for (const y of [0.22, 2.61, 3.08]) part(mid, y, -0.12, span, 0.1, 0.12, 0x9ba9ab)
      if (hasDoors) {
        for (const k of [-1, 1]) part(mid + k * 0.17, 1.45, -0.22, 0.07, 0.84, 0.08, stone)
      }
      part(mid, 0.2, -0.25, w, 0.06, 0.5, 0x484643)
      if (hasDoors) part(mid, 0.19, -1.04, 2.76, 0.018, 1.06, 0x36454d)
      if(detail?.connected)return
      // Suspend the sign below the soffit, clear of the transom.
      for (const k of [-1, 1]) part(mid + k * span * 0.33, 5.79, -0.24, 0.04, 2.4, 0.04, 0x8b9596)
      part(mid, 3.96, -0.25, span + 0.05, 1.54, 0.1, 0x43505b)
      const [x, z] = at(mid, -0.31)
      sign(
        x,
        3.96,
        z,
        span,
        1.49,
        yaw + PI,
        'SEA GRILL',
        hasDoors ? '#c2c9c8' : '#1f2933',
        hasDoors ? '#303841' : '#b8b1a5',
      )
    }
    entranceBay(turn, point(-1.76, back), false)
    entranceBay(gate, corner, true)
    beam(...corner, ...turn, 3.53, 7.06, 0.49, 0x313c45)
    panel(2.02, 3.57, back + 0.2, 7.56, 7.14, 0.4, 0x242734)
    // Inner jamb at the end of the glazing, clear of the front pier.
    beam(...entry.jamb, ...gate, 3.55, 7.1, 1.17, 0x54606c)
    beam(...entry.jamb, ...gate, 0.28, 0.21, 1.23, 0x39424b)
    put(tube, -30.92, 0.69, 10.6, 0.061, 1.02, 0.061, 0x9fabb3)
    put(tube, -30.92, 0.22, 10.6, 0.23, 0.08, 0.23, 0x798089)
    panel(3.51, 4.2, 9.63, 3.57, 3.54, 0.14, 0x415364)
    panel(3.51, 4.33, 9.53, 2.86, 2.52, 0.1, 0x214d65, glazing)
    panel(3.51, 4.2, 9.45, 2.86, 0.86, 0.08, 0x18665b)
    label(3.51, 2.99, 9.45, 3.27, 0.67, 'UNDERWATER WORLD', '#304c5a', '#899ca6')
    for (let k = 0; k < 3; k++) {
      const [px, pz] = point(-0.57 + 0.82 * k, 8.65)
      put(tube, px, 0.54, pz, 0.44, 0.78, 0.44, 0x454345)
      for (let n = 0; n < 9; n++) {
        const a = (2 * PI * n) / 9
        put(
          leaf,
          px + 0.45 * cos(a),
          1.19 + 0.24 * cos(n * 4),
          pz + 0.45 * sin(a),
          0.82,
          0.18,
          0.24,
          n % 2 ? 0x344636 : 0x314e3e,
          -a,
          base,
          0.32,
        )
      }
    }
    // The hotel glazing sits farther back. Wrap the existing inner
    // jambs with a continuous transom and dark, recessed door leaves.
    if(detail?.connected){
      const mid=-.28, face=5.29, width=4.96
      panel(mid,5.59,face+.13,width,2.49,.13,0x222931)
      panel(mid,3.89,face,width,1.45,.18,0x313f47)
      label(mid,3.91,face-.104,width-.14,1.31,'SEA GRILL','#182736','#c5c6c1')
      for(let j=0;j<4;j++){
        const u=mid+width*(j-1.5)/4
        panel(u,1.64,face+.08,width/4,2.98,.075,0x13232c,glazing)
      }
      for(let j=-2;j<=2;j++)panel(mid+j*width/4,1.63,face,.074,2.98,.11,0x9caeae)
      for(const y of [.24,2.58,3.1])panel(mid,y,face,width,.09,.11,0x899c9f)
      for(const side of [-1,1]){
        panel(mid+.13*side,1.42,face-.11,.045,.75,.068,0xd1cebf,metal)
        const [x,z]=point(mid+side*1.86,face-.76)
        put(tube,x,.43,z,.34,.55,.34,0x434449)
        put(detail.crown,x,1.15,z,.63,.76,.62,0x659053,side,detail.foliage)
      }
    }
    // The narrow bay remains on the aquarium side.
    {
      const u = 6.21
      panel(u, 8.79, 5.74, 0.7, 3.5, 11.18, stone)
      panel(6.35, 3.52, 5.74, 0.54, 7.04, 11.17, stone)
      panel(u, 3.51, 10.9, 0.7, 7, 0.54, ink)
      panel(u, 3.64, 0.06, 0.65, 7.12, 0.22, blue, glass)
      for (let j = -1; j <= 1; j++) panel(u + j * 0.3, 3.6, -0.07, 0.062, 7.1, 0.08, ink)
      panel(u, 4.24, -0.07, 0.68, 0.1, 0.09, ink)
      panel(u, 2.84, -0.08, 0.65, 0.18, 0.1, ink)
      panel(u, 8.97, 0.02, 0.7, 1.65, 0.29, wood)
      for (let j = -2; j <= 2; j++) panel(u + j * 0.14, 8.97, -0.16, 0.12, 1.65, 0.17, ink)
    }
    // Aquarium frontage sits beside the main arch.
    panel(7.89, 3.76, 0.47, 2.57, 7.52, 0.74, 0x9cb1bb)
    panel(7.89, 2.44, 0.06, 2.34, 4.6, 0.19, blue, glass)
    print(7.89,6.01,-.08,2.52,2.81,'ocean')
    for (const y of [2.57, 4.56]) panel(7.89, y, -0.06, 2.34, 0.13, 0.13, ink)
    for (const k of [-1, 1]) panel(7.89 + k * 0.44, 1.32, -0.04, 0.08, 2.36, 0.13, ink)
  }
  const whiteCSS = '#ffffff'
  street()
  // Ground-floor setback behind the taxi bay. The roofline is fixed by
  // the saved outline; the planting and pavement below it are estimates.
  function outerDrive() {
    // The open side receives reflected daylight even below the overhang.
    const concrete = new T.MeshStandardMaterial({ map: paving, roughness: 0.85, emissive: 0xaca79a })
    const bayPaving = new T.MeshStandardMaterial({ map: paving, roughness: 0.9, emissive: 0x544e41 })
    const sunlit = new T.MeshStandardMaterial({ roughness: 0.88, emissive: 0x404c24 })
    const edge = [
      [-24, -10.4],
      [-27.5, -11.08],
      [-30, -11.72],
      [-32, -12.58],
      [-33.5, -13.63],
      [-34.9, -16.8],
      [-36.8, -19.21],
      [-39, -20.68],
      [-42, -21.07],
      [-46, -20.92],
      [-50, -20.33],
      [-54, -18.85],
      [-57, -16.36],
    ]
    // The pale outer lane wraps past the red island. It meets the
    // forecourt beyond the taxi, without crossing the yellow island.
    slab(
      [
        ...edge,
        [-68, -7],
        [-69, -6.4],
        [-63, -3.2],
        [-55, -3.6],
        [-48, -5.18],
        [-41, -5.53],
        [-34.5, -3.67],
        [-24, -1.57],
      ],
      0.008,
      0.011,
      0xe6e0d4,
      [],
      concrete,
    )
    slab(
      [
        [-24, -1.57],
        [-34.5, -3.67],
        [-41, -5.53],
        [-48, -5.18],
        [-55, -3.6],
        [-63, -3.2],
        [-61, 0.67],
        [-55, -1.54],
        [-41, -1.21],
        [-34.6, -2.64],
      ],
      0.008,
      0.011,
      0xb7b2a7,
      [],
      bayPaving,
    )
    slab([...edge, [-60, -24], [-32, -24], [-24, -16]], 0, 0.21, 0x607438)
    for (let i = 1; i < edge.length; i++) {
      const [x, z] = edge[i - 1],
        [X, Z] = edge[i]
      beam(x, z, X, Z, 0.19, 0.38, 0.26, 0x594b42)
      beam(x, z, X, Z, 0.39, 0.06, 0.3, 0xd7bc94)
      const count = Math.ceil(Math.hypot(X - x, Z - z) / 0.68)
      for (let j = 0; j < count; j++) {
        const u = x + ((X - x) * j) / count,
          v = z + ((Z - z) * j) / count
        put(leaf, u, 0.48, v - 0.68, 0.84, 0.23, 0.68, j % 2 ? 0x90aa43 : 0x86a645, 0, sunlit)
        put(leaf, u, 0.57, v - 1.88, 1.33, 0.39, 1.16, (i + j) % 2 ? 0x537132 : 0x405e31, 0, sunlit)
      }
    }
    // Rounded low planter on the outside of the bend, not across the lane.
    const cx = -33.4,
      cz = -17.34
    put(tube, cx, 0.33, cz, 3.33, 0.66, 3.33, 0x675442)
    put(tube, cx, 0.7, cz, 3.39, 0.1, 3.39, stone)
    put(tube, cx, 0.95, cz, 3.18, 0.49, 3.18, 0x6c863c, 0, sunlit)
    for (let j = 0; j < 21; j++) {
      const a = j * 0.2
      put(
        leaf,
        cx + 2.65 * cos(a),
        1.12,
        cz + 2.65 * sin(a),
        0.72,
        0.39,
        0.62,
        j % 2 ? 0x7e9b3b : 0x5f7c33,
        a,
        sunlit,
      )
    }
    for (const [x, z] of [
      [-36, -21.55],
      [-43, -23.54],
      [-52, -22.35],
      [-57, -20.7],
      [-62, -17.67],
    ]) {
      put(tube, x, 1.89, z, 0.15, 3.78, 0.15, 0x6f5242)
      for (let j = 0; j < 8; j++) {
        const a = (j * PI) / 4
        put(
          leaf,
          x + 1.66 * cos(a),
          3.84 + 0.29 * cos(j * 5),
          z + 1.45 * sin(a),
          2.37,
          1.29,
          1.86,
          [0x86af38, 0xb4c859, 0x699639][j % 3],
          a,
          sunlit,
        )
      }
    }
  }

  // Route 14 wraps around the two landscaped corners. Keep the crossing
  // flush with the forecourt and end the kerbs at the pedestrian ramps.
  function approach() {
    const near = [
      [-3.91, -14.87],
      [-3.78, -12.2],
      [-4.12, -10],
      [-4.94, -8.13],
      [-6.25, -6.1],
      [-7.72, -4.92],
      [-9.37, -4.14],
      [-11.9, -3.29],
    ]
    const far = [
      [-10.07, 6.81],
      [-8.46, 6.14],
      [-7.02, 6.95],
      [-6.15, 7.77],
      [-5.13, 9.27],
      [-4.31, 10.81],
      [-3.42, 13.32],
      [-2.91, 15.43],
    ]
    for (const [edge, back] of [
      [
        near,
        [
          [-10.18, -7.07],
          [-6.84, -13.07],
          [-6.72, -14.91],
        ],
      ],
      [
        far,
        [
          [-5.6, 16.01],
          [-6.15, 12.2],
          [-7.58, 9.57],
        ],
      ],
    ]) {
      slab([...edge, ...back], 0, 0.39, 0x434640)
      slab([...edge, ...back], 0.39, 0.03, 0x667b3b)
      for (let j = 1; j < edge.length; j++) {
        beam(...edge[j - 1], ...edge[j], 0.21, 0.42, 0.17, ink)
        beam(...edge[j - 1], ...edge[j], 0.425, 0.035, 0.2, stone)
      }
    }
    for (const [x, z] of [
      [-5, -11],
      [-5.6, -9.36],
      [-6.45, -8.2],
      [-7.8, -6.66],
      [-8.97, -5.6],
      [-9.82, -5.15],
      [-8.32, 7.85],
      [-7.11, 8.73],
      [-6.45, 9.85],
      [-5.82, 11.15],
      [-5.28, 12.47],
      [-4.89, 13.9],
      [-4.5, 15.27],
    ])
      bush(x, z, 1.12)
    palm(-5.12, 14.01, 7.5)
    put(tube, -7, 2.17, -6.55, 0.069, 4.34, 0.069, stone)
    box(-7, 3.58, -6.55, 1.05, 1.05, 0.085, 0xdbc92a, -0.46, base, PI / 4)
    box(-7, 2.65, -6.55, 0.99, 0.46, 0.075, 0xdbc92a, -0.46)
    // Walking figure on the face pointing towards traffic.
    const facing = PI - 0.46
    const mark = (u, y, w, h, tilt) =>
      box(-6.946 + cos(facing) * u, y, -6.652 - sin(facing) * u, w, h, 0.023, ink, facing, base, tilt)
    mark(0, 2.65, 0.7, 0.078, 0.34)
    mark(-0.23, 2.66, 0.07, 0.27, -0.24)
    mark(-0.17, 2.55, 0.27, 0.07, -0.24)
    mark(-0.06, 3.95, 0.135, 0.135, 0)
    mark(0, 3.66, 0.16, 0.38, -0.26)
    mark(-0.16, 3.68, 0.085, 0.32, -0.85)
    mark(0.17, 3.69, 0.08, 0.29, 0.74)
    for (const k of [-1, 1]) mark(k * 0.13, 3.34, 0.094, 0.4, k * 0.51)
    // Brick-coloured drive between the two footways.
    slab(
      [
        [-11.16, 6.66],
        [-14.32, -1.73],
        [-18, -2.5],
        [-23.08, -1.8],
        [-28, -0.75],
        [-34.6, -3.45],
        [-55, -2.5],
        [-57, 1.8],
        [-56, 6.4],
        [-32, 12],
        [-21, 8],
        [-16, 6.78],
      ],
      0.008,
      0.008,
      0xc9b1a7,
      [],
      court,
    )
    // Shallow cross-drain in front of the directory.
    beam(-17.36, 6.87, -33.68, -3.02, 0.022, 0.009, 0.49, 0x373836)
    for (let j = 0; j < 92; j++) {
      const t = (j + 0.5) / 92
      box(-17.36 - 16.32 * t, 0.029, 6.87 - 9.89 * t, 0.077, 0.006, 0.46, 0x5c5d58, -0.545)
    }
    const kerb = [
      [-10.07, 6.81],
      [-13.55, 6.96],
      [-16.55, 6.8],
      [-19.01, 7.24],
      [-20.46, 7.97],
      [-20.82, 8.09],
      [-21.51, 7.98],
      [-22.57, 7.84],
      [-24.12, 7.69],
      [-27.6, 7.35],
      [-31.59, 5.16],
      [-33.09, 4.52],
      [-34.46, 4.25],
      [-35.3, 4.39],
      [-37.4, 5.16],
      [-41, 5.07],
    ]
    slab(
      [...kerb, [-41, 10], [-32, 15], [-25, 13], [-20, 9.5], [-12.3, 15.5]],
      0.01,
      0.14,
      0xb89883,
      [],
      surface,
    )
    for (let j = 1; j < kerb.length; j++)
      beam(...kerb[j - 1], ...kerb[j], 0.084, 0.168, 0.125, j < 6 ? 0xe0ba55 : 0x9d4839)
  }

  // Inferred from the order of occlusion in the drive. The shop window
  // faces the entrance, then a recessed service wall runs to the stairs.
  function passage() {
    const end = entry.left,
      start = entry.jamb
    const angle = -Math.atan2(start[1] - end[1], start[0] - end[0])
    const point = (s, d) => [end[0] + s * cos(angle) + d * sin(angle), end[1] - s * sin(angle) + d * cos(angle)]
    function panel(s, y, d, w, h, depth, c, m) {
      const [x, z] = point(s, d)
      box(x, y, z, w, h, depth, c, angle, m)
    }
    const shopGlass = new T.MeshPhongMaterial({ envMap: sky, reflectivity: 0.31, combine: T.MixOperation })
    // One tall display opening with a continuous sill and two jambs.
    const width = Math.hypot(start[0] - end[0], start[1] - end[1])
    panel(width / 2, 4.39, 0.38, width, 8.78, 0.7, 0xd6c6a7)
    const display = 3.75
    for(const u of [1.92,5.58]){
      panel(u,4.38,-.14,.29,8.76,.32,0xc2bdab)
      panel(u,.24,-.19,.31,.38,.39,0x747069)
    }
    panel(display, 6.63, -.04, 3.32, 2.39, .12, 0x175787, shopGlass)
    // A shallow recessed showcase behind the street glass.
    const doorGlass=shopGlass.clone()
    doorGlass.transparent=true
    doorGlass.opacity=.28
    doorGlass.depthWrite=false
    panel(display,1.45,-.147,3.32,2.37,.028,0x388dbb,doorGlass)
    panel(display,1.45,.002,3.32,2.37,.033,0x123847,streetGlass)
    for(let j=-4;j<=4;j++){
      const u=display+j*.34
      panel(u,1.46,-.034,.042,2.26,.038,0x798f94)
      for(const y of [.68,1.01,1.34])
        panel(u,y,-.059,.291,.19,.04,[0x327a89,0x1c5c7d,0x90abb4][(j+5+Math.round(y*3))%3])
    }
    panel(display,2.41,-.036,3.2,.09,.056,0xb7d7df)
    panel(display,1.49,-.082,3.23,.072,.085,0x698899)
    if(detail)for(const offset of [-1.24,1.24]){
      const [x,z]=point(display+offset,-.088)
      put(detail.crown,x,1.24,z,.4,.83,.073,0x649567,angle,detail.foliage)
    }
    for (const s of [2.09, 2.52, 4.98, 5.41]) panel(s, 4.02, -0.14, 0.06, 7.61, 0.11, 0xb2bcb7)
    for (const y of [0.23, 2.63, 3.48, 5.54, 7.82]) panel(display, y, -0.14, 3.34, 0.08, 0.12, ink)
    panel(display, 0.18, -0.12, 3.42, 0.16, 0.32, 0xa19c92)
    function print(s,y,d,w,h,kind){
      const [x,z]=point(s,d)
      graphic(x,y,z,w,h,angle+PI,kind)
    }
    panel(display,4.49,-.16,3.36,2.07,.14,0x123761)
    print(display,4.49,-.24,3.29,1.97,'trek')
    print(display,3.04,-.22,3.28,.76,'strip')
    for(const s of [2.11,2.6,4.9,5.39])
      panel(s,1.41,-.19,.055,2.38,.1,0xd4dedc)
    panel(display,.31,-.19,3.3,.11,.11,0x889899)
    panel(display,1.4,-.19,.036,2.39,.09,0x778491)
    for(const side of [-1,1])panel(display+side*.09,1.36,-.27,.042,.53,.065,0xd0c4ac,metal)
    panel(.96,3.15,-.036,1.36,.95,.084,0x736952)
    print(.96,3.15,-.086,1.34,.94,'bus')
    print(.96,1.46,-.06,.5,.61,'notice')
    beam(...end, -36.02, 6.43, 2.4, 4.8, 0.25, stone)
    beam(-36.02, 6.43, -48.9, 8.22, 2.38, 4.76, 0.25, 0xe3c392)
    beam(-36.02, 6.43, -48.9, 8.22, .19, .38, .32, 0x877d71)
    beam(-36.02, 6.43, -48.9, 8.22, 3.76, .052, .34, 0x59473c)
    beam(-48.9, 8.22, -48.9, 10.05, 2.38, 4.76, 0.25, stone)
    box(-48.9, 2.37, 8.19, 0.31, 4.74, 0.34, 0x4c4034)
    const yaw = Math.atan2(1.79, 12.88)
    // Service bench, high return-air grille and the narrow notice
    // between the doors. Follow the existing wall's tangent.
    function service(x,y,d,w,h,l,c,m){
      const z=6.43+(-36.02-x)*Math.tan(yaw)
      box(x-d*sin(yaw),y,z-d*cos(yaw),w,h,l,c,yaw,m)
    }
    service(-39.63,3.26,.15,1.38,.51,.07,0x231e1c)
    for(let j=0;j<6;j++)service(-39.63,3.08+j*.069,.21,1.31,.022,.05,0x786959,metal)
    for(const x of [-36.68,-37.52]){
      for(const dx of [-.31,.31])service(x+dx,.31,.56,.055,.42,.42,0x645e57,metal)
      for(let j=0;j<4;j++)service(x,.54,.35+j*.13,.78,.063,.12,0x6c807b,metal)
      for(let j=0;j<3;j++)service(x,.68+j*.132,.29,.78,.112,.07,0x657a7c,metal)
    }
    service(-42.27,1.74,.156,.34,.48,.025,0xfff6dc)
    for(let j=0;j<4;j++)service(-42.27,1.87-j*.083,.174,.26,.02,.018,0x696659)
    for (const x of [-39.6, -44.7, -47.36]) {
      const z = 6.43 + (-36.02 - x) * Math.tan(yaw) - 0.18
      box(x, 1.32, z, 1.58, 2.53, 0.1, ink, yaw)
      for (const k of [-1, 1]) {
        box(x + k * .37, 1.32, z - .07 - k * .37 * Math.tan(yaw), .72, 2.43, .05, 0x5d574d, yaw)
        box(x + k * .12, 1.18, z - .12 - k * .12 * Math.tan(yaw), .145, .03, .063, 0xd6cabb, yaw, metal)
      }
      box(x, 2.64, z - .04, 1.76, .08, .2, 0x514943, yaw)
    }
    for (const x of [-40.2, -43.6, -45.87]) {
      for (const k of [-1, 1]) put(tube, x + k * 0.83, 0.6, 5.42, 0.038, 0.93, 0.038, 0xca602b)
      box(x, 1.06, 5.42, 1.73, 0.072, 0.074, 0xca602b)
    }
    box(-40.47,2.48,-1.87,.074,.5,.54,0x194167)
    sign(-40.423,2.49,-1.87,.49,.16,PI/2,'TAXI',whiteCSS,'#194167')
    // Wayfinding board just inside the cone line.
    box(-27.97, 0.05, -2.86, 0.54, 0.07, 0.6, ink)
    put(tube, -27.97, 0.48, -2.86, 0.036, 0.96, 0.036, ink)
    box(-27.97, 1.14, -2.86, 0.08, 0.75, 0.67, blue)
    graphic(-27.924,1.14,-2.86,.66,.74,PI/2,'stand')
    // Hide overhead panels, beams and lights in the ground-only view.
    layer = 1
    slab([start, end, entry.fold, entry.rear, [-41, 10.48], [-30.64, 14.9]], 4.48, 0.16, 0x776452)
    layer = 0
  }

  function link() {
    // The red apron continues behind the drum. Recess the glazed wall
    // to the blue strip and keep the ground floor open below the link.
    const wall = [
      [-30.5, 19.98],
      [-32.88, 23.09],
      [-41.35, 10.88],
      [-44, 10.88],
    ]
    for (let i = 1; i < wall.length; i++) {
      const a = wall[i - 1],
        b = wall[i]
      beam(...a, ...b, 2.4, 4.8, 0.2, blue, glass)
      beam(...a, ...b, 7.45, 5.3, 0.56, stone)
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.3)
      for (let j = 0; j < n; j++)
        box(a[0] + ((b[0] - a[0]) * j) / n, 2.4, a[1] + ((b[1] - a[1]) * j) / n, 0.11, 4.8, 0.12, ink)
    }
    sign(-37.23, 4.15, 16.35, 4.4, 0.78, 2.53, 'DUSIT →', whiteCSS, '#254353')
    slab(
      [
        [-41.35, 10.88],
        [-32.88, 23.09],
        [-30, 17],
        [-37, 15],
        [-40, 7.7],
        [-41, 5.07],
        [-50.2, 5.07],
        [-54.64, 5.88],
        ...walkEdge.slice(1),
        galleryJamb,
        [-49, 24],
      ],
      0,
      0.14,
      0xc7b39d,
      [],
      new T.MeshStandardMaterial({ map: paving, roughness: .87, emissive: 0x49382e }),
    )
    // Estimated only from the dashcam. Keep each island's edging,
    // pavers and column footprint in a single local outline.
    function island(points, color) {
      const shape = new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)))
      const paving = new T.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false })
      paving.rotateX(-PI / 2)
      put(paving, 0, 0, 0, 1, 1, 1, stone)
      points.forEach(([x, z], i) => {
        const [X, Z] = points[(i + 1) % points.length]
        beam(x, z, X, Z, 0.087, 0.174, 0.15, color)
      })
    }
    // The first divider separates the through lane from the taxi.
    island(
      [
        [-39.93, -1.61],
        [-40.22, -1.14],
        [-40.87, -0.93],
        [-55, -1.78],
        [-55, -4.4],
        [-49, -3.88],
        [-40.69, -2.97],
        [-40.12, -2.74],
      ],
      0xf3bc42,
    )
    for (const x of [-40.98, -46.61, -53.8]) {
      const z = -1.9 + (x + 40.98) * 0.083
      box(x, 2.4, z, 0.98, 4.8, 0.95, 0x343941)
      box(x, 0.27, z, 1.25, 0.32, 1.35, 0x383737)
    }
    // The taxi is visible between the three piers, across a continuous
    // raised island. The sill still blocks travel in both directions.
    beam(-41,-1.61,-55,-2.84,.265,.52,.64,0x373836)
    beam(-41,-1.61,-55,-2.84,4.47,.54,.76,0x434341)
    beam(-41,-1.61,-55,-2.84,.535,.045,.68,0xb09752)
    for (let j = 0; j < 5; j++) bush(-54 - j * 0.68, -2.64, 1.65)
    // Only the last pier returns to the garden. Keep the taxi bays
    // open and terminate this wall behind the existing island kerb.
    beam(-53.8,-2.96,-56.1,-3.31,2.36,4.72,.24,0x4a4941)
    beam(-53.8,-2.96,-53.53,-1.99,2.36,4.72,.3,0x484542)
    beam(-53.53,-1.99,-55.02,-1.94,2.36,4.72,.23,0x4a4941)
    beam(-56.1,-3.31,-56.1,-4.34,2.36,4.72,.24,0x4a4941)
    // Carry the planter edge back to the last bay above the greenery.
    beam(-56.1,-3.31,-63.95,-3.74,4.64,.53,.43,0x555046)
    for(const x of [-56.11,-60.16,-63.85]){
      const z=-3.31+(x+56.1)*.055
      box(x,2.23,z,.29,4.46,.33,0x645b4c)
    }
    beam(-53.8,-2.96,-56.1,-3.31,.24,.42,.29,0x655946)
    // A second, much shorter island begins at the directory. Its far
    // edge and the pale supports outline the lane behind the cones.
    island(
      [
        [-33.58, -3.87],
        [-34.05, -3.4],
        [-35.17, -3.52],
        [-37.97, -7.39],
        [-42, -8.52],
        [-44.41, -8.91],
        [-44.67, -9.38],
        [-44.46, -9.81],
        [-43.84, -10.11],
        [-40.6, -10.27],
        [-38.16, -9.83],
        [-34.11, -4.97],
      ],
      0xb0473c,
    )
    for (let j = 0; j < 9; j++) bush(-36.22 - j * 0.88, -6.05 - Math.min(j, 3) * 0.76 - j * 0.13, 0.58)
    box(entry.fold[0], 2.39, entry.fold[1], 0.96, 4.78, 1.01, 0x345364)
    graphic(entry.fold[0]+.487,2.52,entry.fold[1],.994,4.09,PI/2,'directory')
    for(const side of [-1,1])box(entry.fold[0]+.48,2.5,entry.fold[1]+side*.51,.08,4.13,.045,0xa5aca7,0,metal)
    if(detail)for(let j=0;j<5;j++)
      put(detail.crown,entry.fold[0]+.57,.47,entry.fold[1]+.23*(j-2),.41,.32,.39,0x74884b,j,detail.foliage)
    for (const [x, z] of [
      [-38.66, -9.16],
      [-43.73, -9.54],
    ]) {
      box(x, 2.4, z, 0.46, 4.8, 0.51, 0xb3936e)
      box(x, 0.37, z, 0.63, 0.53, 0.67, 0x988c79)
    }
    // The road is continuous behind the barrier. Close the mouth from
    // the directory back to the round corner, not the lane beside the taxi.
    for (let j = 0; j < 6; j++) cone(-33.48 + j * 1.75, -3.37 + j * 0.31)
    const taxi=[-44.05,-5.53], heading=-1.71
    detail?.barriers.add(...taxi,2.18,4.8,heading)
    car(1,taxi[0],.03,taxi[1],heading,0xffbd04)
    passage()
    gallery()
    layer = 0
    for (let i = 0; i < 6; i++) bush(-61 + i, -1.22, 1.75)

    layer = 1
    finishBridge()
  }
  // The crossing ends over the first flight. Its screened side follows
  // the inside of the bend, then returns to the existing arrival wing.
  const galleryJamb = [-56.63, 29.04]
  const walkEdge = [[-51.25, 6.34], [-60.18, 8.22], [-60.72, 16.85], [-70.35, 23.92]]
  function gallery() {
    // Inferred from the drive. Use the same local axes for both flights,
    // the landing and the opening cut through the bridge deck.
    const { tread, landing, mid, length, angle: yaw, point, deck, bottom } = stairPlan
    function stair(s, y, d, w, h, depth, c, m, tilt) {
      const [x, z] = point(s, d)
      put(cube, x, y, z, w, h, depth, c, yaw, m, tilt)
    }
    const rail = glass.clone()
    rail.transparent = true
    rail.opacity = 0.25
    rail.depthWrite = false
    const rise = (deck - bottom) / 30
    for (let flight = 0; flight < 2; flight++) {
      const offset = flight * (mid + landing)
      for (let j = 0; j < 15; j++) {
        const h = 0.14 + (j + 1 + 15 * flight) * rise
        const s = offset + (j + 0.5) * tread
        stair(s, h - 0.115, 0, tread, 0.23, 1.89, 0x62584a)
        stair(s - tread / 2, h - 0.014, 0, 0.039, 0.018, 1.89, 0xb1a796)
      }
      const run = offset + mid / 2,
        y = 0.14 + (flight + 0.5) * 15 * rise,
        angle = -Math.atan2(15 * rise, mid),
        len = Math.hypot(mid, 15 * rise)
      stair(run, y - 0.17, 0, len, 0.28, 1.89, stone, base, angle)
      for (const d of [-0.96, 0.96]) {
        stair(run, y - 0.08, d, len, 0.26, 0.13, 0xbab09e, base, angle)
        stair(run, y + 0.57, d, len, 0.81, 0.028, 0x759b8f, rail, angle)
        stair(run, y + 1.08, d, len, 0.054, 0.053, 0x53615c, base, angle)
        for (let j = 0; j <= 3; j++)
          stair(offset + (mid * j) / 3, 0.68 + (flight * 15 + j * 5) * rise, d, 0.04, 1.1, 0.05, ink)
      }
    }
    const center = mid + landing / 2
    stair(center, 2.64, 0, landing, 0.28, 2.05, stone)
    stair(center, 1.39, 0.54, 0.46, 2.78, 0.46, stone)
    for (const d of [-0.96, 0.96]) {
      stair(center, 3.35, d, landing, 0.94, 0.028, 0x759b8f, rail)
      stair(center, 3.86, d, landing, 0.054, 0.053, 0x53615c)
    }
    const slot = [point(-0.12, -1.13), point(length, -1.13), point(length, 1.13), point(-0.12, 1.13)]
    const crossing = point(.08,-9.36)
    const edge = [crossing, ...walkEdge.slice(0,-1), galleryPost(), walkEdge.at(-1), galleryJamb]
    const plan = [...edge, [-49, 24], [-41.35, 10.88], entry.rear]
    layer = 1
    slab(plan, 4.64, 0.78, stone, [slot])
    slab(plan, 9.52, 0.28, stone)
    furnishBridge({box,put,tube,beam,slab,plan,slot,edge,scene:levels[layer],detail})
    // The inclined glass keeps its street reflection. The clear upper
    // panels let a walker see the actual steps from the level bypass.
    const guard = new T.MeshBasicMaterial({ transparent:true, opacity:.13, depthWrite:false })
    const cap = new T.MeshStandardMaterial({ metalness:.38, roughness:.3, emissive:0x535548 })
    // Separate clear panes, a narrow stainless cap and a recessed shoe.
    // The inclined handrails remain visible through the level guard.
    function guardRun(s,d,len,n,across=false) {
      function piece(t,h,w,H,D,c,m) {
        stair(s+(across?0:t),deck+h,d+(across?t:0),across?D:w,H,across?w:D,c,m)
      }
      piece(0,.055,len,.11,.084,0x827969,cap)
      piece(0,1.044,len,.038,.052,0xd4cab6,cap)
      for(let j=0;j<n;j++){
        const pitch=len/n, t=(j+.5)*pitch-len/2
        piece(t,.563,pitch-.011,.925,.016,0x87bfae,guard)
        piece(t-pitch/2,.563,.013,.925,.016,0x5a786c,cap)
      }
    }
    for (const d of [-1.13,1.13]) guardRun((length-.12)/2,d,length+.12,8)
    guardRun(-.12,0,2.26,2,true)
    const pier = drivewayCanopy({ box, beam, put, tube, slab, soffit, metal, lamp, wood },
      entry.rear, walkEdge[0], walkEdge[1])
    // A recessed ground floor leaves the stairs open between the piers.
    layer = 0
    beam(-48.9, 10.05, -58.84, 12.13, 2.38, 4.76, 0.24, 0x9b8c7e)
    beam(-58.84, 12.13, -58.84, 18.02, 2.38, 4.76, 0.25, 0x85715c)
    beam(-58.84, 18.02, -67.84, 24.52, 2.38, 4.76, 0.25, 0x14292c, glass)
    beam(-67.84, 24.52, ...galleryJamb, 2.38, 4.76, 0.25, 0x465356)
    beam(-41, 5.07, -50.2, 5.07, 0.11, 0.22, 0.16, 0xa54538)
    beam(-50.2, 5.07, -54.64, 5.88, 0.11, 0.22, 0.16, 0xa54538)
    // A narrow cheek pier outside the stair shoe. The stair pitch,
    // tread widths and both rails keep the shared walk coordinates.
    stair(.45,2.22,-1.42,.24,4.44,.26,0x5b5146)
    stair(.45,.26,-1.42,.31,.32,.32,0x66503e)
    stair(.45,4.16,-1.42,.52,.23,.51,wood)
    // Outline the first landing from the lane without entering the stair
    // or moving either end of the existing handrails.
    box(pier[0],2.23,pier[1],.53,4.46,.54,0x433932)
    beam(-49.1,5.86,...pier,4.16,.35,.31,0x584333)
    const columns = [pier, [-56.73, 7.8], [-59.76, 8.63], [-60.42, 17.25], [-64.9, 20.54], [-69, 23.7]]
    for (const [x, z] of columns) {
      box(x, .24, z, .346, .23, .346, 0x393331, 0, metal)
      box(x, .38, z, .327, .052, .327, 0xaa8f70, 0, metal)
      box(x, 4.29, z, .38, .1, .38, 0x715542)
      box(x, 2.39, z, 0.29, 4.78, 0.29, 0x53443a)
      box(x, 4.55, z, 0.64, 0.28, 0.68, wood)
    }
    for (let i = 1; i < edge.length; i++) {
      const [x, z] = edge[i - 1],
        [X, Z] = edge[i]
      const len = Math.hypot(X - x, Z - z)
      const nx = (z - Z) / len,
        nz = (X - x) / len
      const run = (y, h, w, c, d = 0) => beam(x + nx * d, z + nz * d, X + nx * d, Z + nz * d, y, h, w, c)
      if (i > 1 && i < edge.length - 1) {
        layer = 0
        if (i === 2) beam(-54.64, 5.88, X, Z, 0.12, 0.24, 0.18, 0xa54538)
        else run(0.12, 0.24, 0.18, 0xa54538)
        const count = Math.ceil(len / 2.33)
        for (let j = 0; j < count; j++) {
          const u = i === 2 ? 0.39 + (0.58 * j) / count : (j + 0.5) / count
          bush(x + (X - x) * u - nx * 0.61, z + (Z - z) * u - nz * 0.61, 0.8 + rand() * 0.48)
        }
      }
      layer = 1
      run(9.58, 0.25, 0.38, 0x544840)
      run(5.04, 0.82, 0.27, 0x342e2d)
    }
  }
  // A freestanding louver screen runs across the entry and turns above
  // the taxi directory. Blade pitches and the window reveals are inferred
  // from the driver view, not dimensions of the upper-storey plan.
  function screenBay(from, to, wing, cladding) {
    const dx = to[0] - from[0],
      dz = to[1] - from[1]
    const length = Math.hypot(dx, dz),
      yaw = Math.atan2(-dz, dx)
    // Positive depth runs into the building, behind the screen.
    function panel(u, y, d, w, h, thickness, c, m) {
      box(
        from[0] + (dx * u + dz * d) / length,
        y,
        from[1] + (dz * u - dx * d) / length,
        w,
        h,
        thickness,
        c,
        yaw,
        m,
      )
    }
    const span = (y, h, d, t, c, m) => panel(length / 2, y, d, length, h, t, c, m)
    const top = wing ? 10.69 : 9.44
    const frame = 0x506474
    const pane = new T.MeshPhongMaterial({
      envMap: sky,
      reflectivity: 0.2,
      combine: T.MixOperation,
      emissive: wing ? 0x214963 : 0x132930,
    })
    // Two recessed openings in the bridge and a long ribbon on the return.
    span(7.04, 4.88, 1.14, 0.22, 0xc0c2c7, cladding)
    if (wing) span(9.84, 0.76, 1.14, 0.22, 0xc2c7ca, cladding)
    const openings = wing
      ? [[2.42, length - 0.32]]
      : [
          [1.24, 3.48, true],
          [5.12, 7.18],
        ]
    for (const [left, right, transom] of openings) {
      const mid = (left + right) / 2,
        w = right - left
      panel(mid, 6.81, 0.97, w, 2.44, 0.21, frame)
      panel(mid, 6.81, 0.83, w - 0.17, 2.28, 0.1, 0x25415a, pane)
      if (transom)
        panel(mid, 6.54, 0.76, w - 0.28, 1.66, 0.03, 0x1f6487, new T.MeshPhongMaterial({ emissive: 0x1c5274 }))
      if (!wing) panel(mid, 7.68, 0.75, w, 0.14, 0.08, ink)
      const count = Math.ceil(w / 1.26)
      for (let j = 1; j < count; j++) panel(left + (w * j) / count, 6.81, 0.76, 0.06, 2.33, 0.08, ink)
      for (const y of [5.61, 8.01]) panel(mid, y, 0.89, w + 0.12, 0.1, 0.48, 0x535357)
    }
    // Keep the openings legible between the dense sill and header bands.
    span(4.62, 0.29, 0.05, 0.32, 0x504a4b)
    for (const [low, high, n, h] of [
      [4.8, 5.71, 9, 0.046],
      [5.71, 7.78, 9, 0.073],
      [7.78, 8.72, 10, 0.048],
      [8.72, top, wing ? 8 : 3, 0.077],
    ]) {
      const pitch = (high - low) / n
      for (let i = 0; i < n; i++) span(low + pitch * (i + 0.5), h, 0, 0.144, 0xb1bbc1)
    }
    const bays = Math.round(length / 1.09)
    // The first upright of the return is shared by both screens.
    for (let j = 0; j < (wing ? bays + 1 : bays); j++) {
      const u = (j * length) / bays
      panel(u, (4.57 + top) / 2, -0.07, 0.047, top - 4.45, 0.073, frame)
      for (const y of [5.68, 7.8, 8.72, top - 0.08]) panel(u, y, 0.36, 0.064, 0.061, 0.91, frame)
    }
    span(top, 0.07, -0.01, 0.1, frame)
  }
  function finishBridge() {
    const { left, fold, right, jamb } = entry
    // Tie the bridge deck into the existing gallery behind the storefront.
    const forecourt = [[-41.35, 10.88], [-32.88, 23.09], [-30.6, 19.85], jamb, left, fold, entry.rear]
    slab(forecourt, 4.63, 0.23, stone)
    slab(forecourt, 9.24, 0.21, stone)
    const cladding = new T.MeshStandardMaterial({ roughness: 0.77, emissive: 0x555e6d })
    // The retail hall projects over the taxi pocket. Wrap its existing
    // glass with the same blades as the bridge instead of clipping the
    // return behind that facade. Keep the directory on its ground pier.
    const bend = detail?.connected ? [-35.37,-3.53] : fold
    const end = detail?.connected ? [-23.23,-4.01] : right
    screenBay(left, bend, false, cladding)
    screenBay(bend, end, true, cladding)
    beam(...right, -23.23, -8.36, 7.44, 5.88, 0.2, blue, glass)
    // Short rooftop shade behind the left end of the bridge.
    beam(-36.5, 6.31, -37.28, -1.32, 10.24, 1.66, 0.12, blue, glass)
    box(-38.27, 10.99, 2.66, 4.85, 0.2, 8.01, 0x635c55, 0.1)
    for (let j = 0; j <= 4; j++) box(-36.47 - j * 0.19, 10.29, 6.31 - j * 1.91, 0.09, 1.76, 0.1, ink)
    beam(...left, ...jamb, 9.27, 1.03, 0.35, 0xbbaa93)
    beam(...jamb, -30.6, 19.85, 7.26, 4.94, 0.27, stone)
    // North frontage steps down towards the rotunda.
    const fascia = [[-65.02, -2.31], [-55.13, -1.92], entry.rear]
    // The stair looks through the open upper arcade at the room
    // wing beyond. Keep the surveyed roof and the driveway supports.
    for (let i = 1; i < fascia.length; i++) {
      const [x,z]=fascia[i-1], [X,Z]=fascia[i]
      const n=Math.ceil((X-x)/4)
      beam(x,z,X,Z,5.14,.36,.45,ink)
      beam(x,z,X,Z,9.86,.78,.44,white)
      for(let j=0;j<=n;j++){
        const t=j/n
        if(j || i===1) box(x+(X-x)*t,7.42,z+(Z-z)*t,.29,4.19,.32,white)
      }
      // Lattice on the return only. Leave the span facing the drive open.
      if(i===2){
        for(let j=0;j<18;j++)beam(x+3.7,z+.23,X,Z,5.43+j*.23,.07,.095,wood)
        for(let j=0;j<22;j++)box(x+3.7+j*.51,7.42,z+.23+j*.031,.058,4.17,.091,wood)
      }
    }
    // Recessed bays facing the landing, beyond the upper parapet.
    // The window rhythm is estimated from the view through the slats.
    const reveal=new T.MeshStandardMaterial({roughness:.79,emissive:0xa89e8c})
    const lightGlass=new T.MeshStandardMaterial({roughness:.31,emissive:0x395666})
    for(let i=0;i<11;i++){
      const x=-66.2+3.07*i,z=-15.83+.105*(x+65)
      for(let j=-2;j<6;j++){
        const y=12.84+2.83*j
        box(x,y,z,3.1,2.84,.54,white,-.105,reveal)
        box(x,y,z+.33,2.41,2.19,.12,0x58707d,-.105,lightGlass)
        box(x,y,z+.46,.096,2.28,.11,white,-.105)
        box(x,y-1.21,z+.71,3.09,.23,1.17,white,-.105,reveal)
        box(x,y-.72,z+1.16,2.95,.67,.074,0x889a9b,-.105,glass)
      }
    }
    const arcade = [...fascia, fold, right, [-23.23, -8.36], [-22, -11], [-27.43, -11.45], [-65.02, -15.48]]
    // Follow the saved roof edge above the recessed screens. They
    // meet the directory under the overhang.
    slab(arcade, 10.19, 0.21, white)
    // Low planting under the open bays, clear of the turn below.
    for(let j=0;j<24;j++){
      const x=-64+j*.56,z=-3.12+(x+64)*.054
      if(detail)put(detail.crown,x,5.34,z,.68,.72+.26*cos(5*j),.67,0x80a248,j,detail.foliage)
      else put(leaf,x,5.34,z,.68,.72+.26*cos(5*j),.67,0x80a248,j)
    }
    beam(-64,-3.12,-51,-2.42,5.07,.39,.92,0xb4ab96)
    // The roof outline is visible from above, but the front of the
    // screen is skylit in the drive. Approximate the lip as glazing.
    const canopy = new T.MeshPhongMaterial({
      envMap: sky,
      reflectivity: 0.28,
      combine: T.MixOperation,
      emissive: 0x93acba,
      transparent: true,
      opacity: 0.21,
      depthWrite: false,
    })
    const tip = [-27.43, -0.5]
    const joinZ = fold[1] + ((right[1] - fold[1]) * (tip[0] - fold[0])) / (right[0] - fold[0])
    slab([fascia.at(-1), tip, [tip[0], joinZ], fold], 10.19, 0.16, 0xdbe1e3, [], canopy)
    beam(...fascia.at(-1), ...tip, 10.29, 0.046, 0.068, 0x889095)
    slab(arcade, 4.48, 0.41, stone)
    for (let j = 0; j < 16; j++) {
      const x = -64 + j * 2.25
      if(x < -44)continue
      box(x, 7.52, -13.73 + j * 0.24, 2.32, 4.86, 0.18, blue, -0.106, glass)
      box(x, 7.52, -13.55 + j * 0.24, 0.12, 4.96, 0.21, ink)
    }
    beam(-65, -2.31, -65, -14, 7.56, 5.35, 0.32, stone)

    layer = 0
  }
  link()
  function garden() {
    // Keep the same pour across the exit and through the turn to G.
    // The concrete ends under the raised tiles of the pickup lane.
    slab([[-51, -1.9], [-59, -4], [-68, -7], [-78, 2], [-88, 14], [-97, 29],
      [-102, 43], [-103, 49], bay(-20, 6), bay(3.5, 6), bay(3.5, -5.3),
      [-78, 45], [-67, 25], [-52, 9]], .001, .005, 0xc9b1a7, [], court)
    // Long open forecourt. Kerb turns southwest outside the shop wing.
    const edge = [
      [-32, -24],
      [-57, -16.36],
      [-68, -7],
      [-78, 2],
      [-88, 14],
      [-97, 29],
      [-102, 43],
      [-103, 49],
    ]
    for (let j = 1; j < edge.length; j++) {
      const [x, z] = edge[j - 1],
        [X, Z] = edge[j],
        l = Math.hypot(x - X, z - Z)
      // The curved edge of outerDrive already borders the first planting strip.
      if (j > 1) beam(x, z, X, Z, 0.105, 0.21, 0.24, stone)
      const n = (z - Z) / l,
        m = (X - x) / l
      const spacing = j === 2 ? 1.45 : 1.35
      for (let k = 0; k < l; k += spacing) {
        const u = x + ((X - x) * k) / l,
          v = z + ((Z - z) * k) / l
        if (j > 1) box(u + 6 * n, -0.036, v + 6 * m, 12, 0.15, 1.5, 0x627b3e, Math.atan2(-m, n))
        bush(u + n * 4, v + m * 4, 1.38 + rand())
        if (detail && j > 2) {
          // Low leaves shade the exposed soil without hiding the cone line.
          const a = 2.4*k + j
          const h = .76 + .23*sin(a)
          put(detail.crown, u+n*1.52, .39, v+m*1.52, 1.35, h, 1.18, 0x87a74b, a, detail.foliage)
          for (let r = 0; r < 3; r++)
            put(detail.blades[2], u+n*1.63, .4, v+m*1.63, .62, h, h, 0xb0c661, a+r*2.1, detail.leaf)
        }
        if (k % 5 < 1.35) {
          // Across the first bridge sightline there is a low verge.
          // The taller crowns start farther round the outside of the bend.
          const height = 6 + rand() * 4
          const setback = detail?.connected ? 9 : 7
          if (detail?.connected && (j < 5 || j === 5 && k < 11)) {
            // Keep the central view over the hedge. Use a low clump at
            // each of the former trunk stations and retain the seed stream.
            for (let r = 0; r < 15; r++) {
              const size = .74 + rand() * .45
              const tilt = (rand() - .5) * .24
              put(detail.blades[r % 4], u + n * 2.9, .49, v + m * 2.9,
                .76, size, size, 0xafce81, r * 2.4, detail.leaf, tilt)
            }
          } else palm(u + n * setback, v + m * setback, height)
        }
      }
    }
    for (let i = 0; i < 8; i++) cone(-72 - i * 1.45, 6 + i * 1.65)
    for (let j = 0; j < 26; j++) {
      const x = -110 + 1.42 * j,
        z = 23 - j * 1.58
      bush(x, z, 1.1 + rand())
      if (j % 3 === 1) {
        const h = 3 + rand() * 2
        put(tube, x, h / 2, z, 0.16, h, 0.16, wood)
        for (let k = 0; k < 8; k++)
          put(
            leaf,
            x + rand() * 4 - 2,
            h + rand() * 2,
            z + rand() * 4 - 2,
            2,
            1 + rand(),
            2,
            k % 2 ? 0x415937 : 0x5b7946,
          )
      }
    }
    if (detail) {
      // Set back the planting behind the same kerb, clear of all three lanes.
      for (let j = 0; j < 10; j++) {
        const x = -53.96 - j * .29, z = -2.63 + Math.sin(j) * .23
        put(detail.crown, x, 1.09, z, 1.04, 1.04, .79, 0x739840, j, detail.foliage)
        put(detail.blades[1], x, .48, z, 1.4, 1.81, 1.81, 0x86a847, 2.4 * j, detail.leaf)
      }
      for (let j = 0; j < 53; j++) {
        const x = -81 - .62 * j, z = -9 + j * .89
        put(detail.crown, x, 1.2, z, 3.3, 2.2 + cos(j), 3, 0x719142, j, detail.foliage)
      }
    }
    if(detail?.connected){
      // A low, continuous planted island ends before the cone line.
      const bed=[[-65.48,-2.1],[-63.9,-2.12],[-62.88,-1.62],[-62.66,-.82],
        [-62.78,3.63],[-63.17,4.54],[-63.83,4.86],[-65.06,4.44],[-65.48,3.58]]
      slab(bed,0,.12,0x4b4c35)
      bed.forEach(([x,z],i)=>beam(x,z,...bed[(i+1)%bed.length],.11,.22,.14,0xc4af88))
      for(let i=0;i<19;i++){
        const x=-64.1+.56*cos(2.1*i),z=-1.53+.32*i
        const h=.92+.31*cos(.7*i)
        put(detail.crown,x,.6,z,.83,h,.86,0x749544,2.4*i,detail.foliage)
        detail.shrub(put,x,z,h+.42,1+i*.67)
        put(detail.blades[1],x,.53,z,.72,h,h,0xacc65d,2.4*i,detail.leaf)
      }
      // Tuck the planting against the back of the turning kerb.
      for(let i=0;i<7;i++){
        const x=-60.9-i*.43,z=-1.33+i*.56
        detail.shrub(put,x,z,.94+.33*sin(i),i*2.08)
      }
      // Join the planted island and the verge. No raised edge
      // crosses the paved strip on the lane side of the cones.
      const verge=[[-55.02,-1.79],[-57.2,-1.58],[-60.36,-1.15],
        [-61.58,-.34],[-62.17,1.46],[-62.47,3.54],[-63.12,4.62],
        [-64.02,4.95],[-65.19,4.58],[-67.42,5.62],[-71.18,9.24],[-76,13]]
      slab([...verge,[-74,1],[-64,-3.5],[-55,-3.6]],.015,.105,0x617147)
      for(let i=1;i<verge.length;i++){
        const a=verge[i-1],b=verge[i]
        beam(...a,...b,.117,.23,.18,0xada490)
        beam(...a,...b,.232,.02,.18,0xcab89c)
      }
      // Continue the red walk edge around the service wing corner.
      beam(-70.35,23.92,-72.36,27.18,.117,.22,.18,0x993e35)
      beam(-72.36,27.18,-72.08,29.14,.117,.22,.18,0x993e35)
      // The end of the cone line meets the planted edge of the court.
      for(let i=0;i<6;i++)cone(-65.94-i*1.4,4.82+i*1.4)
      for(let i=0;i<27;i++){
        const x=-65.72-i*.46, z=3.06+i*.46
        const h=.79+.32*cos(i*.77)
        put(detail.crown,x,.42,z,.97,h,1.03,0x83a447,i*2.3,detail.foliage)
        put(detail.blades[2],x,.28,z,.75,h,h,0xaac968,i*1.7,detail.leaf)
      }
      for(const [x,z,h] of [[-64.42,-1.24,1.39],[-64.02,.35,1.17],[-64.14,2.1,1.05]]){
        put(tube,x,h/2,z,.12,h,.12,0xb9a585,0,detail.bark)
        for(let j=0;j<12;j++)
          put(detail.blades[j%4],x,h,z,.67,1.03,1.03,0xbcd261,2.4*j,detail.leaf,.18*cos(j))
      }
    }
    if(detail?.connected){
      // The lawn is inside the old paving outline. Keep a continuous
      // grass shoulder behind the kerb as the road bends toward G.
      const rim=[[-68,7],[-76,13],[-82,20],[-87,27],[-91,35],[-95.4,43],[-98.5,49]]
      slab([...rim,[-110,47],[-110,8],[-80,1]],.012,.095,0x638447)
      for(let i=1;i<rim.length;i++)
        beam(...rim[i-1],...rim[i],.076,.15,.21,0xb6aa98)
    }
    // One continuous wall runs from the screened gallery to the canopy.
    arrivalWing()
    // Narrow verge at the approach to the G canopy.
    beam(-101.85, 49.22, -98.78, 41.92, 0.07, 0.16, 1.85, 0x627b3e)
    beam(-101.03, 49.56, -97.96, 42.26, 0.1, 0.2, 0.15, stone)
    for (let i = 0; i < 11; i++) bush(-101.8 + i * 0.29, 49 - i * 0.69, 0.87 + i * 0.046)
  }
  const wingEdge = [galleryJamb, [-73.22, 38.8], [-79.32, 49.89], [-74.58, 59.06]]
  function arrivalWing() {
    // End of gallery, the recessed service wall and the near canopy jamb.
    const corners = [...wingEdge, [-79.37, 67.6]]
    const wall = 0xc3c6c4
    for (let i = 1; i < corners.length; i++) {
      const [x, z] = corners[i - 1],
        [X, Z] = corners[i]
      const len = Math.hypot(X - x, Z - z),
        nx = (Z - z) / len,
        nz = (x - X) / len
      function run(offset, y, h, d, c) {
        beam(x + offset * nx, z + offset * nz, X + offset * nx, Z + offset * nz, y, h, d, c)
      }

      run(-0.012, 0.41, 0.82, 0.055, 0x827365)
      for (const y of [3.2, 6.5, 9.8, 13.1]) run(-0.025, y, 0.056, 0.061, 0x898986)
      for (let j = 1; j < len - 1; j += 6) {
        const t = j / len
        box(
          x + t * (X - x) - nx * 0.052,
          8.24,
          z + t * (Z - z) - nz * 0.052,
          1.1,
          0.69,
          0.095,
          ink,
          Math.atan2(z - Z, X - x),
        )
      }
      if (i < 4) {
        run(-0.64, 0.34, 0.68, 1.34, 0x907861)
        for (let j = 0.55; j < len; j += 0.98) {
          const t = j / len
          bush(x + t * (X - x) - nx * 0.89, z + t * (Z - z) - nz * 0.89, 1.35 + 0.52 * rand())
        }
      }
    }
    const outline = new T.Shape(
      [...corners, [-48, 80], [-31, 44], [-32.88, 23.09], [-41.35, 10.88], [-49, 24]].map(
        ([x, z]) => new T.Vector2(x, -z),
      ),
    )
    const wing = new T.ExtrudeGeometry(outline, { depth: 8.94, bevelEnabled: false })
    wing.rotateX(-PI / 2)
    // Leave the inside hollow for the continuous gallery to the lobby.
    if (!detail?.connected) put(wing, 0, 0, 0, 1, 1, 1, wall)
    else {
      for (let i=1;i<corners.length;i++)
        beam(...corners[i-1],...corners[i],4.47,8.94,.18,wall)
    }
  }
  garden()
  function dropoff() {
    function b(s, y, q, w, h, d, c, m) {
      const [x, z] = bay(s, q)
      box(x, y, z, w, h, d, c, -bayAngle, m)
    }
    // G level. Main doors recessed into the right wall, open upper slot
    // beyond the end of the canopy. Separate bridge further down the lane.
    for (const [lo, hi] of [
      [-1, 12.6],
      [18.6, 33],
    ]) {
      // The first opening is a separate, closed side door. Stop the
      // stone courses at the two reveals, including their collision.
      const left=.72, right=3.12, head=4.56
      function course(a,e,y,h,q,d,color,material,gap=0) {
        function piece(start,end) {
          if(end-start>gap)b((start+end)/2,y,q,end-start-gap,h,d,color,material)
        }
        if (y-h/2>=head || e<=left || a>=right) piece(a,e)
        else {
          piece(a,left)
          piece(right,e)
        }
      }
      course(lo,hi,4.27,8.54,5.42,.52,stone)
      if(lo<left){
        b(1.92,6.55,5.42,2.4,3.98,.52,stone)
        for(const u of [left-.09,right+.09])b(u,2.28,5.66,.18,4.56,1.12,stone)
        b(1.92,4.535,5.68,2.4,.05,1.18,wood)
        b(1.92,.092,5.61,2.4,.184,1.14,stone)
        b(1.92,2.24,6.22,2.4,4.48,.15,ink)
      }
      for (let i = 0; i < 11; i++) {
        const start = lo - (i % 2) * 0.68
        for (let j = start; j < hi; j += 1.36) {
          const a = Math.max(j, lo),
            e = Math.min(j + 1.36, hi)
          course(a,e,i*.76+.38,.749,5.13,.081,
            [0xb8ae9f, 0xc4b9a8, 0xada597, 0xbab1a4][Math.floor(rand() * 4)],
            detail?.masonry,.012,
          )
        }
      }
    }
    if (!detail?.connected) b(15.6, 6.02, 5.4, 6, 5.08, 0.5, stone)
    // Only the standalone study needs its own glazing. In the
    // connected site the fixed lobby facade carries the complete frame.
    if (!detail?.connected) {
      for (let j = 0; j < 6; j++) if(j<1 || j>4) b(13.1 + j, 1.73, 5.92, 0.92, 3.37, 0.04, 0x82674c, glass)
      for (let j = 0; j <= 6; j++) if(j<=1 || j>=5) b(12.6 + j, 1.75, 5.85, 0.09, 3.5, 0.17, ink)
      b(15.6, 2.67, 5.83, 6, 0.12, 0.17, ink)
      b(15.6, 3.5, 5.38, 6.2, 0.23, 1.3, wood)
    }
    b(15, 0.09, 4.71, 31, 0.18, 0.72, stone)
    b(23.5, 4.47, -5.1, 17, 8.94, 0.51, stone)
    for (let row = 0; row < 11; row++) {
      for (let k = 0; k < 13; k++)
        b(
          15.62 + 1.26 * k,
          0.42 + 0.8 * row,
          -4.81,
          1.25,
          0.79,
          0.09,
          [0xb4a99b, 0xc5b7a8, 0xbfb4a9][(k * 7 + row * 2 + Math.floor(k / 3)) % 3],
        )
    }
    slab([bay(15, -5.15), bay(40, -5.15), [-40, 82], [-54, 65], [-74.58, 59.06]], 0, 12.4, stone)
    b(23.5, 0.17, -4.66, 17, 0.34, 0.5, white)
    // Ring 65 controls the upper floor only. The G-level arcade is open.
    const coastCorner = [-103.248, 67.203]
    const coastEnd = [-141.63, 128.05]
    const frontage = [
      [-78.976, 67.783],
      [-110.747, 49.785],
      [-116.165, 60.426],
      coastCorner,
    ]
    const leftJamb = -9
    const rightJamb = 3.4
    const frontAt = (s) => bay(s, -5.06)
    // At 26–31 s the sky stays visible between the supports above a
    // low return. The glazing is set back behind that gap.
    b((rightJamb + 15) / 2, 4.47, -5.1, 15 - rightJamb, 8.94, 0.51, stone)
    b(-2.1, 4.47, 5.65, 4.2, 8.94, 1.3, stone)
    if (detail?.connected) {
      // A garden-side return, set back from the fascia. Keep the gap
      // between the low wall and the ceiling open towards the trees.
      for (const [x, z] of [[-99.55, 51.35], [-101.62, 60.34]])
        box(x, 4.21, z, .78, 8.42, .78, stone)
      const corner = [-101.54, 61.92]
      const end = bay(-.35, 5.67)
      const glassEnd = bay(3.2, 7.74)
      for (const [a, b] of [[[-101.23, 54.28], corner], [corner, end]]) {
        beam(...a, ...b, 1.46, 2.92, .48, 0x756b5d)
        beam(...a, ...b, 2.97, .11, .56, stone)
      }
      const back = [-101.32, 63.85]
      beam(...back, ...glassEnd, 3.4, 6.8, .21, 0x537485, glass)
      for (let i = 0; i <= 5; i++) {
        const t = i / 5
        box(back[0] + t * (glassEnd[0] - back[0]), 4.72,
          back[1] + t * (glassEnd[1] - back[1]), .085, 4, .14, ink)
      }
      for (const y of [2.8, 5.6, 6.7]) beam(...back, ...glassEnd, y, .11, .27, ink)
      beam(...back, ...glassEnd, 1.42, 2.84, .24, stone)
      beam(...glassEnd, ...bay(3.2, 5.66), 3.4, 6.8, .2, stone)
    } else {
      b(-9.1, 1.46, 5.67, 9.8, 2.92, 0.65, 0x696763)
      b(-9.1, 2.97, 5.67, 9.8, 0.11, 0.78, stone)
      for (const q of [-4.6, 4.8]) b(-17.45, 4.47, q, 0.82, 8.94, 0.82, stone)
      b(-14.3, 4.47, 5, 0.52, 8.94, 0.54, stone)
      // The set-back glass sits outside the pickup cut, on the seaward
      // side of the hotel. Keep its complete wall and mullions together.
      layer = 2
      b(-9, 3.5, 11, 12, 7, 0.36, stone)
      for (let i = 0; i < 12; i++) {
        b(-14.5 + i, 4.75, 10.73, 0.98, 3.88, 0.12, blue, glass)
        b(-15 + i, 4.75, 10.62, 0.07, 4, 0.13, ink)
      }
      for (const y of [2.8, 5.6, 6.7]) b(-9, y, 10.62, 12, 0.09, 0.15, ink)
      for (let i = 0; i < 6; i++) {
        const u = -14.9 - i * 1.8
        b(u, 1.46, 5.67, 1.79, 2.92, 0.65, 0x696763)
        b(u, 2.97, 5.67, 1.8, 0.11, 0.78, stone)
        b(u, 1.1, 5.31, 1.79, 0.18, 0.08, 0x494740)
      }
      const outside = bay(-24.8, 5.67),
        turn = bay(-27, 1.25)
      beam(...outside, ...turn, 1.46, 2.92, 0.65, 0x696763)
      beam(...outside, ...turn, 2.97, 0.11, 0.78, stone)
      b(-26.95, 1.46, -1.24, 0.65, 2.92, 5.1, 0x696763)
      b(-26.95, 2.97, -1.24, 0.78, 0.11, 5.1, stone)
      b(-22.7, 0.03, -1.7, 8.1, 0.12, 12.6, 0x6b803f)
      for (let j = 0; j < 5; j++) {
        const [x, z] = bay(-19.6 - j * 1.25, 3.4)
        bush(x, z, 1.32 + Math.sin(j) * 0.28)
      }
      for (let i = 0; i < 8; i++) {
        const [x, z] = bay(-19.6 - i * 0.8, 6.65)
        bush(x, z, 2.47 + 0.33 * sin(i))
      }
    }
    layer = 2
    pickupSideDoor((s,y,q,...args)=>b(s,y,q+1.1,...args), {
      glass: new T.MeshPhongMaterial({
        envMap: sky, reflectivity: .055, combine: T.MixOperation, emissive: 0x0c1514,
      }),
      masonry: detail?.masonry, metal, lamp, wood,
    })
    b(-0.69, 4.27, 5.31, 0.61, 8.54, 0.78, stone)
    for (let j = 0; j < 6; j++) b(19.4 + j * 2, 3.03, 5, 0.06, 6, 0.06, 0x857966)
    b(32.1, 5.75, 0, 0.48, 3.5, 10.5, wood)
    for (let side of [-1, 1]) b(32.1, 2, side * 4, 0.53, 4, 2.2, stone)
    b(45, 2.4, 0, 0.89, 4.8, 14, 0x94867b)

    for (let s of [6.5, 21, 25.6]) b(s, 3.1, 4.79, 0.34, 6.2, 0.52, stone)
    layer = 1
    b(18.15, 8.69, 0, 29.5, 0.47, 10.45, wood)
    for (let k = 2; k < 18; k++) b(1 + k * 2, 8.41, 0, 0.078, 0.13, 10, stone)
    for (let j = 0; j < 6; j++) b(27.69, 4.61 + 0.144 * j, 0, 0.12, 0.1, 10.3, wood)
    b(29.55, 4.94, 0, 3.5, 0.86, 10.3, wood)
    b(29.55, 5.48, 0, 3.56, 0.17, 10.34, ink)
    b(27.8, 6.05, 0, 0.1, 1.15, 10.1, blue, glass)
    for (let i = -4; i <= 4; i++) b(27.72, 6.03, i, 0.1, 1.28, 0.056, ink)
    b(27.75, 6.64, 0, 0.11, 0.08, 10.16, ink)
    // One shared footprint, including the seaward return above the drive.
    const rear = [
      coastEnd,
      [-125.35, 140.18],
      [-110.49, 120.58],
      [-36.11, 165.64],
      [-3.32, 116.39],
      [-36.76, 96.87],
      [-4.2, 91.33],
      [15.91, 79.93],
      [-11.66, 31.94],
      [-17.47, 27.74],
      [-10.41, 16.67],
      [-20.62, 8.63],
      [-32.88, 23.09],
      [-41.35, 10.88],
      [-49, 24],
    ]
    // The tower shadow in the overhead image runs across the pool.
    // End the upper storey at the hotel jamb. Only the thin roof below
    // continues over the car lane (field frames 20–30 s).
    // Retain the surveyed shop corner (lines 17–20). Its hotel-side
    // end meets the original entrance by a low roof over open columns.
    const hotelReturn = [wingEdge[3], [-79.37, 67.6], [-64, 67.6]]
    const canopyCorner = [-88.5,55.1]
    const podium = detail?.connected
      ? [...wingEdge.slice(0, 3), ...hotelReturn, [-43,53], [-33,41], ...rear.slice(8)]
      : [...wingEdge, ...frontage, ...rear]
    if (detail?.connected) {
      const face = [wingEdge[2], ...hotelReturn]
      beam(...face[2],...face[3],4.47,8.94,.24,stone)
      // Open porte-cochere, with a timber soffit and a recessed
      // band of windows above the garden-facing stone base.
      slab([wingEdge[2], canopyCorner, frontAt(3.4), hotelReturn[1], wingEdge[3]],8.42,.5,wood)
      beam(...canopyCorner,...wingEdge[2],8.75,.36,.25,stone)
      box(-88.48,4.21,55.06,.69,8.42,.69,stone)
      const rim = [...wingEdge.slice(0,2), ...face]
      for (let i=1;i<rim.length;i++){
        const [x,z]=rim[i-1], [X,Z]=rim[i]
        const a=Math.atan2(z-Z,X-x), u=cos(a), v=-sin(a)
        const len=Math.hypot(X-x,Z-z), n=Math.ceil(len/1.55)
        function strip(s,h,d,w,t,b,color,mat){
          box(x+u*s-v*d,h,z+v*s+u*d,w,t,b,color,a,mat)
        }
        for (let j=0;j<n;j++){
          const s=(j+.5)*len/n
          strip(s,11.96,.09,len/n-.07,4.13,.13,blue,glass)
          strip(j*len/n,11.96,.16,.082,4.26,.2,ink)
        }
        for (const y of [9.85,12.8,14.06])strip(len/2,y,.13,len,.12,.22,ink)
        strip(len/2,14.43,.26,len,.34,.65,stone)
      }
    }
    slab(podium, 8.94, 0.45, stone)
    slab(podium, 9.39, 6.11, white)
    if(detail?.connected){
      // Parapets follow the actual roof, never the pool-side shadow.
      for(let i=0;i<podium.length;i++)
        beam(...podium[i], ...podium[(i+1)%podium.length],15.73,.48,.18,stone)
      // Low screened plant on the inland side, set back from the edge.
      for(let j=0;j<3;j++){
        const x=-64+j*5.3
        box(x,15.62,44,4.6,.24,7.2,0xb7ab99)
        for(let i=0;i<3;i++){
          box(x,16,41.8+i*2.2,3.8,.72,1.9,0xbcb8b1)
          for (const k of [-1,1]) put(tube,x+k*.94,16.37,41.8+i*2.2,.68,.06,.68,0x696964)
        }
      }
    }
    // Outside faces follow the same corner stations as the floor above.
    for (const [a, b] of [
      [
        [-20.62, 8.63],
        [-10.41, 16.67],
      ],
      [
        [-41.35, 10.88],
        [-32.88, 23.09],
      ],
    ]) {
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.36)
      const at = (t) => [a[0] + (b[0] - a[0]) * t + 0.21, a[1] + (b[1] - a[1]) * t - 0.25]
      const atRestaurant = a[0] === -20.62
      const mullion = atRestaurant ? 0xd5dce4 : ink
      beam(...at(0.12), ...at(0.88), 12.38, 5.35, 0.29,
        atRestaurant ? 0x36567c : blue, atRestaurant ? streetGlass : glass)
      for (let j = 0; j <= n; j++) {
        const [x, z] = at(0.12 + (0.76 * j) / n)
        box(x, 12.38, z, 0.36, 5.4, 0.36, mullion)
      }
      for (const y of [9.76, 12.3, 14.99]) beam(...at(0.12), ...at(0.88), y, 0.13, 0.44, mullion)
    }
    for (let i = 0; i < podium.length; i++) {
      const a = podium[i],
        b = podium[(i + 1) % podium.length]
      beam(...a, ...b, 9.39, 0.19, 0.18, wood)
    }
    if (detail?.connected)
      slab([bay(0, 7), bay(63, 7), [-37, 104], bay(0, 13)], 0, 8.88, white)
    else slab([bay(0, 7), bay(63, 7), [-37, 104], ...rear.slice(0, 4).reverse(), coastCorner], 0, 8.88, white)
    slab([bay(0, 5.1), bay(32, 5.1), bay(32, 7.4), bay(0, 7.4)], 4.45, 4.46, stone)
    // The leading edge is above the turning lane, not a wall at grade.
    const nose = detail?.connected
      ? [frontAt(rightJamb), canopyCorner, [-101.7, 47.55], [-101.94, 62.3], bay(-1.4, 5), bay(rightJamb, 5.15)]
      : [frontAt(rightJamb), frontAt(leftJamb), bay(leftJamb, 5), bay(rightJamb, 5.15)]
    const trim = detail?.pickupTrim ?? base
    slab(nose, 8.42, 0.5, wood, [], trim)
    for (let i = 1; i < nose.length; i++) {
      beam(...nose[i - 1], ...nose[i], 8.81, 0.4, 0.26, stone, trim)
    }
    for (let j = detail?.connected ? 4 : 0; j < 9; j++) {
      const s = -8.52 + j * 1.4
      b(s, 8.37, 0, .12, .14, 10, wood, detail?.timber)
      for (const q of [-2.75,2.75]) {
        b(s + .56, 8.397, q, .245, .068, .245, ink, metal)
        b(s + .56, 8.353, q, .156, .025, .156, white, lamp)
      }
    }
    layer = 0
    b(rightJamb, 4.2, -4.7, 0.67, 8.4, 0.67, stone)
    const park = (i, s, q, color) => car(i, bay(s, q)[0], 0.016, bay(s, q)[1], PI / 2 - bayAngle, color)
    // Keep the vehicles on the same grid as the pickup bay. Stop short
    // of the clear passage from the passenger side to the hotel door.
    if (detail) {
      park(1, 8.48, 3.59, 0x255055)
      park(0, 17.1, 1.61, 0xb8c4cd)
      park(2, 20.3, -1.52, white)
      for(const [s,q] of [[8.48,3.59],[17.1,1.61],[20.3,-1.52]])
        detail.barriers.add(...bay(s,q),4.85,2.14,-bayAngle)
      detail.threshold(b, beam, trim, detail.masonry)
      return
    }
    park(1, 11.4, 3.05, 0x255055)
    park(0, 16.9, 1.62, 0xb8c4cd)
    park(2, 20.3, -1.52, white)
  }
  dropoff()
  approach()
  for (const { layer, g, m, list } of batches) {
    const mesh = new T.InstancedMesh(g, m, list.length)
    list.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color)
    })
    mesh.castShadow = mesh.receiveShadow = true
    levels[layer].add(mesh)
  }
  return { levels, sky }
}
