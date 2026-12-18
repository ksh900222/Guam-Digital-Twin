export const daylightShader = `
 vec2 daylightUV(vec3 direction, float seconds){
   return vec2(.17+atan(direction.z,direction.x)/6.283185+seconds*.00009,
     .5+asin(clamp(direction.y,-1.,1.))/3.141593);
 }
 float cloudCover(vec3 skyColor){
   float brightness=dot(skyColor,vec3(.25,.55,.20));
   float neutral=1.-smoothstep(.04,.24,skyColor.b-skyColor.r);
   return neutral*smoothstep(.44,.77,brightness);
 }
 float sunlightThroughClouds(vec3 position, vec3 sunDirection, sampler2D panorama, float seconds){
   // Project the solar ray onto a low cloud layer. The sky panorama is at
   // infinity visually, so anchor the lighting projection at the beach.
   if(sunDirection.y<=.14) return 1.;
   vec3 cloud=position+sunDirection*((420.-position.y)/sunDirection.y);
   vec3 fromBeach=normalize(cloud-vec3(8.,0.,70.));
   float covered=cloudCover(textureLod(panorama,daylightUV(fromBeach,seconds),4.9).rgb);
   return 1.-.64*covered*smoothstep(.14,.34,sunDirection.y);
 }
`

export function lightThroughClouds(scene, u) {
  const materials = new Set(scene.children.map(({ material }) => material))
  for (const material of materials) {
    if (!material?.isMeshLambertMaterial && !material?.isMeshPhongMaterial && !material?.isMeshStandardMaterial)
      continue
    const compile = material.onBeforeCompile
    const key = material.customProgramCacheKey()
    material.customProgramCacheKey = () => key + '-cloud-light'
    material.onBeforeCompile = (shader) => {
      compile.call(material, shader)
      // The hotel room material invokes the shared glazing compiler first.
      if (shader.uniforms.cloudPanorama) return
      shader.uniforms.cloudPanorama = u.day
      shader.uniforms.cloudSun = u.sunDir
      shader.uniforms.cloudSeconds = u.clock
      // Shore materials already include the shared sky functions.
      const functions = shader.fragmentShader.includes('float sunlightThroughClouds(') ? '' : daylightShader
      shader.fragmentShader = `
        uniform sampler2D cloudPanorama;
        uniform vec3 cloudSun;
        uniform float cloudSeconds;
        ${functions}
        ${shader.fragmentShader.replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
          vec3 sunlitPosition=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
          float sunTransmission=sunlightThroughClouds(sunlitPosition,cloudSun,cloudPanorama,cloudSeconds);
          reflectedLight.directDiffuse*=sunTransmission;
          reflectedLight.directSpecular*=sunTransmission;`,
        )}`
    }
  }
}
