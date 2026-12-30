import { survey } from './site-grid.js'
import { bridgePose } from './skywalk.js'
import { well, southLink, galleryJoin } from './hotel-route.js'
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
  // Each door has two frames: one on the indoor survey and one on
  // the drive. Transform the eye, including its lateral offset, through
  // the opening. The same projection works when returning on foot.
  const doorway = new T.Mesh(opening.geometry, opening.material)
  const axis = new T.Vector3(0,1,0), eye = new T.Vector3(), corner = new T.Vector3()
  function join(x,z,yaw,width) {
    const p = bridgePose(x,z,1,well)
    const [a,b] = survey(x,z)
    return {
      hotel: new T.Vector3(a,grounds.height(x,z,1),b),
      walk: new T.Vector3(p.position[0],p.y,p.position[1]).applyMatrix4(root.matrixWorld),
      hotelYaw: yaw, walkYaw: yaw + p.yaw + bayAngle, width,
    }
  }
  // The switch is a constant-z cross-section, not the tangent to
  // the compressed approach. Register the whole width, not just the centre.
  const north = join(galleryJoin.x,galleryJoin.z,0,galleryJoin.width)
  // A common structural bay spans both reveal planes. Without these
  // returns the two different grilles meet in mid-air on an oblique view.
  const surround = new T.Group()
  const block = new T.BoxGeometry()
  const stone = new T.MeshStandardMaterial({color:0xeee1cd,emissive:0x92877b})
  const trim = new T.MeshStandardMaterial({color:0x755243,emissive:0x3d281c})
  const steel = new T.MeshStandardMaterial({color:0xc3bbb3,emissive:0x786f65})
  function member(x,y,w,h,depth,material) {
    const part = new T.Mesh(block,material)
    part.position.set(x,y,0)
    part.scale.set(w,h,depth)
    surround.add(part)
    return part
  }
  const {width:span,height,depth} = galleryJoin
  for(const sign of [-1,1]){
    const inner=sign*span/2
    const thickness=sign<0 ? .68 : 1.75
    member(inner+sign*thickness/2,1.53,thickness,3.12,depth,stone)
    member(inner+sign*.39,.079,.82,.158,depth+.016,trim)
    member(inner-sign*.025,.955,.054,.058,depth+.04,steel)
    for(const side of [-1,1]){
      const cap = member(inner+sign*.122,.955,.35,.058,.054,steel)
      cap.position.z=side*(depth/2+.024)
    }
  }
  member(0,height+.16,span,.32,depth,stone)
  member(0,height-.017,span,.034,.12,trim)
  member(0,.001,span,.038,depth,stone)
  member(0,.02,span,.006,.105,trim)
  surround.position.copy(north.hotel)
  scene.add(surround)
  const returnBay=surround.clone()
  returnBay.position.copy(north.walk)
  returnBay.rotation.y=north.walkYaw
  outside.add(returnBay)
  // The hotel grid is compressed here. Match both sides at their
  // surveyed width, without putting a second doorway in the gallery.
  const width = survey(99.6,southLink.glazing)[1] - survey(99.6,southLink.wall)[1]
  const south = join(99.6,southLink.glazing-width/2,Math.PI/2,width)
  function windowView(link, fromWalk) {
    const facing = (link === north) === fromWalk ? Math.PI : 0
    const fromYaw = (fromWalk ? link.walkYaw : link.hotelYaw) + facing
    const toYaw = (fromWalk ? link.hotelYaw : link.walkYaw) + facing
    const from = fromWalk ? link.walk : link.hotel
    const to = fromWalk ? link.hotel : link.walk
    eye.copy(camera.position).sub(from).applyAxisAngle(axis,-fromYaw)
    const {x,y} = eye
    // Keep the projection inside the shared frame. Even when the eye
    // crosses the jamb, the view stays in front of the camera near plane.
    const reveal = link===north ? galleryJoin.depth/3 : .48
    const d = eye.z + reveal
    if (d <= camera.near || d > 12 || Math.abs(x)>5.6) return
    if (Math.cos(camera.rotation.y-fromYaw)<-.85 && d>1) return
    view.position.copy(eye).applyAxisAngle(axis,toYaw).add(to)
    view.rotation.y=toYaw
    view.near=d
    view.far=camera.far
    // Project all four screen corners onto the opening. A symmetric
    // crop leaves most of the texture unused when walking at an angle.
    let left=-link.width/2, right=-left, base=0, top=link===north ? height+.04 : 3.1
    if(d<3){
      let xMin=Infinity,xMax=-Infinity,yMin=Infinity,yMax=-Infinity
      for(const i of [-1,1])for(const j of [-1,1]){
        corner.set(i*1.02,j*1.02,-1).applyMatrix4(camera.projectionMatrixInverse)
          .applyQuaternion(camera.quaternion).applyAxisAngle(axis,-fromYaw)
        if(corner.z>=0){
          xMin=yMin=-Infinity
          xMax=yMax=Infinity
          break
        }
        corner.multiplyScalar(-d/corner.z)
        xMin=Math.min(xMin,x+corner.x)
        xMax=Math.max(xMax,x+corner.x)
        yMin=Math.min(yMin,y+corner.y)
        yMax=Math.max(yMax,y+corner.y)
      }
      left=Math.max(left,xMin)
      right=Math.min(right,xMax)
      base=Math.max(base,yMin)
      top=Math.min(top,yMax)
    }
    if (left>=right || base>=top) return
    view.projectionMatrix.makePerspective(left-x,right-x,top-y,base-y,d,view.far)
    view.projectionMatrixInverse.copy(view.projectionMatrix).invert()
    view.updateMatrixWorld()
    opening.visible=false
    renderer.setRenderTarget(target)
    if (fromWalk) {
      renderer.shadowMap.needsUpdate = !safe && hotelShadow !== u.shadowVersion
      hotelShadow = u.shadowVersion
      stream.update(view,0,0,[])
      stream.drawVisible(view,()=>renderer.render(scene,view))
    } else {
      const refresh = renderer.shadowMap.needsUpdate
      lightStreet()
      renderer.render(outside,view)
      renderer.shadowMap.needsUpdate = refresh
    }
    renderer.setRenderTarget(null)
    doorway.position.set((left+right)/2,(top+base)/2,-reveal).applyAxisAngle(axis,fromYaw).add(from)
    doorway.scale.set(right-left,top-base,1)
    doorway.rotation.y=fromYaw
    ;(fromWalk ? outside : scene).add(doorway)
  }
  function throughBay(d) {
    view.rotation.y=-Math.PI/2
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
    street()
  }
  function lightStreet() {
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
  }
  function street() {
    lightStreet()
    draw(outside)
  }
  return {
    render, floor,
    preview(x,z) {
      if (x >= 101.5 && x < 106 && z >= galleryJoin.z && z < 71.43) windowView(north,false)
      if (x < 99.6 && x > 94 && z > 9 && z <= southLink.glazing) windowView(south,false)
    },
    closeWindow() { doorway.removeFromParent() },
    walk(x, z, level, eye, elapsed, yaw, pitch) {
      const pose = bridgePose(x, z, level, well)
      const [a,b] = pose.position
      camera.position.set(a, pose.y + eye, b).applyMatrix4(root.matrixWorld)
      camera.rotation.set(pitch, yaw + pose.yaw + bayAngle, 0, 'YXZ')
      sky.advance(elapsed, camera.position.z, false, camera.position.x)
      opening.visible = false
      if (level === 1 && z > 26) windowView(north,true)
      if (level === 1 && z < 15 && pose.s < 1) windowView(south,true)
      street()
      doorway.removeFromParent()
      return pose
    },
    leave() {
      target.dispose()
      streetShadow = hotelShadow = -1
      renderer.shadowMap.needsUpdate = !safe
    },
  }
}
