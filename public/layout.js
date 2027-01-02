// Manual image landmarks, NOT cadastral coordinates. The two projections
// register the visible footprints to the existing beach scene. See README
// for photo sizes and provenance. Never extend a route into hidden rooms.
export function beach(u, v) {
  return [60 - 0.048 * (u - 12) + 0.003 * (v - 310), 11 + 0.071 * (830 - v - 0.195 * (u - 12))]
}
export function thani(u, v) {
  // Photograph 6, normalized to 1920 x 2560. The top stair is the shared origin.
  const d = v - 1170,
    k = 1 + 0.00019 * d
  return [16 + (0.045 * d) / k, 124 - ((u - 556) * 0.05) / k - 0.002 * d]
}
export const outline = (project, points) => points.map(([u, v]) => project(u, v))
const db = (points) => outline(beach, points),
  dt = (points) => outline(thani, points)
// Dusit Beach Resort official overhead, normalized to 1250 x 833.
export const beachPool = db([
  [176, 270],
  [221, 243],
  [238, 166],
  [269, 139],
  [314, 160],
  [355, 193],
  [404, 198],
  [450, 197],
  [501, 214],
  [541, 211],
  [568, 238],
  [560, 270],
  [470, 292],
  [452, 335],
  [492, 367],
  [571, 428],
  [655, 450],
  [702, 464],
  [717, 495],
  [716, 547],
  [738, 586],
  [782, 635],
  [788, 684],
  [753, 724],
  [704, 722],
  [629, 656],
  [542, 633],
  [551, 596],
  [601, 568],
  [550, 510],
  [481, 489],
  [420, 506],
  [405, 569],
  [357, 577],
  [292, 565],
  [220, 598],
  [193, 464],
])
export const beachIslets = [
  db([
    [283, 250],
    [299, 220],
    [333, 224],
    [357, 245],
    [403, 234],
    [411, 263],
    [367, 287],
    [333, 291],
  ]),
  // Stone court, clockwise in world coordinates. Follow the two concave
  // swim entries seen either side of the loungers at 02:22 and 02:39.
  [
    [48.55,38.96],[46.94,40.53],[45.8,41.14],[43.64,41.35],
    [41.96,40.04],[40.42,39.63],[39.03,38.36],[37.91,36.41],
    [38.25,34.15],[39.05,32.43],[40.64,31.97],[41.98,31.36],
    [43.18,31.48],[45.05,30.72],[46.66,30.83],[47.91,32.68],[48.44,35.4],
  ],
]
// Bambu's side door opens on a wider landing than the pool stair.
// Retain the two stair-end survey points. The shoulder is estimated
// from the event layout, not a dimensioned construction drawing.
// Shared outside corner of the stair parapet and the terrace glazing.
// The short return to the hall is a landing, open to the pool stair.
export const parapet = { x:50.42, z:13.24, cap:.12 }
export const terraceEdge = [
  ...db([[12,310],[175,271]]),
  [51.65,26], [parapet.x,23.7], [parapet.x,parapet.z+parapet.cap],
]
export const shallow = [
  ...terraceEdge, [parapet.x,11.7], [61.55,11.7],
]
export const flume = db([
  [340, 662],
  [398, 649],
  [453, 641],
  [476, 655],
  [476, 687],
  [454, 706],
  [428, 696],
  [422, 675],
  [435, 651],
  [470, 637],
  [561, 615],
])
export const slideSteps = db([
  [441, 767],
  [402, 758],
  [387, 728],
  [344, 710],
  [316, 674],
  [338, 660],
])
export const waterfall = beach(487, 307)
// The downward night view (937.5 x 1250 working grid) exposes the two
// kidney-shaped planters and the offsets at the head of the slide. Both
// daylight views show the corresponding spa, open passage and paired huts.
const nightPlan = (points) => dt(points.map(([u, v]) => [u * 2.048, v * 2.048]))
export const kidney = nightPlan([
  [271, 825],
  [294, 831],
  [280, 858],
  [294, 892],
  [320, 923],
  [317, 950],
  [294, 961],
  [269, 945],
  [263, 914],
  [255, 881],
  [242, 859],
  [252, 835],
])
export const islandBorder = nightPlan([
  [205, 905],
  [218, 878],
  [226, 838],
  [246, 809],
  [269, 810],
])
export const islandCentre = nightPlan([
  [402, 733],
  [363, 883],
])
export const islandRim = nightPlan([
  [471, 724],
  [470, 767],
  [458, 796],
  [432, 831],
  [423, 857],
])
export const backGarden = nightPlan([
  [425, 907],
  [470, 846],
  [522, 890],
  [580, 935],
  [610, 995],
  [543, 1001],
  [436, 976],
])
// Visible banks, footbridges, jacuzzi and walkway from photo 6.
export const deck = dt([
  [1310, 1200],
  [1818, 1153],
  [1890, 1360],
  [1387, 1467],
])
export const lagoon = dt([
  [461, 1459],
  [504, 1407],
  [657, 1384],
  [725, 1320],
  [746, 1247],
  [807, 1208],
  [991, 1207],
  [1065, 1244],
  [1122, 1399],
  [1173, 1497],
  [1264, 1582],
  [1343, 1655],
  [1344, 1764],
  [1199, 1802],
  [1096, 1734],
  [1060, 1772],
  [976, 1795],
  [925, 1843],
  [894, 1903],
  [829, 1972],
  [770, 2204],
  [361, 2125],
  [310, 2106],
  [290, 2070],
  [269, 1934],
  [297, 1773],
  [442, 1650],
])
export const island = dt([
  [415, 1900],
  [404, 1870],
  [394, 1845],
  [401, 1823],
  [429, 1801],
  [449, 1759],
  [538, 1651],
  [604, 1590],
  [590, 1567],
  [605, 1545],
  [686, 1479],
  [772, 1352],
  [904, 1375],
  [996, 1466],
  [991, 1550],
  [982, 1610],
  [1012, 1680],
  [1021, 1732],
  [930, 1771],
  [852, 1855],
  [797, 1960],
  [774, 2068],
  [670, 2071],
  [558, 2056],
  [449, 2012],
])
export const bridges = [
  dt([
    [603, 1320],
    [681, 1519],
  ]),
  dt([
    [340, 1583],
    [626, 1625],
  ]),
]
export const spa = thani(1043, 1617)
// Upper run across the front of the palm cluster, then one descending
// helix. The outlet passes beneath the entry on its way to the pool.
// Share the sampled plan with collision tests, splash and wet paving.
export const slideTurn = [44.14, 95.44, 1.94, 1.68]
export const slidePalms = [
  [44.75, 95.49, 4.58, 0.67],
  [44.55, 95.06, 5.68, 0.68],
  [43.99, 95.38, 5.23, 0.69],
]
export const smallSlide = [
  [46.16, 97.61],
  [45.42, 97.23],
  ...Array.from({ length: 33 }, (_, i) => {
    const [x, z, rx, rz] = slideTurn
    const a = (i * Math.PI) / 16
    return [x - rx * Math.sin(a), z + rz * Math.cos(a)]
  }),
  [42.78, 97.06],
  [41.74, 96.73],
  [40.69, 95.84],
  [39.81, 95.08],
  [38.91, 94.86],
]
export const poolHuts = [
  [28.52, 93.49],
  [31.65, 89.61],
  [36.95, 88.93],
]
// Lip centre, crest above paving, fall width and horizontal throw.
export const cascadeLips = [
  [40.09, 89.87, 0.94, 0.145, 0.38],
  [40.28, 90.37, 1.19, 0.28, 0.69],
  [40.28, 91.64, 0.83, 0.15, 0.53],
  [39.38, 90.48, 0.42, 0.22, 0.31],
  [39.53, 91.57, 0.38, 0.11, 0.25],
]
// Keep disturbances at the cliff and slide. The channel by the spa is open.
export const coveFlows = [
  ...cascadeLips.map(([x, z, h, w, r]) => [x, z, h, w, -r, 0]),
  [...smallSlide.at(-1), 0.105, 0.63, -0.38, -0.11],
]
// Metres below the shared pool surface. The raised shelf is represented in
// the ray field as well as in solid geometry at the waterline.
export const poolDepth = { beach: 1.36, lagoon: 1.24, spa: 0.59, pond: 0.37, step: 0.18 }
export const poolSeat = [
  [24.46, 107.37],
  [25.07, 106.21],
  [26.04, 104.76],
  [27.23, 103.79],
  [28.69, 103.19],
  [30.21, 103.26],
  [31.96, 103.58],
]
export const coveSwim = [
  [26.33, 102.63],
  [26, 101.48],
  [27.64, 100.98],
  [29.24, 99.82],
  [30.39, 98.52],
  [29.22, 97.57],
  [26.32, 98.32],
  [24.53, 99.83],
  [22.64, 104.25],
]
export const islandSwim = [[24, 102.49], [25.15, 102.21], ...coveSwim]
export const canopyPath = dt([
  [1588, 1431],
  [1542, 1477],
  [1538, 1543],
  [1554, 1608],
  [1610, 1693],
  [1666, 1726],
  [1798, 1742],
  [1910, 1787],
])
export const islandWalk = dt([
  [340, 1583],
  [626, 1625],
  [678, 1580],
  [668, 1512],
  [603, 1320],
  [580, 1240],
  [556, 1170],
])
export const lagoonToSea = [[33, 135.1], ...islandWalk, [9, 124], [3.7, 124], [-1.7, 124]]
export const poolside = db([
  [675, 772],
  [770, 735],
  [802, 677],
  [789, 611],
  [761, 562],
  [740, 504],
  [729, 457],
])
export const dining = [
  [19.97, 130],
  [19.08, 131.86],
  [18.7, 132.8],
  [16.67, 133.36],
  [16.13, 135.82],
  [15.63, 139.4],
  [15.65, 147.35],
]
export const tours = [[...lagoonToSea].reverse().slice(1), lagoonToSea, poolside, canopyPath, dining]
export const upperWalk = [
  [53.24, 46.3],
  [53.01, 38],
  [52.93, 30],
  [52.81, 22],
  [52.7, 15.4],
]
// Shared reference for the two-sided kiosk, its obstructions and eave light.
export const towelStand = {x:48.42,z:140.22,yaw:2.69,led:[.92,2.184,.91]}
// Tasi sign and threshold in the two pool walkthroughs. The illuminated
// bend is also visible from above in the tower photo (1920 x 2560).
export const doorstep = [
  [53.35, 136.65],
  [50.45, 136.65],
  [49.1, 136.9],
  [47.5, 137.95],
  [45.15, 139.22],
  [42.7, 139.7],
  [39.5, 139.02],
  [37.55, 137.78],
  [35, 136.66],
  [33, 135.1],
]
export const fromDoor = [...doorstep, ...lagoonToSea.slice(1)]

// At 2:00 the seafront path crosses the stairs. The overhead shows the
// upper landing turning north to the short flight down beside the waterfall.
export const beachGate = 31
export const dbAccess = [
  [3.7, beachGate],
  [10, beachGate],
  [13.88, beachGate],
  [17.3, beachGate],
  [20.6, beachGate],
  [23.3, beachGate],
  [25.52, 30.78],
  [25.64, 29.28],
  ...poolside.slice().reverse(),
]
export const pondWalk = [[54.79, 136.65], [54.1, 136.65], ...fromDoor]
export const bridgeFork = [[34.65, 116.9], [33.12, 117.52], ...lagoonToSea.slice(4)]

// i9FmxSdKym0, 2:10 and 4:15. Both spray centres are in the entry basin.
export const jets = [
  [54.41, 132.24],
  [56.19, 133.75],
]
export const seaBridgeWalk = [[28.52, 118.52], ...lagoonToSea.slice(5)]
// Water surrounds the low chaise platform in the 4:27 and 4:47 views.
export const shelfWalk = [
  [21.69, 97.25],
  [21.69, 115.95],
]
export const chaiseShelf = [
  [19.14, 102.9],
  [21.86, 102.9],
  [21.86, 111.94],
  [19.14, 111.94],
]

// Aerial pair CB57, registered on the terrace corners, bend, flume and rock bank.
// Stop at the tree crown on each side. The grade beneath it is not visible.
export const terraceLane = [
  [36.6, 68.9],
  [33, 69.5],
  [29.3, 69.8],
  [25.4, 69.5],
  [22, 69.5],
]
export const deckWalk = [...terraceLane, [21.65, 73], [22, 78], [22.4, 81.8]]
export const fork = [
  [53.5, 90.3],
  [51.2, 89.6],
  [49.4, 87.4],
  [46.7, 84],
  [45.5, 82.6],
  [42, 83.4],
  [40.4, 83.8],
]
export const sidePath = [[45.8, 75.9], [45.65, 79.3], fork[4]]
export const lawn = [
  [55, 86.8],
  [57, 83.9],
  [59, 78],
  [60.8, 72.4],
  [62, 69.9],
]
export const eastRoof = [
  [53.5, 59],
  [56.8, 55.6],
  [60, 51.8],
  [61.3, 49.3],
]
export const paths = [canopyPath, terraceLane, fork, sidePath, lawn, eastRoof]
// The short stone walk in i9FmxSdKym0 at 2:37 is an isolated detail.
// Local coordinates only, deliberately no join to the two pools.
export const wallLane = [
  [29, 64],
  [30.7, 64.1],
  [32.1, 64.8],
  [33.9, 65.1],
  [38.4, 65.1],
  [40, 64.7],
]
// View between the two pergolas at 2:45 and the curved path in the overhead.
export const shadeWalk = [
  [25.8, 51.3],
  [26.1, 49.5],
  [27.7, 47.65],
  [30, 47.33],
  [32.8, 47.19],
]
// Stay in the main basins, stopping before the rocks and the narrow gaps.
export const beachSwim = [
  [36.95, 46.43],
  [38.91, 46.09],
  [39.52, 43.88],
  [41.1, 43.19],
  [46.48, 43],
  [48.28, 45.92],
  [48.22, 49.83],
  [47.41, 53.37],
]
export const thaniSwim = [
  [36.9, 97.51],
  [36.03, 96.42],
  [35.04, 94.07],
  [37.76, 91.18],
]
export const infinitySwim = [
  [22.64, 104.25],
  [23.35, 101.62],
  [24.53, 99.83],
  [28.23, 99.12],
  [31.75, 99.54],
]

// Low camera angles, fitted to the slide, tiled steps and cabana eaves.
export const photoViews = [
  [22.74, 105.17, -1.22, 0.213, 64],
  [22.74, 105.17, -0.93, 0.077, 64],
]
export const channelSwim = [
  photoViews[0].slice(0, 2),
  [23.65, 102.22],
  [26.39, 100.52],
  [29.83, 98.54],
  [32.21, 96.77],
  [34.72, 95.63],
  ...thaniSwim.slice(1),
]

// The film cuts between the lawn, the retaining wall and the pool deck.
// Fit the intervening path to the two overhead views, staying on dry ground.
export const chessWalk = [
  [25.8, 51.3],
  [23, 52.91],
  [20.7, 54.1],
  [20.2, 56.7],
  [20.3, 59.9],
  [20.94, 61.5],
  [21.15, 66.65],
  [22, 69.5],
]
export const wallBend = [
  [45.5, 82.6],
  [46.7, 84],
  [47.7, 85.6],
  [49.8, 87.4],
  [52.8, 88.9],
  [54.5, 90.55],
  [54.39, 93.47],
  [52, 93.92],
  [50.16,94.13],
  [49, 95.93],
  [47.85, 98.52],
  [47.28, 99.44],
  [46.44, 100.15],
  [44.58, 100.59],
  [41.33, 101.12],
]
export const gardenCrossing = [
  ...chessWalk,
  ...terraceLane.slice(0, 4).reverse(),
  [37.48, 70.63],
  [38.8, 71.17],
  [39.1, 73.6],
  [41, 77.6],
  [43.4, 80.5],
  ...wallBend,
]
export const curvingRoof = [canopyPath.at(-1), [42.7, 60.9], [46.2, 60.35], [50, 60.33], eastRoof[0]]

// Estimated transition outside the photographed terrace, not an interior floor plan.
export const poolApproach = [
  [53.29, 46.52],
  [53.46, 48.41],
  [53.46, 54.17],
  [53.31, 55.59],
  [52.38, 56.3],
  [49.72, 56.68],
  [47.2, 57.38],
  [44.63, 56.57],
  [43.31, 54.47],
  [42.42, 52.42],
  [39.55, 51.52],
  [35.87, 51.3],
]
