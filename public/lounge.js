import {balcony,stairLounge,overlook} from './rail-plan.js'
import * as T from './three.module.min.js'
const { sin, cos, PI } = Math
// Upholstery is modelled in metres. Round the edges in physical rather than
// unit-cube space, then indent the seat without pinching the arm or piping.
export function cushion(w, h, d, r, sag) {
  const geo = new T.BoxGeometry(w, h, d, 18, 12, 16)
  const p = geo.attributes.position,
    q = new T.Vector3(),
    c = q.clone()
  const lim = new T.Vector3(w, h, d).multiplyScalar(0.5).addScalar(-r)
  const low = lim.clone().negate()
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i)
    c.copy(q).clamp(low, lim)
    q.sub(c).normalize().multiplyScalar(r).add(c)
    const a = (q.x * 2) / w,
      b = (q.z * 2) / d,
      t = (q.y * 2) / h
    const tension = (1 - a * a) * (1 - b * b)
    q.y += t * tension * (0.024 - (t > 0 ? sag : 0))
    q.z += b * (1 - t * t) * (0.015 * (1 - a * a) + 0.0025 * sin(42 * a + 3 * t) * Math.pow(Math.abs(a), 6))
    q.x += a * (1 - t * t) * (1 - b * b) * 0.012
    p.setXYZ(i, ...q)
  }
  geo.computeVertexNormals()
  return geo
}

export function loungeSuite({
  frame,
  box,
  part,
  rod,
  wall,
  lettering,
  metal,
  cloth,
  wood,
  stone,
  rug,
  railPane,
  glow,
  leaves,
  u,
  second: y,
}) {
  const ash = 0x281e1b,
    trim = 0x64534a
  const pads = new Map()
  function pad(x, h, z, w, H, d, r, col, a = 0, tilt = 0, sag = 0, roll = 0) {
    const key = [w, H, d, r, sag].join()
    if (!pads.has(key)) pads.set(key, cushion(w, H, d, r, sag))
    part(pads.get(key), x, y + h, z, 1, 1, 1, col, cloth, a, tilt, roll)
  }
  // Welting follows the four curved corners of each seat.
  function piping(w, d, r) {
    const pts = []
    for (let j = 0; j < 4; j++) {
      const a = (j * PI) / 2,
        X = (j === 0 || j === 3 ? 1 : -1) * (w / 2 - r),
        Z = (j < 2 ? 1 : -1) * (d / 2 - r)
      for (let k = 0; k <= 6; k++)
        pts.push(new T.Vector3(X + r * cos(a + (PI * k) / 12), 0, Z + r * sin(a + (PI * k) / 12)))
    }
    return new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 100, 0.0037, 5, true)
  }
  // 07:36. The long seat is continuous, but the backs are individually
  // upholstered, with lower inserts through which the escalator is visible.
  const saddle = 0xc08b5d
  const seam = piping(.792,1.956,.082)
  box(61.51,y+.117,122.249,.823,.218,5.946,ash,wood)
  box(61.5,y+.207,122.25,.881,.048,5.948,trim,wood)
  for(let i=0;i<3;i++){
    const z=120.267+1.982*i
    pad(61.462,.34,z,.797,.237,1.962,.066,saddle,0,0,.037)
    part(seam,61.462,y+.395,z,1,1,1,0x9f7148,cloth)
  }
  const heights=[.73,.93,.93,.705,.923,.923,.742,.822]
  for(const [i,h] of heights.entries()){
    const z=119.65+.744*i
    box(61.965,y+.419,z,.172,.416,.737,0x462e22,wood)
    pad(61.82,(.34+h)/2,z,.732,h-.34,.197,.088,i%3===0?0xcf9460:0xe1ac7a,-PI/2,-.059)
    box(62.062,y+.6,z,.02,.024,.736,trim,metal)
  }
  box(61.63,y+.26,125.355,.911,.457,.276,ash,wood)
  box(61.63,y+.49,125.354,.941,.047,.298,0x633e26,wood)
  function sofa(x, z, a, w, long) {
    const fabric = long ? 0x4a4d2c : 0xb85b32
    function local(dx, dz) {
      return [x + cos(a) * dx + sin(a) * dz, z + cos(a) * dz - sin(a) * dx]
    }
    for (let k of [-1, 1])
      for (let j of [-1, 1]) {
        const [X, Z] = local(k * (w / 2 - 0.091), j * 0.349)
        rod(X, y + 0.12, Z, 0.027, 0.215, ash)
      }
    box(x, y + 0.193, z, w - 0.035, 0.094, 0.834, ash, wood, a)
    let [X, Z] = local(0, -0.373)
    pad(X, 0.562, Z, w, 0.715, 0.232, 0.105, fabric, a, -0.136)
    for (let k of [-1, 1]) {
      ;[X, Z] = local(k * (w / 2 - 0.067), -0.036)
      pad(X, 0.426, Z, 0.143, 0.456, 0.82, 0.067, fabric, a, 0.085)
    }
    ;[X, Z] = local(0, 0.112)
    pad(X, 0.343, Z, w - 0.019, 0.238, 0.736, 0.109, long ? 0x515631 : 0xcd7143, a, 0, 0.049)
    part(piping(w - 0.011, 0.747, 0.114), X, y + 0.375, Z, 1, 1, 1, long ? 0x8b824b : 0xe98d58, cloth, a)
    if (long) {
      for (let k of [-1, 1]) {
        ;[X, Z] = local(0.56 * k, -0.139)
        pad(X, 0.624, Z, 0.401, 0.41, 0.177, 0.085, 0x9a4128, a, -0.27, 0, k * 0.51)
      }
    } else {
      ;[X, Z] = local(0.023, -0.153)
      pad(X, 0.574, Z, 0.581, 0.224, 0.213, 0.097, 0xa34f2f, a, -0.275)
    }
  }
  function seating(s) {
    const [x,z,w,d]=s.rug
    box(x, y + 0.014, z, w, 0.028, d, 0x413433, rug)
    sofa(...s.sofa, PI / 2, s===stairLounge ? 2.14 : 2.27, true)
    sofa(...s.chairs[0], 0.37, 0.922, false)
    sofa(...s.chairs[1], PI - 0.23, 0.982, false)
    const stool = piping(0.603, 0.743, 0.115)
    for (let j = 0; j < 2; j++) {
      const [sx,z] = s.stools[j]
      pad(sx, 0.255, z, 0.606, 0.475, 0.743, 0.122, j ? 0xa0a442 : 0xa4a53f, 0.017 * j, 0, 0.059)
      part(stool, sx, y + 0.391, z, 1, 1, 1, 0xc7bb64, cloth)
    }
    const [tx,tz]=s.table
    box(tx, y + 0.358, tz, 0.722, 0.062, 1.333, ash, wood)
    for (const k of [-1, 1]) {
      box(tx, y + 0.203, tz + k * 0.666, 0.742, 0.373, 0.054, 0xb89067, wood)
      box(tx, y + 0.386, tz + k * 0.534, 0.741, 0.056, 0.345, 0xc99f71, wood)
    }
  }
  seating(stairLounge)
  // The independent group on the window side keeps its longer rug.
  frame(136.10,0,258.94,PI)
  seating({
    rug:[71.364,130.13,2.64,3.87], sofa:[70.56,130.21],
    chairs:[[71.37,128.43],[71.47,132.01]], table:[71.597,130.197],
    stools:[[72.31,129.64],[72.31,130.436]],
  })
  frame(0,0,0)
  const {bench:[bx,bz],panes:[a,b],back,pierWidth,potOffset,displayX:cx}=overlook
  // Illuminated two-shelf vitrine set against the marble pier.
  box(cx, y + 0.414, 127.41, 0.84, 0.828, 0.546, 0xb6ad98, stone)
  box(cx, y + 1.386, 127.18, 0.81, 1.12, 0.05, 0x373330, metal)
  box(cx, y + 1.932, 127.42, 0.85, 0.139, 0.56, 0x61574c, metal)
  lettering(cx, y + 1.936, 127.711, 0.477, 0.085, 0, 'G U C C I')
  for (const k of [-1, 1]) {
    box(cx + k * 0.406, y + 1.35, 127.43, 0.016, 1.017, 0.51, 0x8fb7bc, railPane)
    box(cx + k * 0.406, y + 1.35, 127.692, 0.014, 1.017, 0.017, trim, metal)
  }
  box(cx, y + 1.35, 127.691, 0.802, 1.02, 0.012, 0xaacabd, railPane)
  const handle = new T.TorusGeometry(0.078, 0.009, 6, 20, PI)
  for (let j = 0; j < 2; j++) {
    const H = 0.85 + j * 0.51
    box(cx, y + H, 127.427, 0.854, 0.037, 0.556, j ? 0xc6e6e9 : ash, j ? railPane : wood)
    box(cx, y + H + 0.47, 127.557, 0.489, 0.022, 0.145, 0xffebc7, glow)
    u.roomLights.add(cx, y + H + 0.464, 127.57, 1.16)
    pad(cx, H + 0.137, 127.43, 0.31, 0.224, 0.134, 0.046, j ? 0x7d172a : 0xb0763a, 0.1)
    part(handle, cx, y + H + 0.227, 127.48, 1, 1, 1, ash, wood)
    box(cx, y + H + 0.14, 127.507, 0.047, 0.034, 0.016, 0xc6984f, metal)
  }
  // Vitrine foot and the lit bevel on the exposed side of the pier.
  box(cx,y+.094,127.43,.864,.178,.557,0xb5a387,metal)
  box(cx,y+.773,127.43,.874,.09,.573,0x332822,wood)
  for (let i=-2;i<=2;i++)
    box(cx+i*.053,y+1.94,127.712,.024,.033,.006,0xfff6dd,glow)
  {
    const cornerX=overlook.pier[0]+.71
    box(cornerX+.006,y+.67,127.041,.013,1.29,.074,ash,metal,0,-.055)
    box(cornerX-.039,y+.67,127.09,.073,1.29,.012,ash,metal,0,0,.055)
    for(const k of [-1,1])rod(cx+.551*k,y+.028,127.18,.049,.042,0xffdf95,glow)
    u.roomLights.add(cornerX+.045,y+.125,127.17,.75)
  }
  // At 10:50 the guard crosses the dark reveal below its transom.
  // The gallery behind this wall has its own light-coloured stone face.
  wall(a-pierWidth/2,back+.27,pierWidth,.82,0xc6b5a0,y,3.78,stone)
  box(a-pierWidth/2,y+3.72,back+.27,pierWidth+.05,.045,.89,0xff805b,glow)
  wall((a+b)/2,back-.151,b-a,.062,0xb9ad9d,y,3.79,stone)
  wall((a+b)/2,back-.091,b-a,.05,0x0b1319,y,3.79,metal)
  const paneWidth=(b-a)/4
  for(let j=0;j<=4;j++){
    const X=a+j*paneWidth
    box(X,y+1.77,back-.011,.045,3.54,.075,0x261f1a,metal)
    if(j<4)wall(X+paneWidth/2,back-.047,paneWidth-.038,.016,0x31495b,y+.025,3.51,railPane)
  }
  for(const h of [2.43,3.49])box((a+b)/2,y+h,back,b-a,.071,.071,0x261f1a,metal)
  box((a+b)/2,y+3.65,back+.14,b-a,.268,.59,0xe5ddce)
  wall((b+75.79)/2,overlook.returnEnd-.375,75.79-b,.75,0xb7ab9d,y,3.79,stone)
  box(74.14,y+1.967,123.551,.153,.134,.09,ash,metal)
  box(74.14,y+1.91,123.59,.09,.052,.073,0xffce9b,glow)
  u.roomLights.add(74.14,y+1.90,123.62,.94)
  // Bench legs taper towards a recessed bronze foot. Leave air below
  // the pad so the lower floor reads through the front glass.
  box(bx,y+.389,bz,2.18,.103,.594,ash,wood)
  for (const k of [-1,1]){
    box(bx+k*1.004,y+.20,bz,.149,.386,.586,ash,wood,0,0,-k*.095)
    box(bx+k*.986,y+.022,bz,.138,.044,.55,trim,metal)
  }
  pad(bx,.491,bz,1.38,.125,.543,.052,0x777039,0,0,.021)
  part(piping(1.375,.546,.065),bx,y+.49,bz,1,1,1,0x968354,cloth)
  const pot = new T.CylinderGeometry(.431,.344,.921,4).rotateY(PI / 4)
  const ring = new T.CylinderGeometry(0.381, 0.381, 0.01, 4).rotateY(PI / 4)
  const stem = new T.CylinderGeometry(0.006, 0.013, 1, 6)
  const frond = new T.PlaneGeometry(1, 1, 2, 10)
  const p = frond.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + 0.5,
      a = p.getX(i)
    p.setXYZ(i, a * Math.sin(PI * t) ** 0.64, 0.51 * t - 0.84 * t * t - 0.115 * Math.abs(a), t)
  }
  frond.computeVertexNormals()
  // One fluted tapered planter on the folded guard. Broad low leaves
  // have their own crown beneath the two taller pinnate sprays.
  const [px,pz]=balcony.pot
  const potGeo=new T.CylinderGeometry(.495,.321,1.08,4).rotateY(PI/4)
  part(potGeo,px,y+.58,pz,1,1,1,0xf6f1e8,stone)
  part(ring,px,y+1.124,pz,1.18,1,1.18,0x382720,wood)
  for(const side of [-1,1]){
    for(let j=-8;j<=8;j++){
      const u=j*.021
      const rib=new T.Vector3(.124*side,1.062,u*.61)
      part(stem,px+.289*side,y+.58,pz+u*1.58,1,rib.length(),1,0xfff8e9,stone,
        new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),rib.normalize()))
    }
  }
  for(let j=0;j<16;j++){
    const a=j*2.4
    part(frond,px+.115*sin(a),y+1.105,pz+.115*cos(a),.154,.39,.38+.163*sin(j)**2,
      [0x465c2a,0x57702a,0x2a441d][j%3],leaves,a,-.8-.51*sin(j*7.6),.34*cos(j))
  }
  const leaf=new T.PlaneGeometry(1,1,2,8)
  const v=leaf.attributes.position
  for(let i=0;i<v.count;i++){
    const t=v.getY(i)+.5,a=v.getX(i)
    v.setXYZ(i,a*Math.sin(PI*t)**.62,-.89*t*t-.07*Math.abs(a),t)
  }
  leaf.computeVertexNormals()
  for(const k of [-1,1]){
    const x=px+.105*k,z=pz+.063*k,H=1.976-.179*k
    const dir=new T.Vector3(.082*k,H-1.08,.044*k)
    part(stem,x-dir.x/2,y+H-dir.y/2,z-dir.z/2,1,dir.length(),1,0x647141,wood,
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
    for(let j=0;j<7;j++){
      const a=j*2.39+k, r=.44+.154*cos(j), h=.31+.11*sin(j*5)
      const tip=t=>new T.Vector3(x+sin(a)*r*t,y+H+h*t*(2-1.74*t),z+cos(a)*r*t)
      const rib=new T.TubeGeometry(new T.QuadraticBezierCurve3(tip(0),
        new T.Vector3(x+sin(a)*r*.5,y+H+h,z+cos(a)*r*.5),tip(1)),9,.005,4)
      part(rib,0,0,0,1,1,1,0x57622e,wood)
      for(let m=1;m<=11;m++)for(const s of [-1,1]){
        const t=.12+m*.073,pt=tip(t)
        const l=.095+.111*sin(PI*t)
        part(leaf,...pt.toArray(),.038,l*.89,l,m%3?0x355022:0x53703a,leaves,a+s*(1.21-.78*t),-.35+.84*t,.11*s)
      }
    }
  }
  // Low leaves and separate arching sprays. The palm on the right
  // leans back over the opening, away from the lift jamb.
  for (const side of [-1,1]) {
    const X=bx+potOffset*side, Z=bz-.045
    box(X,y+.051,Z,.49,.102,.49,trim,metal)
    part(pot,X,y+.55,Z,1,1,1,0xf0ede6,stone)
    part(ring,X,y+1.012,Z,1,1,1,0x291c16,wood)
    for(let j=0;j<21;j++){
      const a=j*2.394+side, h=.465+.229*cos(j*.86+side)
      part(frond,X+.086*sin(a),y+1.01,Z+.1*cos(a),.106+.07*sin(j*4)**2,.34,h,
        [0x244522,0x365928,0x556727][j%3],leaves,a,-.96+.38*sin(j*9.23+side),.26*cos(a))
    }
    for(let j=0;j<4;j++){
      const A=2.4*j+side, H=2.19-.207*j+.107*sin(A)
      const top=new T.Vector3(X+.153*sin(A)-.112*side,y+H,Z+.12*cos(A))
      const axis=new T.Vector3(.169*sin(A)-.108*side,H-1,.13*cos(A))
      const stemAt=top.clone().addScaledVector(axis,-.5)
      part(stem,...stemAt.toArray(),1,axis.length(),1,0x525637,wood,
        new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()))
      for(let k=0;k<5;k++){
        const a=A+k*1.257+.27*sin(j+2*k), r=.396+.152*sin(k*7.3+side)
        const lift=.29+.231*sin(1.61*k+j*3.04), tip=.036+.27*cos(k*2.63+side+j)
        const end=new T.Vector3(top.x+r*sin(a),top.y+tip,top.z+r*cos(a))
        const elbow=new T.Vector3(top.x+.38*r*sin(a+.11),top.y+lift,top.z+.38*r*cos(a+.11))
        const branch=new T.QuadraticBezierCurve3(top,elbow,end)
        part(new T.TubeGeometry(branch,8,.004,4),0,0,0,1,1,1,0x526630,wood)
        for(let m=0;m<10;m++)for(const d of [-1,1]){
          const t=.17+.083*m+.011*d, len=.075+.121*sin(t*PI)
          const theta=Math.atan2(branch.getTangent(t).y,.84)
          part(leaf,...branch.getPoint(t).toArray(),.029,len*.7,len,[0x263d19,0x425e23,0x576e2b][(j+k+m)%3],
            leaves,a+d*(1.11-.83*t),.03-theta+.08*sin(k*m),.22*d)
        }
      }
    }
  }
}
