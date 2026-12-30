import { gardenCoords, gardenSample } from './garden-volume.js'
import * as T from './three.module.min.js'

// Screen-space contact shading. View-space reconstruction keeps the sample
// radius in metres, from small objects near the feet to distant balconies.
export function optics(renderer, scene, camera, u) {
  const bloom = new T.WebGLRenderTarget(1, 1, {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const target = new T.WebGLRenderTarget(1, 1, {
    samples: u.samples,
    ...u.bufferFormat,
    depthTexture: new T.DepthTexture(1, 1),
  })
  const ao = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const uniforms = {
    night: u.night,
    volume: u.transport,
    sunDir: u.sunDir,
    world: { value: camera.matrixWorld },
    glowMap: { value: bloom.texture },
    image: { value: target.texture },
    zMap: { value: target.depthTexture },
    dark: { value: ao.texture },
    texel: { value: new T.Vector2() },
    lens: { value: new T.Vector2() },
    nf: { value: new T.Vector2(camera.near, camera.far) },
  }
  const passCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const base = `
 uniform sampler2D image,zMap,dark;
 uniform vec2 texel,lens,nf; uniform float night;
 varying vec2 st;
 // A half-size texel at normalized UV sits right on a full-size texel
 // boundary for even resolutions. Derive all taps in integer pixels, then
 // reconstruct the ray at the centre of the *same* texel as its depth.
 ivec2 inBounds(ivec2 p){
   return clamp(p,ivec2(0),textureSize(zMap,0)-ivec2(1));
 }
 ivec2 fullPixel(ivec2 halfPixel){
   return inBounds(2*halfPixel+ivec2(1));
 }
 float viewDepth(ivec2 p){
   float d=texelFetch(zMap,p,0).r;
   return nf.x*nf.y/(nf.x+(1.-d)*(nf.y-nf.x));
 }
 vec3 positionAt(ivec2 pixel){
   ivec2 p=inBounds(pixel);
   vec2 uv=(vec2(p)+.5)*texel;
   return vec3((uv*2.-1.)*lens,-1.)*viewDepth(p);
 }
 float random(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 `
  const quad = (code) =>
    new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms,
        depthTest: false,
        depthWrite: false,
        vertexShader: 'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: base + code,
      }),
    )
  const bright = quad(`
 void main(){
    vec3 sum=vec3(0.);
    for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2){
      vec3 c=texture2D(image,st+vec2(i,j)*texel).rgb;
      float peak=max(max(c.r,c.g),c.b);
      sum+=clamp(c,0.,5.)*smoothstep(mix(.82,.33,night),1.2,peak);
    }
    gl_FragColor=vec4(sum*.05,1.);
 }`)
  const shadow = quad(`
 uniform highp sampler3D volume;
 ${gardenCoords}
 uniform mat4 world;
 uniform vec3 sunDir;
 void main(){
   ivec2 pixel=fullPixel(ivec2(gl_FragCoord.xy));
   vec3 P=positionAt(pixel);
   vec3 a=positionAt(pixel+ivec2(1,0))-P,b=P-positionAt(pixel-ivec2(1,0));
   vec3 c=positionAt(pixel+ivec2(0,1))-P,d=P-positionAt(pixel-ivec2(0,1));
   vec3 dx=dot(a,a)>0. && (dot(b,b)==0. || abs(a.z)<abs(b.z))?a:b;
   vec3 dy=dot(c,c)>0. && (dot(d,d)==0. || abs(c.z)<abs(d.z))?c:d;
   vec3 N=normalize(cross(dx,dy));
   float R=clamp(-P.z*.087,.26,6.);
   float phase=6.28318*random(gl_FragCoord.xy);
   float occlusion=0.;
   if(P.z > -430.){
     for(int j=0;j<16;j++){
       float k=(float(j)+1.)/16.;
       float angle=phase+float(j)*2.4;
       vec2 delta=(R*k*k/(-2.*P.z*lens*texel)+1.6)*vec2(cos(angle),sin(angle));
       vec3 v=positionAt(pixel+ivec2(round(delta)))-P;
       float dist=length(v);
       occlusion+=max(dot(v,N)/max(dist,.0002)-.085,0.)*(1.-smoothstep(R*.16,R,dist));
     }
   }
   // Integrate scattered radiance up to the first surface, not behind it.
   vec3 dir=normalize(mat3(world)*P);
   float dt=min(46.,length(P))*.1;
   vec3 mist=vec3(0.);
   vec3 size=vec3(80.,184.,16.);
   // A camera higher than the volume plus the full 46 m ray cannot
   // reach illuminated mist. Keep the same sample count inside it.
   if(world[3].y>61.){
     gl_FragColor=vec4(clamp(1.-occlusion*.149,.28,1.),0.,0.,0.);
     return;
   }
   float forward=pow(max(dot(dir,normalize(sunDir)),0.),9.);
   for(int i=0;i<10;i++){
     vec3 site=(world[3].xyz+dir*dt*(float(i)+phase*.15915)).xzy+vec3(8.,16.,1.);
     vec3 border=min(site,size-site);
     float inside=smoothstep(0.,2.,min(border.x,min(border.y,border.z)));
     vec4 v=texture(volume,${gardenSample('site/size')});
     mist+=inside*dt*mix(vec3(1.,.875,.68)*v.r*v.r*(.000063+.0019*forward),
       vec3(1.,.59,.27)*.0024*v.a*v.a*v.a,night);
   }
   gl_FragColor=vec4(clamp(1.-occlusion*.149,.28,1.),sqrt(mist*4.));
 }`)
  const grade = quad(`
 uniform sampler2D glowMap;
 void main(){
   ivec2 pixel=ivec2(gl_FragCoord.xy);
   float z=viewDepth(pixel);
   vec4 amount=vec4(0.);float weight=0.;
   for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
     ivec2 tap=clamp(pixel/2+ivec2(i,j),ivec2(0),textureSize(dark,0)-ivec2(1));
     ivec2 p=fullPixel(tap);
     vec2 dp=vec2(p-pixel);
     float w=exp(-.21*dot(dp,dp))/(1.+abs(viewDepth(p)-z)*55./z);
     amount+=texelFetch(dark,tap,0)*w;
     weight+=w;
   }
   vec4 transfer=amount/weight;
   vec3 c=max(texture2D(image,st).rgb,vec3(0.))*mix(1.,transfer.r,smoothstep(.9,4.,z));
   c+=.25*transfer.gba*transfer.gba;
   vec3 bloom=mix(textureLod(glowMap,st,1.1).rgb,textureLod(glowMap,st,2.8).rgb,.44);
   c+=bloom*mix(.145,.41,night);
   c*=1.044-.37*dot(st-.5,st-.5);
   c=pow(c,vec3(1.04,1.036,1.028));
   // Rolloff above middle grey with a long shoulder for lights and reflections.
   c=min(c,.6)+.4*(1.-exp(-2.5*max(c-.6,0.)));
   c=mix(c,vec3(dot(c,vec3(.22,.69,.09))),.036);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   gl_FragColor.rgb+=(random(gl_FragCoord.xy)-.5)*.012;
 }`)
  return (world = scene) => {
    const { width: w, height: h } = renderer.domElement
    target.setSize(w, h)
    ao.setSize(Math.ceil(w / 2), Math.ceil(h / 2))
    uniforms.texel.value.set(1 / w, 1 / h)
    uniforms.lens.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5])
    renderer.setRenderTarget(target)
    renderer.render(world, camera)
    renderer.setRenderTarget(ao)
    renderer.render(shadow, passCamera)
    bloom.setSize(Math.ceil(w / 4), Math.ceil(h / 4))
    renderer.setRenderTarget(bloom)
    renderer.render(bright, passCamera)
    renderer.setRenderTarget(null)
    renderer.render(grade, passCamera)
  }
}
