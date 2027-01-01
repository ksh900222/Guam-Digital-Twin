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
