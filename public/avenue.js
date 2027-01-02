import { cycle, green, amber, offset, signalPeriod, crossingCycle, walkStart, walkEnd, flashEnd } from './motor-lanes.js'
// Details along Pale San Vitores. Distances are relative to the kerb,
// so a bend moves the pole, the suspended lantern and its footing together.
import * as T from './three.module.min.js'
import { north, south, streetSignals, roadSeats, section, station, marquee } from './route14-plan.js'
const { PI, sin, cos } = Math
const bronze = 0x433b37,
  cap = 0x806955,
  dark = 0x242528,
  zinc = 0x8d8983
export function lantern(k, x, y, z, side, slope) {
  const { put, pole, ball, beam, lit } = k
  const post = (h, r, H, col) => put(pole, x, y + h, z, r, H, r, col)
  post(3.62, 0.084, 7.27, bronze)
  post(0.33, 0.194, 0.68, bronze)
  for (const [h, r] of [
    [0.067, 0.27],
    [0.179, 0.235],
    [0.69, 0.194],
    [0.78, 0.147],
    [1.33, 0.106],
    [6.22, 0.103],
    [7.2, 0.112],
  ])
    post(h, r, 0.085, cap)
  put(ball, x, y + 7.32, z, 0.098, 0.133, 0.098, bronze)
  const dir = -side / Math.hypot(1, slope)
  const tip = (d, h) => new T.Vector3(x + d * dir, y + h, z - d * dir * slope)
  let prev = tip(0, 6.24)
  for (let i = 1; i <= 9; i++) {
    const a = (i * PI) / 12
    const next = tip(1.38 * (1 - cos(a)), 6.24 + sin(a) * 0.81)
    beam(prev, next, 0.041, bronze)
    prev = next
  }
  beam(prev, tip(2.356, 6.48), 0.055, bronze)
  for (const [h, r, H, col, m] of [
    [6.45, 0.115, 0.23, bronze],
    [6.31, 0.22, 0.095, cap],
    [6.23, 0.31, 0.088, bronze],
    [6.17, 0.245, 0.048, 0xffedc9, lit],
  ])
    put(pole, ...tip(2.356, h), r, H, r, col, 0, m)
  put(ball, ...tip(2.356, 6.15), 0.21, 0.135, 0.21, 0xffefce, 0, lit)
}

// Encode the intersection's phase and lens in instance colour. One shared
// shader reads the same monotonic clock and cycle as the lane controller.
function signalGlass(k) {
  const mat = new T.MeshBasicMaterial()
  mat.onBeforeCompile = (s) => {
    s.uniforms.driveTime = k.driveTime
    s.fragmentShader =
      'uniform float driveTime;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      float period=vColor.b>.5?${crossingCycle}.:${cycle}.;
      float phase=mod(driveTime+round(vColor.r*${cycle}.),period);
      float lens=phase<${green}.?2.:(phase<${green + amber}.?1.:0.);
      vec3 on=lens==0.?vec3(2.5,.034,.009):lens==1.?vec3(2.5,1.,.012):vec3(.014,1.81,.66);
      if(vColor.b>.5 && abs(abs(vColor.g-.5)-.25)<.1){
        bool walk=phase>=${walkStart}. && phase<${walkEnd}.;
        bool flash=phase>=${walkEnd}. && phase<${flashEnd}. && fract(phase)>.55;
        bool person=vColor.g>.5;
        vec3 symbol=person?vec3(1.85,2.,1.98):vec3(2.4,.09,.008);
        if (person!=walk) discard;
        diffuseColor.rgb=symbol*(flash ? .08:1.);
      }else{
        diffuseColor.rgb=abs(lens-vColor.g*2.)<.2?on:vec3(.017,.022,.024);
      }
      `,
      )
  }
  return mat
}

export function signal(k, r, t, side, pose) {
  const { put, block: B, pole, ball, frame, lit } = k
  k.lenses ??= signalGlass(k)
  const crossing=signalPeriod(r,t)===crossingCycle
  const code=j=>new T.Color(offset(r,t)/cycle,j,crossing?1:0)
  const [x, z] = pose ?? station(r, side * (r.half + 0.5), t)
  const [, y, slope] = section(r, t)
  frame(x, pose?.[2] ?? y, z, (pose?.[3] ?? r.yaw + Math.atan(slope)) + (side > 0 ? PI : 0))
  // One arm over the two approaching lanes. Rear plates face away from traffic.
  put(pole, 0, 3.29, 0, 0.124, 6.68, 0.124, zinc)
  put(pole, 0, 0.41, 0, 0.322, 0.84, 0.322, 0x837e71)
  for (const h of [0.86, 1.28, 5.86, 6.27, 6.57]) put(pole, 0, h, 0, 0.148, 0.07, 0.148, 0x565659)
  // Up-swept galvanised cantilever and amber backs, as seen from the
  // opposite side of the crossing. Signal timing remains shared with cars.
  for (let i = 0; i < 6; i++) {
    const a = i * 1.53,
      b = a + 1.53
    const rise = (d) => 6.06 - 0.009 * (d - 7.5) ** 2
    const dy = rise(b) - rise(a)
    put(
      pole,
      (a + b) / 2,
      (rise(a) + rise(b)) / 2,
      0,
      0.105 - i * 0.008,
      Math.hypot(1.55, dy),
      0.105 - i * 0.008,
      zinc,
      0,
      undefined,
      0,
      PI / 2 + Math.atan2(dy, 1.53),
    )
  }
  for (const d of [3.52, 7.42]) {
    B(d, 5.72, 0, 0.43, 1.14, 0.196, dark)
    B(d, 5.73, -0.111, 0.399, 1.09, 0.074, 0xe0a439)
    B(d, 6.14, 0, 0.079, 0.66, 0.082, zinc)
    for (let j = 0; j < 3; j++) {
      const h = 6.055 - j * 0.333
      put(ball, d, h, -0.119, 0.124, 0.124, 0.049, code(j / 2), 0, k.lenses)
      B(d, h + 0.136, -0.21, 0.315, 0.036, 0.256, 0x181d1d)
    }
  }
  if (crossing) {
    // Roadside repeater and cross-street face on the same housing.
    // Quarter steps in the lens channel encode the hand and walker.
    B(.13,2.63,.22,.57,.63,.57,dark)
    for(const across of [false,true]){
      function panel(u,v,w,h,tint,roll=0,depth=.012){
        B(across ? .43+depth:.13+u,2.63+v,across ? .22-u:.52+depth,
          w,h,.014,tint,across?PI/2:0,tint===dark?k.matte:k.lenses,0,roll)
      }
      panel(0,0,.53,.58,dark,0,0)
      const hand=code(.25), person=code(.75)
      panel(.015,-.063,.18,.16,hand)
      for(let i=0;i<4;i++)panel(-.06+i*.05,.048,.036,.21-.033*Math.abs(i-1),hand)
      panel(-.099,-.04,.047,.147,hand,.55)
      const limb=(x,y,w,h,roll=0)=>panel(x,y,w,h,person,roll,.014)
      limb(.024,.15,.074,.073)
      limb(0,.029,.058,.148,-.21)
      limb(-.058,.05,.033,.119,-.92)
      limb(.057,.047,.033,.119,.95)
      limb(-.057,-.104,.042,.181,-.58)
      limb(.051,-.104,.042,.181,.56)
    }
  } else {
    B(0.13, 2.63, 0.22, 0.514, 0.58, 0.32, dark)
    B(0.13, 2.63, 0.388, 0.425, 0.464, 0.017, 0x191919)
    for (let i = -2; i <= 2; i++)
      B(0.132 + i * 0.044, 2.68, 0.402, 0.029, 0.139 - 0.02 * Math.abs(i), 0.012, 0xff511b, 0, lit)
    B(0.132, 2.563, 0.402, 0.19, 0.103, 0.013, 0xff511b, 0, lit)
  }
  B(0.158, 1.15, 0, 0.153, 0.32, 0.214, 0xe5b143)
}

// The broad crowns are constructed around actual forked branches. Separate
// local frames keep the foliage off the walk at eye level.
export function rainTree(k, x, y, z, H, reach, phase) {
  const wood = k.trees.wood(),
    V = T.Vector3
  const root = new V(x, y - 0.28, z),
    fork = new V(x + 0.22, H * 0.42 + y, z + 0.27)
  wood.limb([root, new V(x - 0.17, y + 1.47, z), fork], 0.45, 0.24, 0.44)
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4 + phase,
      d = reach * (0.56 + 0.36 * sin(3 * i + phase))
    const tip = new V(x + d * cos(a), y + H * (0.74 + 0.15 * sin(i * 5)), z + d * sin(a))
    const mid = fork.clone().lerp(tip, 0.54)
    mid.y -= 0.48
    wood.limb([fork, mid, tip], 0.179, 0.045)
    const end = tip.clone().add(new V(1.27 * sin(a), 0.83, -1.38 * cos(a)))
    wood.fork(mid, end, 0.087, a)
    k.trees.clump(tip.x, tip.y - 0.8, tip.z, reach * 0.86, H * 0.41, a)
    k.trees.clump(end.x, end.y - 0.4, end.z, reach * 0.67, H * 0.34, a + 1)
  }
  k.trees.clump(x, y + 0.79 * H, z, reach * 0.95, H * 0.41, phase)
  wood.finish()
}
export function roadside(scene, k) {
  const { frame, block: B, put, pole, lit, trees, plant, flush, contact } = k
  for (const [r, t] of streetSignals) {
    for (const side of [-1, 1]) signal(k, r, t + side * 3.25, side)
  }
  flush(scene, true)
  // Fit a level local origin at the roadside, with +X pointing inland.
  function verge(r, t, d) {
    const [x, z] = station(r, d, t),
      [, h, m] = section(r, t)
    frame(x, h, z, r.yaw + Math.atan(m))
  }
  for (const [r, t] of [
    [north, -151],
    [north, -145],
    [north, -119],
    [north, -99],
    [north, -65],
    [south, 155],
    [south, 161],
    [south, 175],
    [south, 221],
    [south, 235],
    [south, 243],
    [south, 294],
  ]) {
    verge(r, t, -r.half - (r === south && t < 180 ? 17.5 : 11.2))
    rainTree(k, 0, -0.07, 0, 8.1 + sin(t) * 1.17, r === north ? 5.6 : 7.49, t)
    for (let j = -2; j <= 2; j++)
      trees.clump(2 * sin(j * 3.7), -0.65, j * 2.51, 3.95, 3.21 + cos(t + j), t + j)
  }
  flush(scene, true)
  // Break up the opaque returns beside the coffee terrace and JP tower.
  for (const [t, d] of [
    [-60, 20],
    [-63, 20],
    [-117, 18],
    [-130, 18],
    [-19, -12.99],
    [-36, -13.14],
    [-42, -13.28],
  ]) {
    verge(north, t, d)
    for (let j = -2; j <= 2; j++)
      trees.clump(
        // Keep the seaward hedge inside the narrow strip between
        // the hotel glazing and the pedestrian line at d = -12.
        d < 0 ? -0.16 + 0.13 * sin(t + j) : 0.63 * sin(t + j),
        -0.57,
        j * 1.17,
        d < 0 ? 1.17 : 1.84 + 0.43 * cos(j),
        (d < 0 ? 1.22 : 1.67) + 0.4 * cos(t + j * 3),
        j + t,
      )
    if (d > 0) rainTree(k, 0, -0.31, 0, 7.5 + 0.81 * cos(t), 4.03, t)
    else k.palm(0, 0, 8.6 + 0.6 * sin(t), 0.86, true, -0.27, true)
  }
  flush(scene, true)
  // Continue the verge past the last detailed kerb. Reuse the existing
  // cutout foliage, without new tree skeletons or a larger texture atlas.
  for (const [r, end, dir] of [
    [north, -168, -1],
    [south, 301, 1],
  ]) {
    for (const side of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const t = end + dir * (j * 4.68 - 3.29)
        verge(r, t, side * (18.7 + 1.51 * sin(t)))
        trees.clump(0, -0.87, 0, 5.3 + cos(t), 4.54 + sin(j * 2.3) * 1.71, j)
        trees.clump(-side * 2, -0.88, 1.67, 3.41, 2.66 + cos(j), t)
      }
    }
  }
  flush(scene, true)
  // Reef Hotel side path, lawn, low route lights, painted handrail.
  for (let i = 0; i < 13; i++) {
    const t = -141 + i * 7.6
    verge(north, t, -14.78)
    if (Math.abs(t + 74) < 4 || Math.abs(t + 134) < 6) continue
    B(0, 0.39, 0, 0.185, 0.89, 0.18, bronze)
    for (let j = 0; j < 6; j++) B(0, 0.68 + j * 0.032, 0, 0.19, 0.019, 0.19, 0xffdc9a, 0, lit)
    contact(put, 0, 0, 0, 1, 1)
    if (i % 3 === 0) trees.clump(-1.86, -0.38, 0, 2.47, 1.34, t)
  }
  for (let i = 0; i < 10; i++) {
    const t = -82 + 2 * i
    if (Math.abs(t + 74) < 3) continue
    verge(north, t, -15.4)
    const tilt = -Math.atan((section(north, t + 1)[1] - section(north, t - 1)[1]) / 2)
    B(0, 0.52, 0, 0.074, 1.18, 0.074, 0x276d65)
    for (const h of [0.23, 0.65, 1.06]) B(0, h, 0, 0.066, 0.068, 2.44, 0x388072, 0, undefined, tilt)
  }
  // South of the theatre the road edge is green, with a low bench and a dark open shelter.
  for (const [a, b] of [
    [111, 252],
    [288, 299],
  ]) {
    for (let t = a; t < b; t += 3.72) {
      if (Math.abs(t - 202) < 8.5) continue
      verge(south, t, -16.73)
      B(-1.18, -0.395, 0, 6.28, 0.745, 4.55, 0x7b9b47, 0, k.plaster)
      for (let i = 0; i < 3; i++) {
        const z = (i - 1) * 1.31
        if ((t + z > 177.5 && t + z < 196) || Math.abs(t + z - 218) < 3.6 || (t + z > 112 && t + z < 174)) continue
        trees.clump(-0.22 + sin(t + i) * 0.35, -0.16, z, 1.69, 1.41 + 0.29 * cos(i + t), i + t)
        plant(0.8, -0.12, z, 0.95, 1.03, i + t, i % 2 ? 0x93b43e : 0x57772c)
      }
      if (t > 118 && t < 174) {
        B(-5.63, -0.508, 0, 9.41, 0.918, 4.43, 0x81964e, 0, k.plaster)
        trees.clump(-7.73, -0.09, 0, 2.23, 1.14, t)
      }
      if (t > 225) {
        put(pole, 1.61, 0.43, 0, 0.026, 0.93, 0.026, 0x576951)
        for (const h of [0.16, 0.49, 0.82]) B(1.61, h, 0, 0.018, 0.019, 4.09, 0x56614b)
      }
    }
  }
  // The northbound footage shows a lawn, a light roof and an open
  // roadside face behind the split. Approximate the canopy and its
  // shaded edge without opening a through route into the planting bed.
  verge(south,188,-22.4)
  const roofAngle=PI/6
  put(new T.CylinderGeometry(3.85,3.91,.18,6),0,.006,0,1,1,1,0xb7aa92,0,k.plaster)
  put(new T.CylinderGeometry(.32,4.33,1.59,6),0,3.52,0,1,1,1,0xf4e7c8,0,k.plaster)
  put(new T.CylinderGeometry(4.34,4.34,.135,6),0,2.70,0,1,1,1,0x74634c,0,k.plaster)
  for(let i=0;i<6;i++){
    const a=2*i*roofAngle
    B(3.31*sin(a),1.36,3.31*cos(a),.15,2.72,.15,0x5d4b39,a)
    const b=a+roofAngle
    B(2.87*sin(b),2.55,2.87*cos(b),3.35,.2,.16,0x544833,b)
    k.beam(new T.Vector3(0,4.37,0),new T.Vector3(4.31*sin(a),2.76,4.31*cos(a)),.035,0xb8a988)
  }
  for(const z of [-1.14,1.14]){
    B(3.07,.29,z,.55,.42,2.16,0x9c927f)
    for(let j=-1;j<=1;j++)B(3.07+j*.19,.532,z,.178,.065,2.18,0x76503b)
  }
  for(const [d,t,r,h] of [[2.65,-3.48,.92,.5],[3.52,-3.1,.71,.44],[3.09,3.7,1.14,.53],[4.32,4.46,.88,.42]])
    trees.clump(d,-.08,t,r,h,t)
  for (const t of roadSeats) {
    verge(south, t, -14.01)
    B(0, 0.46, 0, 0.59, 0.128, 2.29, 0x846855, 0, k.plaster)
    for (const z of [-0.82, 0.82]) B(0, 0.193, z, 0.36, 0.46, 0.19, dark)
    contact(put, 0, 0, 0, 1.46, 3.07)
  }
  verge(south, 218, -15.68)
  B(0, -0.174, 0, 4.5, 0.357, 5.44, 0xada89b, 0, k.plaster)
  for (let j = -2; j <= 2; j++) B(0, 0.006, j, 4.46, 0.004, 0.021, 0x574e46)
  // Four open posts, thin perimeter rails and a recessed slatted bench.
  // Preserve the clear opening towards the footpath on the +X side.
  for (const side of [-1, 1]) {
    for (const x of [-1, 1]) {
      B(x, 1.444, side * 2.23, 0.151, 2.88, 0.157, dark)
      B(x, 0.086, side * 2.23, 0.235, 0.162, 0.224, bronze)
      for (const y of [0.22, 2.689]) B(x, y, side * 2.23, 0.182, 0.058, 0.189, zinc)
    }
    for (const y of [0.31, 0.908, 2.602]) {
      B(0, y, side * 2.23, 2.06, 0.092, 0.09, bronze)
      if (side < 0) B(-1, y, 0, 0.091, 0.081, 4.45, bronze)
    }
    B(0, 2.352, side * 2.23, 2.16, 0.394, 0.113, 0x302e2a)
    B(side * 1.083, 2.708, 0, 0.086, 0.189, 4.728, dark)
    B(0, 2.873, side * 2.35, 2.46, 0.131, 0.129, dark)
  }
  for (let j = -2; j <= 2; j++) {
    B(-0.612 + j * 0.118, 0.463, 0, 0.11, 0.071, 4.12, j % 2 ? bronze : 0x5a4435)
    B(0, 2.745, j * 0.921, 2.39, 0.091, 0.089, bronze)
    B(-1.068, 1.38, j * 0.94, 0.031, 2.41, 0.031, 0x5f625a)
  }
  for (const j of [-1, 0, 1]) {
    B(-0.623, 0.255, j * 1.81, 0.526, 0.416, 0.092, dark)
    B(-0.615, 0.398, j * 1.81, 0.631, 0.068, 0.122, bronze)
  }
  B(0, 2.905, 0, 2.62, 0.104, 4.99, 0x252421)
  B(0, 2.966, 0, 2.49, 0.031, 4.858, 0x67704d)
  B(0, 2.684, 0, 0.101, 0.026, 2.67, 0xffe6b9, 0, lit)
  for (let j = -1; j <= 1; j++) {
    plant(-1.6, -0.04, j * 1.395, 0.885, 1.36, j + 7, 0x789542)
    trees.clump(-2.44, -0.19, j * 1.88, 1.99, 1.21, j + 8)
  }
  contact(put, 0, 0.007, 0, 3.9, 5.7)
  // A small hipped-roof kiosk, set back from the turning path.
  verge(south, 151, -18.29)
  put(new T.CylinderGeometry(2.07, 2.07, 2.83, 8), 0, 1.36, 0, 1, 1, 1, 0xc39856, PI / 8, k.plaster)
  B(0, -0.119, 0, 5.44, 0.268, 5.44, 0xb6a595, 0, k.plaster)
  contact(put, 0, 0.02, 0, 6.84, 6.84)
  const apex = new T.Vector3(0, 4.4, 0)
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4
    function panel(d, y, w, h, depth, tint) {
      B(d * sin(a), y, d * cos(a), w, h, depth, tint, a)
    }
    panel(1.952, 1.77, 1.53, 1.48, 0.119, 0x352a20)
    panel(1.973, 0.564, 1.48, 0.776, 0.13, 0xefe5ca)
    panel(2.007, 0.98, 1.67, 0.088, 0.221, 0x725534)
    panel(3.09, 2.694, 2.62, 0.114, 0.136, 0x514335)
    for (let i = 0; i < 14; i++) panel(2.023, 1.15 + i * 0.095, 1.48, 0.073, 0.038, 0x543f35)
    const corner = a + PI / 8
    B(2.09 * sin(corner), 1.34, 2.09 * cos(corner), 0.148, 2.7, 0.15, 0xb8966b, corner)
    for (let i = -3; i <= 3; i++) {
      const u = (1.274 * i) / 3
      k.beam(
        apex,
        new T.Vector3(3.16 * sin(a) + u * cos(a), 2.726, 3.16 * cos(a) - u * sin(a)),
        i === 3 ? 0.048 : 0.021,
        0x736653,
      )
    }
  }
  put(new T.ConeGeometry(3.42, 1.72, 8), 0, 3.54, 0, 1, 1, 1, 0x625f50, PI / 8, k.plaster)
  put(pole, 0, 4.435, 0, 0.086, 0.26, 0.086, bronze)
  // Arched dinner-theatre marquee, compound posts and foot lights.
  const facing = south.yaw + Math.atan(section(south, marquee)[2]) + PI - 0.46
  const [x, z] = station(south, -15.47, marquee),
    h = section(south, marquee)[1]
  frame(x, h, z, facing)
  for (const d of [-1.26, 1.26]) {
    B(d, 2.16, 0, 0.24, 4.42, 0.35, 0xe2bf85)
    for (const y of [0.26, 3.07, 4.22]) B(d, y, 0, 0.37, 0.14, 0.47, 0xe5d2ac)
  }
  for (let i = 0; i < 20; i++) {
    const a = (PI * (i + 0.5)) / 20
    B(
      1.34 * cos(a),
      4.19 + 0.68 * sin(a),
      0,
      0.248,
      0.082,
      0.33,
      0xe8cc8e,
      0,
      k.matte,
      0,
      Math.atan2(-0.68 * cos(a), 1.34 * sin(a)),
    )
  }
  B(0, 3.71, 0, 2.43, 1.1, 0.23, bronze)
  put(new T.CircleGeometry(1, 22, 0, PI), 0, 4.19, 0.123, 1.31, 0.65, 1, bronze)
  B(0, 1.8, 0, 2.31, 2.58, 0.19, 0xf6e5cc)
  B(0, 3.14, 0, 2.66, 0.38, 0.41, dark)
  k.label(
    x + 0.142 * sin(facing),
    h + 4.18,
    z + 0.142 * cos(facing),
    facing,
    2.36,
    0.59,
    'SandCastle',
    '#49332a',
  )
  k.label(
    x + 0.215 * sin(facing),
    h + 3.14,
    z + 0.215 * cos(facing),
    facing,
    2.45,
    0.32,
    'DINNER  THEATER',
    '#261f21',
  )
  for (let j = -10; j <= 10; j++) {
    const a = j * 0.133
    B(
      0.77 * sin(a),
      1.83 + 0.77 * cos(a),
      0.132,
      0.082,
      0.41,
      0.05,
      j % 3 ? 0xa74250 : bronze,
      0,
      undefined,
      0,
      -a,
    )
  }
  B(0, 1.67, 0.14, 0.49, 0.58, 0.07, 0xb22837, 0, undefined, 0, 0.72)
  flush(scene, true)
}
