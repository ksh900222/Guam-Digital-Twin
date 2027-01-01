import { bearing } from './drive-path.js'

// Long roof axes measured eastwards in the north-up image, clockwise
// positive. Roof offsets in oblique imagery include parallax. Anchor the
// near end at the entrance hall and the Beach core behind the lobby.
// These are fitted coordinates, not survey-grade property boundaries.
const rad = Math.PI / 180
function site(anchorX, anchorZ, along, degrees) {
  const yaw = bearing - degrees*rad
  return [anchorX - along*Math.cos(yaw), anchorZ + along*Math.sin(yaw), yaw]
}
export const hotelSites = {
  beach: site(88.4, -30.1, 0, 24),
  thani: site(79.4, 102.2, -34.65, 143),
}

// Shared vertical section in world metres. The low floors follow the
// rectangular hall, while the tower crosses both roofs diagonally.
export const thaniJoint = {
  ceiling: 16.04, // above the dining room clear height, within its ceiling
  deck: 16.52,
  bearing: .04,
  sill: 16.96,
  pickupTop: 12.79, // inside the third-floor slab
}

// In the tower frame, a runs along the building toward the covered
// bridge, d runs inland. Keep both portal axes normal to the same wall.
export const parkingYaw = hotelSites.thani[2] + Math.PI
export const portals = [37, 53]
// The side opening is reached on foot around the outside of the stop
// pier. Its last few metres, hidden from the road, are approximate.
export const garageFoot = [[43,39],[43,45],[34.6,45]].map(([a,d])=>parkingPoint(a,d))
export function parkingPoint(a, d) {
  const [x, z] = hotelSites.thani
  const c = Math.cos(parkingYaw), s = Math.sin(parkingYaw)
  return [x + a*c + d*s, z - a*s + d*c]
}
