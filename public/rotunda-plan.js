import { survey } from './site-grid.js'
// exterior-9ff6a87, drive-study.js. Retain both curb polygons in the
// filmed grid. Translate the fork as a unit below the existing shop walk.
export const forkPoint=(x,z)=>[159.5+x,-16.48+z]
export const entry = {
  left: [-34.38,4.84], fold: [-35.46,-4.62], right: [-25.96,-10.08],
}
export const throughIsland = [
  [-39.93, -1.61],[-40.22, -1.14],[-40.87, -0.93],[-55, -1.78],
  [-55, -4.4],[-49, -3.88],[-40.69, -2.97],[-40.12, -2.74],
].map(p=>forkPoint(...p))
export const taxiIsland = [
  [-33.58, -3.87],[-34.05, -3.4],[-35.17, -3.52],[-37.97, -7.39],
  [-42, -8.52],[-44.41, -8.91],[-44.67, -9.38],[-44.46, -9.81],
  [-43.84, -10.11],[-40.6, -10.27],[-38.16, -9.83],[-34.11, -4.97],
].map(p=>forkPoint(...p))
export const closure = Array.from({length:6},(_,j)=>forkPoint(-33.48+j*1.75,-3.37+j*.31))
export const taxi = [...forkPoint(-42,-5.83),-1.94]
// Fit the original unequal pier widths to the opening between the shops.
const grillScale=9.42/(6.06+3.21/2+5+1.68/2)
export const grillPiers=[[-6.06,3.21],[5,1.68]].map(([u,w])=>[(u+.9125)*grillScale,w*grillScale])

function onIsland(points,x,z){
  let inside=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[j],[c,d]=points[i],u=c-a,v=d-b
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
    if((x-a-u*t)**2+(z-b-v*t)**2<.34**2)return true
    if((b>z)!==(d>z) && x<a+(z-b)*u/v)inside=!inside
  }
  return inside
}
export function forkPass(x,z){
  if(x<104.5 || x>135.1 || z< -30.8 || z> -17)return
  if(onIsland(throughIsland,x,z)||onIsland(taxiIsland,x,z))return false
  if(closure.some(([a,b])=>(x-a)**2+(z-b)**2<.42**2))return false
  const [a,b,angle]=taxi,dx=x-a,dz=z-b
  if(Math.abs(dx*Math.cos(angle)-dz*Math.sin(angle))<1.36 &&
     Math.abs(dx*Math.sin(angle)+dz*Math.cos(angle))<2.71)return false
  // The outer lane runs below the upper shop floor and turns behind
  // the directory. Its throat ends beside the existing elevator.
  if(x<109.5 && z< -19.5)return false
  if(x<127.74 || z> -22.08 && x<133.12 ||
    x<130.07 && z> -26.64)return true
}

// N7. Centre and bearings fitted to the circular roof and vehicle gap.
// Local angles run from the hotel (-X) towards the Hard Rock end (-Z).
export const rotunda = { x: 142.25, z: -26.5, r: 6.75, n: 10 }
const { x: X, z: Z, r: R, n } = rotunda
export const bayAngle = (2 * Math.PI) / n
export const rim = (sector, d = R, t = 0) => {
  const a = sector * bayAngle
  return [X - d * Math.cos(a) + t * Math.sin(a), Z - d * Math.sin(a) - t * Math.cos(a)]
}
export const pots = [rim(-1, 6, -0.72), rim(1, 5.96, 0.79), rim(1.66, 5.94)]
export const pillars = Array.from({ length: n }, (_, i) => rim(i))
export const aquariumSetback = 6.3
// The drum is a rigid translation. Map the walker into that same frame
// even when the inverse grid puts a pier in the aquarium or drive parcel.
export const courtCenter = survey(X,Z)
const fixtures = [...pillars,...pots]
export function courtObstacle(x,z){
  if(x<130 || x>155 || z< -40 || z>15)return false
  const [u,v]=survey(x,z)
  const a=u-courtCenter[0]+X, b=v-courtCenter[1]+Z
  if(Math.abs(a-X)>R+.71 || Math.abs(b-Z)>R+.71)return false
  // Fixed jambs and sidelights, with an open centre between each pair.
  for(const face of [.5,9.5]){
    const angle=face*bayAngle, dx=X-a, dz=Z-b
    const t=Math.abs(dx*Math.sin(angle)-dz*Math.cos(angle))
    if(t>.79 && t<2.14 && Math.abs(dx*Math.cos(angle)+dz*Math.sin(angle)-R*Math.cos(bayAngle/2))<.29)return true
  }
  return fixtures.some(([px,pz])=>(a-px)**2+(b-pz)**2 < .71**2)
}
// A threshold can cross a plan boundary. Evaluate the two door spans
// where the leaves slide, in the rigid portico frame.
export function courtOpening(x,z){
  if(x<130 || x>155 || z< -40 || z>15)return false
  const [u,v]=survey(x,z)
  const a=courtCenter[0]-u,b=courtCenter[1]-v
  for(const face of [.5,9.5]){
    const t=face*bayAngle,c=Math.cos(t),s=Math.sin(t)
    if(Math.abs(a*s-b*c)<.76 && Math.abs(a*c+b*s-R*Math.cos(bayAngle/2))<1.70)return true
  }
  // The tiled apron is open on the street side up to the curb. The
  // entrance to each side of a pier stays open outside its stone foot.
  const radius=Math.hypot(a,b)
  if(radius<5.87)return true
  const sector=(Math.atan2(b,a)/bayAngle+10)%10
  return sector>3.75 && sector<8.85 && radius<8.12 && v<25.55
}
// Fitted to the oblique portal from the inbound lane. u runs along the
// storefront, d runs towards the crossing. Shared with the pedestrian mask.
export const portalAngle = .74
const portalX = 148.58, portalZ = -9.04
const c = Math.cos(portalAngle), s = Math.sin(portalAngle)
export const portalPoint = (u,d) => [portalX+c*u+s*d, portalZ+s*u-c*d]
export function portalSolid(x,z) {
  const u = (x-portalX)*c+(z-portalZ)*s, d = (x-portalX)*s-(z-portalZ)*c
  if(x>152.44 && x<154.24 && z>-4.76 && z<-.06)return true
  if(x>148 && x<152.52 && z>-7 && z< -1.9)return true
  // Clear approach between the poster piers up to the recessed glazing.
  if(d> -1.72 && d<.89 && grillPiers.some(([a,w])=>Math.abs(u-a)<w/2+.22))return true
  if(u>4.19 && u<4.99 && d<0 && d> -4.18)return true
  return Math.abs(u)<4.99 && d< -3.45 && d> -5.45
}
export const inCourt = (x, z) => x > 133.1 && x < 154 && z < -1 && z > -37
export const portico = (x, z) => x > 134 && x < 153 && z < -18.9 && z > -36
export function courtPass(x, z) {
  const rect = (a, b, c, d) => x >= a && x <= b && z >= c && z <= d
  if (x<=140.82 && z> -18.9) {
    // The outside edge is a different parcel. Leave the counter, the
    // two jambs and the side display out of the pedestrian footprint.
    const d=z+aquariumSetback
    return rect(135.54,137.14,-3.41,-1.52) ||
      rect(136.39,137.13,-9.52,-1.52) ||
      rect(136.39,140.79,-9.98,-6.42) ||
      (x>=139.56 && x<=140.79 && d>=-8.88 && d<=-2.2)
  }
  if(z> -12)return rect(141.3,145.76,-10.39,-6.52) && !rect(144.63,146,-8.09,-6.5)
  if (!portico(x, z)) return false
  if (Math.hypot(x - X, z - Z) < 5.74) return true
  // Open bays onto the kerb and paved walk. Keep the glazing and hedge solid.
  if (rect(140.94, 143.55, -22.57, -19.07)) return true
  if (rect(140.81, 149.38, -20.04, -19.07)) return true
  if (rect(148.72, 150.75, -27.1, -19.07)) return true
  if (rect(146.12, 149.12, -25.65, -23.21)) return true
  return false
}
const points = [
  ['flower', '원형 바닥', 145.72, -27.22, 136, -26.32, -0.23, 75],
  ['doors', '두 출입문', 144.47, -26.49, 135, -26.81, -0.137, 78],
  ['glass', '중앙 기둥', 142.18, -25.89, 135, -27.29, 0.023, 75],
  ['service', '옆문과 화분', 141.31, -26.34, 136.74, -31.48, -0.016, 74],
  ['hedge', '화단 너머', 141.93, -26.66, 140.18, -33.19, 0.018, 78],
  ['step', '보도 쪽 단', 143.11, -26.45, 146.87, -31.16, -0.1, 74],
  ['pier', '기둥 사이', 142.94, -22.57, 131.12, -9, 0.124, 80],
  ['bridge', '나무 창살', 142.32, -19.41, 129.7, -12.27, 0.13, 81],
  ['screen', '차로 위 연결부', 141.72, -19.25, 127, -13.75, 0.154, 72],
  ['fork', '진입 차로', 143.4, -19.27, 131, -10.93, 0.17, 79],
  ['arch', '수족관 방향', 147.6, -19.34, 141.11, -4.68, 0.197, 76],
  ['outside', '간판과 처마', 149.98, -21.22, 141.7, -26.61, 0.22, 82],
  ['under', '반대편 보도', 140.30, -15.13, 140.48, -10.95, 0.117, 76],
  ['sign', '수족관 현관', 140.34, -14.61, 140.47, -11.29, 0.221, 74],
  ['return', '차도 건너편', 140.24, -13.40, 140.32, -15.9, 0.133, 78],
  ['lobby', '남관 하층에서', 134.85, -2.36, 137.82, -2.53, 0, 75],
]
export const courtViews = points.map(([id, name, x, z, a, b, p]) => [
  'court-' + id,
  '두짓비치 현관 · ' + name,
  x,
  z,
  Math.atan2(x - a, z - b),
  p,
  0,
])
export const courtAngles = points.map((p) => p[7])
const v = points.map((p) => p.slice(2, 4))
const walk = [...v.slice(0, 6), [142.38, -24.27], v[6], v[7], v[8], v[9], v[10], [149.91, -19.23], v[11]]
const hall = [v[15], [136.81,-2.54], [136.81,-7.67], [137.41,-8.36], [139.52,-8.66], [140.37,-9.52], [140.38,-11.87], v[14], v[13], v[12]]
export const courtWalk = walk,
  courtHall = hall
export const courtTours = v.map((p, i) =>
  i === 11
    ? [...walk].reverse()
    : i < 11
      ? walk.slice(walk.indexOf(p))
      : i === 15
        ? hall
        : hall.slice(0, hall.indexOf(p) + 1).reverse(),
)
export function courtLook(x, z, last) {
  if (last === walk.at(-1)) {
    if (x > 149.3) return [141, -27, 0.14]
    if (z > -21.84) return x < 142.7 ? [127, -12.24, 0.16] : [131 + Math.min(11, (x - 142) * 2.26), -7, 0.164]
    if (z > -25.4) return [130, -9, 0.12]
    if (z < -26.48 && x > 143.11) return [135, -26.33, -0.18]
    return [141, -33, 0.05]
  }
  if (last === walk[0]) return z > -22 ? [141, -27, 0.03] : [136, -26.5, -0.08]
  if (last === hall.at(-1)) {
    if(x<135.94)return [137.9,-2.54,.015]
    if(z> -7.03)return [136.88,-8.3,.015]
    if(x<138.66)return [140.28,-8.74,.03]
    if(z> -11.8)return [140.32,-13.8,.04]
    return [140.47,-10.8,.19]
  }
  if (last === hall[0]) {
    if(z< -9.9)return [140.22,-8.38,.025]
    if(x>136.86)return [136.68,-8.4,.015]
    return z< -4.6 ? [136.81,-2.62,.03] : [130,-2.35,0]
  }
}
