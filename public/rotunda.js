import { drivewayCanopy } from './drive-fixtures.js'
import {arrivalDoors,streetHall,pickup,gallery} from './beach-arrival.js'
import { inParcel } from './drive-grid.js'
import { survey } from './site-grid.js'
import { courtCars } from './approach-plan.js'
import { pavingMap } from './mobile-detail.js'
import {southWalk} from './south-walk.js'
import { palmRow,terraceRise,roadside } from './boulevard-plan.js'
import { boulevard } from './boulevard.js'
import { glazing } from './glazing.js'
import * as T from './three.module.min.js'
import { entry, throughIsland, taxiIsland, closure, taxi, forkPoint, grillPiers, portalAngle, portalPoint, rotunda, courtCenter, aquariumSetback, rim, bayAngle, pillars, pots } from './rotunda-plan.js'

const { sin, cos, PI } = Math
const white = 0xfdf8ec,
  pearl = 0xd9cbb4,
  ink = 0x242326,
  wood = 0x674a3e,
  bronze = 0x8e663f,
  gold = 0xe8ba73
const { x: X, z: Z, r: R, n } = rotunda
const [courtX,courtZ] = courtCenter

// The paving follows the centre of the drum. Stagger radial joints between
// successive courses and interrupt the dark arcs at the entrance and drive.
function mosaic(night) {
  const map = pavingMap('court', R)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const m = new T.MeshStandardMaterial({ map, roughness: 0.42, bumpMap: map, bumpScale: 0.003 })
  m.onBeforeCompile = (s) => {
    s.uniforms.courtNight = night
    s.fragmentShader =
      'uniform float courtNight;\n' +
      s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
     vec2 p=vMapUv*2.-1.;
     float axis=atan(p.y,p.x);
     float nearPier=pow(max(.0,cos(axis*10.)),3.)*smoothstep(.67,1.,length(p));
     totalEmissiveRadiance+=diffuseColor.rgb*(.1+courtNight*vec3(.51,.36,.22)*(.55+nearPier));
     diffuseColor.rgb*=1.-nearPier*.41;`,
      )
  }
  return m
}

export function beachCourt(scene, kit, decal, u) {
  const { block, put, frame, flush, pole, ball, D, matte } = kit
  const light = new T.MeshBasicMaterial({ color: 0xffdfa4 })
  light.userData.streetEmitter = true
  const glass = new T.MeshPhongMaterial({
    transparent: true,
    opacity: 0.41,
    depthWrite: false,
    specular: 0xd3e1e5,
    shininess: 75,
  })
  // Look through the glazed leaves, reflecting the sky in the open bays
  // only. Clip the reflected ray to the drum before sampling the sky.
  glass.onBeforeCompile = (s) => {
    glazing(s, u)
    s.vertexShader =
      'varying vec3 courtP;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
     courtP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;`,
      )
    s.fragmentShader =
      'varying vec3 courtP;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
     vec3 incoming=normalize(courtP-cameraPosition);
     vec3 reflected=reflect(incoming,inverseTransformDirection(normal,viewMatrix));
     vec2 rel=courtP.xz-vec2(${courtX},${courtZ});
     float along=dot(rel,reflected.xz), D=max(.001,dot(reflected.xz,reflected.xz));
     float travel=(sqrt(max(0.,along*along+D*(45.56-dot(rel,rel))))-along)/D;
     vec2 edge=rel+travel*reflected.xz;
     float h=courtP.y+travel*reflected.y-4.26;
     float column=smoothstep(.85,.94,cos(atan(edge.y,edge.x)*10.));
     float open=step(0.,h)*(1.-smoothstep(3.8,4.,h));
     vec3 env=facadeLight(reflected,1.)*vec3(.87,1.25,1.68);
     vec3 reveal=mix(vec3(.055,.054,.048),vec3(.67,.62,.52),column)*(.88-.81*skyDark);
     if(length(rel)<7.1 && dot(incoming.xz,rel)>0.)env=mix(reveal,env,open*(1.-column));
     float rim=pow(1.-abs(dot(incoming,reflected-incoming))*.5,3.);
     outgoingLight=outgoingLight*.27+env*(.74+rim*.34);
     diffuseColor.a=.43+rim*.24;
     #include <opaque_fragment>`,
      )
  }
  const metal = new T.MeshStandardMaterial({ roughness: 0.33, metalness: 0.38 })
  const soft = new T.MeshLambertMaterial({ emissive: 0x332d28 })
  const clay = new T.MeshStandardMaterial({ roughness: 0.24 })
  const base = D + 0.09
  // Place the full drum, including its door leaves and curtain wall,
  // in one rigid frame. Only surrounding paving is on the blended grid.
  // Standalone lettering and batched parts share the same anchor.
  let project=survey
  const panel=(x,y,z,w,h,a,draw,lit,pitch)=>decal(x,y,z,w,h,a,draw,lit,pitch,project)
  function anchor(dx,dz){
    const translate=(x,z)=>[x+dx,z+dz]
    return active=>{
      kit.siteFrame(active)
      project=active?translate:survey
      if(active)frame(dx,base,dz)
      else frame(0,base,0)
    }
  }
  const drumFrame=anchor(courtX-X,courtZ-Z)
  drumFrame(true)
  const box = (x, y, z, w, h, d, c, m = matte, a = 0, t = 0, r = 0) => block(x, y, z, w, h, d, c, a, m, t, r)
  const drum = new T.CylinderGeometry(1, 1, 1, 96)
  const cyl = (x, y, z, r, h, c, m = matte) => put(r > 2 ? drum : pole, x, y, z, r, h, r, c, 0, m)
  const orb = (x, y, z, w, h, d, c, m = matte) => put(ball, x, y, z, w, h, d, c, 0, m)
  const lamp = (x, y, z, r = 0.092) => cyl(x, y, z, r, 0.036, white, light)
  // Join the recessed doorway apron to the south wall of the arcade.
  // The tile edge stops at the entry kerb, above the approach subgrade.
  box(135.55-courtX+X,-.178,25.18-courtZ+Z,8.1,.31,7.28,0xc7ae97)
  // Decorated paving sits flush with the portico and the kerb.
  cyl(X, -0.205, Z, R + 0.35, 0.404, 0xb5aba2)
  put(new T.CircleGeometry(R, 120), X, 0.004, Z, 1, 1, 1, 0xffffff, 0, mosaic(u.night), -PI / 2)
  const span = 2 * R * sin(bayAngle / 2),
    rad = R * cos(bayAngle / 2)
  const stone = new T.MeshStandardMaterial({ roughness: 0.52 })
  stone.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 tile;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
     tile=position;`,
      )
    s.fragmentShader =
      'varying vec3 tile;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
     vec3 q=tile*vec3(10.,21.,10.);
     float t=dot(q,vec3(.7,.56,.6))+sin(1.08*q.y+sin(1.6*q.x+.7*q.z))*2.+.8*sin(4.6*q.x+2.2*q.y+3.5*q.z);
     float f=sin(t+sin(1.84*t+tile.y*9.)+sin(3.67*t+tile.x*3.));
     diffuseColor.rgb*=.88+.18*f+.19*sin(5.*t+f)+.14*sin(2.*t+tile.z*11.);
     diffuseColor.rgb+=.13*smoothstep(.45,.93,f);`,
      )
  }
  for (let i = 0; i < n; i++) {
    const [x, z] = pillars[i],
      a = PI / 2 - bayAngle * i
    box(x, 4.13, z, 0.54, 8.26, 0.63, white, soft, a)
    box(x, 0.608, z, 0.607, 1.216, 0.693, 0xc9c6b6, stone, a)
    box(x, 1.224, z, 0.632, 0.039, 0.707, pearl, soft, a)
    const [lx, lz] = rim(i, R - 0.37)
    box(lx, 3.055, lz, 0.146, 0.481, 0.139, bronze, metal, a)
    box(lx + 0.071 * sin(a), 3.055, lz + 0.071 * cos(a), 0.064, 0.345, 0.016, white, light, a)
    const face = i + 0.5,
      angle = PI / 2 - face * bayAngle
    const bay = (t, y, w, h, d, c, m, off = 0) => {
      const [x, z] = rim(face, rad + off, t)
      box(x, y, z, w, h, d, c, m, angle)
    }
    bay(0, 4.44, span + 0.03, 1.05, 0.43, wood, soft)
    for (let k = -11; k <= 11; k++)
      bay(k * 0.156, 4.44, 0.112, 1.04, 0.105, k % 4 ? 0x78564b : 0x99816f, soft, -0.228)
    for (const y of [3.94, 4.991, 7.72]) bay(0, y, span + 0.04, 0.144, 0.53, white, soft)
    bay(0, 6.33, span, 2.57, 0.039, 0x43677c, glass)
    for (let j = -2; j <= 2; j++) bay(j * 0.69, 6.33, 0.066, 2.63, 0.107, ink, metal)
    bay(0, 6.8, span, 0.063, 0.114, ink, metal)
    const [dx, dz] = rim(face, 4.63)
    lamp(dx, 7.724, dz, 0.122)
    if (i === 0 || i === 9) {
      for (const t of [-1.514, 1.514]) bay(t, 1.471, 0.18, 0.073, 0.072, pearl, metal, -0.055)
      // Two independent pairs of entrance doors tangent to the drum.
      for (const t of [-1.81,-1.05,1.05,1.81]) bay(t,1.94,.083,3.89,.127,ink,metal)
      for (const y of [2.54,2.94,3.85]) bay(0,y,span-.4,y===2.54?.178:.097,.146,ink,metal)
      for (const j of [-1,1]){
        bay(j*1.442,1.257,.702,2.269,.034,0x5c899f,glass)
        bay(j*1.442,.079,.734,.158,.108,ink,metal)
      }
      bay(0, 3.403, span - 0.5, 0.84, 0.041, 0x528496, glass)
      bay(0, 2.789, span - 0.42, 0.35, 0.11, 0x2e2a2a)
    } else if (i === 1) {
      bay(0, 1.966, span, 3.94, 0.26, white, soft)
      bay(-1.161, 1.181, 1.061, 2.362, 0.088, bronze, metal, -0.154)
      bay(-1.161, 1.153, 0.99, 2.306, 0.052, 0xe5c58a, soft, -0.217)
      bay(-1.491, 0.99, 0.182, 0.034, 0.083, bronze, metal, -0.27)
      bay(-1.426, 2.29, 0.346, 0.084, 0.135, bronze, metal, -0.257)
      bay(0, 3.136, 3.94, 0.032, 0.042, bronze, metal, -0.167)
      for (const t of [-1.08, 0.16, 1.31]) bay(t, 3.133, 0.066, 0.078, 0.084, pearl, soft, -0.17)
    } else if (i === 2) {
      bay(0, 0.289, span, 0.58, 0.657, pearl, soft)
      bay(0, 0.597, span, 0.041, 0.671, ink)
      for (let j = 0; j < 108; j++) {
        const [x, z] = rim(face, rad + 0.154 * cos(j * 2.47), 1.91 * sin(j * 1.37))
        orb(x, 0.94 + sin(8 * j) * 0.104, z, 0.304, 0.38, 0.261, j % 3 ? 0x325117 : 0x56803d)
        for (let k = 0; k < 7; k++) {
          const θ = k * 2.4 + j
          put(
            ball,
            x + 0.235 * sin(θ),
            1.12 + 0.179 * sin(j * 0.7) + 0.085 * cos(k),
            z + 0.232 * cos(θ),
            0.086,
            0.024,
            0.189,
            k % 3 ? 0x345b27 : 0x759033,
            θ,
            matte,
            -0.594,
          )
        }
      }
    } else if (i === 3) {
      bay(0, 0.071, span, 0.141, 0.84, 0x514c49, matte, 0.11)
      bay(0, 0.202, span, 0.144, 0.428, 0x3e3730, matte, 0.365)
    }
  }
  cyl(X, 7.92, Z, R + 0.32, 0.39, white, soft)
  cyl(X, 8.153, Z, 5.66, 0.095, 0x4c555b)
  cyl(X, 7.715, Z, 2.67, 0.094, wood, soft)
  for (let j = 0; j < 20; j++) {
    const [x, z] = rim(j / 2, 2.42)
    lamp(x, 7.66, z)
  }
  const vase = new T.LatheGeometry(
    [
      [0.15, 0],
      [0.235, 0.053],
      [0.351, 0.426],
      [0.321, 0.571],
      [0.204, 0.668],
      [0.226, 0.705],
      [0.16, 0.73],
    ].map((p) => new T.Vector2(...p)),
    18,
  )
  for (const [x, z] of pots) {
    put(vase, x, 0, z, 1, 1, 1, 0x4b2920, 0, clay)
    cyl(x, 0.697, z, 0.196, 0.019, ink)
    for (let j = 0; j < 24; j++) {
      const a = j * 2.4
      put(
        ball,
        x + 0.104 * sin(a),
        0.812 + 0.05 * cos(j),
        z + 0.104 * cos(a),
        0.059,
        0.021,
        0.255,
        j % 3 ? 0x427134 : 0x678944,
        a,
        matte,
        1.06 - (0.8 * (j % 8)) / 7,
      )
    }
  }
  // A shop bay spanning the two survey frames would extrude through
  // the aquarium doors. Keep the row, its glass and signs together.
  const fixedAt=(x,z)=>{
    const [a,b]=survey(x,z)
    return anchor(a-x,b-z)
  }
  const [hx,hz]=survey(139,-2.36)
  const hallFrame=anchor(hx-139,hz+2.36-aquariumSetback), bendFrame=fixedAt(152,2.52)
  const rowFrame=anchor(-1.4,28)
  const context = { fixedAt, bendFrame, rowFrame, drumFrame, hallFrame, stone, trees:kit.trees, road: kit.streetFinishes, box, orb, cyl, panel, lamp, glass, light, metal, soft, put, pole, ball, matte }
  const moveDoors=arrivalDoors(scene,kit,context,base)
  streetHall(context)
  pickup(context)
  gallery(context)
  driveway(context,kit.car,u.night)
  exitGallery(context)
  boulevard(context)
  frontage(context)
  hallFrame(false)
  southWalk(scene,kit,context,base)
  flush(scene, true)
  frame(0, 0, 0)
  for(const s of [20,38,55,66,80])kit.streetPalm(183,-s,8.4+Math.cos(s),.65,true,base+roadside(s),true,1,true)
  // Choose the tree by its planting point. A fragment cut through the old
  // approach would keep the tips of palms whose trunks no longer exist.
  for (const s of [35.8, 45.7, 57.6]) {
    if (inParcel(...survey(161.97, -s))) continue
    kit.streetPalm(161.97, -s, 7.8 + .8 * cos(s), .66, true, base + roadside(s) + .37, true, 1, true)
  }
  for (const [x, s, h] of palmRow) {
    if (inParcel(...survey(x, -s))) continue
    kit.streetPalm(x, -s, h, .72, true, base + (s > 70 ? terraceRise : s > 55 ? 1.63 : 0), true, 1, true)
  }
  for (const [x, z, y] of [
    [105.27, -19.47, 5.247],
    [108.73, -19.12, 6.64],
    [106.2, -22.3, 5.1],
  ]) {
    kit.streetPalm(x, z, y, 0.71, true, base - 0.126, true, 1, true)
  }
  flush(scene, true)
  return moveDoors
}

function driveway({ box, cyl, lamp, metal, soft, put, pole, matte, ball, panel, light },car,night) {
  // Route 14 crossing at the near corner, facing approaching traffic.
  cyl(161.85,1.47,-25.5,.042,3.1,0x69665a,metal)
  panel(161.85,2.32,-25.56,1.01,1.01,PI,c=>{
    c.clearRect(0,0,768,768)
    c.translate(384,384);c.rotate(PI/4)
    c.fillStyle='#dada21';c.fillRect(-264,-264,528,528)
    c.strokeStyle=c.fillStyle='#171916';c.lineWidth=13;c.strokeRect(-247,-247,494,494)
    c.rotate(-PI/4);c.beginPath();c.arc(31,-163,42,0,2*PI);c.fill()
    c.lineWidth=46;c.lineJoin=c.lineCap='round'
    c.beginPath();c.moveTo(-102,175);c.lineTo(7,19);c.lineTo(21,-93)
    c.lineTo(-64,-14);c.lineTo(-119,7);c.moveTo(8,18);c.lineTo(96,168)
    c.moveTo(24,-89);c.lineTo(104,-36);c.lineTo(112,29);c.stroke()
  },true)
  panel(161.85,1.67,-25.56,.74,.28,PI,c=>{
    c.fillStyle='#dada21';c.fillRect(0,0,768,768)
    c.fillStyle='#191915';c.beginPath();c.moveTo(95,644);c.lineTo(202,151)
    c.lineTo(270,268);c.lineTo(621,81);c.lineTo(686,245);c.lineTo(331,433)
    c.lineTo(406,577);c.fill()
  })
  // Pink concrete court with the dark curved gutter returning past the
  // projecting island. Both lanes pass under the two dogleg spans.
  const concrete = new T.MeshLambertMaterial({ emissive: 0x281811 })
  // The screened gallery is warm behind the timber. Use the same
  // placed downlight centres for the apron as the two ceiling rows.
  const soffit = new T.MeshLambertMaterial()
  const panes = new T.MeshLambertMaterial()
  for(const [material,rgb] of [[soffit,'0.31,0.155,0.072'],[panes,'0.58,0.31,0.115']]){
    material.onBeforeCompile=s=>{
      s.uniforms.night=night
      s.fragmentShader='uniform float night;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance+=night*vec3(${rgb});`)
    }
    material.customProgramCacheKey=()=>rgb
  }
  concrete.onBeforeCompile = (s) => {
    s.uniforms.night=night
    s.vertexShader =
      'varying vec2 paving;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    paving=(instanceMatrix*vec4(position,1.)).xz;`,
      )
    s.fragmentShader =
      'uniform float night; varying vec2 paving;\n' +
      s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      vec2 q=paving-vec2(${survey(...forkPoint(...entry.fold))});
      float outer=step(0.,q.y);
      vec2 row=vec2(-.56-outer*2.04,mix(-3.125,3.55,outer));
      vec2 delta=q-row;
      delta.x+=clamp(round(-delta.x/2.14),0.,5.)*2.14;
      delta.y=abs(delta.y)-1.49;
      float lampFalloff=1./(1.+.53*dot(delta,delta));
      totalEmissiveRadiance+=night*vec3(.44,.205,.092)*lampFalloff*smoothstep(.87,2.,length(q));`).replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    float seed=fract(sin(dot(floor(paving*93.),vec2(4.749,12.837)))*317.71);
    float lane=abs(sin(.49*paving.y+.34*cos(.46*paving.x)));
    diffuseColor.rgb*=(.77+.17*seed+.14*lane);
    diffuseColor.rgb*=.71+.29*smoothstep(.58,1.38,distance(paving,vec2(${survey(...forkPoint(...entry.fold))})));`,
      )
  }
  box(133, -0.31, -16.84, 57, 0.396, 14.68, 0xb7a597, concrete)
  box(142.47, -0.106, -22.27, 17.35, 0.201, 7.15, 0xb98169)
  box(149.99, -0.151, -29.21, 4.62, 0.284, 13.62, 0xb1755d)
  box(142, -0.165, -31.35, 11.95, 0.302, 7.72, 0xb57862)
  box(142.35, -0.076, -18.815, 17.64, 0.136, 0.285, 0x974839)
  box(141.26, -0.227, -8.43, 10.47, 0.435, 4.84, 0xcfa890)
  box(139.42, -0.255, -5.27, 6.76, 0.492, 2.15, 0xb99b8a)
  // Saw joints and the curved drain meet the island instead of trailing
  // off in the middle of the vehicle apron.
  box(149.1, -0.108, -12.27, 11.27, 0.013, 0.229, 0x413c39)
  for (let i = 0; i < 37; i++) {
    const a = (i + 0.5) * 0.037
    box(143.6 - 12 * sin(a), -0.104, -0.27 - 12 * cos(a), 0.474, 0.021, 0.239, 0x473c36, matte, a)
  }
  for (let i = 0; i < 15; i++) {
    box(114 + i * 3.25, -0.11, -15.67, 0.012, 0.008, 6.1, 0x725e52)
    box(114 + i * 3.25, -0.11, -18.67, 3.25, 0.008, 0.013, 0x725e52)
  }
  // The canopy folds above the directory, with the taxi bay behind it.
  // Its footprint leaves the traffic island and both side lanes open.
  const [X,Z]=forkPoint(0,0)
  const profile=(x,y,z,w,h,d,c,a,m)=>box(X+x,y-.56,Z+z,w,h,d,c,m,a)
  function screenBay(from, to, wing, cladding) {
    const dx = to[0] - from[0],
      dz = to[1] - from[1]
    const length = Math.hypot(dx, dz),
      yaw = Math.atan2(-dz, dx)
    // Positive depth runs into the building, behind the screen.
    function panel(u, y, d, w, h, thickness, c, m) {
      profile(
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
    const frame = 0x373c42
    const pane = new T.MeshPhongMaterial({
      reflectivity: 0.2,
      combine: T.MixOperation,
      emissive: wing ? 0x338bcd : 0x132930,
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
      for (let i = 0; i < n; i++) span(low + pitch * (i + 0.5), h, 0, 0.069, 0x61656a)
    }
    const bays = Math.round(length / 0.64)
    // The first upright of the return is shared by both screens.
    for (let j = 0; j < (wing ? bays + 1 : bays); j++) {
      const u = (j * length) / bays
      panel(u, (4.57 + top) / 2, -0.07, 0.047, top - 4.45, 0.09, frame)
      for (const y of [5.68, 7.8, 8.72, top - 0.08]) panel(u, y, 0.36, 0.064, 0.061, 0.91, frame)
    }
    span(top, 0.07, -0.01, 0.1, frame)
  }
  screenBay(entry.left,entry.fold,false,panes)
  screenBay(entry.fold,entry.right,true,panes)
  const deck=[entry.left,entry.fold,entry.right,[-32,-10.1],[-43,-10.1],[-43,4.84]]
  function slab(outline,y,h,c,m){
    const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
    const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false})
    geo.rotateX(-PI/2)
    put(geo,0,y,0,1,1,1,c,0,m)
  }
  for(const y of [3.89,8.58])slab(deck.map(p=>forkPoint(...p)),y,.24,pearl,soffit)
  // The upper floor is enclosed behind the blades, above all three lanes.
  box(119.12,6.35,-18.93,8.09,4.49,15.27,pearl)
  box(113.24,4.03,-19.02,6.25,.24,15.19,pearl,soffit)
  box(113.24,6.37,-19.02,6.25,4.45,15.19,pearl)
  // The taxi apron slopes down to the through lane. Continue that
  // slope under the cones so the paving has no step across the turn.
  box(119.855,-.179,-24.76,27.89,.34,12.14,0xc1afa0,concrete)
  box(119.855,-.113,-18.084,27.89,.104,1.252,0xc1afa0,concrete,0,Math.atan2(.103,1.24))
  function beam(a,b,y,h,w,c,m){
    const [x,z]=a,[u,v]=b
    box((x+u)/2,y,(z+v)/2,Math.hypot(x-u,z-v),h,w,c,m,Math.atan2(z-v,u-x))
  }
  for(const [points,color] of [[throughIsland,0xf3bc42],[taxiIsland,0xb0473c]]){
    slab(points,-.015,.16,0x988b7c,soft)
    points.forEach((p,i)=>beam(p,points[(i+1)%points.length],.077,.19,.15,color))
  }
  for (const x of [-40.98,-46.61,-53.8]){
    const [a,b]=forkPoint(x,-1.9+(x+40.98)*.083)
    box(a,2,b,.98,4.04,.95,0x343941)
    box(a,.3,b,1.25,.34,1.35,0x383737)
    box(a,1.77,b+.48,.122,.49,.055,0xffe4ba,light)
  }
  beam(forkPoint(-41,-1.61),forkPoint(-55,-2.84),1.99,4,.58,0x444345)
  beam(forkPoint(-41,-1.61),forkPoint(-55,-2.84),.28,.56,.65,0x393635)
  for(const [x,z] of [[-38.66,-9.16],[-43.73,-9.54]]){
    box(X+x,1.99,Z+z,.46,3.98,.51,0xb3936e)
    box(X+x,.37,Z+z,.63,.53,.67,0x988c79)
  }
  const [dx,dz]=forkPoint(...entry.fold)
  box(dx,1.99,dz,.96,3.99,1.01,0x345364)
  panel(dx+.49,2.01,dz,.92,2.87,PI/2,c=>{
    c.fillStyle='#274659';c.fillRect(0,0,768,768)
    c.textAlign='center';c.scale(1,.32);c.font='bold 145px sans-serif'
    for(const [i,name] of ['← DUSIT','TAXI','PARKING'].entries()){
      c.fillStyle=i===1?'#ffe2a1':'white';c.fillText(name,384,542+i*606,735)
    }
  },true)
  for(let j=0;j<9;j++){
    const [x,z]=forkPoint(-36.22-j*.88,-6.05-Math.min(j,3)*.76-j*.13)
    put(ball,x,.34,z,.52,.31,.42,j%2?0x587139:0x88953e,0,soft)
  }
  for(const [x,z] of closure){
    box(x,.022,z,.37,.058,.37,ink)
    for(let j=0;j<7;j++)cyl(x,.096+j*.101,z,.155-.019*j,.11,j===3||j===4?white:0xff570e)
  }
  car(1,taxi[0],.01,taxi[1],taxi[2],0xffbd04)
  // Entrance plaque alongside the service doors.
  panel(130.21,2.52,-12.31,1.16,.86,PI/2,c=>{
    c.fillStyle='#e5d4ad';c.fillRect(0,0,768,768)
    c.fillStyle='#453721';c.textAlign='center';c.scale(1,1.7)
    c.font='bold 93px sans-serif'
    c.fillText('DUSIT THANI',384,174,720);c.fillText('ENTRANCE ↗',384,309,720)
  })
  box(130.08,1.97,-12.31,.19,3.97,1.32,pearl)
  bridgeDetails({box,cyl,metal,soffit,light,put,pole,matte,soft})
  for (const [x,z,c] of courtCars) car(0,x,.01,z,0,c)
}
// 09:46–09:52. The ribbed soffit stops at the garden. The adjacent
// taxi bay has a continuous ceiling and a separate line of dark piers.
function bridgeDetails({box,cyl,metal,soffit,light,put,pole,matte,soft}) {
  // The hotel survey uses the centre of the taxi lane and the underside
  // of the upper deck as datums. Place the parts before spatial batching,
  // so normal walking, shadows and the aerial lens see the same mesh.
  // The stair pier straddles a survey seam. Keep its beams, slab and
  // light fittings on the same rigid plate as the through lane.
  const anchor=[120,-16]
  const fixed=m=>{
    const copy=m.clone()
    copy.userData.surveyAnchor=anchor
    copy.onBeforeCompile=m.onBeforeCompile
    copy.customProgramCacheKey=()=>m.customProgramCacheKey()
    return copy
  }
  matte=fixed(matte)
  soffit=fixed(soffit)
  metal=fixed(metal)
  light=fixed(light)
  const [X,Z]=forkPoint(0,0), Y=-.61
  const part=(x,y,z,w,h,d,c,a=0,m=matte)=>box(X+x,Y+y,Z+z,w,h,d,c,m,a)
  const beam=(x,z,u,v,y,h,d,c,m)=>
    part((x+u)/2,y,(z+v)/2,Math.hypot(u-x,v-z),h,d,c,Math.atan2(z-v,u-x),m)
  const slab=(points,y,height,c,holes,m)=>{
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
    const g=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false})
    g.rotateX(-PI/2)
    put(g,X,Y+y,Z,1,1,1,c,0,m)
  }
  const pier=drivewayCanopy({
    box:part,beam,slab,metal,soffit,wood:0x78503a,lamp:light,tube:pole,
    put:(g,x,y,z,w,h,d,c,a,m)=>put(g,X+x,Y+y,Z+z,w,h,d,c,a,m),
  },[-40.6,-1.04],[-51.25,6.34],[-56.64,8.22])
  // Close the return against the service wall and tie the outer edge to
  // the existing stair gallery. The lower landing stays open to daylight.
  // Step the back edge in before the aquarium void. The stair-side
  // return still covers the service gallery on the other side of the pier.
  box(112.75,4.065,-10.57,10.5,.235,5.36,0xe1cab0,soffit)
  box(121.05,4.065,-11.65,6.1,.235,3.2,0xe1cab0,soffit)
  box(X+pier[0],1.91,Z+pier[1],.29,3.97,.29,0x53443a,matte)
  box(X+pier[0],3.74,Z+pier[1],.58,.24,.59,wood,matte)
}
// The driveway passes a recessed service bay before reaching the actual
// glazed stair at the bend. Keep the sightline under the upper grille.
function exitGallery({box,metal}) {
  box(114.24,1.98,-9.04,7.46,3.96,.19,pearl)
  for (const x of [112.25,115.88]) {
    box(x,1.18,-9.16,1.37,2.36,.12,0x463f39,metal)
    box(x,1.15,-9.24,1.21,2.28,.065,0x726a60)
    box(x-.42,1.07,-9.31,.17,.038,.088,bronze,metal)
  }
  for (const x of [111.8,114.15,116.5])
    box(x,.43,-10.94,.057,.86,.057,0x9d4332,metal)
  box(114.15,.87,-10.94,4.76,.057,.057,0x9d4332,metal)
  box(114.22,5.64,-9.84,7.87,.24,3.29,pearl)
  for(let i=0;i<7;i++)box(114.24,4.95+i*.17,-11.45,7.84,.085,.154,wood)
  box(117.64,2.74,-10.99,.31,5.57,.27,0x534d44)
  box(114.39,.041,-11.24,7.24,.19,.16,0xac4933)
  // Keep the planting low at the point of the turn, not behind a glass screen.
  box(101.76,.11,-18.17,1.97,.23,2.17,0x82755f)
}
function frontage({ bendFrame, hallFrame, box, orb, cyl, panel, put, ball, lamp, glass, metal, soft, light, matte }) {
  const blue = 0x125278
  // Open under the corner of the upper gallery. The doors sit behind
  // the large outer pier on the hotel side of the bay.
  bendFrame(true)
  box(144.42, 6.89, 1.9, 16.57, 5.45, 8.98, white)
  box(147.43, 2.18, 0.066, 9.36, 4.42, 4.69, pearl)
  hallFrame(true)
  box(139.76, 7.93, -5.955, 7.7, 5.88, 7.15, white)
  box(139.78, 4.98, -6.94, 7.56, 0.36, 6.06, white)
  // The narrow return beside the sign has a deep cornice and a
  // continuous dark window behind the bronze screen.
  box(139.94, 7.94, -9.53, 7.54, 4.51, 0.051, 0x253c49)
  for(let j=0;j<20;j++)box(136.42+j*.36,9.19,-9.81,.113,2.24,.32,0xa78158)
  box(139.9,5.54,-9.8,7.66,.29,.53,0xdccdb6)
  for (let j = 0; j <= 5; j++) box(136.27 + 1.48 * j, 7.97, -9.617, 0.119, 4.62, 0.162, pearl)
  for (let j = 0; j <= 1; j++) box(139.94, 5.711 + j * 1.48, -9.615, 7.54, 0.104, 0.156, pearl)
  for (let j = 0; j < 4; j++) lamp(138.26 + j * 1.32, 4.795, -8.91)
  hallFrame(false)
  // 09:42, Relax Guam. Deep open portico, paired poster cases and a
  // separate line of glazing at the rear under the restaurant name.
  const bay = (u,y,d,w,h,depth,color,m=matte) => {
    const [x,z] = portalPoint(u,d)
    box(x,y,z,w,h,depth,color,m,-portalAngle)
  }
  const display = (u,y,d,w,h,draw) => {
    const [x,z] = portalPoint(u,d)
    panel(x,y,z,w,h,PI-portalAngle,draw)
  }
  bay(0,-.157,1.04,11,.22,1.97,0xb18f79,soft)
  bay(0,9,-1.85,9.42,5.7,4.3,0x293745)
  bay(0,11.9,-1.85,9.63,.16,4.52,pearl)
  for(let i=-2;i<=2;i++) {
    bay(i*1.19,9.14,.318,1.16,5.3,.05,0x285473)
    bay(i*1.19,9.14,.35,1.16,5.3,.024,0x8bb7cc,glass)
    bay(i*1.19,1.94,-3.93,1.19,3.88,.14,0x233741)
    bay(i*1.19,1.94,-3.84,1.13,3.75,.048,0x344456,glass)
    bay(i*1.19+.595,1.94,-3.8,.063,3.88,.075,pearl,metal)
  }
  for(const h of [8.3,10.05,11.74]) bay(0,h,.39,6,.06,.08,ink,metal)
  bay(0,2.44,-3.8,6,.08,.08,pearl)
  bay(0,5,-3.93,6,2.4,.16,ink)
  // Open on the SeaTREK side. One continuous ceiling and tile apron
  // behind the independent piers, with a return to the recessed doors.
  bay(0,.012,-1.7,9.41,.075,4.27,0x6a5a4c,soft)
  for(const side of [-1,1]){
    bay(side*.11,1.19,-3.68,.035,.69,.056,pearl,metal)
  }
  bay(4.56,3.03,-1.76,.18,6.06,4.06,0x343539)
  for(const k of [-1,1])bay(3.79*k,3.04,-3.93,1.64,6.08,.24,0x253743)
  for(let j=0;j<10;j++)bay(0,6.11,.31-j*.41,9.41,.14,.16,0x473126)
  for(const [pier,width] of grillPiers){
    bay(pier,3.09,-.39,width,6.18,1.7,0x8094a3)
    bay(pier,.22,-.39,width+.07,.32,1.9,0x465362)
    bay(pier,9.0,.11,width,5.84,.7,0xbfcad2)
    bay(pier,1.75,.51,width*.88,1.95,.19,0x123358,metal)
    display(pier,1.75,.62,width*.83,1.78,c=>{
      const g=c.createLinearGradient(0,0,0,768)
      g.addColorStop(0,'#79d8ed');g.addColorStop(1,'#042153')
      c.fillStyle=g;c.fillRect(0,0,768,768)
      for(let j=0;j<7;j++) {
        c.fillStyle=['#f1b557','#437d99','#efecda'][j%3]
        const x=375+209*sin(j*4),y=129+j*72
        c.beginPath();c.ellipse(x,y,101,34,-.2,0,PI*2);c.fill()
        c.beginPath();c.moveTo(x+75,y);c.lineTo(x+151,y-59);c.lineTo(x+151,y+25);c.fill()
      }
      c.fillStyle='white';c.font='bold 58px sans-serif';c.textAlign='center';c.fillText('UNDERWATER WORLD',384,707,701)
    })
    const [x,z]=portalPoint(pier*.62,-.49)
    lamp(x,6.13,z)
  }
  function name(c) {
    c.fillStyle='#dfded7';c.fillRect(0,0,768,768)
    c.textAlign='center';c.fillStyle='#102133';c.scale(1,4.7)
    c.font='bold 135px Georgia';c.fillText('SEA GRILL',384,123,715)
  }
  bay(0,7,.47,6.78,1.26,.21,pearl,metal)
  display(0,7,.584,6.72,1.2,name)
  display(0,3.45,-3.71,3.36,.8,name)
  display(0,6.24,.58,3.32,.33,c=>{
    c.fillStyle='white';c.fillRect(0,0,768,768);c.scale(1,8)
    c.fillStyle='#9c3020';c.font='bold 78px sans-serif';c.textAlign='center';c.fillText('R E S T A U R A N T',384,79,730)
  })
  // A white surround frames the blue glass tower above the shop band.
  for(const u of [-3.9,3.9])bay(u,12.57,-1.85,1.62,1.62,4.58,0xd1d7da)
  bay(0,13.21,-1.85,9.42,.45,4.58,0xd1d7da)
  bay(0,12.41,.28,6.2,1.11,.15,0x294e68)
  for(let j=-2;j<=2;j++)bay(1.19*j,12.41,.4,.05,1.17,.09,bronze,metal)
  // The sign stands clear of the blue upper lights. Silver vertical
  // glazing bars remain legible on the oblique approach.
  for(let i=-2;i<=2;i++)bay(1.19*i,9.73,.41,.039,4.1,.053,0xb4bcc2,metal)
  for(const h of [8.32,10.08,11.74])bay(0,h,.44,5.93,.032,.045,0xb4bcc2,metal)
  for(const [pier,w] of grillPiers){
    bay(pier,2.83,.62,w*.91,.13,.3,0x234061,metal)
    for(const h of [.69,2.7])bay(pier,h,.625,w*.87,.064,.07,0x2b4563,metal)
    for(const y of [2.77,5.92,8.94])bay(pier,y,.47,w,.023,.018,0x79838b)
    for(const u of [-.38,.38])bay(pier+u*w,5.13,.478,.048,.048,.032,bronze,metal)
  }
  // Shop window on the return facing the driver beside the link.
  for (const z of [-10.66,-9.65,-8.64]) {
    box(136.2,3.82,z,.32,7.7,1.014,pearl)
    box(136.39,3.82,z,.11,7.42,.983,0x153243)
    box(136.47,3.82,z,.045,7.38,.96,0x6493a4,glass)
    box(136.53,3.8,z-.485,.061,7.4,.04,bronze,metal)
  }
  for(const h of [2.12,3.8,6.18])box(136.54,h,-9.65,.061,.055,3.02,bronze,metal)
  // The return faces the street. The end of the pier used to hide both signs.
  hallFrame(true)
  box(137.38,3.24,-10.04,.16,6.45,3.19,0x223748)
  for(const j of [-1,1])box(137.48,3.24,-10.05+1.55*j,.12,6.48,.16,pearl)
  panel(137.48,4.56,-10.05,2.93,1.19,PI/2,c=>{
    c.fillStyle='#132f48';c.fillRect(0,0,768,768)
    c.fillStyle='#fcf8ed';c.textAlign='center';c.scale(1,2.4)
    c.font='bold 143px Georgia';c.fillText('SeaTREK',384,211,709)
  })
  panel(137.48,3.21,-10.05,2.93,1.21,PI/2,c=>{
    const g=c.createLinearGradient(0,0,768,768)
    g.addColorStop(0,'#3289a8');g.addColorStop(1,'#0a1c45')
    c.fillStyle=g;c.fillRect(0,0,768,768)
    c.fillStyle='#98cfd4';c.beginPath();c.ellipse(189,363,169,53,-.37,0,PI*2);c.fill()
    c.fillStyle='white';c.scale(1,2.3);c.font='bold 68px Georgia'
    c.fillText('AQUARIUM',342,134,400);c.fillText('OF GUAM',366,220,346)
  })
  hallFrame(false)
  // Turn the window grid around the outside of the corner pier.
  box(136.54,3.44,-11.38,1.22,6.93,.36,0xbaa687)
  box(136.82,3.42,-9.95,.62,6.91,2.71,0x1f3951)
  for (const y of [.28,2.52,3.91,5.7]) box(137.16,y,-9.95,.05,.057,2.73,bronze,metal)
  for (const z of [-11.29,-9.95,-8.6]) box(137.16,3.42,z,.05,6.91,.058,bronze,metal)
  for(let j=0;j<2;j++) {
    const x=137.18+1.24*j
    box(x,3.18,-11.22,1.24,6.42,.25,0x234461)
    box(x,3.18,-11.37,.061,6.39,.075,bronze,metal)
    box(x,3.18,-11.41,1.24,.073,.06,bronze,metal)
  }
  // Short return towards the avenue, below the roof of the corner bay.
  box(150,4.34,-4.51,3.53,8.86,4.72,white)
  for(const z of [-5.74,-3.48]) {
    for(const h of [1.89,5.78]) {
      box(151.78,h,z,.075,3.41,2.08,0x263d51)
      box(151.83,h,z,.044,3.35,2.02,0x6095b2,glass)
      box(151.86,h,z,.079,3.44,.05,bronze,metal)
    }
  }
  box(151.93,3.96,-4.59,.51,.43,4.64,white)
  box(151.94,8.23,-4.59,.52,1.63,4.64,pearl)
  panel(152.23,8.23,-4.59,4.41,1.44,PI/2,c=>{
    c.fillStyle='#eeeade';c.fillRect(0,0,768,768)
    c.fillStyle='#135179';c.textAlign='center';c.scale(1,3)
    c.font='bold 94px sans-serif';c.fillText('UNDERWATER',384,114,716);c.fillText('WORLD',384,217)
  })
  // Shaded storefronts along the bend behind the arcade posts.
  for(let j=0;j<3;j++){
    const z=-.68+2.51*j
    box(152.23,1.9,z,.15,3.87,2.52,0x192835)
    box(152.35,1.98,z,.04,3.62,2.45,0x345476,glass)
    for(const t of [-1.19,0,1.19])box(152.39,1.94,z+t,.067,3.79,.055,bronze,metal)
    box(152.47,3.87,z,.83,.21,2.52,ink)
    box(152.8,3.75,z,.047,.042,2.33,white,light)
    box(152.74,5.38,z,.075,1.64,2.31,0x263d4b)
    box(152.8,5.38,z,.02,1.6,2.28,0x58949a,glass)
    for(const y of [4.46,6.31])box(152.8,y,z,.32,.19,2.52,pearl)
    for(let k=0;k<7;k++)box(152.8,7.24+k*.26,z,.27,.118,2.54,wood)
  }
  // Wrap the shop band around the return rather than ending in a
  // blank upstairs panel. Face the projecting blade towards Route 14.
  for(let j=0;j<3;j++){
    const z=-.68+2.51*j
    box(152.94,5.32,z,.21,1.97,2.51,0xe6dfd2)
    box(153.06,5.32,z,.06,1.48,1.97,0x223e52)
    box(153.14,4.55,z,.44,.09,2.05,0x465344)
    for(let n=-2;n<=2;n++)box(153.25,4.73,z+n*.38,.42,.26,.39,n%2?0x577037:0x344925)
    for(let n=0;n<6;n++)box(153.12,7.89,z-1+n*.41,.27,2.6,.12,wood)
  }
  box(153.29,4.52,-2.41,1.26,8.94,4.1,0xe1e4de)
  panel(153.95,5.73,-2.41,3.9,4.6,PI/2,c=>{
    c.fillStyle='#e1e4de';c.fillRect(0,0,768,768)
    c.fillStyle='#125278';c.textAlign='center'
    c.font='bold 98px Georgia';c.fillText('Aquarium',384,355,720)
    c.font='58px Georgia';c.fillText('OF GUAM',384,438)
  })
  panel(153.32,6.15,-4.49,1.19,3.86,PI,c=>{
    c.fillStyle='#326a8c';c.fillRect(0,0,768,768)
    c.fillStyle='white';c.textAlign='center';c.font='bold 118px Georgia'
    for(const [i,s] of ['A','Q','U','A'].entries())c.fillText(s,384,160+i*155)
  })
  // Recessed lower shops turn under the short aquarium bridge.
  for(let j=0;j<2;j++){
    const z=6.25+1.4*j
    box(152.55,1.96,z,.18,3.95,1.4,0x203342)
    box(152.66,1.98,z,.04,3.72,1.34,0x608c97,glass)
    box(152.7,1.98,z-.67,.086,3.91,.064,bronze,metal)
    box(152.75,3.11,z,.14,.073,1.4,bronze,metal)
    box(153.66,4.12,z,2.69,.23,1.4,0x493931)
    lamp(154.47,3.99,z)
  }
  // Low block by the louvres, with the gold lattice above the poster.
  box(132.46, 4.467, -10.97, 7.25, 10.08, 1.167, white)
  for (const y of [1.71, 5.758]) {
    box(133.018, y, -11.582, 2.388, 3.02, 0.09, 0x304554)
    for (const i of [-1, 0, 1]) box(133.018 + i * 1.168, y, -11.66, 0.058, 3.06, 0.071, ink)
    box(133.018, y + 0.43, -11.661, 2.39, 0.046, 0.072, ink)
  }
  panel(133.02,3.74,-11.75,2.94,.86,PI,c=>{
    c.fillStyle='#1b3756'
    c.fillRect(0,0,768,768)
    c.fillStyle='#e8ebdc'
    c.textAlign='center'
    c.scale(1,3.4)
    c.font='bold 146px Georgia'
    c.fillText('SeaTREK',384,164,724)
  })
  box(132.77, 8.72, -11.611, 4.32, 1.624, 0.13, 0xa58b62)
  for (let j = -5; j <= 5; j++) box(132.77 + 0.407 * j, 8.72, -11.753, 0.061, 1.779, 0.18, gold)
  for (let j = -2; j <= 2; j++) box(132.77, 8.72 + 0.384 * j, -11.77, 4.32, 0.055, 0.19, gold)
  panel(132.99, 1.7, -11.733, 2.14, 2.966, PI, (c) => {
    const fill = c.createLinearGradient(0, 0, 0, 768)
    fill.addColorStop(0, '#173552')
    fill.addColorStop(1, '#071628')
    c.fillStyle = fill
    c.fillRect(0, 0, 768, 768)
    c.fillStyle = '#6497ae'
    c.beginPath()
    c.ellipse(389, 341, 224, 98, 0.79, 0, 2 * PI)
    c.fill()
    c.fillStyle = 'white'
    c.font = '35px Georgia'
    c.textAlign = 'center'
    c.fillText('AQUARIUM OF GUAM', 384, 680)
  })
  // Carry the existing lower passage around the return of the hall.
  box(136.84,-.145,-5.42,1.72,.29,8.14,0xbfb3a0,soft)
  box(136.84,3.91,-5.42,1.72,.25,8.14,white)
  box(137.55,1.9,-3.01,.12,3.81,6.12,pearl)
  for(const z of [-3.5,-5.7,-7.9])lamp(136.82,3.76,z)
  hallFrame(true)
  // Continuous floor to the existing lower concourse. A single glazed
  // entrance with fixed sidelights and open centre is set in the recess.
  box(139.97, -0.132, -1.06, 7.99, 0.264, 6.3, 0xbfb3a0, soft)
  box(141.61, 1.914, 2.05, 8.11, 4, 0.17, white)
  box(142.51, 2.11, -1.77, 0.209, 4.348, 7.13, white)
  box(138.88, 3.91, -1.622, 6.89, 0.25, 7.211, white)
  for (const x of [137.26, 138.48, 139.58, 140.69, 141.8]) {
    box(x, 2.623, -4.847, 1.139, 0.463, 0.067, 0x273d4c)
    if (x < 139 || x > 141) box(x, 1.201, -4.821, 1.113, 2.38, 0.046, 0x496170, glass)
  }
  for (const x of [136.49, 139.22, 141.79, 142.41]) box(x, 1.398, -4.91, 0.114, 2.796, 0.172, ink)
  box(137.52, 1.483, -4.93, 1.61, 2.981, 0.391, white)
  box(139.9, 3.444, -5.14, 4.11, 1.232, 0.418, white)
  for (const h of [2.415, 2.872]) box(139.7, h, -4.929, 6.1, 0.092, 0.131, bronze)
  panel(139.9, 3.444, -5.359, 3.95, 1.154, PI, (c) => {
    c.fillStyle = '#f3eee2'
    c.fillRect(0, 0, 768, 768)
    c.fillStyle = '#124565'
    c.beginPath()
    c.ellipse(123, 384, 74, 310, 0, 0, 2 * PI)
    c.fill()
    c.fillStyle = '#90d5d9'
    c.beginPath()
    c.ellipse(121, 403, 59, 148, -0.41, 0, 2 * PI)
    c.fill()
    c.fillStyle = '#124565'
    c.font = 'bold 98px Arial'
    c.fillText('AQUARIUM', 224, 412)
    c.font = 'bold 69px Arial'
    c.fillText('OF GUAM', 278, 573)
  })
  // The mat, apron and concourse meet at one walking height.
  box(140.01,-.17,-7.79,4.74,.34,3.5,0xb5a18b)
  // Short return behind the street doors. Do not obstruct the path to the escalator.
  box(139.34, -0.162, -4.83, 6.58, 0.29, 3.94, 0xb5a18b)
  box(140.49, 0.000, -4.761, 2.49, 0.025, 1.28, 0x29383f)
  for (let j = 0; j < 6; j++) {
    const x = 137.98 + j * 0.856
    box(x, 1.739, 1.83, 0.82, 3.48, 0.155, j === 1 ? 0x2c6575 : 0x194765)
    box(x + 0.408, 1.754, 1.727, 0.034, 3.5, 0.094, bronze)
    for (let k = 0; k < 6; k++)
      orb(
        x + 0.24 * sin(4 * k),
        1.47 + sin(j * 0.53 + 2 * k) * 1.21,
        1.739,
        0.075 + 0.04 * sin(k),
        0.047,
        0.038,
        k % 2 ? 0x57aaa2 : 0x77c6d3,
      )
  }
  box(139.58, 0.511, 0.82, 3.98, 1.013, 0.777, wood, soft)
  box(139.58, 1.042, 0.82, 4.17, 0.101, 0.932, pearl, soft)
  for (let k = -10; k <= 10; k++) box(139.58 + k * 0.19, 0.53, 0.415, 0.128, 0.882, 0.052, 0x9f6b45)
  for (const dx of [-1, 1]) {
    box(139.26 + dx, 1.389, 0.951, 0.649, 0.381, 0.072, ink)
    cyl(139.26 + dx, 1.212, 0.951, 0.071, 0.27, ink)
  }
  for (const x of [138, 140.13]) lamp(x, 3.779, -2.059)
  box(142.355, 1.607, -2.32, 0.211, 3.19, 3.662, 0x795240, soft)
  for (let j = -6; j <= 6; j++) box(142.202, 1.589, -2.38 + j * 0.259, 0.136, 3.16, 0.178, 0x966847, soft)
  panel(142.09, 1.61, -2.38, 2.32, 1.117, -PI / 2, (c) => {
    c.fillStyle = '#09344b'
    c.fillRect(0, 0, 768, 768)
    c.fillStyle = '#e5f2f1'
    c.font = 'bold 77px Arial'
    c.textAlign = 'center'
    c.fillText('AQUARIUM', 384, 359)
    c.font = '43px Arial'
    c.fillText('O F   G U A M', 384, 466)
  })
  for (const x of [137.16, 138.09]) {
    box(x, 0.044, -6.335, 0.452, 0.08, 0.452, 0xab461c)
    put(new T.CylinderGeometry(0.046, 0.188, 0.72, 9), x, 0.435, -6.335, 1, 1, 1, 0xdd5926)
    cyl(x, 0.536, -6.335, 0.113, 0.102, white)
  }
}
