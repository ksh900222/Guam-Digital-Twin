import { southWalk, landingWalk, northWalk, deskWalk, well } from './hotel-route.js'
import { stairExit } from './drive-arrival.js'
import { station } from './drive-grid.js'
import { pose } from './drive-path.js'

// Follow the actual vehicle court up to the open foot of the stair.
// A step across the threshold changes the walking axes, never the mesh.
const mid=(well.left+well.right)/2
export const apron=stairExit(mid,well.foot-.56)
export const firstStep=[mid,well.foot+.16]
const route=Array.from({length:33},(_,i)=>station(...pose(9+i/4)))
const climb=[apron,firstStep,[mid,well.head+.38],[103.61,22.05],...southWalk.slice(1),
  [94.42,-3.66],[93.28,-4.69],...landingWalk.slice(0,-1)]
const reception=[...northWalk.slice(1,4),...deskWalk]
const arrival=[...route,...climb,...reception,[68.91,-17.84]]
const departure=arrival.slice().reverse()
const approach=[...route.slice(4),...climb,...reception,arrival.at(-1)]
const drop=[...route.slice(20),...climb,...reception]
const pickup=drop.slice().reverse()
const cafe=[...route.slice(28),...climb,landingWalk.at(-1),[76.65,.53]]
const crossing=[...route,...climb,...reception]
export const arrivalViews = [
  ['entry', '14번 도로 → 구름다리 → 프런트', arrival, 0, 0.12],
  ['exit', '프런트 → 계단 → 14번 도로', departure, 1, -0.035],
  ['south', '수족관 쪽에서 계단으로', approach, 0, 0.13],
  ['drive', '교각 아래에서 로비로', drop, 0, 0.05],
  ['pickup', '로비에서 교각 아래로', pickup, 1, -0.08],
  ['cafe', '계단에서 카페로', cafe, 0, 0.045],
  ['court', '시그릴에서 로비까지', crossing, 0, 0.14],
].map(([id, title, path, level, p]) => {
  const [[x, z], [a, b]] = path
  return [
    'db-' + id,
    '두짓비치 · ' + title,
    x,
    z,
    Math.atan2(x - a, z - b),
    p,
    level,
    path,
  ]
})
