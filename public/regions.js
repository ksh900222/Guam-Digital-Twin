import { survey, localOffset, deltaX, deltaZ } from './site-grid.js'
import { RoomBatch } from './room-batch.js'
import { mobileDetail } from './mobile-detail.js'
import { indexInstances, instancePass } from './instance-visibility.js'
import { lite } from './render-profile.js'
// All collision surfaces and architectural envelopes are resident. Streaming
// owns only optional GPU detail; neither fetch nor upload can block movement.
import {diningPlan,inDesk,inNorth,fan} from './hotel-route.js'
import * as T from './three.module.min.js'
const plantRefs = new WeakMap(),
  finishes = new WeakMap()
const smooth = T.MathUtils.smoothstep
const loader = new T.TextureLoader()
const images = new Map()
function image(url) {
  // An image load event only guarantees the compressed bytes are there.
  // Finish the JPEG decode before the upload reaches the render thread.
  if (!images.has(url)) {
    images.set(
      url,
      loader.loadAsync(url).then(async (texture) => {
        await texture.image.decode?.()
        return texture
      }),
    )
  }
  return images.get(url)
}
export function registerFinish(material, base) {
  const low = [material.map, material.normalMap]
  finishes.set(material, {
    low,
    async fetch() {
      const result = await Promise.all(['diff', 'nor_gl'].map((s) => image(base + '_' + s + '_2k.jpg')))
      result.forEach((tex, i) => {
        const src = low[i]
        tex.wrapS = src.wrapS
        tex.wrapT = src.wrapT
        tex.anisotropy = src.anisotropy
        tex.colorSpace = src.colorSpace
      })
      return result
    },
  })
}
export async function plantProxies(base, full) {
  const bytes = await (await fetch(base + '-lod.bin')).arrayBuffer()
  let offset = 0
  function take(Type, n) {
    const a = new Type(bytes, offset, n)
    offset += a.byteLength
    return a
  }
  const asset = { fetch: full }
  const proxies = []
  while (offset < bytes.byteLength) {
    const [n, k] = take(Uint32Array, 2)
    const g = new T.BufferGeometry()
    for (const [name, s] of [
      ['position', 3],
      ['normal', 3],
      ['uv', 2],
    ])
      g.setAttribute(name, new T.BufferAttribute(take(Float32Array, n * s), s))
    g.setIndex(new T.BufferAttribute(take(Uint16Array, k), 1))
    offset += 2 * (k % 2)
    if (base.endsWith('shrub_04')) g.translate(0.24, 0, 0)
    plantRefs.set(g, { asset, i: proxies.length })
    proxies.push(g)
  }
  return proxies
}
const cheap = new WeakMap()
function coarseMesh(g) {
  if (cheap.has(g)) return cheap.get(g)
  const p = g.parameters
  let lod = null

  if (
    g.type === 'CylinderGeometry' &&
    p.radialSegments >= 10 &&
    g.boundingSphere?.center.lengthSq() < 1e-9 &&
    p.thetaLength === Math.PI * 2
  )
    lod = new T.CylinderGeometry(
      p.radiusTop,
      p.radiusBottom,
      p.height,
      6,
      1,
      p.openEnded,
      p.thetaStart,
      p.thetaLength,
    )
  // Retain deformed leaf positions, UVs and silhouette instead of replacing
  // the frond with a flat quad. Only the index buffer differs.
  if (
    (g.type === 'PlaneGeometry' && p.heightSegments >= 6 && p.widthSegments >= 2 && p.widthSegments <= 6) ||
    (g.type === 'SphereGeometry' && p.widthSegments >= 9 && p.heightSegments >= 6)
  ) {
    lod = new T.BufferGeometry()
    for (const [key, v] of Object.entries(g.attributes)) lod.setAttribute(key, v)
    const faces = [],
      w = p.widthSegments,
      h = p.heightSegments
    for (let y = 0; y < h; y += 2)
      for (let x = 0; x < w; x += 2) {
        const a = y * (w + 1) + x,
          b = a + Math.min(h - y, 2) * (w + 1),
          d = Math.min(w - x, 2)
        faces.push(a, b, a + d, b, b + d, a + d)
      }
    lod.setIndex(faces)
  }
  cheap.set(g, lod)
  return lod
}

export function regions(scene, renderer, u, grounds) {
  let district, requested = false
  const records = [],
    assets = new Set(),
    uploads = []
  let pending = 0
  const stats = { hidden: 0, proxy: 0, ready: 0, failed: 0 }
  if (lite) Object.assign(stats, { roomCount: 0, dormant: 0, loads: 0, releases: 0 })
  function schedule(asset, priority) {
    if (asset && !asset.promise) asset.rank = Math.min(priority, asset.rank ?? Infinity)
  }
  function start(asset) {
    pending++
    asset.promise = asset
      .fetch()
      .then((result) => {
        if (!asset.low) {
          asset.data = result
          stats.ready++
          return
        }
        // Avoid two large texture uploads in one frame on a threshold crossing.
        result.forEach((tex) => uploads.push(() => renderer.initTexture(tex)))
        uploads.push(() => {
          asset.data = result
          stats.ready++
        })
      })
      .catch((err) => {
        stats.failed++
        console.warn('Keeping resident detail', err)
      })
      .finally(() => pending--)
    return asset.promise
  }
  for (const mesh of scene.children) {
    if (!mesh.isInstancedMesh || !mesh.visible) continue
    if (!mesh.boundingBox) mesh.computeBoundingBox()
    if (!mesh.boundingSphere) mesh.computeBoundingSphere()
    const box = mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld).expandByScalar(0.35)
    const source = mesh.geometry,
      plant = plantRefs.get(source),
      finish = finishes.get(mesh.material)
    const low = plant ? source : coarseMesh(source)
    if (plant) assets.add(plant.asset)
    if (finish) assets.add(finish)
    const lod = mesh.userData.lod
    const deferred = mesh instanceof RoomBatch
    if (deferred) {
      stats.roomCount += mesh.total
      stats.dormant += mesh.total
      mesh.count = 0
      mesh.visible = false
    }
    records.push({
      mesh, deferred, idle: 0,
      index: deferred ? null : indexInstances(mesh, source, plant, finish),
      box,
      source,
      low,
      plant,
      finish,
      lod,
      room: !!mesh.userData.room,
      tiny: mesh.userData.span < 0.74,
      near: false,
      sleep: false,
      cast: mesh.castShadow,
      shadow: true,
      range: plant ? 24 : mesh.userData.interior ? 32 : 36,
    })
  }
  const updateDetail = lite && mobileDetail(scene, stats)
  const drawInstances = instancePass(records)
  const mirrorFrustum = new T.Frustum()
  const aim = new T.Vector3(),
    front = aim.clone(),
    probe = aim.clone(),
    frustum = new T.Frustum(),
    vp = new T.Matrix4()
  const active = [],
    suppressed = []
  // Three uploads instance attributes once per render frame. The shadow
  // pass runs after its frame counter advances, so the next camera can
  // otherwise bind a compact attribute that has not been uploaded yet.
  // The solar atlas may have consumed needsUpdate before update() runs.
  let shadowVersion, fullBuffers
  function activate(r) {
    const mesh = r.mesh
    mesh.activate()
    r.index = indexInstances(mesh, r.source, r.plant, r.finish)
    // The clipped per-camera scratch buffers are independent of the full
    // instance attributes. Reuse their bounded capacity across visits.
    if (r.index && r.clips) Object.assign(r.index, r.clips)
    r.clips = null
    stats.dormant -= mesh.total
    stats.loads++
  }
  function update(camera, dx, dz, route) {
    fullBuffers = renderer.shadowMap.enabled !== false && (renderer.shadowMap.needsUpdate || shadowVersion !== u.shadowVersion)
    shadowVersion = u.shadowVersion
    const p = camera.position,
      y=p.y, t=localOffset(p.x,p.z), x=p.x-t*deltaX, z=p.z-t*deltaZ
    camera.updateMatrixWorld()
    camera.getWorldDirection(front)
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const elevated = y > 24
    // Follow the route polyline, including the turn after the next waypoint.
    aim.copy(p)
    let budget = 19
    for (const [a,b] of route) {
      const [X,Z]=survey(a,b)
      const d = Math.hypot(X - aim.x, Z - aim.z)
      aim.lerp(probe.set(X, y, Z), Math.min(1, budget / Math.max(0.001, d)))
      budget -= d
      if (budget <= 0) break
    }
    if (!route.length) {
      probe.set(dx, 0, dz)
      if (probe.lengthSq() < 1e-7) probe.set(front.x, 0, front.z)
      aim.addScaledVector(probe.normalize(), 12)
    }
    if (updateDetail) updateDetail(p, aim, frustum)
    // Street-level sightlines end at the resort podium. Keep the tower,
    // roof and tall canopy batches visible, including from above the street.
    const street = x > 146 && y < 23 && (z < 145 || x > 170)
    // The neighbouring resort pools and low courtyard batches are screened
    // by the podium from the Hyatt garden, including in its water mirror.
    const hyattGarden = z > 167 && z < 265 && x > 24 && x <= 170 && y < 12
    u.poolsHidden = street || hyattGarden
    u.streetLevel = street
    u.shoreDetail?.(street)
    if (street) u.streetBlocks?.update(p, frustum)
    if (!requested && u.bays && (street || (aim.x>134 && y<28))) {
      requested = true
      import('./urban-stream.js').then(({ streetWorld })=>{
        district=streetWorld(scene,u,grounds,stats)
      }).catch(err=>{ stats.failed++; console.warn('Street fallback',err) })
    }
    if(district)district(p,aim,frustum)
    u.moveTraffic?.(scene, p, frustum)
    const wing=diningPlan.wing
    const oceanHall=x>wing.front && x<57.72 && z>wing.near && z<wing.far && y>12.9 && y<16
    const thani = oceanHall || x > 57.72 && x < 82.8 && z > 109.2 && z < 145.7 && y > 4 && y < 15.9
    const salon = x>52.55 && x<61.55 && z> -4.95 && z<fan.side && y>6.7 && y<14.2
    const reception = y>7 && (inDesk(x,z)||inNorth(x,z))
    const beach = reception || salon || x > 61.55 && x < 136 && (z < 8.82 || x>=82 && x<90.55 && z<11.9) && y > 4 && ((z > -11 && y < 12.44) || (x < 82 && z > -24 && y < 15))
    const gallery = x > 101.5 && x < 107.65 && z > 9 && z < 95.5 && y > 8 && y < 11.5
    // Fine garden details are unnecessary from the gallery and upper
    // lobbies until the route leads back out towards the pool or terrace.
    const garden =
      !elevated && !gallery && !(thani && y > 7 && x > 64 && aim.x > 55) && !(beach && x > 70 && aim.x > 61)
    u.indoorDepth = oceanHall ? Math.min(x-wing.front,z-wing.near,wing.far-z) : thani ? x - 57.36 : salon ? Math.min(x-52.55,fan.side-z) : reception ? Math.hypot(Math.max(x-52.55,0),z+4.95) : beach ? x - (z<5.6?52.55:61.55) : gallery ? 25 : 0
    u.elevated = elevated
    stats.hidden = stats.proxy = 0
    active.length = 0
    let releaseBudget = 2400
    for (const a of assets) {
      a.rank = Infinity
      a.nearest = Infinity
      a.resident = false
    }
    for (const r of records) {
      const { mesh, box, plant, finish, lod, source, low } = r
      const d = box.distanceToPoint(p),
        far = box.distanceToPoint(aim)
      const inFrame = frustum.intersectsBox(box)
      if (!lite && (plant || finish)) {
        const asset = plant?.asset || finish
        // A batch box can span an empty courtyard. Request the high-res
        // finish only near actual geometry, including the upcoming route.
        let here = d, ahead = far
        if (r.index && (d < 39 || far < 32)) {
          here = ahead = Infinity
          for (const cell of r.index.cells) {
            here = Math.min(here, cell.distanceToPoint(p))
            ahead = Math.min(ahead, cell.distanceToPoint(aim))
          }
        }
        asset.nearest = Math.min(asset.nearest, here)
        if (garden && (here < 34 || ahead < 32))
          schedule(asset, Math.min(here + (inFrame ? 0 : 7), ahead + 5) + (finish ? 4 : 0))
      }
      // Room furnishings behind the separate hotel's shell or below its
      // roof are never responsible for the outside silhouette.
      const limit = r.room ? (r.tiny ? 44 : 96) : mesh.userData.span < 0.28 ? 72 : r.tiny ? 113 : Infinity
      r.sleep = d > limit + (r.sleep ? 0 : 9)
      const cross = r.room && ((thani && box.max.z < 58) || (beach && box.min.z > 66))
      const screened = hyattGarden && box.max.z < 146 && box.max.y < 15 &&
        box.min.x > 8 && (d > 67 || r.room)
      mesh.visible = !r.sleep && !cross && !screened
      if (r.deferred) {
        // Only static non-casters enter this path. With planar/cube
        // reflections enabled, retain the original multi-camera visibility.
        const demand = mesh.visible && (inFrame || u.rt.value || d < 16 || far < 12)
        if (demand) {
          r.idle = 0
          if (mesh.packed) activate(r)
        } else if (!mesh.packed && ++r.idle > 75 && releaseBudget > 0) {
          if (r.index) {
            r.clips = {}
            for (const pass of ['main', 'mirror']) {
              const cache = r.index[pass]
              if (!cache?.matrix) continue
              cache.count = -1
              r.clips[pass] = cache
            }
          }
          r.index = null
          mesh.retire()
          releaseBudget -= mesh.total
          stats.dormant += mesh.total
          stats.releases++
        }
        if (mesh.packed) mesh.visible = false
      }
      if (!mesh.visible) {
        stats.hidden++
        continue
      }
      r.near = d < r.range + (r.near ? 7 : 0)
      if (low) {
        const detail = plant ? plant.asset.data?.[plant.i] : source
        mesh.geometry = r.near && detail ? detail : low
        if (mesh.geometry === low) stats.proxy++
        else if (plant) plant.asset.resident = true
      }
      if (lod) {
        const distance = lod.distance
        const gap = Math.max(d, mesh.boundingSphere.distanceToPoint(p))
        const ratio = 1 - smooth(gap, distance * 0.66, distance) * 0.8
        mesh.count = Math.ceil(lod.total * ratio)
      }
      if (r.cast && r.tiny) {
        r.shadow = d < (r.shadow ? 87 : 73)
        mesh.castShadow = r.shadow
      }
      // Only the main pass can use this frustum/portal. Water mirrors,
      // sun capture and the local probes have their own viewpoints.
      let blocked = !inFrame
      if (street && !blocked) {
        const behind = box.max.x < 111 && box.max.y < 20 && box.max.z < 274 && box.min.z > -130
        const distant = d > 190 && box.max.y < 21 && mesh.userData.span < 22
        // The two G-level openings give a direct view through the podium
        // from the approach. Keep the walls beyond them in this sightline.
        const throughGate = x < 196 && z > 76 && z < 120 && box.max.z > 81 && box.min.z < 112
        if ((behind && !throughGate && d > 52) || distant || (r.tiny && d > 74) || (r.room && d > 64) ||
            (d > 24 && u.streetBlocks?.hidden(box))) blocked = true
      }
      if (!blocked && thani && !r.room && x > 58 && box.max.x < 57.3) {
        // AABB projected into the sea-facing window. Include the sides
        // and the whole height of the double-storey atrium conservatively.
        const t = (x - 57.36) / (x - box.min.x)
        blocked =
          z + (box.max.z - z) * t < 108.2 || z + (box.min.z - z) * t > 146.8 || y + (box.max.y - y) * t < 3.9
      }
      if (!blocked && thani && box.min.x > 57.5 && box.max.z < 64 && box.max.x < 99 && z > 115) blocked = true
      if (!blocked && gallery && box.max.x < 101 && box.max.y < 8 && z > 27 && z < 71) {
        const t = (x - 101.5) / (x - box.max.x)
        blocked = y + (box.max.y - y) * t < 9.1
      }
      if (blocked) active.push(mesh)
    }
    for (const r of records)
      if (r.finish) {
        const a = r.finish
        a.useHigh = a.data && a.nearest < (a.useHigh ? 39 : 30)
        const pair = a.useHigh ? a.data : a.low
        r.mesh.material.map = pair[0]
        r.mesh.material.normalMap = pair[1]
      }
    // Retain decoded arrays in the shared cache. Retire unused high-detail
    // GPU copies only after all consumers have reverted to their proxies.
    // Three re-creates disposed attribute buffers on their next use.
    if (u.bays) for (const a of assets) {
      if (!a.data) continue
      if (a.nearest < 56 || a.resident || a.useHigh) {
        a.lastUse = u.clock.value
        a.retired = false
      } else if (!a.retired && u.clock.value - (a.lastUse ?? 0) > 14) {
        for (const resource of a.data) {
          resource.dispose()
          if (resource.isTexture) resource.needsUpdate = true
        }
        a.retired = true
      }
    }
    const todo = [...assets].filter((a) => !a.promise && a.rank < Infinity).sort((a, b) => a.rank - b.rank)
    while (pending < 2 && todo.length) start(todo.shift())
    if (uploads.length) uploads.shift()()
  }
  function drawVisible(camera, draw) {
    // During a shadow refresh the main camera's culled objects may still
    // be needed by Three's light camera.
    if (fullBuffers || renderer.shadowMap.needsUpdate) return draw()
    for (const m of active) {
      m.visible = false
      suppressed.push(m)
    }
    try {
      drawInstances(camera, frustum, 'main', draw)
    } finally {
      for (const m of suppressed) m.visible = true
      suppressed.length = 0
    }
  }
  function drawMirror(camera) {
    const draw = () => renderer.render(scene, camera)
    if (fullBuffers || renderer.shadowMap.needsUpdate) return draw()
    mirrorFrustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    drawInstances(camera, mirrorFrustum, 'mirror', draw)
  }
  async function fullDetail() {
    await Promise.all([...assets].map((a) => a.promise || start(a)))
    if (stats.failed) throw Error('Incomplete bake assets')
    for (const r of records) if (r.deferred && r.mesh.packed) activate(r)
    for (const { mesh, plant, source, lod, cast } of records) {
      mesh.visible = true
      mesh.castShadow = cast
      mesh.geometry = plant ? plant.asset.data[plant.i] : source
      if (lod) mesh.count = lod.total
    }
  }
  return { update, drawVisible, drawMirror, fullDetail, stats }
}
