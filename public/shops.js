import { giftWindow, petalVeins } from './retail-finishes.js'
import * as T from './three.module.min.js'
import { shops } from './shop-plan.js'
import { survey, roomGrid } from './site-grid.js'
import { lite, safe } from './render-profile.js'

// Single atlas for counter menus, woven panels and wall graphics. No
// external images on the street or one material/texture per product.
function counterArt() {
  const canvas = document.createElement('canvas'),
    scale = lite ? 0.5 : 1
  canvas.width = 1024 * scale
  canvas.height = 2048 * scale
  const g = canvas.getContext('2d')
  g.scale(scale, scale)
  const cards = [
    ['little PIKA’S', '#723025', 'Benedict|Chamorro Sausage|Curry Moco|Pancakes|Iced Tea'],
    ['Meskla  Dos', '#97251d', 'The Burgers|Shrimp Burger|Sandwiches|BBQ Plates|Fries'],
    ['HONOLULU COFFEE', '#152021', 'Kona Coffee|Caffè Latte|Mocha|Cold Brew|Island Tea'],
    ['Häagen-Dazs', '#781832', 'Vanilla|Macadamia Nut|Mango|Belgian Chocolate|Strawberry'],
    ['Onigiri Seven', '#433456', 'Salmon|Tuna Mayo|Teriyaki|Katsu|Bento'],
    ['THAI NOODLE', '#963128', 'Tom Yum|Thai Curry|Pad Thai|Noodle Soup|Fried Rice'],
    ['ABANDON SHIP', '#154336', 'Draft|Cocktails|Island Punch|Lime Soda|Ginger Ale'],
    ['Meskla', '#aa271e', 'Dos'],
    ['Coffee', '#433329', 'Espresso|Cappuccino|Latte|Tea|Juice'],
    ['BAR  &  GRILL', '#242025', 'From the Grill|Seafood|Salads|Drinks|Dessert'],
    ['BOUTIQUE', '#34443a', 'Accessories|New arrivals|Island wear|Gifts|Essentials'],
    ['Dolce Frutti', '#618429', 'Pistachio|Stracciatella|Mango|Chocolate|Strawberry'],
  ]
  for (let [i, [title, color, labels]] of cards.entries()) {
    g.save()
    g.translate((i % 2) * 512, Math.floor(i / 2) * 320)
    g.fillStyle = color
    g.fillRect(0, 0, 512, 320)
    g.fillStyle = i === 0 || i === 3 || i === 4 ? '#faebca' : '#191e20'
    g.fillRect(9, 79, 494, 232)
    g.fillStyle = '#ffe8b9'
    g.textAlign = 'center'
    g.font = 'bold 41px Georgia'
    g.fillText(title, 256, 55, 458)
    g.textAlign = 'left'
    g.font = 'bold 25px Georgia'
    for (const [j, s] of labels.split('|').entries()) {
      g.fillStyle = i === 0 || i === 3 || i === 4 ? '#522b25' : '#f7efd4'
      g.fillText(s, 37, 116 + j * 43)
      g.fillRect(346, 109 + j * 43, 98 - (j % 3) * 16, 3)
      g.fillRect(457, 104 + j * 43, 17, 10)
    }
    if (i === 7) {
      for (let a = 0; a < 10; a++)
        for (let b = 0; b < 6; b++) {
          g.fillStyle = (a + b) % 2 ? '#fff5db' : '#c62321'
          g.fillRect(a * 52, b * 54, 52, 54)
        }
      g.beginPath()
      g.ellipse(256, 160, 179, 172, 0, 0, Math.PI * 2)
      g.fillStyle = '#21211f'
      g.fill()
      g.strokeStyle = '#dc9d48'
      g.lineWidth = 7
      g.stroke()
      g.translate(256, 155)
      g.rotate(-0.18)
      g.textAlign = 'center'
      g.fillStyle = '#ffc765'
      g.font = 'italic bold 61px Georgia'
      g.fillText('Meskla', 0, -42)
      g.font = 'italic bold 145px Georgia'
      g.fillText('Dos', 0, 89)
    }
    g.restore()
  }
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  const material = new T.MeshBasicMaterial({ map: tex, color: 0xeadfce })
  return (scene, q) => {
    const pos = [],
      uv = [],
      idx = []
    function card(i, x, y, z, w, h, yaw = 0) {
      const first = pos.length / 3
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const u = (a - 0.5) * w
        const [X, Z] = survey(...q.site.at(x + u * Math.cos(yaw), z - u * Math.sin(yaw)))
        pos.push(X, y + q.site.y + q.floor + (b - 0.5) * h, Z)
        uv.push(
          ((i % 2) * 512 + 4 + a * 504) / 1024,
          1 - (Math.floor(i / 2) * 320 + 4 + (1 - b) * 312) / 2048,
        )
      }
      idx.push(first, first + 1, first + 2, first, first + 2, first + 3)
    }
    function finish() {
      if (!idx.length) return
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      geo.setIndex(idx)
      scene.add(new T.Mesh(geo, material))
    }
    return { card, finish }
  }
}

// Window light fades into the shop. Warm light is strongest beneath
// the fittings, with local darkening at the skirting and slab edges.
function finishFor(q, night) {
  // Small local light map, evaluated in floor coordinates. It moves with
  // the fixtures, including the chairs and the stall on the side terrace.
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = lite ? 128 : 256
  const ctx = canvas.getContext('2d'),
    L = q.side ? -7.5 : q.left,
    F = q.id === 'dos' ? 4.9 : q.front
  const width = q.right - L,
    depth = F - q.back
  ctx.scale(canvas.width / width, canvas.height / depth)
  ctx.translate(-L, -q.back)
  ctx.fillStyle = 'white'
  ctx.fillRect(L, q.back, width, depth)
  function shadow(x, z, w, d, amount) {
    ctx.save()
    ctx.translate(x, z)
    ctx.scale(w, d)
    const grad = ctx.createRadialGradient(0, 0, 0.04, 0, 0, 1)
    grad.addColorStop(0, 'rgba(0,0,0,' + amount + ')')
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = grad
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  for (const f of q.fixtures) {
    const { x, z, w, d } = f
    shadow(x, z, w * 0.81 + 0.31, d * 0.83 + 0.34, 0.84)
    shadow(x + 0.22, z - 0.56, w + 0.31, d + 0.62, 0.37)
    for (const a of [-1, 1])
      shadow(x + (w > d ? a * w * 0.31 : 0), z + (w > d ? 0 : a * d * 0.31), 0.59, 0.59, 0.43)
  }
  const occlusion = new T.CanvasTexture(canvas)
  occlusion.flipY = false
  const m = new T.MeshPhongMaterial({ shininess: 28, specular: 0x242021 })
  const { site } = q
  m.onBeforeCompile = (s) => {
    s.uniforms.entry = {
      value: new T.Vector4(site.x, site.y + q.floor, site.z, site.yaw),
    }
    s.uniforms.deckLight = { value: q.kind === 'tiki' ? 1 : 0 }
    s.uniforms.darkness = night
    s.uniforms.shopShade = { value: occlusion }
    s.uniforms.plan = { value: new T.Vector4(L, q.back, width, depth) }
    s.vertexShader =
      roomGrid + 'varying vec3 shopPos; varying vec3 grain; uniform vec4 entry;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   vec3 pShop=(instanceMatrix*vec4(position,1.)).xyz;
   pShop.xz=roomGrid(pShop.xz);
   pShop-=entry.xyz;
   float c=cos(entry.w), sn=sin(entry.w);
   shopPos=vec3(c*pShop.x-sn*pShop.z,pShop.y,c*pShop.z+sn*pShop.x);
   grain=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));`,
      )
    s.fragmentShader =
      'varying vec3 shopPos; varying vec3 grain;uniform float deckLight; uniform float darkness;uniform sampler2D shopShade;uniform vec4 plan;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec2 spot=fract(shopPos.xz/2.4)-.5;
    float fall=exp(-7.0*dot(spot,spot));
    vec2 pt=shopPos.xz-plan.xy;
    vec2 f=pt/plan.zw;
    vec2 border=min(pt,plan.zw-pt);
    float ambient=texture2D(shopShade,f).r;
    float under=mix(ambient,1.,smoothstep(.02,1.24,shopPos.y));
    float backEdge=smoothstep(0.,.56,min(min(border.x,pt.y),abs(shopPos.y)));
    float floorMask=1.-smoothstep(.03,.08,abs(shopPos.y));
    float wallFall=1.-.23*(1.-backEdge)*(1.-floorMask);
    float lightWell=smoothstep(-6.1,0.,shopPos.z);
    float daylight=(1.-darkness)*lightWell;
    float shaft=smoothstep(.03,.093,abs(fract(.68*(shopPos.x-.28*shopPos.z))-.5));
    float edgeFall=.64+.36*smoothstep(0.,.42,min(border.x,pt.y));
    float foot=smoothstep(.0,.34,shopPos.y);
    float edge=1.-.18*(1.-foot)*(1.-abs(normal.y));
    float line=grain.z+grain.y+.004*sin(grain.x*8.+grain.y);
    float textureWeight=1.-smoothstep(.007,.035,fwidth(line));
    float grainShade=1.+textureWeight*(.052*sin(82.*line)+.034*sin(176.*line));
    vec3 faceView=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
    float fresnel=1.-clamp(abs(faceView.y),0.,1.);
    float glint=(.02+.19*fresnel*fresnel)*daylight*shaft;
    float wash=.19+.13*(1.-floorMask)*smoothstep(0.,1.2,shopPos.y);
    vec3 localLight=vec3(1.,.806,.597)*(wash+.32*fall+.11*darkness);
    localLight+=vec3(.64,.746,.85)*daylight*mix(.5,1.,shaft);
    vec2 bulb=vec2(shopPos.x-3.*clamp(floor(shopPos.x/3.+.5),-2.,2.),shopPos.z+4.);
    float pool=exp(-.59*dot(bulb,bulb));
    float rail=exp(-1.4*abs(abs(shopPos.x)-6.6));
    localLight+=deckLight*(.35+darkness)*vec3(1.,.52,.17)*(.94*pool+.8*rail+.48*fall);
    outgoingLight=grainShade*edge*wallFall*(outgoingLight*.49+diffuseColor.rgb*localLight);
    outgoingLight*=mix(1.,edgeFall,floorMask)*(.16+.84*under);
    outgoingLight+=vec3(.82,.94,1.)*floorMask*glint*under;
    #include <opaque_fragment>`,
      )
  }
  return m
}

const dark = 0x322624,
  iron = 0x25292c,
  oak = 0x995530,
  pale = 0xf5e7cc,
  metal = 0x9ba2a0,
  white = 0xfff8e8
const hues = [0x1b585a, 0xd59536, 0xe8c698, 0x972c25, 0x364d64, 0xd0a495]
const pi = Math.PI

export function buildShops(scene, k) {
  k.flush(scene, true)
  const art = counterArt()
  const pane = new T.MeshPhongMaterial({
    color: 0xbadde1,
    specular: 0xbae0ed,
    shininess: 82,
    transparent: true,
    depthWrite: false,
    opacity: 0.13,
  })
  const stool = new T.CylinderGeometry(0.76, 1, 1, 12)
  const outline = new T.Shape()
  outline.moveTo(-0.33, 0)
  outline.lineTo(-0.302, 0.65)
  outline.lineTo(-0.49, 0.47)
  outline.lineTo(-0.65, 0.68)
  outline.lineTo(-0.389, 0.91)
  outline.lineTo(-0.17, 1)
  outline.bezierCurveTo(-0.108, 0.82, 0.108, 0.82, 0.17, 1)
  outline.lineTo(0.389, 0.91)
  outline.lineTo(0.65, 0.68)
  outline.lineTo(0.49, 0.47)
  outline.lineTo(0.302, 0.65)
  outline.lineTo(0.33, 0)
  outline.closePath()
  const shirt = new T.ExtrudeGeometry(outline, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.027,
    bevelSize: 0.018,
    bevelSegments: 2,
    curveSegments: 5,
  })
  shirt.translate(0, 0, -0.06)
  const shade = new T.CylinderGeometry(0.46, 1, 1, 14, 1, true)

  for (const q of shops) {
    const { id, site, left: L, right: R, back: Z, front: F, door, ceiling: H } = q
    const W = R - L,
      D = F - Z,
      X = (L + R) / 2,
      M = (F + Z) / 2
    const dos = id === 'dos',
      pika = q.side,
      coffee = id === 'coffee',
      thai = id === 'thai',
      ice = id === 'ice',
      pub = id === 'ship'
    const tiki = q.kind === 'tiki',
      anemos = q.kind === 'anemos'
    const wood = tiki
      ? 0x562d17
      : anemos
        ? 0xeeddb8
        : pub
          ? 0x552b22
          : coffee
            ? 0xb77a50
            : pika
              ? 0x61361e
              : dos
                ? 0x82472d
                : 0x915636
    const wall = id === 'eat-street' ? 0xcfb289 : pub ? 0x3b3731 : dos ? 0xf9dea1 : pika ? 0xede0ca : 0xfaf3e4
    const mat = finishFor(q, k.night)
    k.frame(site.x, site.y + q.floor, site.z, site.yaw)
    const B = (a, y, b, w, h, d, c, r = 0, m = mat, t = 0, l = 0) => k.block(a, y, b, w, h, d, c, r, m, t, l)
    const cyl = (x, y, z, r, h, c, m = mat) => k.put(k.pole, x, y, z, r, h, r, c, 0, m)
    const ball = (x, y, z, w, h, d, col, r = 0, tilt = 0, roll = 0) =>
      k.put(k.ball, x, y, z, w, h, d, col, r, mat, tilt, roll)
    const { card, finish } = art(scene, q)
    function glass(a, b, w, h, angle = 0, base = 0.09) {
      const n = Math.ceil(w / 1.44)
      const glazing = q.kind === 'gift' && base < 0.2 ? giftWindow(pane, w / h) : pane
      B(a, base + h / 2, b, w, h, 0.022, white, angle, glazing)
      for (let i = 0; i <= n; i++) {
        const v = w * (i / n - 0.5)
        B(a + v * Math.cos(angle), base + h / 2, b - v * Math.sin(angle), 0.056, h, 0.099, iron, angle)
      }
      for (const y of [base, base + h]) B(a, y, b, w, 0.075, 0.11, iron, angle)
    }
    function entry(x, z, width) {
      for (const s of [-1, 1]) {
        B(x + (s * width) / 2, 1.23, z, 0.094, 2.46, 0.157, iron)
        B(x + s * (width / 2 + 0.08), 1.15, z + 0.102, 0.027, 0.48, 0.052, metal)
      }
      B(x, 2.48, z, width, 0.092, 0.147, iron)
      glass(x, z, width, H - 2.56, 0, 2.52)
      B(x, 0.018, z, width, 0.035, 0.22, metal)
    }
    // Shells and opening returns cast shadows. The other batches are local
    // to this room and can go dormant independently of the outer arcade.
    const floor = tiki ? 0x855536 : dos || pub ? 0x925438 : pika ? 0x9a6147 : 0xe2d4bc
    if(q.kind==='gallery'){
      // The southern street fit crosses the gallery. Use one connected
      // slab, so adjacent tiles share vertices even across a slope break.
      const slab=new T.BoxGeometry(W,.21,D,64,1,16)
      slab.userData.siteShell=true
      k.put(slab,X,-.105,M,1,1,1,floor,0,mat)
    }else B(X, -0.105, M, W, 0.21, D, floor)
    B(X, H + 0.06, M, W, 0.12, D + 0.11, tiki ? wood : coffee || pub ? iron : pika ? dark : wall)
    B(X, H / 2, Z, W, H, 0.14, wall)
    for (const x of [L, R]) {
      if (tiki) {
        B(x, 1.06, M, 0.14, 0.11, D, wood)
        for (let z = Z; z < F; z += 0.21) B(x, 0.53, z, 0.068, 1.05, 0.068, wood)
        continue
      }
      if (x === L && pika) {
        for (const [a, b] of [
          [Z, -0.99],
          [0.99, F],
        ])
          glass(L, (a + b) / 2, b - a, H - 0.22, pi / 2)
        B(L, H - 0.16, 0, 0.13, 0.32, 2.02, wood)
        continue
      }
      B(x, H / 2, M, 0.11, H, D, wall)
      B(x, 0.084, M, 0.14, 0.17, D, wood)
    }
    if (tiki) {
      B(0, H - 0.08, F, W, 0.21, 0.24, wood)
    } else if (q.takeout) {
      B(X, 0.46, F, W, 0.92, 0.14, wood)
      B(X, 2.64, F, W, 0.93, 0.15, wall)
      glass(L + 0.39, F, 0.78, 1.35, 0, 0.92)
      B(X, 0.96, F + 0.12, W, 0.071, 0.43, dark)
      for (let i = -3; i <= 3; i++)
        B(X + i * 0.499, 2.21, F + 0.28, 0.483, 0.67, 0.034, 0x865780, 0, mat, 0.085, 0.013 * i)
      for (let j = 0; j < 3; j++) B(X, 2.09 + j * 0.069, F + 0.32, 0.27, 0.017, 0.014, pale)
      cyl(L + 0.18, 1.2, F + 0.29, 0.033, 2.42, metal)
      B(L + 0.24, 1.42, F + 0.315, 0.44, 1.82, 0.03, pale)
      card(4, L + 0.24, 1.6, F + 0.34, 0.41, 0.38)
    } else {
      const base = ice ? 0.67 : 0.106
      for (const [a, b] of [
        [L, door - q.opening / 2],
        [door + q.opening / 2, R],
      ]) {
        const mid = (a + b) / 2
        if (b - a < 0.02) continue
        if (dos) B(mid, H / 2, F, b - a, H, 0.14, wall)
        else {
          B(mid, base / 2, F, b - a, base, 0.115, ice ? 0x862139 : dark)
          glass(mid, F, b - a, 2.42 - base, 0, base)
          glass(mid, F, b - a, H - 2.52, 0, 2.48)
        }
      }
      if (!dos) entry(door, F, q.opening)
    }
    if (dos) {
      B(0, -0.284, 2.5, 3.95, 0.56, 5, floor)
      B(0, H - 0.44, 2.5, 3.95, 0.13, 5, wall)
      entry(0, 4.89, 1.93)
      for (const s of [-1, 1]) {
        glass(s * 1.46, 4.89, 0.94, 2.32)
        B(1.933 * s, 1.5, 2.4, 0.071, 3.06, 4.91, wall)
      }
    }
    if (q.kind || id === 'ship' || thai || q.takeout) {
      const start = tiki || anemos ? 0.065 : q.kind ? 3.26 : 4.57,
        end = q.path[0][1] - 0.35

      B(X, -q.floor - 0.106, (start + end) / 2, tiki ? 4.11 : W + 0.16, 0.21, end - start, 0xcaba9f)
    }
    if (pika) B(-5.11, -0.04, 0, 4.29, 0.066, 6.63, 0x9a5840)
    k.flush(scene, true)
    const offset = scene.children.length
    const unit = dos || pub ? 0.194 : coffee ? 0.83 : 0.63
    if (!tiki)
      for (let z = Z + unit; z < F; z += unit)
        B(X, 0.002, z, W, 0.003, 0.011, dos || pub ? 0x66391f : 0xada083)
    if (!dos && !pub && !tiki)
      for (let x = L + unit; x < R; x += unit) B(x, 0.003, M, 0.011, 0.003, D, 0xb0a088)
    if (pika) {
      for (let z = Z + 0.36; z < F; z += 0.59) B(X, H - 0.105, z, W, 0.21, 0.115, wood)
      for (let x = L + 0.23; x < R; x += 2.38) B(x, H - 0.22, M, 0.178, 0.19, D, wood)
      for (let x = -7.15; x < -3; x += 0.3) B(x, -0.007, 0, 0.292, 0.023, 6.5, wood)
    }
    if (q.mall) {
      // Give each tenant a different fit-out behind the continuous glazing.
      if (id === 'abc') {
        for (const x of [-2.14, -1.18, 1.18, 2.14]) chilled(x, Z + 0.46, 0.94)
        B(0, 2.39, Z + 0.11, 5.32, 0.46, 0.18, 0x113678)
        for (let i = -4; i <= 4; i++) B(i * 0.55, 2.39, Z + 0.211, 0.36, 0.034, 0.035, white, 0, k.lit)
      }
      const eat = id === 'eat-street',
        grocery = id === 'abc'
      for (const side of [-1, 1]) {
        const x = side < 0 ? L + 0.064 : R - 0.064
        B(x, 0.58, M, 0.118, 1.16, D, eat ? 0x543630 : grocery ? 0x255399 : 0x96bb4d)
        B(x, 1.17, M, 0.15, 0.054, D, wood)
        for (let j = 1; j <= 3; j++) {
          const z = F - (j * D) / 4
          if (grocery) {
            B(side * 1.54, H - 0.09, z, 1.83, 0.053, 0.25, white, 0, k.lit)
          } else if (j !== 2) {
            const tone = eat ? 0xb78045 : 0x93ae44
            B(x, 2.11, z, 0.13, 1.34, 1.18, wood)
            B(x - side * 0.074, 2.11, z, 0.023, 1.23, 1.06, white)
            for (let stripe = 0; stripe < 5; stripe++)
              B(
                x - side * 0.09,
                1.67 + 0.21 * stripe,
                z + 0.1 * Math.sin(j + stripe),
                0.023,
                0.18,
                0.71 + 0.12 * Math.cos(side + stripe),
                stripe % 2 ? tone : wood,
              )
          } else {
            B(x, 2.11, z, 0.13, 1.34, 1.18, wood)
            B(x - side * 0.074, 2.11, z, 0.023, 1.23, 1.06, white)
            card(eat ? 9 : 11, x - side * 0.09, 2.11, z, 0.9, 1.07, (-side * pi) / 2)
          }
        }
        if (eat)
          for (let j = 0; j < 7; j++) B(side * (0.44 + 0.46 * j), H - 0.08, M, 0.094, 0.16, D, 0x654638)
      }
    }
    function pendant(x, z, h) {
      cyl(x, (H + h) / 2, z, 0.012, H - h, iron)
      if (thai) {
        k.put(k.ball, x, h, z, 0.149, 0.16, 0.149, white, 0, k.lit)
        cyl(x, h + 0.17, z, 0.05, 0.106, white)
        return
      }
      k.put(shade, x, h, z, 0.188, 0.249, 0.188, coffee ? 0xcf8751 : thai ? white : iron, 0, mat)
      cyl(x, h - 0.118, z, 0.173, 0.024, 0xffe3a6, k.lit)
      if (!lite) ball(x, h - 0.13, z, 0.058, 0.048, 0.058, 0xffe2a5)
    }
    for (let x = L + 1.08; x < R - 0.32; x += 2.4)
      for (let z = Z + 1.15; z < F - 0.42; z += 2.4) {
        if (coffee || thai || pub || dos || pika || id === 'eat-street')
          pendant(x, z, coffee ? 3.22 : H - 0.5)
        else cyl(x, H - 0.02, z, 0.101, 0.038, 0xffe0a5, k.lit)
      }
    function chair(x, z, yaw, fabric = false) {
      const s = Math.sin(yaw),
        c = Math.cos(yaw)
      const seat = (a, y, b, w, h, d, col, tilt = 0, roll = 0) =>
        B(x + a * c + b * s, y, z - a * s + b * c, w, h, d, col, yaw, mat, tilt, roll)
      const tone = coffee ? 0x193240 : thai ? 0xf4e5cc : pub ? 0x315b4e : wood
      if (coffee && !fabric && !safe) {
        cyl(x, 0.45, z, 0.231, 0.065, iron)
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            seat(a * 0.164, 0.232, b * 0.154, 0.029, 0.443, 0.029, iron, -0.12 * b, 0.1 * a)
        for (let i = -3; i <= 3; i++) {
          const theta = 0.344 * i
          const a = Math.sin(theta) * 0.244,
            b = Math.cos(theta) * 0.244
          B(x + a * c + b * s, 0.687, z - a * s + b * c, 0.092, 0.331, 0.019, 0xd2a26d, yaw + theta)
          for (const y of [0.512, 0.871])
            B(x + a * c + b * s, y, z - a * s + b * c, 0.098, 0.041, 0.049, iron, yaw + theta)
          seat(a, 0.684, b, 0.015, 0.366, 0.019, dark)
        }
        return
      }
      if (fabric) {
        seat(0, 0.31, 0, 0.64, 0.44, 0.64, tone)
        for (let i of [-1, 1])
          ball(x + c * 0.312 * i, 0.571, z - s * 0.312 * i, 0.083, 0.173, 0.329, tone, yaw)
        ball(x, 0.482, z, 0.33, 0.083, 0.34, tone, yaw)
        for (let i of [-1, 1]) seat(0.315 * i, 0.56, 0, 0.086, 0.31, 0.61, tone)
        seat(0, 0.69, 0.29, 0.68, 0.51, 0.135, tone, 0.12)
      } else {
        seat(0, 0.456, 0, 0.452, 0.067, 0.448, pub ? iron : wood)
        if (thai) {
          seat(0, 0.253, 0, 0.46, 0.44, 0.46, white)
          seat(0, 0.704, 0.19, 0.46, 0.54, 0.093, white, 0.05)
          seat(0, 0.41, 0.01, 0.47, 0.064, 0.465, 0xc6ac79)
          return
        }
        for (let a of [-1, 1]) {
          seat(a * 0.198, 0.226, -0.17, 0.036, 0.45, 0.042, iron)
          seat(a * 0.201, 0.453, 0.19, 0.04, 0.902, 0.04, iron, 0.05)
        }
        seat(0, 0.857, 0.211, 0.44, 0.074, 0.048, iron, 0.06)
        if (coffee || thai) seat(0, 0.699, 0.207, 0.37, 0.289, 0.034, thai ? pale : 0xd5aa74, 0.081)
        else for (const h of [0.626, 0.735]) seat(0, h, 0.208, 0.42, 0.045, 0.038, wood)
      }
    }
    function seating({ x, z, w, d, kind }) {
      const along = ['window', 'deck', 'lounge'].includes(kind) && d > w
      const sofa = kind === 'lounge',
        large = kind === 'four'
      const size = sofa ? 0.51 : large ? 1.17 : 0.67
      const length = along ? size : 0.704,
        width = along ? 0.676 : size
      if (sofa) cyl(x, 0.724, z, 0.33, 0.057, wood)
      else B(x, 0.731, z, length, 0.062, width, coffee || thai ? white : wood)
      cyl(x, 0.352, z, 0.061, 0.683, iron)
      cyl(x, 0.047, z, 0.264, 0.066, iron)
      for (const s of [-1, 1]) {
        const offset = s * (sofa ? 0.65 : 0.635)
        for (const a of large ? [-0.308, 0.308] : [0]) {
          chair(
            x + (along ? a : offset),
            z + (along ? offset : a),
            along ? (s > 0 ? 0 : pi) : s * pi * 0.5,
            sofa,
          )
        }
      }
      if (!safe) {
        const px = x + 0.13,
          pz = z - 0.17
        cyl(px, 0.81, pz, 0.052, 0.099, white)
        cyl(px, 0.861, pz, 0.045, 0.005, 0x623523)
        if (!lite) {
          cyl(px, 0.77, pz, 0.094, 0.013, pale)
          B(x - 0.17, 0.833, z - 0.09, 0.145, 0.14, 0.061, iron)
          B(x - 0.17, 0.899, z - 0.09, 0.123, 0.039, 0.048, white)
          if (large) {
            cyl(x, 0.778, z + 0.34, 0.166, 0.024, white)
            ball(x, 0.824, z + 0.34, 0.115, 0.053, 0.097, 0xd5812d)
          }
        }
      }
    }
    function stock(x, z, w, d, kind, direction) {
      const side = d > w,
        face = direction || (side ? (x < X ? 1 : -1) : 0)
      const run = side ? d : w,
        depth = side ? w : d
      function part(a, y, b, l, h, t, col) {
        B(x + (side ? face * b : a), y, z + (side ? a : b), side ? t : l, h, side ? l : t, col)
      }
      part(0, 1.27, -depth * 0.45, run, 2.46, 0.073, wood)
      for (let i = -1; i <= 1; i++) part(i * (run * 0.49), 1.25, 0, 0.064, 2.5, depth, dark)
      const fashion = kind === 'fashion'
      for (let j = 0; j < (fashion ? 2 : 4); j++) {
        const y = 0.29 + j * (fashion ? 1.27 : 0.523)
        part(0, y, 0, run, 0.061, depth, wood)
        part(0, y - 0.029, depth * 0.46, run, 0.014, 0.017, 0xffde9d)
        const n = Math.floor(run / (lite ? 0.67 : fashion ? 0.52 : 0.42))
        for (let i = 0; i < n; i++) {
          const u = ((i + 0.5) / n - 0.5) * run,
            t = hues[(i * 7 + j * 3) % 6]
          if (fashion) {
            k.put(shirt, x, y + 0.249, z + u, 0.366, 0.676, 0.684, t, face * 1.32, mat)
            for (let side of [-1, 1])
              B(x, y + 0.947, z + u + side * 0.064, 0.021, 0.027, 0.171, metal, 0, mat, side * 0.481)
            part(u, y + 0.754, 0.054, 0.084, 0.046, 0.025, pale)
            part(u, y + 0.94, 0, 0.024, 0.126, 0.039, metal)
            part(u, 1.37 + j * 1.27, 0, run / n, 0.036, 0.032, iron)
          } else if (kind === 'leather') {
            part(u, y + 0.141, 0.015, 0.302, 0.211, 0.161, t)
            part(u, y + 0.26, 0.009, 0.212, 0.049, 0.052, dark)
          } else {
            if (id === 'abc' && side && !lite && (i + j) % 3 !== 0) {
              for (const sign of [-1, 1]) {
                const a = z + u + 0.092 * sign
                const base = y + 0.032,
                  h = 0.18 + 0.066 * ((i + j) % 3)
                cyl(x, base + h * 0.5, a, 0.071, h, t)
                cyl(x, base + h * 0.54, a, 0.073, h * 0.37, (i + j) % 2 ? white : 0x174281)
                cyl(x, base + h, a, 0.044, 0.058, pale)
                cyl(x, base + h + 0.038, a, 0.038, 0.038, metal)
              }
              continue
            }
            const h = 0.21 + 0.077 * (i % 3)
            if (direction && i % 2) {
              cyl(x, y + 0.034 + h / 2, z + u, 0.097, h, t)
              cyl(x, y + 0.034 + h, z + u, 0.091, 0.034, metal)
              cyl(x, y + 0.13, z + u, 0.101, 0.094, pale)
            } else {
              part(u, y + 0.031 + 0.5 * h, 0.037, 0.23, h, 0.191, t)
              part(u, y + 0.132, 0.138, 0.157, 0.088, 0.016, pale)
              if (!lite) part(u, y + 0.141, 0.149, 0.104, 0.026, 0.012, dark)
            }
          }
        }
      }
    }
    function chilled(x, z, w) {
      B(x, 1.087, z, w, 2.13, 0.89, iron)
      for (let j = 0; j < 5; j++) {
        B(x, 0.316 + j * 0.315, z + 0.49, w, 0.025, 0.26, metal)
        for (let i = -2; i <= 2; i++)
          cyl(x + i * 0.153, 0.444 + j * 0.315, z + 0.505, 0.052, 0.232, hues[(i + j + 3) % 6])
      }
      B(x, 1.067, z + 0.613, w - 0.06, 1.689, 0.021, 0xb7dbe8, 0, pane)
      B(x, 2.012, z + 0.46, w - 0.076, 0.174, 0.04, 0x5895ba, 0, k.lit)
    }
    function casework(x, z, w, iceCream = false) {
      for (let s of [-1, 1]) {
        B(x + (s * (w - 0.031)) / 2, 1.288, z, 0.043, 0.63, 0.74, metal)
        B(x, 1.287, z + s * 0.352, w, 0.607, 0.021, white, 0, pane)
        B(x, 1.61, z + s * 0.349, w, 0.032, 0.044, metal)
      }
      B(x, 1.589, z, w, 0.024, 0.69, white, 0, pane)
      for (let j = 0; j < 2; j++) {
        B(x, 1.026 + j * 0.265, z, w, 0.023, 0.66, white, 0, k.lit)
        const n = Math.floor(w / 0.32)
        for (let i = 0; i < n; i++) {
          const a = x + ((i + 0.5) / n - 0.5) * w
          B(a, 1.049 + j * 0.265, z, 0.274, 0.042, 0.41, metal)
          ball(
            a,
            1.094 + j * 0.265,
            z,
            0.121,
            0.078,
            0.176,
            (iceCream ? [0xd87472, 0x87a46c, 0xffe5b3, 0x662f23, 0xf1b248] : [0xbe752b, 0xdf9740, 0x96431b])[
              (i + j) % (iceCream ? 5 : 3)
            ],
          )
          B(a, 1.073 + j * 0.265, z + 0.266, 0.128, 0.072, 0.02, pale)
        }
      }
    }
    function counter({ kind, x, z, w, d }) {
      const buffet = kind === 'cuisine',
        take = kind === 'takeout',
        prep = kind === 'prep'
      const bar = kind === 'bar',
        cream = kind === 'gelato'
      const finish = id === 'dolce' ? 0x83ad44 : cream ? 0x812032 : take ? 0xbc7743 : wood
      B(x, 0.498, z, w - 0.081, 0.953, d - 0.062, finish)
      B(x, 0.079, z, w, 0.148, d, dark)
      B(x, 0.98, z, w + 0.074, 0.092, d + 0.051, cream || buffet || take ? pale : dark)
      const n = Math.round(w / (take ? 0.09 : 1.22))
      for (let i = 0; i < n; i++) {
        const a = x + ((i + 0.5) / n - 0.5) * w
        B(a, 0.531, z + d * 0.48, w / n - 0.046, 0.714, 0.052, kind === 'grill' ? 0xe4c79d : finish)
      }
      if (prep || take) {
        if (prep)
          for (let i = -3; i <= 3; i++) {
            B(x + i * 0.416, 1.35, z, 0.383, 0.672, 0.52, i % 2 ? metal : iron)
            B(x + i * 0.416, 1.45, z + 0.27, 0.245, 0.209, 0.036, dark)
          }
        else {
          casework(x + 0.64, z, 1.95)
          card(4, x, 1.992, Z + 0.091, 2.49, 1.41)
        }
        return
      }
      if (thai) {
        for (let i = -5; i <= 5; i++) {
          const a = x + i * 0.61
          for (let n = 0; n < 4; n++) cyl(a, 1.059 + 0.023 * n, z + 0.14, 0.147, 0.018, white)
          ball(a, 1.18, z + 0.14, 0.104, 0.049, 0.096, hues[(i + 6) % 6])
        }
      }
      if (cream || kind === 'pastry') casework(x + 0.46, z, w - 1.07, cream)
      if (bar || buffet) {
        B(x, 1.39, Z + 0.13, w, 2.52, 0.168, iron)
        for (let i = 0; i < 3; i++) {
          const h = 1.09 + i * 0.41
          B(x, h, Z + 0.286, w, 0.044, 0.37, wood)
          for (let j = 0; j < (lite ? 7 : 14); j++) {
            const a = x + ((j + 0.5) / (lite ? 7 : 14) - 0.5) * w
            cyl(a, h + 0.151, Z + 0.32, 0.069, 0.26, hues[(j + i) % 6])
            cyl(a, h + 0.314, Z + 0.32, 0.03, 0.089, metal)
          }
        }
        for (let i = -1; i <= 1; i++) {
          const a = x + i * w * 0.276
          if (buffet) cyl(a, 1.124, z, 0.231, 0.181, metal)
          else {
            cyl(a, 0.372, z + 0.706, 0.046, 0.686, iron)
            cyl(a, 0.719, z + 0.706, 0.201, 0.099, wood)
          }
        }
      }
      if (dos || pika) {
        for (let j = 0; j < 5; j++) {
          const a = x - 0.75 + 0.38 * j
          cyl(a, 1.156, z + 0.23, 0.087, 0.241, [0xa83129, metal, iron, 0xb47828, metal][j])
          cyl(a, 1.295, z + 0.23, 0.034, 0.063, iron)
        }
        B(x, 1.14, z - 0.4, w - 0.1, 0.175, 0.074, metal)
        B(x - 0.81, 1.78, z - 0.33, 0.08, 1.22, 0.084, metal)
        B(x - 0.24, 1.99, z - 0.36, 1.06, 0.326, 0.059, 0x272220)
        for (let i = 0; i < 4; i++)
          B(x - 0.27, 2.082 - i * 0.061, z - 0.32, 0.605 + 0.13 * Math.cos(i), 0.014, 0.014, pale)
      }
      const till = x - w / 2 + 0.47
      B(till, 1.1, z, 0.24, 0.15, 0.18, iron)
      B(till, 1.3, z, 0.395, 0.266, 0.055, iron, 0, mat, -0.17)
      const index =
        id === 'dolce'
          ? 11
          : ({ grill: 1, gelato: 3, cuisine: 5, hatch: 0, pastry: 8, till: 10 }[kind] ?? (pub ? 6 : 9))
      if (kind === 'grill' || kind === 'hatch') {
        B(x, 1.59, Z + 0.12, w, 1.32, 0.13, metal)
        B(x, 1.58, Z + 0.221, w - 0.3, 0.9, 0.118, iron)
        B(x, 1.963, Z + 0.32, w - 0.3, 0.048, 0.41, pale, 0, k.lit)
        for (let i = -2; i <= 2; i++)
          B(x + i * 0.67, 1.303, Z + 0.31, 0.56, 0.216, 0.29, i % 2 ? metal : 0x87705a)
        for (let side of [-1, 1]) B(x + side * (w / 2 - 0.14), 1.59, z, 0.14, 1.22, 0.21, wood)
      }
      const count =
        id === 'abc' ? 0 : q.mall ? 1 : q.kind && !bar ? 0 : dos ? 3 : bar || buffet || pika ? 1 : 2
      for (let j = 0; j < count; j++) {
        const a = pika ? x + 1.51 : x + ((j + 0.5) / count - 0.5) * w
        const width = pika ? 1.05 : Math.min(1.61, w / count - 0.07)
        const y = dos ? 2.46 : pika ? 1.92 : 2.29
        B(a, y, z, width + 0.061, pika ? 1.34 : 0.95, 0.082, dark)
        card(index, a, y, z + 0.046, width, pika ? 1.28 : 0.899)
      }
    }
    function espresso({ x, z, d }) {
      B(x, 0.52, z, 1.02, 0.953, d, wood)
      B(x, 1, z, 1.14, 0.08, d + 0.09, dark)
      for (let i = 0; i < 23; i++)
        B(x - 0.522, 0.49, z + d * ((i + 0.5) / 23 - 0.5), 0.03, 0.943, 0.213, 0xc59262)
      B(R - 0.084, 1.871, z, 0.1, 3.742, d + 0.3, 0x17332c)
      for (let j = 0; j < 17; j++) B(R - 0.144, 0.14 + j * 0.21, z, 0.009, 0.013, d + 0.29, 0x57635b)
      for (let j = -1; j <= 1; j++) {
        card(2, R - 0.166, 2.22, z + j * 1.36, 1.18, 1.11, -pi / 2)
      }
      for (let j = 0; j < 3; j++) {
        const h = 1.25 + j * 0.49
        B(R - 0.26, h, z - 2.27, 0.412, 0.061, 1.05, wood)
        for (let i = -2; i <= 2; i++)
          cyl(R - 0.29, h + 0.162, z - 2.27 + i * 0.183, 0.067, 0.27, i % 2 ? white : 0xdeb76c)
      }
      // Timber return and cantilever, illuminated over the worktop only.
      for (const s of [-1, 1]) B(x + 0.21, 1.797, z + s * 2.94, 1.89, 3.59, 0.63, 0xae734e)
      B(x + 0.46, 3.46, z, 3.06, 0.41, 6.82, 0xaf7950)
      for (let i = -2; i <= 2; i++) cyl(x - 0.68, 3.247, z + i * 0.96, 0.073, 0.026, pale, k.lit)
      B(x, 1.236, z - 1.68, 0.713, 0.417, 0.97, metal)
      for (let j = 0; j < 3; j++) {
        cyl(x - 0.13, 1.32, z - 2.41 + j * 0.27, 0.092, 0.49, iron)
        cyl(x - 0.13, 1.622, z - 2.41 + j * 0.27, 0.115, 0.197, 0x623925)
        cyl(x - 0.13, 1.727, z - 2.41 + j * 0.27, 0.129, 0.026, iron)
      }
      for (let j = -2; j <= 2; j++) cyl(x, 1.512, z - 1.67 + j * 0.15, 0.064, 0.142, white)
      // Align the case with the service island, then restore the lot frame.
      const [a, b] = site.at(x, z + 0.57)
      k.frame(a, site.y + q.floor, b, site.yaw - pi / 2)
      casework(0, 0, 2.74)
      B(2.012, 1.448, 0, 1.32, 1.0, 0.861, 0xede5ca)
      for (let j = -4; j <= 4; j++)
        B(2.14 + j * 0.09, 1.456, 0.441, 0.026, 0.914, 0.016, 0xb3914f, 0, mat, 0, 0.094 * j)
      B(0, 0.629, 0.522, 2.672, 0.67, 0.147, iron)
      for (let j = -5; j <= 5; j++)
        k.put(stool, j * 0.204, 0.55, 0.627, 0.081, 0.32, 0.081, j % 2 ? 0x69835a : pale, 0, mat)
      k.frame(site.x, site.y + q.floor, site.z, site.yaw)
    }
    for (const f of q.fixtures) {
      const { kind, x, z, w, d } = f
      if (['four', 'pair', 'window', 'deck', 'lounge'].includes(kind)) seating(f)
      else if (kind === 'gondola') {
        stock(x - 0.183, z, 0.35, d, 'goods', -1)
        stock(x + 0.183, z, 0.35, d, 'goods', 1)
      } else if (['rack', 'leather', 'goods', 'fashion'].includes(kind)) stock(x, z, w, d, kind)
      else if (kind === 'island') {
        B(x, 0.45, z, w, 0.84, d, wood)
        B(x, 0.89, z, w + 0.04, 0.064, d + 0.04, pale)
        for (let j = -2; j <= 2; j++) B(x, 1.02, z + j * 0.376, w * 0.61, 0.211, 0.29, hues[j + 2])
      } else if (kind === 'cooler') chilled(x, z, w)
      else if (kind === 'pier') B(x, H / 2, z, w, H, d, wood)
      else if (kind === 'espresso') espresso(f)
      else if (!['pot', 'cask', 'stage', 'return', 'rail', 'planter', 'round', 'banquette'].includes(kind))
        counter(f)
    }
    function pot(x, y, z, size) {
      k.put(stool, x, y + 0.21 * size, z, 0.212 * size, 0.422 * size, 0.212 * size, 0x463f33, 0, mat)
      k.plant(x, y + 0.35 * size, z, 0.521 * size, 0.83 * size, 1.71, 0x589041)
    }
    if (coffee) {
      pot(-2.72, 1.985, -1.68, 0.58)
      pot(-2.47, 1.84, -2.59, 0.41)
      pot(-2.73, 1.88, -5.94, 0.48)
      for (let i = 0; i < 14; i++) B(-2.28, 2.123, -1.134 + i * 0.033, 0.221, 2.13, 0.024, 0xa66841)
      for (let i = 0; i < 5; i++) {
        const y = 1.53 + 0.094 * i
        B(L + 0.071, y, -2.73, 0.057, 0.039, 1.219 - i * 0.087, 0x7d5533)
      }
    }
    if (pika) {
      pot(-2.73, 0, -1.34, 0.8)
      B(2.21, 1.67, -0.37, 0.16, 2.71, 1.6, pale)
      for (let x = -6.99; x < -3.11; x += 0.57) {
        B(x, 2.607, 0, 0.065, 0.081, 6.31, iron)
        cyl(x, 2.54, 0, 0.045, 0.104, white, k.lit)
      }
      for (let q of [-1, 1]) {
        B(-5.11, 1.021, q * 3.31, 4.18, 0.107, 0.136, dark)
        for (let j = 0; j < 22; j++) B(-7.14 + 0.19 * j, 0.497, q * 3.31, 0.087, 0.975, 0.078, wood)
      }
    }
    if (ice) {
      // Stone jambs and the low burgundy stall panel under the display window.
      B(L + 0.95, 1.987, F + 0.048, 1.65, 0.782, 0.044, 0x79302b)
      card(3, L + 0.95, 1.987, F + 0.074, 1.623, 0.753)
      for (const a of [L + 0.12, R - 0.12])
        B(a, H / 2, F + 0.068, 0.338, H + 0.12, 0.214, 0xd6ba96, 0, k.tile)
      for (let j = -4; j <= 4; j++)
        if (Math.abs(X + j * 0.62 - door) > 1.14)
          B(X + j * 0.62, 0.68, F + 0.082, 0.44, 0.04, 0.035, 0xb18b7b)
      B(X, 2.924, Z + 0.41, W, 0.7, 0.74, 0x7c1931)
    }
    if (q.takeout) {
      for (let i = -19; i <= 19; i++) B(X + i * 0.089, 0.47, F + 0.08, 0.068, 0.88, 0.041, 0xb97048)
      cyl(X, 1.76, F + 0.355, 0.021, 0.38, metal)
      for (let i = -2; i <= 2; i++) {
        B(X + i * 0.499, 2.58, F + 0.26, 0.088, 0.21, 0.054, 0x93668c)
        for (let j = -2; j <= 2; j++)
          B(
            X + i * 0.499 + j * 0.083,
            2.21,
            F + 0.321,
            0.048,
            0.659,
            0.033,
            j % 2 ? 0x83547f : 0x956296,
            0,
            mat,
            0.084,
          )
      }
      for (let j = -2; j <= 2; j++) {
        B(X + j * 0.434, 0.981, F + 0.169, 0.41, 0.118, 0.316, iron)
        ball(X + j * 0.434, 1.087, F + 0.203, 0.104, 0.087, 0.105, pale)
        B(X + j * 0.434, 1.067, F + 0.243, 0.088, 0.124, 0.187, 0x17241c)
      }
    }
    if (dos) {
      card(7, R - 0.067, 1.64, M, 5.72, 3.19, -pi / 2)
      for (const j of [-1, 1]) B(1.86 * j, 1.64, 2.21, 0.061, 2.22, 1.42, wood)
    }
    if (thai) {
      for (let f of [L + 0.6, R - 0.64]) pot(f, 0.012, -0.454, 0.84)
      for (const sign of [-1, 1]) {
        const a = door + sign * 1.72
        B(a, 1.369, F + 0.068, 1.519, 2.53, 0.066, 0x932f30)
        B(a, 1.461, F + 0.115, 1.423, 1.84, 0.033, 0x743837)
        for (const y of [0.248, 2.56]) B(a, y, F + 0.15, 1.51, 0.144, 0.037, pale)
        B(a, 1.28, F + 0.154, 1.4, 0.211, 0.048, pale)
      }
      for (let side of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const a = side > 0 ? R : L,
            b = -1.08 - 2.16 * j
          B(a - side * 0.081, 1.83, b, 0.066, 1.09, 1.47, wood)
          B(a - side * 0.122, 1.83, b, 0.024, 0.991, 1.37, pale)
          B(a - side * 0.143, 1.83, b, 0.029, 0.861, 1.24, 0x7fa6b4)
          for (let i = -2; i <= 2; i++) {
            B(a - side * 0.16, 1.53, b + i * 0.205, 0.028, 0.238, 0.147, 0xc9925b)
            k.put(
              stool,
              a - side * 0.158,
              1.76,
              b + i * 0.206,
              0.106,
              0.32 + 0.21 * Math.cos(i * 1.7),
              0.108,
              0xf8d382,
              0,
              mat,
            )
          }
        }
    }
    if (pub) {
      // Wheel on the window platform, beside the door rather than across it.
      const x = L + 1.91,
        z = F - 0.37
      B(x, 0.123, z, 1.68, 0.246, 0.67, 0x1e4738)
      B(x, 0.677, z, 0.21, 0.91, 0.19, wood)
      k.put(new T.TorusGeometry(0.41, 0.037, 8, 32), x, 1.27, z - 0.1, 1, 1, 1, wood, 0, mat)
      cyl(x, 1.28, z, 0.085, 0.17, 0xbc8e4a)
      for (let i = 0; i < 5; i++) B(x, 1.27, z - 0.1, 0.042, 1.07, 0.052, wood, 0, mat, 0, (i * pi) / 5)
      for (let s of [-1, 1]) {
        B(x + s * 0.81, 1.42, z, 0.08, 2.42, 0.08, white)
        B(x + s * 0.81, 1.42, z - 0.049, 0.026, 2.42, 0.02, 0xff5c46, 0, k.lit)
        for (let i = 0; i < 4; i++)
          ball(x + s * (0.65 + 0.04 * i), 1.92, z + 0.13, 0.052, 0.61, 0.084, 0x77252c)
      }
      for (let x of [L + 0.71, R - 0.71]) {
        k.put(stool, x, 0.572, F - 0.82, 0.38, 1.068, 0.39, wood, 0, mat)
        for (let y of [0.27, 0.81, 1.09]) cyl(x, y, F - 0.82, 0.37, 0.058, iron)
      }
      B(X, 2.91, M, W - 0.24, 0.043, 0.043, 0xd45c82, 0, k.lit)
      for (let j = -2; j <= 2; j++)
        B(X, 2.42 + j * 0.13, Z + 0.15, W - 0.23, 0.036, 0.062, 0x648f68, 0, k.lit)
      for (const z of [-11.7, -13.2, -14.7])
        for (const x of [L + 0.16, R - 0.16]) B(x, 1.767, z, 0.071, 1.884, 0.076, 0xc53b52, 0, k.lit)
    }
    // Rounded cosmetics islands, concentric display tiers and colour samples.
    for (const { kind, x, z } of q.fixtures) {
      if (kind === 'round') {
        cyl(x, 0.09, z, 0.61, 0.18, dark)
        cyl(x, 0.49, z, 0.654, 0.72, q.kind === 'gift' ? wood : 0x342825)
        cyl(x, 0.819, z, 0.67, 0.046, 0xffd899, k.lit)
        cyl(x, 0.88, z, 0.731, 0.087, pale)
        cyl(x, 1.042, z, 0.332, 0.25, metal)
        cyl(x, 1.19, z, 0.4, 0.048, white)
        for (let i = 0; i < (lite ? 6 : 12); i++) {
          const a = i * 2.4,
            h = 0.112 + 0.091 * (i % 3),
            r = i % 2 ? 0.537 : 0.22,
            y = i % 2 ? 0.93 : 1.22
          const u = x + r * Math.cos(a),
            v = z + r * Math.sin(a)
          cyl(u, y + h / 2, v, 0.068, h, hues[i % 6])
          cyl(u, y + h + 0.025, v, 0.047, 0.046, metal)
        }
      }
      if (kind === 'pot' && (anemos || tiki)) pot(x, 0, z, anemos ? 1 : 1.42)
      if (kind === 'banquette') {
        const s = Math.sign(x)
        B(x + s * 0.73, 0.32, z, 0.82, 0.61, 4.51, white)
        B(x + s * 1.02, 0.85, z, 0.19, 0.61, 4.51, white, 0, mat, 0, s * -0.13)
        for (let i = -1; i <= 1; i++) {
          const v = z + i * 1.46
          ball(x + s * 0.71, 0.61, v, 0.39, 0.094, 0.729, white)
          ball(x + s * 0.91, 0.89, v, 0.14, 0.32, 0.54, 0x73b8c7, 0.06, 0, s * 0.24)
          B(x, 0.762, v, 0.91, 0.084, 1.38, white)
          cyl(x, 0.371, v, 0.068, 0.74, metal)
          chair(x - s * 0.73, v, (-s * pi) / 2, false)
          for (const j of [-1, 1]) {
            B(x + 0.224 * j, 0.81, v, 0.406, 0.012, 0.65, 0x164267)
            cyl(x + 0.22 * j, 0.829, v, 0.141, 0.028, white)
            cyl(x + 0.132 * j, 0.9, v + 0.264 * j, 0.049, 0.18, 0x8cccca)
          }
          k.plant(x + 1.13 * s, 1.11, v, 0.36, 0.51, v, 0x366c48)
          for (let j = -1; j <= 1; j++)
            ball(x + 1.05 * s, 1.39 + 0.056 * j, v + j * 0.16, 0.068, 0.084, 0.078, 0xb51828)
          // Radial wicker ribs over the long table.
          cyl(x, 2.96, v, 0.012, 1, metal)
          for (let j = 0; j < (lite ? 8 : 26); j++) {
            const a = (j * 2 * pi) / (lite ? 8 : 26)
            B(
              x + 0.234 * Math.sin(a),
              2.34,
              v + 0.234 * Math.cos(a),
              0.019,
              0.53,
              0.019,
              0xc48b45,
              a,
              mat,
              -0.92,
            )
          }
          k.put(k.ball, x, 2.29, v, 0.104, 0.139, 0.104, 0xffe2a8, 0, k.lit)
        }
      }
    }
    if (q.kind === 'gift') {
      const petals = petalVeins()
      // Hibiscus window graphics flank the recessed door.
      for (const x of [-4.73, 0.14, 1.98, 4.56, 6.25, 9.31, 11.2, 13.28]) {
        for (let i = 0; i < 5; i++) {
          const a = (i * 2 * pi) / 5 + x
          k.put(
            k.ball,
            x + 0.345 * Math.cos(a),
            0.96 + 0.34 * Math.sin(a),
            0.117,
            0.414,
            0.256,
            0.024,
            x % 4 > 2 ? 0xffe0e6 : i % 2 ? 0xee677c : 0xff90a1,
            0,
            petals,
            0,
            a,
          )
        }
        ball(x, 0.96, 0.146, 0.143, 0.146, 0.022, 0xffbc43)
        for (const s of [-1, 1])
          ball(x + s * 0.409, 0.356, 0.106, 0.401, 0.115, 0.017, 0x568139, 0, 0, s * 0.51)
      }
    }
    if (tiki) {
      for (let z = Z; z < 0.1; z += 0.54) B(0, H - 0.115, z, W, 0.157, 0.099, wood)
      for (const x of [-6, -3, 0, 3, 6]) {
        B(x, H - 0.213, M, 0.162, 0.163, D, wood)
        cyl(x, 2.89, -4, 0.012, 0.824, iron)
        k.put(
          k.ball,
          x,
          2.42,
          -4,
          0.212,
          0.237,
          0.212,
          x === 0 ? 0xffbc56 : x > 0 ? 0xc3ec80 : 0xff9965,
          0,
          k.lit,
        )
      }
      for (const s of [-1, 1]) {
        for (let i = 0; i <= 20; i++) {
          const u = i / 20
          k.put(k.ball, 6.6 * s, 3 - 0.45 * Math.sin(u * pi), -u * 8, 0.041, 0.061, 0.041, 0xffcf6a, 0, k.lit)
        }
        const x = 4.62 * s
        cyl(x, 1.29, 3.62, 0.037, 2.58, iron)
        k.put(shade, x, 2.5, 3.62, 1.64, 0.51, 1.64, 0xd52317, 0, mat)
        cyl(x, 2.76, 3.62, 0.76, 0.037, 0xc31f13)
        cyl(x, 0.96, 3.62, 0.61, 0.117, wood)
      }
    }
    if (tiki) {
      // Woven slats, low rail and warm back bar, visible through both sides.
      for (let j = -1; j <= 1; j += 2) {
        B(j * 4.58, 0.92, 0.01, 4.62, 0.13, 0.14, wood)
        for (let i = 0; i < 21; i++) B(j * (2.34 + i * 0.224), 0.47, 0.01, 0.072, 0.94, 0.079, wood)
        B(j * 5.84, 1.73, Z + 0.09, 2.27, H, 0.084, wood)
        for (let y of [0.28, 0.58, 1.19, 1.97, 2.82]) B(j * 5.84, y, Z + 0.15, 2.27, 0.03, 0.035, dark)
      }
      for (let i = 0; i < 3; i++) B(0, 1.443 + i * 0.411, Z + 0.36, 9.31, 0.036, 0.051, 0xffb765, 0, k.lit)
      for (let i = -7; i <= 7; i++) B(0.59 * i, 0.51, -6.44, 0.072, 0.84, 0.066, 0xb27846)
      for (let j = 0; j < 19; j++) B(0, 0.007, -0.21 - 0.44 * j, W, 0.011, 0.019, dark)
    }
    if (anemos) {
      for (const s of [-1, 1]) {
        B(5.32 * s, 1.86, Z + 0.09, 5.81, 2.86, 0.13, 0xb88f65)
        B(5.32 * s, 1.89, Z + 0.18, 4.78, 2.54, 0.059, 0xb1d6d1, 0, pane)
        for (let j = -2; j <= 2; j++) {
          B(5.32 * s + j * 1.06, 1.82, Z + 0.22, 0.055, 2.66, 0.074, 0xe8cca5)
          k.plant(5.32 * s + j * 0.97, 0.31, Z + 0.25, 0.62, 1.28, j, 0x3c703e)
        }
        B(5.32 * s, 0.24, Z + 0.32, 5.54, 0.48, 0.42, white)
        for (let i = 0; i < 3; i++) {
          const z = -1.03 - 1.46 * i
          B(s * 8.21, 2.04, z, 0.14, 2.34, 1.39, 0xeacda5)
          B(s * 8.12, 2.05, z, 0.045, 2.25, 1.29, 0x618782)
          for (let j = -1; j <= 1; j++)
            k.plant(s * 8.023, 1.2, z + j * 0.41, 0.361, 0.64 + 0.12 * j, i + j, 0x277450)
          for (let j = 0; j < 4; j++) cyl(s * 7.02, 2.124 + j * 0.09, z, 0.44 - 0.112 * j, 0.019, 0xd5a261)
        }
      }
    }
    if (q.kind === 'gallery') {
      for (let s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const x = s * (3.4 + 4.21 * i)
          cyl(x, 3.273, -3.13, 1.63, 0.29, 0x413730)
          cyl(x, 3.117, -3.13, 1.47, 0.044, 0xffdfa6, k.lit)
          cyl(x, 3.09, -3.13, 1.389, 0.029, white)
          B(x, 1.62, Z + 0.23, 4.01, 3.22, 0.41, 0x493632)
          for (let j = 0; j < 3; j++) B(x, 1.24 + 0.52 * j, Z + 0.47, 3.74, 0.042, 0.064, 0xffddaf, 0, k.lit)
        }
      }
    }
    finish()
    k.flush(scene, false, 0, lite)
    for (let i = offset; i < scene.children.length; i++) scene.children[i].userData.room = true
  }
}
