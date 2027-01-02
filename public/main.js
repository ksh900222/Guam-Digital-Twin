import { apron as roadApron, apronGrade, onApproach } from './drive-grid.js'
import { arrivalSample, walkPlacement, onGallery, endZ, galleryPace, onReturn, returnPace, returnStep, stairCoordinates, stairExit, stairTurn } from './drive-arrival.js'
import { arrivalSite } from './arrival-site.js'
import { planPoint, planDistance, bearing, survey, toWorld } from './site-grid.js'
import { compactSurfaces } from './mobile-detail.js'
import { marataFloor, marataViews } from './marata-plan.js'
import {arrivalViews,apron,firstStep} from './beach-arrival-tours.js'
import { shopFloor, shopViews } from './shop-plan.js'
import { avenueViews, corridor, centralLevel } from './route14-plan.js'
import { awaitWalk } from './motor-lanes.js'
import { locations } from './places.js'
import { inPickup, approachArea, approachViews, inGarageLane, vehicleView, sharedView, fromDropoff, inSharedCourt } from './approach-plan.js'
import { lite, safe, offerRetry, switchPhoneMode } from './render-profile.js'
import {oceanViews,oceanTours,seaWalk,seaView} from './ocean-plan.js'
import {besideRug,railViews,railAngles,railTours,railEyes} from './rail-plan.js'
import {boutiqueTours,boutiqueViews,boutiqueAngles} from './boutique-plan.js'
import {forkViews,forkAngles,forkTours} from './palm-junction-plan.js'
import {courtEntryViews,courtEntryAngles,courtEntryTours} from './pond-entry-plan.js'
import {readingViews,readingAngles,readingTours} from './reading-plan.js'
import {spaHallViews,spaHallAngles,spaHallTours} from './spa-plan.js'
import {strandViews,strandAngles,strandTours} from './tideline-plan.js'
import {porchViews,porchAngles,porchTours,entryEye} from './grill-path-plan.js'
import {spanViews,spanAngles,spanTours} from './island-deck-plan.js'
import {canalRoutes,canalAngles} from './canal-plan.js'
import {laneViews,laneTours,laneAngles} from './cross-lane-plan.js'
import {sunViews,sunAngles,sunTours,deckBeachWalk} from './sundeck-plan.js'
import {ochreTours,ochreAngles,ochreViews} from './ochre-plan.js'
import { houseViews, houseTours, houseAngles, houseLane, atGrill } from './house-plan.js'
import { splashViews, splashTours, splashAngles, inCourt as inSplash } from './splash-plan.js'
import {isletAngles,courtWalks,courtShots} from './pool-court-plan.js'
import {gateAngles,gateTours,gateViews} from './beach-gate.js'
import {inSouthWalk,southPath,southWalkAngles,southWalkTours,southAt,bend} from './south-walk-plan.js'
import {inBoulevard,boulevardTours,boulevardAngles} from './boulevard-plan.js'
import {courtTours,courtAngles,inCourt,courtObstacle} from './rotunda-plan.js'
import { streetTours, exitLine, toStreet, curbLine, inStreet, cornerYaw, outside, atCorner } from './street-plan.js'
import { regions } from './regions.js'
import {
  flights,lobbyEsc,receptionTours,stairView,turnView,
  well, wellWalk, southLink, galleryJoin,
  upperWalk, agencyVisit, upperLoop, coffeeWalk, coffeeBack, coffeeRise, sideAisle, courtLoop, shopLine, shopSteps, shopReturn, shopBranch, northClimb, directoryWalk, plazaWalk, deskWalk, deskReturn, deskCross, palmWalk, terraceWalk, fanWalk, proaWalk, fanReturn, shopfrontWalk, shopfrontBack, shopfrontCorner, shopWalk, southTour, aquariumReturn, northWalk, landingWalk, courtWalk, seatsWalk,
  hotelViews as existingViews, toAquariumDoor,fromAquariumDoor,
  windowWalk, returnWalk, counterWalk, spaWalk, poolLobby, lobbyPool, hostWalk,
  diningWalk, aquaAisle, aquaHall, stairUp, stairDown, stairPassage, stairDesk, stairBack, stairDetail,
  drivePoint, linkWalk, liftWalk, loungeWalks, liftShots, liftTours, courtDoorShots, courtDoorTours, screenViews, screenTours, wellViews, wellTours, bayViews, bayTours, hallViews, hallTours, reefViews, reefTours, voidViews, voidTours, trenchViews, trenchTours, coffeeCornerViews, coffeeCornerTours, cafePassViews, cafePassTours, atriumPace, liftExit, liftReturn, crossWalk, southWalk, sideWalk,
  advanceFloor,
  hotelLook,
} from './hotel-route.js'
import { insideViews, gardenViews, hyattViews, hyattLook, onSite, underArch, deck as riverDeck } from './hyatt-plan.js'
import { gardenLights } from './light.js'
import { lightThroughClouds } from './daylight.js'
import * as site from './layout.js'
import { optics } from './optics.js'
import * as T from './three.module.min.js'
import { solar } from './solar.js'
import { shore, coast } from './shore.js'
import { resorts, animateResort } from './resorts.js'
const $ = (id) => document.getElementById(id)
const canvas = $('world'),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(64, 1, 0.18, 6200)
camera.layers.enable(1)
const clamp = T.MathUtils.clamp
// A discarded tab cannot recover in script. For a live page that lost
// its graphics context, offer a fresh launch before any assets are decoded.
let lost = false
function fail() {
  offerRetry(lost ? '그래픽 연결이 끊겼습니다.' : '장면을 불러오지 못했습니다. 인터넷 연결과 WebGL 2 지원을 확인해 주세요.')
}
canvas.addEventListener('webglcontextlost', () => {
  lost = true
  fail()
})
window.addEventListener('error', fail)
window.addEventListener('unhandledrejection', fail)
// Geometry is multisampled in the HDR target below. The canvas only
// receives a full-screen colour pass with depth testing disabled.
// The orthographic study plan draws directly to the canvas. It needs
// depth testing there so the route is visible below the roof cut.
const studyMode = new URLSearchParams(location.search).get('study') === '1'
const renderer = new T.WebGLRenderer({ canvas, antialias: false, depth: studyMode, powerPreference: 'high-performance' })
canvas.addEventListener('webglcontextrestored', () => {
  lost = false
  renderer.shadowMap.needsUpdate = !safe
})
renderer.shadowMap.enabled = !safe
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false
const hemi = new T.HemisphereLight(0xdbefff, 0xffeac9, 1.65)
const sun = new T.DirectionalLight(0xfff4df, 2.82)
sun.castShadow = !safe
Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 68, bottom: -68, near: 1, far: 380 })
sun.shadow.mapSize.setScalar(lite ? 2048 : 4096)
sun.shadow.bias = -0.000024
sun.shadow.normalBias = 0.017
scene.add(sun, sun.target, hemi)
scene.fog = new T.FogExp2(0xc3ddee, 0.00042)
const { u, bake, dome } = await shore(scene)
const gl = renderer.getContext()
// Half-float color attachments do not require multisampling. Match the
// color and depth sample counts, allowing a single-sample HDR framebuffer.
const hdr = !safe && (
  renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'))
const supported = (format) =>
  Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES) || [])
const depthSamples = supported(gl.DEPTH_COMPONENT24)
const colorSamples = supported(hdr ? gl.RGBA16F : gl.SRGB8_ALPHA8)
u.samples = lite ? 0 : Math.max(0, ...colorSamples.filter((n) => n <= 4 && depthSamples.includes(n)))
canvas.dataset.samples = String(u.samples)
u.bufferFormat = hdr
  ? { type: T.HalfFloatType, colorSpace: T.LinearSRGBColorSpace }
  : { type: T.UnsignedByteType, colorSpace: T.SRGBColorSpace }
canvas.dataset.hdr = String(hdr)
canvas.dataset.lite = String(lite)
canvas.dataset.safe = String(safe)
const grounds = await resorts(scene, u)
if (lite) compactSurfaces(scene)
await gardenLights(scene, u, site.bridges, gl.getParameter(gl.MAX_3D_TEXTURE_SIZE))
lightThroughClouds(scene, u)
camera.layers.enable(2)
const draw = optics(renderer, scene, camera, u)
const stream = (u.stream = regions(scene, renderer, u, grounds))
const entranceSite = await arrivalSite({scene,grounds,renderer})
// Keep the assembled geometry addressable independently for survey
// raycasts. All views, including the plan, always include this layer.
entranceSite.site.traverse(o=>{if(o.isMesh)o.layers.set(4)})
camera.layers.enable(4)
// The same entrance is present from the initial beach view onwards.
// Ground walkers use the filmed pavement. The stair carries its own
// local axes until the landing, independently of the selected tour.
let onStair=false
function placement(){
  if(!riding && (onStair || onGallery(x,z,level))){
    const p=walkPlacement(x,z,level)
    const base=entranceSite.floor+4.33
    return {...p,height:base+p.rise}
  }
  const site=survey(x,z)
  const grade=level===0 ? apronGrade(...site) : undefined
  if(grade!==undefined)return {site,turn:0,height:entranceSite.floor-roadApron.rise*grade}
  if(!onApproach(x,z,level))return {site,turn:0,height:grounds.height(x,z,level)}
  // Ease the 14 cm apron curb over the last half metre of the approach.
  const [u,v]=stairCoordinates(x,z)
  const curb=.14*T.MathUtils.smoothstep(v,well.foot-.56,well.foot)*
    (1-T.MathUtils.smoothstep(v,well.foot,well.foot+.3))*
    (1-T.MathUtils.smoothstep(Math.abs(u-firstStep[0]),.75,1.2))
  return {site,turn:0,height:entranceSite.floor+curb}
}
function walkTarget(target){
  if(target===firstStep && !level && !onStair)return stairExit(firstStep[0],well.foot+.08)
  if(target===apron && onStair)return [firstStep[0],well.foot-.08]
  return target
}
function streetPass(a,b){
  if(courtObstacle(a,b))return false
  const [u,v]=stairCoordinates(a,b)
  if(v>=well.foot && v<=well.head && u>well.left-.14 && u<well.right+.14)
    return v<well.foot+.18 && u>=well.left+.26 && u<=well.right-.26
  return entranceSite.barriers.clear(a,b)
}
let specialFov = 0,
  x,
  z,
  yaw,
  pitch,
  auto = 0,
  phase = 0,
  sound,
  ctx,
  time = 0
const sky = solar({ u, sun, hemi, scene, renderer, bake }, (dir) => {
  quiet()
  walk(0)
  // Preserve elevated observation points when looking towards a light.
  yaw = Math.atan2(-dir.x, -dir.z)
  pitch = clamp(Math.asin(dir.y), -1.56, 1.56)
})
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.fov = specialFov || +$('fov').value
  camera.updateProjectionMatrix()
  const quality = +$('quality').value
  const area = innerWidth * innerHeight
  const ratio = safe ? Math.min(1, Math.sqrt(300000 / area)) : lite
    ? Math.min(1.6 * quality, Math.sqrt(Math.min(1200000, 720000 * quality ** 2) / area))
    : Math.min(devicePixelRatio * 1.15, Math.sqrt((u.bays ? 2073600 : 1950000) / area)) * quality
  // Resize in one operation. Avoid a transient portrait-sized allocation
  // at the new pixel ratio when the screen rotates.
  renderer.setDrawingBufferSize(innerWidth, innerHeight, ratio)
}
resize()
window.onresize = $('quality').onchange = resize
$('fov').oninput = () => {
  specialFov = 0
  resize()
}
$('trace').onchange = () => (u.rt.value = +$('trace').checked)
const keys = new Set()
function close() {
  for (const s of document.querySelectorAll('section')) s.hidden = true
}
function quiet() {
  close()
  $('hint').style.opacity = 0
}
for (const [btn, menu] of [
  ['settings', 'options'],
  ['place', 'places'],
  ['time', 'hours'],
]) {
  $(btn).onclick = () => {
    let open = $(menu).hidden
    quiet()
    $(menu).hidden = !open
  }
}
// Routes start on the sand or on the deck. Looking around never changes the route.
const dbStairs = site.dbAccess.slice(0, 3)
const swims = {
  45: site.beachSwim,
  46: site.thaniSwim,
  63: site.infinitySwim,
  69: site.coveSwim,
  70: site.islandSwim,
  71: site.channelSwim,
  72: site.channelSwim,
}
const hotelViews = existingViews.concat(hyattViews,avenueViews,arrivalViews,insideViews,gardenViews,shopViews,marataViews,[sharedView,vehicleView])
const hotelStart = 73
const hyattStart = hotelStart + existingViews.length
const avenueStart=hyattStart+hyattViews.length
const approachStart = hotelStart + hotelViews.indexOf(approachViews[0])
const wellStart=hotelStart+hotelViews.findIndex(v=>v[0]===wellViews[0][0])
const bayStart=hotelStart+hotelViews.findIndex(v=>v[0]===bayViews[0][0])
const hallStart=hotelStart+hotelViews.findIndex(v=>v[0]===hallViews[0][0])
const reefStart=hotelStart+hotelViews.findIndex(v=>v[0]===reefViews[0][0])
const oceanStart=hotelStart+hotelViews.indexOf(oceanViews[0])
const seaPlace=hotelStart+hotelViews.indexOf(seaView)
const shopStart=hotelStart+hotelViews.findIndex(([key])=>key==='lounge-shops')
const cafePassStart=hotelStart+hotelViews.indexOf(cafePassViews[0])
const coffeeCornerStart=hotelStart+hotelViews.indexOf(coffeeCornerViews[0])
const trenchStart=hotelStart+hotelViews.indexOf(trenchViews[0])
const voidStart=hotelStart+hotelViews.findIndex(v=>v[0]===voidViews[0][0])
const screenStart=hotelStart+hotelViews.findIndex(v=>v[0]===screenViews[0][0])
const courtDoorStart=hotelStart+hotelViews.findIndex(v=>v[0]===courtDoorShots[0][0])
const laneStart=hotelStart+hotelViews.indexOf(laneViews[0])
const canalStart=laneStart+laneViews.length
const canalTours=canalRoutes(poolLobby,lobbyPool)
const strandStart=hotelStart+hotelViews.indexOf(strandViews[0])
const spanStart=hotelStart+hotelViews.indexOf(spanViews[0])
const forkStart=hotelStart+hotelViews.indexOf(forkViews[0])
const courtEntryStart=hotelStart+hotelViews.indexOf(courtEntryViews[0])
const readingStart=hotelStart+hotelViews.indexOf(readingViews[0])
const railStart=hotelStart+hotelViews.indexOf(railViews[0])
const boutiqueStart=hotelStart+hotelViews.indexOf(boutiqueViews[0])
const spaHallStart=hotelStart+hotelViews.indexOf(spaHallViews[0])
const porchStart=hotelStart+hotelViews.indexOf(porchViews[0])
const sunStart=hotelStart+hotelViews.indexOf(sunViews[0])
const ochreStart=hotelStart+hotelViews.indexOf(ochreViews[0])
const houseStart = hotelStart + hotelViews.indexOf(houseViews[0])
const playStart = hotelStart + hotelViews.indexOf(splashViews[0])
const isletStart = hotelStart + hotelViews.indexOf(courtShots[0])
const gateStart = hotelStart + hotelViews.indexOf(gateViews[0])
locations($('places'), hotelViews, hotelStart)
const arrivalStart=avenueStart+avenueViews.length
const insideStart=arrivalStart+arrivalViews.length
const gardenStart=insideStart+insideViews.length
const roadShopStart=gardenStart+gardenViews.length
const marataStart=roadShopStart+shopViews.length
const driveStart=hotelStart+hotelViews.indexOf(vehicleView)
const sharedStart=hotelStart+hotelViews.indexOf(sharedView)
const tours = {
  [sharedStart]: sharedView[7],
  [driveStart]: vehicleView[7],
  ...Object.fromEntries(marataViews.map((v,i)=>[marataStart+i,v[7]])),
  ...Object.fromEntries(shopViews.map((v,i)=>[roadShopStart+i,v[7]])),
  ...Object.fromEntries(arrivalViews.map((v,i)=>[arrivalStart+i,v[7]])),
  ...Object.fromEntries(insideViews.map((v,i)=>[insideStart+i,v[7]])),
  ...Object.fromEntries(gardenViews.map((v,i)=>[gardenStart+i,v[7]])),
  ...Object.fromEntries(approachViews.map((v,i)=>[approachStart+i,v[7]])),
  ...Object.fromEntries(avenueViews.map((v,i)=>[avenueStart+i,v[7]])),
  ...Object.fromEntries(hyattViews.map((v,i)=>[hyattStart+i,v[7]])),
  73: spaWalk,
  127: poolLobby,
  131: hostWalk,
  132: counterWalk,
  133: counterWalk.slice().reverse(),
  138: stairUp,
  139: stairDown,
  140: stairDesk,
  510: stairDetail,
  511: receptionTours[0], 512: receptionTours[1], 513: receptionTours[2],
  141: stairPassage,
  135: windowWalk,
  136: returnWalk,
  137: [[61.33,137.26],[62.36,136.2], ...returnWalk.slice().reverse()],
  134: [[61.27,118.7],[60.79,118.85],[60.79,119.46],[60.51,120.18],...diningWalk.slice(1)],
  128: lobbyPool,
  76: [[71.75,132.35], [72.45,132.36], ...spaWalk.slice(5)],
  129: [[72.47,134.24], [72.45,132.36], ...spaWalk.slice(5)],
  130: [[54.9,136.62], ...spaWalk.slice(1)],
  79: [[72.32, 121.45], ...spaWalk.slice(8)],
  74: [[63.85, 137.84], [64, 136.65], ...spaWalk.slice(3)],
  75: [[64.05, 135.72], [64, 136.65], ...spaWalk.slice(3)],
  77: [[60.13, 136.58], [54.79, 136.65], ...site.pondWalk.slice(1)],
  78: [[74.95, 115.47], [75.21,116.4],[73.17,116.4],[73.17,117.8], ...spaWalk.slice(9)],
  81: [
    [70.44, 124.3],
    [70.48, 125.57],
    [71.3, 125.74],
    [73.72, 126.27],
    [73.72, 132.96],
    ...diningWalk.slice(5),
  ],
  82: [[62.27,139.22],[62.52,139.22],[62.52,132.96], ...diningWalk.slice(4)],
  84: [
    [70.24, 132.59],
    [70.24, 133.91],
    [72.75, 133.91],
    [73.72, 132.96],
    [73.72, 126.27],
    [71.3, 125.74],
    [70.48, 125.57],
    [70.41, 122.12],
    ...linkWalk,
  ],
  119:[...besideRug.slice(0,6),...diningWalk.slice(5)],
  120:[[71.27,133.94],...diningWalk.slice(5)],
  121: stairBack,
  122:[[68.82,120.23], ...spaWalk.slice(12)],
  123:[[60.51,120.18], ...diningWalk.slice(1)],
  126:[[78.04,126.31],...diningWalk.slice(11)],
  124: diningWalk.slice(14),
  125: [[69.07,140.74], ...diningWalk.slice(0,-aquaHall.length).reverse()],
  86: [[74.87,130.20], ...diningWalk.slice(12)],
  116: aquaAisle,
  117: diningWalk.slice().reverse(),
  118: [[78.04,131.56], ...diningWalk.slice(11)],
  87: [[75.92,126.69],[73.14,126.48],[72.27,125.24],[65.59,125.12],[65.59,116.34],[65.59,112.13]],
  80: [[lobbyEsc.x+.72,119.65],...spaWalk.slice(12,14),[lobbyEsc.x+.72,141.74]],
  113: [[lobbyEsc.x+.72,131.94],[lobbyEsc.x+.72,141.74]],
  115: [[59.36,125.46], ...diningWalk.slice(1)],
  114: [[59.54,124.78], ...diningWalk],
  83: diningWalk,
  85: [[75.72, 133.19], ...diningWalk.slice(6)],
  107: [
    [71.42, 105.71],
    [71.42,107.49],
    [71.55, 107.49],
    [71.55, 112.48],
    [66.59, 112.48],
    ...spaWalk.slice(10,15),
    [70.24, 132.96],
  ],
  108: [
    [lobbyEsc.x-.72,126.63],
    [lobbyEsc.x-.72,113.39],
    [66.59, 113.39],
    [66.59, 112.48],
    [71.55, 112.48],
    [71.55, 107.49],
    [71.42,107.49],
    [71.42, 105.71],
  ],
  89: linkWalk.slice(linkWalk.indexOf(crossWalk[0])),
  90: [drivePoint(85.64,96.14),...linkWalk.slice(linkWalk.indexOf(crossWalk[2]))],
  91: linkWalk.slice(linkWalk.indexOf(landingWalk[3])),
  168: [...seatsWalk,...landingWalk.slice(4)],
  169: landingWalk.slice(5),
  170: [[86.69,1.64],...landingWalk.slice(6)],
  171: landingWalk.slice(7),
  172: [[75.43,1.09],...landingWalk.slice(3).reverse()],
  173: courtWalk,
  174: courtWalk.slice(4),
  175: courtWalk.slice(6),
  176: [[85.04,1.55],...landingWalk.slice(7)],
  177: [[76.18,.27],...courtWalk],
  178: fanWalk, 179: fanWalk.slice(6), 180: fanWalk.slice(8),
  181: fanReturn, 182: [[63.6,9.15],[63.48,6.1],[63.11,4.21],[62.96,3.1],...fanReturn.slice(5)], 183: fanReturn.slice(8),
  184: [[63.34,.82],[65.67,1.25],...proaWalk], 185: [[59.41,.59],[59.83,.79],...fanReturn.slice(4)], 186: proaWalk,
  187: fanReturn.slice(6), 188: fanReturn.slice(2),
  92: palmWalk, 93: palmWalk.slice(6),
  189: deskWalk, 190: deskReturn.slice(8), 191: deskReturn, 192: deskCross,
  193: deskReturn.slice(7), 194: [[61.93,-16.39],...deskReturn.slice(9)],
  195: deskReturn.slice(10), 196: deskReturn.slice(11), 197: palmWalk.slice(7),
  198: deskReturn.slice(6), 199: deskCross.slice(2),
  200: palmWalk.slice(4), 201: [[62.87,-15.72],...deskReturn.slice(9)],
  202: deskReturn.slice(9), 203: [[71.59,-10.27],...deskWalk.slice(3)],
  204: [[69.62,-17.13],...deskReturn.slice(11)], 205: deskReturn.slice(12),
  206: directoryWalk, 207: directoryWalk.slice(1), 208: directoryWalk.slice(2),
  209: plazaWalk, 210: directoryWalk.slice(4), 211: directoryWalk.slice(6),
  212: directoryWalk.slice().reverse(), 213:[[81.14,-14.58],...deskReturn.slice(8,13).reverse()],
  214: [[79.98,-15.62],...directoryWalk.slice(0,6).reverse()],
  215: [deskReturn[11],...directoryWalk.slice(5)],
  216:shopLine, 217:shopLine.slice(2), 218:shopSteps, 219:shopLine.slice(4),
  220:[...shopSteps].reverse().concat(shopLine.slice(4)),221:shopLine.slice(6),
  222:shopLine.slice(7),223:[[86.84,-23.48],...shopLine.slice(7)],
  224:shopLine.slice(8),225:shopLine.slice(9),226:shopLine.slice(10),
  227:shopReturn,228:shopBranch,229:[[86.85,-16.28],...shopReturn.slice(-3)],
  230:northClimb.slice(4),231:[[97.73,-32.59],...northClimb.slice(0,7).reverse()],
  94: terraceWalk,
  95: [...wellWalk, ...wellWalk.slice(0, -1).reverse()],
  96: [[94.4,7.62], ...linkWalk.slice(linkWalk.indexOf(southWalk[9]))],
  97: southTour.slice(11),
  98: coffeeRise,
  ...Object.fromEntries(courtTours.map((path,i)=>[277+i,path])),
  293:toAquariumDoor,294:fromAquariumDoor,
  ...Object.fromEntries(strandTours.map((path,i)=>[strandStart+i,path])),
  ...Object.fromEntries(spanTours.map((path,i)=>[spanStart+i,path])),
  ...Object.fromEntries(porchTours.map((path,i)=>[porchStart+i,path])),
  ...Object.fromEntries(forkTours.map((path,i)=>[forkStart+i,path])),
  ...Object.fromEntries(courtEntryTours.map((path,i)=>[courtEntryStart+i,path])),
  ...Object.fromEntries(readingTours.map((path,i)=>[readingStart+i,path])),
  ...Object.fromEntries(railTours.map((path,i)=>[railStart+i,path])),
  ...Object.fromEntries(boutiqueTours.map((path,i)=>[boutiqueStart+i,path])),
  ...Object.fromEntries(spaHallTours.map((path,i)=>[spaHallStart+i,path])),
  ...Object.fromEntries(canalTours.map((path,i)=>[canalStart+i,path])),
  ...Object.fromEntries(laneTours.map((path,i)=>[laneStart+i,path])),
  ...Object.fromEntries(sunTours.map((path,i)=>[sunStart+i,path])),
  ...Object.fromEntries(ochreTours.map((path,i)=>[ochreStart+i,path])),
  ...Object.fromEntries(houseTours.map((path,i)=>[houseStart+i,path])),
  ...Object.fromEntries(splashTours.map((path,i)=>[playStart+i,path])),
  ...Object.fromEntries(courtWalks.map((path,i)=>[isletStart+i,path])),
  ...Object.fromEntries(gateTours.map((path,i)=>[gateStart+i,path])),
  ...Object.fromEntries(southWalkTours.map((path,i)=>[314+i,path])),
  ...Object.fromEntries(boulevardTours.map((path,i)=>[295+i,path])),
  ...Object.fromEntries(streetTours.map((path,i)=>[262+i,path])),
  247:[[95.22,-32.69],northClimb[6],...upperWalk],248:upperWalk,249:upperWalk.slice(1),250:upperWalk.slice(2),
  251:agencyVisit,252:agencyVisit.slice(2),253:upperWalk.slice(5),254:upperWalk.slice(6),255:upperWalk.slice(7),
  256:upperWalk.slice(8),257:upperLoop,258:upperWalk.slice(10),259:upperWalk.slice(11),
  260:[...upperWalk.slice(3).reverse(),...northWalk.slice(0,-1).reverse()],261:upperLoop.slice(4),
  232:coffeeWalk,233:coffeeWalk.slice(4),234:coffeeWalk.slice(5),235:coffeeWalk.slice(6),
  236:coffeeWalk.slice(7),237:coffeeWalk.slice(9),238:[[99.22,-33.79],...coffeeBack.slice(1)],
  239:coffeeWalk.slice(8),240:sideAisle,241:coffeeBack.slice(3),242:courtLoop,243:courtLoop.slice(7),
  244:coffeeRise.slice(7),245:[[92.74,-32.69],...northClimb.slice(6)],
  246:[[93.67,-36.54],[89.29,-36.57],...courtLoop],
  ...Object.fromEntries(loungeWalks.map((path,i)=>[516+i,path])),
  ...Object.fromEntries(screenTours.map((path,i)=>[screenStart+i,path])),
  ...Object.fromEntries(wellTours.map((path,i)=>[wellStart+i,path])),
  ...Object.fromEntries(bayTours.map((path,i)=>[bayStart+i,path])),
  ...Object.fromEntries(hallTours.map((path,i)=>[hallStart+i,path])),
  ...Object.fromEntries(reefTours.map((path,i)=>[reefStart+i,path])),
  ...Object.fromEntries(oceanTours.map((path,i)=>[oceanStart+i,path])),
  [seaPlace]:seaWalk,
  [shopStart]:shopfrontWalk, [shopStart+1]:shopfrontBack, [shopStart+2]:shopfrontCorner,
  ...Object.fromEntries(cafePassTours.map((path,i)=>[cafePassStart+i,path])),
  ...Object.fromEntries(coffeeCornerTours.map((path,i)=>[coffeeCornerStart+i,path])),
  ...Object.fromEntries(trenchTours.map((path,i)=>[trenchStart+i,path])),
  ...Object.fromEntries(voidTours.map((path,i)=>[voidStart+i,path])),
  ...Object.fromEntries(courtDoorTours.map((path,i)=>[courtDoorStart+i,path])),
  ...Object.fromEntries(liftTours.map((path,i)=>[523+i,path])),
  514:[turnView,...stairDown.slice(3)], 515:receptionTours[3],
  109:[stairView,[75.72,139.83],[75.72,133.2],[73.72,132.96],...liftWalk.slice(0,7)],
  110:[[58.97,121.95],...diningWalk.slice(1)],
  111:shopLine.slice(5),
  112:[...northWalk].reverse(),
  99: northWalk,
  100: [[73.2,6.5],[72.44,1.51],...shopfrontWalk.slice(4)],
  101: deskWalk.slice(2),
  102: aquariumReturn,
  103: [[118.5,-2.55],...southTour.slice(11)],
  156: [[94.56,4.85],...southTour.slice(1)],
  157: [[94.35,3.35],...southTour.slice(2)],
  158: [[96.4,-.95],...southTour.slice(4)],
  159: [[97.92,-1.65],...southTour.slice(4)],
  160: [[102.26,-1.98],...southTour.slice(6)],
  161: [[108.86,-2],...southTour.slice(7)],
  162: [[107.2,-1.49],...southTour.slice(7)],
  163: southTour.slice(8),
  164: southTour.slice(9),
  165: [[121.51,-1.73],...southTour.slice(13)],
  166: [[118.84,1.04],...shopWalk.slice(6)],
  167: shopWalk,
  104: [[71.51, 122.95], ...spaWalk.slice(7)],
  106: [...liftWalk,...liftExit.slice(1)],
  88: [...liftWalk.slice(6),...liftExit.slice(1)],
  142: [[73.72,127.24],...liftWalk.slice(2),...liftExit.slice(1)],
  143: [[78.49,125.48],...liftWalk.slice(2,6).reverse(),[73.72,129.28]],
  144: sideWalk,
  145: [drivePoint(78.85,97),...crossWalk],
  146: liftReturn,
  147: [drivePoint(82.96,97),...crossWalk.slice(1)],
  148: [[89.77,97.02],...crossWalk.slice(5)],
  149: [[95.75,96.57],...crossWalk.slice(7)],
  150: [[100.94,97.06],...crossWalk.slice(7)],
  151: [[103.18,93.94],...crossWalk.slice(0,9).reverse(),...liftReturn.slice(2)],
  152: [[103.61,26.31],...southWalk],
  153: [[104.46,19.05],...southWalk.slice(2)],
  154: [[103.19,11.69],...southWalk.slice(5)],
  155: [[96.04,11.52],...southWalk.slice(7)],
  105: [[70.65, 122.12], ...linkWalk],
  68: site.poolApproach,
  66: site.doorstep.slice(0, 7).reverse().concat(spaWalk),
  67: [[49.39, 136.85], site.doorstep[1], site.doorstep[0], [54.62, 136.65]],
  59: site.gardenCrossing,
  60: site.wallBend,
  42: site.deckWalk,
  43: site.fork,
  44: site.lawn,
  47: site.eastRoof,
  48: site.shadeWalk,
  49: site.wallLane,
  50: [...site.sidePath, ...site.fork.slice(5)],
}
const strolls = [
  // The two reverse views from the sand cross the free shoreline walk.
  // Start those only from their presets, never by proximity to the default spawn.
  ...Object.values(tours).filter(path => !railTours.includes(path) && !boutiqueTours.includes(path) && !spaHallTours.includes(path) && !readingTours.includes(path) && !courtEntryTours.includes(path) && !forkTours.includes(path) && !porchTours.includes(path) && !spanTours.includes(path) && !strandTours.includes(path) && !deckBeachWalk.includes(path[0])),
  [...site.fromDoor].reverse().slice(1),
  site.fromDoor,
  [[19.47, 122.97], ...site.lagoonToSea.slice(1, -5).reverse(), [33, 135.1]],
  [[29.06, 118.25], ...site.lagoonToSea.slice(0, 5).reverse()],
  ...site.tours,
  ...courtTours,toAquariumDoor,fromAquariumDoor,
  toStreet,exitLine,curbLine,
  site.upperWalk,
  [[17.75, 124], ...site.lagoonToSea.slice(-4)],
  site.dbAccess,
  site.pondWalk,
  site.bridgeFork,
  site.seaBridgeWalk,
  [...dbStairs].reverse().concat([[-1.7, site.beachGate]]),
  [[33.9, 126.9], ...site.lagoonToSea.slice(2)],
  [[34.65, 112.3], [33.1, 117.5], ...site.lagoonToSea.slice(4)],
]
let route = [],
  guide = false
let normalFov = 64
let belowArch = false
let level = 0,
  safeLevel = 0
let preset = -1,
  eyeHeight = 1.64
function leaveView() {
  if ([38, 39, 41, 56, 57, 58, 62].includes(preset)) {
    specialFov = 0
    $('fov').value = normalFov
    pitch = 0
    resize()
  }
  preset = -1
}
let overhead = null
function aerial(enable) {
  if (enable === !!overhead) return
  quiet()
  if (enable) {
    walk(0)
    const islet=x>=32 && x<51 && z>=29 && z<=49
    const fork=preset>=forkStart && preset<forkStart+forkTours.length && x>22 && x<47 && z>114 && z<143
    const porch=preset>=porchStart && preset<porchStart+porchTours.length && x<28 && z>100 && z<137
    const span=preset>=spanStart && preset<spanStart+spanTours.length && x<38 && z>112 && z<135
    const strand=preset>=strandStart && preset<strandStart+strandTours.length && x<19 && z>80 && z<140
    const canal=preset>=canalStart && preset<canalStart+canalTours.length && x<52 && z>110 && z<129
    const lane=preset>=laneStart && preset<laneStart+laneViews.length && z>68 && z<121 && x>32 && x<58
    const sunDeck=(preset===42 || (preset>=sunStart && preset<sunStart+sunViews.length)) && x<43 && x>0 && z>=58 && z<=87
    const ochre=preset>=ochreStart && preset<ochreStart+ochreViews.length && x>21 && x<61 && z>=0 && z<=15
    const house=houseLane(x,z) || atGrill(x,z) || (preset>=houseStart && preset<houseStart+houseViews.length && x<16 && z<19)
    const play = inSplash(x, z) || (x > 12.4 && x < 15.5 && z < -5)
    const beachPool=play || islet || x<32 && x>=0 && z>=6 && z<35
    const south=inSouthWalk(x,z) || Math.hypot(x-southPath[0][0],z-southPath[0][1]) < .8
    const boulevard=inBoulevard(x,z)
    const court = inCourt(x,z) && level===0
    const street = inStreet(x, z)
    const plaza = street && atCorner(x, z)[1] > -17
    // Align the overhead view with the exit. Keep the corner and crossing
    // above the controls even on a narrow screen.
    const plazaHeight = Math.max(44, Math.min(68, 14 + 18.3 / camera.aspect))
    const [ax, az] = fork ? [34,122] : porch ? [21,121] : span ? [28,123] : strand ? [8,111] : canal ? [43,121] : lane ? [53,96] : sunDeck ? [22,73] : ochre ? [41.8,7.6] : house ? [16,-16] : play ? [26,-20] : islet ? [44,36] : beachPool ? [31,22] : south ? southAt(-5,camera.aspect < .95 ? 41 : 52) : boulevard ? [155,-43] : court ? [137,-9] : plaza ? outside(-5.65, -0.5) : [street ? x : 56.3, clamp(z, -140, 191)]
    overhead = { yaw, pitch, specialFov, fov: $('fov').value, position: new T.Vector3(ax, fork ? Math.max(21,9+13/camera.aspect) : porch ? Math.max(26,7+22/camera.aspect) : span ? Math.max(29,7+20/camera.aspect) : strand ? Math.max(42,12+36/camera.aspect) : canal ? Math.max(33,10+17/camera.aspect) : lane ? Math.max(46,10+24/camera.aspect) : sunDeck ? Math.max(40,9+21/camera.aspect) : ochre ? Math.max(30,10+19/camera.aspect) : house ? Math.max(38, (camera.aspect<.95?47:63)/camera.aspect) : play ? (camera.aspect<.95?43:26) : islet ? (camera.aspect<.95?42:30) : beachPool ? (camera.aspect<.95?55:44) : south ? (camera.aspect < .95 ? 87 : 109) : boulevard ? Math.max(60,plazaHeight) : court ? Math.max(43,plazaHeight) : plaza ? plazaHeight : 68, az) }
    yaw = fork ? Math.PI : south ? bend : boulevard || court ? 0 : plaza ? cornerYaw : Math.PI / 2
    pitch = fork ? -1.06 : porch || span || strand || canal || lane || sunDeck || ochre || house ? -1.565 : beachPool || south ? -1.39 : boulevard || court || street ? -1.36 : -1.13
    if (!level && inSharedCourt(x,z)) {
      if (inPickup(x,z)) overhead.position.set(82, Math.max(78,12+60/camera.aspect),79)
      else overhead.position.set(111, Math.max(86, 10+77/camera.aspect), 39)
      yaw=Math.PI/2
      pitch=-1.56
    } else if (!level && approachArea(x,z)) {
      overhead.position.set(Math.max(122,x-18), Math.max(87, 18+54/camera.aspect), 118)
      yaw=0
      pitch=-1.47
    }
    if (onSite(x,z) || (x<25 && z>168)) {
      overhead.position.set(112, Math.max(191, 48 + 113 / camera.aspect), 208)
      yaw=Math.PI/2
      pitch=-1.46
    }
    // Keep the dogleg and its stair in frame when switching from foot
    // level. The general shared-court overview centres much farther south.
    const underBridge = (level===0 || level===1) && (
      (x>=96 && x<=132 && z>=-24 && z<-5.6) ||
      (x>=94 && x<=109 && z>=-5.6 && z<=23))
    if (underBridge) {
      toWorld(overhead.position.set(110.5,Math.max(58,15+38/camera.aspect),-6))
      yaw=.39
      pitch=-Math.PI/2
    } else if ((!level && x>=60 && x<=81 && z>=100.8 && z<109.4) ||
               (!level && x>=158 && x<=174 && z>=-65 && z< -39) ||
               (x>=60 && x<=106 && z>12 && z<109 && inSharedCourt(x,z)) ||
               (level===1 && x>=99 && x<107 && z>23 && z<99)) {
      toWorld(overhead.position.set(x,Math.max(63,16+39/camera.aspect),z))
      yaw=.39
      pitch=-Math.PI/2
    } else if (x>132 && x<187 && z>=-39 && z<=-6) {
      // North up, matching the map. Include both ends of the driveway
      // crossing and both carriageways even when held in portrait.
      toWorld(overhead.position.set(155,Math.max(66,14+53/camera.aspect),-19))
      yaw=.39
      pitch=-Math.PI/2
    } else if (corridor(x,z) || shopFloor(x,z)!=null || marataFloor(x,z)!=null) {
      toWorld(overhead.position.set(x,Math.max(94,58/camera.aspect),z+8))
      yaw=0
      pitch=-1.47
    } else if (boulevard || street || south || court) {
      toWorld(overhead.position)
    }
    if(riding || onStair || onGallery(x,z,level) || onApproach(x,z,level)){
      const [X,Z]=placement().site
      overhead.position.set(X,Math.max(62,14+46/camera.aspect),Z)
      yaw=.39
      pitch=-Math.PI/2
    }
    // From parking, include the roof of the guest tower as well as
    // the lower convention roof. Account for perspective at both heights.
    if (!level && !riding && z>109.4 && inGarageLane(x,z)) {
      overhead.position.set(95,Math.max(218,111+70/camera.aspect),135)
      yaw=.39
      pitch=-Math.PI/2
    }
    specialFov = camera.aspect < 0.95 ? 80 : 61
    $('fov').value = specialFov
  } else {
    ;({ yaw, pitch, specialFov } = overhead)
    $('fov').value = overhead.fov
    overhead = null
  }
  $('aerial').setAttribute('aria-pressed', String(enable))
  $('aerial').lastElementChild.textContent = enable ? '돌아가기' : '항공뷰'
  resize()
}
$('aerial').onclick = () => aerial(!overhead)
// The drive menu and the automatic visit share one clock and curve.
let riding = false, driveTime = 0
let admittedCrossing
function walk(a) {
  admittedCrossing = null
  if (a) aerial(false)
  if (riding) return setMotion(a ? 1 : 0)
  if(a && preset===driveStart)return startArrival(0,true)
  guide = !!a
  if (a) {
    route = []
    let best = 0.94
    for (const path of strolls)
      if ((path === site.wallLane) === grounds.detail.visible)
        for (let i = 0; i < path.length - 1; i++) {
          let [a, b] = path[i],
            d = planDistance(x,z,a,b)
          if (d < best) {
            route = path.slice(i + 1)
            best = d
          }
        }
  }
  if (a) {
    // Paired routes share waypoints, but the beach and the door face opposite ways.
    const choices = {
      6: site.dbAccess.slice(1),
      7: [...site.dbAccess.slice(0, 10)].reverse().concat([[-1.7, site.beachGate]]),
      15: [
        [10, site.beachGate],
        [-1.7, site.beachGate],
      ],
      26: site.dbAccess.slice(7),
      31: site.pondWalk.slice(1),
      32: site.fromDoor.slice(3),
      33: site.seaBridgeWalk.slice(1),
      27: site.pondWalk.slice(1),
      28: site.bridgeFork.slice(1),
      29: [[13.88, site.beachGate], ...site.dbAccess.slice(3)],
      30: [
        [13.88, 6],
        [13.88, -10.5],
      ],
      8: [...site.pondWalk].reverse().slice(2),
      14: site.lagoonToSea.slice(1),
      23: site.fromDoor.slice(1),
      24: site.fromDoor.slice(2),
      25: [[49.1, 136.9], ...site.fromDoor.slice(3)],
    }
    route = swims[preset]?.slice(1) ?? tours[preset]?.slice(1) ?? choices[preset] ?? route
    leaveView()
  }
  setMotion(a)
}
function setMotion(a) {
  auto = a
  $('auto').lastElementChild.textContent = riding ? (a ? '주행 정지' : '주행 시작') : (a ? '산책 정지' : '자동 산책')
  $('play').setAttribute('d', a ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 5 19 12 7 19Z')
}
// Free movement is an explicit exploration aid. It changes no geometry
// or guided route, and never leaves the user inside a prop on exit.
const free = $('free'),
  passage = $('passage')
let blockedTime = 0,
  hintUntil = 0,
  safeX,
  safeZ,
  floorY
function updatePassage() {
  passage.hidden = !free.checked && time >= hintUntil
  const label = free.checked ? '자유 이동 중 · 일반 보행으로' : '막힌 곳 통과 · 자유 이동'
  if (passage.textContent !== label) passage.textContent = label
}
function toggleFree(enabled) {
  if (riding) return
  walk(0)
  quiet()
  free.checked = enabled
  blockedTime = hintUntil = 0
  if (enabled) {
    safeLevel = level
    safeX = x
    safeZ = z
  } else {
    belowArch = belowArch && underArch(safeX,safeZ)
    level = safeLevel
    x = safeX
    z = safeZ
    floorY = grounds.height(x, z, level)
  }
  updatePassage()
}
free.onchange = () => toggleFree(free.checked)
passage.onclick = () => toggleFree(!free.checked)
function rideMode(active) {
  riding = active
  $('arrivalBar').hidden = !active
  free.disabled = active
  if (active) {
    document.querySelector('[data-place][aria-current]')?.removeAttribute('aria-current')
    $('arrivalTour').setAttribute('aria-current', 'location')
  } else {
    $('arrivalTour').removeAttribute('aria-current')
  }
}
// Diagnostic region only. Walking never switches the active scene or camera.
function onBridge() {
  if (level === 1) return x >= 99.6 && x < 106.2 && z >= 8.82 && z < galleryJoin.z && (x >= southLink.junction || z <= southLink.glazing)
  return onStair
}
function startArrival(seconds = 0, play = true) {
  quiet()
  free.checked = false
  teleport(driveStart)
  driveTime = clamp(seconds, 0, 40)
  preset = -1
  onStair=false
  specialFov = 0
  $('fov').value = normalFov
  rideMode(true)
  walk(+play)
}
$('arrivalTour').onclick = () => startArrival()
$('driveTime').oninput = e => {
  aerial(false)
  driveTime = +e.target.value
  walk(0)
}
function walkFromCar() {
  aerial(false)
  rideMode(false)
  walk(0)
  resize()
}
$('driveWalk').onclick = walkFromCar
$('driveSkip').onclick = () => {
  driveTime = 40
  walk(1)
}
function runArrival(dt) {
  if (auto) driveTime = Math.min(40, driveTime + dt)
  const pose = arrivalSample(driveTime)
  x = safeX = pose.x
  z = safeZ = pose.z
  yaw = pose.yaw
  pitch = .045
  floorY = placement().height
  eyeHeight = 1.46
  camera.position.set(x, floorY + eyeHeight, z)
  toWorld(camera.position)
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  const fov = Math.min(85, 2 * Math.atan(Math.tan(49 * Math.PI / 360) * Math.max(1, 16 / 9 / camera.aspect)) * 180 / Math.PI)
  camera.fov = T.MathUtils.lerp(fov, +$('fov').value, T.MathUtils.smoothstep(driveTime, 38, 40))
  camera.updateProjectionMatrix()
  const stage = driveTime < 8 ? '14번 도로' : driveTime < 20 ? '연결교' : driveTime < 30 ? '진입 정원' : '승하차장'
  $('driveStamp').textContent = stage + ' · ' + driveTime.toFixed(1) + '초'
  $('driveTime').value = driveTime
  if (driveTime < 40 || !auto) return
  rideMode(false)
  route = fromDropoff.slice()
  guide = true
  setMotion(1)
}
function teleport(i) {
  if (riding) rideMode(false)
  onStair=false
  belowArch = false
  aerial(false)
  document.querySelector('[data-place][aria-current]')?.removeAttribute('aria-current')
  document.querySelector('[data-place="' + i + '"]').setAttribute('aria-current', 'location')
  preset = i
  walk(0)
  let d
  ;[d, z, yaw, pitch] = [
    [2.06, 70, -0.018, 0.149],
    [1.8, 60, -2.71, 0.16],
    [0.55, -8, 1.7, -0.074],
    [-10, 44, -1.55, 0.34],
    [-1.7, 49, -0.53, 0.265],
    [-3, 43, -2.36, 0.355],
    [3.7, site.beachGate, -Math.PI / 2, 0.245],
    [...site.poolside[4], -1.94, -0.13],
    [3.7, 124, -Math.PI / 2, 0.245],
    [33.9, 126.9, 1.38, -0.135],
    [34.65, 112.3, 1.35, -0.14],
    [16.13, 135.82, -2.986, -0.084],
    [...site.canopyPath[0], -2.5, -0.05],
    [...site.upperWalk[0], 0.92, -0.24],
    [...site.lagoonToSea[0], -0.105, -0.092],
    [13.88, site.beachGate, Math.PI / 2, -0.19],
    [17.75, 124, Math.PI / 2, -0.225],
    [31.1, 47.15, -0.955, 0.12],
    [-9.2, 113, -1.59, 0.47],
    [1.3, 148, -1.39, 0.312],
    [33.77, 127.99, 3.04, 0.095],
    [19.47, 122.97, -1.115, -0.115],
    [29.06, 118.25, -1.115, -0.09],
    [...site.doorstep[0], 1.49, -0.113],
    [...site.doorstep[1], 1.17, -0.101],
    [48.81, 136.48, -0.124, -0.027],
    [...site.dbAccess[6], -0.235, -0.094],
    [...site.pondWalk[0], 0.045, -0.48],
    [...site.bridgeFork[0], 2.49, -0.1],
    [13.88, 34.85, -0.49, -0.08],
    [13.88, 8.5, 0.067, -0.081],
    [...site.pondWalk[0], -0.26, -0.33],
    [...site.doorstep[2], 2.84, -0.12],
    [...site.seaBridgeWalk[0], 1.993, -0.17],
    [19.51, 98.32, 2.96, -0.177],
    [35.87, 51.3, -0.21, -0.048],
    [16.95, 103.15, -1.32, 0.055],
    [2.2, 68, 0.693, 0.032],
    [2.2, 68, 0.692, -0.033],
    [2.2, 68, 0.512, -0.038],
    [1.9, 56, 0.487, 0.026],
    [2.2, 68, 0.94, -0.68],
    [...site.deckWalk[0], 1.71, -0.09],
    [...site.fork[0], 1.17, -0.105],
    [...site.lawn[0], -0.54, -0.09],
    [36.95, 46.43, -0.08, 0.091],
    [...site.thaniSwim[0], -1.17, 0.165],
    [...site.eastRoof[0], -0.76, -0.1],
    [...site.shadeWalk[0], -0.87, -0.071],
    [...site.wallLane[0], -1.78, -0.056],
    [...site.sidePath[0], 3.06, -0.079],
    [26.1, 107.3, 1.47, -0.14],
    [30.1, 129.78, 0.25, -0.17],
    [24.37, 118.8, 1.21, -0.08],
    [6, 124, 1.57, -0.13],
    [16.15, 142.65, -1.78, -0.047],
    [3.7, 80, 1.113, -0.623],
    [3.7, 124, 1.537, -1.327],
    [3.7, 31, 0.29, -0.277],
    [...site.chessWalk[0], 2.3, -0.092],
    [...site.wallBend[0], -2.51, -0.08],
    [...site.wallBend.at(-1), -0.38, 0.035],
    [3.7, 106, 1.555, -1.045],
    [...site.infinitySwim[0], -1.31, 0.044],
    [20.09, 131.25, 3.08, -0.118],
    [13.19, 144.23, 1.01, -0.318],
    [...site.doorstep[6], -1.68, -0.069],
    [49.39, 136.85, -1.495, -0.275],
    [...site.poolApproach[0], 2.84, -0.43],
    [...site.coveSwim[0], -0.93, 0.14],
    [...site.islandSwim[0], -2.36, 0.2],
    ...site.photoViews,
    ...hotelViews.map((v) => v.slice(2, 6)),
  ][i]
  safeLevel = level = hotelViews[i - hotelStart]?.[6] ?? 0
  if ([27,31,66,67].includes(i) || i >= hotelStart) grounds.pond(i === 31)
  grounds.detail.visible = i === 49
  if (swims[i]) $('wade').checked = true

  eyeHeight = i===driveStart ? 1.33 : swims[i] ? 0.46 : i === 36 ? 0.52 : i === 65 ? 1.36 : i===seaPlace ? seaView[8] : railEyes[i-railStart] ?? 1.64
  if (!specialFov) normalFov = +$('fov').value
  specialFov =
    {
      ...Object.fromEntries(approachViews.map((v,i)=>[approachStart+i,72])),
      ...Object.fromEntries(arrivalViews.map((v,i)=>[arrivalStart+i,70])),
      ...Object.fromEntries(insideViews.map((v,i)=>[insideStart+i,68])),
      ...Object.fromEntries(gardenViews.map((v,i)=>[gardenStart+i,66])),
      [sharedStart]: 72,
      [driveStart]: 50,
      ...Object.fromEntries(marataViews.map((v,i)=>[marataStart+i,68])),
      ...Object.fromEntries(shopViews.map((v,i)=>[roadShopStart+i,69])),
      ...Object.fromEntries(avenueViews.map((v,i)=>[avenueStart+i,72])),
      ...Object.fromEntries(hyattViews.map((v,i)=>[hyattStart+i,72])),
      3: 85,
      37: 11,
      38: 10,
      39: 13,
      40: 26,
      41: 82,
      56: 78,
      57: 73,
      58: 74,
      62: 48,
      84: 51,
      85: 57,
      106: 57,
      107: 43,
      108: 47,
      135: 78,
      136: 65,
      137: 73,
      119: 81,
      109: 56, 514: 59, 515: 67,
      ...Object.fromEntries(loungeWalks.map((_,i)=>[516+i,70])),
      ...Object.fromEntries(screenViews.map((_,i)=>[screenStart+i,74])),
      ...Object.fromEntries(wellViews.map((_,i)=>[wellStart+i,74])),
      ...Object.fromEntries(bayViews.map((_,i)=>[bayStart+i,74])),
      ...Object.fromEntries(hallViews.map((_,i)=>[hallStart+i,74])),
      ...Object.fromEntries(reefViews.map((_,i)=>[reefStart+i,74])),
      ...Object.fromEntries(oceanViews.map((shot,i)=>[oceanStart+i,shot[7]??72])),
      [seaPlace]:seaView[7], 100:63, [shopStart]:76, [shopStart+1]:77, [shopStart+2]:79,
      ...Object.fromEntries(cafePassViews.map((shot,i)=>[cafePassStart+i,shot[7]])),
      ...Object.fromEntries(coffeeCornerViews.map((shot,i)=>[coffeeCornerStart+i,shot[7]])),
      ...Object.fromEntries(trenchViews.map((shot,i)=>[trenchStart+i,shot[7]])),
      ...Object.fromEntries(voidViews.map((_,i)=>[voidStart+i,74])),
      ...Object.fromEntries(courtDoorShots.map((_,i)=>[courtDoorStart+i,76])),
      ...Object.fromEntries(liftShots.map((shot,i)=>[523+i,shot[6]])),
      121: 79,
      510: 72,
      511: 66, 512: 66, 513: 68,
      138: 60,
      139: 71,
      140: 64,
      88: 70,
      142: 74,
      143: 74,
      144: 74,
      145: 78,
      146: 67,
      90: 71, 96: 73, 97:76, 102:75, 103:71, 147: 77, 148: 71, 149: 75, 150: 74, 151: 74,
      91:75,168:76,169:59,170:73,171:78,172:78,173:74,174:74,175:76,176:73,177:76,178:76,179:76,180:77,181:75,182:62,183:74,184:65,185:68,186:75,187:77,188:75,
      92:76,93:74,101:74,189:74,190:73,191:74,192:75,193:74,194:76,195:74,196:74,197:73,198:74,199:76,200:76,201:75,202:74,203:74,204:74,205:74,
      206:74,207:74,208:76,209:74,210:74,211:66,212:60,213:76,214:76,215:74,
      ...Object.fromEntries(courtAngles.map((angle,i)=>[277+i,angle])),293:77,294:76,
      ...Object.fromEntries(strandAngles.map((angle,i)=>[strandStart+i,angle])),
      ...Object.fromEntries(spanAngles.map((angle,i)=>[spanStart+i,angle])),
      ...Object.fromEntries(porchAngles.map((angle,i)=>[porchStart+i,angle])),
      ...Object.fromEntries(forkAngles.map((angle,i)=>[forkStart+i,angle])),
      ...Object.fromEntries(courtEntryAngles.map((angle,i)=>[courtEntryStart+i,angle])),
      ...Object.fromEntries(readingAngles.map((angle,i)=>[readingStart+i,angle])),
      ...Object.fromEntries(railAngles.map((angle,i)=>[railStart+i,angle])),
      ...Object.fromEntries(boutiqueAngles.map((angle,i)=>[boutiqueStart+i,angle])),
      ...Object.fromEntries(spaHallAngles.map((angle,i)=>[spaHallStart+i,angle])),
      ...Object.fromEntries(canalAngles.map((angle,i)=>[canalStart+i,angle])),
      ...Object.fromEntries(laneAngles.map((angle,i)=>[laneStart+i,angle])),
      ...Object.fromEntries(sunAngles.map((angle,i)=>[sunStart+i,angle])),
      ...Object.fromEntries(ochreAngles.map((angle,i)=>[ochreStart+i,angle])),
      ...Object.fromEntries(houseAngles.map((angle,i)=>[houseStart+i,angle])),
      ...Object.fromEntries(splashAngles.map((angle,i)=>[playStart+i,angle])),
      ...Object.fromEntries(isletAngles.map((angle,i)=>[isletStart+i,angle])),
      ...Object.fromEntries(gateAngles.map((angle,i)=>[gateStart+i,angle])),
      ...Object.fromEntries(southWalkAngles.map((angle,i)=>[314+i,angle])),
      ...Object.fromEntries(boulevardAngles.map((angle,i)=>[295+i,angle])),
      262:79,263:80,264:78,265:79,266:75,267:75,268:76,269:75,270:75,271:77,272:77,273:75,274:75,275:75,276:75,
      112:75,247:74,248:80,249:80,250:76,251:74,252:74,253:77,254:74,255:77,256:74,257:73,258:74,259:77,260:76,261:75,
      98:76,232:74,233:75,234:75,235:75,236:73,237:76,238:73,239:75,240:75,241:72,242:75,243:75,244:75,245:73,246:75,
      111:72,216:74,217:73,218:74,219:68,220:74,221:70,222:74,223:72,224:72,225:72,226:74,227:74,228:74,229:74,230:74,231:74,
      156:71,157:77,158:76,159:73,160:73,161:77,162:78,163:74,164:76,165:76,166:74,167:74,
      152: 73, 153: 76, 154: 74, 155: 77,
    }[i] || 0
  $('fov').value = specialFov || normalFov
  resize()
  x = i < 6 ? coast(z) + d : d
  yaw = bearing(x,z,-Math.sin(yaw),-Math.cos(yaw))
  onStair = level===0 && x>=well.left && x<=well.right && z>=well.landing && z<=well.head
  if(i===driveStart)yaw=arrivalSample(0).yaw
  if(i===sharedStart)yaw=arrivalSample(11).yaw
  safeX = x
  safeZ = z
  floorY = placement().height
  blockedTime = hintUntil = 0
  updatePassage()
  sky.advance(0, survey(x,z)[1], true,survey(x,z)[0])
}
const landmarks = {
  ...Object.fromEntries(hotelViews.map(([key], i) => [key, hotelStart + i])),
  beach: 0,
  'deck-front': 0,
  resort: 4,
  bay: 2,
  'beach-stairs': 6,
  'beach-pool': 7,
  'thani-stairs': 8,
  'thani-pool': 9,
  island: 10,
  tasi: 11,
  garden: 12,
  'beach-entry': 13,
  'beach-door': 68,
  'thani-entry': 14,
  'beach-exit': 15,
  'thani-exit': 16,
  waterfall: 17,
  tower: 18,
  terrace: 19,
  porch: 20,
  'pool-path': 21,
  'glass-bridge': 22,
  'pool-door': 23,
  lagoon: 24,
  cascade: 25,
  'pool-landing': 26,
  koi: 27,
  bridges: 28,
  promenade: 29,
  boats: 30,
  fountains: 31,
  towels: 32,
  'to-beach': 33,
  infinity: 34,
  'pool-south': 35,
  'pool-view': 36,
  nikko: 37,
  cliff: 38,
  tsubaki: 39,
  skyline: 40,
  aerial: 41,
  deck: 42,
  fork: 43,
  lawn: 44,
  'beach-water': 45,
  'thani-water': 46,
  'pool-garden': 47,
  pergolas: 48,
  'green-wall': 49,
  shelter: 50,
  'tasi-host': 64,
  'tasi-table': 65,
  'pool-return': 66,
  'door-lights': 67,
  'infinity-water': 63,
  'lagoon-overhead': 62,
  'pool-link': 59,
  'garden-bend': 60,
  'blue-slide': 61,
  'slide-cove': 69,
  'island-seat': 70,
  'cove-palms': 71,
  'cove-tree': 72,
  'beach-plan': 58,
  'lagoon-plan': 57,
  overlook: 56,
  bar: 55,
  waterline: 54,
  cabana: 53,
  lanterns: 52,
  'infinity-view': 51,
}
const query = new URLSearchParams(location.search)
const initialFov = Number(query.get('fov'))
if (safe || query.get('trace') === '0' || (lite && query.get('trace') !== '1')) {
  $('trace').checked = false
  $('trace').onchange()
}
if (query.get('quality') === 'low') $('quality').value = '.7'
if (query.get('quality') === 'high') $('quality').value = '1.5'
if (safe) {
  $('trace').disabled = true
  $('quality').value = '.7'
  $('quality').disabled = true
  $('quality').selectedOptions[0].textContent = '안전 모드'
}
const startPlace = query.get('place')
const plan = studyMode && startPlace === 'thani-arrival'
  ? (await import('./arrival-map.js')).studyPlan({scene, renderer, grounds, stream}) : null
if (plan) $('hud').hidden = true
if (startPlace === 'thani-arrival' || startPlace === 'thani-drive') startArrival(Number(query.get('t')) || 0, query.get('auto') !== '0')
else teleport(Object.hasOwn(landmarks, startPlace) ? landmarks[startPlace] : 0)
if (startPlace === 'deck-front') yaw = -Math.PI / 2
if (initialFov >= 5 && initialFov <= 85) {
  $('fov').value = initialFov
  $('fov').oninput()
}
if (query.get('auto') === '1' && (swims[preset] || tours[preset])) walk(1)
const lookAt = query.get('look')
if (lookAt === 'moon') $('findMoon').click()
if (lookAt === 'stars') $('findStar').click()
if (lookAt === 'sun') $('findSun').click()
for (const b of document.querySelectorAll('[data-place]'))
  b.onclick = () => {
    quiet()
    if (+b.dataset.place===driveStart) startArrival(0,false)
    else teleport(+b.dataset.place)
  }
$('auto').onclick = () => {
  quiet()
  walk(auto ? 0 : Math.cos(yaw) > 0 ? -1 : 1)
}
$('full').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
$('hide').onclick = $('restore').onclick = () => {
  quiet()
  $('hud').hidden = !$('hud').hidden
  $('restore').hidden = !$('hud').hidden
}
$('audio').onclick = async () => {
  if (!ctx) {
    ctx = new AudioContext()
    const data = ctx.createBuffer(2, ctx.sampleRate * 7, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const p = data.getChannelData(c)
      for (let i = 0; i < p.length; i++) p[i] = Math.random() * 2 - 1
    }
    const s = ctx.createBufferSource()
    s.buffer = data
    s.loop = true
    sound = ctx.createGain()
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 1150
    f.Q.value = 0.4
    s.connect(f).connect(sound).connect(ctx.destination)
    s.start()
  } else if (ctx.state === 'running') await ctx.suspend()
  else await ctx.resume()
  const on = ctx.state === 'running'
  $('audio').ariaLabel = on ? '파도 소리 끄기' : '파도 소리 켜기'
  $('noise').setAttribute('d', on ? 'M15 8q4 4 0 8m3-11q7 7 0 14' : 'm16 10 5 5m0-5-5 5')
}
let paceFactor = 1
const paceButton = $('pace')
function setPace(value) {
  paceFactor = value
  paceButton.lastElementChild.textContent = paceFactor + '×'
  paceButton.classList.toggle('fast', paceFactor > 1)
  paceButton.setAttribute('aria-label', '이동 속도 ' + paceFactor + '배')
}
paceButton.onclick = () => setPace(paceFactor === 8 ? 1 : paceFactor * 2)
const requestedPace = Number(query.get('pace'))
if ([2, 4, 8].includes(requestedPace)) setPace(requestedPace)
if (lite) {
  $('phoneMode').hidden = $('phoneHint').hidden = false
  $('phoneMode').textContent = safe ? '일반 모드 다시 시도' : '안전 모드로 전환'
  $('phoneHint').textContent = safe
    ? '선택한 장소에서 절약 화질로 다시 열어요. 안정적으로 열리면 화질을 높일 수 있어요.'
    : '끊김이 심하면 선택한 장소를 더 적은 메모리로 다시 열어요.'
  $('phoneMode').onclick = () => {
    const id = Number(document.querySelector('[data-place][aria-current]')?.dataset.place)
    const place = Object.keys(landmarks).find(key => landmarks[key] === id)
    switchPhoneMode(riding ? 'thani-arrival' : place, paceFactor)
  }
}
window.onkeydown = (e) => {
  if ((e.target === $('findPlace') || e.target === $('subArea')) && (e.code !== 'Escape' || e.isComposing)) return
  if (e.metaKey || e.ctrlKey || e.altKey || (e.target.type === 'range' && e.code.startsWith('Arrow'))) return
  if (e.code === 'Escape') {
    aerial(false)
    quiet()
    walk(0)
  }
  if (e.code === 'KeyH' && !e.repeat) $('hide').click()
  if (e.code === 'KeyF' && !e.repeat) toggleFree(!free.checked)
  if (e.code === 'KeyR' && !e.repeat && !e.isComposing && !e.target.matches?.('input,select,textarea')) paceButton.click()
  if (e.code === 'Home' && !e.repeat && !e.target.matches?.('input,select,textarea')) {
    e.preventDefault()
    free.checked = false
    teleport(0)
  }
  if (/^(Key[WASD]|Arrow.*)$/.test(e.code)) {
    quiet()
    if (e.code.startsWith('Arrow')) guide = false
    else walk(0)
    e.preventDefault()
  }
  keys.add(e.code)
}
window.onkeyup = (e) => keys.delete(e.code)
window.onblur = () => {
  keys.clear()
  drag = null
  endStick()
}
let drag,
  stick,
  forward = 0,
  sideways = 0
function endStick() {
  stick = null
  forward = sideways = 0
  $('stick').hidden = true
}
if (matchMedia('(pointer: coarse)').matches)
  $('hint').textContent = '왼쪽 드래그로 이동 · 오른쪽 드래그로 둘러보기'

canvas.onpointerdown = (e) => {
  quiet()
  if (riding && !overhead && (e.pointerType !== 'touch' || e.clientX >= innerWidth*.39)) return
  canvas.setPointerCapture(e.pointerId)
  if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.39 && !stick) {
    walk(0)
    stick = [e.clientX, e.clientY, e.pointerId]
    Object.assign($('stick').style, { left: e.clientX + 'px', top: e.clientY + 'px' })
    $('stick').firstElementChild.style.transform = ''
    $('stick').hidden = false
    return
  }
  drag = [e.clientX, e.clientY, e.pointerId]
}
const sensitivity = () => Math.min(1, camera.fov / 64)
canvas.onpointermove = (e) => {
  if (stick?.[2] === e.pointerId) {
    let x = e.clientX - stick[0],
      y = e.clientY - stick[1],
      r = Math.max(40, Math.hypot(x, y))
    sideways = x / r
    forward = -y / r
    $('stick').firstElementChild.style.transform =
      'translate(' + sideways * 30 + 'px,' + -forward * 30 + 'px)'
    return
  }
  if (drag?.[2] !== e.pointerId) return
  guide = false
  yaw -= (e.clientX - drag[0]) * 0.004 * sensitivity()
  pitch = clamp(pitch - (e.clientY - drag[1]) * 0.004 * sensitivity(), -1.39, 1.56)
  drag = [e.clientX, e.clientY, e.pointerId]
}
canvas.onlostpointercapture = (e) => {
  if (stick?.[2] === e.pointerId) endStick()
  if (drag?.[2] === e.pointerId) drag = null
}
canvas.onwheel = (e) => {
  specialFov = 0
  $('fov').value = clamp(+$('fov').value + e.deltaY * 0.024 * sensitivity(), 5, 85)
  resize()
}
let travelled = 0,
  sole = 1,
  footIndex = 0
let then = performance.now()
// Export read-only diagnostics for local integration tests.
export function state() {
  const pose=placement()
  return {
    x, z,
    site: pose.site,
    camera: camera.position.toArray(),
    driveTime: riding ? driveTime : null,
    bridge: onBridge() ? {
      s: z - well.foot, d: x - (well.left+well.right)/2,
      y: pose.height - entranceSite.floor,
    } : null,
    yaw, pitch,
    auto,
    ...sky.state(),
    pace: paceFactor,
    ray: u.rt.value,
    overhead: !!overhead,
    footIndex,
    level,
    height: belowArch ? riverDeck : pose.height,
    eyeHeight,
    inWater: belowArch || grounds.inPool(x, z),
    free: free.checked,
    frames: renderer.info.render.frame,
    district: stream.stats.world && { ...stream.stats.world },
  }
}
function render(now) {
  if (lost) {
    requestAnimationFrame(render)
    return
  }
  const elapsed = Math.max(0, now - then)
  const dt = Math.min(0.07, elapsed / 1000)
  then = now
  time += dt
  u.clock.value = time
  animateResort(time, u.evening.value)
  const key = (a, b) => +(keys.has(a) || keys.has(b))
  yaw += dt * 1.45 * sensitivity() * (+keys.has('ArrowLeft') - keys.has('ArrowRight'))
  pitch = clamp(
    pitch + dt * 1.09 * sensitivity() * (+keys.has('ArrowUp') - keys.has('ArrowDown')),
    overhead ? -1.565 : -1.39,
    1.56,
  )
  let f = forward + keys.has('KeyW') - keys.has('KeyS'),
    r = sideways + keys.has('KeyD') - keys.has('KeyA')
  if (f || r) aerial(false)
  const oldX = x, oldZ = z
  const factor = Math.min(8, paceFactor * (key('ShiftLeft', 'ShiftRight') ? 3 : 1))
  if (riding && (f || r)) walkFromCar()
  if (riding && !overhead) {
    runArrival(dt * factor)
    if (plan && +$('driveTime').dataset.plan) {
      plan(+$('driveTime').dataset.plan, camera)
      return frameReady()
    }
    return renderSite(elapsed, oldX, oldZ)
  }
  const bypass = free.checked && !auto
  // Advance the route controller too, including intermediate destinations and
  // level changes. Sky time, drag sensitivity and key rotation stay in real time.
  const ticks = Math.max(1, Math.ceil(dt * factor / .05))
  let requested = 0
  for (let tick = 0; tick < ticks; tick++) {
    const span=level===1 && onGallery(x,z,level) && z>galleryJoin.z && z<endZ
    const returning=!onStair && onReturn(x,z,level)
    const seconds = dt * factor / ticks * (span ? galleryPace : returning && auto ? returnPace : 1)
    const step = (seconds * 1.66) / Math.max(1, Math.hypot(f, r))
    const drivewayStep=!onStair && !level && onApproach(x,z,0)
    let dx = step * (r * Math.cos(yaw) - f * Math.sin(yaw)),
      dz = step * (-r * Math.sin(yaw) - f * Math.cos(yaw))
    if (!auto && (dx || dz)) {
      const [X,Z]=survey(x,z), [a,b]=planPoint(X+dx,Z+dz)
      dx=a-x
      dz=b-z
      if(!onStair)dx=returnStep(x,z,level,dx)
    }
    // If switched off while in a pool, let the walker reach the bank.
    const wading = $('wade').checked || belowArch || grounds.inPool(x, z)
    // Only enter the lower passage from water. A deck walker cannot
    // fall through the bridge or emerge through a balustrade.
    const pass = (a, b) => {
      if(!onStair && !level && onApproach(a,b,0))return bypass || streetPass(a,b)
      if (belowArch) return underArch(a,b) || (Math.abs(b-209)>=2.16 && grounds.inPool(a,b))
      if (underArch(a,b) && grounds.inPool(x,z)) return true
      return bypass ? grounds.explorable(a,b,level,x,z) : grounds.allowed(a,b,x,z,wading,level)
    }
    if (auto && route.length) {
      const target=walkTarget(route[0])
      const [a, b] = target,
        d = planDistance(x,z,a,b)
      if (level===0 && route[0]!==admittedCrossing && !onStair && x>240 && z>120) {
        if (awaitWalk(x,z,a,b,time)) {
          const turn=bearing(x,z,a-x,b-z)-yaw
          yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,seconds*3.5)
          continue
        }
        admittedCrossing=route[0]
      }
      const pace = (guide ? atriumPace(route[0], route.at(-1)) : undefined) ?? 1.58
      // Local metres vary across the survey seams. Cap a step by the
      // distance travelled on the built floor, preserving its plan segment.
      const budget=pace*seconds
      let move=Math.min(1,budget/Math.max(.00001,d))
      const onDrive=drivewayStep && onApproach(a,b,0)
      if(!onDrive && move<1 && planDistance(x,z,x+(a-x)*move,z+(b-z)*move)>budget*1.001){
        let lo=0,hi=move
        for(let i=0;i<10;i++){
          const f=(lo+hi)/2
          if(planDistance(x,z,x+(a-x)*f,z+(b-z)*f)>budget)hi=f
          else lo=f
        }
        move=lo
      }
      dx = (a - x) * move
      dz = (b - z) * move
      // The filmed apron is drawn in site metres. A straight segment
      // between inverse-projected keys can cut back through the shops.
      if(onDrive && move<1){
        const [X,Z]=survey(x,z), [A,B]=survey(a,b)
        const [u,v]=planPoint(X+(A-X)*move,Z+(B-Z)*move)
        dx=u-x
        dz=v-z
      }
      if (guide) {
        const look = !onStair && onApproach(x,z,level) ? null : corridor(x,z) || shopFloor(x,z)!=null || marataFloor(x,z)!=null ? null : onSite(x,z) ? hyattLook(x,z,dx,dz) : hotelLook(x, z, level, dx, dz, route.at(-1))
        const turn = (look ? bearing(x,z,look[0]-x,look[1]-z) : bearing(x,z,dx,dz)) - yaw
        yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, seconds * 3.5)
        pitch +=
          ((look
            ? look[2]
            : flights.some(([a, b]) => Math.abs(x - a) < 1.4 && z >= b && z <= b + 9) &&
                Math.abs(dz) > Math.abs(dx)
              ? Math.sign(dz) * 0.26
              : x > 52.4 && z > 46 && z < 54 && dz > 0
                ? -0.47
                : x < 16 && dx > 0 && z < 130
                  ? 0.18
                  : x < 20 && dx < 0
                    ? -0.265
                    : -0.088) -
            pitch) *
          Math.min(1, seconds * 2)
      }
      if (move === 1 && target===route[0]) {
        route.shift()
        if (!route.length) walk(0)
      }
      if (!pass(x + dx, z + dz)) {
        walk(0)
        dx = dz = 0
      }
    } else if (auto && x > coast(z) + 7.7) {
      dx = -seconds * 1.55 * Math.sin(yaw)
      dz = -seconds * 1.55 * Math.cos(yaw)
      if (!pass(x + dx, z + dz)) {
        walk(0)
        dx = dz = 0
      }
    } else if (auto) {
      dz = seconds * auto * 1.55
      dx = coast(z + dz) - coast(z) + clamp(coast(z) + 2.35 - x, -1, 1) * seconds
      if (z + dz > 264 || z + dz < -140) walk(0)
    }
    // Check a diagonal as a single motion before resolving a slide along
    // either axis. Substeps keep low frame rates from skipping thin obstacles.
    // An inverse-projected step can straddle the seam between the
    // portico and the lower hall. Subdivide and slide in site metres.
    const nearCourt=!auto && !level && !onStair && x>130 && x<155 && z> -40 && z<15
    const siteStep=nearCourt || (drivewayStep && onApproach(x+dx,z+dz,0))
    const startSite=siteStep && survey(x,z), endSite=siteStep && survey(x+dx,z+dz)
    const steps = Math.ceil((siteStep ? Math.hypot(endSite[0]-startSite[0],endSite[1]-startSite[1]) : Math.hypot(dx,dz)) / 0.085)
    for (let i = 0; i < steps; i++) {
      const lastX = x,
        lastZ = z
      let a=dx/steps,b=dz/steps
      if(siteStep && steps>1){
        const t=(i+1)/steps
        const [u,v]=planPoint(startSite[0]+(endSite[0]-startSite[0])*t,startSite[1]+(endSite[1]-startSite[1])*t)
        a=u-x
        b=v-z
      }
      if (pass(x + a, z + b)) {
        x += a
        z += b
      } else if(nearCourt){
        const [X,Z]=survey(x,z)
        const stepX=(endSite[0]-startSite[0])/steps, stepZ=(endSite[1]-startSite[1])/steps
        const across=planPoint(X+stepX,Z), along=planPoint(X,Z+stepZ)
        if(Math.abs(stepZ)>1e-7 && pass(...along)){[x,z]=along}
        else if(Math.abs(stepX)>1e-7 && pass(...across)){[x,z]=across}
        else break
      } else {
        const next = !bypass && grounds.slideBridge(x, z, a, b)
        if (next && pass(...next)) {
          ;[x, z] = next
        } else if (b && pass(x, z + b)) z += b
        else if (a && pass(x + a, z)) x += a
        else break
      }
      if(!level && !onStair && onApproach(x,z,0)){
        const [u,v]=stairCoordinates(x,z)
        if((!auto || route[0]===firstStep) && u>=well.left+.26 && u<=well.right-.26 && v>=well.foot && v<well.foot+.18 &&
            stairCoordinates(lastX,lastZ)[1]<well.foot){
          x=u; z=v; yaw-=stairTurn; onStair=true
          break
        }
        continue
      }
      belowArch = underArch(x,z) && (belowArch || grounds.inPool(lastX,lastZ))
      if(level===1 && lastZ>=well.head && z<well.head && x>=well.left && x<=well.right)onStair=true
      level = centralLevel(x, z, advanceFloor(x, z, level, lastX, lastZ))
      if(onStair && z>=well.head){level=1;onStair=false}
      if(onStair && z<well.foot && (!auto || route[0]===apron) && z<lastZ){
        ;[x,z]=stairExit(x,z)
        yaw+=stairTurn; level=0; onStair=false
        break
      }
    }
    requested += planDistance(x,z,x-dx,z-dz)
  }
  const stride = planDistance(oldX,oldZ,x,z)
  if (stride > 0.0001) {
    leaveView()
    if (free.checked && grounds.allowed(x, z, x, z, true, level)) {
      safeLevel = level
      safeX = x
      safeZ = z
    }
  }
  if (!free.checked) {
    blockedTime = (f || r) && stride < 0.9 * requested ? blockedTime + dt : 0
    if (blockedTime > 0.58) hintUntil = time + 3.5
    if (passage.hidden !== time >= hintUntil) updatePassage()
  }
  travelled += stride
  if (travelled > 0.69) {
    const a = Math.atan2(z - oldZ, x - oldX)
    if (x < coast(z) + 9)
      u.foot.value[footIndex++ % 24].set(
        x - 0.09 * sole * Math.sin(a),
        z + 0.09 * sole * Math.cos(a),
        a,
        sole,
      )
    sole *= -1
    travelled = 0
  }
  phase += stride * 4.15
  const swimming = belowArch || (!onApproach(x,z,level) && grounds.inPool(x, z))
  if (preset !== 36 && preset !== 65) {
    const waterEye = z>166 ? .52 : inSplash(x, z) ? 1.37 : entryEye(x, z)
    eyeHeight = T.MathUtils.damp(eyeHeight, swimming ? waterEye : preset===driveStart ? 1.33 : preset===seaPlace ? seaView[8] : railEyes[preset-railStart] ?? 1.64, 5, dt)
  }
  const view=placement()
  const floor = belowArch ? riverDeck : view.height
  // Ease only the eye across the fan hall nosings. Feet and collision
  // queries stay on the flat tread, including when walking backwards.
  const onTreads=x>=61.55 && x<78.75 && z>=-4.95 && z<11.7 && Math.abs(floorY-floor)<.3
  floorY = free.checked || onTreads ? T.MathUtils.damp(floorY, floor, 10, dt) : floor
  camera.position.set(
    x,
    floorY + eyeHeight + (!swimming && $('bob').checked ? 0.019 * Math.sin(phase * 2) : 0),
    z,
  )
  camera.position.x=view.site[0]
  camera.position.z=view.site[1]
  if (preset === 38 || preset === 39) camera.position.set(59, 68, 120)
  if (preset === 41) camera.position.set(53, 83, 136)
  if (preset === 56) camera.position.set(67.76, 65.61, 101.31)
  if (preset === 57) camera.position.set(38.29, 79.72, 105.25)
  if (preset === 58) camera.position.set(59, 63, 101.66)
  if (preset === 62) camera.position.set(56.3, 64.5, 110.9)
  if (overhead) camera.position.copy(overhead.position)
  camera.rotation.set(pitch, yaw+(overhead?0:view.turn), 0, 'YXZ')
  renderSite(elapsed, oldX, oldZ)
}
function renderSite(elapsed, oldX, oldZ) {
  sky.advance(elapsed, camera.position.z, false, camera.position.x)
  if (sound)
    sound.gain.value =
      (0.15 + 0.055 * Math.sin(1.63 * time) + 0.027 * Math.sin(2.39 * time)) *
      clamp(1 - (x - coast(z)) * 0.047, 0.5, 1.15)
  stream.update(camera, x - oldX, z - oldZ, auto && !riding ? route : [])
  grounds.reflect(renderer, camera, !overhead && onGallery(x,z,level) ? {x,y:grounds.height(x,z,level)+eyeHeight,z} : null)
  stream.drawVisible(camera, draw)
  frameReady()
}
function frameReady() {
  if (!lost && !$('loading').hidden) {
    $('loading').hidden = true
    window.dispatchEvent(new Event('tumon-ready'))
  }
  requestAnimationFrame(render)
}
requestAnimationFrame(render)
