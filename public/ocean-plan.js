// Facing the desk (+Z), the sea and the Lobby Lounge are on the right.
// Keep the terrace and the buffet above it independent in plan and height.
export const ocean = {
  returnX:52.91, returnZ:145.88, front:32, glass:37.3, rear:57.35, side:137, far:152.05, entryEnd:144.71, crescent:[56.34,143.59],
  passage:[139.88,141.62], transom:2.44, rug:[44.68,144.47], table:[44.13,145.66], bar:[44.13,150.05], barWidth:7.31,
  barSeats:[[50.71,147.61],[50.71,150.09]],
  // 00:41 / 02:30. One elbow where the lounge meets the lobby glass.
  welcome:[58.89,138.23], deskAngle:.95, pots:[[50.64,137.55],[57.99,132.91]],
  // The glass behind the crescent ends before the palm. Stagger the low
  // window-side return so the aisle opens again at the first blue chairs.
  screens:[[54.12,141.68,145.78],[54.48,137.09,139.08]],
  entryPalms:[[54.58,142.04],[54.94,138.78]], menu:[55.18,141.8],
  // Opposite faces of one freestanding reception island.
  concierge:[65.1,135.9], core:[65.1,136.95], work:[63.62,137.54], wings:[65.1,138.14],
  // 02:24–27, looking towards the terrace. The two stone consoles
  // separate the pale group by the doors from the blue seats on one rug.
  consoles:[[42.48,142.42],[42.48,138.38],[42.48,147.58]], consoleLengths:[2.19,1.94,1.24],
  clubs:[[44.68,139.02],[47.17,139.02],[52.97,138.46]],
  windowTable:[40.05,138.86], urn:[43.29,137.49],
  // Low furniture on either side of the open carpet. Half extents are
  // shared by the model, floor shading and pedestrian clearance.
  stageSeat:[44.74,142.42], drum:[44.37,143.25], keys:[43.29,145.66],
  bay:[40.1,145.23], coffee:[49.88,143.55], bench:[48.65,143.82],
  sofa:[50.46,144.82], club:[50.25,142.43], pouf:[51.58,143.64],
  palms:[[32.84,138.03],[32.84,144.37],[32.84,151.02]],
  outdoor:[139.07,141.9,146.08,149.08],
}
// The shallow bow returns towards the two stone display ends. A bench
// sits against its seaward face. Three chords approximate the bend for feet.
export function bowX(z){
  return 41.79+.69*((z-145.2375)/1.7225)**2
}
const {stageSeat,drum,keys,bay,coffee,bench,sofa,club,pouf,table}=ocean
export const loungeFootprints=[
  ...ocean.screens.map(([x,a,b])=>[[x,(a+b)/2],.077,(b-a)/2]),
  ...ocean.entryPalms.map(p=>[p,.346,.346]),[ocean.menu,.225,.336],
  [table,.64,1.86],[keys,.54,.57],[drum,.305,.305],[stageSeat,.445,.425],
  [bay,.425,1.16],[coffee,.593,.334],[bench,.4,.751],[sofa,1.027,.44],
  [club,.474,.446],[pouf,.394,.398],
  ...[-1,1].map(k=>[[bay[0]-.892,bay[1]+.68*k],.405,.414]),
  ...[-1,0,1].map(k=>[[bowX(145.24+k*1.08)-.245,145.24+k*1.08],.465,.66]),
]
// The footage shows the meeting stiles at rest. Use a proximity swing
// for walking, keeping both leaves clear even on a diagonal approach.
export function terraceAngle(x,z,h) {
  const {glass,passage:[a,b]}=ocean
  const d=Math.hypot(x-glass,Math.max(0,a-z,z-b),Math.max(0,Math.abs(h-1.55)-.82))
  const t=Math.min(1,Math.max(0,(d-1.63)/1.36))
  return Math.PI*.5*(1-t*t*(3-2*t))
}
export function oceanPass(x,z,free,near) {
  const o=ocean
  if(x<=o.front+.32||z>o.far-.34)return false
  if(z<o.side+.35 || near(o.rear,o.side,.61,.64)
    ||o.pots.some(p=>near(...p,.55,.55)))return false
  if(x>o.rear-.35 && z>o.entryEnd-.34)return false
  if(Math.abs(x-o.glass)<.33&&(z<o.passage[0]+.29||z>o.passage[1]-.29))return false
  if(x<o.glass && x>o.glass-(o.passage[1]-o.passage[0])/2-.26 &&
    o.passage.some(jamb=>Math.abs(z-jamb)<.29))return false
  if(x>o.returnX-.34 && z>o.returnZ-.34)return false
  const [bx,bz]=o.bar
  if(near(bx,bz,o.barWidth/2+.26,.72))return false
  if(near(bx+o.barWidth/2-.3,bz+1,.58,.96)||near(bx+.307,o.far-.34,5.01,.65))return false
  if(o.barSeats.some(p=>near(...p,free?.77:1.51,.81)))return false
  if(near(...o.urn,.56,.56)||near(...o.windowTable,1.24,.72))return false
  if(o.consoles.some(([cx,cz],i)=>near(cx,cz,.57,o.consoleLengths[i]/2+.295)))return false
  if(loungeFootprints.some(([[cx,cz],w,d])=>near(cx,cz,w+.27,d+.27)))return false
  if(free)return true
  return !near(bx,bz-.83,3.12,.62)
    && !near(...o.windowTable,1.88,1.39)
    && !o.clubs.some(([x,z])=>near(x,z,1.25,1.28))
    && !o.palms.some(p=>near(...p,.73,.69)) && !o.outdoor.some(t=>near(33.23,t,.92,1.14))
    && !near(36.24,145.88,.84,1.96)
}
export const oceanPath=[
  [68.82,132.21],[68.82,133.28],[62.6,133.28],[62.6,139.57],
  [53.18,140.62],[51.68,141.13],[45.5,140.75],[37.3,140.75],[35.72,140.75]
]
// From check-in, circle the chair pair and follow the uninterrupted
// cross aisle to the blue seats. Keep the landing and both desks clear.
export const hostPath=[[66.23,141.16],[63.25,139.89],[60.77,139.78],[59.26,140.32],[56.86,140.26],[53.07,140.18]]
export const oceanViews=[
  ['lobby-right','프런트에서 오른쪽으로',...oceanPath[0],2.58,-.055,1],
  ['lobby-lounge','로비라운지 입구',...oceanPath[3],1.67,-.072,1,57],
  ['ocean-bar','로비라운지 바와 조명',...oceanPath[4],2.113,-.081,1],
  ['ocean-table','원형 러그와 펜던트',...oceanPath[5],2.18,-.114,1,53],
  ['ocean-glass','바다가 보이는 통로',...oceanPath[6],1.64,-.05,1],
  ['ocean-terrace','바다 테라스에서 로비로',...oceanPath[8],1.85,-.13,1],
  ['lounge-host','라운지 안내대와 업무석',...hostPath[0],.831,-.07,1,46],
  ['lounge-return','라운지 창가에서 프런트로',...hostPath.at(-1),-1.42,-.08,1,62],
]
export const oceanTours=[0,3,4,5,6].map(i=>oceanPath.slice(i)).concat([oceanPath.slice().reverse(),hostPath,hostPath.slice().reverse()])
// Keep earlier place IDs stable. Frame the matched 02:25 view before
// following the centre of the aisle through the terrace doors.
export const seaWalk=[[52.13,140.52],[48.6,140.75],[42.48,140.75],[37.3,140.75],[35.38,140.75]]
export const seaView=['lounge-window','로비라운지 · 파란 좌석과 테라스',...seaWalk[0],1.693,-.05,1,34.4,1.49]
export function oceanLook(x,z,destination) {
  if(destination===seaWalk.at(-1)){
    const t=Math.max(0,Math.min(1,(x-42.5)/9.63))
    return [x-5,140.75+.39*t*t-.61*Math.sin(t*Math.PI)**2,-.05]
  }
  if(destination===hostPath.at(-1)){
    const t=Math.min(1,Math.max(0,(66.23-x)/6.7))
    return [x-4.28-t,z-4.2+4.26*t,-.07]
  }
  if(destination===hostPath[0]){
    const t=Math.min(1,Math.max(0,(x-55)/7))
    return [x+5,z-.76-1.89*t,-.08]
  }
  if(destination===oceanPath[0]){
    if(x<55)return [x+6,140.25,-.055]
    if(x<61.65)return [62.7,139,-.05]
    return z>135?[62.64,133.18,-.056]:[69.92,138.41,-.04]
  }
  if(destination!==oceanPath.at(-1))return
  if(x>63.35)return [61.94,137.4,-.054]
  if(x>57.5)return [52,141.62,-.052]
  if(x>51.5){
    const view=Math.sin(Math.PI*(x-51.5)/6)**2
    return [x-6,141.62+4.77*(57.5-x)/6-4.21*view,-.052]
  }
  const pan=Math.min(1,Math.max(0,(x-43)/6))
  return [x-6,140.74+5.65*pan,-.021]
}
