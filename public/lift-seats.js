import * as T from './three.module.min.js'
import { balcony as bay } from './rail-plan.js'
import { cushion as upholstery } from './lounge.js'

// 08:01–04. The laminated shell flares out under the arms. Use the same
// rim profile for the wood, the upholstered liner, and the rounded edge.
function tubShell() {
  const count = 36, rim = []
  for (let i = 0; i <= count; i++) {
    const a = (2 * i / count - 1) * 1.97
    const flare = Math.abs(Math.sin(a))
    const x = Math.sin(a) * .452, z = -.395 * Math.cos(a)
    const h = .89 - .285 * flare ** 2 - .07 * (1 - Math.cos(a))
    rim.push(new T.Vector3(x, h, z))
  }
  function strip(profile) {
    const points = [], index = [], n = profile.length
    rim.forEach(({x,y,z}, i) => {
      profile.forEach(([radius, low, high], j) => {
        points.push(radius*x, low + high*y, radius*z)
        if (i && j) {
          const v = i*n+j
          index.push(v-n-1,v,v-1,v-n-1,v-n,v)
        }
      })
    })
    // Close the two exposed ends of the curved arms.
    for(const edge of [0,count*n]){
      for(let j=2;j<n;j++){
        if(edge)index.push(edge,edge+j-1,edge+j)
        else index.push(edge,edge+j,edge+j-1)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setIndex(index)
    g.computeVertexNormals()
    return g
  }
  const outside = strip([[.79,.027,0],[.84,.24,0],[.89,.33,.07],[1,0,1],[.966,.008,1]])
  const lining = strip([[.966,.008,1],[.917,0,1],[.85,-.05,1],[.73,.37,0],[.7,.295,0]])
  const trim = new T.TubeGeometry(new T.CatmullRomCurve3(rim),count,.012,6)
  return {outside,lining,trim}
}

export function buildLiftSeats({box,part,rod,planter,metal,wood,cloth,rug,stone,railPane,glow,second:y,u}) {
  const walnut = 0x543221, espresso = 0x302425, honey = 0xab764c, linen = 0xe4cfaa
  const B = (x,h,z,w,H,d,c,m=wood) => box(x,y+h,z,w,H,d,c,m)
  const light = (x,h,z,p) => u.roomLights.add(x,y+h,z,p)
  const shell = tubShell()
  const pads = new Map()
  function pad(x,h,z,w,H,d,r,col,a=0,t=0,roll=0) {
    const key=[w,H,d,r].join()
    if(!pads.has(key))pads.set(key,upholstery(w,H,d,r,.038))
    part(pads.get(key),x,y+h,z,1,1,1,col,cloth,a,t,roll)
  }
  for(const [i,[x,z]] of bay.chairs.entries()){
    const a = -Math.PI/2 + (i%2 ? -.40 : .40)
    part(shell.outside,x,y,z,1,1,1,0x886046,wood,a)
    part(shell.lining,x,y,z,1,1,1,linen,cloth,a)
    part(shell.trim,x,y,z,1,1,1,honey,wood,a)
    pad(x-.072,.353,z,.594,.147,.663,.073,0xd7bc8c,a)
    rod(x,y+.15,z,.308,.27,walnut,wood)
  }

  for(const [i,[x,z]] of bay.couches.entries()){
    const w=bay.widths[i]
    B(75.45,.017,z,3.69,.034,2.78,i?0x403136:0x293444,rug)
    B(x,.171,z,.76,.11,w-.1,0x251914)
    for (const k of [-1,1]) {
      for(const j of [-1,1])rod(x+k*.33,y+.096,z+j*(w/2-.1),.034,.155,walnut,wood)
      pad(x,.462,z+k*(w/2-.078),.872,.577,.156,.074,espresso)
    }
    pad(x-.326,.57,z,.222,.778,w,.092,espresso,0,0,.109)
    pad(x+.072,.326,z,.732,.217,w-.285,.083,0x372b29)
    for(const k of (i ? [0,1] : [-1,0,1])){
      pad(x-.078,.643+.016*k,z+.531*k,.447,.46,.216,.094,k===1?0x98816c:0xdcc7a7,Math.PI/2,-.25,k===1 ? .15 : (k ? -.71 : .56))
    }
    const [tx,tz]=bay.tables[i]
    B(tx,.213,tz,.497,.36,.869,walnut)
    B(tx,.41,tz,.582,.066,1.079,0x382524)
    for(const k of [-1,1])B(tx,.414,tz+k*.431,.586,.069,.223,honey)
  }

  // The green bench faces along the rugs. End the dark bay at the pier
  // beside the existing G-floor display, without duplicating the sea glass.
  const [bx,bz] = bay.bench
  B(bx,.217,bz,.98,.365,.503,espresso)
  B(bx,.351,bz,2.32,.139,.567,walnut)
  pad(bx,.46,bz,2.22,.155,.535,.074,0xa49a52)
  const left=74.27, right=77.75, mid=(left+right)/2
  B(mid,1.9,115.44,right-left,3.8,.131,0x141a22,wood)
  for(let j=0;j<=4;j++)B(left+j*(right-left)/4,1.9,115.67,.078,3.79,.123,espresso,metal)
  for(const h of [.093,2.64,3.711])B(mid,h,115.67,right-left,.088,.11,espresso,metal)
  B(mid,1.9,115.641,right-left,3.73,.013,0x253d4c,railPane)
  B(mid,1.054,115.81,right-left,.044,.048,0x846653,metal)
  for(const x of [left+.061,right-.061])B(x,.52,115.81,.032,1.04,.042,walnut,metal)
  for(const [i,[x,z]] of bay.palms.entries())planter(x,z,[.85,.77,.91][i],y,i===2?2:1)

  const [lx,lz]=bay.lamp
  B(lx,.304,lz,.415,.609,.462,walnut)
  B(lx,.622,lz,.45,.043,.489,honey)
  rod(lx,y+.671,lz,.133,.048,espresso,metal)
  rod(lx,y+.959,lz,.014,.581,walnut,metal)
  rod(lx,y+1.263,lz,.188,.239,0xf1cb8d,cloth)
  for(const h of [1.14,1.388])rod(lx,y+h,lz,.19,.012,walnut,metal)
  rod(lx,y+1.142,lz,.18,.016,0xffe4b8,glow)
  light(lx,1.1,lz,1.26)
  for(const [i,[x,z]] of bay.piers.entries()){
    const k=i<2?1:-1
    B(x+.473*k,2.17,z,.14,.22,.096,walnut,metal)
    B(x+.549*k,2.211,z,.208,.036,.041,espresso,metal)
    rod(x+.63*k,y+2.1,z,.089,.192,0xffd6a5,cloth)
    for(const h of [2.01,2.194])rod(x+.63*k,y+h,z,.095,.016,walnut,metal)
    rod(x+.63*k,y+1.999,z,.079,.012,0xffd9a7,glow)
    light(x+.63*k,1.97,z,1.17)
  }
  // The low lift soffit is on the aisle side, not above the entire group.
  for (const x of [74.89,77.16]) {
    B(x,3.776,118.89,.064,.032,5.51,0x352d28,metal)
    for(const z of [116.97,118.98,120.91]){
      for(const k of [-1,1])rod(x,y+3.747,z+k*.053,.028,.03,0xffedcc,glow)
      light(x,3.664,z,.71)
    }
  }
}
