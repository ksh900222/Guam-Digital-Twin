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
  [71.5, 107.94],
  [76.52, 107.94],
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

// The bend behind the sign is partly concealed. Interpolate the return to
// the shared forecourt; do not infer a doorway through the tower wall.
const bends = [
  [150, 101.8],
  [143, 105.1],
  [136, 111.5],
  [128, 115],
  [115, 116.5],
  [107, 120],
  [103, 126],
  [101.5, 133],
  [105, 138.8],
  [114, 141],
  [125, 137.8],
  [138, 127],
  [150, 112],
  [157, 100],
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
export const ascent = nodes.map(([x, z], i) => {
  const [a, b] = nodes[Math.max(0, i - 1)],
    [c, d] = nodes[Math.min(i + 1, nodes.length - 1)]
  const l = Math.hypot(c - a, d - b)
  const t = Math.min(1, i / 33, (nodes.length - 1 - i) / 29)
  const height = 4.33 * t * t * (3 - 2 * t)
  return (offset) => [x - ((d - b) * offset) / l, z + ((c - a) * offset) / l, height]
})
// Triangle interpolation uses exactly the same cross-sections as the mesh.
export function rampHeight(x, z) {
  if (x < 96 || x > 161 || z < 99 || z > 145) return
  const dx = x - 99.21,
    dz = z - 130.44
  if (Math.abs(dx * 0.932 + dz * 0.363) < 1.21 && Math.abs(dz * 0.932 - dx * 0.363) < 2.71) return
  for (const [a, b, c, den] of faces) {
    if (Math.abs(x - a[0]) > 9 || Math.abs(z - a[1]) > 9) continue
    const u = ((x - a[0]) * (c[1] - a[1]) - (z - a[1]) * (c[0] - a[0])) / den
    const v = ((z - a[1]) * (b[0] - a[0]) - (x - a[0]) * (b[1] - a[1])) / den
    if (u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001) return a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2])
  }
}
const faces = []
for (let i = 1; i < ascent.length; i++) {
  const a = ascent[i - 1](-2.85),
    b = ascent[i - 1](2.85),
    c = ascent[i](2.85),
    d = ascent[i](-2.85)
  for (const [p, q, r] of [
    [a, b, c],
    [a, c, d],
  ])
    faces.push([p, q, r, (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])])
}
const loop = ascent.map((section) => section(0).slice(0, 2))
approachViews.push([
  'thani-canopy',
  '두짓타니 · 상층 승하차장 순환로',
  ...loop[24],
  1.81,
  0.026,
  0,
  loop.slice(24).concat([[158, 98]], back.slice(1)),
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
const through = [
  [142.29,-25.67], [142.2,-21], [142.2,-17.3], [134.23,-17.3], [134.23,-12.72],
  [120,-15.18],[116,-14.99],[112.7,-14.56],[111,-14.21],
  [109.5,-13.8],[108,-13.1],[106,-11.91],[104,-9.19],[102.4,-5.9],
  // ENrdGG_cBxw 03:28. From the Beach terrace the through lane is
  // outside the screened link. Fit the sweep in world metres because
  // the two survey grids compress the approach by different amounts.
  [100.95,-2.5],[99.3,2],[97.6,7.6],[96.32,11.9],[93.2,15.4],[91.12,18.2],
  [87.93,22.72],[84.23,29],[80.15,36.49],
]
// One left bend remains, under the canopy. Exit on foot from the moving
// lane toward the G door without a reverse turn in front of the shuttle.
const pickupWalk = [
  [76.02,50.07],[72.8,61.77],[70.56,70.27],[68.9,77.47],
  [68,81.87],[67,84.54],[65.73,87.7],[64.56,90],[63.93,92.5],[63.7,94.5],[63.68,96],
  [63.96,98.12],[64.81,100.08],[65.89,101.84],[67.7,103.08],[69.72,103.15],
  [70.35,103.18],[71.02,104.06],[71.45,105.16],[71.5,106.82],[71.5,108.68],
]
// Step off the new drive into the existing pedestrian route. Reuse the
// actual waypoints (including the G landing used by the gaze controller).
const dropoff = pickupWalk.findIndex(([x]) => x===70.35)
export const fromDropoff = pickupWalk.slice(dropoff).concat(back.slice(outward.length - 1))
export const sharedView = [
  'dusit-court', '두짓비치 · 원형 현관 → 두짓타니 G층', ...through[0], 2.74, .063, 0,
  through.concat(pickupWalk, back.slice(outward.length-1)),
]
// Driver's view, 09:34–10:14. South-west along Route 14 with the rotunda
// on the right, right turn between it and the grill, under the link and
// on to the G canopy. The Route 14 lane position is estimated.
const driveIn = [
  // Run inside the kerb lane, not over the dashed divider at x=166.65.
  [164.83,-62],[164.82,-48],[164.82,-36],[164.71,-28],[164.12,-23.5],[162.4,-20.18],
  [159,-18.43],[154.5,-17.39],[148,-16.98],[141,-16.86],[135.35,-16.55],[134.2,-16.49],[127,-16.08],
  [120,-15.47],[116,-15.02],
  ...through.slice(through.findIndex(([x]) => x===112.7)), ...pickupWalk.slice(0,dropoff),
  // Remain parallel to the loading curb, alongside the parked van.
  [71.3,102.745],[74.8,102.745],
]
export const vehicleView = [
  'thani-drive', '14번 도로 · 두짓타니 G층 진입', ...driveIn[0], 2.801, .02, 0, driveIn,
]
// Start where the elephant is about 23 m ahead, left of the open lawn.
const signStart = through.length - 3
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
