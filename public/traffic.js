// CC0 sedan, SUV and minivan from Mint. Source slugs and offline conversion
// are in tools/pack-cars.js. Share buffers and textures across the hotels.
import { textureRoot } from './render-profile.js'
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
        '#include <begin_vertex>\nlocalWheel=abs(position.xz);',
      )
    s.fragmentShader =
      'varying vec2 localWheel;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      float base=length(max(localWheel-vec2(.19,.25),0.)*vec2(3.32,4.));
      float tyre=length((localWheel-vec2(.287,.235))*vec2(6.5,11.));
      diffuseColor.a=.71*(1.-smoothstep(.08,1.,base))+.31*(1.-smoothstep(.1,1.,tyre));
    `,
      )
  }
  let ptr = 0
  const fleet = maps.map((map) => {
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
        float body=smoothstep(.09,.32,diffuseColor.b)*smoothstep(.10,.23,localCar.y);
        diffuseColor.rgb*=mix(vec3(1.),vColor.rgb,body*.87);
     `,
          )
          .replace(
            '#include <opaque_fragment>',
            `
       vec3 ray=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
       float sky=smoothstep(-.03,.39,ray.y);
       float edge=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
       float glass=smoothstep(.305,.42,localCar.y)*(1.-smoothstep(.045,.19,diffuseColor.b));
       outgoingLight*=1.-.46*glass;
       outgoingLight+=mix(vec3(.015,.017,.014),vec3(.216,.302,.42),sky)*(1.-dusk)*(.14*glass+.065*body+.24*edge);
       float brake=smoothstep(.1,.38,diffuseColor.r-diffuseColor.g)*step(localCar.z,-.59);
       outgoingLight+=vec3(1.,.05,.013)*brake*dusk;
       #include <opaque_fragment>`,
          )
    }
    return { geo, mat, size }
  })
  return (kind, x, y, z, yaw, color, tilt = 0) => {
    const { geo, mat, size } = fleet[kind]
    put(shadow, x, y + 0.014, z, 3.06, 1, 6.06, 0xffffff, yaw, shade, tilt)
    put(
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
}
