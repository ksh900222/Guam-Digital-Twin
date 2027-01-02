import assert from 'node:assert/strict'
import { diningPlan, hotelHeight, hotelPass, hotelViews, retailLip, shopfrontWalk } from '../public/hotel-route.js'
import { garageFoot, parkingPoint, portals } from '../public/hotel-sites.js'
import { fromDropoff, garageLane, inGarageLane } from '../public/approach-plan.js'
import { arrivalSample } from '../public/drive-grid.js'

const start = name => hotelViews.find(v=>v[0]===name).slice(2,4)
function bothWays(level, path, height) {
  for (const points of [path,[...path].reverse()]) {
    let [x,z] = points[0]
    let h = hotelHeight(x,z,level,4.17)
    for (const [X,Z] of points.slice(1)) {
      const n = Math.ceil(Math.hypot(X-x,Z-z)/.025)
      for (let i=n;i>0;i--) {
        const a=x+(X-x)/i, b=z+(Z-z)/i
        assert(hotelPass(a,b,level,false,x,z),'blocked at '+[level,a,b])
        const y=hotelHeight(a,b,level,4.17)
        const nosings=level===1 && Math.max(z,b)<=2.74 && Math.min(z,b)>-4.95
          ? [0,.4].reduce((n,d)=>n+Number(a>=retailLip(b)+d)-Number(x>=retailLip(z)+d),0) : 0
        assert(Math.abs(y-h-.12*nosings)<.025,'step at '+[level,a,b,h,y])
        if(height!==undefined)assert(Math.abs(y-height)<.01)
        x=a;z=b;h=y
      }
    }
  }
}
for(const z of [116.30,120.50,122.93])assert(hotelPass(65.2,z,2))
for(const [x,z] of diningPlan.alfredoTables)assert(!hotelPass(x,z,2))
assert(!hotelPass(74.18,125.45,2))
assert(!hotelPass(74.18,127.58,2))
bothWays(2,[start('alfredos'),[73.14,126.48],[72.27,125.24],[65.59,125.12],[65.59,112.13]],12.92)
bothWays(2,[[76.91,126.31],[69.7,126.41],[65.2,122.93],[58.41,122.93]],12.92)
bothWays(1,[start('retail-steps'),[72.44,1.51],...shopfrontWalk.slice(4,8)])
bothWays(1,[[63.46,-2.15],[68.83,-2.15],[68.83,.76]])
assert(Math.abs(hotelHeight(76.11,.85,1,4.17)-hotelHeight(...start('retail-steps'),1,4.17)-.24)<1e-5)
const {x,z}=arrivalSample(40)
// The street-side part of the walk is owned by the filmed approach.
// From the near sill onward it must also be continuous on the hotel grid.
bothWays(0,fromDropoff.slice(2,5),4.26)
assert(Math.hypot(x-fromDropoff[0][0],z-fromDropoff[0][1])<2.1)
bothWays(0,[garageLane[24](0),...garageFoot],4.26)
for(const portal of portals)assert(inGarageLane(...parkingPoint(32,portal)))
assert(!inGarageLane(...parkingPoint(37.69,portals[0]+4.28)))
assert(!inGarageLane(...parkingPoint(33,45)))
console.log('Dining, shop steps, hotel threshold, garage side walk and dual portals passed')
