// Hotel plans use the original local survey grid. Scene vertices, camera
// movement and light transport use metres. Keep three control points
// explicit so future surveys can check the fit independently.
//
// North-up imagery (2.793, 2.790 pixels/m), bearing 0.39 rad. Taking the
// Beach rotunda as origin, OSM 831548022's hotel landing lies 53.65 m
// seaward and 76.7 m south. This is the upper link, not the door below it.
export const deltaX = 8.6, deltaZ = -58.8
// Each affine ramp is [x coefficient, z coefficient, constant, divisor].
// The pool, Thani guest rooms, arrival doors and Route 14 stay on
// their original datum. The north entrance wing takes the correction.
// Preserve the apron between the sides of the sheltered parking fork.
const planes = [
  [0,-1,122,172], [1,0,-52,42], [0,1,115,70], [-1,0,158,5],
  [0,-1,76,86], [0,-1,84,86],
]
const inverse = planes.map(([a,b,c,s])=>{
  const divisor = s-a*deltaX-b*deltaZ
  if(divisor<=0) throw Error('Fold in hotel grid')
  return [a,b,c,divisor]
})
function ramp(p,x,z) {return (p[0]*x+p[1]*z+p[2])/p[3]}
function sample(rows,x,z){
  if(x<=52 || z<=-115 || z>=84 || x>=158) return 0
  const s=Math.max(ramp(rows[4],x,z),Math.min(ramp(rows[5],x,z),ramp(rows[0],x,z)))
  return -Math.max(0,Math.min(1,s,ramp(rows[1],x,z),ramp(rows[2],x,z),ramp(rows[3],x,z)))
}
export const offset=(x,z)=>sample(planes,x,z)
export const localOffset=(x,z)=>sample(inverse,x,z)
export function survey(x,z){
  const t=offset(x,z)
  return [x+t*deltaX,z+t*deltaZ]
}
export function toWorld(v){
  const t=offset(v.x,v.z)
  v.x+=t*deltaX
  v.z+=t*deltaZ
  return v
}
export function planDistance(x,z,a,b){
  const dt=offset(a,b)-offset(x,z)
  return Math.hypot(a-x+deltaX*dt,b-z+deltaZ*dt)
}
export function bearing(x,z,dx,dz){
  const dt=offset(x+dx,z+dz)-offset(x,z)
  return Math.atan2(-dx-deltaX*dt,-dz-deltaZ*dt)
}
const factors = inverse.map(([a,b,c,s])=> 'dot(vec3(q,1.),vec3('+[a,b,c].map(k=>(k/s).toFixed(10)).join(',')+'))')
export const roomGrid = `
vec2 roomGrid(vec2 q){
  float t=max(${factors[4]},min(${factors[5]},${factors[0]}));
  float w=max(0.,min(min(1.,t),min(${factors[1]},min(${factors[2]},${factors[3]}))));
  return q+w*vec2(${deltaX},${deltaZ});
}`
