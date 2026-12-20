// JfYkAyXpAIc, 06:42, 06:51 and 07:36 share one axis through the
// pendant. 08:01–04 shows the same bay from the lift side. Both sofas
// back onto the guard. The gaps and dimensions between groups are inferred.
// Inside faces on G: stone post at 71.21 and the Gourmet fascia at
// 74.92. Span only the clear gap. The rear window is offset to the left.
export const cafePost = {x:71.21, z:123.96, width:.76, depth:.83}
// 10:48–51. The guard behind the low bench is in front of the dark
// bay. Its end returns meet the pots, not the rear window jambs.
export const overlook = {
  bench: [72.89,124.81], potOffset: 1.53,
  left: cafePost.x+cafePost.width/2, right: 74.14, back: 122.88, edge: 124.39,
  returnEnd:123.51,
  panes: [71.36,73.7], pierWidth: .60, jamb: [74.86,124.96],
  pier: [70.19,126.65], displayX: 70.39,
}
export const balcony = {
  columns:[[60,118.62],overlook.pier],
  lowerColumns:[[60,118.62],[60,126.65],[70,126.65],[77.5,126.65]],
  pier:[65.08,125.76], pot:[64.14,125.72],
  jambs:[115.76,123.28],
  piers:[[73.89,115.89],[73.84,121.35],[78.13,115.86]],
  couches:[[74.41,117.52],[74.41,120.38]],
  widths:[2.06,1.88],
  tables:[[75.61,117.52],[75.61,120.38]],
  chairs:[[76.62,116.93],[76.64,118.1],[76.64,119.82],[76.62,120.99]],
  bench:[75.91,116.12],
  lamp:[73.68,119.56],
  slatted:[78.18,116.87],
  palms:[[73.73,117.26],[73.73,120.14],[77.52,116.22]],
}
// 08:05 and 10:38. The tall planter and open lantern sit on opposite
// sides of the stone corner. The through aisle crosses beyond the pier.
export const stairLounge = {
  pier: [71.55,132.09], half: .495,
  pot: [71.29,132.976], lantern: [70.66,131.57],
  jamb: [77.94,131.95], bench: [77.86,133.34],
  sofa: [70.59,129.62], chairs: [[71.57,128.27],[71.55,131.04]],
  table: [71.59,129.67], stools: [[72.32,129.22],[72.325,130.02]],
  rug: [71.395,129.7,2.68,3.77],
}
export function stairLoungeBlocked(x,z,near) {
  const s=stairLounge
  return near(...s.pier,s.half+.23,s.half+.23) ||
    Math.hypot(x-s.pot[0],z-s.pot[1])<.54 || near(...s.lantern,.421,.421) ||
    near(...s.sofa,.72,1.315) || near(...s.table,.59,.93) ||
    s.chairs.some(p=>near(...p,.762,.762)) || s.stools.some(p=>near(...p,.534,.6))
}
export function galleryBlocked(near) {
  const b=balcony
  return near(78.15,(109+b.jambs[0])/2,.37,(b.jambs[0]-109)/2+.24) ||
    near(75.77,115.69,2.44,.3) ||
    b.piers.some(([x,z])=>near(x,z,.68,.69)) ||
    b.couches.some(([x,z],i)=>near(x,z,.66,b.widths[i]/2+.22)) ||
    b.tables.some(([x,z])=>near(x,z,.53,.78)) ||
    b.chairs.some(([x,z])=>near(x,z,.63,.65)) ||
    b.palms.some(([x,z])=>near(x,z,.414,.414)) ||
    near(...b.slatted,.74,.69) || near(...b.bench,1.34,.49) || near(...b.lamp,.46,.46) ||
    near(...b.pier,.74,.74) || near(...b.pot,.57,.56)
}
const ledge=[[60.84,121.88],[60.83,122.84],[60.72,123.63],[60.46,124.92],[60.35,125.93],[60.91,127.32],[62.36,129.97]]
// The camera crosses the existing lift corridor at right angles, along
// the clear side of the tables. This is a model inspection walk.
export const cross=[[79.94,118.63],[78.33,118.83],[77.42,118.96],[76.56,118.96],[75.54,118.96],[74.57,118.96],[74.39,118.96]]
// The edit at 08:03 skips the step to the end of the rug. Walk around
// its outer edge, leaving a clear diagonal between the paired chairs.
const art=[[79.6,118.63],[78.52,119.87],[78.15,120.55],[77.62,121.69],[77.15,122.39],[75.47,122.44]]
const pair=[[77.94,117.77],...art.slice(1)]
const back=art.slice().reverse().concat([[79.96,119.68],[79.96,125.75]])
const hall=[[79.96,125.75],[79.96,123.16],[79.96,119.68],...art]

// 08:05–07. Stop on the apron before the first riser. On return
// the planter should cross the lit corner before the vitrine appears.
export const besideRug=[[74.42,126.94],[74.68,127.56],[75,128.47],[75.15,129.14],
  [75.12,130.45],[74.81,132.02],[74.46,133.15],[74.34,134.09]]
const towardsBench=besideRug.slice(2), fromApron=besideRug.slice().reverse()
const presets=[
  ['seat','벤치에서 본 원형등',ledge,-2.12,-.04,73,1.2],
  ['rise','난간 너머 하행 발판',ledge.slice(1),-1.745,-.394,66,1.97],
  ['rim','두 난간과 고메',[[60.83,122.17],...ledge.slice(1)],-1.89,-.025,72],
  ['end','벤치 끝과 흰 화분',[[60.45,121.84],...ledge.slice(2)],-2.31,-.037,77],
  ['gallery','맞은편 좌석 사이',cross,1.57,-.08,74],
  ['return','맞은편에서 창가로',cross.slice().reverse(),1.72,-.34,77],
  ['art','분홍 벽과 두 좌석',art,2.155,-.13,82,1.56],
  ['pair','난간을 등진 소파',pair,1.50,-.117,62,1.53],
  ['along','러그 끝에서 승강기 쪽',back,-.205,-.149,71,1.57],
  ['hall','승강기에서 소파로',hall,.87,-.063,76],
  ['bench','둥근 벤치와 계단 밑',towardsBench,2.87,-.04,80],
  ['apron','검은 화분과 가방 진열장',fromApron,.39,-.11,76],
]
export const railViews=presets.map(([key,title,route,a,b])=>['rail-'+key,'로비 난간 · '+title,...route[0],a,b,1])
export const railAngles=presets.map(row=>row[5])
export const railEyes=presets.map(row=>row[6]??1.64)
export const railTours=presets.map(row=>row[2])
export function railLook(x,z,last) {
  if(last===ledge.at(-1)){
    const t=Math.min(1,Math.max(0,(z-122.31)/5))
    const a=1.78+1.32*t
    return [x+4*Math.sin(a),z-4*Math.cos(a),-.36+.29*t]
  }
  if(last===cross.at(-1))return [61.55,122.12,-.07-.24*Math.max(0,(76.7-x)/2.51)]
  if(last===cross[0])return [81.7,118.11,-.074]
  // Follow the rug to the far corner, then turn through the two rows.
  // Use a separate aim on the way back to keep the lift doors in sight.
  const ease=t=>Math.min(1,Math.max(0,t))
  const aim=(a,pitch)=>[x-4*Math.sin(a),z-4*Math.cos(a),pitch]
  if(last===towardsBench.at(-1)){
    const t=ease((z-129.4)/4.2)
    return aim(2.87+1.65*t*t,-.04-.24*t)
  }
  if(last===fromApron.at(-1)){
    const t=ease((134.09-z)/6.2)
    return aim(.39-.23*t+.84*t*t,-.11-.07*t)
  }
  if(last===art.at(-1)){
    if(z>119.55 && x>79.2) return aim(.86+.74*ease((125.75-z)/5.8),-.102)
    const pan=ease((119.54-z)/1.8)*ease((79.6-x)/1.52)
    const along=ease((z-119.57)/2.75)
    const inside=ease((77.83-x)/1.95)
    return aim(2.23-.776*pan-.85*along-1.55*inside,-.12-.045*along)
  }
  if(last===back.at(-1)){
    const turn=ease((x-75.47)/2.44)
    const exit=ease((120.77-z)/1.98)
    if(x>79.93)return aim(3.14+.94*ease((z-122.38)/3.25),-.06)
    return aim(-.15+1.68*turn+1.61*exit,-.155+.095*exit)
  }
  return null
}
