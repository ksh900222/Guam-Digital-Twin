import { parkingPoint, portals, garageFoot } from './hotel-sites.js'
import { bay } from './drive-path.js'
import { station, drivePose } from './drive-grid.js'
import { offset, deltaX, deltaZ } from './site-grid.js'
// Metres relative to the G landing. The overhead link, not the canopy
// silhouette, fixes the two openings and the turn into the covered drive.
export const splitter = [105.4, 92.6]
const island = [125, 105.5]
export const monument = [95.4, 64]
export const stopPier = [108, 59.6]
// Garden return behind the two bays. The turn is inferred between the
// street photograph and the view from the link, not a surveyed bus lane.
export const gardenEdge = 98.12
export const gLanding = [68.82, 119.65]
// G runs on the *pool* side of the screened upper walk (04:30 and
// 11:16–11:30). The van bay below the stair and the three existing
// supports fix the available spans. The two crossings are interpolated.
// [station z, garden edge x, building edge x].
export const courtRows = [
  [-11.2,95.1,114.8],[-7.2,95.1,114.8],[-5.7,95.1,108.86],[5,95.1,108.86],
  [7,95.1,108.86],[8.9,93.7,108.86],[9.6,93.4,110.1],
  [12,92.1,113.5],[16,89.2,115.76],[20,86.4,117.2],
  [24,83.8,118.3],[28,81.2,119.1],[31.5,79.1,119.6],
]
// The left kerb leaves the G drive at fork and turns back around the
// front of the elephant island. Before it, both drives share one apron.
const fork = 40, nose = 84.1
export const gardenRows = [
  [31.5,79.1,101.2],[34,78.0,100.7],[37,76.9,100.5],[fork,75.78,100.4],
  [fork+.05,nose,100.4],[44,85.3,100.3],[46,86.5,100.3],[50,88.6,100.3],
  [52,90.3,100.3],[53.6,91.4,100.3],[54,91.8,115.4],
  [56,93.6,116.5],[58,95.1,116.5],[59,98.6,116.5],
  [60,99.6,116.5],[62,100.7,116.4],[65,102.2,116],[68,104.6,115],
  [74,105,114.3],[77,105,114.16],[84.2,105,114.16],
]
// The through drive sweeps around the lawn outside the parking fork.
// Keep both kerbs on the shared apron, then ease back to the fixed G bay.
// Intermediate stations are estimates from the drive and the roof plan.
export const pickupRows = [
  // Cross sections are oblique after site placement. Check the perpendicular
  // distance on the finished mesh, not the local difference between x values.
  [fork,75.78,nose],[44,74.39,82.6],[48,73.09,81.2],[52,71.9,79.8],
  [56,70.7,78.4],[60,69.51,77.1],[64,68.51,76],[68,67.62,74.9],
  [72,66.82,73.8],[75,66.05,73.05],[77.4,65.2,72.6],[80,64.1,72.1],
  [82,63,71.6],[84,62.1,70.8],[86,61.39,69.97],[88,60.68,68.67],
  [90,60.32,67.85],[93,60.2,67.28],[96,60.2,67.28],[98,60.2,67.38],
  [99,60.2,67.7],[100.8,60.2,68.8],
]
// Right-hand kerb at a station, for planting and walls set back from it.
export function gardenKerb(z) {
  const rows = z<gardenRows[0][0] ? courtRows : z<fork ? gardenRows : pickupRows
  const i = Math.max(1, rows.findIndex(row => row[0]>=z))
  const [a,l] = rows[i-1], [b,L] = rows[i]
  return l+(L-l)*(z-a)/(b-a)
}
export const inPickup = (x,z) => x>=60.2 && x<=monument[0] && onRibbon(x,z,pickupRows)
// The two parked cars occupy a side bay. The signed parking throat is
// visible from the garden lane before turning at the elephant (05:12–14).
export const parkingRows = [
  [31.5,104.9,119.6],[32,104.9,119.6],[37,105.7,119.5],[41,108.6,118.7],
]
// Leave the stair frontage clear. Both cars are in the side bay.
export const courtCars = [[112.6,32.3,0xf1eeea],[116.65,34.25,0x645e56]]
// Vehicles stay rigid even where the two paving grids meet.
export const shuttle = [119.7,88.21]
function parked(x,z,[a,b],w,d) {
  const t=offset(x,z)-offset(a,b)
  return Math.abs(x-a+t*deltaX)<w && Math.abs(z-b+t*deltaZ)<d
}
export const apronCones = [16,18.5,21,23.5,26,29,32].map(z => [gardenKerb(z)+.34,z])
export const cones = [36,38.6,41.4,44]
// OSM ways 831547140 / 831547141 (© OpenStreetMap contributors).
// The bend inside the covered section is interpolated.
export const parkingAxis = x => 44.12 + (x-116)*(x<116 ? -.38 : .58)
export const parkingEnd = 134
function onRibbon(x,z,rows) {
  if (z<rows[0][0] || z>rows.at(-1)[0]) return false
  for (let i=1;i<rows.length;i++) {
    const [b,L,R]=rows[i]
    if (z>b) continue
    const [a,l,r]=rows[i-1], t=(z-a)/(b-a)
    return x>l+t*(L-l)+.33 && x<r+t*(R-r)-.33
  }
  return false
}
// All boundaries in model metres. The ramp interpolation is for the
// walker's eye only. Individual treads are built to the same extents.
// exterior-9ff6a87. Fit the original 9.15 m opening on the rigid stair
// plate. Only the vertical rise changes to meet the occupied hotel floor.
export const well = {left:101.705,right:103.625,foot:12.05,landing:10.65,
  steps:15,tread:.265,rest:1.2}
well.run=well.steps*well.tread
well.head=well.foot+2*well.run+well.rest
export function inSharedCourt(x, z) {
  if (inPickup(x,z)) return true
  if (x < 75 || x > parkingEnd || z < courtRows[0][0] || z > gardenRows.at(-1)[0]) return false
  if (z>=15.5 && z<=32.5 && apronCones.some(([a,b])=>Math.abs(x-a)<.42 && Math.abs(z-b)<.42))return false
  if (courtCars.some(car => parked(x,z,car,1.39,2.85))) return false
  if (x>110.74 && x<118 && z< -8.94) return false // service bay behind the kerb
  // Stair stringers and the planted return.
  if (z>well.foot-.3 && z<well.head+.09 && x>101 && x<well.left) return false
  if (z>=well.landing-.22 && z<=well.head && x>=well.left-.12 && x<=105.3) return false
  if (z>=30.4 && z<46 && x>96.92 && x<101.55) return false
  if (x>101.49 && x<104.51 && z>65.55 && z<67.45) return false
  if (Math.abs(z-stopPier[1])<1.13 && x>stopPier[0]-1.43 && x<stopPier[0]+2.53) return false
  if (Math.abs(x-96.8)<.5 && cones.some(b=>Math.abs(z-b)<.5)) return false
  if (x>99 && x<parkingEnd-.35 && Math.abs(z-parkingAxis(x))<2.58) return true
  return z<=courtRows.at(-1)[0] ? onRibbon(x,z,courtRows) :
    onRibbon(x,z,gardenRows) || onRibbon(x,z,parkingRows)
}
export const approachArea = (x, z) => x >= 81 && x <= 228 && z >= 82 && z < 109.4
export function approachPass(x, z) {
  if (parked(x,z,shuttle,2.79,1.24)) return false
  if (Math.abs(x - 147.15) < 0.36 && Math.abs(z - 86.1) < 1.55) return false
  if (x < 87.9) return z > 101.26 && z < 108.68
  if (x >= 162) return x <= 226 && Math.abs(z - feeder(x)) < 5.37
  if (z >= 84.2 && z < 84.78 && x > 105.33 && x < 113.83) return true
  if (z < 84.78 || z > 108.57) return false
  if (x < 88.75 && z < 101.13) return false
  if (x < 102.3 && z < 95.82 && (x < gardenEdge + .32 || z < 87.32)) return false
  if (x < 105.32 && z < 85.83) return false
  if (x >= 102.28 && x < 106.72 && Math.abs(z - splitter[1]) < 1.07) return false
  if (x < 109 && x > 102.27 && z > 99.83) return false
  if (x >= 109 && z > 100.1 && x < island[0]) return false
  if (x >= island[0] && Math.hypot(x - island[0], z - island[1]) < 5.4) return false
  if (x >= 131 && z > Math.max(x > 147 ? 101.84 : 98.14, 105.31 - (x - 136.5) * 0.98)) return false
  if (x >= 130 && z < 86.7) return false
  return true
}
const outward = [
  [71.5, 111.4],
  // Pedestrian strip behind the parked sedan, clear of its rear corner.
  [71.5, 108.68],
  [78.4, 108.42],
  [85, 107.94],
  [89, 106.7],
  [91.5, 102.58],
  [94.36, 98.21],
  [99.42, 97.67],
  [107.71, 97.6],
  [115, 97.6],
  [125, 97.6],
  [132, 98.9],
  [140, 97],
  [159, 97],
]
// Pass the luggage carts, clear the stone pier on its seaward side and
// arrive in the up lane. Stay on G so both tours can be retraced on foot.
const back = outward.slice().reverse().concat([
  [71.36, 112.15], [70.64, 112.66], [68.11, 112.86],
  [67.38, 113.74], [67.38, 117.8], [68.46, 119.12], gLanding,
])
const viaGate = [[116.5, 94.81], [111, 96.3], ...back.slice(5)]
const around = [
  [107, 89.6],
  [112, 88.2],
  [116, 91.46], [119, 91.82],
  [129, 94.21],
  [134, 100.24],
  [136.45, 104.14],
]
export const approachViews = [
  ['thani-gate', '두짓타니 · 연결동 남쪽 → G층 입구', ...viaGate[0], 1.652, 0.102, 0, viaGate],
  ['thani-road', '두짓타니 · 갈림길 → G층 정문', ...back[0], 1.52, -0.045, 0, back],
  ['thani-out', 'G층 · 정문에서 외부길로', ...outward[0], 0, -0.065, 0, outward],
  ['thani-link', '두짓타니 · 연결로 아래', ...around[0], -1.52, 0.035, 0, around],
]

// The side feeder connects to the garage at G. The footage stops inside
// the entry. The aisle between the two mouths is a circulation estimate.
const [enter, leave] = portals
const bends = [
  [150, 101.8], [143, 105.1], [136, 111.5], [128, 115],
  parkingPoint(42, enter), parkingPoint(32, enter), parkingPoint(24, enter),
  parkingPoint(18.34, enter + 2.34), parkingPoint(16, enter + 8),
  parkingPoint(18.34, leave - 2.34), parkingPoint(24, leave),
  parkingPoint(32, leave), parkingPoint(47, leave), [150, 112], [157, 100],
]
const nodes = []
for (let i = 0; i < bends.length - 1; i++) {
  for (let j = 0; j < 6; j++) {
    const t = j / 6
    nodes.push(
      [0, 1].map((axis) => {
        const [a, b, c, d] = [-1, 0, 1, 2].map(
          (k) => bends[Math.max(0, Math.min(bends.length - 1, i + k))][axis],
        )
        return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
      }),
    )
  }
}
nodes.push(bends.at(-1))
export const garageLane = nodes.map(([x, z], i) => {
  const [a, b] = nodes[Math.max(0, i - 1)],
    [c, d] = nodes[Math.min(i + 1, nodes.length - 1)]
  const l = Math.hypot(c - a, d - b)
  return offset => [x - ((d - b) * offset) / l, z + ((c - a) * offset) / l]
})
// The pedestrian strip shares the apron level and ends at the inset
// glazing, leaving the space occupied by the stop pier impassable.
export function inGarageLane(x, z) {
  if (x < 95 || x > 161 || z < 96 || z > 148) return false
  for (let i=1;i<garageFoot.length;i++) {
    const [a,b]=garageFoot[i-1], dx=garageFoot[i][0]-a, dz=garageFoot[i][1]-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    if ((x-a-t*dx)**2+(z-b-t*dz)**2 <= .91**2) return true
  }
  for (let i = 1; i < nodes.length; i++) {
    const [a, b] = nodes[i - 1]
    if (Math.abs(x - a) > 8 || Math.abs(z - b) > 8) continue
    const dx = nodes[i][0] - a, dz = nodes[i][1] - b
    const t = Math.max(0, Math.min(1, ((x-a)*dx + (z-b)*dz) / (dx*dx + dz*dz)))
    if ((x-a-t*dx)**2 + (z-b-t*dz)**2 <= 2.85**2) return true
  }
  return false
}
// Preserve the original bookmark and numeric place index.
approachViews.push([
  'thani-canopy',
  '두짓타니 · G층 주차장과 컨벤션센터 외관',
  ...nodes[21],
  2.04,
  0.28,
  0,
  nodes.slice(21).concat([[158, 98]], back.slice(1)),
])

// Join the traced inland bend near (206,102) and stop walkers on the
// hotel side of Pale San Vitores rather than crossing the wider road.
export const feeder = (x) => (x < 206 ? 96 + ((x - 162) * 6) / 44 : 102 - (x - 206) * 0.3)
// Join the Route 14 apron at x=226. The raised pavement is 73 mm
// above this centreline. Clamp the overshoot buried beneath the road.
export const thaniApron = 3.96
export const feederHeight = (x) => (thaniApron - 4.26 - 0.073) * Math.min(1, Math.max(0, (x - 202) / 24))
const sidewalk = [226, 218, 212, 206, 199, 190, 180, 171, 162].map((x) => [x, feeder(x) - 4.51])
// One walkable G-level connection. Keep the turn to the lobby road and
// the south feeder separate. This is not a claim about signed traffic flow.
// Both tours sample the same metre grid as the exterior builder. Sample
// densely across the hotel grid seams where local interpolation is nonlinear.
const driveIn=Array.from({length:161},(_,i)=>station(...drivePose(i/4)))
const through=driveIn.slice(11*4)
export const fromDropoff=[station(...bay(13.65,.82)),[71.5,106.82],[71.5,108.68],...back.slice(outward.length-1)]
export const sharedView = [
  'dusit-court', '두짓비치 · 원형 현관 → 두짓타니 G층', ...through[0], 1.5, .063, 0,
  through.concat(fromDropoff),
]
export const vehicleView = [
  'thani-drive', '14번 도로 · 두짓타니 G층 진입', ...driveIn[0], Math.PI, .02, 0, driveIn,
]
const signStart = (23-11)*4
approachViews.splice(1, 0, [
  'thani-sign', '두짓타니 · 코끼리 조형물', ...sharedView[7][signStart], 3.39, .036, 0,
  sharedView[7].slice(signStart),
])
approachViews.push([
  'thani-street',
  '두짓타니 · 대로 쪽 인도 → G층 입구',
  ...sidewalk[0],
  1.9,
  -0.03,
  0,
  sidewalk.concat(
    [
      [159, 90.41], [148, 90.1], [144, 87.97], [133, 87.97],
      [130.14, 87.46], [129.27, 86.93], [127.65, 85.36], [123.4, 84.98], [116.1, 84.98], [107.1, 85.23],
      [105.82, 86.75], [104.13, 89.03], [102.16, 89.6],
      [100.61, 91.16], [100.12, 94.09], [99.42, 96.2],
    ],
    back.slice(6),
  ),
])
