import { lightbox } from './jewellery-art.js'
import { toWorld, planDistance, bearing, offset, deltaX, deltaZ } from './site-grid.js'
// Resident street envelopes own the collision and distant silhouette. This
// layer only adds detail. A cell is an admission/eviction unit, never a wall.
import * as T from './three.module.min.js'
import { avenueViews } from './route14-plan.js'

const pitch = 40
const hash = (x, z) => Math.floor(x / pitch) * 4096 + Math.floor(z / pitch)
const dummy = new T.Object3D()
const cloth = [0xc46c48, 0x529ba3, 0xf5eace, 0x224362, 0xa34f61, 0xf4bb55, 0x637646, 0xeff0e3]
const pigment = new T.Color()

// Vertex format in tools/bake-boulevard.py. Geometry is shared across tiles.
async function model(kind, u) {
  const response = await fetch('assets/walk-' + kind + '.bin')
  if (!response.ok) throw Error('Street asset ' + response.status)
  const data = await response.arrayBuffer(),
    view = new DataView(data)
  const n = view.getUint32(0, true),
    count = view.getUint32(4, true)
  if (!n || data.byteLength !== 8 + 16 * n + 2 * count) throw Error('Bad street mesh')
  const geometry = new T.BufferGeometry(),
    pos = new Float32Array(3 * n),
    normal = new Int8Array(3 * n),
    color = new Uint8Array(3 * n),
    bake = new Uint8Array(4 * n)
  for (let i = 0; i < n; ++i) {
    const j = 8 + 16 * i
    for (let k = 0; k < 3; k++) {
      pos[3 * i + k] = view.getInt16(j + 2 * k, true) / 6000
      normal[3 * i + k] = view.getInt8(j + 6 + k)
      color[3 * i + k] = view.getUint8(j + 9 + k)
      bake[4 * i + k] = view.getUint8(j + 13 + k)
    }
    bake[4 * i + 3] = view.getUint8(j + 12)
  }
  geometry.setAttribute('position', new T.BufferAttribute(pos, 3))
  geometry.setAttribute('normal', new T.BufferAttribute(normal, 3, true))
  geometry.setAttribute('color', new T.BufferAttribute(color, 3, true))
  geometry.setAttribute('lighting', new T.BufferAttribute(bake, 4))
  geometry.setIndex(new T.BufferAttribute(new Uint16Array(data, 8 + 16 * n, count), 1))
  const walker = kind === 'hat' || kind === 'pack'
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: walker ? 0.82 : 0.44 })
  material.customProgramCacheKey = () => (walker ? 'tumon-guest' : 'tumon-bay')
  material.onBeforeCompile = (s) => {
    s.uniforms.walkTime = u.clock
    s.uniforms.late = u.night
    const vary = 'varying vec3 indirect;varying float finish; varying float coverage;\n'
    s.vertexShader =
      vary +
      'attribute vec4 lighting;uniform float walkTime;\n' +
      s.vertexShader
        .replace(
          '#include <color_vertex>',
          `
        #include <color_vertex>
        finish=lighting.a;
        indirect=pow(lighting.rgb/128.,vec3(2.));
        float range=length(cameraPosition-instanceMatrix[3].xyz);
        coverage=1.-smoothstep(${walker ? '47.,62.' : '21.,30.'},range);
        vec3 base=pow(color,vec3(2.2));
        ${
          walker
            ? `
          bool top=length(color-vec3(239.,223.,190.)/255.)<.005;
          vColor.rgb=top?instanceColor:base;
          coverage*=smoothstep(.35,1.15,length((cameraPosition-instanceMatrix[3].xyz).xz));`
            : `
          vColor.rgb=base*instanceColor;`
        }
      `,
        )
        .replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        ${
          walker
            ? `
        float stepPhase=walkTime*5.35+instanceColor.g*9.;
        float wave=sin(stepPhase);
        float swing=wave*(finish==1.||finish==4.?-1.:1.);
        if(finish>=1.&&finish<=6.){
          bool arm=finish>3.;
          float joint=arm?1.34:.826;
          float a=swing*(arm?-.36:.365);
          vec2 v=transformed.yz-vec2(joint,0.);
          transformed.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*v+vec2(joint,0.);
          if(!arm)transformed.y+=.058*max(0.,cos(stepPhase)*(finish==1.?-1.:1.))*max(0.,1.-position.y*2.);
        }
        transformed.y+=.018*(1.-cos(stepPhase*2.))*smoothstep(.2,.9,position.y);`
            : ''
        }
      `,
        )
    s.fragmentShader =
      vary +
      'uniform float late;\n' +
      s.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `
        #include <roughnessmap_fragment>
        if(coverage<1.&&coverage<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;
        if(finish==7.) roughnessFactor=.22;`,
        )
        .replace(
          '#include <metalnessmap_fragment>',
          `
        #include <metalnessmap_fragment>
        if(finish==7.) metalnessFactor=.72;`,
        )
        .replace(
          '#include <opaque_fragment>',
          `
        ${
          walker
            ? `
          outgoingLight*=.76+min(indirect,vec3(.42));
          outgoingLight+=diffuseColor.rgb*vec3(.17,.104,.06)*late;`
            : `
          outgoingLight=outgoingLight*.16+diffuseColor.rgb*(vec3(.03)+min(indirect,vec3(2.))*mix(.61,.84,late));
          if(finish==7.)outgoingLight+=vec3(.49,.33,.13)*pow(abs(dot(normal,normalize(vViewPosition))),9.);
          if(finish==8.)outgoingLight=vec3(1.8,1.34,.85);`
        }
        #include <opaque_fragment>`,
        )
  }
  return { geometry, material }
}

// The distant façade is one draw per style per cell. Its texture was rendered
// in Cycles with the same camera-facing extent and fixtures as the near mesh.
async function frontage(kind, u) {
  const map = kind === 'print-blue' || kind === 'print-rose'
    ? new T.CanvasTexture(lightbox(kind === 'print-rose'))
    : await new T.TextureLoader().loadAsync(
        (kind.startsWith('print-') ? 'assets/' : 'assets/walk-') + kind + '.jpg',
      )
  map.colorSpace = T.SRGBColorSpace
  const material = new T.MeshBasicMaterial({ map })
  material.onBeforeCompile = (s) => {
    s.uniforms.late = u.night
    s.fragmentShader =
      'uniform float late;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    outgoingLight*=.71+.34*late;
    #include <opaque_fragment>`,
      )
  }
  return { geometry: new T.PlaneGeometry(1, 1), material }
}

function glazing(u) {
  // Fresnel reflection of the sky and opposite podium in the outer surface.
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { late: u.night },
    vertexShader: `varying vec3 N,V;
    void main(){
      vec4 p=instanceMatrix*vec4(position,1.);
      N=normalize(instanceMatrix[2].xyz); V=cameraPosition-p.xyz;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader: `varying vec3 N,V;uniform float late;
    void main(){
      vec3 dir=normalize(V),r=reflect(-dir,N);
      float f=pow(1.-clamp(dot(N,dir),0.,1.),4.);
      float u=atan(r.x,r.z);
      float h=r.y+.044*sin(17.*u)+.016*sin(56.*u);
      // The reflected shop across the street recedes with the view ray.
      vec2 bay=vec2(u*3.,r.y*5.);
      float sky=smoothstep(.15,.27,h);
      vec3 c=mix(vec3(.052,.082,.073),vec3(.47,.61,.73),sky);
      c+=vec3(.075,.068,.053)*smoothstep(.03,.09,h)*(1.-sky)*step(.18,fract(u*9.));
      float windows=step(.055,fract(bay.x*4.))*step(.16,fract(bay.y*2.))*step(.0,h)*(1.-sky);
      c=mix(c,vec3(.19,.246,.265),windows*.62);
      c+=vec3(.87,.56,.23)*late*windows;
      gl_FragColor=vec4(c*(1.-.89*late),.105+.57*f);
    }`,
  })
  return { geometry: new T.PlaneGeometry(1, 1), material }
}

function footprint() {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 v;
      void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;void main(){
      gl_FragColor=vec4(.014,.01,.008,.53*(1.-smoothstep(.03,.5,length(v))));
    }`,
  })
  return { geometry: new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), material }
}

function routes(height, allowed) {
  return avenueViews.slice(-2).map((view) => {
    const samples = []
    let length = 0,
      previous
    for (const [x, z] of view[7]) {
      if (previous) length += planDistance(previous.x,previous.z,x,z)
      previous = { x, z, s: length }
      samples.push(previous)
    }
    return {
      length,
      at(s, back, actor) {
        let low = 0,
          high = samples.length - 1
        while (high > low + 1) {
          const j = (low + high) >> 1
          if (samples[j].s < s) low = j
          else high = j
        }
        const a = samples[low],
          b = samples[high],
          t = (s - a.s) / Math.max(0.001, b.s - a.s)
        actor.x = a.x + (b.x - a.x) * t
        actor.z = a.z + (b.z - a.z) * t
        const yaw = Math.atan2(b.x - a.x, b.z - a.z) + (back ? Math.PI : 0)
        // Keep the centre aisle clear, including when two visitors pass.
        // Only step aside onto a continuous, walkable part of the same floor.
        const lateral = 0.51,
          x = actor.x + lateral * Math.cos(yaw),
          z = actor.z - lateral * Math.sin(yaw)
        actor.y = height(actor.x, actor.z, 0)
        if (allowed(x, z, actor.x, actor.z, false, 0) && Math.abs(height(x, z, 0) - actor.y) < 0.09) {
          actor.x = x
          actor.z = z
          actor.y = height(x, z, 0)
        }
        actor.yaw = bearing(actor.x,actor.z,-Math.sin(yaw),-Math.cos(yaw))
      },
    }
  })
}

export function streetWorld(scene, u, grounds, stats) {
  const groups = new Map(),
    resources = new Map(),
    actors = []
  const probe = new T.Vector3(),
    box = new T.Box3()
  const roads = routes(grounds.height, grounds.allowed)
  const log = (stats.world = {
    cells: 0,
    active: 0,
    instances: 0,
    culled: 0,
    ready: 0,
    freed: 0,
    failed: 0,
    batches: 0,
    bytes: 0,
  })
  function cell(x, z) {
    const id = hash(x, z)
    if (!groups.has(id)) {
      const x0 = Math.floor(x / pitch) * pitch,
        z0 = Math.floor(z / pitch) * pitch
      groups.set(id, {
        list: [],
        batches: new Map(),
        bound: new T.Box3(
          new T.Vector3(x0 - 6, 0, z0 - 6),
          new T.Vector3(x0 + pitch + 6, 26, z0 + pitch + 6),
        ),
      })
    }
    return groups.get(id)
  }
  for (const bay of u.bays) {
    const c = cell(bay.x, bay.z)
    c.list.push(bay)
    c.bound.expandByPoint(toWorld(probe.set(bay.x, bay.y, bay.z)))
  }
  // Partition both sidewalks, including the long stretches without shops.
  for (const view of avenueViews.slice(-2)) for (const [x, z] of view[7]) cell(x, z).bound.expandByPoint(toWorld(probe.set(x, 5, z)))
  for (const [i, r] of roads.entries()) {
    for (let j = 0; j < 26; j++)
      actors.push({
        road: r,
        s: (r.length * (j + 0.27 + 0.19 * Math.sin(37 * j + i))) / 26,
        back: !!(j % 2),
        speed: 1.03 + 0.17 * Math.cos(j * 9 + i),
        style: j % 3 ? 'pack' : 'hat',
        size: 0.91 + 0.095 * Math.cos(j * 17 + i),
        tint: cloth[(j + 3 * i) % cloth.length],
        x: 0,
        z: 0,
      })
  }
  let now = 0
  function use(key) {
    let a = resources.get(key)
    if (!a) {
      resources.set(key, (a = {}))
      const task =
        key === 'glass'
          ? glazing(u)
          : key === 'shade'
            ? footprint()
            : key.startsWith('far-')
              ? frontage(key.slice(4), u)
              : model(key, u)
      Promise.resolve(task)
        .then((result) => {
          a.data = result
          const image = result.material.map?.image
          a.bytes =
            Object.values(result.geometry.attributes).reduce(
              (n, v) => n + v.array.byteLength,
              result.geometry.index.array.byteLength,
            ) + (image ? Math.ceil((image.width * image.height * 4 * 4) / 3) : 0)
          log.ready++
        })
        .catch((err) => {
          log.failed++
          console.warn('Keeping base façade', err)
        })
    }
    a.stamp = now
    return a.data
  }
  function instance(c, key, n) {
    const shared = use(key)
    if (!shared) return
    let b = c.batches.get(key)
    if (!b) {
      const m = new T.InstancedMesh(shared.geometry, shared.material, n)
      // Visitors are animated, non-solid occupants. Keep their actual
      // raycasts available to the inspection camera.
      m.userData.pedestrian = key === 'pack' || key === 'hat'
      m.name = 'Pale San Vitores · ' + key
      m.count = 0
      m.frustumCulled = false // bounded and tested before allocating each instance
      m.receiveShadow = true
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      scene.add(m)
      c.batches.set(key, (b = { m }))
    }
    b.stamp = now
    dummy.updateMatrix()
    const {x,z}=dummy.position
    // Glass, merchandise and backing share the static facade's basis.
    // Moving shoppers keep their proportions.
    const m=dummy.matrix.elements
    if(key!=='pack' && key!=='hat' && key!=='shade'){
      for(const i of [0,8]){
        const dx=m[i]/2, dz=m[i+2]/2
        const dt=offset(x+dx,z+dz)-offset(x-dx,z-dz)
        m[i]+=deltaX*dt
        m[i+2]+=deltaZ*dt
      }
    }
    const dt=offset(x,z)
    m[12]+=deltaX*dt
    m[14]+=deltaZ*dt
    const i = b.m.count++
    b.m.setMatrixAt(i, dummy.matrix)
    if (key !== 'glass' && key !== 'shade') b.m.setColorAt(i, pigment)
    log.instances++
  }
  function fill(c, b, dist) {
    const { x, y, z, width: w, height: h, depth: d, yaw, kind: k } = b
    dummy.rotation.set(0, yaw, 0)
    dummy.position.set(x, y + h / 2, z)
    dummy.scale.set(w, h, 1)
    if (b.print) {
      pigment.setRGB(1.24, 1.24, 1.24)
      instance(c, 'far-' + k, c.list.length)
      return
    }
    instance(c, 'glass', c.list.length)
    const hue = Math.sin(x * 131 + z * 41)
    pigment.setRGB(1 + 0.12 * hue, 0.96 + 0.09 * hue, 0.92 - 0.16 * hue)
    dummy.position.set(x - 0.99 * d * Math.sin(yaw), y + h / 2, z - 0.99 * d * Math.cos(yaw))
    instance(c, 'far-' + k, c.list.length)
    if (dist > 31) return
    dummy.position.set(x - 0.507 * d * Math.sin(yaw), y, z - 0.507 * d * Math.cos(yaw))
    dummy.scale.set(w / 4, h / 3, d / 3.6)
    instance(c, k, c.list.length)
  }
  return (p, aim, frustum) => {
    now = u.clock.value
    log.active = log.instances = log.culled = 0
    for (const c of groups.values()) {
      for (const { m } of c.batches.values()) m.count = 0
      const d = c.bound.distanceToPoint(p)
      c.active = d < (c.active ? 104 : 94)
      if (!c.active) continue
      log.active++
      const inFrame = frustum.intersectsBox(c.bound)
      for (const b of c.list) {
        toWorld(probe.set(b.x, b.y + b.height * 0.5, b.z))
        const dist = p.distanceTo(probe),
          ahead = aim.distanceTo(probe)
        if (dist > 105) continue
        use('far-' + b.kind)
        if (!b.print && Math.min(dist, ahead) < 42) use(b.kind)
        // All openings lie in a solid façade. Reject the half-space
        // behind that façade before touching its per-pixel shader.
        if (
          !inFrame ||
          (p.x - probe.x) * Math.sin(b.yaw) + (p.z - probe.z) * Math.cos(b.yaw) < -0.04 ||
          !frustum.intersectsBox(box.set(probe, probe).expandByScalar(b.width * 0.5 + 2))
        ) {
          log.culled++
          continue
        }
        fill(c, b, dist)
      }
    }
    for (const a of actors) {
      // Reverse at the ends instead of teleporting between hotels.
      const length = a.road.length
      const station = (a.s + a.speed * now + (a.back ? length : 0)) % (2 * length)
      const s = station < length ? station : 2 * length - station
      a.road.at(s, station >= length, a)
      toWorld(probe.set(a.x, a.y + 1, a.z))
      if (aim.distanceToSquared(probe) < 78 ** 2) use(a.style)
      if (
        p.distanceToSquared(probe) > 62 ** 2 ||
        !frustum.intersectsBox(box.set(probe, probe).expandByScalar(1.25))
      )
        continue
      const c = cell(a.x, a.z)
      dummy.position.set(a.x, a.y + 0.012, a.z)
      dummy.rotation.set(0, a.yaw, 0)
      dummy.scale.setScalar(a.size)
      pigment.setHex(a.tint)
      if (!use(a.style)) continue
      instance(c, a.style, actors.length)
      dummy.scale.set(0.79, 1, 1.04)
      instance(c, 'shade', actors.length)
    }
    log.cells = groups.size
    log.batches = 0
    for (const c of groups.values())
      for (const [key, { m, stamp }] of c.batches) {
        log.batches++
        m.visible = !!m.count
        if (m.visible) {
          m.instanceMatrix.needsUpdate = true
          if (m.instanceColor) m.instanceColor.needsUpdate = true
        } else if (now - stamp > 4) {
          scene.remove(m)
          m.dispose()
          c.batches.delete(key)
        }
      }
    // One release for all consumers, after the last cell has retired.
    log.bytes = 0
    for (const [key, a] of resources) {
      if (now - a.stamp <= 9) {
        log.bytes += a.bytes || 0
        continue
      }
      if (a.data) {
        a.data.geometry.dispose()
        a.data.material.map?.dispose()
        a.data.material.dispose()
        log.freed++
      }
      resources.delete(key)
    }
  }
}
