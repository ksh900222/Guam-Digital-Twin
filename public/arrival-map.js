import * as T from './three.module.min.js'
import { arrivalSample, driveRoot } from './drive-arrival.js'
import { survey } from './site-grid.js'

// The plan is a second lens on the live hotel. A horizontal near plane
// cuts below the bridge in ground mode without hiding any scene objects.
export function studyPlan({ scene, renderer, grounds }) {
  const north = .39 + Math.atan2(driveRoot.elements[8],driveRoot.elements[0])
  const map = new T.OrthographicCamera(-108,108,60.75,-60.75,1,400)
  map.up.set(-Math.sin(north),0,-Math.cos(north))
  map.layers.set(4)
  map.position.set(-42,180,17).applyMatrix4(driveRoot)
  map.lookAt(map.position.x,0,map.position.z)
  const points = Array.from({length:401}, (_,i) => {
    const { x,z } = arrivalSample(i/10)
    const [X,Z] = survey(x,z)
    return new T.Vector3(X,grounds.height(71.5,109,0)+.25,Z)
  })
  const overlay = new T.Group()
  overlay.add(new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(points),300,.26,6),
    new T.MeshBasicMaterial({color:0x48fbfd, fog:false}),
  ))
  const marker = new T.Mesh(new T.ConeGeometry(1.6,4,3), new T.MeshBasicMaterial({color:0xf64926, fog:false}))
  marker.scale.z = .12
  overlay.add(marker)
  overlay.visible = false
  overlay.traverse(o=>o.layers.set(4))
  scene.add(overlay)
  return (mode,eye) => {
    map.near = mode === 1 ? map.position.y - points[0].y - 2.6 : 1
    map.updateProjectionMatrix()
    marker.position.copy(eye.position)
    marker.rotation.set(-Math.PI/2,eye.rotation.y,0,'YXZ')
    const fog = scene.fog
    scene.fog = null
    overlay.visible = true
    try {
      renderer.render(scene,map)
    } finally {
      scene.fog = fog
      overlay.visible = false
    }
  }
}
