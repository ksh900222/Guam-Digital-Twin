// CC0 sedan, SUV and minivan from Mint. Source slugs and offline conversion
// are in tools/pack-cars.js. Share buffers and textures across the hotels.
import { hotelLoop } from './hotel-loop.js'
import { motorLanes } from './motor-lanes.js'
import { textureRoot, lite } from './render-profile.js'
import { toWorld, bearing, localOffset, deltaX, deltaZ } from './site-grid.js'
import * as T from './three.module.min.js'
export async function traffic(u, put) {
  const loader = new T.TextureLoader()
  const [data, ...maps] = await Promise.all([
    fetch('assets/traffic.bin')
      .then((r) => r.arrayBuffer())
      .then((b) => new Int16Array(b)),
    ...[0, 1, 2].map((i) => loader.loadAsync(textureRoot + 'traffic-' + i + '.jpg')),
  ])
  // Short-range occlusion under the chassis and at the tyre contact patches.
  const shadow = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  const shade = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, color: 0x100f14 })
  shade.userData.contact = true
  shade.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 localWheel;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nlocalWheel=position.xz;',
      )
    s.fragmentShader =
      'varying vec2 localWheel;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      // Fold after interpolation. All four plane corners have the same absolute UV.
      vec2 patchUV=abs(localWheel);
      float base=length(max(patchUV-vec2(.20,.25),0.)*vec2(3.4,4.));
      float tyre=length((patchUV-vec2(.257,.235))*vec2(6.5,11.));
      diffuseColor.a=min(.94,.79*(1.-smoothstep(.04,.95,base))+.43*(1.-smoothstep(.1,1.,tyre)));
    `,
      )
  }
  let ptr = 0
  const fleet = maps.map((map,kind) => {
    map.colorSpace = T.SRGBColorSpace
    map.flipY = false
    map.anisotropy = 4
    const count = data[ptr++],
      len = data[ptr++],
      pos = [],
      norm = [],
      uv = [],
      geo = new T.BufferGeometry()
    for (let j = 0; j < count; j++) {
      pos.push(data[ptr++] / 30000, data[ptr++] / 30000, data[ptr++] / 30000)
      norm.push(data[ptr++] / 32767, data[ptr++] / 32767, data[ptr++] / 32767)
      uv.push(data[ptr++] / 30000, data[ptr++] / 30000)
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(new T.Uint16BufferAttribute(data.subarray(ptr, ptr + len), 1))
    ptr += len
    geo.computeBoundingBox()
    const size = geo.boundingBox.getSize(new T.Vector3())
    geo.translate(0, -geo.boundingBox.min.y, 0)
    const mat = new T.MeshPhongMaterial({ map, shininess: 85, specular: 0x32363c })
    mat.customProgramCacheKey = () => kind===2 ? "van-paint" : "car-paint"
    mat.userData.vehicle = true
    mat.onBeforeCompile = (s) => {
      s.uniforms.dusk = u.night
      s.vertexShader =
        'varying vec3 localCar;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocalCar=position;')
      s.fragmentShader =
        'varying vec3 localCar; uniform float dusk;\n' +
        s.fragmentShader
          .replace(
            '#include <color_fragment>',
            `
        // Preserve chrome, wheels and original light lenses when tinting the body.
        float paint=diffuseColor.b;
        float body=smoothstep(.038,.224,paint)*smoothstep(.136,.258,localCar.y);
        ${kind===2 ? `// The van texture is blue paint. Recover neutral body
        // luminance before tinting silver and white shuttles.
        float blue=paint-max(diffuseColor.r,diffuseColor.g);
        float coat=smoothstep(.018,.061,blue)*smoothstep(.06,.125,localCar.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(min(.91,.21+paint*2.4)),coat);
        body=max(body,coat);` : ''}
        diffuseColor.rgb*=mix(vec3(1.),vColor.rgb*1.38,body*.91);
     `,
          )
          .replace(
            '#include <opaque_fragment>',
            `
       vec3 ray=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
       float sky=smoothstep(-.03,.39,ray.y);
       float edge=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
       float glass=smoothstep(.295,.391,localCar.y)*(1.-smoothstep(.035,.159,paint));
       float streetHorizon=.14+.074*sin(9.*ray.x+5.*ray.z)+.032*sin(25.*ray.z);
       float trim=smoothstep(streetHorizon-.025,streetHorizon+.036,ray.y);
       sky*=.28+.72*trim;
       outgoingLight*=1.-.46*glass;
       outgoingLight+=mix(vec3(.015,.017,.014),vec3(.216,.302,.42),sky)*(1.-dusk)*(.29*glass+.076*body+.26*edge);
       float brake=smoothstep(.1,.38,diffuseColor.r-diffuseColor.g)*step(localCar.z,-.59);
       outgoingLight+=vec3(1.,.05,.013)*brake*dusk;
       #include <opaque_fragment>`,
          )
    }
    return { geo, mat, size }
  })
  u.moveTraffic = movingFleet(u, fleet, shadow, shade)
  // A second site can share the decoded fleet while keeping its own instance transforms.
  const parked = (emit) => (kind, x, y, z, yaw, color, tilt = 0) => {
    const { geo, mat, size } = fleet[kind]
    emit(shadow, x, y + 0.014, z, 3.06, 1, 6.06, 0xffffff, yaw, shade, tilt)
    emit(
      geo,
      x,
      y,
      z,
      2.01 / size.x,
      [1.47, 1.79, 1.99][kind] / size.y,
      [4.61, 4.73, 4.87][kind] / size.z,
      color,
      yaw,
      mat,
      tilt,
    )
  }
  return Object.assign(parked(put), { parked })
}

// Keep moving instances out of the static shadow atlas and district index.
// The vehicle textures, vertices and indices are shared with parked vehicles.
function movingFleet(u, fleet, shadow, shade) {
  const lanes = motorLanes()
  lanes.push(hotelLoop(lanes[1]))
  const count = lanes.reduce((n, l) => n + l.cars.length, 0)
  const draw = [],
    dummy = new T.Object3D(),
    sphere = new T.Sphere(new T.Vector3(), 3.1)
  const colors = [
    0xeeeeef, 0x34496b, 0xa73f2a, 0x939692, 0x42403b, 0x30697a, 0xe2d9cf, 0x8c8073, 0xeff1ed,
  ].map((v) => new T.Color(v))
  function batch(g, m, label) {
    const b = new T.InstancedMesh(g, m, count)
    b.name = 'Route 14 · ' + label
    b.frustumCulled = false
    b.userData.movingVehicle = true
    b.instanceMatrix.setUsage(T.DynamicDrawUsage)
    draw.push(b)
    return b
  }
  const contact = batch(shadow, shade, 'contact')
  const cars = fleet.map(({ geo, size, mat }, i) => {
    const g = new T.BufferGeometry()
    for (const [key, attr] of Object.entries(geo.attributes)) g.setAttribute(key, attr)
    g.setIndex(geo.index)
    const state = new T.InstancedBufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage)
    g.setAttribute('motion', state)
    const moving = mat.clone()
    moving.customProgramCacheKey = () => 'drive-' + i
    moving.onBeforeCompile = (s) => {
      mat.onBeforeCompile(s)
      s.vertexShader =
        'attribute vec3 motion;varying vec3 drive;\n' +
        s.vertexShader.replace('localCar=position;', 'localCar=position;drive=motion;')
      s.fragmentShader =
        'varying vec3 drive;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        // The three scanned vehicles have different wheelbase and lamp heights.
        float wheelZ=localCar.z>0.?WD_FRONT:WD_BACK;
        vec2 hub=localCar.yz-vec2(WD_Y,wheelZ);
        if(abs(localCar.x)>.31 && dot(hub,hub)<.0081){
          float spoke=cos(6.*(atan(hub.x,hub.y)+drive.x));
          outgoingLight*=.77+.59*smoothstep(.22,.55,spoke);
        }
        float lamp=1.-smoothstep(.56,1.,length((vec2(abs(localCar.x),localCar.y)-vec2(.284,LAMP_Y))*vec2(9.,26.)));
        outgoingLight+=vec3(1.,.034,.006)*(drive.y*1.48+.53*dusk)*max(brake,lamp*step(localCar.z,-.82));
        outgoingLight+=vec3(2.3,2.19,1.86)*dusk*step(.81,localCar.z)*lamp;
        if(drive.z<1. && drive.z<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))) discard;
        #include <opaque_fragment>`
            .replace('WD_FRONT', ['.607', '.596', '.570'][i])
            .replace('WD_BACK', ['-.543', '-.545', '-.549'][i])
            .replace('WD_Y', ['.134', '.154', '.139'][i])
            .replace('LAMP_Y', ['.273', '.338', '.307'][i]),
        )
    }
    const mesh = batch(g, moving, ['sedan', 'SUV', 'van'][i])
    mesh.receiveShadow = true
    const scale = new T.Vector3(1.94 / size.x, [1.47, 1.79, 1.99][i] / size.y, [4.61, 4.73, 4.87][i] / size.z)
    return { mesh, scale, state }
  })
  let last
  const viewer = new T.Vector3()
  const range = lite ? 82 : 177
  return (scene, p, frustum) => {
    if (last === undefined) scene.add(...draw)
    const now = u.clock.value,
      dt = Math.min(0.07, now - (last ?? now))
    last = now
    for (const m of draw) m.count = 0
    // Lane poses and yield distances use the local road grid.
    const t = localOffset(p.x, p.z)
    viewer.set(p.x - t * deltaX, p.y, p.z - t * deltaZ)
    for (const l of lanes) {
      if (dt > 0) l.step(dt, now, viewer)
      for (const a of l.cars) {
        toWorld(sphere.center.set(a.x, a.y + 0.87, a.z))
        const distance = p.distanceTo(sphere.center)
        if (distance > range || !frustum.intersectsSphere(sphere)) continue
        const { mesh, scale, state } = cars[a.kind]
        const j = mesh.count++
        dummy.position.set(sphere.center.x, a.y, sphere.center.z)
        dummy.rotation.set(a.pitch, bearing(a.x,a.z,-Math.sin(a.yaw),-Math.cos(a.yaw)), 0, 'YXZ')
        dummy.scale.copy(scale)
        dummy.updateMatrix()
        mesh.setMatrixAt(j, dummy.matrix)
        mesh.setColorAt(j, colors[a.color])
        const fade = Math.min(1, (range - distance) / 18, l.loop ? 1 : Math.min(a.s, l.length - a.s) / 11)
        state.setXYZ(j, a.wheel / [0.32, 0.36, 0.39][a.kind], a.brake ? 1 : 0, fade)
        dummy.position.y += 0.02
        dummy.scale.set(3.06 * fade, 1, 6.06 * fade)
        dummy.updateMatrix()
        contact.setMatrixAt(contact.count++, dummy.matrix)
      }
    }
    for (const b of draw) {
      b.visible = !!b.count
      if (!b.visible) continue
      b.instanceMatrix.needsUpdate = true
      if (b.instanceColor) b.instanceColor.needsUpdate = b.geometry.attributes.motion.needsUpdate = true
    }
  }
}
