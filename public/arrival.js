import { pickupSideDoor } from './drive-fixtures.js'
import {ocean} from './ocean-plan.js'
import {cafePost} from './rail-plan.js'
import { lobbyEsc, gourmet, thaniDesk } from './hotel-route.js'
import * as T from './three.module.min.js'
const { sin, cos, PI } = Math
const bronze = 0x403832,
  cream = 0xffefdb,
  silver = 0xc0c1bc,
  oak = 0x885033
// 7BPgmxhkBU4 02:12–02:19. Model coordinates in metres, fitted to image
// landmarks. The two banks of mullions span the 1F/2F opening.
export function arrivalHall({
  box,
  part,
  wall,
  rod,
  seat,
  planter,
  panel,
  wood,
  stone,
  metal,
  cloth,
  glow,
  railPane,
  second,
  u,
}) {
  const H = second + 3.8
  const pane = railPane
  const dark = new T.MeshBasicMaterial({
    color: 0x263035,
    transparent: true,
    opacity: 0.21,
    depthWrite: false,
  })
  // The grid faces the shared vehicle court. Its G door opens on
  // the paving directly beneath the open side of the link bridge.
  box(69.29,.002,107.91,18.36,.012,2.15,0x998e7c,stone)
  box(69.29,.01,106.87,18.36,.015,.085,0xddd1b8,stone)
  for(const x of [62.41,65.19,67.97,70.75,73.53,76.31]){
    box(x,.011,107.96,.016,.008,2.02,bronze,metal)
  }
  for(const x of [65.4,73.25]){
    box(x,.421,106.99,.154,.84,.154,bronze,metal)
    box(x,.785,106.99,.158,.084,.158,0xffda9b,glow)
    u.roomLights.add(x,.83,106.99,.78)
  }
  // Keep the side door below its lintel. The apron has daylight
  // between supports above the low stone return (11:10–11).
  for(const [x,w,h] of [[61,6,2.55],[66.55,2.1,4.48]]){
    wall(x,109,w,.34,0x807e74,0,h,stone)
    box(x,h,109,w,.085,.39,0xd2cfc3,stone)
    for(let j=0;j<Math.floor(h/.64);j++){
      box(x,.64*j+.32,108.817,w,.012,.022,0x4d4841,metal)
      for(let k=1;k<w-1;k+=1.3)
        box(x-w/2+k+.5*(j%2),.64*j+.64,108.817,.012,.63,.022,0x4d4841,metal)
    }
  }
  // 10:00–10:05. A single glazed return on the low wall beside the G
  // door. The sightline from the upper walkway passes through the panes.
  const tint=new T.MeshPhongMaterial({transparent:true,opacity:.81,
    shininess:55,depthWrite:false,side:T.DoubleSide})
  for(let i=0;i<6;i++){
    const x=58.5+i
    box(x,4.61,108.66,.98,4.04,.036,0x304c60,tint)
    box(x-.5,4.61,108.63,.049,4.14,.127,bronze,metal)
  }
  for(const h of [2.61,5.24,6.67])box(61,h,108.63,6,.078,.132,bronze,metal)
  box(64.75,4.88,108.64,1.55,.82,.22,0x877f71,stone)
  box(64.75,6.04,108.66,1.42,1.5,.036,0x304c60,tint)
  box(64.75,6.8,108.63,1.52,.08,.132,bronze,metal)
  box(64.75,3.89,108.53,1.7,.115,.46,oak,wood)
  wall(64.75,109,1.5,.34,0x807e74,3.85,.63,stone)
  // Fit the transom beneath the existing lintel, between its stone jambs.
  pickupSideDoor((s,y,q,w,h,d,c,m)=>
    box(64.75+(s-1.92)*.63,y*.86,108.68+(q-4.99),w*.63,h*.86,d,c,m),
    { glass:new T.MeshPhongMaterial({emissive:0x24322c,shininess:55}),
      masonry:stone, metal, lamp:glow, wood:0x78503a })
  for(const x of [64,65.5])wall(x,108.81,.24,.53,0x948874,0,7.47,stone)
  for (let i = 7; i <= 10; i++) {
    const x = 58 + 1.5 * i
    wall(x, 109, 0.12, 0.25, bronze, i === 9 ? 2.8 : 0, i === 9 ? H - 2.8 : H, metal)
    if (i === 10) break
    const start = i === 8 || i === 9 ? 2.81 : 0
    wall(x + 0.75, 109, 1.385, 0.019, 0x88949c, start, H - start, pane)
    wall(x + 0.75, 108.973, 1.385, 0.014, 0x292729, start, H - start, dark)
    if (i < 8) box(x + 0.75, 0.074, 109, 1.4, 0.14, 0.23, bronze, metal)
  }
  for (const h of [2.8, 5.5, H - 0.09])
    box(70.25, h, 109, 5.58, h === 2.8 ? 0.22 : 0.105, 0.24, bronze, metal)
  wall(57.67, 109, 0.69, 0.33, 0xbeab92, 0, H, stone)
  for (const k of [-1, 1]) {
    wall(71.5 + k * 1.302, 109, 0.372, 0.056, 0x95adb7, 0, 2.72, pane)
    wall(71.5 + k * 1.116, 109, 0.06, 0.11, bronze, 0, 2.72, metal)
    rod(71.5 + k * 1.166, 1.24, 108.89, 0.026, 0.82, silver, metal)
  }
  box(71.5, 0.009, 109.28, 2.24, 0.018, 1.8, 0x343333)
  wall(68.71, 108.72, 2.47, 0.48, 0x717276, 0, H, stone)
  for (let j = 0; j < 10; j++) box(68.71, 0.43 * j, 108.473, 2.48, 0.008, 0.01, 0x655d59)
  for (const k of [-1, 0, 1]) wall(68.71 + k * 0.65, 108.471, 0.008, 0.01, 0x696461, 0, 4)
  box(68.71, 1.68, 108.404, 1.29, 1.29, 0.128, 0xc9a16b, metal)
  box(68.71, 1.68, 108.307, 0.99, 0.99, 0.097, 0xe8bd85, metal)
  panel(68.71, 1.68, 108.25, 0.97, 0.97, PI, (c) => {
    const g = c.createLinearGradient(0, 0, 768, 540)
    g.addColorStop(0, '#d3ae78')
    g.addColorStop(0.55, '#f9e0b8')
    g.addColorStop(1, '#cda774')
    c.fillStyle = g
    c.fillRect(0, 0, 768, 768)
    c.fillStyle = '#4b2b18'
    c.textAlign = 'center'
    c.font = 'bold 104px Georgia'
    c.fillText('Dusit Thani', 384, 380)
    c.font = '31px Georgia'
    c.fillText('G U A M   •   R E S O R T', 384, 441)
    c.fillRect(205, 469, 358, 4)
  })
  planter(70.23, 108.37, 0.73)
  for (const x of [59.1, 65.14, 70.02]) {
    const z = x === 70.02 ? 115.79 : 115.11
    wall(x, z, 1.29, 1.31, 0xe2d4c4, 0, H, stone)
    box(x, H - 0.09, z, 1.33, 0.05, 1.35, 0xff9978, glow)
  }
  // Display case behind the upper glass, set back from the circulation strip.
  wall(73.4, 112.82, 0.41, 4.84, 0x453329, second, 3.8, wood)
  for (const k of [-1, 1]) {
    wall(72.98, 112.82 + k * 2.36, 0.51, 0.11, bronze, second, 3.8, metal)
    box(72.956, second + 1.89, 112.82 + k * 2.29, 0.04, 3.72, 0.024, 0xffd896, glow)
    for (let i = 0; i < 3; i++) {
      const z = 112.82 + k * 1.411,
        h = second + 0.67 + i * 0.76
      box(72.98, h, z, 0.5, 0.047, 1.68, oak, wood)
      box(72.965, h - 0.029, z, 0.408, 0.015, 1.62, 0xffce94, glow)
      box(72.996, h + 0.173, z, 0.275, 0.304, 0.428, [0x823a22, 0x493328, 0xce936f][i], cloth)
      part(new T.TorusGeometry(0.1, 0.011, 5, 20, PI), 72.99, h + 0.317, z, 1, 1, 1, bronze, metal, PI / 2)
    }
  }
  wall(72.69, 112.82, 0.014, 4.61, 0x93bcca, second, 3.68, pane)
  panel(72.659, second + 1.63, 112.82, 1.08, 0.33, -PI / 2, (c) => {
    c.fillStyle = '#30251c'
    c.fillRect(0, 0, 768, 768)
    c.fillStyle = '#f0dba7'
    c.font = '135px Georgia'
    c.textAlign = 'center'
    c.scale(1, 3)
    c.fillText('G U C C I', 384, 165)
  })
  for (let j = 0; j < 4; j++) {
    const x = 66.78 + j * 0.85,
      z = 109.79 + 0.23 * cos(j * 2)
    box(x, 0.215, z, 0.714, 0.103, 0.98, bronze, metal)
    box(x, 0.28, z, 0.674, 0.034, 0.95, 0x372c28)
    for (const k of [-1, 1])
      for (const v of [-1, 1]) {
        rod(x + k * 0.291, 0.106, z + v * 0.39, 0.061, 0.14, bronze)
        rod(x + k * 0.323, 0.847, z + v * 0.4, 0.017, 1.143, silver)
      }
    for (const v of [-1, 1])
      part(new T.TorusGeometry(0.323, 0.018, 6, 24, PI), x, 1.417, z + 0.4 * v, 1, 1, 1, silver, metal)
    box(x, 1.74, z, 0.033, 0.03, 0.86, silver, metal)
    rod(x, 1.794, z, 0.04, 0.083, silver)
  }
  // Branching driftwood sculpture on the black plinth opposite the escalator.
  box(61.9, 0.082, 109.82, 0.98, 0.164, 0.54, 0x211c1a, metal)
  function branch(points, radius, c) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    const g = new T.TubeGeometry(path, 20, radius, 8, false),
      p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const t = Math.floor(i / 9) / 20
      const center = path.getPointAt(t)
      const scale = (1 - 0.954 * t) * (0.96 + 0.14 * sin(t * 22 + (i % 9)))
      const v = new T.Vector3().fromBufferAttribute(p, i).sub(center).multiplyScalar(scale).add(center)
      p.setXYZ(i, ...v)
    }
    g.computeVertexNormals()
    part(g, 61.9, 0.11, 109.82, 1, 1, 1, c, wood)
  }
  branch(
    [
      [0, 0, 0],
      [-0.22, 0.62, 0.02],
      [-0.76, 1.29, 0],
      [-0.54, 1.58, 0.09],
      [-0.31, 2.35, 0],
    ],
    0.218,
    0xe0c6a2,
  )
  for (let i = 0; i < 16; i++) {
    const h = 1.52 + sin(i * 4.76) * 0.74,
      d = 0.21 * cos(i * 2.51)
    branch(
      [
        [-0.61, 1.13, 0],
        [-0.37, 1.17 + 0.19 * cos(i), d],
        [0.31, h * 0.748, d * 1.42],
        [0.95 + 0.28 * sin(i * 6.7), h, d],
        [1.72 + 0.61 * cos(i), h + 0.33 * sin(i), d * 1.7],
      ],
      0.074 + 0.048 * cos(i) ** 2,
      i % 3 ? 0xd3b084 : 0xffebc3,
    )
  }
  for (const x of [61.52, 62.64, 65.3, 68.42]) u.roomLights.add(x, 3.54, 110.16, 1.74)
  seat(59.75, 110.44, PI / 2, 0, cream, 0.84)
  seat(69.05, 115.77, -PI / 2, 0, 0xd8bd9f, 2.36)
  seat(71.06, 115.75, PI / 2, 0, 0xd7ad80, 2.35)
  for (let i = 0; i < 2; i++) {
    const x = 69.95 - 0.44 * i,
      h = 0.594 + 0.139 * i
    part(new T.BoxGeometry(0.39, h, 0.269), x, h / 2 + 0.043, 114.26, 1, 1, 1, 0x302d2b, metal)
    for (const k of [-1, 1]) {
      rod(x + k * 0.095, h + 0.165, 114.26, 0.01, 0.25, silver, metal)
      rod(x + k * 0.156, 0.036, 114.26, 0.032, 0.072, bronze)
    }
    box(x, h + 0.29, 114.26, 0.222, 0.032, 0.04, bronze)
    for (let j = -3; j < 4; j++)
      box(x + 0.048 * j, h / 2 + 0.043, 114.401, 0.021, h - 0.064, 0.018, 0x514543, metal)
  }
  for (let i = 0; i < 2; i++) {
    const x = lobbyEsc.x+(i-.5)*3.12
    rod(x, 0.53, (lobbyEsc.foot-.92), 0.045, 0.96, bronze)
    for (let j = 0; j < 12; j++) {
      const a = (PI * j) / 6
      rod(x + 0.144 * cos(a), 0.56, (lobbyEsc.foot-.92) + 0.144 * sin(a), 0.006, 1.02, bronze)
    }
    rod(x, 0.59, (lobbyEsc.foot-.92), 0.091, 0.74, 0xffebbf, glow)
    for (const h of [0.055, 1.08]) rod(x, h, (lobbyEsc.foot-.92), 0.161, 0.027, bronze)
  }
}

// 02:20–02:22, from the foot of the upper stair towards the backlit wall.
// 10:30.16. The relief on the grooved stone has three separate schools.
// First coordinate runs from the dark luggage jamb to the window jamb.
function waveRelief({part,metal,second:y}){
  const paths=[
    [[0,3.09],[.04,3.38],[.1,3.08],[.18,3.22],[.23,2.74],[.29,2.48],[.34,2.58],[.45,1.76],[.52,1.45],[.68,1.84],[.82,1.82]],
    [[0,1.6],[.06,1.53],[.16,2.1],[.22,1.85],[.3,2.09]],
    [[.48,2.46],[.59,2.74],[.7,2.55],[.88,3.07],[1,3.52]]
  ]
  const leaf=new T.SphereGeometry(1,8,5)
  const vertices=leaf.attributes.position
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i)
    vertices.setY(i,vertices.getY(i)*(1+.42*x)+.26*x*x)
  }
  leaf.computeVertexNormals()
  const colors=[0xa19580,0x968572,0xbead92,0xc5b49a,0x857669]
  for(const knots of paths){
    const path=new T.CatmullRomCurve3(knots.map(([t,h])=>new T.Vector3(74.92-9.45*t,h,0)))
    const count=Math.ceil(path.getLength()/.149)
    for(let i=0;i<count;i++)for(let j=0;j<6;j++){
      const id=i*13+j*17
      const t=(i+.49+.31*sin(id*2.4))/count
      const p=path.getPointAt(t),d=path.getTangentAt(t)
      const offset=(j-2.5+.36*sin(id))*.082*(.48+.52*sin(PI*t)**.47)
      part(leaf,p.x-d.y*offset,y+p.y+d.x*offset,144.704+.018*cos(id),
        .068+.019*sin(id*11),.024+.007*sin(id*7),.029,colors[id%5],metal,
        .17*sin(id),.38*cos(id),Math.atan2(d.y,d.x)+.17*sin(id*3))
    }
  }
}

// A continuous bowed guest counter with a recessed plinth and a separate
// credenza against the wall. Worktop heights are independent of the relief.
function receptionCounter({box,wall,part,rod,metal,stone,wood,cloth,glow,second:y,u}){
  const {stations,counterZ,wallZ,curvature}=thaniDesk
  const trim=0x997545, dark=0x372324
  wall(70.2,wallZ,10.06,.18,0xe7e4df,y,3.8,stone)
  for(const X of [65.2,75.15]){
    wall(X,144.62,.205,.48,dark,y,3.8,wood)
    wall(X+(X<70?.109:-.109),144.702,.023,.055,0xdf7654,y+.44,3.31,glow)
  }
  // The visible light lies in the gap above the rear cabinetry.
  box(70.2,y+.85,144.697,9.69,.023,.068,0xe68765,glow)
  function sweep(cx,cz,span,curve,h,height,depth,color,material){
    const shape=new T.Shape()
    for(const side of [-1,1])for(let i=0;i<=32;i++){
      const x=side*span*(.5-i/32),z=curve*x*x+side*depth/2
      if(!i&&side===-1)shape.moveTo(x,-z)
      else shape.lineTo(x,-z)
    }
    shape.closePath()
    const geo=new T.ExtrudeGeometry(shape,{depth:height,steps:1,bevelEnabled:false})
    geo.rotateX(-PI/2)
    part(geo,cx,y+h,cz,1,1,1,color,material)
  }
  sweep(70.2,144.5,9.67,-.005,0,.78,.39,0x512d22,wood)
  sweep(70.2,144.5,9.69,-.005,.78,.048,.436,dark,stone)
  const cx=stations[1],z=counterZ(cx)
  for(const args of [
    [8.61,0,.105,.757,0x291b19,wood],[8.77,.105,.885,.861,0x663627,wood],
    [8.79,.117,.021,.876,trim,metal],[8.78,.947,.014,.875,trim,metal],
    [8.88,.986,.066,.985,0x302825,stone],
  ]){
    const [width,...section]=args
    sweep(cx,z,width,curvature,...section)
  }
  for(let i=-9;i<=9;i++){
    const X=cx+i*.458
    box(X,y+.54,counterZ(X)-.432,.009,.82,.009,dark,wood)
  }
  for(const X of stations){
    const Z=counterZ(X),a=-Math.atan(2*curvature*(X-cx))
    const place=(dx,h,dz,w,H,d,c,m=metal,t=0)=>box(X+dx*cos(a)+dz*sin(a),y+h,Z+dz*cos(a)-dx*sin(a),w,H,d,c,m,a,t)
    // Matte screens face the staff. Small brass-edged shelves face guests.
    for(const k of [-1,1]){
      const dx=k*.76
      place(dx,1.068,.073,.283,.031,.212,bronze)
      place(dx,1.191,.105,.058,.235,.057,bronze)
      place(dx,1.309,.088,.434,.269,.046,0x211e20,metal,-.12)
      place(dx,1.31,.115,.399,.231,.008,0x324452,cloth,-.12)
      place(dx,1.067,.332,.363,.028,.118,0x19181a)
      place(dx-.32,1.06,-.247,.215,.016,.282,0xefe4ca,cloth)
    }
    place(.04,.958,-.604,.614,.04,.29,0xd6bd8f,stone)
    for(const k of [-1,1])place(.04+k*.26,.49,-.677,.021,.927,.024,trim)
    place(.04,.042,-.676,.56,.017,.042,trim)
    place(.034,1.14,-.105,.19,.17,.028,trim)
    place(.034,1.147,-.122,.17,.141,.01,0xf2e1bf,cloth)
    place(.39,1.084,-.34,.104,.063,.157,0x211e1f,metal,.26)
    u.roomLights.add(X,y+3.61,142.06,.66)
  }
  // Warm pin spots over the working edge, no ceiling lamps against the mural.
  for(let i=0;i<8;i++){
    const X=65.82+1.25*i
    rod(X,y+3.77,142.37,.048,.03,bronze)
    rod(X,y+3.748,142.37,.031,.014,0xffedcf,glow)
  }
}

export function receptionHall(kit){
  const {box,wall,part,rod,seat,panel,planter,cushion,plaster,wood,stone,metal,cloth,glow,second:y,u}=kit
  const [x,z]=thaniDesk.console
  // The broad slots run toward the windows. The lights are behind
  // the lower lip, below the structural slab and above the blades.
  const {x0,x1,z0,z1}=thaniDesk.cove
  const cx=(x0+x1)/2, cz=(z0+z1)/2, w=x1-x0, d=z1-z0
  box(cx,y+4.068,cz,w,.043,d,0x4b3934,wood)
  for(const k of [-1,1]){
    box(cx+k*(w/2-.015),y+3.944,cz,.03,.3,d,0xe5d7c9,plaster)
    box(cx,y+3.944,cz+k*(d/2-.015),w-.06,.3,.03,0xe5d7c9,plaster)
    box(cx+k*(w/2-.07),y+3.839,cz,.14,.087,d,0xe9dacb,plaster)
    box(cx+k*(w/2-.09),y+3.892,cz,.042,.022,d,0xff936e,glow)
    box(cx,y+3.839,cz+k*(d/2-.07),w-.28,.087,.14,0xe9dacb,plaster)
    box(cx,y+3.892,cz+k*(d/2-.09),w-.28,.022,.042,0xff936e,glow)
  }
  const pitch=(d-.53)/10
  for(let j=0;j<10;j++){
    const Z=z0+.265+pitch*(j+.5)
    box(cx,y+3.95,Z,w-.46,.163,pitch*.61,0x563626,wood)
    box(cx,y+4.02,Z-pitch/2,w-.46,.042,pitch*.365,0x73655f,metal)
    if(j%3!==0)continue
    for(const X of [cx-1.14,cx+1.14]){
      box(X,y+3.863,Z,.244,.018,.086,0x27201d,metal)
      for(const k of [-1,1])rod(X+k*.059,y+3.85,Z,.028,.014,cream,glow)
      u.roomLights.add(X,y+3.768,Z,.58)
    }
  }
  receptionCounter(kit)
  waveRelief(kit)
  // Cage pendant over the end of the worktop.
  const lampX=72.66,lampZ=143.63
  rod(lampX,y+3.12,lampZ,.009,1.32,bronze)
  rod(lampX,y+2.43,lampZ,.067,.112,0xb39351)
  const bowed=new T.CatmullRomCurve3([[.034,0],[.095,-.142],[.243,-.41],[.251,-.55]].map(([x,y])=>new T.Vector3(x,y,0)))
  const wire=new T.TubeGeometry(bowed,9,.006,4,false)
  for(let i=0;i<26;i++)part(wire,lampX,y+2.39,lampZ,1,1,1,bronze,metal,i*2*PI/26)
  part(new T.TorusGeometry(.251,.01,6,32),lampX,y+1.84,lampZ,1,1,1,bronze,metal,0,PI/2)
  rod(lampX,y+2.06,lampZ,.042,.147,0xffdfae,glow)
  u.roomLights.add(lampX,y+2.03,lampZ,.28)
  planter(66.43,144.4,.69,y+.829,1)
  planter(74.38,144.4,.55,y+.829,1)
  const scale=new T.SphereGeometry(1,12,8)
  // 00:40 shows the gold ornament and white chairs. The reverse
  // (02:30) shows the PC, wing chairs and the staff side on one rug.
  const [X,Z]=thaniDesk.pier
  wall(X,Z,1.62,1.04,0xd6c1af,y,3.8,stone)
  box(X,y+.079,Z,1.64,.153,1.06,bronze,metal)
  box(X,y+3.738,Z,1.69,.037,1.11,0xff986f,glow)
  for (const k of [-1,1]){
    rod(X+k*.736,y+.038,Z+.571,.046,.033,0xffcf8d,glow)
    u.roomLights.add(X+k*.741,y+.25,Z+.562,.41)
  }
  const disc = new T.CylinderGeometry(1,1,1,64)
  part(disc,x,y+.012,Z-.37,2.97,.023,2.73,0x452c27,cloth)
  const petal = new T.SphereGeometry(1,12,6)
  for(let i=0;i<10;i++){
    const a=i*PI/5,px=x+2.31*cos(a),pz=Z-.37+2.13*sin(a)
    for(let j=0;j<9;j++){
      const b=j*2*PI/9+a
      part(petal,px+.22*cos(b),y+.025,pz+.22*sin(b),.259,.002,.128,j%2?0x638989:0x749e9b,cloth,-b)
    }
  }
  // Half-ellipse facing the top of the escalators, with an open
  // operator well and a straight credenza against the pier.
  for(let j=-18;j<=18;j++){
    const a=j*PI/37,dx=1.53*sin(a),dz=-1.16*cos(a)
    const w=Math.hypot(1.53*cos(a),1.16*sin(a))*PI/37
    const angle=-Math.atan2(1.16*sin(a),1.53*cos(a))
    for(const [H,h,d,c,m] of [[.093,.123,.178,bronze,metal],[.514,.794,.17,0x66211d,wood],[.94,.071,.475,0xe5c391,stone]]){
      box(x+dx,y+H,z+dz,w+.023,h,d,c,m,angle)
    }
  }
  box(x,y+.804,z-.574,2.54,.065,.605,0x46281d,wood)
  box(x,y+.437,Z-.699,1.51,.806,.342,0x492d29,wood)
  box(x,y+.87,Z-.699,1.59,.073,.395,0x382320,stone)
  for(const k of [-1,1]){
    const u=x+k*.493
    box(u,y+1.138,z-.786,.462,.287,.049,0x191720,metal,.13*k)
    box(u,y+1.138,z-.757,.436,.25,.013,0x9cabb1,cloth,.13*k)
    rod(u,y+.93,z-.776,.023,.209,bronze)
    box(u,y+.851,z-.452,.376,.023,.124,0x251a19,metal)
    for(const a of [.45,1.04]){
      const X=x+k*1.97*sin(a),Z=z-1.73*cos(a)
      box(X,y+.451,Z,.48,.102,.467,0xfff1d8,cloth,-k*a)
      box(X+.216*k*sin(a),y+.71,Z-.216*cos(a),.481,.56,.076,0xffedd4,cloth,-k*a)
      for(const i of [-.19,.19])for(const j of [-.18,.18])
        rod(X+i*cos(a)-k*j*sin(a),y+.213,Z+j*cos(a)+k*i*sin(a),.022,.394,0x866343)
    }
  }
  // Small ivory elephant on the guest side of the desk.
  const ivory=0xe4d9c0
  const animal=(dx,h,dz,w,H,d,tilt=0)=>part(petal,x+.36+dx,y+.976+h,z-1.11+dz,w,H,d,ivory,stone,0,0,tilt)
  animal(0,.122,0,.132,.098,.073)
  for(const i of [-1,1])for(const j of [-1,1])animal(i*.077,.066,j*.044,.033,.071,.03)
  animal(-.111,.153,0,.066,.08,.07)
  for(const k of [-1,1])animal(-.075,.172,k*.065,.053,.07,.023)
  for(let i=0;i<8;i++)animal(-.141-i*.012,.151-.043*sin(i*.46),0,.019,.025,.017,-.43)
  // Gilded openwork plaques on the counter and credenza.
  for(const [U,V,h] of [[x-.97,z-.89,.98],[x,Z-.708,.91]]){
    box(U,y+h+.026,V,.33,.046,.166,0xd0a151,metal)
    for(let i=0;i<3;i++)
      part(new T.TorusGeometry(.105+.035*i,.014,6,24),U,y+h+.28,V,1,1.37,1,0xe2ac4e,metal,.15)
    for(const k of [-1,1])for(let i=0;i<7;i++){
      const a=i*.41
      part(petal,U+k*.156*sin(a),y+h+.276+.19*cos(a),V,.038,.076,.032,0xffc658,metal,0,0,-k*a*.42)
    }
  }
  // 07:38 from the bench and 10:33 from the stair show opposite
  // faces of the same bay. The print is next to a closed flush door.
  const {wallZ,doorX,bench}=thaniDesk
  const left=doorX-.74, right=doorX+.74
  for(const [a,b] of [[57.39,left],[right,65.17]])
    wall((a+b)/2,wallZ,b-a,.18,cream,y,3.8)
  wall(doorX,wallZ,right-left,.18,cream,y+2.425,1.375)
  wall(doorX,wallZ+.061,1.48,.08,0x39261f,y,2.425,wood)
  for(const k of [-1,1]){
    wall(doorX+k*.362,wallZ-.005,.715,.049,0x71462e,y+.014,2.39,wood)
    box(doorX+k*.076,y+1.065,wallZ-.064,.018,.336,.052,bronze,metal)
  }
  box(doorX,y+2.395,wallZ-.116,.57,.046,.14,0xffdea9,glow)
  u.roomLights.add(doorX,y+2.36,wallZ-.32,.78)
  box(bench[0],y+1.94,wallZ-.13,2.99,1.35,.066,bronze,metal)
  panel(bench[0], y + 1.94, wallZ-.167, 2.91, 1.27, PI, (c) => {
    c.fillStyle = '#e7c398'
    c.fillRect(0, 0, 768, 768)
    for (let i = 0; i < 42; i++) {
      c.fillStyle = ['#573735', '#925040', '#343639', '#ede2c1'][i % 4]
      c.fillRect(i * 19, 230 + 106 * sin(i), 20, 321 * cos(i * 3.25))
    }
  })
  seat(...bench, PI, y, cream, 3.11)
  // Recessed feet below the continuous base, with two shadow gaps.
  for(const k of [-1,0,1]){
    box(bench[0]+k*1.25,y+.075,bench[1],.077,.15,.66,0x342621,wood)
    box(bench[0]+k*1.25,y+.014,bench[1],.08,.028,.67,0x917154,metal)
  }
  for(const k of [-1,1])
    part(cushion,bench[0]+1.18*k,y+.65,bench[1]+.093,.395,.41,.145,
      k<0?0x897257:0x445d61,cloth,k*.38,.12,k*.09)
  for (const z of [130.13, 133.33, 136.5, 142.55]) u.roomLights.add(59.3, y + 3.44, z, 1.24)
  // From the return stair at 10:29 a recess and the bell trolley precede
  // the lit stone backdrop. Keep this bay behind the landing, not in the aisle.
  wall(75.36,144.89,.29,2.17,bronze,y,3.8,wood)
  wall(76.25,144.79,1.53,.2,0xbfa781,y,3.8)
  wall(79.45,144.79,2.29,.2,0xbfa781,y,3.8)
  wall(77.66,144.79,1.31,.2,0xbfa781,y+2.32,1.48)
  for (const X of [77.02,78.3])wall(X,145.33,.09,1.07,0xa5855f,y,2.35)
  box(77.68,y+2.346,145.4,1.26,.16,1.04,0xffda97,glow)
  box(79.52,y+.494,142.63,.86,.988,2.08,0x563323,wood)
  box(79.52,y+1.025,142.63,.95,.067,2.16,0x302c29,stone)
  const arch=new T.TorusGeometry(.497,.023,8,28,PI)
  for(const Z of [143.43,143.96]){
    part(arch,78.14,y+1.38,Z,1,1,1,silver,metal)
    for(const k of [-1,1]){
      rod(78.14+k*.497,y+.79,Z,.023,1.19,silver)
      part(scale,78.14+k*.465,y+.096,Z,.092,.092,.038,bronze,metal)
    }
  }
  box(78.14,y+1.88,143.695,.044,.04,.576,silver,metal)
  box(78.14,y+.226,143.695,1.11,.081,.702,bronze,metal)
  for(const [x,h,c] of [[77.91,.67,0x3a393c],[78.39,.53,0x735348],[78.3,.61,0x232437]]){
    const z=h===.61?143.03:143.69, top=h+(h===.61?.024:.27)
    box(x,y+top-h/2,z,.433,h,.34,c,cloth)
    for(const k of [-1,1])rod(x+k*.073,y+top+.047,z,.012,.1,silver)
    box(x,y+top+.094,z,.16,.023,.026,bronze,metal)
  }
  u.roomLights.add(77.9,y+3.44,143.95,1.47)
  // Low cove turning into the luggage recess and a shaded door reveal.
  box(77.85,y+3.649,144.32,4.84,.248,.73,0xbca580)
  box(77.85,y+3.536,143.93,4.81,.024,.06,0xf18c62,glow)
  box(80.22,y+3.54,142.99,.043,.034,1.94,0xe48d69,glow)
  box(77.66,y+1.151,145.79,1.253,2.302,.091,0x866541,plaster)
  box(77.66,y+.022,145.19,1.29,.043,1.23,0x977453,stone)
  for(const z of [142.22,143.18]){
    box(79.5,y+1.122,z,.36,.126,.58,bronze,wood)
    box(79.51,y+1.193,z,.317,.023,.516,cream,cloth)
  }
  for(const [X,Z,h,c] of [[78.74,142.34,.7,0x9a7778],[78.74,141.85,.59,0x707781]]){
    part(cushion,X,y+h/2+.065,Z,.312,h,.43,c,cloth)
    for(const k of [-1,1]){
      rod(X,y+h+.122,Z+k*.08,.012,.132,silver)
      for(const j of [-1,1])rod(X+j*.104,y+.042,Z+k*.161,.038,.083,bronze)
    }
    box(X,y+h+.19,Z,.033,.036,.183,bronze,metal)
  }
  // A short L instead of a barrier across the counter approach (10:33).
  const {queue,display:[sx,sz]}=thaniDesk
  for(const [i,[X,Z]] of queue.entries()){
    rod(X,y+.025,Z,.155,.05,silver)
    rod(X,y+.084,Z,.062,.077,silver)
    rod(X,y+.478,Z,.021,.899,silver)
    part(scale,X,y+.94,Z,.054,.054,.054,0xaa8956,metal)
    if(!i)continue
    const [a,b]=queue[i-1], dx=a-X,dz=b-Z
    const rope=new T.QuadraticBezierCurve3(new T.Vector3(),new T.Vector3(dx/2,-.49,dz/2),new T.Vector3(dx,0,dz))
    part(new T.TubeGeometry(rope,16,.017,6,false),X,y+.87,Z,1,1,1,0x57182a,cloth)
  }
  // Digital wayfinding panel against the pier faces the waiting lane.
  box(sx,y+.045,sz,.331,.09,.707,bronze,metal)
  box(sx,y+.86,sz,.132,1.68,.619,0x171d21,metal)
  panel(sx+.068,y+1.113,sz,.556,1.068,PI/2,c=>{
    const bg=c.createLinearGradient(0,0,125,768)
    for(const [stop,col] of [[0,'#7db9de'],[.39,'#b4d6df'],[.4,'#327aaa'],[.57,'#5aabab'],[.68,'#ebdec2'],[.77,'#144361'],[1,'#112739']])bg.addColorStop(stop,col)
    c.fillStyle=bg;c.fillRect(0,0,768,768)
    c.fillStyle='#214f50'
    for(let i=0;i<5;i++){
      c.beginPath()
      c.ellipse(54*i,390-i*15,124,52,.2,0,2*PI)
      c.fill()
    }
    c.fillStyle='#fff9de';c.font='50px sans-serif';c.textAlign='center'
    c.fillText('T U M O N   B A Y',384,678)
  })
}

// The balcony recedes over the café. Its two short returns leave the
// green chairs, pendant and display in view from the lower comb.
export function cafeBay({box,part,rod,cushion,metal,stone,wood,cloth,rug,glow,planter,seat,wall,u},e) {
  const y=e.height, {sin,cos,PI}=Math
  for(const [x,z,w,d] of [
    [70,(109+e.near)/2,.13,e.near-109],[e.edge,(e.near+e.far)/2,.13,e.far-e.near],
    [70,(e.far+130.82)/2,.13,130.82-e.far],
    [(70+e.edge)/2,e.near,e.edge-70,.13],[(70+e.edge)/2,e.far,e.edge-70,.13]
  ]){
    // The guard has a dark shoe, close-set silver clips and a fine
    // reflected line under the return. Keep the pendant clear.
    box(x,y-.096,z,w+.047,.172,d+.047,0x282327,metal)
    // Keep the fascia flush with the ceiling over the pendant.
    const depth=x>70 ? .54 : z>e.far ? .73 : 1.134, step=(depth-.056)/5
    if(x===70 && z>e.far)box(x-.072,y-depth+.045,z,.023,.032,d,0xff7756,glow)
    for(let j=0;j<5;j++)box(x,y-.028-step*(j+.5),z,w,step-.006,d,0x855036,wood)
    for(const h of [.056,depth])box(x,y-h,z,w+.028,.069,d+.035,0x42332b,metal)
    for(let i=0;i<Math.floor(d/.62);i++){
      const Z=z-d/2+.317+i*.62
      box(x-.104,y-.088,Z,.025,.166,.049,0xaba59e,metal)
      rod(x-.078,y+.052,Z,.034,.056,0xb7afa3)
    }
  }
  // Pair of low couches and open slatted tea table on the waved rug.
  box(70.55,.016,120.02,2.37,.03,3.39,0x4f5366,rug)
  seat(70.55,118.8,0,0,0x554034,2.03)
  seat(70.55,121.31,PI,0,0x52392e,2.03)
  rod(70.55,.444,120.03,.398,.046,0x554139,wood)
  for(let i=0;i<18;i++){
    const a=i*PI/9
    rod(70.55+.338*sin(a),.222,120.03+.338*cos(a),.018,.422,0x493527,wood)
  }
  box(70.77,.245,122.15,1.557,.486,.618,0xede6da,stone)
  for(let i=0;i<17;i++)box(70.05+.09*i,.246,121.83,.027,.465,.026,0xfff8de,stone)
  planter(70.44,122.15,.65,.49)
  planter(71.06,122.15,.39,.49)
  // Wrap each pier with a low, continuous corner banquette.
  const {x:cx, lampZ:cz, lampY:h, pierZ:pz}=gourmet
  for(const x of gourmet.piers){
    const k=x<cx?1:-1
    wall(x,pz,1.22,1.31,0xd5c6b1,0,3.81,stone)
    for(const side of [0,1]){
      const X=x+(side?1.02:.39)*k,Z=pz-(side?0:1.02)
      const len=side?1.34:2.08,a=side?k*PI/2:PI
      box(X,.118,Z,len-.09,.2,.672,0x3f2922,wood,a)
      part(cushion,X,.318,Z,len,.299,.80,0xe2d2b8,cloth,a)
      const xx=x+(side?.72*k:0),zz=pz-(side?0:.74)
      part(cushion,xx,.59,zz,1.38,.424,.21,0xdfcaae,cloth,a,-.084)
      for(let j=0;j<2;j++){
        const d=(.22+.195*j)*k*(side?-1:1)
        part(cushion,xx+d*cos(a)+.2*sin(a),.628,zz-d*sin(a)+.2*cos(a),
          .4,.385,.168,j?0xc5ac90:0x766554,cloth,a+.21*j,-.29,.115*k)
      }
    }
  }
  wall(cafePost.x,cafePost.z,cafePost.width,cafePost.depth,0xd6c8b8,0,3.81,stone)
  // Aligned with the counter from the entrance. The two side tables
  // sit off the carpet so either aisle leads to the display cases.
  box(cx,.008,cz,2.54,.016,4.79,0x532a20,rug)
  for(const k of [-1,1])box(cx+k*1.22,.017,cz,.026,.003,4.78,0xaf8052,rug)
  const curvedBack=new T.CylinderGeometry(.322,.277,.348,22,1,true,-1.46,2.92)
  for(const [x,z] of gourmet.tables){
    const base=x===cx?.016:0
    rod(x,.38,z,.048,.69,0x432f22)
    rod(x,base+.037,z,.276,.073,0x392921)
    rod(x,.724,z,.486,.054,0x66432a,wood)
    rod(x,.756,z,.492,.038,0xead9c2,stone)
    for(const a of [-PI/2,0,PI/2,PI]){
      const X=x+gourmet.chairOffset*sin(a),Z=z+gourmet.chairOffset*cos(a)
      for(const k of [-1,1])for(const j of [-1,1])
        rod(X+k*.166,base+.207,Z+j*.166,.019,.414,0x39281c,wood)
      part(cushion,X,.438,Z,.533,.132,.503,0x899445,cloth,a)
      part(curvedBack,X,.608,Z,1,1,1,0x8c964e,cloth,a)
      part(curvedBack,X,.78,Z,1.015,.067,1.015,0x696b31,cloth,a)
    }
  }
  // Timber tray with a pale perimeter reveal. Tangent silk shades form one ring.
  box(cx,3.759,cz,3.81,.095,3.1,0x482918,wood)
  for(let j=-4;j<=4;j++)box(cx,3.69,cz+j*.321,3.58,.085,.245,j%2?0x70442e:0x956440,wood)
  for(const k of [-1,1]){
    box(cx+k*1.92,3.667,cz,.128,.27,3.3,0xe1d4be)
    box(cx,3.667,cz+k*1.585,3.74,.27,.123,0xe1d4be)
    box(cx,3.657,cz+k*1.49,3.6,.034,.023,0xffcc8d,glow)
  }
  for(let i=0;i<20;i++){
    const a=i*PI/10,x=cx+1.24*sin(a),z=cz+1.24*cos(a)
    rod(x,h,z,.195,.22,i%3?0xffc678:0xffebbf,glow)
    for(const H of [h-.114,h+.114])rod(x,H,z,.197,.015,0xb68b56)
    if(i%5===0){
      rod(x,(3.73+h)/2,z,.008,3.73-h,0x493326)
      u.roomLights.add(x,h-.11,z,1.24)
    }
  }
  // Shadowed timber return with recessed double doors, seen from the escalator.
  for(let j=0;j<6;j++)wall(82.51,113.44+j*1.75,.53,1.723,0x573b2e,0,3.8,wood)
  for(const k of [-1,1]){
    wall(82.21,cz+k*.58,.086,1.13,0x201d20,0,2.64,wood)
    wall(82.146,cz+k*.13,.047,.044,0xb29671,.87,.66,metal)
    wall(82.15,cz+k*1.2,.204,.087,0x302625,0,2.75,metal)
  }
  wall(82.15,cz,.2,2.49,0x302625,2.64,.116,metal)
  planter(73.65,122.93,.89)
}
