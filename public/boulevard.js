import { wovenGlass, boutiqueStone } from './retail-finishes.js'
import { paintShop } from './retail-art.js'
import { roomGrid } from './site-grid.js'
import { exterior } from './exteriors.js'
import { ledge, pier } from './shop-shell.js'
import * as T from './three.module.min.js'
import {
  flights,
  terraceRise as H,
  stairY,
  roadside,
  edge,
  beds, lamps,
  benches,
  upperPlanter,
} from './boulevard-plan.js'
const stone = 0xeee7dc,
  white = 0xfffdf8,
  black = 0x242427,
  brass = 0xbc9253,
  blue = 0x203b50
const { PI, sin, cos } = Math

// Paint is continuous across the lower plaza and the path by the kerb.
// World-space coordinates keep brick courses aligned on curved cuts.
function pavement() {
  const mat = new T.MeshLambertMaterial({ emissive: 0x17100c })
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      roomGrid + 'varying vec2 plazaUV;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    plazaUV=roomGrid((instanceMatrix*vec4(position,1.)).xz)*vec2(1.,-1.);`,
      )
    s.fragmentShader =
      'varying vec2 plazaUV;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    vec2 p=plazaUV-vec2(150.,33.);
    float hashP=fract(sin(dot(floor(plazaUV*101.),vec2(43.13,22.1)))*8821.);
    vec2 q=vec2(p.x+.55*sin(.68*p.y),p.y+.62*cos(.82*p.x));
    float rim=min(length((q-vec2(-4.,-2.))*vec2(1.,.71))-5.5,length((q-vec2(2.,15.))*vec2(.91,1.16))-4.75);
    rim=min(rim,length(q-vec2(10.,6.))-5.55);
    float green=abs(q.x-2.55*sin(q.y*.43)+1.68)-1.88;
    vec3 shade=mix(vec3(.48,.29,.046),vec3(.029,.139,.116),1.-smoothstep(-.025,.025,min(green,rim+.12)));
    shade=mix(shade,vec3(.33,.076,.062),1.-smoothstep(-.19,-.13,rim));
    vec2 flower=(p-vec2(-.8,14.3))*vec2(1.,.86);
    float r=length(flower);
    float petal=r-2.83-.91*cos(5.*atan(flower.y,flower.x)+.6);
    shade=mix(shade,vec3(.085,.205,.159),1.-smoothstep(.12,.18,petal));
    shade=mix(shade,vec3(.36,.098,.056),1.-smoothstep(-.12,-.07,petal));
    shade=mix(shade,vec3(.45,.295,.099),1.-smoothstep(.78,.81,r));
    float seam=min(abs(fract(p.x*.26)-.5),abs(fract(p.y*.26)-.5));
    shade*=.74+.26*smoothstep(.0,.004+fwidth(p.y)*.095,seam);
    float scuff=smoothstep(.65,.82,.61*hashP+.22*sin(p.x*13.)*cos(p.y*18.)+.16*sin(p.y*3.+p.x));
    diffuseColor.rgb=mix(shade,vec3(.57,.52,.44),.7*scuff)*(.84+.26*hashP);
    if(plazaUV.y<35. && plazaUV.x>155.) {
      vec2 joint=abs(fract(plazaUV*vec2(1.4,2.8))-.5);
      diffuseColor.rgb=mix(vec3(.255,.157,.118),vec3(.115,.079,.064),
        smoothstep(.46,.5,max(joint.x,joint.y)))*(.85+.23*hashP);
    }
    if(plazaUV.y>=63.19 && plazaUV.x<160.5){
      vec2 c=vec2(p.x+p.y,p.y-p.x)*vec2(2.05,4.1);
      c.x+=.5*mod(floor(c.y),2.);
      float block=fract(sin(dot(floor(c),vec2(52.7,31.69)))*2854.);

      vec2 line=1.-smoothstep(vec2(0.),vec2(1.),(.5-abs(fract(c)-.5))/max(vec2(.02),fwidth(c)));
      float grout=max(line.x,line.y)*clamp(1.-max(fwidth(c.x),fwidth(c.y)),0.,1.);
      diffuseColor.rgb=vec3(.39,.173,.093)*(.71+.39*block+.11*hashP)*mix(1.,.51,grout);
    }
  `,
      )
  }
  return mat
}

export function boulevard(ctx) {
  const { box, cyl, panel, orb, put, pole, ball, matte, metal, light } = ctx
  // +s points towards the crosswalk, opposite to the scene's +Z.
  const B = (x, h, s, w, y, d, c, m = matte, a = 0, t = 0) => box(x, h, -s, w, y, d, c, m, a, t)
  const C = (x, h, s, r, y, c, m) => cyl(x, h, -s, r, y, c, m)
  const E = (x, h, s, r, y, d, c, m) => orb(x, h, -s, r, y, d, c, m)
  const rod = ([x, y, s], [X, Y, S], r, c, m = metal) => {
    const delta = new T.Vector3(X - x, Y - y, s - S)
    put(
      pole,
      (X + x) * 0.5,
      (Y + y) * 0.5,
      -(S + s) * 0.5,
      r,
      delta.length() + 0.005,
      r,
      c,
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize()),
      m,
    )
  }
  const text = (x, h, s, w, d, a, name, fg = '#f7f3e9', bg, face = 'Georgia') =>
    panel(x, h, -s, w, d, a, (c) => {
      if (bg) {
        c.fillStyle = bg
        c.fillRect(0, 0, 768, 768)
      }
      if ((name === 'the PLAZA' || name === 'Cartier' || (name === 'LOUIS VUITTON' && w > 5)) &&
          paintShop(c, name, w / d, bg, 0, 0, 768, 768)) return
      c.scale(1, w / d)
      c.fillStyle = fg
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'bold ' + Math.round(Math.min((527 * d) / w, 1140 / name.length)) + 'px ' + face
      c.fillText(name, 384, (389 * d) / w, 718)
    })
  const paint = pavement()
  const rail = (path, col = white, vertical = true) => {
    for (let j = 1; j < path.length; j++) {
      const [x, h, s] = path[j - 1],
        [X, H, S] = path[j]
      for (const k of vertical ? [0.105, 1.02] : [0.32, 0.67, 1.02])
        rod([x, h + k, s], [X, H + k, S], k === 1.02 ? 0.039 : 0.022, col)
      const n = Math.ceil(Math.hypot(X - x, S - s) / (vertical ? 0.188 : 1.4))
      for (let i = 0; i <= n; i++)
        C(
          x + ((X - x) * i) / n,
          h + ((H - h) * i) / n + 0.51,
          s + ((S - s) * i) / n,
          vertical ? 0.017 : 0.032,
          1.016,
          col,
          metal,
        )
    }
  }
  const slope = (l, r, start, end, y, h, c, m = matte, depth = 0.27) => {
    const angle = Math.atan2(h - y, end - start)
    B(
      (l + r) / 2,
      (h + y) / 2 - (depth * 0.5) / Math.cos(angle),
      (start + end) / 2,
      r - l,
      depth,
      Math.hypot(end - start, h - y) + 0.003,
      c,
      m,
      0,
      angle,
    )
  }
  // The lower level runs around the outside of the drum. Avoid covering
  // the radial tilework under the portico.
  B(155.6, -0.22, 26.75, 13.5, 0.41, 16.04, white, paint)
  B(151.99, -0.049, 29.65, 5.94, 0.097, 11.1, white, paint)
  B(160.29, -0.13, 20.11, 4.39, 0.255, 2.79, white, paint)
  B(144.39, -0.08, 33.78, 8.68, 0.156, 1.923, white, paint)
  B(154.5, -0.18, 33.51, 9.75, 0.343, 2.58, white, paint)
  B(149.14, -0.226, 34, 17, 0.442, 1.82, white, paint)
  // Follow the registration across the full lower landing. Independent
  // slab transforms left cracks at the first riser on the coast walk.
  const landing=new T.BoxGeometry(23.64,.5,20.28,96,1,82)
  landing.userData.siteShell=true
  put(landing,145.68,-.25,-44.9,1,1,1,white,0,paint)
  B(157, -0.36, 14.56, 12, 0.49, 8.35, 0xb98775)
  for (const f of flights) {
    const { x, w, foot, top, n, y, gap } = f
    const tread = (top - foot - gap) / n,
      step = (H - y) / n
    for (let i = 0; i < n; i++) {
      const s = foot + (i + 0.5) * tread + (i >= n / 2 ? gap : 0),
        h = y + (i + 1) * step
      B(x, h / 2 - 0.16, s, w, h + 0.32, tread + 0.004, gap ? 0xd9c8ad : 0xb26453)
      if (gap) {
        // Golden riser tiles, separated by a shadow below the pale tread.
        B(x, h - step * 0.54, s - tread * 0.5, w, step * 0.77, 0.021, 0xdbc589, ctx.road.tile)
        B(x, h - 0.038, s - tread * 0.5, w, 0.014, 0.026, 0xa6976b)
        // The small ochre rosettes repeat across each riser, below the lip.
        for (let j = -10; j <= 10; j++)
          B(
            x + j * 0.215,
            h - step * 0.58,
            s - tread * 0.5 - 0.014,
            0.069,
            0.069,
            0.008,
            (i + j) % 3 ? 0xffefbd : 0xb89761,
            matte,
            0,
            Math.PI / 4,
          )
      }
      B(x, h - 0.017, s - tread * 0.5 + 0.021, w, 0.037, 0.046, gap ? 0xf3e6cd : 0xecd9cc)
    }
    const mid = (foot + top) / 2
    if (gap) B(x, H * 0.25 - 0.1, mid, w, H / 2 + 0.2, gap, 0xb99572)
    for (const side of [-1, 1]) {
      const r = x + side * (w / 2 - 0.052)
      const chain = [foot, mid - gap / 2, ...(gap ? [mid + gap / 2] : []), top].map((s) => [
        r,
        stairY(f, s) + 0.07,
        s,
      ])
      rail(chain, white, !!gap)
      for (let j = 1; j < chain.length; j++) {
        const [l, a, b] = chain[j - 1],
          [, c, d] = chain[j]
        slope(l - 0.086, l + 0.086, b, d, a, c, stone, matte, 0.31)
      }
    }
  }
  // Upper walk with curved white guard overlooking the secondary stair.
  B(153.67, H / 2 - 0.16, 64.6, 7.66, H + 0.32, 2.8, white, paint)
  B(154.79, H / 2 - 0.16, 68, 11.18, H + 0.32, 4, white, paint)
  B(157.64, 0.35, 58.5, 0.43, 1.59, 7.16, stone)
  B(156.86, 0.753, 58.53, 2.28, 1.98, 9.06, 0xe3dccc, ctx.road.tile)
  for (let i = 0; i < 9; i++) {
    const t = 54.61 + i * 0.978
    ctx.trees.clump(156.86 + 0.19 * sin(i * 4), 1.73, -t, 1.83, 1.1 + 0.74 * sin(i * 0.52) ** 2, t)
  }
  B(156.94, 1.69, 58.56, 2.12, 0.15, 9.05, 0x658033)
  B(142.25, -0.19, 59.21, 17.44, 0.38, 8.47, white, paint)
  const curve = []
  for (let i = 0; i <= 36; i++) {
    const s = 70 + i * 0.5,
      x = edge(s)
    curve.push([x - 0.08, H, s])
    if (i)
      B(
        (149 + edge(s - 0.25)) / 2,
        H / 2 - 0.16,
        s - 0.25,
        edge(s - 0.25) - 149,
        H + 0.32,
        0.501,
        white,
        paint,
      )
  }
  rail(curve)
  rail([
    [157.35, H, 63.2],
    [157.35, H, 66],
    [158.27, H, 66],
  ])
  rail([
    [160.34, H, 66],
    [160.34, H, 70],
    [edge(70) - 0.08, H, 70],
  ])
  rail([
    [155.6, H, 63.2],
    [157.35, H, 63.2],
  ])
  C(156.14, 0.54 + H, 78.44, 0.313, 1.09, 0x34383b, metal)
  C(156.14, H + 1.08, 78.44, 0.336, 0.069, black)
  C(156.14, H + 1.12, 78.44, 0.215, 0.024, 0x0d0f13)
  // Sloping footpath and boulevard, with a break in the median at the drive.
  for (const [a, b] of [
    [7, 44],
    [44, 62],
    [62, 68],
    [68, 94],
  ]) {
    const l = roadside(a),
      r = roadside(b)
    slope(a === 7 ? 162.44 : 162.5, 181.6, a, b, l - 0.16, r - 0.16, 0x585656, ctx.road.asphalt)
    slope(162.5, 181.6, a, b, l - 0.43, r - 0.43, 0x75635a, matte, 1.28)
    slope(157.54, 162.49, a, b, l - 0.277, r - 0.277, 0x615046, matte, 1.6)
    slope(181.6, 187.4, a, b, l, r, white, ctx.road.paving)
    if (a > 7) slope(160.39, 162.5, a, b, l, r, white, paint)
    if (a < 62) slope(157.49, 160.45, Math.max(a, 34.78), b, l + 0.002, r + 0.002, white, paint)
    if (a === 7) slope(160.39, 162.5, 21, b, l, r, white, paint)
    slope(181.54, 181.68, a, b, l + 0.01, r + 0.01, 0xe6b53b)
    if (a === 7) slope(162.44, 162.58, a, 10.8, l + 0.01, l + 0.01, 0xe6b53b)
    slope(162.44, 162.58, Math.max(a, 20.9), b, l + 0.01, r + 0.01, 0xe6b53b)
    if (b >= 44) {
      const A = Math.max(a, 36)
      slope(170.69, 173.41, A, b, l + 0.009, r + 0.009, 0xdbac39)
      slope(170.79, 173.31, A, b, l + 0.018, r + 0.018, 0x718642, ctx.road.plaster)
    }
  }
  // The two brick crossings flank the hotel mouth. The zebra on
  // the hotel side runs perpendicular to these, across the driveway.
  for (const s of [33.1, 8.85]) {
    B(172.05, -.153, s, 18.89, .012, 3.38, 0xb27d6a, ctx.road.tile)
    for (const sign of [-1, 1])
      B(172.05, -.144, s + sign * 1.65, 18.89, .012, .126, 0xe1d5c6)
    B(s > 20 ? 166.6 : 177.51, -.15, s + (s > 20 ? 2.46 : -2.46), 7.97, .014, .24, white)
  }
  for (let s = 37; s < 92; s += 3.64) {
    const h = roadside(s)
    ctx.trees.clump(172.08, h, -s, 1.85, 0.57 + 0.24 * cos(s), s)
  }
  for (let s = 36; s < 92; s += 4)
    for (const x of [166.65, 177.72])
      slope(x - 0.066, x + 0.066, s, s + 1.84, roadside(s) - 0.15, roadside(s + 1.84) - 0.15, white)
  for (const [s, x] of [
    [44, 155.97],
    [64.8, 156.92],
    [68.2, 161.52],
    [80, 160.7],
  ]) {
    const length = s === 44 ? 20 : s === 64.8 ? 5.8 : s === 68.2 ? 3.6 : 18
    const width = s === 44 ? 1.25 : s === 64.8 ? 1.38 : s === 68.2 ? 0.63 : 1.9
    // The narrow street-side bed follows the grade. A single level cap
    // used to disappear underground as the pavement climbed to the north.
    const stepped = s === 80
    const n = Math.ceil(length / 1.34)
    const height = (v) => (s === 44 ? 0.46 : s === 64.8 ? 1.84 : roadside(v) + 0.44)
    const count = stepped ? 7 : 1
    for (let i = 0; i < count; i++) {
      const span = length / count
      const v = s + (i + 0.5 - count / 2) * span
      const y = height(v)
      B(x, y * 0.5 - 0.08, v, width * 2, y + 0.16, span, 0x9e8669, ctx.road.tile)
      B(x, y, v, width * 2 + 0.04, 0.115, span, 0xcab99d)
      B(x, y + 0.058, v, width * 2 - 0.22, 0.013, span - 0.13, 0x513f31)
    }
    for (let i = 0; i < n; i++) {
      const v = s + length * ((i + 0.5) / n - 0.5)
      const y = height(v)
      const rows = stepped ? [-0.47, 0.47] : [0]
      for (const dx of rows)
        ctx.trees.clump(
          x + width * (dx + 0.09 * sin(3 * i)),
          y - 0.04,
          -v,
          Math.min(1.85, width * 1.74),
          0.64 + 0.16 * sin(i * 1.3 + dx),
          v + dx,
        )
    }
  }
  // Black metal benches face the shopfront. Round armrests and the
  // narrow vertical slats distinguish them from the south court seating.
  for (const s of benches) {
    for (let j = 0; j < 7; j++) B(153.96 + 0.087 * j, 0.455, s, 0.072, 0.053, 2.55, black, metal)
    for (let j = -15; j <= 15; j++)
      B(154.502, 0.718, s + 0.0786 * j, 0.046, 0.557, 0.052, 0x25312d, metal, 0, 0, -0.122)
    for (const h of [0.52, 0.974])
      rod(
        [154.48 + (h - 0.52) * 0.123, h, s - 1.244],
        [154.48 + (h - 0.52) * 0.123, h, s + 1.244],
        0.044,
        black,
      )
    for (const k of [-1, 1]) {
      const end = s + k * 1.207
      for (const x of [153.99, 154.46]) C(x, 0.218, end, 0.047, 0.468, black, metal)
      B(154.25, 0.407, end, 0.682, 0.091, 0.075, black, metal)
      rod([154.47, 0.422, end], [154.54, 0.968, end], 0.05, black)
      rod([153.987, 0.669, end], [154.493, 0.669, end], 0.038, black)
      for (let j = 0; j < 6; j++) {
        const a = (PI * j) / 6,
          b = (PI * (j + 1)) / 6
        rod(
          [153.987 - 0.113 * sin(a), 0.556 + 0.113 * cos(a), end],
          [153.987 - 0.113 * sin(b), 0.556 + 0.113 * cos(b), end],
          0.038,
          black,
        )
      }
    }
  }
  B(upperPlanter[0], H + 0.22, upperPlanter[1], 0.95, 0.44, 1.35, 0x48372b)
  // Leave the crossing and the mouth of the turn clear.
  for (const [a,b] of beds) {
    const n=Math.ceil(b-a), step=(b-a)/n
    for(let i=0;i<n;i++) {
      const s=a+(i+.5)*step, y=roadside(s)
      if(s<30){
        B(161.6,y+.175,s,1.58,.47,step,0x3b4042)
        B(161.6,y+.413,s,1.61,.048,step,0x767776)
        for(const side of [-1,1])
          ctx.trees.clump(161.6+.33*side,y+.4,-s+.22*side,1.05,.74+.13*cos(s*7),s+side*11)
        continue
      }
      B(161.97,y+.13,s,.78,.39,step,0x544e44)
      B(161.97,y+.35,s,.82,.07,step,0x958877)
      ctx.trees.clump(161.97,y+.38,-s,.97,.53+.25*sin(s*2)**2,s)
    }
  }
  for (const s of lamps) {
    const x = s < 55 ? 161.97 : 161.53,
      h = roadside(s) + .4
    C(x, h + 0.31, s, 0.249, 0.68, black)
    C(x, h + 2.63, s, 0.088, 4.99, black, metal)
    for (const k of [-1, 1]) {
      rod([x, h + 4.47, s], [x, h + 4.89, s + 0.57 * k], 0.046, black)
      C(x, h + 4.93, s + 0.57 * k, 0.159, 0.167, black)
      E(x, h + 5.27, s + 0.57 * k, 0.198, 0.36, 0.198, 0xffcf87, light)
      C(x, h + 5.62, s + 0.57 * k, 0.176, 0.064, black)
      C(x, h + 5.71, s + 0.57 * k, 0.041, 0.169, black)
    }
    if(s<30)continue // open sightline below the twin lanterns
    for (const y of [2.266, 4.08]) rod([x, h + y, s], [x - 1.036, h + y, s], 0.028, black)
    for (const dir of [-1, 1])
      text(
        x - 0.56,
        h + 3.17,
        s + dir * 0.018,
        0.846,
        1.78,
        dir === 1 ? PI : 0,
        'THE PLAZA',
        '#ffe9bf',
        '#263858',
      )
  }
  storefronts({ ...ctx, B, C, E, text, rod })
}

// West shop fronts face +X. Looking out towards the boulevard, north is left.
function storefronts({ fixedAt, rowFrame, road, trees, B, C, E, rod, text, put, matte, soft, metal, glass, panel, lamp }) {
  const east = PI / 2
  const windowBay = (x, s, w, base, h, lines, frame = black) => {
    B(x, base + h / 2, s, 0.072, h, w, 0x264455, road.upper)
    for (let j = 0; j <= lines; j++)
      B(x + 0.069, base + h / 2, s + w * (j / lines - 0.5), 0.113, h, 0.072, frame, metal)
    for (let j = 0; j < 3; j++)
      B(x + 0.07, base + h * (j === 2 ? 1 : j * 0.72), s, 0.116, 0.065, w, frame, metal)
  }
  const sign = (x, y, s, w, h, name, fg, bg) => text(x, y, s, w, h, east, name, fg, bg)
  // The successive recesses here form the long sightline from the stairs
  // to the rounded glass corner just beyond Gucci.
  rowFrame(true)
  B(136.43, 5.58, 44.96, 6.09, 11.18, 20.22, stone)
  for (let j = 0; j < 9; j++) {
    const a = ((j + 0.5) * PI) / 18,
      x = 136.49 + 4.27 * sin(a),
      s = 38.61 - 4.27 * cos(a)
    B(x, 5.46, s, 0.778, 10.94, 0.146, white, matte, a)
    for (const y of [1.65, 5.16, 8.35]) {
      B(x + 0.11 * sin(a), y, s - 0.11 * cos(a), 0.76, 2.99, 0.086, blue, metal, a)
      B(x + 0.18 * sin(a), y, s - 0.18 * cos(a), 0.053, 3.02, 0.077, white, matte, a)
    }
  }
  for (const [x, s, w, col] of [
    [140.72, 39.91, 3.25, white],
    [141.12, 44.68, 6.31, stone],
    [142.37, 50.51, 5.37, black],
  ]) {
    B((x + 138.94) / 2, 5.87, s, x - 138.94, 11.84, w, col)
    windowBay(x + 0.06, s, w - 0.64, 0.09, 2.99, 4)
    B(x + 0.111, 3.43, s, 0.27, 0.745, w - 0.46, col)
    B(x + 0.095, 6.43, s, 0.19, 5.21, w - 0.53, black)
    for (let i = -2; i <= 2; i++)
      B(x + 0.227, 7.57, s + (i * (w - 0.8)) / 5, 0.098, 2.41, (w - 0.92) / 5, 0x7e9395)
    for (let j = 0; j < 4; j++) {
      const v = s - w * 0.364 + j * w * 0.241
      B(x + 0.091, 0.635, v, 0.138, 0.365, w * 0.183, 0x5b5147)
      B(x + 0.143, 1.01, v, 0.119, 0.321, w * 0.096, j % 2 ? 0x90704b : 0x433730, soft)
      B(x + 0.097, 1.688, v, 0.068, 2.57, w * 0.22, 0x7e99a9, glass)
    }
    if (col === black) {
      sign(x + 0.28, 5.99, s, 4.7, 0.855, 'COACH')
      for (let i = -2; i <= 2; i++) B(x + 0.21, 4.66, s + i * 1.21, 0.111, 1.32, 1.17, 0x76786e)
      sign(x + 0.17, 1.45, s - 1.7, 2.33, 2.69, 'COACH', '#181d20', '#dddad3')
    } else {
      sign(x + 0.267, 3.445, s, w - 1.29, 0.662, w > 5 ? 'G U C C I' : 'BALENCIAGA', '#33291e')
      // Recessed light box and ribbed metal return around the shop glazing.
      B(x + 0.255, 5.09, s, 0.09, 2.47, w - 0.54, 0x181d21, metal)
      if (road.campaign) road.campaign(w > 5 ? 2 : 0, x + 0.311, 4.26 + 5.09, -s, east, w - 0.8, 2.19)
      for (const side of [-1, 1]) {
        const v = s + side * (w / 2 - 0.21)
        B(x + 0.192, 5.88, v, 0.519, 11.71, 0.382, 0x1b2126, metal)
        for (let j = -2; j <= 2; j++) B(x + 0.459, 5.87, v + j * 0.073, 0.064, 11.69, 0.038, 0x383c3c, metal)
        B(x + 0.246, 1.47, s + side * 0.88, 0.146, 2.95, 0.12, black, metal)
      }
      B(x + 0.255, 3.81, s, 0.29, 0.047, w - 0.5, brass, metal)
    }
  }
  rowFrame(false)
  // South end of the gallery is tangent to Coach. Three arches turn
  // towards the steps, with a full-depth open balcony behind each one.
  const cx = 142.42,
    cs = 60.87,
    radius = 8.18
  exterior(put, 'gallery', cx, 0, -cs + radius)
  const curvePoint = (a, r = 0) => [cx + (radius + r) * sin(a), cs - (radius + r) * cos(a)]
  const strip = (a, r, y, w, h, d, color, mat = matte) => {
    const [x, s] = curvePoint(a, r)
    B(x, y, s, w, h, d, color, mat, a)
  }
  B(138.01, 5.83, 61, 8.87, 11.74, 16.53, white)
  B(144.54, 5.61, 64.42, 4.29, 11.26, 7.11, stone)
  B(146.41, 5.49, 61.98, 8.23, 11.02, 2.25, white)
  for (let j = 0; j < 27; j++) {
    const a = (PI * (j + 0.5)) / 54
    const w = (PI * 5.34) / 54
    // Glazed screen at the back of the balcony. Recessed bronze reveals.
    strip(a, -3.1, 7.14, w, 5.13, 0.15, 0x293545, road.upper)
    strip(a, -3, 7.05, 0.039, 4.31, 0.056, black, metal)
    strip(a, -3.01, 7.88, w, 0.087, 0.092, black, metal)
    strip(a, -2.04, 10.27, 0.387, 1.93, 2.73, 0xf5f7fe)
    if (j % 3 === 1) strip(a, -1.67, 9.11, 0.156, 0.037, 0.16, 0xffdfae, road.lit)
  }
  for (let i = 0; i < 3; i++) {
    const a = ((i + 0.5) * PI) / 6
    const [gx, gs] = curvePoint(a, -1.71)
    lamp(gx, 9.1, -gs, 0.083)
    for (let j = -7; j <= 7; j++) {
      const q = a + j * 0.026
      strip(q, -0.17, 5.81, 0.028, 0.97, 0.042, 0x332d2b, metal)
      if (j % 4 === 0) strip(q, -0.18, 5.81, 0.061, 1.01, 0.058, black, metal)
      for (const h of [5.48, 6.27]) strip(q, -0.178, h, 0.224, 0.057, 0.067, 0x463833, metal)
      if (j % 2) {
        const [x, s] = curvePoint(q - 0.024, -0.165),
          [X, S] = curvePoint(q + 0.024, -0.165)
        rod([x, 5.54, s], [X, 6.21, S], 0.018, brass)
        rod([X, 5.54, S], [x, 6.21, s], 0.018, brass)
      }
    }
  }
  // Glass corner of ABC. Doors and canopy have different radii.
  for (let i = 0; i < 21; i++) {
    const a = ((i + 0.5) * PI) / 42
    const paneWidth = 0.541
    strip(a, -1.076, 2.14, paneWidth, 4.33, 0.044, 0x92a6a9, road.display ? glass : road.upper)
    strip(a, -3.29, 1.61, 0.41, 3.29, 0.14, 0x534035)
    if (i % 3 === 1) strip(a, 0.73, 2.928, 0.135, 0.029, 0.113, 0xfbe4b8, road.lit)
    if (i === 6 || i === 7) strip(a, -0.93, 1.27, 0.037, 0.659, 0.088, brass, metal)
    strip(a, -1.006, 2.19, 0.061, 4.32, 0.082, 0xabb4b4, metal)
    for (const h of [0.123, 2.76, 3.26]) strip(a, -1.005, h, paneWidth, 0.086, 0.089, 0xbec8c7, metal)
    if (i < 15) {
      strip(a, 0.22, 3.045, 0.665, 0.19, 2.39, 0x152e62)
      strip(a, 1.39, 2.82, 0.733, 0.762, 0.127, 0x153f91)
      for (const h of [2.45, 3.19]) strip(a, 1.408, h, 0.739, 0.037, 0.151, 0x46659f)
    }
  }
  for (let i = 0; i < 3; i++) {
    const a = ((i + 0.5) * PI) / 6
    const [x, s] = curvePoint(a, -1.38)
    road.display?.('market', x, 4.29, -s, a, 3.32, 2.86, 1.54)
  }
  // Short tangent sections follow the canopy without a texture for each letter.
  function arcText(words, mid, span, y, h, r, ink) {
    const step = span / words.length
    words.forEach((word, i) => {
      const a = mid + step * (i + 0.5 - words.length / 2)
      const [x, s] = curvePoint(a, r)
      text(x, y, s, step * (radius + r) * 1.035, h, a, word, ink, undefined, 'Arial')
    })
  }
  // Split a single typeset line into three neighbouring panels so
  // tracking stays continuous at the two joins on the curved fascia.
  for (let j = 0; j < 3; j++) {
    const a = 0.453 + (j - 1) * 0.185
    const [x, s] = curvePoint(a, 1.494)
    panel(x, 2.813, -s, 1.799, 0.743, a, (c) => {
      c.fillStyle = '#fff'
      c.scale(1, 1.799 / 0.743)
      c.font = 'bold 243px Arial'
      c.textBaseline = 'middle'
      c.textAlign = 'center'
      c.fillText('ABC STORES', 1152 - j * 768, 161)
    })
  }
  arcText(['LOVE', 'ALL', 'SERVE', 'ALL'], 0.635, 0.665, 9.992, 0.44, 0.08, '#291e1b')
  const [badgeX, badgeS] = curvePoint(0.598, 0.58)
  for (const a of [0.52, 0.67]) strip(a, 0.315, 11.77, 0.075, 1.21, 0.482, 0x5f4232, metal)
  panel(badgeX, 11.66, -badgeS, 4.61, 3.37, 0.598, (c) => {
    c.fillStyle = '#e9a029'
    c.strokeStyle = '#92200c'
    c.lineWidth = 20
    c.beginPath()
    c.ellipse(384, 384, 243, 340, 0, 0, 2 * PI)
    c.fill()
    c.stroke()
    c.textAlign = 'center'
    c.fillStyle = '#ad2310'
    c.strokeStyle = '#fff1cc'
    c.lineWidth = 13
    c.font = 'italic bold 175px Georgia'
    c.strokeText('Hard Rock', 384, 414, 733)
    c.fillText('Hard Rock', 384, 414, 733)
    c.font = 'bold 87px Georgia'
    c.fillText('CAFE', 384, 551)
  })
  const arch = (w, h, d) => {
    const p = new T.Shape()
    p.moveTo(-w / 2, 0)
    p.quadraticCurveTo(0, 1.9, w / 2, 0)
    p.lineTo(w / 2, h)
    p.lineTo(-w / 2, h)
    p.closePath()
    return new T.ExtrudeGeometry(p, { depth: d, bevelEnabled: false })
  }
  // Register the projecting blade with its bracket. Projecting its
  // two edges independently stretched it across the aquarium sightline.
  const blade=fixedAt(149.39,-54.36)
  blade(true)
  rod([149.39, 3.27, 54.36], [150.46, 3.27, 53.36], 0.055, black)
  for (const a of [PI * 0.89, -PI * 0.11])
    panel(150.46 + 0.044 * sin(a), 2.928, -53.36 + 0.044 * cos(a), 1.83, 1.02, a, (c) => {
      c.fillStyle = '#183877'
      c.strokeStyle = 'white'
      c.lineWidth = 21
      c.beginPath()
      c.ellipse(384, 384, 369, 338, 0, 0, 2 * PI)
      c.fill()
      c.stroke()
      c.fillStyle = '#fff'
      c.textAlign = 'center'
      c.font = 'bold 251px Arial'
      c.fillText('ABC', 384, 403)
      c.font = 'bold 127px Arial'
      c.fillText('STORES', 384, 555)
    })
  // High walk. The gold fin wall sits above a single shop window and
  // twin glass doors. The separate side entry has its own shallow canopy.
  blade(false)
  B(141.54, 6.526, 74.27, 13.95, 13.135, 25.13, stone)
  B(149.057, 7.55, 64.173, 1.32, 10.69, 5.1, white, road.tile)
  for (const s of [62.018, 66.328]) put(pier, 150.024, H + 4.6, -s, 0.63, 9.22, 0.58, white, east, road.tile)
  put(ledge, 150.06, H + 8.96, -64.16, 5.33, 0.24, 1.03, white, east, road.tile)
  put(ledge, 150.068, H + 9.163, -64.16, 5.61, 0.152, 1.19, brass, east, metal)
  windowBay(149.963, 64.154, 3.68, H + 0.12, 8.118, 3)
  const lintel = arch(3.86, 1.74, 0.271)
  put(lintel, 150.06, H + 7.51, -64.154, 1, 1, 1, white, east)
  for (const s of [62.3, 66.1]) B(149.819, H + 4.513, s, 0.642, 9.026, 0.281, white)
  for (const y of [H + 0.3, H + 3.11, H + 6.78]) B(150.092, y, 64.189, 0.097, 0.071, 3.717, black, metal)
  B(149.346, H + 6.84, 70.28, 1.893, 6.27, 7.62, 0xded4bc)
  for (let j = 0; j < 37; j++) {
    const s = 66.61 + j * 0.205
    B(150.314, H + 6.782, s, 0.116, 6.13, 0.155, j % 2 ? 0xfffaf0 : 0xf5f0de, matte, 0.36)
  }
  for (let j = 0; j < 14; j++) B(150.351, H + 3.784 + j * 0.462, 70.265, 0.115, 0.03, 7.55, 0xb7b19d)
  sign(150.483, H + 4.275, 68.583, 3.74, 0.405, 'BOTTEGA VENETA', '#252527')
  B(149.14, 10.28, 76.274, 1.688, 5.51, 4.58, white)
  for (const s of [66.49, 69.93, 74.16, 78.39]) B(149.49, H + 1.93, s, 1.675, 3.895, 0.476, white)
  B(148.665, H + 1.82, 70.295, 0.224, 3.65, 7.51, 0x795437, soft)
  B(149.19, H + 3.53, 70.274, 1.45, 0.125, 7.43, 0xf4ecdc)
  B(149.19, H + 0.031, 70.274, 1.45, 0.061, 7.43, 0xc1ae98)
  for (let i = 0; i < 4; i++) {
    B(149.09, H + 0.65 + i * 0.59, 71.16, 0.658, 0.055, 1.84, stone)
    B(149.3, H + 0.78 + i * 0.59, 71.46, 0.277, 0.239, 0.508, i % 2 ? brass : 0x562811)
    lamp(149.23, H + 3.45, -67.92 - i * 1.61)
  }
  for (const s of [72.76, 73.41]) {
    B(149.378, H + 1.036, s, 0.252, 1.986, 0.379, 0xbba180)
    B(149.561, H + 1.526, s, 0.156, 0.41, 0.42, 0x664129)
  }
  for (const [s, w] of [
    [68.16, 2.852],
    [72, 3.66],
  ]) {
    if (road.display && s === 68.16)
      road.display('leather', 150.021, H + 0.016, -s, east, w - 0.12, 3.46, 1.389)
    else B(149.99, H + 1.772, s, 0.039, 3.49, w, 0xa7bec7, glass)
    for (const d of [-1, 1]) B(150.065, H + 1.761, s + (d * w) / 2, 0.147, 3.521, 0.121, black, metal)
    for (const h of [0.069, 3.452]) B(150.076, H + h, s, 0.166, 0.137, w, black, metal)
  }
  B(150.064, H + 1.757, 68.16, 0.111, 3.492, 0.071, black)
  for (const k of [-1, 1]) B(150.185, H + 1.273, 68.16 + 0.116 * k, 0.138, 0.495, 0.119, brass, metal)
  windowBay(149.89, 76.28, 3.719, H, 4.398, 4)
  for (const k of [-1, 1]) B(150.158, H + 1.341, 76.28 + k * 0.142, 0.097, 1.184, 0.061, stone, metal)
  B(150.049, H + 1.743, 76.28, 0.036, 3.431, 3.72, 0x557886, glass)
  B(150.083, H + 3.45, 76.28, 0.126, 0.119, 3.911, black)
  for (let j = -2; j <= 2; j++) B(150.074, H + 3.919, 76.28 + j * 0.941, 0.124, 0.927, 0.052, black)
  B(150.478, H + 4.773, 76.27, 2.169, 0.078, 4.411, 0xe7dcbd)
  for (const j of [-2, -1, 0, 1, 2])
    B(150.538, H + 4.704, 76.26 + j * 1.038, 2.248, 0.123, 0.121, brass, metal)
  B(145.89, H + 1.67, 83.846, 12.148, 3.34, 10.72, white)
  B(145.89, H + 6.59, 83.846, 12.102, 6.52, 10.72, 0xe4e4e3)
  for (let i = 0; i < 4; i++) B(151.99, H + 4.5 + i * 1.56, 83.844, 0.099, 0.036, 10.704, black)
  // The north end has a pale frame around the upper sign.
  for (let j = -3; j <= 3; j++) B(152.13, H + 6.65, 83.84 + j * 1.75, 0.29, 6.52, 0.13, 0xe8e6e1)
  for (const h of [3.47, 4.24, 9.1, 9.79]) B(152.14, H + h, 83.84, 0.32, 0.16, 10.86, 0xcccac6)
  B(152.29, H + 6.69, 83.84, 0.22, 3.54, 8.63, 0xb5afa7, metal)
  sign(152.42, H + 6.69, 83.84, 8.44, 3.37, 'the PLAZA', '#282932', '#fcfaf6')
  panel(152.02, H + 1.763, -81.643, 4.4, 1.397, east, (c) => {
    c.fillStyle = '#e3ded5'
    c.fillRect(0, 0, 768, 768)
    c.strokeStyle = '#726e69'
    c.lineWidth = 6
    c.strokeRect(9, 9, 750, 750)
    c.scale(1, 3.15)
    c.fillStyle = '#544b47'
    c.font = 'bold 28px Georgia'
    c.textAlign = 'center'
    for (const [i, name] of [
      'DUSIT',
      'AQUA',
      'GUCCI',
      'COACH',
      'ABC',
      'HARD ROCK',
      'PLACE',
      'CAFE',
      'LOBBY',
    ].entries())
      c.fillText(name, 128 + 256 * (i % 3), 57 + 74 * Math.floor(i / 3))
  })
  sign(152.02, H + 1.763, 86.213, 4.37, 1.397, 'COMING   SOON', '#494945', '#ece9e4')
  // The low wing bows back from the kerb. A single raised floor runs
  // behind the three tall bays (21:15); the uphill arcade steps down to it.
  const cream = 0xf7efd9,
    bronze = 0x4a4037
  const face = (s) => 187.94 + 0.0071 * Math.max(0, Math.abs(s - 30) - 9) ** 2
  function bay(a, b, x, X) {
    const yaw = Math.atan2(x - X, b - a),
      len = Math.hypot(X - x, b - a)
    return (u, y, offset, w, h, d, c, m = matte) => {
      B(
        (x + X) / 2 + u * cos(yaw) - offset * sin(yaw),
        y,
        (a + b) / 2 + u * sin(yaw) + offset * cos(yaw),
        w,
        h,
        d === 0 ? len + 0.04 : d,
        c,
        m,
        yaw,
      )
    }
  }
  const screens = wovenGlass(),
    limestone = boutiqueStone()
  if (!road.display) {
    // The mobile frontage has one full-height pane. Keep the normal shop
    // reflections below the transom and sample the same screen above it.
    screens.userData.streetWindow = true
    screens.onBeforeCompile = (shader) => {
      road.pane.onBeforeCompile(shader)
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', '').replace(
        '#include <opaque_fragment>',
        `vec2 paneUV = shopUV / (2. * paneSpan) + .5;
        if (paneUV.y > .47) {
          vec2 screenUV = vec2(paneUV.x, (paneUV.y - .47) / .53);
          outgoingLight = texture2D(map, screenUV).rgb * mix(.62, .15, dusk);
        }
        #include <opaque_fragment>`,
      )
    }
  }
  const corners = [6, 10, 15, 20, 26.7, 33.3, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 94]
  const xs = corners.map((s) => (s <= 50 ? face(s) : 188.52 + 0.58 * sin((s - 50) * 0.12)))
  for (let i = 1; i < corners.length; i++) {
    const a = corners[i - 1],
      b = corners[i],
      s = (a + b) / 2,
      L = b - a
    const F = bay(a, b, xs[i - 1], xs[i]),
      tall = a >= 20 && b <= 40
    const y = a < 45 ? 0.79 : roadside(s) + 0.16,
      roof = a < 50 ? 10.74 : 10.39 + roadside(s)
    const print = a === 40 || a === 45 || a === 6 || a === 10
    const depth = road.display && !print ? (a < 50 ? 3.27 : 2.85) : 0
    const yaw = Math.atan2(xs[i - 1] - xs[i], L)
    const x = (xs[i - 1] + xs[i]) / 2
    const width = Math.hypot(L, xs[i - 1] - xs[i])
    const detail = (geo, d, h, w, H, r, c, m = road.tile) =>
      put(geo, x + d * cos(yaw), h, -s - d * sin(yaw), w, H, r, c, yaw - east, m)
    const backing = 6.01 + depth / 2
    road.solids?.add(
      x + backing * cos(yaw),
      4.26 + roof * 0.5 - 0.6,
      -s - backing * sin(yaw),
      yaw,
      11.64 - depth,
      roof + 1.2,
      L,
    )
    F(backing, roof * 0.5 - 0.6, 0, 11.64 - depth, roof + 1.2, depth ? L : L + 1.77, cream, road.plaster)
    F(5, roof + 0.34, 0, 10.54, 0.85, width + 0.39, 0xe7dfcd, road.plaster)
    if (depth) F(depth * 0.5 + 0.195, roof - 0.33, 0, depth + 0.08, 0.69, width + 0.09, cream, road.plaster)
    F(0.07, roof + 0.68, 0, 0.76, 0.2, 0, white)
    F(-0.09, roof + 0.34, 0, 0.37, 0.053, 0, 0xaa967c)
    F(-0.25, y - 0.5, 0, 1.96, 0.98, 0, stone, road.plaster)
    if (a < 50) {
      const top = tall ? 8.87 : 7.85,
        high = top - y,
        D = L - (tall ? 2.43 : 1.03)
      if (a === 15) {
        // Solid stone transition to the next retail wing.
        F(-0.082, 5.32, 0, 1.12, 10.87, L + 0.08, cream, road.tile)
        for (const v of [-1, 1]) F(-0.66, 5.66, 1.61 * v, 0.042, 9.53, 0.041, 0x998670)
        continue
      }
      if (depth) {
        const h = high * 0.49 - 0.2
        F(0.1, y + (h + high) / 2, 0, 0.2, high - h, D, tall ? white : 0x9bb6be, tall ? screens : road.upper)
        F(depth + 0.04, y + h / 2, 0, 0.12, h, D, 0x453326)
        for (const side of [-1, 1]) F(depth / 2, y + h / 2, side * (D / 2 + 0.04), depth, h, 0.14, bronze)
        road.display(
          a === 10 || a === 20 ? 'fashion' : a === 15 || a === 26.7 ? 'salon' : 'leather',
          (xs[i - 1] + xs[i]) / 2,
          4.26 + y,
          -s,
          yaw - east,
          D - 0.02,
          h,
          depth,
        )
      } else F(0.1, (y + top) / 2, 0, 0.2, high, D, 0x9bb6be, tall ? screens : road.pane)
      for (const side of [-1, 1])
        F(
          -0.16,
          (y + top) / 2,
          (side * (D + L)) / 4,
          0.91,
          high + 0.19,
          (L - D) / 2 + 0.011,
          cream,
          tall ? limestone : road.tile,
        )
      // Deep shadow reveals wrap the limestone into each jamb.
      for (const side of [-1, 1]) {
        F(-0.31, y + high / 2, side * (D / 2 - 0.045), 0.41, high, 0.083, 0x4a3b32, metal)
        F(-0.537, y + high / 2, side * (D / 2 + 0.036), 0.052, high, 0.069, 0xba9c70, metal)
        if (depth)
          F(depth / 2 + 0.24, y + high / 2, side * (D / 2 + 0.24), depth + 0.28, high, 0.41, cream, road.tile)
      }
      if (tall) {
        F(-0.46, top - 0.26, 0, 0.23, 0.058, D, 0xecc590, road.lit)
        F(-0.56, y + high * 0.49 + 0.12, 0, 0.2, 0.074, D, brass, metal)
        if (a === 26.7) {
          for (const side of [-1, 1]) {
            F(-0.21, y + 1.49, side * 1.19, 0.151, 2.99, 0.074, brass, metal)
            F(-0.23, y + 0.112, side * 0.625, 0.22, 0.14, 1.18, black)
          }
          F(-0.39, y + 3.13, 0, 1.14, 0.14, D, black, metal)
          text(187.04, y + 3.49, 30, 3.51, 0.42, -east, 'LOUIS VUITTON', '#fbefd4', undefined, 'Arial')
        }
      }
      F(-0.13, (top + roof) / 2 + 0.2, 0, 0.79, roof - top + 0.4, 0, cream, tall ? limestone : road.tile)
      F(-0.13, top - 0.11, 0, 0.74, 0.21, D, bronze)
      F(-0.06, y + high * 0.49, 0, 0.2, 0.38, D, bronze)
      for (const j of [-1, 0, 1]) {
        if (j) F(-0.07, y + high * 0.5, j * D * 0.5, 0.21, high, 0.102, bronze)
        if (!tall) F(-0.072, y + high * 0.74, j * D * 0.248, 0.14, high * 0.49, 0.045, 0x756656)
      }
      if (tall) {
        F(-0.09, y + 0.19, 0, 0.23, 0.31, D, 0x3e3530)
        for (const j of [-1, 1]) {
          F(-0.14, y + high * 0.24, j * D * 0.242, 0.11, high * 0.48, 0.085, black)
          if (a === 26.7) F(-0.21, y + 1.17, j * 0.11, 0.062, 0.8, 0.044, brass, metal)
        }
        if (a === 26.7) F(-0.11, y + 3.56, 0, 0.29, 0.77, D, cream)
      }
      if (print) {
        if (road.campaign)
          road.campaign(
            a === 40 ? 0 : a === 45 ? 2 : 1,
            x - 0.658 * cos(yaw),
            4.26 + 5.79,
            -s + 0.658 * sin(yaw),
            yaw - east,
            L - 0.84,
            8.26,
          )
        F(-0.63, 9.98, 0, 0.42, 0.103, L - 0.57, bronze, metal)
        // Inset bronze frames with folded fabric screens on the return.
        F(-0.25, 5.79, 0, 0.39, 8.41, L - 0.71, 0x42373b)
        for (let j = 0; j < 17; j++) {
          const t = j / 16
          F(
            -0.51,
            5.79,
            (t - 0.5) * (L - 1.08),
            0.13 + 0.1 * cos(j),
            8.14,
            (L - 1) / 17,
            new T.Color(a === 40 ? 0xd08966 : 0x832640).lerp(
              new T.Color(0xf1bf92),
              0.18 + 0.17 * sin(j * 0.88),
            ),
          )
        }
      }
    } else {
      // Deep shaded walkway, thin blade wall over a recessed shop front.
      if (depth) {
        F(depth + 0.02, y + 1.99, 0, 0.15, 4.18, 0, 0x423427)
        F(depth / 2, y - 0.07, 0, depth + 0.03, 0.18, 0, stone, road.plaster)
        F(depth / 2, y + 4.17, 0, depth + 0.31, 0.28, 0, stone, road.plaster)
        F(depth / 2, y + 2.03, -L / 2, depth + 0.25, 4.18, 0.176, bronze)
        F(
          depth * 0.5 + 0.11,
          (roof + y + 4.25) * 0.5,
          0,
          depth + 0.3,
          roof - y - 4.11,
          width + 0.031,
          cream,
          road.plaster,
        )
        road.display(
          ['salon', 'fashion', 'leather'][i % 3],
          x - 0.158 * cos(yaw),
          4.26 + y,
          -s + 0.158 * sin(yaw),
          yaw - east,
          width - 0.14,
          4.05,
          depth + 0.13,
        )
      } else F(0, y + 1.94, 0, 0.38, 4.26, 0, 0x839ca8, road.pane)
      for (const j of [-1, 0, 1]) F(-0.27, y + 1.96, j * 1.66, 0.16, 4.23, 0.083, 0x382e27)
      F(-1.25, y + 4.29, 0, 3.15, 0.49, 0, 0x685847)
      F(-2.12, (roof + y + 4.46) * 0.5, 0, 1.31, roof - y - 3.94, 0, white, road.tile)
      F(-2.79, y + 4.57, 0, 0.12, 0.11, 0, bronze, metal)
      F(-2.802, roof - 0.25, 0, 0.159, 0.18, 0, cream)
      if (a === 60 || a === 75 || a === 85) {
        // The film shows a broader curved entrance hood projecting under the
        // tiled parapet, with a continuous fine metal drip trim.
        detail(ledge, -2.48, y + 4.22, width + 1.34, 0.54, 3.23, white)
        detail(ledge, -2.48, y + 3.96, width + 1.36, 0.067, 3.25, bronze, metal)
        detail(ledge, -2.48, y + 3.911, width + 1.27, 0.05, 3.16, 0xffd9a3, road.lit)
        detail(pier, -2.6, y + 2, 0.83, 4, 0.82, white)
      } else if (road.campaign && (a === 50 || a === 70 || a === 80)) {
        road.campaign(
          a === 50 ? 1 : a === 70 ? 0 : 2,
          x - 2.864 * cos(yaw),
          4.26 + (roof + y + 4.46) * 0.5,
          -s + 2.864 * sin(yaw),
          yaw - east,
          width - 0.53,
          roof - y - 4.69,
        )
      }
      F(-1.53, y + 2, L / 2 - 0.31, 0.65, 4.75, 0.67, stone, road.plaster)
      for (const off of [-1, 1]) F(-2.17, y + 4.025, off * 1.13, 0.41, 0.035, 0.26, 0xffe1a2, road.lit)
      F(-2.98, (roof + y + 4.46) * 0.5, -L / 2, 0.083, roof - y - 4.17, 0.099, 0xb9ab93)
      if (a === 60 || a === 85) {
        F(-3, roof - 1.02, 0, 0.16, 3.73, 3.12, cream)
        text(x - 3.16, roof - 0.69, s, 2.24, 2.19, yaw - east, 'T', '#392e26')
        text(x - 3.16, roof - 1.89, s, 2.42, 0.44, yaw - east, 'G A L L E R I A', '#493b31')
      }
    }
  }
  text(187.367, 9.83, 30, 7.93, 1.07, -east, 'LOUIS VUITTON', '#241c19', undefined, 'Arial')
  text(187.63, 9.42, 17.42, 3.68, 1.28, -east, 'Cartier', '#453732')
  // Wide central stair and flanking parapets set back from the crossing.
  B(187.94, 0.36, 30, 1.53, 0.832, 18.34, stone, road.plaster)
  for (let j = 0; j < 7; j++)
    B(183.67 + j * 0.541, 0.056 + j * 0.058, 30, 0.55, 0.112 + j * 0.116, 8.39, 0xe7cebb, road.plaster)
  for (const side of [-1, 1]) {
    const s = 30 + side * 4.12
    for (let j = 0; j < 7; j++)
      B(183.67 + j * 0.54, 0.23 + j * 0.058, s, 0.544, 0.52 + j * 0.116, 0.32, cream, road.plaster)
    rod([183.63, 1.07, s], [187.04, 1.78, s], 0.035, bronze)
    for (let j = 0; j < 3; j++) C(183.63 + j * 1.7, 0.8 + j * 0.35, s, 0.029, 0.59, bronze)
  }
  for (const s of [12, 20, 24, 37, 44, 51, 56, 67, 72, 81]) {
    const y = roadside(s),
      L = s === 24 || s === 37 ? 1.74 : 3.73
    road.contact(put, 183.41, y + 0.004, -s, 2.51, L + 1.29)
    B(183.41, y + 0.19, s, 1.49, 0.49, L, stone, road.plaster)
    B(183.41, y + 0.436, s, 1.27, 0.027, L - 0.19, 0x5c4835)
    for (let j = 0; j < 3; j++)
      trees.clump(
        183.42,
        y + 0.37,
        -s + (j - 1) * L * 0.276,
        L < 2 ? 0.86 : 1.15,
        0.57 + 0.22 * cos(s * j),
        s + j,
      )
  }
  // Continue the shops around the north return, above the last bend.
  for (let j = 0; j < 3; j++) {
    const x = 189.51 + j * 4
    B(x, 7.88, 94.08, 4, 10.98, 1.42, cream, road.plaster)
    B(x, 5.24, 94.85, 3.66, 4.44, 0.16, 0x9cb8b9, road.pane)
    B(x, 7.62, 95.01, 4, 0.34, 1.42, bronze)
    B(x, 10.42, 94.82, 3.67, 3.96, 0.12, 0x6e929e, road.upper)
  }
}
