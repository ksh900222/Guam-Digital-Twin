import { daylightShader } from './daylight.js'

// Use one environment for the towers, guard glass and distant hotels. The
// panorama moves with the same clock and solar azimuth as the beach sky.
export function glazing(s, u) {
  Object.assign(s.uniforms, {
    skyDay: u.day,
    skyLate: u.dusk,
    duskLevel: u.evening,
    solar: u.sunDir,
    skyDark: u.night,
    driftClock: u.clock,
  })
  s.fragmentShader =
    `
    uniform sampler2D skyDay,skyLate;
    uniform vec3 solar;
    uniform float duskLevel,skyDark,driftClock;
    ${daylightShader}
    vec3 facadeLight(vec3 R,float lod){
      vec3 up=normalize(vec3(R.x,max(.018,R.y),R.z));
      vec2 uv=daylightUV(up,driftClock);
      float az=atan(up.z,up.x)-atan(solar.z,solar.x);
      vec3 day=textureLod(skyDay,uv,lod).rgb;
      day=clamp((day-.46)*1.23+vec3(.403,.512,.58),0.,1.);
      vec3 late=textureLod(skyLate,vec2(.6+az/6.283185,uv.y),lod).rgb;
      late=pow(late,vec3(1.3,1.8,1.8))*vec3(1.2,.91,.94);
      float sunDist=length(R-solar);
      vec3 sky=mix(day,late,duskLevel)+mix(vec3(1.),vec3(1.,.52,.21),duskLevel)
        *(.19*exp(-4.*sunDist)+.57*exp(-37.*sunDist));
      sky=pow(sky,vec3(2.2))*vec3(.76,1.,1.21);
      float offshore=smoothstep(.02,.67,-R.x);
      float depth=1.-smoothstep(.02,.43,-R.y);
      vec3 water=mix(vec3(.065,.54,.59),vec3(.033,.137,.30),depth);
      vec3 land=mix(vec3(.036,.072,.069),water,offshore);
      land=mix(land,vec3(.112,.085,.127)+.31*late,duskLevel);
      vec3 scene=mix(land,sky,smoothstep(-.058,.058,R.y));
      return mix(scene,vec3(.009,.018,.051)+.032*day*day+.031*exp(-abs(R.y)*6.),skyDark);
    }
    float glassWeight(float facing,float base){
      return base+(.89-base)*pow(1.-clamp(facing,0.,1.),5.);
    }
  ` + s.fragmentShader
}
