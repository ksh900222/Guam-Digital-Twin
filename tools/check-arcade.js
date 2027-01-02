import assert from 'node:assert/strict'
import {
  arcade, beachFloor, fan, carpetLip, retailLip, checkin, hotelPass, plaza, shopfrontWalk, shopfrontBack, shopfrontCorner,
} from '../public/hotel-route.js'

// Sample both sides of the join from the fan landing to the check-in hall.
// The old wall and invisible barrier only left a one-metre slot on the east.
for (const z of [-3.5, -4.94, -4.95, -4.96, -5.25]) {
  for (let x = arcade.right + .34; x <= plaza.silver - .3; x += .025) {
    assert(hotelPass(x, z, 1), 'obstruction at ' + [x, z])
    assert.equal(beachFloor(x, z), checkin.hall)
  }
  for (const x of [arcade.right - .1, plaza.silver + .1]) {
    if (z >= arcade.back) assert(!hotelPass(x, z, 1), 'walked through a shop window')
  }
}
// A step is allowed only at a rendered nosing. Check the signed rise
// and the number crossed in each direction, including the flat detour.
for (const [path,expected] of [[shopfrontWalk,2],[shopfrontBack,-4],[shopfrontCorner,0]]) {
  let crossings=0
  let [px, pz] = path[0]
  for (const [a, b] of path.slice(1)) {
    const count = Math.ceil(Math.hypot(a-px, b-pz) / .02)
    const dx = (a-px)/count, dz = (b-pz)/count
    for (let i = 0; i < count; i++) {
      const x = px + dx, z = pz + dz
      assert(hotelPass(x, z, 1, false, px, pz), 'blocked at ' + [x, z])
      const dy=beachFloor(x,z)-beachFloor(px,pz)
      if(Math.abs(dy)>=.02){
        const sign=Math.sign(dy)
        assert(Math.abs(dy-.12*sign)<1e-6, 'unexpected rise at '+[x,z])
        assert([carpetLip,retailLip].some(lip=>[0,fan.run/2].some(d=>
          Number(x>=lip(z)+d)-Number(px>=lip(pz)+d)===sign)), 'off-tread jump at '+[x,z])
        crossings+=sign
      }
      px = x
      pz = z
    }
  }
  assert.equal(crossings,expected)
}
for(const z of [.3,.82,1.269,2.41]){
  for(const [lip,low] of [[carpetLip,checkin.deck],[retailLip,fan.mid]]){
    for(const d of [-.02,.04,.29,.39,.41,.69,.81]){
      const height=low+(d<0?0:d<.4?.12:.24)
      assert(Math.abs(beachFloor(lip(z)+d,z)-height)<1e-6,'tread at '+[lip(z)+d,z])
    }
  }
}
