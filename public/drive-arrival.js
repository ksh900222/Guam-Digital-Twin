import * as T from './three.module.min.js'
import { bay, bayAngle, pose } from './drive-path.js'
import { buildExterior } from './drive-exterior.js'
import { lite, safe } from './render-profile.js'

// Match the measured bay to the built hotel at the G doors. Keep the street,
// the stairs and both levels on ONE rigid transform, with no scale correction.
const entry = new T.Vector3(71.5, 0, 109)
const [doorX, doorZ] = bay(15.6, 5.9)
const cutX = entry.x - 15.6 + 11.65

async function finish(name) {
  const root = 'assets/' + (safe ? 's-' : 'm-') + name
  const [map, normalMap] = await Promise.all(['', '_nor_gl'].map(s => new T.TextureLoader().loadAsync(root + s + '.jpg')))
  map.colorSpace = T.SRGBColorSpace
  for (const t of [map, normalMap]) t.wrapS = t.wrapT = T.RepeatWrapping
  const material = new T.MeshStandardMaterial({ map, normalMap, roughness: 0.81 })
  material.normalScale.setScalar(0.42)
  material.onBeforeCompile = shader => {
    // Use metres across each box face, including narrow columns and lintels.
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      vec3 span = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      vec2 face = abs(normal.x) > .5 ? span.zy : abs(normal.y) > .5 ? span.xz : span.xy;
      vMapUv = vNormalMapUv = uv * face / 2.8;
    `)
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      diffuseColor.rgb *= mix(vec3(1.), texture2D(map,vMapUv).rgb * 1.7, .48);
    `)
  }
  return material
}

function threshold(b, beam) {
  // The old walls diverge before the pickup lane. Close the gap on the
  // garden side with a tiled return, then meet the actual hotel soffit.
  const lamp = new T.MeshBasicMaterial({ color: 0xffe7b8 })
  // Turn the left wall gradually into the existing pickup bay. Finish the
  // apron on the open side of the cut, never across the moving camera.
  beam(...bay(3.5, -4.88), ...bay(6.8, -2.49), 3.7, 7.4, .34, 0xc5b7a4)
  b(9.17, 3.7, -2.49, 4.98, 7.4, .34, 0xc5b7a4)
  b(9.17, .17, -2.28, 4.98, .34, .14, 0xb1a696)
  for (let j = 0; j < 10; j++)
    b(9.2, .37 + j * .74, -2.32, 4.91, .014, .01, 0x6d6d69)
  for (const s of [7.3, 10.1]) {
    b(s, 1.8, -2.27, .27, .44, .11, 0x3f372a)
    b(s, 1.8, -2.2, .23, .39, .04, 0xffecc1, lamp)
  }
  b(7.55, .011, .1, 8.2, .018, 9.68, 0x69655f)
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++)
      b(3.9625 + 1.025 * i, .019, -4.135 + j * 1.21, 1.01, .012, 1.195, (i + j) % 3 ? 0xb4a499 : 0xb8a89e)
  b(3.454, .024, .1, .12, .012, 9.68, 0x484745)
  b(7.55, .032, 3.73, 8.2, .014, .08, 0xe0d9c9)
  b(11.8, 7.97, 0, .5, 1.24, 10, 0x78503a)
  b(11.52, 7.38, 0, .15, .13, 10, 0x49352c)
  for (let i = 0; i < 6; i++) {
    const s = 1.4 + 1.82 * i
    b(s, 8.28, .1, .14, .2, 9.85, 0x78503a)
    for (const q of [-2.4, .2, 2.8]) {
      b(s, 8.15, q, .26, .08, .26, 0x292521)
      b(s, 8.1, q, .18, .025, .18, 0xfff1cf, lamp)
    }
  }
}

export async function arrival({ renderer, scene, grounds, camera, sun, hemi, dome, stream, u, sky, draw }) {
  const outside = new T.Scene(), root = new T.Group()
  const floor = grounds.height(entry.x, entry.z, 0)
  root.rotation.y = bayAngle
  root.position.set(doorX, 0, doorZ).applyQuaternion(root.quaternion).negate().add(entry)
  root.position.y = floor
  root.updateMatrixWorld()
  const key = sun.clone(), fill = hemi.clone()
  key.shadow.mapSize.setScalar(lite ? 1024 : 2048)
  outside.add(root, key, key.target, fill, dome.clone())
  outside.fog = scene.fog.clone()
  outside.fog.density = .003
  const { geometries, material } = grounds.driveAssets.shrub
  const [masonry, timber] = await Promise.all([finish('coral_stone_wall'), finish('brown_planks_04')])
  await buildExterior(root, {
    ...grounds.driveAssets, masonry, timber, threshold, paving: (safe ? 's-' : 'm-') + 'gravel_concrete_02',
    shrub(put, x, z, h, a) {
      const g = geometries[Math.floor(a * 10) % geometries.length]
      if (!g.boundingBox) g.computeBoundingBox()
      const { min, max } = g.boundingBox
      const s = h / (max.y - min.y)
      put(g, x, -min.y * s, z, .72 * s, s, .72 * s, 0xd8e0ce, a, material)
    },
  })

  // An off-axis view through the last bay clips the old street at the
  // opening. Both cameras share an eye point. The hotel moves with the
  // viewer even during scrubbing and uses its normal streaming & lighting.
  const target = new T.WebGLRenderTarget(lite ? 512 : 1280, lite ? 448 : 960, u.bufferFormat)
  const opening = new T.Mesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({ map: target.texture, fog: false }))
  opening.rotation.y = -Math.PI / 2
  outside.add(opening)
  const view = new T.PerspectiveCamera()
  view.rotation.y = -Math.PI / 2
  view.layers.mask = camera.layers.mask
  let hotelShadow = -1, streetShadow = -1
  function throughBay(d) {
    const { y, z } = camera.position
    const w = d < 4 ? d * 1.15 / camera.projectionMatrix.elements[0] : Infinity
    const left = Math.max(100.78, z - w), right = Math.min(108.86, z + w)
    const h = d < 4 ? d * 1.25 / camera.projectionMatrix.elements[5] : Infinity
    const bottom = Math.max(floor - .01, y - h), top = Math.min(floor + 7.36, y + h)
    opening.position.set(cutX, (bottom + top) / 2, (left + right) / 2)
    opening.scale.set(right - left, top - bottom, 1)
    view.position.copy(camera.position)
    view.near = d
    view.far = camera.far
    view.projectionMatrix.makePerspective(left - z, right - z, top - y, bottom - y, d, view.far)
    view.projectionMatrixInverse.copy(view.projectionMatrix).invert()
    view.updateMatrixWorld()
    renderer.shadowMap.needsUpdate = !safe && hotelShadow !== u.shadowVersion
    hotelShadow = u.shadowVersion
    stream.update(view, 0, 0, [])
    renderer.setRenderTarget(target)
    stream.drawVisible(view, () => renderer.render(scene, view))
    renderer.setRenderTarget(null)
  }
  function render(t, elapsed, endFov) {
    const [x, z, h] = pose(t)
    camera.position.set(x, 1.46, z).applyMatrix4(root.matrixWorld)
    camera.rotation.set(Math.atan(.045), bayAngle - Math.PI - h * Math.PI / 180, 0, 'YXZ')
    const fov = Math.min(85, 2 * Math.atan(Math.tan(49 * Math.PI / 360) * Math.max(1, 16 / 9 / camera.aspect)) * 180 / Math.PI)
    camera.fov = T.MathUtils.lerp(fov, endFov, T.MathUtils.smoothstep(t, 38, 40))
    camera.updateProjectionMatrix()
    sky.advance(elapsed, camera.position.z, false, camera.position.x)
    const d = cutX - camera.position.x
    if (t >= 36 && d * Math.max(1, camera.aspect / 2) < .78) {
      if (hotelShadow !== u.shadowVersion) renderer.shadowMap.needsUpdate = !safe
      hotelShadow = u.shadowVersion
      stream.update(camera, 0, 0, [])
      grounds.reflect(renderer, camera)
      stream.drawVisible(camera, draw)
      return
    }
    opening.visible = t >= 26
    if (opening.visible) throughBay(d)
    outside.fog.color.copy(scene.fog.color)
    fill.color.copy(hemi.color)
    fill.groundColor.copy(hemi.groundColor)
    fill.intensity = hemi.intensity
    key.position.copy(sun.position)
    key.target.position.copy(sun.target.position)
    key.color.copy(sun.color)
    key.intensity = sun.intensity
    renderer.shadowMap.needsUpdate = !safe && streetShadow !== u.shadowVersion
    streetShadow = u.shadowVersion
    draw(outside)
  }
  return {
    render, floor,
    leave() {
      target.dispose()
      streetShadow = hotelShadow = -1
      renderer.shadowMap.needsUpdate = !safe
    },
  }
}
