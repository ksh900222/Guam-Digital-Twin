import * as T from './three.module.min.js'
import { arrivalSample } from './drive-arrival.js'
import { survey } from './site-grid.js'

// The plan is a second lens on the live hotel. A horizontal near plane
// cuts below the bridge in ground mode without hiding any scene objects.
export function studyPlan({ scene, renderer, grounds, stream }) {
  const north=.39
  const map = new T.OrthographicCamera(-110,110,65,-65,1,400)
  map.up.set(-Math.sin(north),0,-Math.cos(north))
  const points = Array.from({length:401}, (_,i) => {
    const { x,z } = arrivalSample(i/10)
    const [X,Z] = survey(x,z)
    return new T.Vector3(X,grounds.height(71.5,109,0)+.25,Z)
  })
  // Fit the actual north-up road, including both ends, with the active
  // viewport aspect. Rotate around the road, never the scene.
  const bounds=new T.Box3().setFromPoints(points.map(p=>p.clone().applyAxisAngle(new T.Vector3(0,1,0),-north)))
  const centre=bounds.getCenter(new T.Vector3()).applyAxisAngle(new T.Vector3(0,1,0),north)
  map.position.set(centre.x,180,centre.z)
  map.lookAt(centre.x,0,centre.z)
  const overlay = new T.Group()
  overlay.add(new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(points),300,.26,6),
    new T.MeshBasicMaterial({color:0x48fbfd, fog:false}),
  ))
  const marker = new T.Mesh(new T.ConeGeometry(1.6,4,3), new T.MeshBasicMaterial({color:0xf64926, fog:false}))
  marker.scale.z = .12
  overlay.add(marker)
  overlay.visible = false
  scene.add(overlay)
  return (mode,eye) => {
    map.layers.mask=eye.layers.mask
    const half=Math.max((bounds.max.z-bounds.min.z)/2+13, ((bounds.max.x-bounds.min.x)/2+14)/eye.aspect)
    map.top=half
    map.bottom=-half
    map.right=half*eye.aspect
    map.left=-map.right
    map.near = mode === 1 ? map.position.y - points[0].y - 2.6 : 1
    map.updateProjectionMatrix()
    marker.position.copy(eye.position)
    marker.rotation.set(-Math.PI/2,eye.rotation.y,0,'YXZ')
    const fog = scene.fog
    scene.fog = null
    overlay.visible = true
    try {
      stream.update(map,0,0,[])
      stream.drawVisible(map,()=>renderer.render(scene,map))
    } finally {
      scene.fog = fog
      overlay.visible = false
    }
  }
}
