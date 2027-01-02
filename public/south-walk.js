import { lightbox } from './jewellery-art.js'
import { canvasHem, planterWood } from './retail-finishes.js'
import { paintShop } from './retail-art.js'
import { roomGrid } from './site-grid.js'
import { ledge, pier } from './shop-shell.js'
import * as T from './three.module.min.js'
import {
  arc,
  bend,
  origin,
  southAt,
  twinLights,
  streetTrees,
  waveSeats,
  shadeRows,
  terraces,
  frontageShift,
  grillAngle,
  grillPoint,
  shopAwnings,
} from './south-walk-plan.js'

const white = 0xf7f8fe,
  dark = 0x252a2e,
  navy = 0x083376,
  steel = 0x878b89,
  walnut = 0x4c3022,
  honey = 0xb37b45,
  yellow = 0xffda2b,
  asphalt = 0x535354
const { sin, cos, PI } = Math

// Derive both brick courses and the lighter zigzag bands from the same
// curb-relative coordinates. No UV reset between adjoining slabs.
function brick(night) {
  const mat = new T.MeshLambertMaterial({ emissive: 0x190e0a })
  mat.onBeforeCompile = (s) => {
    s.vertexShader = roomGrid +
      'varying vec2 brickP;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 brickP=mat2(.8,.6,-.6,.8)*(roomGrid((instanceMatrix*vec4(position,1.)).xz)-vec2(${origin.join(',')}));`,
      )
    s.uniforms.dusk = night
    s.fragmentShader =
      'uniform float dusk; varying vec2 brickP;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
 vec2 b=brickP;
 float offset=abs(fract(b.x*.205)-.5)*4.8;
 float band=1.-smoothstep(.5,.58,abs(mod(b.y-24.15-offset+4.,8.)-4.));
 bool court=b.y<24.1;
 vec2 q=court?b:mat2(.7071,.7071,-.7071,.7071)*b;
 q*=vec2(3.55,6.85);
 q.x+=mod(floor(q.y),2.)*.5;
 float grain=fract(sin(dot(floor(b*239.),vec2(13.16,3.68)))*991.8);
 float variation=fract(sin(dot(floor(q),vec2(75.14,25.08)))*7453.1);
 vec2 fw=max(fwidth(q),vec2(.01));
 vec2 seam=1.-smoothstep(vec2(.004),.021+fw*.56,.5-abs(fract(q)-.5));
 float joint=max(seam.x,seam.y)*(1.-smoothstep(.32,1.,max(fw.x,fw.y)));
 vec3 col=mix(vec3(.195,.137,.114),vec3(.30,.252,.207),court?.12:band*.52);
 if(court && min(abs(mod(b.x+.03,2.)-1.),abs(mod(b.y,3.)-1.5))<.034)col*=1.83;
 diffuseColor.rgb=col*(.68+.31*variation+.31*grain)*mix(1.,.46,joint);`,
      )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      if(dusk>.001){
        float pool=0.;
        ${twinLights.map((v) => `{vec2 p=brickP-vec2(-.63,${v.toFixed(2)});float k=max(0.,1.-.013*dot(p,p));pool+=k*k;}`).join('\n')}
        float windowLight=smoothstep(5.,10.,-brickP.x)*(.78+.22*sin(brickP.y*2.3));
        outgoingLight+=dusk*diffuseColor.rgb*(vec3(1.,.75,.48)*pool+vec3(.91,.74,.63)*windowLight);
      }
      #include <opaque_fragment>`,
    )
  }
  return mat
}

// The outer edge of the road has a tighter radius than the promenade.
// All bands share radial stations, including the end at the driveway.
function streetBend({ bendFrame, box, put, matte, road }, pavers) {
  function band(a, b, y, c, m = matte) {
    const xyz = [],
      idx = []
    for (let i = 0; i <= 32; i++) {
      for (const d of [a, b]) {
        const [x, z] = arc(d, (bend * i) / 32)
        xyz.push(x, y, z)
      }
      const k = 2 * i
      if (i) idx.push(k - 2, k, k + 1, k - 2, k + 1, k - 1)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    put(geo, 0, 0, 0, 1, 1, 1, c, 0, m)
  }
  band(-12, 0, 0, white, pavers)
  band(0, 19.1, -0.16, asphalt, road.asphalt)
  band(19.1, 25.8, 0, white, road.paving)
  for (const d of [0, 19.1]) band(d - 0.09, d + 0.09, 0.003, yellow)
  band(8.26, 10.82, -0.061, 0x819542, road.plaster)
  for (let i = 0; i < 18; i++) {
    const a = (bend * (i + 0.5)) / 18
    for (const d of [0, 19.1, 8.26, 10.82]) {
      const [x, z] = arc(d, a)
      box(x, -0.095, z, 0.113, 0.19, ((32 - d) * bend) / 18 + 0.01, d === 0 ? yellow : 0xc69773, matte, a)
    }
    if (i % 4 < 2)
      for (const d of [4.07, 14.9]) {
        const [x, z] = arc(d, a)
        box(x, -0.154, z, 0.112, 0.008, ((32 - d) * bend) / 18, white, matte, a)
      }
  }
  box(147.28, -0.093, -4.68, 10.34, 0.176, 4.68, 0xc8a996)
  box(154.34, -0.259, -8.3, 16.31, 0.217, 2.63, 0xb98271)
  // The first four bays belong to the stepped frontage in rotunda.js.
  // The next four span the service entry, with fins above the shop signs.
  for (let j = 4; j < 8; j++) {
    const a = (bend * (j + 0.5)) / 8
    const side = (d, y, h, c, w = 0.3) => {
      const [x, z] = arc(d, a)
      box(x, y, z, w, h, ((32 - d) * bend) / 8 + 0.16, c, matte, a)
    }
    side(-11.1, 7.12, 5.5, white, 0.82)
    side(-10.62, 5.84, 1.89, 0x254359)
    side(-10.52, 4.87, .13, 0x767575)
    side(-10.6, 8.42, 2.3, 0x3e2922)
    for(let k=-3;k<=3;k++){
      const az=a+k*bend/56, [x,z]=arc(-10.34,az)
      box(x,8.42,z,.38,2.32,.146,0x915634,matte,az)
    }
    const [x, z] = arc(-10.5, a + bend / 16)
    box(x, 7.12, z, 0.36, 5.5, 0.169, white, matte, a + bend / 16)
  }
  // The aquarium spans the drive. Leave the sightline under both parts
  // of the bridge clear all the way to the recessed return of the arcade.
  bendFrame(true)
  box(149.5, 6.42, 10.61, 13.84, 4.18, 8.78, white)
  box(149.5, 4.28, 10.61, 13.86, 0.12, 8.81, 0x60473b)
  box(150.36, -0.122, 10.92, 15.78, 0.216, 13.32, 0xae9f95, road.asphalt)
  box(144.18, 2.09, 10.65, 3.24, 4.26, 9.09, 0xc3a47d, road.plaster)
  for (let i = 0; i < 6; i++) {
    const z = 6.94 + i * 1.5
    box(145.83, 1.68, z, 0.09, 3.36, 1.38, 0x2b3033, road.pane)
    box(145.94, 2.74, z, 0.15, 0.087, 1.44, 0x5f4536)
    box(146.82, 3.8, z, 2.21, 0.23, 1.51, 0x553c2f)
    box(147.18, 3.66, z, 0.14, 0.057, 0.23, 0xffd497, road.lit)
  }
  for (let i = 0; i < 7; i++) {
    const x = 141.9 + 1.59 * i
    box(x, 1.68, 2.52, 1.47, 3.31, 0.15, 0x333037, road.pane)
    box(x, 3.35, 2.88, 1.591, 0.25, 0.99, 0x563b2a)
    box(x, 2.71, 2.62, 1.61, 0.079, 0.18, 0xa08768)
    box(x, 3.19, 3.11, 0.29, 0.066, 0.19, 0xffd99e, road.lit)
  }
  for (const z of [6.41, 10.65, 14.8]) box(147.61, 2.11, z, 0.48, 4.29, 0.52, 0xd5b68f, road.plaster)
}

export function southWalk(scene, kit, ctx, base) {
  const pavers = brick(ctx.road.night)
  streetBend(ctx, pavers)
  ctx.bendFrame(false)
  const { box: B, orb: E, cyl: C, lamp, metal, glass, light, soft, matte, put, ball } = ctx
  kit.frame(origin[0], base, origin[1], bend)
  const { contact, plaster, pane, lit } = ctx.road
  let offset = 0,
    turn = 0
  const world = (d, s) => (turn ? southAt(...grillPoint(d, s)) : southAt(d + offset, s))
  function align(d, rotation = 0) {
    offset = d
    turn = rotation
    const [x, z] = world(0, 0)
    kit.frame(x, base, z, bend + turn)
  }
  const art = (d, h, s, w, H, a, paint) => {
    const [x, z] = world(d, s)
    ctx.panel(x, h, z, w, H, a + bend + turn, paint)
  }
  const label = (d, h, s, w, H, a, str, fg, bg) => {
    const [x, z] = world(d, s)
    const decal = ctx.panel(x, h, z, w, H, a + bend + turn, (g) => {
      if (bg) {
        g.fillStyle = bg
        g.fillRect(0, 0, 768, 768)
      }
      if (paintShop(g, str, w / H, bg, 0, 0, 768, 768)) return
      g.fillStyle = fg
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const vertical = H > w
      g.translate(384, 384)
      if (vertical) g.rotate(-PI / 2)
      const aspect = vertical ? H / w : w / H
      g.scale(1, aspect)
      g.font =
        '500 ' +
        Math.round(Math.min(450 / aspect, 1130 / str.length)) +
        'px Georgia'
      g.fillText(str, 0, 0, 714)
    })
    // The slightly bowed stone frontage intersects the ink near the bend.
    if (str === 'Ferragamo') {
      // Bias only depth, with a bounded eye-space distance so the lettering
      // cannot float across foreground objects as the camera pulls away.
      decal.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
          vec4 ink = projectionMatrix * (mvPosition + vec4(0., 0., .16, 0.));
          if (ink.w > .1) gl_Position.z = ink.z * gl_Position.w / ink.w;`,
        )
      }
    }
  }
  // Match the breakpoints on both sides of the kerb for the full
  // diagonal frontage, including the turn off the southern drive.
  function band(x,y,width,height,color,material){
    const g=new T.BoxGeometry(width,height,78.001,Math.ceil(width),1,104)
    g.userData.siteShell=true
    put(g,x,y,39,1,1,1,color,0,material)
  }
  band(-5.47,-.265,10.94,.53,white,pavers)
  band(9.55,-.45,19.1,.58,asphalt,ctx.road.asphalt)
  band(21.84,-.33,5.51,.66,white,ctx.road.paving)
  B(9.54, -0.136, 39, 2.58, 0.15, 78, 0x819542, ctx.road.plaster)
  for (const d of [0, 8.26, 10.82, 19.1]) B(d, -0.088, 38.92, 0.15, 0.194, 77.84, d === 0 ? yellow : 0xdaa574)
  for (const d of [4.07, 14.9])
    for (let j = 0; j < 16; j++) B(d, -0.156, 1.2 + j * 4.88, 0.119, 0.009, 2.26, white)
  align(frontageShift)
  // Recessed entrance with the glass bridge and awnings above the shop row.
  B(-18.6, 6.52, -3.09, 11.8, 4.25, 6.24, white)
  B(-17.84, -0.151, -3.12, 12.81, 0.24, 6.38, 0xae9f95, ctx.road.asphalt)
  const inset = ctx.road.display ? 3.41 : 0
  B(-17.93 - inset / 2, 5.01, 27.43, 14.14 - inset, 10.73, 54.88, white, plaster)
  if (inset) {
    const [x, z] = southAt(offset - 17.93 - inset / 2, 27.43)
    ctx.road.solids.add(x, base + 5.01, z, bend, 14.14 - inset, 10.73, 54.88)
    B(-12.49, 7.03, 27.43, 3.52, 6.72, 54.86, white, plaster)
    B(-12.49, -0.17, 27.43, 3.51, 0.34, 54.88, white, plaster)
    for (const s of [0, 18.38, 24, 31.8, 38.9, 54.83, 62.3, 70.8])
      B(-12.49, 1.92, s, 3.51, 3.89, 0.23, white, plaster)
    for (const [a, b, kind, n] of [
      [0.26, 5.98, 'salon', 1],
      [6.36, 12.15, 'cafe', 1],
      [12.43, 18.22, 'market', 1],
      [18.55, 23.81, 'cafe', 1],
      [39.3, 54.43, 'fashion', 3],
    ]) {
      const w = (b - a) / n
      for (let i = 0; i < n; i++) {
        const [x, z] = southAt(offset - 10.498, a + (i + 0.5) * w)
        ctx.road.display(
          i === 1 && a === 39.3 ? 'leather' : kind,
          x,
          base + 0.022,
          z,
          PI / 2 + bend,
          w - 0.08,
          3.57,
          3.55,
        )
      }
    }
  }
  B(-17.98, 10.41, 27.43, 14.64, 0.23, 54.98, 0xddd4c5)
  southTip({ B, C, E, put, label, grid, metal, light, plaster, matte })
  function grid(d, y, s, w, h, n, c = white) {
    const rear = inset && ((s < 18.4 && y < 3) || (y < 2 && terraces.some(([a, b]) => s > a && s < b)))
    B(d - 0.069 - (rear ? inset : 0), y, s, 0.076, h, w, 0x283447, y > 4 ? ctx.road.upper : pane)
    for (let k = 0; k <= n; k++) B(d + 0.072, y, s + w * (k / n - 0.5), 0.086, h, 0.068, c, metal)
    B(d + 0.073, y + h * 0.216, s, 0.086, 0.061, w, c, metal)
  }
  for (let i = 0; i < 6; i++) {
    const s = 1.53 + 3.08 * i
    grid(-10.74, 2.086, s, 2.31, 3.99, 3)
    grid(-10.59, 6.09, s, 2.39, 3.19, 2)
    if (i === 2 || i === 3) label(-10.086, 4.09, s, 2.53, 0.84, PI / 2, 'GODIVA', '#e6ddd0', '#686a74')
    else B(-10.47, 6.21, s, 0.083, 0.74, 2.39, 0x94c955)
    B(-10.39, 4.49, s, 0.71, 0.16, 2.51, 0xcec3b8, plaster)
    for (const y of [4.68, 7.73]) B(-10.36, y, s, 0.82, 0.12, 2.51, white, plaster)
    B(-10.47, 4.49, s - 1.49, 0.884, 9.58, 0.68, white)
    if (i % 3 !== 0) {
      B(-10.73, 9.4, s, 0.164, 1.66, 3.1, walnut)
      for (let j = -5; j <= 5; j++) B(-10.58, 9.4, s + j * 0.277, 0.135, 1.68, 0.088, honey)
      for (let j = -2; j <= 2; j++) B(-10.5, 9.37 + j * 0.334, s, 0.081, 0.075, 3.14, honey)
    }
  }
  align(frontageShift, grillAngle)
  // Pale San Vitores walk, looking north: white glazed frame above
  // the arcade, black canopy return, then the green and brown shop signs.
  const east = PI / 2
  for (const s of [0.14, 6.2]) {
    const edge = s > 1 ? -10.165 : -10.21
    put(pier, edge, 4.86, s, 1.03, 9.72, 1.14, 0xf3f5fb, east, plaster)
    B((edge - 10.45) * 0.5, 4.84, s, 10.45 + edge, 9.68, 0.88, white, plaster)
    for (const y of [0.24, 3.95, 8.8, 9.66]) B(edge, y, s, 1.39, 0.11, 1.27, 0xf0f3fb, plaster)
  }
  grid(-8.48, 7.33, 3.17, 5.62, 4.32, 5, white)
  B(-9.34, 4.41, 3.17, 3.44, 0.81, 6.53, white, plaster)
  B(-9.34, 4.01, 3.17, 3.42, 0.085, 6.37, 0x3d332c)
  for (let i = 0; i < 4; i++) B(-8.13, 3.95, 1.29 + i * 1.24, 0.15, 0.048, 0.22, 0xffdfaf, lit)
  label(-4.926, 9.66, 3.17, 5.37, 0.72, east, 'UNDERWATER WORLD', '#234981', '#ece8de')
  // The sign and upper glazing return across the northbound sightline.
  // Leave the opening under the lintel clear and project only above it.
  B(-7.95, 4.43, 6.51, 5.78, 0.89, 0.61, white, plaster)
  B(-7.95, 4.01, 6.51, 5.85, 0.094, 0.72, 0x413633, metal)
  // Recess the blue glazing behind the white return. The grid is
  // five lights across, with a deep shadow at the edge of the bridge.
  B(-7.95, 7.13, 6.12, 5.74, 4.44, 0.245, 0x2c4255, ctx.road.upper)
  for (let i = 0; i < 5; i++) {
    B(-10.17 + i * 1.11, 7.12, 6.249, 1.056, 4.31, 0.056, i % 2 ? 0x2b4765 : 0x314963, ctx.road.upper)
  }
  B(-7.95, 9.27, 6.46, 5.87, 0.13, 0.81, 0x5c584f, metal)
  B(-7.95, 4.032, 6.77, 5.8, 0.061, 0.85, 0x342c2b, metal)
  B(-6.62, 7.13, 3.15, 3.16, 4.55, 6.15, 0xded8d3, plaster)
  grid(-4.97, 7.14, 3.12, 5.91, 4.37, 5)
  for (let i = 0; i <= 5; i++) B(-10.7 + 1.11 * i, 7.12, 6.32, 0.059, 4.53, 0.127, white, metal)
  for (const y of [5.03, 6.42, 7.78, 9.15]) B(-7.95, y, 6.34, 5.81, 0.061, 0.15, white, metal)
  B(-7.95, 9.94, 3.12, 6.02, 1.41, 7.05, white, plaster)
  B(-7.95, 10.669, 6.47, 6.17, 0.131, 0.604, 0xdfe2e9, plaster)
  for (const side of [-1, 1]) {
    B(-7.95 + side * 2.738, 7.19, 6.47, 0.263, 4.47, 0.55, white, plaster)
    B(-7.95 + side * 2.58, 7.19, 6.509, 0.047, 4.38, 0.318, 0x6c6f77, metal)
  }
  B(-7.95, 4.93, 6.61, 5.68, 0.082, 0.47, 0xab9d90, metal)
  for (let j = 0; j < 6; j++) B(-10.13 + 0.844 * j, 3.934, 6.42, 0.16, 0.048, 0.179, 0xffdfb4, lit)

  B(-5.39, 4.66, 6.16, 0.66, 9.41, 0.74, white, plaster)
  B(-5.39, 2.03, 6.36, 0.85, 4.03, 0.59, 0x605950, plaster)
  // Open undercroft: the glass is upstairs. In the reverse view the
  // hotel and the opposite side of the driveway are visible between piers.
  B(-8.12, 3.91, 3.081, 5.95, 0.148, 6.29, 0x594137)
  for (let j = 0; j < 20; j++) {
    const x = -10.94 + j * 0.293
    B(x, 3.799, 3.08, 0.153, 0.104, 6.36, 0x33231d)
    if (j % 5 === 2) for (const z of [1.57, 4.81]) B(x, 3.739, z, 0.165, 0.036, 0.166, 0xffe2a7, lit)
  }
  B(-5.39, 2.01, 0.28, 0.77, 4.06, 0.81, 0x71655c, plaster)
  for (let i = 0; i < 3; i++) {
    const x = -5.37 - 0.54 * i
    for (const side of [-1, 1]) C(x + side * 0.197, 0.33, 7.21, 0.026, 0.65, 0xb7aba2, metal)
    B(x, 0.643, 7.21, 0.433, 0.056, 0.055, 0xb7aba2, metal)
  }
  // Sea Grill is at the hotel turn. Keep this second arcade open
  // under the UnderWater World sign without duplicating the entry.
  B(-7.92, 4.47, 6.846, 5.01, 0.76, 0.184, 0x667080, metal)
  for(let i=0;i<28;i++)B(-10.35+.18*i,4.47,6.97,.086,.73,.1,0xa3a9ad)
  label(-7.92, 10.264, 6.677, 5.39, 0.75, 0, 'UNDERWATER', '#233b66', '#f5f1e9')
  label(-7.92, 9.616, 6.677, 3.56, 0.648, 0, 'W O R L D', '#233b66', '#f5f1e9')
  align(frontageShift)
  const planters = planterWood()
  for (const [s, tint, word, bg] of [
    [shopAwnings[0], 0x493229, 'G O D I V A', '#41281e'],
    [shopAwnings[1], 0x289043, 'LeaLea', '#207b41'],
  ]) {
    put(ledge, -9.57, 3.22, s, 5.59, 0.16, 2.39, tint, east, matte)
    B(-8.37, 3.1, s, 0.119, 0.34, 5.62, tint)
    label(-9.55, 3.11, s + 2.832, 2.24, 0.325, 0, word, '#fbf2e0', bg)
    label(-8.298, 3.1, s, 3.67, 0.31, east, word, '#fff4dd', bg)
    B(-8.38, 3.1, s + 2.79, 0.08, 0.34, 0.1, tint)
    for (let j = 0; j < 7; j++) {
      B(-9.55, 3.12, s - 2.54 + 0.848 * j, 2.34, 0.088, 0.051, 0x25252c, metal)
      if (j % 2) B(-8.77, 3.056, s - 2.54 + 0.848 * j, 0.19, 0.052, 0.22, 0xffdfb5, lit)
    }
    for (const side of [-1, 1]) {
      const v = s + side * 1.85
      B(-7.77, 0.38, v, 0.86, 0.74, 1.78, 0x6e5139, planters)
      B(-7.77, 0.76, v, 0.92, 0.076, 1.85, 0x694936)
      kit.trees.clump(-7.74, 0.72, v, 1.19, 0.71, v)
      contact(put, -7.77, 0, v, 1.73, 2.36)
      label(-7.323, 0.414, v, 1.51, 0.48, east, word, '#2e271e', '#efe9db')
      B(-10.46, 1.22, s + side * 0.25, 0.061, 0.65, 0.045, 0x988060, metal)
    }
    B(-9.62, 0.018, s, 1.67, 0.035, 1.59, 0x3a332c)
  }
  // Photographed loading strip between the café planters. Shallow
  // threshold and flush cross bands leave room for the through walk.
  B(-9.38, 0.028, 12.5, 2.54, 0.056, 11.12, 0x908981, plaster)
  B(-8.108, 0.061, 12.5, 0.096, 0.015, 11.12, 0xe5b749)
  for (const v of [7.82, 13.63, 19.66, 25.64, 31.62, 37.6, 43.58, 49.56, 55.54, 61.52, 67.5]) {
    B(-4.11, 0.008, v, 9.68, 0.013, 0.126, 0xcba686, plaster)
    B(-4.11, 0.008, v + 0.226, 9.68, 0.013, 0.046, 0xdab894, plaster)
  }
  align(0)
  // Twin-lit street furniture, wave-profile concrete seating and flags.
  const scroll = new T.TorusGeometry(0.194, 0.023, 5, 16)
  for (const s of twinLights) {
    contact(put, -0.63, 0.098, s, 1.1, 1.1)
    for (const [y, r] of [
      [0.107, 0.36],
      [0.486, 0.32],
      [0.56, 0.234],
      [1.16, 0.207],
      [1.24, 0.158],
      [3.99, 0.14],
      [4.3, 0.128],
    ])
      C(-0.63, y, s, r, 0.085, dark, metal)
    E(-0.63, 4.36, s, 0.131, 0.162, 0.131, dark, metal)
    C(-0.63, 0.245, s, 0.326, 0.51, dark)
    C(-0.63, 0.824, s, 0.186, 0.74, dark)
    C(-0.63, 2.47, s, 0.087, 3.6, dark)
    B(-0.63, 4.03, s, 0.119, 0.106, 1.22, dark)
    for (const k of [-1, 1]) {
      C(-0.63, 4.19, s + k * 0.547, 0.071, 0.386, dark)
      put(scroll, -0.63, 4.235, s + k * 0.289, 1, 1, 1, dark, PI / 2, metal)
      const v = s + k * 0.547
      E(-0.63, 4.584, v, 0.205, 0.29, 0.205, 0xe4cfad, lit)
      for (const y of [4.341, 4.806]) C(-0.63, y, v, 0.169, 0.068, dark, metal)
      for (let i = 0; i < 4; i++)
        C(-0.63 + 0.193 * sin((i * PI) / 2), 4.58, v + 0.193 * cos((i * PI) / 2), 0.013, 0.479, dark, metal)
      C(-0.63, 4.891, s + k * 0.547, 0.061, 0.171, dark)
    }
    B(-0.63, 2.812, s + 0.55, 0.063, 1.775, 0.95, 0x102335)
    for (const a of [PI / 2, -PI / 2])
      if (a < 0 && s < 44) art(-0.672, 2.81, s + 0.55, 0.876, 1.68, a, foodBanner)
      else label(-0.63 + 0.038 * sin(a), 2.81, s + 0.55, 0.86, 1.64, a, 'DUSIT PLACE', '#fffbed', '#1a304b')
  }
  // A continuous cast edge, with the seat narrowing at both ends.
  const crest = new T.Shape()
  crest.moveTo(-2.81, 0)
  crest.lineTo(-2.81, 0.09)
  crest.bezierCurveTo(-1.54, 0.09, -1.29, 1.03, 0, 1.03)
  crest.bezierCurveTo(1.23, 1.03, 1.55, 0.09, 2.81, 0.09)
  crest.lineTo(2.81, 0)
  const seat = new T.Shape()
  seat.moveTo(-1.98, 0)
  seat.bezierCurveTo(-1.78, 0.89, -0.72, 0.931, 0, 0.931)
  seat.bezierCurveTo(0.75, 0.931, 1.7, 0.89, 1.98, 0)
  const moulding = (shape, depth) =>
    new T.ExtrudeGeometry(shape, {
      depth,
      bevelThickness: 0.024,
      bevelSize: 0.021,
      bevelSegments: 2,
      curveSegments: 14,
    })
  const wave = moulding(crest, 0.37)
  const lip = moulding(seat, 0.083).rotateX(PI / 2)
  for (const s of waveSeats) {
    contact(put, -1.71, 0, s, 2.52, 6.22)
    put(wave, -1.078, 0, s, 1, 1, 1, 0xeeeae1, -PI / 2, plaster)
    put(lip, -1.403, 0.48, s, 1, 1, 1, 0xd2ccc2, -PI / 2, plaster)
    for (const k of [-1, 1]) B(-1.74, 0.193, s + k * 1.13, 0.57, 0.386, 0.139, 0x454640)
  }
  B(-0.59, 0.046, 14.72, 1.18, 0.104, 27.6, 0x718b36)
  C(-1.82, 0.424, 1.87, 0.17, 0.847, yellow)
  E(-1.82, 0.858, 1.87, 0.186, 0.173, 0.186, yellow)
  B(-1.82, 0.65, 1.87, 0.226, 0.21, 0.573, yellow)
  for (const s of [27.7, 35.11, 45.4, 47.1, 54.6, 61.46, 68.99]) {
    for (let j = 0; j < 3; j++)
      kit.trees.clump(-1.39 - j * 1.07, -0.21, s + 0.23 * sin(j + s), 1.48, 1.14 + 0.22 * sin(j + s), s + j)
    contact(put, -2.28, 0, s, 4.83, 2.31)
  }
  for (const s of shadeRows) {
    B(-2.67, 2.781, s, 3.42, 0.088, 4.51, 0x443328)
    contact(put, -2.67, 0, s, 4.65, 6.35)
  }
  gallery(kit, ctx, label, art, base)
  align(frontageShift)
  shopRow({ ctxPane: pane, contact, B, E, C, label, grid, lamp, metal, soft, glass, put, matte, light })
  align(0)
  shelters({ B, E, C, put, ball, matte, metal, trees: ctx.trees })
  kit.flush(scene, true)
  kit.frame(0, 0, 0)
  // Two shorter fan-height palms sit in the raised bed across the
  // carriageway. Keep them off the walk and clear of the centre sign.
  for (const [s, h] of [
    [14.88, 6.28],
    [18.967, 4.67],
    [30.32, 4.88],
    [42.73, 5.86],
  ]) {
    const [x, z] = southAt(23.24, s)
    kit.streetPalm(x, z, h, 0.478, true, base + 0.51, true, 1, true)
  }
  for (const [u, s, h] of streetTrees) {
    const [x, z] = southAt(u, s)
    kit.streetPalm(x, z, h, 0.655, true, base + 0.026, true, 1, true)
  }
  kit.flush(scene, true)
  kit.frame(0, base, 0)
}

function shopRow({ ctxPane, contact, B, E, C, label, grid, lamp, metal, soft, glass, put, matte, light }) {
  const east = PI / 2
  // A projecting lightbox is legible from the sidewalk in either direction.
  B(-9.64, 3.81, 38.35, 1.76, 0.77, 0.18, 0x24282c)
  for (const side of [-1, 1]) {
    label(-9.64, 3.81, 38.35 + 0.1 * side, 1.69, 0.691, side > 0 ? 0 : PI, 'BILLABONG', '#fafafa', '#1a1b20')
    B(-9.67, 4.24, 38.35 + 0.081 * side, 1.82, 0.048, 0.034, steel, metal)
  }
  B(-10.334, 2.31, 37.54, 0.51, 4.75, 1.42, yellow)
  label(-10.06, 1.72, 37.54, 1.1, 1.98, east, 'PIZZA', '#f3edce', '#324d5a')
  for (const v of [39.11, 42.3, 49.22, 54.16, 65.3, 69.5]) {
    B(-9.22, 3.24, v, 2.71, 0.042, 0.049, steel, metal, 0, 0, -0.142)
    C(-8.35, 3.09, v, 0.049, 0.35, 0x272728, metal)
    C(-8.35, 2.923, v, 0.087, 0.105, dark, metal)
    C(-8.35, 2.857, v, 0.062, 0.017, 0xffeabd, light)
  }
  for (const [a, b, col] of [
    [18.4, 31.8, white],
    [31.8, 36.5, yellow],
    [36.5, 48, 0x30363b],
    [48, 55, yellow],
    [55, 61, 0xc53c46],
    [61, 70.82, yellow],
  ]) {
    const s = (a + b) / 2,
      len = b - a
    const open = a === 18.4 || a === 36.5 || a >= 48 ? 3.65 : 0
    B(-10.79, 5.15 + open / 2, s, 0.345, 10.42 - open, len, col)
    put(ledge, -10.536, 10.186, s, len + 0.081, 0.277, 1.29, col, east, matte)
    put(ledge, -10.532, 9.963, s, len + 0.047, 0.142, 1.254, 0x807b73, east, matte)
    for (const lo of [a + 0.108, b - 0.139])
      put(pier, -10.52, 5.091, lo, 0.347, 10.17, 0.438, white, east, matte)
    if (open && a !== 55) {
      B(-10.561, 1.883, a + 0.24, 0.281, 3.82, 0.472, col)
      if (a === 18.4) B(-10.799, 1.82, 27.898, 0.344, 3.71, 7.79, col)
      if (a === 36.5) B(-10.79, 1.85, 37.741, 0.34, 3.76, 2.47, col)
    }
    B(-10.61, 10.21, s, 0.411, 0.22, len, col)
    if (a === 36.5)
      for (let k = 0; k < 25; k++) B(-10.598, 4.86 + k * 0.168, s, 0.127, 0.065, len, 0xa5a9ad, metal)
    else if (a === 18.4) {
      for (const center of [21.4, 25.1, 28.8]) {
        grid(-10.556, 7.414, center, 3.34, 3.23, 3, dark)
        put(ledge, -10.412, 5.762, center, 3.56, 0.154, 0.65, white, east, matte)
        put(ledge, -10.412, 9.086, center, 3.6, 0.119, 0.76, white, east, matte)
      }
    } else if (a >= 31.8) grid(-10.582, 7.457, s, len * 0.61, 3.13, 3, dark)
  }
  label(-10.53, 5.96, 41.8, 5.18, 0.985, east, 'BILLABONG', '#fffef3', '#212125')
  grid(-10.56, 2.074, 28.12, 4.41, 4.121, 4, dark)
  label(-10.46, 1.92, 28.09, 4.07, 1.661, east, 'NIXON', '#f6efdb', '#29272a')
  B(-9.77, 5.02, 36.58, 1.94, 2.87, 0.21, walnut)
  for (const a of [0, PI])
    label(
      -9.77,
      5.04,
      36.58 + 0.112 * cos(a),
      1.86,
      2.796,
      a,
      'california pizza kitchen',
      '#f8c168',
      '#513822',
    )
  B(-9.19, 3.87, 34.52, 3.293, 0.108, 4.37, 0x98aec4, glass)
  for (let i = 0; i < 6; i++) B(-9.19, 3.913, 32.43 + i * 0.825, 3.29, 0.108, 0.073, steel)
  B(-10.57, 1.84, 32.81, 0.14, 1.62, 1.606, 0x242225)
  grid(-10.56, 1.74, 35.7, 3.87, 3.46, 4, dark)
  // Double-sided blade signs are read along the pavement, above the awnings.
  for (const [s, text, bg, fg] of [
    [26.12, 'NIXON', '#242327', '#f8f5f1'],
    [48.81, 'BILLABONG', '#29282c', '#fff7de'],
    [69.88, 'EAT STREET GRILL', '#182635', '#ffc67c'],
  ]) {
    for (const h of [4.01, 5.26]) B(-9.37, h, s, 3.07, 0.083, 0.14, steel, metal)
    B(-8.94, 4.63, s, 2.11, 1.22, 0.169, walnut)
    B(-8.94, 5.16, s, 1.84, 0.043, 0.235, 0xffe1af, light)
    for (const angle of [0, PI]) label(-8.94, 4.61, s + 0.091 * cos(angle), 2.06, 1.05, angle, text, fg, bg)
  }
  const hem = canvasHem()
  for (const [a, b, d] of terraces) {
    const len = b - a,
      mid = (a + b) / 2,
      depth = 10.58 + d
    if (a < 55) grid(-10.55, 1.89, mid, len - 0.28, 3.78, Math.round(len / 1.32), steel)
    if (a < 55) B(-10.42, 1.15, mid, 0.16, 0.091, len, white)
    // The domed entrance interrupts the two blue awnings.
    const roofStart = a === 62.4 ? 63.62 : a,
      roofEnd = a === 55 ? 61.12 : b
    const span = roofEnd - roofStart,
      center = (roofStart + roofEnd) / 2
    // Turnbuckles and clear folded weather curtains hang from the
    // outside of the canvas. Leave the door in the middle of the run open.
    for (let j = 0; j < span - 1.6; j += 1.8) {
      const t = roofStart + j + 0.86
      B(d + 0.078, 2.857, t, 0.102, 0.164, 1.742, 0x8ba1b5, glass)
      for (const side of [-1, 1]) {
        B(d + 0.122, 2.847, t + side * 0.631, 0.084, 0.212, 0.044, steel, metal)
        B(d - depth * 0.5, 3.304, t + side * 0.83, depth, 0.067, 0.055, 0x413f41, metal, 0, 0, -0.104)
      }
      if (a === 39) B(d + 0.083, 2.547, t, 0.015, 0.584, 1.721, 0x9bb2c2, glass)
    }
    const blue = a === 55 ? 0x174488 : 0x26589b
    B(d - depth * 0.5, 3.51, center, depth + 0.484, 0.15, span, blue, undefined, 0, 0, -0.112)
    for (let j = 0; j < span - 0.08; j += 1.14) {
      B(d - depth * 0.5, 3.596, roofStart + j, depth + 0.486, 0.021, 0.029, 0x3974ad, undefined, 0, 0, -0.112)
      B(d + 0.187, 2.956, roofStart + j, 0.081, 0.024, 1.09, 0x8fb6d5)
    }
    B(d + 0.187, 3.154, center, 0.088, 0.516, span + 0.09, blue, hem)
    if (a === 55 || a === 39)
      label(
        d + 0.239,
        3.16,
        a === 55 ? 58.24 : 42.13,
        3.97,
        0.448,
        east,
        a === 55 ? 'ABC STORES' : 'BILLABONG',
        '#fff9ec',
        a === 55 ? '#164693' : '#175499',
      )
    for (const s of [roofStart + 0.045, roofEnd - 0.045]) {
      B(d - 0.02, 1.59, s, 0.092, 3.18, 0.089, steel, metal)
      B(d - depth * 0.5, 3.337, s, depth + 0.48, 0.561, 0.088, blue)
    }
    for (let i = 0; i < span * 4; i++)
      E(d + 0.19, 2.925, roofStart + 0.121 + i * 0.25, 0.044, 0.064, 0.126, blue)
    for (let s = roofStart + 0.43; s < roofEnd; s += 0.89) {
      lamp(d - 0.08, 3.16, s, 0.093)
      E(d - 0.09, 3.02, s, 0.063, 0.099, 0.063, 0xffb76c, light)
    }
    contact(put, -9.83, 0, mid, 4.28, len * 1.21)
    if (a === 55) {
      B(-9.47, 4.14, 55.3, 2.34, 1.03, 0.24, navy)
      label(-9.48, 4.14, 55.17, 2.32, 0.94, PI, 'ABC STORES', '#fffbf0', '#11234f')
      label(-10.035, 2.895, 58.43, 3.86, 0.428, east, 'ABC STORES', '#ffffff', '#11234f')
      for (const s of [55.96, 60.61]) B(-10.24, 1.54, s, 0.38, 3.09, 0.69, 0x1755ab)
      B(-9.52, 0.012, 58.57, 1.13, 0.024, 2.75, 0x242123)
      // Suspended blue soffit above the sliding leaves, illuminated
      // return and a second line of track recessed behind the valance.
      B(-9.36, 3.19, 58.48, 2.19, 0.154, 6.41, 0x203866)
      for (let j = 0; j < 5; j++) {
        const v = 55.89 + 1.25 * j
        C(-9.55, 3.106, v, 0.105, 0.019, 0xfff4d4, light)
        B(-10.19, 2.87, v, 0.221, 0.09, 1.26, 0x293548)
      }
      // Stack of pool floats next to the sliding doors.
      const ring = new T.TorusGeometry(0.406, 0.119, 9, 32)
      const x = -8.97,
        z = 56.68
      contact(put, x, 0, z, 1.8, 1.83)
      C(x, 0.068, z, 0.511, 0.136, 0xe0dcd2)
      ;[0xc9adfa, 0xf7ecdc, 0x75de52, 0xc62e88, 0xf7c42b].forEach((c, i) => {
        const r = 1 - 0.09 * Math.max(0, i - 2)
        put(ring, x + 0.04 * sin(i), 0.238 + i * 0.218, z, r, r, 1, c, 0, soft, PI / 2)
      })
      E(x, 1.321, z - 0.24, 0.176, 0.21, 0.186, 0xffcc36, soft)
      E(x, 1.293, z - 0.415, 0.114, 0.047, 0.096, 0xe98418)
      for (const k of [-1, 1]) E(x + 0.113 * k, 1.36, z - 0.374, 0.024, 0.024, 0.024, dark)
      continue
    }
    if (a === 62.4) {
      grillTerrace(B, C, E, label, metal, light)
      continue
    }
    for (let s = a + 0.51; s < b - 0.21; s += 1.25) {
      B(-10.38, 0.34, s, 0.228, 0.62, 1.207, walnut)
      B(-10.39, 1.556, s, 0.143, 0.077, 1.21, steel)
      B(-10.4, 2.46, s, 0.079, 0.041, 0.862, 0x9a7044, soft)
      for (let j = 0; j < 3; j++) {
        B(-10.368, 1.728, s - 0.393 + j * 0.19, 0.073, 0.285, 0.104, j === 0 ? 0x805b33 : 0x44513c, soft)
      }
    }
    if (a === 18.4) {
      for (const s of [a + 0.83, b - 0.83]) {
        C(d - 0.78, 0.406, s, 0.069, 0.79, dark)
        C(d - 0.78, 0.832, s, 0.543, 0.072, 0xa4b2ac, metal)
        for (const k of [-1, 1]) {
          const j = s + 0.611 * k
          B(d - 0.697, 0.49, j, 0.526, 0.07, 0.497, 0x286274)
          B(d - 0.697, 0.705, j + 0.231 * k, 0.539, 0.38, 0.045, 0x396371)
          for (const l of [-1, 1]) B(d - 0.697 + 0.201 * l, 0.245, j, 0.044, 0.49, 0.393, dark)
        }
      }
      for (const k of [-1, 1])
        B(d + 0.37, 0.512, b - 0.39 + k * 0.209, 0.756, 1.09, 0.091, walnut, undefined, 0, k * 0.36)
      B(d + 0.37, 0.574, b - 0.11, 0.618, 0.818, 0.079, dark, undefined, 0, 0.35)
      continue
    }
    for (let j = 0; j <= Math.ceil(len / 1.82); j++)
      B(d, 0.538, a + (j * len) / Math.ceil(len / 1.82), 0.126, 1.075, 0.142, walnut)
    B(d, 1.07, mid, 0.171, 0.137, len + 0.11, walnut)
    for (let k = 0; k < 5; k++)
      B(d, 0.172 + k * 0.173, mid, 0.085, 0.089, len, k === 0 ? walnut : 0xa5aaac, metal)
    for (let s = a + 1.35; s < b - 1; s += 2.67) {
      const x = d - depth * 0.51
      B(x, 0.765, s, 1.52, 0.085, 0.855, 0xb38658)
      B(x, 0.38, s, 0.31, 0.728, 0.21, dark)
      B(x, 0.917, s, 0.28, 0.222, 0.135, 0x304a64)
      for (const k of [-1, 1])
        for (const j of [-1, 1]) {
          const u = x + 0.405 * k,
            v = s + 0.743 * j
          B(u, 0.449, v, 0.522, 0.085, 0.54, 0x473228)
          B(u, 0.747, v + 0.242 * j, 0.511, 0.592, 0.071, 0x262526)
          for (const t of [-1, 1]) B(u + 0.192 * t, 0.22, v, 0.055, 0.44, 0.467, dark)
        }
    }
  }
  for (const k of [-1, 1]) B(-9.12, 3.227, 62.31 + k * 1.157, 3.09, 0.137, 0.149, 0xb12a1b)

  const arch = new T.CircleGeometry(1, 24, 0, PI)
  put(arch, -7.615, 3.32, 62.31, 1.16, 1.16, 1, 0xbb2c20, east, matte)
  for (let j = 0; j < 14; j++) {
    const t = (PI * (j + 0.5)) / 14
    B(-9.27, 3.32 + 1.16 * sin(t), 62.31 + 1.18 * cos(t), 3.26, 0.095, 0.287, 0xb52d23, soft, 0, t)
  }
}

// The two sides of the street use the same local station coordinates.
// Recess the shop windows behind the tall limestone sign panels.
function gallery(kit, { box: B, put, road }, label, art, base) {
  const west = -PI / 2
  const cut = road.display ? 2.55 : 0
  B(31.57 + cut / 2, 5.96, 37.03, 11.99 - cut, 13.1, 75.48, 0xe5dfd1, road.plaster)
  if (cut) {
    const [x, z] = southAt(31.57 + cut / 2, 37.03)
    road.solids.add(x, base + 5.96, z, bend, 11.99 - cut, 13.1, 75.48)
  }
  if (cut) B(26.88, 8.49, 37.03, 2.71, 8.1, 75.48, 0xe5dfd1, road.plaster)
  for (const [s, name, accent] of [
    [5, 'Ferragamo', '#69442d'],
    [19.5, 'TIFFANY & CO.', '#225962'],
    [34, 'BVLGARI', '#522e39'],
    [48.5, 'T GALLERIA', '#161d37'],
    [63, 'GUAM', '#973930'],
  ]) {
    // Merchandise cases occupy the recess under the sign fascia.
    if (road.display && s !== 34) {
      const [x, z] = southAt(24.38, s)
      road.display(
        s === 63 || s === 5 ? 'fashion' : s === 19.5 ? 'salon' : 'leather',
        x,
        base + 0.56,
        z,
        west + bend,
        9.42,
        3.817,
        3.35,
      )
      B(26.19, 0.23, s, 3.83, 0.65, 9.59, 0xd9cdc1, road.tile)
      B(26.12, 4.469, s, 3.91, 0.159, 9.56, 0xb3966a, road.tile)
      for (const d of [-4.8, 4.8]) B(26.12, 2.37, s + d, 3.77, 4.27, 0.2, 0x6c533d, road.tile)
      for (let j = -3; j <= 3; j++) B(24.285, 2.45, s + j * 1.487, 0.107, 3.84, 0.067, 0x534237)
      B(24.266, 3.76, s, 0.181, 0.069, 9.54, 0x534237)
    }
    // Tiffany shares a wide floating sign panel with its image. Next
    // door the lightbox is centred below the wordmark on a full stone wall.
    const flagship = s === 19.5 || s === 34
    const ad = s === 34 ? s + 2.21 : s === 19.5 ? s + 6.32 : s + 7.22
    if (flagship) {
      const full = s === 34
      const left = s - 4.79,
        width = 14.45,
        center = left + width / 2
      const finish = full ? 0xf5ede3 : 0xfafaf4
      for (const side of [-1, 1]) {
        const t = center + side * (width * 0.5 - 0.147)
        B(24.003, 6.452, t, 0.379, 12.11, 0.244, finish, road.tile)
        B(23.81, 6.482, t, 0.038, 12.03, 0.034, 0xb6ad9b)
      }
      B(24.143, 12.543, center, 0.711, 0.214, width, finish, road.tile)
      B(23.981, 12.38, center, 0.369, 0.054, width, 0xb9ad9c)
      if (!full) {
        B(23.966, 4.38, s - 0.78, 0.967, 0.142, 8.094, 0xfffff4, road.tile)
        for (const q of [-1, 1]) {
          B(24.05, 2.423, s - 0.78 + q * 3.937, 0.611, 3.83, 0.296, 0xf4eede, road.tile)
          for (let j = 0; j < 3; j++)
            B(23.759, 2.411, s - 0.78 + q * (3.862 + j * 0.076), 0.064, 3.81, 0.047, 0x786857)
        }
      }
      B(24.93, 8.55, center, 1.48, 8.07, width, finish, road.tile)
      B(24.859, 4.52, center, 1.59, 0.14, width, 0x9e907c, road.tile)
      B(24.91, 12.58, center, 1.52, 0.106, width, 0xfffbed, road.tile)
      for (let j = 1; j < 7; j++) B(24.18, 8.554, left + (j * width) / 7, 0.025, 7.99, 0.019, 0xb5aa9a)
      for (const y of [5.72, 8.19, 10.65, 12.24]) B(24.172, y, center, 0.029, 0.021, width, 0xb5aa9a)
      const h = full ? 6.62 : 7.23,
        w = full ? 7.28 : 6.06,
        cy = full ? 7.032 : 8.53
      B(24.04, cy, ad, 0.227, h + 0.152, w + 0.155, 0x998e7b)
      art(23.91, cy, ad, w, h, west, (g) => g.drawImage(lightbox(full), 0, 0, 768, 768))
      if (road.campaign) {
        const [x, z] = southAt(23.88, ad)
        road.campaign(full ? 'rose' : 'blue', x, base + cy, z, west + bend, w, h)
      }
      if (full) {
        B(24.31, 2.32, center, 0.51, 4.62, width, finish, road.tile)
        label(24.101, 11.36, ad, 9.24, 1.58, west, 'B V L G A R I', '#36322f')
        for (let j = -3; j <= 3; j++) B(24.04, 2.01, ad + 1.78 * j, 0.044, 3.87, 0.022, 0xb5aa9a)
      } else {
        label(24.107, 9.45, s - 0.78, 7.46, 1.95, west, 'TIFFANY & CO.', '#232021')
        B(24.24, 2.14, ad, 0.304, 4.61, 6.49, 0xf3ecdc, road.tile)
      }
      for (const edge of [left, left + width]) B(24.1, 6.47, edge, 0.28, 12.07, 0.126, 0xe8e2d8, road.tile)
    } else {
      B(24.98, 8.55, s, 1.45, 7.97, 9.56, 0xf8f6ec, road.tile)
      const tone = 0x544738
      put(ledge, 24.334, 4.611, s, 10.213, 0.293, 2.187, 0xf2e5cf, west, road.tile)
      put(ledge, 24.334, 4.439, s, 10.176, 0.063, 2.122, tone, west, road.plaster)
      put(ledge, 24.377, 12.498, s, 10.046, 0.23, 1.852, 0xf9eee1, west, road.tile)
      for (const edge of [-1, 1]) {
        put(pier, 24.232, 6.54, s + edge * 4.636, 0.489, 11.935, 0.561, 0xe5dac7, west, road.tile)
        for (const z of [4.29, 4.52, 11.96]) B(24.016, z, s + edge * 4.636, 0.397, 0.074, 0.652, tone)
      }
      if (road.campaign && s === 48.5) {
        const [x, z] = southAt(24.189, ad)
        road.campaign(0, x, base + 8.52, z, west + bend, 4.78, 7.12)
      }
      for (let j = -2; j <= 2; j++) B(24.239, 8.55, s + j * 2.32, 0.029, 7.93, 0.034, 0xcac4b8)
      for (const h of [4.76, 7.86, 11.98]) B(24.211, h, s, 0.062, 0.049, 9.48, 0xcac4b8)
      label(24.16, 9.77, s, 7.95, 1.42, west, name, '#212020')
      B(25.02, 8.19, ad, 1.21, 8.68, 4.921, 0xeae5da, road.plaster)
      if (s !== 5 && s !== 63) {
        B(24.35, 8.518, ad, 0.167, 7.27, 4.92, 0x544c41)
        art(24.249, 8.52, ad, 4.7, 7.06, west, (g) => g.drawImage(lightbox(full), 0, 0, 768, 768))
      }
    }
    if (s !== 34)
      for (let j = -2; j <= 4; j++) {
        const z = s + j * 2.063
        B(25.44 + cut, 2.54, z, 0.33, 3.96, 2.01, 0x506471, road.pane)
        B(25.2 + cut, 2.54, z - 1.018, 0.19, 4.01, 0.063, 0x403c38)
        B(24.99, 4.474, z, 0.32, 0.076, 0.414, 0xffe4b5, road.lit)
      }
    if (!flagship) B(24.95, 2.08, ad, 1.34, 4.29, 4.83, 0xece6d9, road.plaster)
    B(23.47, 0.29, s + 2, 2.43, 0.56, 14.5, 0xe7dfd2, road.plaster)
    B(22.46, 0.713, s + 2, 0.43, 0.82, 14.5, 0xe7dfd2, road.plaster)
    B(22.46, 1.139, s + 2, 0.53, 0.074, 14.5, 0xfffbed)
    if (s === 19.5) {
      // Stepped planting bed below the Tiffany lightbox, backed by a second sign.
      label(24.038, 3.51, ad, 5.46, 1.16, west, name, '#242222')
      for (let j = 0; j < 6; j++) {
        const h = 0.48 + 0.267 * j,
          t = s + 2.84 + 0.93 * j
        B(23.685, 0.55 + h * 0.5, t, 1.148, h, 0.93, 0xeae5df, road.tile)
        B(23.666, 0.59 + h, t, 1.27, 0.086, 0.934, white)
      }
    }
    for (let i = 0; i < 8; i++) {
      const terrace = s === 19.5 && i > 3
      kit.trees.clump(
        // Keep the low sprays behind the stone face, even at full sway.
        terrace ? 23.04 : 23.76,
        terrace ? 1.12 : 0.78,
        s - 4.25 + 1.81 * i,
        terrace ? 0.81 : 1.28,
        (terrace ? 1.01 : flagship ? 1.94 : 1.66) + 0.38 * sin(i + s),
        s + i,
      )
    }
    road.contact(put, 22.39, 0, s + 2, 1.52, 17.4)
  }
}

// Original painted artwork for the streetside lightboxes.
function display(g, color, s) {
  const glow = g.createRadialGradient(281, 257, 41, 361, 421, 564)
  glow.addColorStop(0, color)
  glow.addColorStop(1, '#080712')
  g.fillStyle = glow
  g.fillRect(0, 0, 768, 768)
  const gold = g.createLinearGradient(142, 90, 560, 543)
  ;['#b67032', '#fff6bf', '#995126', '#ffdaa1', '#794d31', '#fff9df'].forEach((c, i) =>
    gold.addColorStop(i / 5, c),
  )
  g.strokeStyle = gold
  g.translate(384, 382)
  g.rotate(0.3 * sin(s))
  if (s === 48.5) {
    g.fillStyle = gold
    g.fillRect(-76, -296, 152, 86)
    g.fillRect(-41, -213, 82, 65)
    g.beginPath()
    g.roundRect(-185, -163, 370, 402, 60)
    g.fill()
    g.fillStyle = color
    g.fillRect(-141, -58, 282, 155)
    g.fillStyle = '#fbe3c6'
    g.font = '42px Georgia'
    g.textAlign = 'center'
    g.fillText('PARFUM', 0, 38)
    return
  }
  for (let j = -1; j <= 1; j++) {
    g.lineWidth = 25 - 6 * j
    g.beginPath()
    g.ellipse(58 * j, 33 * j, 171, 235, 0.53 * j, 0, 2 * PI)
    g.stroke()
  }
  for (let i = 0; i < 36; i++) {
    g.beginPath()
    g.arc(171 * cos((i * PI) / 18), 235 * sin((i * PI) / 18), 7, 0, 2 * PI)
    g.fillStyle = i % 2 ? '#fffef1' : '#ddae85'
    g.fill()
  }
}
function foodBanner(g) {
  g.fillStyle = '#fff2d8'
  g.fillRect(0, 0, 768, 768)
  g.scale(1.89, 1)
  g.textAlign = 'center'
  g.font = 'bold 80px sans-serif'
  ;['EAT', 'PLAY', 'GRILL'].forEach((t, i) => {
    g.fillStyle = ['#2284a2', '#c45729', '#87251f'][i]
    g.fillText(t, 201, 92 + i * 82)
  })
  g.translate(205, 519)
  for (let i = 0; i < 71; i++) {
    g.rotate(2.4)
    g.fillStyle = ['#ebe3d6', '#40251e', '#822611', '#94a92c', '#d67835', '#f5c052'][
      Math.min(i, 5) - (i % 4) * (i > 5 ? 1 : 0)
    ]
    g.beginPath()
    g.arc(i < 2 ? 0 : 76 + 57 * sin(i * 9), 0, i === 0 ? 202 : i === 1 ? 171 : 20 + 12 * cos(i), 0, 2 * PI)
    g.fill()
  }
}
function shelters({ B, E, C, put, ball, matte, metal, trees }) {
  const wood = 0x785034
  B(-0.631, 0.025, 49.56, 1.241, 0.058, 48.12, 0x62712e)
  for (const s of shadeRows) {
    const center = -2.67
    for (const k of [-1, 1]) {
      const d = center + k * 1.377
      for (const j of [-1, 1]) {
        B(d, 1.285, s + 1.846 * j, 0.137, 2.57, 0.147, walnut)
        B(d, 0.137, s + 1.846 * j, 0.168, 0.267, 0.177, steel, metal)
        B(d, 2.239, s + 1.514 * j, 0.114, 0.112, 0.989, wood, undefined, 0, -j * 0.723)
      }
      B(d, 2.521, s, 0.161, 0.186, 4.67, wood)
      for (let j = 0; j < 2; j++) B(d + k * (0.093 + j * 0.015), 2.58, s, 0.038, 0.054, 4.63, honey)
      B(center + 0.937 * k, 0.488, s, 0.415, 0.091, 3.49, wood)
      for (const j of [-1, 1]) B(center + 0.937 * k, 0.227, s + j * 1.18, 0.338, 0.46, 0.161, walnut)
    }
    for (let i = 0; i < 18; i++) {
      const z = s - 2.173 + i * 0.256
      B(center, 2.683, z, 3.502, 0.143, 0.085, i % 4 ? wood : 0x946845)
    }
    for (let j = -2; j <= 2; j++)
      B(center + 0.188 * j, 0.828, s, 0.184, 0.095, 3.46, j % 2 ? 0x946844 : 0x825438)
    for (const j of [-1, 1]) {
      B(center, 0.395, s + j * 1.19, 2.15, 0.105, 0.134, walnut)
      for (const k of [-1, 1])
        B(center + 0.235 * k, 0.432, s + 1.19 * j, 0.131, 0.975, 0.141, walnut, undefined, 0, 0, k * 0.523)
    }
    C(-3.68, 0.369, s + 2.427, 0.303, 0.738, 0x39332b)
    C(-3.68, 0.757, s + 2.427, 0.327, 0.071, 0x645948, metal)
    C(-3.68, 0.805, s + 2.427, 0.129, 0.018, 0x121110)
  }
  // Broad pointed leaves curl above the hedge. Avoid foliage billboards
  // across the line of sight between successive tables.
  const leaf = new T.BufferGeometry(),
    xyz = [],
    indices = []
  for (let i = 0; i <= 7; i++) {
    const t = i / 7,
      w = 0.156 * Math.pow(sin(PI * t), 0.7)
    for (let j = -1; j <= 1; j++)
      xyz.push(j * w, 1.66 * t - 0.38 * t * t - Math.abs(j) * w * 0.24, 0.18 * t + 0.63 * t * t)
    if (i)
      for (let j = 0; j < 2; j++) {
        const k = i * 3 + j
        indices.push(k - 3, k, k + 1, k - 3, k + 1, k - 2)
      }
  }
  leaf.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  leaf.setIndex(indices)
  leaf.computeVertexNormals()
  for (const [s, n] of [
    [26.9, 5],
    [35.29, 6],
    [45.57, 10],
    [54.41, 3],
    [61.52, 3],
    [69.82, 5],
  ]) {
    for (let j = 0; j < n; j++) {
      const d = -2.24 + 0.82 * sin(j * 2.4),
        v = s + (j - (n - 1) * 0.5) * 0.451
      for (let k = 0; k < 16; k++) {
        const a = j + k * 2.4,
          h = 0.77 + (0.64 * (k % 6)) / 5
        put(
          leaf,
          d,
          0,
          v,
          0.67 + 0.33 * sin(a) ** 2,
          h,
          0.64 + 0.22 * cos(k) ** 2,
          k % 3 === 0 ? 0x768639 : k % 2 ? 0x39511f : 0x273d1c,
          a,
          matte,
          -0.26 + (0.89 * (k % 5)) / 4,
        )
        if (k === 4) {
          C(d, 0.671, v, 0.016, 1.34, 0x49572d)
          for (let t = 0; t < 5; t++)
            put(
              ball,
              d + 0.04 * sin(t * 2),
              1.32 + 0.044 * t,
              v + 0.05 * cos(t * 2),
              0.036,
              0.098,
              0.038,
              t % 2 ? 0xdf5821 : 0xc6381f,
              t,
              matte,
              0.34,
            )
        }
      }
    }
  }
  for (let i = 0; i < 42; i++) {
    const s = 24.58 + 1.172 * i
    trees.clump(-0.69, 0.045, s, 1.23, 0.81 + 0.21 * cos(i * 0.78), s)
    for (let j = 0; j < 5; j++)
      put(
        leaf,
        -0.81,
        0.51,
        s,
        0.39,
        0.25,
        0.43,
        j % 2 ? 0x536c26 : 0x819748,
        i * 3.61 + j * 2.4,
        matte,
        0.33 + j * 0.193,
      )
  }
}

// South wing narrows into the hotel drive. Coordinates follow the street
// tangent, not the compass. Keep the three ground-floor units hollow.
function southTip({ B, C, E, put, label, grid, metal, light, plaster, matte }) {
  const east = PI / 2
  const rim = [
    [-25, 54.84],
    [-10.86, 54.84],
    [-10.86, 82.56],
    [-11.22, 83.32],
    [-12.06, 83.66],
    [-13.21, 83.63],
    [-25, 75.6],
  ]
  function prism(points, bottom, height, col, bevel = 0.025) {
    const shape = new T.Shape(points.map(([u, t]) => new T.Vector2(u, -t)))
    const slab = new T.ExtrudeGeometry(shape, {
      depth: height,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 3,
    })
    slab.rotateX(-PI / 2)
    put(slab, 0, bottom, 0, 1, 1, 1, col, 0, plaster)
  }
  prism(rim, 3.63, 6.72, 0xf4d9a3)
  prism(rim, 10.38, 0.19, white, 0.134)
  prism(
    [
      [-25, 54.84],
      [-19.36, 54.84],
      [-19.36, 70.8],
      [-17.49, 70.8],
      [-17.49, 79.82],
      [-10.86, 79.82],
      ...rim.slice(2),
    ],
    -1,
    4.61,
    0xe9d8bd,
  )
  prism(rim, -1.12, 1.09, 0x9d8b74)
  B(-10.725, 7, 76.62, 0.28, 6.78, 11.68, yellow)
  grid(-10.55, 7.52, 76.16, 8.94, 3.16, 6, navy)
  for (const h of [5.78, 9.16, 9.99]) put(ledge, -10.42, h, 76.63, 11.92, 0.154, 0.73, white, east, plaster)
  const lime = 0x9ec447
  for (const s of [71.62, 79.19]) B(-10.52, 1.8, s, 0.28, 3.62, 1.16, 0x544237)
  B(-10.42, 3.95, 75.4, 0.51, 1.68, 9.11, 0x553e31)
  B(-10.05, 4.46, 75.4, 0.29, 1.17, 4.47, lime)
  label(-9.89, 4.46, 75.4, 4.32, 1.08, east, 'Dolce Frutti', '#fffbea', '#85ae35')
  for (const s of [74.29, 76.51]) B(-10.44, 1.33, s, 0.26, 2.66, 0.24, lime)
  B(-10.42, 2.85, 75.4, 0.28, 0.55, 2.46, lime)
  B(-9.49, 3.43, 75.4, 2.46, 0.11, 8.94, lime, matte, 0, 0, -0.18)
  B(-8.32, 3.13, 75.4, 0.093, 0.27, 8.91, 0xc2da79)
  for (let j = -4; j <= 4; j++) {
    C(-9.62, 3.24, 75.4 + j, 0.046, 0.18, dark)
    E(-9.62, 3.13, 75.4 + j, 0.068, 0.071, 0.068, white, light)
  }
  for (const s of [72.81, 78.01]) {
    C(-9.21, 0.74, s, 0.394, 0.066, white)
    C(-9.21, 0.36, s, 0.048, 0.73, steel, metal)
    for (const sign of [-1, 1]) {
      const t = s + sign * 0.578
      C(-9.21, 0.43, t, 0.217, 0.079, lime)
      for (let j = -2; j <= 2; j++)
        C(-9.21 + 0.101 * j, 0.645, t + sign * (0.22 - 0.029 * j * j), 0.023, 0.51, lime)
      for (const a of [-1, 1])
        for (const b of [-1, 1]) C(-9.21 + 0.152 * a, 0.21, t + 0.142 * b, 0.022, 0.419, lime)
    }
  }
  // Rounded end return and the service elevation along the one-way lane.
  const yaw = -Math.atan2(8.03, 11.79)
  for (const h of [3.54, 5.67, 9.18, 10.23]) B(-19.17, h, 79.73, 14.56, 0.17, 0.63, white, plaster, yaw)
  for (let j = -3; j <= 3; j++) {
    const x = -19.22 + j * 1.64,
      z = 79.77 + j * 1.117
    B(x, 7.43, z, 1.89, 3.11, 0.09, 0x243746, metal, yaw)
    for (const y of [6.07, 8.16]) B(x, y, z + 0.061, 1.89, 0.066, 0.11, steel, metal, yaw)
    B(x + 0.786, 5.18, z + 0.59, 0.186, 10.26, 0.31, 0xffedcd, plaster, yaw)
    if (j % 2 === 0) {
      B(x, 1.37, z, 1.55, 2.74, 0.1, 0x735c49, metal, yaw)
      for (let l = 0; l < 13; l++) B(x, 0.41 + 0.168 * l, z + 0.066, 1.44, 0.063, 0.089, 0x362f2b, metal, yaw)
      B(x, 3.28, z + 0.13, 1.38, 0.048, 0.32, white, light, yaw)
    }
  }
  B(-10.53, 1.88, 81.28, 0.79, 3.76, 2.95, 0x70472c)
  for (let j = 0; j < 13; j++) B(-10.08, 1.85, 80 + j * 0.21, 0.12, 3.7, 0.093, 0xae8150)
  // Tall ochre end panel visible up the street beyond the blue awnings.
  B(-10.34, 5.55, 81.02, 0.89, 9.81, 3.41, 0x624029)
  for (const s of [79.39, 82.65]) B(-9.85, 5.56, s, 0.17, 9.71, 0.13, 0x895328)
  label(-9.876, 5.55, 81.02, 3.19, 9.54, east, 'the PLAZA', '#262637', '#f3b83d')
}

function grillTerrace(B, C, E, label, metal, light) {
  B(-10.41, 4.65, 66.74, 0.51, 1.35, 8.06, 0xe0d1b6)
  B(-10.048, 4.64, 66.74, 0.24, 0.986, 5.42, steel, metal)
  label(-9.915, 4.64, 66.74, 5.26, 0.906, PI / 2, 'EAT STREET GRILL', '#ffad53', '#182635')
  label(-7.571, 3.16, 66.76, 3.8, 0.42, PI / 2, 'EAT STREET GRILL', '#ffdb91', '#103764')
  for (const s of [64.03, 69.33]) {
    B(-7.81, 1.02, s, 0.186, 0.124, 2.77, 0x867761)
    for (let j = 0; j < 4; j++) B(-7.81, 0.23 + 0.199 * j, s, 0.086, 0.104, 2.74, steel, metal)
    for (const a of [-1, 0, 1]) B(-7.81, 0.505, s + 1.31 * a, 0.139, 1.01, 0.126, 0x575655)
    B(-9.15, 0.738, s, 1.32, 0.066, 0.78, 0xb28b5f)
    C(-9.15, 0.365, s, 0.074, 0.73, dark)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const x = -9.15 + 0.314 * a,
          t = s + b * 0.69
        B(x, 0.438, t, 0.51, 0.071, 0.44, dark)
        B(x, 0.69, t + 0.218 * b, 0.502, 0.54, 0.059, dark, metal, 0, 0.139 * b)
        for (const c of [-1, 1]) B(x + 0.195 * c, 0.213, t, 0.043, 0.428, 0.368, steel, metal)
      }
  }
}
