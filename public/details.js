import { printedMap } from './mobile-detail.js'
import * as T from './three.module.min.js'

export function plantSurface(material, clock) {
  const compile = material.onBeforeCompile
  const key = material.customProgramCacheKey()
  material.customProgramCacheKey = () => key + (clock ? '-flexible-plant' : '-plant')
  material.userData.leaf = true
  material.onBeforeCompile = (s) => {
    compile.call(material, s)
    if (clock) {
      s.uniforms.plantTime = clock
      s.vertexShader =
        'uniform float plantTime;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        vec2 anchor=instanceMatrix[3].xz;
        float breeze=sin(plantTime*1.75+dot(anchor,vec2(.21,.32)));
        float flutter=sin(plantTime*4.6+dot(anchor,vec2(1.07,.81))+uv.y*2.1);
        float flex=1.-uv.y;
        transformed.y+=flex*flex*(.052*breeze+.019*flutter);
        transformed.x+=flex*flex*(.021*breeze+.012*flutter);`,
        )
    }
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor=max(roughnessFactor,.56);',
      )
      .replace(
        '#include <opaque_fragment>',
        `
      outgoingLight+=reflectedLight.indirectDiffuse*vec3(.18,.20,.13);
      #if NUM_DIR_LIGHTS > 0
        // Light through a thin blade follows the direct beam, including
        // the scene's directional shadow. A leaf can stay dark in shade.
        float backlit=clamp(dot(-normal,directionalLights[0].direction),0.,1.);
        float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
        outgoingLight+=diffuseColor.rgb*vec3(.81,.91,.46)*directLight.color*backlit*(.12+.14*grazing);
      #endif
      #include <opaque_fragment>`,
      )
  }
  return material
}

// A curved blade and petiole. The base and tip narrow independently of
// the leaf's width and the two sides fold around a raised midrib.
export function foliage(clock) {
  const rows = 7,
    across = 4
  const shape = new T.PlaneGeometry(2, 2, across, rows)
  const p = shape.attributes.position
  for (let i = 0; i < p.count; i++) {
    const v = Math.floor(i / (across + 1)) / rows,
      x = p.getX(i),
      fullWidth = Math.pow(Math.sin(Math.PI * v), 0.79) * (1.12 - 0.32 * v),
      margin = Math.abs(x)
    p.setXYZ(
      i,
      x * (0.012 + fullWidth) * (x > 0 ? 0.94 : 1.06) + 0.19 * v * v,
      0.32 * Math.sin(Math.PI * v) - fullWidth * margin * (0.27 + 0.07 * Math.sin(16 * v)) - 0.59 * v * v,
      2 * v - 1,
    )
  }
  shape.computeVertexNormals()
  const wax = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.58 })
  wax.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 blade;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nblade=uv;')
    s.fragmentShader =
      'varying vec2 blade;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float r=abs(blade.x-.5);
      float veinPosition=(blade.y+.47*r+.22*r*r)*17.;
      float sharp=1.-smoothstep(.18,.95,fwidth(veinPosition));
      float vein=1.-smoothstep(.035,.17,abs(fract(veinPosition)-.5));
      float rib=1.-smoothstep(.007,.026+fwidth(r),r);
      float edgeAge=smoothstep(.34,.50,r)*smoothstep(.48,.94,1.-blade.y);
      diffuseColor.rgb*=mix(vec3(.76,.82,.69),vec3(1.01,1.06,.91),1.-blade.y);
      diffuseColor.rgb+=diffuseColor.rgb*(.09*vein*sharp+.25*rib);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.10,.93,.62),edgeAge*.46);
    `,
      )
  }
  return { shape, wax: plantSurface(wax, clock) }
}

// Woven non-slip bridge runner, with a bound edge and broken highlights.
export function runner() {
  const m = new T.MeshPhongMaterial({ shininess: 12, specular: 0x171614 })
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 weave;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      weave=vec3((instanceMatrix*vec4(position,1.)).xz,position.z);
    `,
      )
    s.fragmentShader =
      'varying vec3 weave;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 p=weave.xy*367.;
      float thread=sin(p.x)*cos(p.y);
      float detail=1.-smoothstep(1.,4.,length(fwidth(p)));
      float edge=smoothstep(.484,.488,abs(weave.z));
      float grain=fract(sin(dot(floor(p*.12),vec2(14.72,47.13)))*4378.);
      diffuseColor.rgb*=1.+detail*.41*thread-.63*edge+.22*(grain-.5)*(1.-smoothstep(2.,12.,length(fwidth(p))));
    `,
      )
  }
  return m
}

// Printed faces on the tapered wet-floor marker at the beach end.
export function warning(scene, x, y, z) {
  const tex = printedMap(384, 1024, (g) => {
    g.fillStyle = '#201813'
    g.textAlign = 'center'
    g.font = '900 68px Arial'
    g.fillText('CAUTION', 192, 96, 349)
    g.font = 'bold 53px Arial'
    g.fillText('WET FLOOR', 192, 160, 354)
    g.fillText('미끄럼주의', 192, 914, 360)
    g.strokeStyle = '#961b11'
    g.lineWidth = 20
    g.lineJoin = 'round'
    g.beginPath()
    g.moveTo(192, 290)
    g.lineTo(369, 674)
    g.lineTo(15, 674)
    g.closePath()
    g.stroke()
    g.strokeStyle = '#241714'
    g.lineWidth = 23
    g.lineCap = 'round'
    g.beginPath()
    g.arc(238, 466, 24, 0, Math.PI * 2)
    g.fill()
    g.beginPath()
    g.moveTo(234, 511)
    g.lineTo(188, 566)
    g.lineTo(145, 520)
    g.lineTo(110, 560)
    g.moveTo(190, 566)
    g.lineTo(122, 610)
    g.moveTo(171, 462)
    g.lineTo(219, 533)
    g.lineTo(269, 567)
    g.stroke()
  }, 96)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  const mat = new T.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false })
  const plane = new T.PlaneGeometry(0.162, 0.454)
  for (let j = 0; j < 4; j++) {
    const a = (j * Math.PI) / 2
    const mesh = new T.Mesh(plane, mat)
    mesh.rotation.set(-0.133, a, 0, 'YXZ')
    mesh.position.set(x + 0.114 * Math.sin(a), y + 0.5, z + 0.114 * Math.cos(a))
    scene.add(mesh)
  }
}
