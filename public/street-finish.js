import { streetBlocks } from './street-occlusion.js'
import { limestone } from './shop-shell.js'
import { lite } from './render-profile.js'
import * as T from './three.module.min.js'
import { north, south, station, section, curveAt } from './route14-plan.js'
import { pavingMap } from './mobile-detail.js'
// Model the first few metres behind the shop glass in window coordinates.
// Muntins, door handles, canopies and the entrance steps remain real meshes.
const shopGlass = `
 vec3 reflected = (vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
 vec3 eye = (vec4(normalize(vViewPosition),0.)*viewMatrix).xyz;
 vec3 n = (vec4(normal,0.)*viewMatrix).xyz;
 vec3 tangent = cross(vec3(0.,1.,0.),n);
 vec2 shift = vec2(dot(eye,tangent),eye.y)/max(.27,dot(eye,n));
 vec2 p = shopUV-1.34*shift;
 float id=fract(sin(dot(floor(shopOrigin.xz),vec2(.229,.751)))*38.);
 vec2 q=vec2(p.x+id*6.,p.y);
 float trims=smoothstep(.456,.478,abs(fract(q.x*.65)-.5));
 vec3 interior=mix(vec3(.031,.022,.018),vec3(.14,.082,.045),id);
 float ceiling=step(1.38,p.y);
 float spot=(1.-smoothstep(.046,.12,length(fract(q*vec2(.54,1.52))-.5)))*ceiling;
 float bay=fract(sin(floor(q.x*.65)*8.7+id)*719.);
 float shelf=step(.25,bay)*step(.23+.35*bay,fract(q.y*1.87))*step(-1.21,p.y)*step(p.y,.63);
 vec2 goods=floor(q*vec2(5.4,1.87));
 float tint=fract(sin(dot(goods,vec2(.94,1.7)))*82.);
 interior+=mix(vec3(.11,.052,.025),vec3(.38,.27,.15),tint)*shelf*step(.14,fract(5.4*q.x));
 float display=step(.64,bay)*step(abs(p.y-.08),.85)*step(abs(fract(q.x*.65)-.5),.367);
 vec3 poster=mix(vec3(.48,.093,.035),vec3(.062,.213,.236),step(.8,bay));
 poster+=vec3(.32,.22,.14)*step(.7,fract(p.y*7.))*step(.35,p.y);
 interior=mix(interior,poster,display);
 interior=mix(interior,vec3(.26,.197,.146),ceiling);
 interior*=1.-.78*trims;
 interior+=vec3(1.,.79,.49)*spot*2.;
 float sky = smoothstep(-.08,.4,reflected.y);
 float foliage=sin(reflected.x*22.+reflected.z*9.)*.07+sin(reflected.z*42.)*.05;
 vec3 viewColor=mix(vec3(.031,.058,.041),vec3(.28,.41,.54),smoothstep(.05,.17,reflected.y+foliage));
 // Deep upper windows show ceiling lights and partially drawn curtains,
 // never a second set of merchandise shelves floating at roof height.
 float cornice=UPSTAIRS;
 float blind=.5+.5*cos(q.x*37.+.21*sin(q.x*2.));
 float reveal=smoothstep(.14,.29,abs(fract(q.x*.39)-.5));
 vec3 room=mix(vec3(.033,.045,.053),vec3(.34,.29,.21)*(.43+.38*blind),reveal);
 room+=vec3(.81,.62,.38)*smoothstep(1.,1.3,p.y)*spot;
 interior=mix(interior,room,cornice);
 float f=.29+.62*pow(1.-max(0.,dot(eye,n)),3.);
 outgoingLight=.19*outgoingLight+mix(interior*(.28+.74*dusk),viewColor*(1.-.96*dusk),min(.95,f+.18*sky));
`
export function streetFinishes(u, aggregate) {
  const map = pavingMap('street')
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 8
  map.colorSpace = T.SRGBColorSpace
  // Long, soft contact patches under canopies, seats, tree wells and kiosks.
  const foot = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  const occlusion = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, color: 0x130e0b })
  occlusion.userData.contact = true
  occlusion.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 localFoot;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocalFoot=position.xz;')
    s.fragmentShader =
      'varying vec2 localFoot;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      vec2 d=max(abs(localFoot)-vec2(.15,.19),0.);
      diffuseColor.a=.46*(1.-smoothstep(.0,.308,length(d)));
    `,
      )
  }
  const contact = (put, x, y, z, w, d, yaw = 0, tilt = 0) =>
    put(foot, x, y + 0.009, z, w, 1, d, 0xffffff, yaw, occlusion, tilt)
  const paving = new T.MeshLambertMaterial({ map })
  const pane = new T.MeshPhongMaterial({ shininess: 64, specular: 0x75879a })
  const upper = pane.clone()
  const lit = new T.MeshLambertMaterial()
  // Project the existing concrete detail in metres, including end walls and eaves.
  const plaster = new T.MeshLambertMaterial({ map: aggregate })
  plaster.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <uv_vertex>',
      `
      #include <uv_vertex>
      #ifdef USE_MAP
      vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
      vec3 axis=abs(normalize(mat3(instanceMatrix)*normal));
      vMapUv=(axis.y>.65?p.xz:vec2(axis.x>axis.z?p.z:p.x,p.y))*.24;
      #endif
    `,
    )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #ifdef USE_MAP
        float grain=texture2D(map,vMapUv).r;
        float stain=texture2D(map,vMapUv*.32).r;
        diffuseColor.rgb*=.765+.24*smoothstep(.02,.47,grain)+.145*smoothstep(.085,.316,stain);
      #endif
    `,
    )
  }
  const asphalt = new T.MeshLambertMaterial({ map: aggregate })
  // Light footprints use the same staggered lamp stations as the fixtures.
  const streetLamps = [north, south].flatMap((r) =>
    r.trees.map((t, i) => {
      const [x, z] = station(r, (i % 2 ? 1 : -1) * (r.half + 1.05), t)
      const a = r.yaw + Math.atan(section(r, t)[2])
      const d = (i % 2 ? -1 : 1) * 2.356
      return [x + d * Math.cos(a), z - d * Math.sin(a)]
    }),
  )
  streetLamps.push(curveAt(18, 6.55), curveAt(40, -7.41), ...[26, 39, 53, 65.5, 78.1].map((t) => [160.6, -t]))
  for (const [name, m] of Object.entries({ pane, upper, lit, paving, asphalt })) {
    m.customProgramCacheKey = () => 'r14-' + name
    m.onBeforeCompile = (s) => {
      s.uniforms.dusk = u.night
      let code = 'outgoingLight+=diffuseColor.rgb*(.35+2.4*dusk);'
      const vary = 'varying vec2 shopUV; varying vec3 shopOrigin;\n'
      s.vertexShader =
        vary +
        s.vertexShader.replace(
          '#include <uv_vertex>',
          `
        #include <uv_vertex>
        vec3 metres=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        shopUV=vec2(abs(normal.x)>.5?-metres.z:metres.x,metres.y);
        shopOrigin=instanceMatrix[3].xyz;
        #ifdef USE_MAP
          vMapUv=(instanceMatrix*vec4(position,1.)).xz*.38;
        #endif`,
        )
      let prefix = vary + 'uniform float dusk;\n'
      if (m === pane || m === upper) code = shopGlass.replace('UPSTAIRS', m === upper ? '1.' : '0.')
      if (m === paving) {
        s.uniforms.stone = { value: aggregate }
        prefix += 'uniform sampler2D stone;\n'
        s.fragmentShader = s.fragmentShader.replace(
          '#include <map_fragment>',
          `
          vec3 paver=texture2D(map,vMapUv*1.37).rgb;
          float mottling=texture2D(stone,vMapUv*.38).r;
          float pits=texture2D(stone,vMapUv*1.98).r;
          float grey=dot(paver,vec3(.21,.72,.07));
          diffuseColor.rgb*=mix(vec3(grey),paver,.27)*(.58+.61*mottling+.51*pits);
        `,
        )
      }
      if (m === asphalt && aggregate) {
        s.fragmentShader = s.fragmentShader.replace(
          '#include <map_fragment>',
          `
          float gritFine=texture2D(map,vMapUv).r;
          float repair=texture2D(map,vMapUv*.12).r;
          float tracks=abs(abs(mod(abs(shopUV.x)-1.25,4.)-2.)-.80);
          float wear=texture2D(map,vMapUv*2.7).r;
          float repairMask=smoothstep(.255,.281,repair+.17*gritFine);
          float seam=abs(fract(vMapUv.x*.31+repair*.19+gritFine*.014)-.5);
          float crack=(1.-smoothstep(.001,.002+fwidth(seam),seam))*smoothstep(.21,.33,repair);
          diffuseColor.rgb*=.69+.78*smoothstep(.06,.42,gritFine)+.31*repairMask+.67*wear;
          diffuseColor.rgb*=1.-.39*crack;
          diffuseColor.rgb*=.89+.11*smoothstep(.08,.52,tracks);
        `,
        )
      }
      if (m === paving || m === asphalt) {
        s.uniforms.streetLamps = { value: streetLamps.map((p) => new T.Vector2(...p)) }
        prefix += 'uniform vec2 streetLamps[' + streetLamps.length + '];\n'
        code = `
       vec2 p=(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz).xz;
       float grit=fract(sin(dot(floor(p*480.),vec2(1.89,3.717)))*429.);
       outgoingLight*=.95+.10*grit;
       if(dusk>.001){
        float litRoad=.054;
        for(int i=0;i<${streetLamps.length};i++){
          vec2 d=streetLamps[i]-p;
          float t=max(0.,1.-.006*dot(d,d));
          litRoad+=1.19*t*t;
        }
        outgoingLight+=dusk*litRoad*diffuseColor.rgb*vec3(1.,.87,.73);
       }`
      }
      s.fragmentShader =
        prefix + s.fragmentShader.replace('#include <opaque_fragment>', code + '\n#include <opaque_fragment>')
    }
  }
  // Capture bays while the façade's local frame is known. Phones and tablets
  // retain their existing shop shader and never request the desktop assets.
  const desktop =
    !lite &&
    !/Android|iPad|iPhone|iPod/i.test(navigator.userAgent) &&
    !(navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent))
  const solids = (u.streetBlocks = desktop ? streetBlocks() : null)
  const bays = (u.bays = desktop ? [] : null)
  const display =
    bays &&
    ((kind, x, y, z, yaw, width, height, depth) => bays.push({ kind, x, y, z, yaw, width, height, depth }))
  const campaign =
    bays &&
    ((i, x, y, z, yaw, width, height) =>
      bays.push({ kind: 'print-' + i, x, y: y - height * 0.5, z, yaw, width, height, print: true }))
  return {
    solids,
    pane,
    upper,
    lit,
    paving,
    asphalt,
    plaster,
    contact,
    night: u.night,
    display,
    campaign,
    tile: limestone(u, aggregate),
  }
}
