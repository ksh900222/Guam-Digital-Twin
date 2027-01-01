import * as T from './three.module.min.js'
import { hotelSites, parkingPoint, parkingYaw, portals, thaniJoint } from './hotel-sites.js'

// Inland Builders describes a six-storey structure with the ballroom on
// the top storey. The plan follows the inland side of the tower. The
// southern return stops short of the neighbouring hotel's terrace.
// Storey heights, bay spacing and service rooms are visual estimates.
export function parkingPodium({ frame, block, put, pole, car }, { lamp, label, y0 }) {
  const [tx, tz] = hotelSites.thani
  const c = Math.cos(parkingYaw), s = Math.sin(parkingYaw)
  const stone = 0xe4ded1, concrete = 0xbbb9b1, trim = 0xfaf6ec, reveal = 0x6c7072
  const bronze = 0x695848, shadow = 0x343638, glass = 0x355566
  const edge = 32, rear = 11.9, end = 89, south = 162
  const toSouth = d => (tz + d*c - south) / s
  const tail = toSouth(end)
  const footprint = [[edge,rear],[edge,end],[tail,end],[-24,(south-tz-24*s)/c],[-24,rear]]
  // Cut around the occupied lobby. Only the floors above its ceiling
  // extend to the full width of the guest block.
  const lobbySide = 83.61, lobbyEnd = 146.28
  const notch = [
    [(tz + rear*c - lobbyEnd)/s, rear],
    [(lobbySide-tx)*c - (lobbyEnd-tz)*s, (lobbySide-tx)*s + (lobbyEnd-tz)*c],
    [(lobbySide-tx-rear*s)/c, rear],
  ]
  const lower = footprint.concat(notch)
  const levels = [y0, 8.51, 11.74, 14.97, 18.20, 21.43]
  const hall = levels.at(-1), roof = hall + 9.15
  const origin = () => frame(tx, 0, tz, parkingYaw)
  origin()
  // Reuse one slab per distinct footprint. Coordinates in the deck
  // frame are (along facade, distance inland).
  function plate(points) {
    const path = new T.Shape(points.map(([a,d]) => new T.Vector2(a,-d)))
    const geo = new T.ExtrudeGeometry(path, {depth:1, bevelEnabled:false})
    geo.rotateX(-Math.PI/2)
    return (y,h,col) => put(geo,0,y,0,1,h,1,col)
  }
  const full = plate(footprint), cut = plate(lower)
  cut(-1,y0+1.002,0x575655)
  // Continue the service apron past both openings. Keep the old G court
  // and the painted median north of it outside this slab.
  plate([[32,24],[37,24],[42,33],[48,45],[49,61],[42,68],[32,72]])(2, y0-2-.02,0x8d8a80)
  for (const y of levels.slice(1)) (y > thaniJoint.deck ? full : cut)(y-.31,.31,concrete)
  full(hall,roof-hall,stone)
  full(roof,.24,trim)
  // Continuous perimeter, including the diagonal south edge. Each edge
  // runs clockwise so positive local Z points outwards.
  function face([a,d],[b,f]) {
    const [x,z] = parkingPoint(b,f)
    frame(x,0,z,parkingYaw + Math.atan2(f-d,a-b))
    return Math.hypot(b-a,f-d)
  }
  for (let i=0;i<footprint.length;i++) {
    const width = face(footprint[i],footprint[(i+1)%footprint.length])
    const band = (y,h,depth,col) => block(width/2,y,0,width+.03,h,depth,col)
    band(roof+.44,.51,.24,trim)
    if (i===4) continue
    band(hall-.2,.53,.48,trim)
    band(roof-.63,.15,.26,concrete)
    const bays = i === 0 ? 10 : Math.ceil(width/8.3), pitch = i === 0 ? 8 : width/bays
    // Deep open slots between actual floor edges, with recessed rails
    // and a solid stair and service bay at the corners.
    for (let j=0;j<bays;j++) {
      const span = Math.min(pitch, width-j*pitch)
      const x = pitch*j + span/2
      const mouth = i===0 && portals.some(d=>Math.abs(end-d-x)<pitch/2)
      const core = !mouth && (j===0 || j===bays-1 || (i===0 && j===2))
      block(j*pitch+.32,(hall+y0)/2,-.25,.66,hall-y0,.84,stone)
      if (core) {
        block(x,(hall+y0)/2,-.28,span,hall-y0,.61,stone)
        for (const y of levels.slice(1,-1)) {
          block(x,y+1.4,.04,1.21,1.22,.12,reveal)
          for(let k=0;k<5;k++) block(x,y+.97+.21*k,.12,1.21,.052,.17,concrete)
        }
      } else {
        for(const [k,y] of levels.slice(0,-1).entries()) {
          if (!k && mouth) continue
          block(x,y+.34,-.15,span,.68,.32,concrete)
          for (const h of [.76,1.02]) block(x,y+h,-.29,span,.061,.064,reveal)
          for (let u=-2;u<=2;u++) block(x+u*pitch/5,y+.86,-.29,.056,.39,.06,reveal)
        }
      }
      // A single tall convention level, with a shaded foyer along the
      // bridge side. Do not repeat guest-room windows over the garage.
      block(j*pitch+.18,hall+4.45,.12,.36,8.92,.38,trim)
      if (i===0 && j>2 && j<9) {
        block(x,hall+4.41,.07,span-.22,6.42,.22,glass)
        for(let n=1;n<=4;n++) block(x+(n/5-.5)*span,hall+4.41,.22,.073,6.45,.13,bronze)
        for(let n=0;n<4;n++) block(x,hall+1.21+n*2.13,.24,span,.095,.19,bronze)
        block(x,hall+1.05,.51,span,.21,1.33,trim)
      } else {
        for (let k=1;k<=3;k++) block(x+(k/4-.5)*span,hall+4.38,.016,.03,8.4,.046,concrete)
      }
    }
    for (const y of levels.slice(1,-1)) band(y-.17,.32,.36,stone)
  }
  // End walls wrap the existing lobby, without introducing any columns
  // into public rooms or the cross passage below the tower.
  for(let i=4;i<lower.length;i++){
    const width=face(lower[i],lower[(i+1)%lower.length])
    block(width/2,thaniJoint.deck/2,-.16,width+.02,thaniJoint.deck,.32,concrete)
  }
  origin()
  // The first clear aisle is shared with the car path. Hold the column
  // line well behind its turning circle at the ground floor.
  for(let d=19;d<end-2;d+=8) {
    for(const a of [8,24]) {
      if (a<toSouth(d)+1 || (a===8 && d<24)) continue
      const bottom = a===24 && d>32 && d<58 ? levels[1] : y0
      block(a,(bottom+hall)/2,d,.72,hall-bottom,.72,concrete)
      block(a,bottom+.75,d,.78,1.5,.78,0x786a53)
      block(a,bottom+1.45,d,.81,.26,.81,0xa52b32)
      block(a,bottom+1.25,d,.81,.08,.81,trim)
    }
    if (d>28 && d<60) {
      block(20,8.0,d,20,.39,.54,concrete)
      for (const a of [13,21,29]) block(a,7.76,d,1.34,.08,.16,trim,0,lamp)
    }
  }
  // Parking stalls flank the clear aisle. Keep the inner row back
  // from the swept path of the turn and the end of the lobby.
  const colours = [0x8d989e,0xeceeea,0x353844,0xd4d0cb,0x882b27]
  for(const [d,start,count] of [[30,13,7],[45,22,3],[60,13,7]]) {
    for(let n=0;n<=count;n++) {
      const a=start+n*2.6
      block(a,y0+.008,d,.08,.01,4.92,trim)
      if(n===count) continue
      const stop=d===30?-1:1
      block(a+1.3,y0+.072,d+2.13*stop,1.74,.14,.18,concrete)
      if((n+d)%4!==0) car(n%2,a+1.3,y0+.02,d-.09*stop,n%3?Math.PI:0,colours[(n+d)%5])
    }
  }
  // Red level stripe and suspended marker on the lobby parking level.
  const red=0x902533
  block(8.5,6.31,42,.38,4.1,24,red)
  for(const h of [5.66,6.38]) block(8.71,h,42,.065,.107,24,stone)
  for (let j=0;j<6;j++) car(j%2,11.34,y0+.02,32+j*2.69,Math.PI/2,colours[j%5])
  block(19,7.5,37,.14,.48,4.1,red)
  label(19.08,7.5,37,4.08,.46,[['LOBBY  LEVEL',.5,.54]],'#852132','#ffffff')
  for(const d of [34,40,50,56]) {
    block(21,7.67,d,21,.065,.072,red)
    for(const a of [12,18,24,30]) block(a,7.73,d,.046,.21,.11,reveal)
  }
  // A short covered throat precedes the red parking bays. Recess the
  // doors behind the kerb. End the wall before the turn, leaving both
  // pedestrian and vehicle envelopes free at the bend.
  const entry = portals[0]
  block(36,8.34,entry,8.08,.33,8.75,concrete)
  for(const side of [-1,1]){
    const z=entry+side*4.06
    block(30.55,6.22,z,18.9,4.04,.31,side<0?reveal:stone)
    block(30.55,4.39,z-side*.28,18.9,.26,.31,0xe1af35)
    block(30.55,7.69,z-side*.27,18.9,.17,.16,shadow)
    block(36,8.56,z,8,.46,.46,stone)
    for(let j=0;j<5;j++){
      const a=23.3+3.52*j
      if(side>0){
        block(a,5.93,z-.19,2.41,2.95,.1,glass)
        for(const n of [-1,0,1]) block(a+n*1.19,5.93,z-.26,.067,3,.12,bronze)
        block(a,7.04,z-.26,2.4,.07,.12,bronze)
      } else block(a,6.33,z+.19,.18,.46,.08,0xffe3a5,0,lamp)
    }
  }
  for(const a of [32.8,36.1,39.4]) block(a,8.12,entry,.83,.09,.33,trim,0,lamp)
  for(const [i,d] of portals.entries()){
    const jamb = i ? edge : 40
    // Stop control on the concrete jamb, not over the driver's sightline.
    if(!i){
      block(jamb+.15,6.33,d+3.92,.58,4.18,1.18,stone)
      const sign=new T.CylinderGeometry(.46,.46,.05,8)
      sign.rotateZ(Math.PI/2)
      sign.rotateX(Math.PI/8)
      put(sign,jamb+.47,6,d+3.92,1,1,1,0xfcfaf5)
      put(sign,jamb+.51,6,d+3.92,1,.93,.93,0xb22223)
      label(jamb+.54,6,d+3.92,.66,.32,[['STOP',.51,.82]],null,'white')
      block(jamb+1.6,y0+.029,d,.33,.012,5.82,trim)
    }
    block(jamb+.18,y0+3.53,d,.48,.6,4.05,shadow)
    label(jamb+.43,y0+3.53,d,4,.58,[[i?'EXIT    ↑':'P     PARKING    ↑',.52,.54]],'#263334','#fff6dc')
    for(const j of [-1,1]) {
      block(jamb+.24,y0+.6,d+j*3.34,.22,1.2,.19,0xe4b238)
      for(let k=0;k<3;k++) block(jamb+.25,y0+.25+k*.32,d+j*3.34,.24,.13,.21,shadow)
    }
  }
  // Standing seams, vents, recessed plant screens and the narrow roof
  // over the glazed frontage follow the same axes as the floor plates.
  for(let d=17;d<end;d+=4.8) {
    const a=Math.max(-24,toSouth(d))
    block((a+edge)/2,roof+.26,d,edge-a,.04,.084,0xbec2bd)
  }
  block(21,roof+.79,21,13.3,1.08,8,concrete)
  block(21,roof+1.38,21,13.6,.17,8.3,trim)
  for(let j=0;j<4;j++){
    const a=16.6+j*2.9
    block(a,roof+1.84,21,2.35,.8,4.8,0x9b9e96)
    for(const d of [19.8,22.2]){
      put(pole,a,roof+2.26,d,.88,.09,.88,reveal)
    }
  }
  frame(0,y0,0)
}
