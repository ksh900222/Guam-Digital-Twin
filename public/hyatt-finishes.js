import * as T from './three.module.min.js'
import { mirrorShader } from './hyatt-optics.js'
import { seats, at, angle } from './hyatt-plan.js'

// Positions use the same inland / along-wing axes as the floor plan.
// Stamp the contact of low furniture that the sun shadow cannot reach.
function contacts() {
  const n = 384,
    data = new Uint8Array(n * n).fill(255)
  function shadow(x, z, rx, rz, strength, penumbra = 0.41) {
    const spread = penumbra * 2
    const u = (x + 16) * 4,
      v = (z + 48) * 4
    for (let i = Math.max(0, Math.floor(u - 4 * (rx + spread))); i < Math.min(n, u + 4 * (rx + spread)); i++)
      for (
        let j = Math.max(0, Math.floor(v - 4 * (rz + spread)));
        j < Math.min(n, v + 4 * (rz + spread));
        j++
      ) {
        const a = Math.max(0, Math.abs((i + 0.5 - u) / 4) - rx),
          b = Math.max(0, Math.abs((j + 0.5 - v) / 4) - rz)
        data[i + j * n] *= 1 - strength * Math.exp(-(a * a + b * b) / (penumbra * penumbra))
      }
  }
  for (const [x, z] of seats) {
    shadow(x, z, 0.61, 0.61, 0.57)
    for (const s of [-1, 1]) {
      shadow(x, z + 1.56 * s, 1.69, 0.49, 0.68)
      shadow(x + 2.21 * s, z, 0.39, 0.39, 0.58)
    }
  }
  for (const x of [4, 8.6])
    for (const z of [-3.54, 3.54]) {
      shadow(x, z, 1.42, 0.33, 0.37, 0.61)
      for (const side of [-1, 1]) shadow(x + side * 1.08, z, 0.28, 0.32, 0.48)
    }
  for (const x of [1.4, 12.3, 30.6]) for (const z of [-12, 12]) shadow(x, z, 0.46, 0.46, 0.68)
  for (const x of [35, 43, 51, 59, 67]) shadow(x, 21.3, 1.05, 0.31, 0.62)
  for (const x of [17.22, 24.78]) shadow(x, -28, 0.5, 12.7, 0.5)
  shadow(21, 13, 4.43, 0.59, 0.67)
  shadow(11.74, -21, 0.59, 5.44, 0.64)
  shadow(22.5, 0, 0.81, 0.81, 0.74, 0.72)
  const t = new T.DataTexture(data, n, n, T.RedFormat)
  t.magFilter = t.minFilter = T.LinearFilter
  t.needsUpdate = true
  return t
}

export function finishes(u, optics) {
  const material = new T.MeshLambertMaterial({ side: T.DoubleSide })
  const occlusion = { value: contacts() }
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, optics.uniforms, { stoneMap: u.wet, contact: occlusion, dimming: u.night })
    s.fragmentShader =
      mirrorShader +
      `
    uniform sampler2D stoneMap,contact;
    uniform float dimming;
    float sq(float x){return x*x;}
    ` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec3 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
    vec3 world=cameraPosition-eye*length(vViewPosition);
    vec3 pos=world-vec3(${at(0,0)[0]},7.46,${at(0,0)[1]});
    mat2 basis=mat2(${Math.cos(angle)},${Math.sin(angle)},${-Math.sin(angle)},${Math.cos(angle)});
    vec2 q=basis*pos.xz;
    vec3 N=inverseTransformDirection(normal,viewMatrix);
    vec2 face=basis*N.xz;
    float y=pos.y;
    vec3 warmth=vec3(1.,.625,.31);
    float hall=1.-smoothstep(14.7,15.25,abs(q.y));
    float eventWing=smoothstep(19.,20.,q.y);
    float entrance=exp(-.045*sq(max(0.,abs(q.x-39.)-6.))-.1*sq(max(0.,abs(q.y)-6.)));
    float windowX=q.x<16.?0.:32.;
    float daylight=(1.-dimming)*(hall*exp(-.158*abs(q.x-windowX))*
      (.59+.41*face.x*sign(windowX-q.x)) + eventWing*exp(-.34*abs(q.y-20.))*(.76-.24*face.y));
    vec2 col=vec2(abs(mod(q.x+2.,8.)-4.),abs(abs(q.y)-9.)-3.);
    float d=length(col);
    float wallLight=exp(-1.7*sq(col.x-.71)-sq(col.y)*5./(1.+abs(y-3.))-.37*sq(y-3.))*hall;
    float pendant=exp(-.27*sq(mod(q.x-2.,6.)-3.)-.28*sq(mod(q.y,6.)-3.))*hall*step(1.,q.x)*step(q.x,14.);
    float deskLight=exp(-.36*sq(q.y-13.4)-.39*sq(max(0.,abs(q.x-21.)-4.)));
    float canopy=exp(-.42*sq(mod(q.x+.5,3.)-1.5)-.4*sq(mod(q.y+1.5,3.)-1.5))*entrance;
    float retail=smoothstep(14.6,16.,-q.y);
    float counter=retail*exp(-.3*sq(q.x-11.91)-.29*sq(max(0.,abs(q.y+21.)-5.)));
    float gallery=eventWing*exp(-.35*sq(mod(q.x+1.,4.)-2.)-.17*sq(q.y-23.));
    float base=.058+.055*dimming+.038*hall;
    float footLight=(.08*hall+.44*pendant+.44*gallery+.29*canopy)*(.31+.69*abs(N.y));
    vec3 tint=vec3(.7,.83,1.)*daylight*.91;
    tint+=warmth*(base+footLight+.39*entrance*dimming+1.57*wallLight+
       deskLight*(.68+1.1*exp(-1.68*sq(y-3.27)))+counter*(.68+1.21*exp(-2.3*sq(y-1.4)))+
       .21*retail+.105*eventWing);
    outgoingLight*=.68+.25*daylight;
    outgoingLight+=diffuseColor.rgb*tint;
    // Warm timber, pale limestone and bronze vary in different directions.
    vec2 surfaceUV=q+vec2(.27,1.47)*y;
    float vein=texture2D(stoneMap,surfaceUV*.24).r;
    float grain=texture2D(stoneMap,surfaceUV*vec2(1.66,3.7)).r;
    float wood=1.-smoothstep(.23,.45,diffuseColor.g);
    outgoingLight*=.91+.09*vein+.09*grain+wood*.088*sin(59.*y+12.*vein+5.*grain);
    float rim=pow(1.-abs(dot(eye,N)),3.);
    outgoingLight+=wood*(.028+.067*daylight)*rim;
    if(abs(y)<.054 && N.y>.7){
      vec2 tile=q*vec2(.873,1.16);
      tile.x+=.5*mod(floor(tile.y),2.);
      float slab=texture2D(stoneMap,floor(tile)*.071).r;
      float line=texture2D(stoneMap,q*vec2(.08,.23)+.034*grain).r;
      float fissure=1.-smoothstep(.0,.048,abs(.48-line-.069*vein));
      vec2 seam=min(fract(tile),1.-fract(tile))/max(fwidth(q),vec2(.001));
      outgoingLight*=(.81+.21*slab+.14*line-.073*fissure)*(.72+.28*smoothstep(.0,.76,min(seam.x,seam.y)));
      float ao=texture2D(contact,(q+vec2(16.,48.))/96.).r;
      ao*=mix(1.,(.47+.53*smoothstep(.38,1.41,d)),hall);
      ao*=.66+.34*smoothstep(0.,1.3,abs(abs(q.y)-14.8));
      ao*=1.-.47*eventWing*smoothstep(24.8,25.81,q.y);
      vec3 image=planeSample(world,vec2(.002,.003)*(vein-.5),.0016+.003*grain,outgoingLight);
      float polished=step(y,.009)*(1.-.62*entrance);
      outgoingLight=mix(outgoingLight,image,(.141+.42*rim)*polished)*ao;
    }
    #include <opaque_fragment>`,
      )
  }
  return material
}

// A softly crowned, rounded box with one continuous normal across its edge.
export function upholstery() {
  const g = new T.BoxGeometry(1, 1, 1, 6, 6, 6),
    p = g.attributes.position
  const core = new T.Vector3(),
    v = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    core.copy(v).clampScalar(-0.342, 0.342)
    v.sub(core).normalize()
    g.attributes.normal.setXYZ(i, v.x, v.y, v.z)
    const bulge = 0.152 + 0.049 * (1 - core.lengthSq() / 0.35)
    core.addScaledVector(v, bulge)
    p.setXYZ(i, core.x, core.y, core.z)
  }
  return g
}
