import * as T from './three.module.min.js'
import { brightStars } from './bright-stars.js'
import { daylightShader } from './daylight.js'
import { projectedPoints } from './projected.js'

const { sin, cos, PI } = Math
const rad = PI / 180
const j2000 = Date.UTC(2000, 0, 1, 12)

// Unit vectors on one rigid sphere. Its local axes point to RA 0h, RA 6h,
// and the north celestial pole. Observer translation must not affect it.
export const directions = brightStars.map(([, ra, dec]) =>
  new T.Vector3(cos(dec*rad)*cos(ra*rad), cos(dec*rad)*sin(ra*rad), sin(dec*rad)))

export function skyFrame(latitude, longitude, heading) {
  const frame = new T.Matrix4(), turn = new T.Matrix4()
  // Earth-fixed meridian, east and pole -> east, up and south -> resort axes.
  const lat = latitude*rad
  const local = new T.Matrix4().makeRotationY(heading).multiply(new T.Matrix4().set(
    0, 1, 0, 0,
    cos(lat), 0, sin(lat), 0,
    sin(lat), 0, -cos(lat), 0,
    0, 0, 0, 1,
  ))
  return instant => {
    // USNO approximate GMST with UTC as UT1. Rotate J2000 to the mean
    // equator of date (IAU 1976 precession) before taking the hour angle.
    const days = (instant-j2000)/86400000, t = days/36525
    const lst = (280.46061837 + 360.98564736629*days + .000387933*t*t + longitude)%360
    const scale = t*rad/3600
    const zeta = (2306.2181 + (.30188 + .017998*t)*t)*scale
    const z = (2306.2181 + (1.09468 + .018203*t)*t)*scale
    const theta = (2004.3109 - (.42665 + .041833*t)*t)*scale
    return frame.copy(local)
      .multiply(turn.makeRotationZ(z - lst*rad))
      .multiply(turn.makeRotationY(-theta))
      .multiply(turn.makeRotationZ(zeta))
  }
}

export function starField(scene, u, latitude, longitude, heading) {
  const frame = skyFrame(latitude, longitude, heading)
  const geometry = new T.BufferGeometry().setFromPoints(directions)
  geometry.setAttribute('photometry', new T.Float32BufferAttribute(brightStars.flatMap(s => s.slice(3)), 2))
  const rotation = { value: frame(j2000) }
  const material = new T.ShaderMaterial({
    uniforms: {
      rotation, sunDir: u.sunDir, moonDir: u.moonDir, lunar: u.lunar,
      day: u.day, clock: u.clock,
    },
    depthWrite: false, transparent: true, blending: T.AdditiveBlending,
    vertexShader: `
      uniform mat4 rotation;
      uniform float passHeight;
      attribute vec2 photometry;
      varying vec3 direction;
      varying vec2 light;
      void main(){
        direction=mat3(rotation)*position;
        light=photometry;
        vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*direction,1.);
        // Sit behind all opaque scenery. Skip the orthographic facade maps.
        gl_Position=projectionMatrix[3][3]==0. && direction.y>0.
          ? vec4(q.xy,q.w,q.w) : vec4(2.,2.,2.,1.);
        float scale=passHeight/720.;
        gl_PointSize=max(4.,scale*(9.5-1.35*light.x));
      }`,
    fragmentShader: daylightShader + `
      uniform vec3 sunDir,moonDir;
      uniform sampler2D day;
      uniform float clock,lunar;
      varying vec3 direction;
      varying vec2 light;
      void main(){
        vec2 q=gl_PointCoord-.5;
        float r=dot(q,q);
        if(r>.25) discard;
        float moon=length(direction-moonDir);
        float sky=smoothstep(.0,.22,direction.y)*smoothstep(.0076,.011,moon);
        sky*=1.-.64*lunar*exp(-moon*7.)*smoothstep(0.,.06,moonDir.y);
        sky*=1.-.89*cloudCover(textureLod(day,daylightUV(direction,clock),.7).rgb);
        sky*=smoothstep(.04+.014*light.x,.144+.016*light.x,-sunDir.y);
        // Compress stellar flux for a display. B-V controls the tint.
        vec3 tint=mix(vec3(.68,.8,1.),vec3(1.,.94,.85),smoothstep(-.25,.62,light.y));
        tint=mix(tint,vec3(1.,.54,.28),smoothstep(.62,1.8,light.y));
        float core=exp(-75.*r)+.048*exp(-18.*r);
        gl_FragColor=vec4(tint*sky*core*pow(10.,-.21*light.x),1.);
      }`,
  })
  const stars = projectedPoints(new T.Points(geometry, material))
  stars.name = 'Bright stars'
  stars.frustumCulled = false
  stars.renderOrder = -9
  scene.add(stars)
  const dir = new T.Vector3()
  return {
    update(instant) {
      stars.visible = u.sunDir.value.y < -.019
      if (stars.visible) rotation.value = frame(instant)
    },
    // Pick a bright, elevated star, away from lunar glare.
    focus() {
      if (!stars.visible) return null
      for (const point of directions) {
        dir.copy(point).applyMatrix4(rotation.value)
        if (dir.y > .35 && dir.dot(u.moonDir.value) < .985) return dir
      }
      return null
    },
  }
}
