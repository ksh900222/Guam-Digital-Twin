import * as site from './layout.js'
import { sunPatch } from './light.js'
import * as T from './three.module.min.js'

// Shared water plane. Keep the pool off the beach depth atlas and out of its own mirror.
export function pools(scene, u, level) {
  const patch = sunPatch(u),
    field = { value: null }
  const fountains = { value: 1 }
  const mirror = new T.PerspectiveCamera()
  const target = new T.WebGLRenderTarget(896, 512, u.bufferFormat)
  const vp = new T.Matrix4()
  const mirrorReady = { value: 0 }
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide })
  mat.userData.pool = true
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      phase: u.clock,
      fountains,
      flux: patch.map,
      basinMap: field,
      ripples: u.norm,
      foam: u.froth,
      sunRay: u.sunDir,
      moonRay: u.moonDir,
      litMoon: u.lunar,
      duskLevel: u.evening,
      nightMode: u.night,
      trace: u.rt,
      reflection: { value: target.texture },
      mirrorVP: { value: vp },
      mirrorReady,
    })
    s.vertexShader =
      'varying vec3 point;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\npoint = (modelMatrix * vec4(position,1.)).xyz;',
      )
    s.fragmentShader =
      `
  // Elliptical footprints of submerged wall lights. The origin is
  // attached to the pool wall and the axis points towards open water.
  float poolBeam(vec2 p,vec2 origin,vec2 axis){
    vec2 dp=p-origin;
    float along=dot(dp,axis);
    float side=dot(dp,vec2(axis.y,-axis.x))/(.48+.34*max(0.,along));
    return smoothstep(-.49,.04,along)*exp(-.84*side*side-.46*along);
  }
  varying vec3 point;
  uniform float phase,fountains,duskLevel,trace,nightMode,mirrorReady;
  uniform vec3 sunRay,moonRay; uniform float litMoon;
  uniform sampler2D reflection,ripples,foam,flux,basinMap;
  uniform mat4 mirrorVP;
  ` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
  vec2 p = point.xz;
  bool koi = p.x>53.64 && p.y>=127.04;
  bool spa = distance(p,vec2(${site.spa.join(',')}))<1.72;
  vec2 drift = phase*vec2(.022,.013);
  vec2 swell = texture2D(ripples,p*.159+drift).rg + texture2D(ripples,p.yx*.315-drift).gr - 1.;
  float sprayMist=0.;
  if(koi && fountains>.5){
    vec2 jets[2]=vec2[2](${site.jets.map((v) => 'vec2(' + v.join(',') + ')').join(',')});
    for(int i=0;i<2;i++){
      vec2 delta=p-jets[i];
      float r=length(delta);
      float ring=sin(r*44.-phase*8.+swell.x)*exp(-1.8*r);
      swell+=delta/max(.01,r)*ring*1.8;
      sprayMist+=.27*abs(ring)+.39*(1.-smoothstep(.18,.7,r))*abs(swell.y);
    }
  }
  float cove=smoothstep(85.,89.,p.y)*(1.-smoothstep(110.,120.,p.y));
  float splash=3.;
  if(cove>0.){
    ${site.coveFlows
      .map(
        ([x, z, h, w, rx, rz]) => `{
      vec2 gap=p-vec2(${x + rx},${z + rz});
      gap.y-=clamp(gap.y,-${w * 0.44},${w * 0.44});
      splash=min(splash,length(gap));
    }`,
      )
      .join('\n')}
    swell*=1.+.36*cove+.51*exp(-splash*3.);
  }
  vec3 N=normalize(vec3(swell.x,spa?2.:7.4,swell.y));
  vec3 I=normalize(point-cameraPosition);
  vec3 Tdir=refract(I,N,.751);
  vec2 sizeMetres=vec2(64.,153.6);
  vec3 section=textureLod(basinMap,p/sizeMetres,0.).rgb;
  float depth=max(.12,section.g*2.);
  float path=depth/max(.17,-Tdir.y);
  float bench=0.;
  if(cove>0. && p.x<34. && p.y>100.){
    float stepPath=${site.poolDepth.step}/max(.17,-Tdir.y);
    bench=smoothstep(.3,.68,textureLod(basinMap,(p+Tdir.xz*stepPath)/sizeMetres,0.).b);
    if(bench>.0)path=mix(path,stepPath,bench);
    else if(section.b>.5)path=${site.poolDepth.lagoon}/max(.17,-Tdir.y);
  }
  vec2 hit=p+path*Tdir.xz;
  // A pale, gently sloping apron below the island seat. Trace the
  // refracted ray to the ramp, stopping short of the vertical step face.
  float apron=0.;
  if(cove>0. && p.x<34. && p.y>98. && p.y<113. && bench<1. && !spa){
    float basePath=path;
    float limit=smoothstep(98.,100.,p.y)*(1.-smoothstep(31.,34.,p.x))*(1.-smoothstep(108.,113.,p.y));
    for(int i=0;i<5;i++){
      vec2 delta=hit-vec2(29.15,108.38);
      float radius=length(delta*vec2(.834,1.163));
      apron=limit*(1.-smoothstep(5.48,6.93,radius));
      path=mix(basePath,mix(.83,${site.poolDepth.step},bench)/max(.17,-Tdir.y),apron);
      hit=p+path*Tdir.xz;
    }
    apron*=1.-bench;
  }
  // Three curved submerged steps, intersected from the top tread down.
  vec2 stair=vec2(25.7,8.32);
  float nosing=0.;
  if(distance(stair,p)<3.7){
    for(int i=1;i<=3;i++){
      float stepPath=.305*float(i)/max(.17,-Tdir.y);
      vec2 trial=p+Tdir.xz*stepPath;
      float gap=.49*float(i)+.35-distance(trial,stair);
      if(gap>0.){path=stepPath;hit=trial;nosing=.41+.47*(1.-smoothstep(.0,.09,gap));break;}
    }
  }
  // Stop the refracted ray at a tiled wall if it exits the footprint.
  float side=0.;
  if(trace>.5 && texture2D(basinMap,hit/vec2(64.,153.6)).r<.5){
     float lo=0.,hi=1.;
     for(int j=0;j<6;j++){
       float t=.5*(lo+hi);
       if(textureLod(basinMap,mix(p,hit,t)/vec2(64.,153.6),0.).r>.5)lo=t;else hi=t;
     }
     path*=hi; hit=mix(p,hit,hi);
     side=1.;
  }
  vec2 tile=mix(hit,vec2(hit.x+hit.y,-Tdir.y*path),side)*9.;
  vec2 border=abs(fract(tile)-.5);
  float tileVisibility=1.-smoothstep(.22,.84,length(fwidth(tile)));
  float seam=smoothstep(.452,.498,max(border.x,border.y))*tileVisibility;
  float grain=textureLod(foam,(floor(tile)+.5)/256.,0.).b;
  vec3 bottom=mix(vec3(.017,.385,.615),vec3(.038,.451,.47),step(p.y,65.));
  bottom=mix(bottom,vec3(.108,.335,.34),cove);
  bottom=mix(bottom,vec3(.226,.69,.638),apron);
  if(p.x>51.)bottom=vec3(.29,.63,.77);
  bottom=mix(bottom,vec3(.66,.94,.98),nosing);
  bottom*=1.+(grain-.5)*.30*tileVisibility;
  bottom=mix(bottom,bottom*.67+vec3(.086,.076,.059),seam*.73);
  bottom=mix(bottom,vec3(.72,.62,.43)*(.86+.27*grain),bench);
  float focus=texture2D(foam,hit*.146+swell*.012+drift*.39).r;
  focus+=texture2D(foam,hit.yx*.214-swell*.015-drift*.3).r;
  float link=texture2D(foam,hit*.206+swell*.019+drift*.37+.041*(focus-.63)*vec2(.55,-.41)).r;
  float sunPool=texture2D(flux,hit*.159).r;
  float floorDepth=path*abs(Tdir.y);
  float thread=smoothstep(.57,.88,link)*smoothstep(.07,.62,floorDepth);
  float edge=textureLod(basinMap,p/vec2(64.,153.6),3.6).r;
  // Use the actual direct-light term after the directional shadow lookup;
  // reflected skylight must not drive bright caustics beneath the palms.
  float directPool=smoothstep(.015,.56,reflectedLight.directDiffuse.g);
  float shade=mix(.17,1.,directPool)*(1.-.65*duskLevel);
  float caustics=mix(.14*focus*focus,.93*sunPool+.10*focus*focus,trace);
  bottom*=.76+.08*focus+directPool*(1.-duskLevel)*caustics*(1.+.31*cove);
  bottom+=vec3(.13,.21,.109)*cove*directPool*(1.-duskLevel)*smoothstep(.8,1.71,focus);
  bottom*=mix(.49,1.,edge)*(1.-.38*side);
  vec3 attenuation=exp(-path*vec3(.61,.185,.118));
  bottom=mix(vec3(.009,.21,.26),bottom,attenuation)*shade;
  bottom*=1.-.14*smoothstep(.4,1.7,path);
  // Shallow, sunlit mosaic at the beach end of this basin.
  float shallows=cove*(1.-smoothstep(24.,31.,hit.x));
  // Keep narrow ridges distinct from the diffuse light between them.
  // Scale spectral spread with the refracted path and the sun's angle.
  vec2 dispersion=.00125*path*sunRay.xz;
  vec3 ridge=vec3(sunPool);
  if(shallows>0. && trace>.5) {
    ridge.rb=vec2(textureLod(flux,hit*.159-dispersion,0.).r,textureLod(flux,hit*.159+dispersion,0.).r);
  }
  vec3 lines=smoothstep(vec3(.345),vec3(.75),ridge);
  float sunlight=directPool*(1.-duskLevel)*(1.-.8*side);
  bottom+=shallows*sunlight*mix(vec3(.46*caustics*caustics),lines,trace)*vec3(.91,1.14,.74);
  bottom+=sunlight*thread*mix(vec3(.49,.97,.71)*(.56+.66*sunPool),vec3(.82,1.04,.73)*(.55+.72*sunPool),cove);
  bottom+=apron*sunlight*vec3(.091,.156,.131)*(.52+caustics);
  if(koi) {
    bottom=vec3(.026,.044,.019)*(.61+focus*.45);
    // Trace against a shallower plane for fish moving under the lilies.
    vec2 fish=p+Tdir.xz*.18/max(.15,-Tdir.y);
    if(fountains<.5)for(int i=0;i<4;i++){
      float t=phase*.22+float(i)*1.57;
      vec2 center=vec2(54.43+.375*cos(t),131.45+2.96*sin(t));
      vec2 dir=normalize(vec2(-.375*sin(t),2.96*cos(t)));
      vec2 local=fish-center;
      vec2 q=vec2(dot(local,dir),dot(local,vec2(-dir.y,dir.x)));
      q.y+=.019*sin(phase*4.+q.x*17.+float(i))*(1.-smoothstep(-.21,.06,q.x));
      float body=1.-smoothstep(.87,1.,length(q*vec2(5.1,21.)));
      float tail=1.-smoothstep(.86,1.,length((q+vec2(.193,0.))*vec2(17.,28.)));
      bottom=mix(bottom,(i==0?vec3(.95,.68,.41):vec3(1.,.45,.024))*(.85+focus*.19),max(body,tail*.72));
    }
  }
  vec4 proj=mirrorVP*vec4(point,1.);
  vec2 uv=proj.xy/max(.001,proj.w)*.5+.5;
  float face=clamp(dot(-I,N),0.,1.);
  vec3 slopeView=mat3(viewMatrix)*vec3(N.x,0.,N.z);
  vec2 offset=vec2(.112*slopeView.x,.32*slopeView.z-.10*slopeView.y);
  vec3 sky=mix(vec3(.52,.75,.92),vec3(.91,.41,.16),duskLevel);
  if(nightMode>.001){
    sky=mix(sky,vec3(.002,.005,.013),nightMode);
    vec2 g=mod(hit+vec2(2.31,1.12),vec2(7.82,6.45))-vec2(3.91,3.225);
    float lamp=1./(1.+dot(g,g)*1.71);
    float channel=smoothstep(110.,119.,p.y)*(1.-smoothstep(134.,137.,p.y));
    float beam=poolBeam(hit,vec2(26.04,124.61),vec2(.94,-.34))
       +poolBeam(hit,vec2(32.71,121.48),vec2(-.45,.893))
       +poolBeam(hit,vec2(30.95,128.17),vec2(.28,-.96))
       +poolBeam(hit,vec2(36.65,129.15),vec2(.65,-.76))
       +poolBeam(hit,vec2(41.66,129.32),vec2(-.47,.88));
    vec3 lit=vec3(.004,.054,.176)+vec3(.022,.515,1.02)*beam;
    lit*=(.71+.24*focus+.15*grain*tileVisibility-.18*seam)*(.77+.23*edge);
    lit+=vec3(.21,.68,1.)*pow(beam,5.);
    bottom=mix(bottom,bottom*(.51+.51*focus)+vec3(.12,.77,1.02)*lamp*(.83+.10*focus)*edge*(.66+.31*focus+.26*seam),nightMode);
    bottom=mix(bottom,lit,channel*nightMode);
    // Tiny underwater points are visible from above along the overflow.
    vec2 lampGrid=(hit-vec2(22.,98.))*2.55;
    vec2 dotUV=fract(lampGrid)-.5;
    float spaEdge=1.-smoothstep(3.5,7.2,length((hit-vec2(21.,107.))*vec2(1.7,1.)));
    float led=exp(-62.*dot(dotUV,dotUV))*spaEdge*(1.-smoothstep(.29,1.2,length(fwidth(lampGrid))));
    bottom+=vec3(.4,.83,.67)*led*nightMode;
    float waterfall=1.-smoothstep(0.,13.,distance(hit,vec2(38.,44.)));
    bottom+=vec3(.003,.137,.275)*nightMode*waterfall;
  }
  vec2 reflectedUV=uv+offset;
  vec2 margin=min(reflectedUV,1.-reflectedUV);
  float mirrorWeight=mirrorReady*smoothstep(.0,.068,min(margin.x,margin.y));
  vec3 reflected=sky;
  if(mirrorWeight>0.)reflected=mix(sky,texture2D(reflection,reflectedUV).rgb,mirrorWeight);
  // Each incoming ray is counted once, including the LED strips.
  float f=.035+.953*pow(1.-face,3.58);
  float light=pow(max(0.,dot(reflect(I,N),sunRay)),580.);
  outgoingLight=vec3(sprayMist)+mix(bottom,reflected,f)+light*shade*smoothstep(-.01,.06,sunRay.y)*vec3(3.,2.6,2.);
  if(nightMode>.001){
    float shine=pow(max(0.,dot(reflect(I,N),moonRay)),832.);
    outgoingLight+=vec3(.34,.53,.92)*shine*litMoon*nightMode*smoothstep(0.,.12,moonRay.y);

  }
  float mouth=min(length((p-vec2(${site.flume.at(-1).join(',')}))*vec2(.74,1.2)),distance(p,vec2(${site.smallSlide.at(-1).join(',')})));
  vec2 falls=p-vec2(${site.waterfall.join(',')})-vec2(0.,2.21);
  falls.y+=.19*falls.x;
  falls.x-=clamp(falls.x,-1.6,1.6);
  float impact=length(falls);
  if(impact<2.8){
    vec2 uv=p*.74+swell*.055;
    vec2 froth=texture2D(foam,uv+vec2(phase*.038,-phase*.082)).rg;
    float ridge=impact+.14*swell.x+.088*froth.g;
    float pulse=.5+.5*sin(ridge*17.-phase*6.6+2.8*froth.x);
    float fan=(1.-smoothstep(.09,1.26,ridge))*(.28+.74*pow(froth.x,.67));
    float wake=smoothstep(.12,.53,ridge)*(1.-smoothstep(.42,2.4,ridge));
    float bubbles=fan+wake*pulse*(.085+.32*froth.r);
    outgoingLight=mix(outgoingLight,vec3(.78,.934,.96)*mix(.38,1.,shade),min(.96,bubbles));
  }
  mouth=min(mouth,distance(p,vec2(30.51,27.48)));
  if(mouth<2.3){
    float fan=1.-smoothstep(.24,1.32,mouth+.28*swell.x);
    float ripple=sin(mouth*20.-phase*7.+swell.x*3.)*.5+.5;
    outgoingLight+=vec3(.61,.74,.76)*(fan*smoothstep(.16,1.,focus)+.13*ripple*(1.-smoothstep(.54,2.27,mouth)));
  }
  if(splash<1.6){
    float wave=splash+.085*swell.x+.08*focus;
    float white=(1.-smoothstep(.03,.69,wave))*(.23+.48*focus);
    float ring=.09*(1.-smoothstep(.05,1.04,wave))*(.5+.5*cos(31.*wave-6.*phase));
    outgoingLight=mix(outgoingLight,vec3(.73,.92,.94)*(.45+.54*shade)*(1.-.69*nightMode),clamp(white+ring,0.,.89));
  }
  if(spa)outgoingLight+=vec3(.17,.21,.24)*smoothstep(.52,1.48,focus);
  #include <opaque_fragment>`,
      )
  }
  const volumes = []
  function fill(shape) {
    const geo = new T.ShapeGeometry(shape, 48).rotateX(-Math.PI / 2)
    const mesh = new T.Mesh(geo, mat)
    mesh.position.y = level
    mesh.layers.set(2)
    mesh.receiveShadow = true
    scene.add(mesh)
    volumes.push(new T.Box3().setFromObject(mesh))
  }
  const reflectedDeck = { value: null },
    deckVP = { value: vp }
  let last = '',
    lastUpdate = -Infinity,
    lastPhase = -Infinity
  const previousEye = new T.Vector3(),
    previousView = new T.Quaternion()
  const frustum = new T.Frustum()
  function reflect(renderer, camera) {
    mirrorReady.value = 0
    reflectedDeck.value = null
    if (camera.position.y < level || camera.position.x < 11 || !u.rt.value) return
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    if (!volumes.some((b) => frustum.intersectsBox(b))) return
    const key = [
      ...camera.matrixWorld.elements,
      camera.aspect,
      camera.fov,
      fountains.value,
      u.shadowVersion,
    ].join('/')
    // Reproject from the previous eye for small steps. The sampling matrix
    // and its corresponding colour texture must always change together.
    const now = performance.now()
    if (
      (key === last && Math.abs(u.clock.value - lastPhase) < 0.1) ||
      (now - lastUpdate < 47 &&
        previousEye.distanceToSquared(camera.position) < 0.021 &&
        previousView.angleTo(camera.quaternion) < 0.025 &&
        mirror.aspect === camera.aspect &&
        mirror.fov === camera.fov)
    ) {
      mirrorReady.value = 1
      reflectedDeck.value = target.texture
      return
    }
    last = key
    lastUpdate = now
    lastPhase = u.clock.value
    previousEye.copy(camera.position)
    previousView.copy(camera.quaternion)
    mirror.aspect = camera.aspect
    mirror.fov = camera.fov
    mirror.position.copy(camera.position)
    mirror.position.y = 2 * level - camera.position.y
    mirror.up.set(0, -1, 0)
    const look = camera.getWorldDirection(new T.Vector3())
    look.y *= -1
    mirror.lookAt(look.add(mirror.position))
    mirror.updateMatrixWorld()
    // Leave space for ripple offsets outside the visible camera frame.
    const e = mirror.projectionMatrix.copy(camera.projectionMatrix).elements
    e[0] *= 0.86
    e[5] *= 0.86
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    // Replace the near plane with the waterline (oblique clipping).
    const plane = new T.Plane(new T.Vector3(0, 1, 0), -level).applyMatrix4(mirror.matrixWorldInverse)
    const clip = new T.Vector4(...plane.normal, plane.constant)
    const q = new T.Vector4(Math.sign(clip.x), Math.sign(clip.y), 1, 1).applyMatrix4(
      mirror.projectionMatrixInverse,
    )
    clip.multiplyScalar(2 / clip.dot(q))
    e[2] = clip.x
    e[6] = clip.y
    e[10] = clip.z + 1
    e[14] = clip.w
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    vp.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    renderer.setRenderTarget(target)
    renderer.render(scene, mirror)
    renderer.setRenderTarget(null)
    mirrorReady.value = 1
    reflectedDeck.value = target.texture
  }
  return { fountains, fill, reflect, patch, field, reflectedDeck, deckVP }
}
