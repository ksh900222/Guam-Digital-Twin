// One set of parts for the filmed drive and the freely walkable resort.
// The calling survey places the joints at its own gallery and stair piers.
export function drivewayCanopy({ box, beam, put, tube, slab, soffit, metal, lamp, wood },
  rear, stairEdge, nextPier) {
  // Recessed lamps with a bronze reveal and a smaller luminous lens.
  // Keep the two rows aligned with the pools on the concrete below.
  for (let j = 0; j <= 16; j++) {
    const x = -35.4 - j * 1.22
    const high = j > 4
    const y = high ? 4.55 : 4.48
    const width = high ? 7.76 : 9.44
    const z0 = high ? 2.16 : 2.47
    box(x, y-.14, z0, .26, .34, width, 0xd0b28c, 0, soffit)
    box(x, y-.302, z0, .125, .038, width, wood)
    for (const z of [.12,4.2]) {
      box(x, y-.34, z, .55, .105, .53, 0xefe0c7, 0, soffit)
      put(tube, x, y-.403, z, .113, .03, .113, 0x49382c, 0, metal)
      put(tube, x, y-.422, z, .078, .014, .078, 0xffffff, 0, lamp)
    }
  }
  for (const [z,end] of [[-1.23,-57.98],[5.68,-54.26]]) {
    beam(-34.9, z, end, z, 4.36, .42, .29, 0xcbb192, soffit)
    beam(-34.9, z, end, z, 4.15, .044, .12, wood)
  }
  const pier = [-53.14, 6.52]
  const eave = [-58.22, -1.92]
  const corner = [-56.64, 4.15]
  // The last crossbeam is the outer edge of a filled canopy. Tie the
  // underside to both wings and stay on the road side of the stair slot.
  slab([rear, [-40.6, 6.36], stairEdge, pier, corner, eave, [-55.13, -2.14]],
    4.54, .26, 0xe1cab0, [], soffit)
  for (const x of [-56.1,-54.2,-52.3]) {
    const end = x < -55 ? 4.42 : 5.65
    beam(x, -1.9, x, end, 4.515, .066, .046, 0x7c6552)
  }
  // Turn the trim down the angled edge to meet the last stair pier.
  beam(-54.23, 5.68, ...corner, 4.36, .42, .29, 0xcbb192, soffit)
  beam(-54.23, 5.68, ...corner, 4.15, .044, .12, wood)
  beam(...eave, ...corner, 4.793, .073, .42, 0x665443)
  for (let i = 0; i < 9; i++) {
    const t = (i+.5)/9
    box(eave[0]+t*(corner[0]-eave[0]), 4.26, eave[1]+t*(corner[1]-eave[1]), .36, .075, .069, 0x574339)
  }
  beam(...eave, ...corner, 4.43, 0.28, 0.36, wood)
  beam(...corner, ...pier, 4.43, 0.28, 0.36, wood)
  beam(...pier, ...nextPier, 4.5, 0.28, 0.36, wood)
  return pier
}

export function pickupSideDoor(b, { glass, masonry, metal, lamp, wood }) {
  // The side entrance is seen across the lane before the main doors.
  // Give the tall transom and each leaf their own glass and metal frame.
  const bronze = 0x433b35
  b(1.92, 2.17, 4.99, 2.04, 4.34, .19, bronze)
  for (const s of [.81,3.04]) b(s, 2.21, 4.92, .17, 4.42, .29, 0xbeb29f, masonry)
  for (const offset of [-.48,.48]) {
    const s = 1.92 + offset
    b(s, 1.38, 4.89, .885, 2.39, .059, 0x476262, glass)
    b(s, 3.47, 4.89, .885, 1.55, .059, 0x42595a, glass)
    b(s, .21, 4.84, .88, .12, .046, 0x938067, metal)
    const handle = 1.92 + offset*.29
    b(handle, 1.36, 4.756, .037, .96, .039, 0xe6cf9f, metal)
    for (const y of [.91,1.8]) b(handle, y, 4.81, .035, .036, .12, 0xae9365, metal)
  }
  for (const x of [.945,1.92,2.895]) b(x, 2.19, 4.848, .082, 4.36, .087, bronze)
  b(1.92, 2.634, 4.84, 2.02, .12, .144, bronze)
  b(1.92, 4.36, 4.8, 2.27, .113, .34, 0xb8a381)
  b(1.92, 4.285, 4.69, 1.86, .031, .045, 0xe9e5dc, lamp)
  b(2, 4.45, 4.92, 2.17, 0.11, 0.32, wood)
}
