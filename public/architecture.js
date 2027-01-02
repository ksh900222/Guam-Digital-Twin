import * as T from './three.module.min.js'
import { hotelSites, thaniJoint } from './hotel-sites.js'
import { glazing } from './glazing.js'

// Coordinates in each building's frame. Its balcony elevation faces +Z.
// Window rays are transformed to the local space of each pane so the reveal,
// sliding frames and room behind the glass move relative to each other.
function surfaces(u) {
  const stucco = new T.MeshLambertMaterial()
  stucco.onBeforeCompile = (s) => {
    s.uniforms.coatNoise = u.wet
    s.vertexShader =
      'varying vec3 wc;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    wc=(instanceMatrix*vec4(position,1.)).xyz;`,
      )
    s.fragmentShader =
      'varying vec3 wc; uniform sampler2D coatNoise;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    vec2 wall=vec2(wc.z+wc.x*.79,wc.y);
    float stains=texture2D(coatNoise,wall*vec2(.09,.037)).r;
    float grit=texture2D(coatNoise,wall*.87).r;
    diffuseColor.rgb*=clamp(.99+(grit-.41)*.37+(stains-.41)*.68,.81,1.12);
    // Pale render on the towers, with diffuse bounce from the bay.
    float pale=smoothstep(.48,.85,diffuseColor.b);
    float seaFacing=max(0.,-inverseTransformDirection(normalize(vNormal),viewMatrix).x);
    diffuseColor.rgb*=1.+.43*pale*seaFacing*smoothstep(6.,15.,wc.y);
   `,
      )
  }
  function pane(type) {
    const m = new T.MeshPhongMaterial({ shininess: 120, specular: 0x879fbb, side: T.FrontSide })
    if (type === 'lobby') m.userData.finish = 'window'
    m.customProgramCacheKey = () => type
    m.onBeforeCompile = (s) => {
      glazing(s, u)
      const vary = 'varying vec3 roomRay; varying float variant; varying vec2 st,paneSize;\n'
      s.vertexShader =
        vary +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      vec3 wp=(instanceMatrix*vec4(position,1.)).xyz;
      vec3 incoming=isOrthographic?-vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z):wp-cameraPosition;
      vec3 axisX=instanceMatrix[0].xyz,axisY=instanceMatrix[1].xyz;
      paneSize=vec2(length(axisX),length(axisY));
      roomRay=vec3(dot(incoming,axisX)/paneSize.x,dot(incoming,axisY)/paneSize.y,
        -dot(incoming,normalize(instanceMatrix[2].xyz)));
      variant=fract(sin(dot(instanceMatrix[3].xyz,vec3(.872,81.23,21.09)))*3166.234);
      st=uv;
    `,
        )
      s.fragmentShader =
        vary +
        `
      const int style=${type === 'door' ? 0 : type === 'bay' ? 1 : 2};
      ` +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
      vec3 V=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
      vec3 R=inverseTransformDirection(reflect(-V,normal),viewMatrix);
      // Glass flex is confined to a few milliradians per panel. Keep the
      // horizon continuous across the large panes above the restaurant.
      vec2 origin=(st-.5)*paneSize;
      float panels=style==2?max(1.,floor(paneSize.x/2.+.5)):1.;
      float lite=floor(st.x*panels);
      vec2 bow=vec2(fract(st.x*panels),st.y)-.5;
      float sheet=fract(variant*7.1+lite*.618);
      R=normalize(R+vec3(-R.z,0.,R.x)*(.014*bow.x+.012*(sheet-.5))+
          vec3(0.,.016*bow.y+.009*(variant-.5),0.));
      float lod=clamp(log2(1.+length(fwidth(R))*255.),.8,4.);
      vec3 reflected=facadeLight(R,lod);
      float fresnel=glassWeight(dot(V,normal),style==2?.37:(style==1?.245:.185));
      // Trace from the opening in metres so wide doors and narrow bay
      // windows reveal consistent parallax and different parts of a room.
      vec2 ray=roomRay.xy/max(roomRay.z,.02);
      vec2 halfRoom=paneSize*.5+vec2(style==2?1.6:.67,0.);
      vec2 roomLow=-halfRoom-vec2(0.,style==1?.72:.04);
      vec2 roomHigh=halfRoom+vec2(0.,style==2?.51:.33);
      vec2 raySign=mix(vec2(-1.),vec2(1.),step(vec2(0.),ray));
      vec2 wallDistance=(mix(roomLow,roomHigh,step(vec2(0.),ray))-origin)/(raySign*max(abs(ray),.0001));
      float maxDepth=style==2?7.7:mix(3.35,5.6,variant);
      float depth=min(maxDepth,min(wallDistance.x,wallDistance.y));
      vec2 hit=origin+ray*depth;
      float horizontal=step(wallDistance.y,min(maxDepth,wallDistance.x));
      float ceiling=horizontal*step(0.,ray.y);
      float floor=horizontal-ceiling;
      vec3 paint=mix(vec3(.36,.29,.22),vec3(.56,.57,.52),fract(variant*5.37));
      vec3 surface=mix(paint,vec3(.21,.139,.086),floor);
      surface=mix(surface,vec3(.62,.55,.43),ceiling);
      float roomDay=.126*exp(-depth*.57)*(1.-.98*skyDark);
      float occupied=style==2?mix(.67,1.,variant):smoothstep(.43,.56,variant);
      float on=occupied*smoothstep(.21,.97,duskLevel)*mix(.38,.98,fract(variant*7.13));
      vec3 lampTint=mix(vec3(1.,.54,.25),vec3(1.,.83,.63),fract(variant*17.7));
      float lampDepth=style==2?2.25:1.52+variant*.46;
      float lampX=style==2?mod(hit.x+1.08,2.16)-1.08:(variant-.5)*.53+hit.x;
      float fromLamp=length(vec2(lampX,depth-lampDepth));
      float fixture=ceiling*(1.-smoothstep(.048,.12+fwidth(fromLamp),fromLamp));
      float bounce=.108+.78/(1.+fromLamp*fromLamp*.82+pow(max(0.,roomHigh.y-hit.y),2.)*.45);
      float indirect=on*bounce*(style==2?3.9:3.2);
      vec3 room=surface*(roomDay+lampTint*indirect)+lampTint*on*fixture*2.3;

      if(style!=2){
        // Draw sheers and heavier drapes at distinct depths. Evaluate the
        // fabric at the ray intersection, so it slides behind the real frames.
        float curtainDepth=.18+.18*variant;
        float fabricX=(origin.x+ray.x*curtainDepth)/paneSize.x+.5;
        float opening=fract(variant*13.4);
        float left=.065+.49*opening*opening;
        float right=.07+.48*pow(fract(variant*8.9),2.);
        float curtainEdge=min(fabricX-left,1.-right-fabricX);
        float px=max(.003,fwidth(fabricX));
        float curtain=1.-smoothstep(-px,px,curtainEdge);
        float sheer=1.-smoothstep(-px,px,curtainEdge-.075-.16*fract(variant*9.8));
        float frequency=paneSize.x*mix(28.,38.,sheet);
        float fold=fabricX*frequency+.45*sin(fabricX*frequency*.43+variant);
        float folds=1.+(.19*cos(fold)+.052*sin(fold*2.))*(1.-smoothstep(.47,2.55,px*frequency));
        float curtainY=st.y+ray.y*curtainDepth/paneSize.y;
        float pelmet=1.-.61*smoothstep(.75,1.09,curtainY);
        vec3 fabric=mix(vec3(.43,.37,.31),vec3(.92,.885,.83),fract(variant*19.3));
        float exposure=(style==1?.48:.32)*(.62+.59*sheet)*(1.-skyDark)*(1.-.67*duskLevel);
        vec3 backlit=lampTint*on*(.58+.26*(1.-curtain));
        vec3 drape=fabric*folds*pelmet*(vec3(.86,.95,1.)*exposure+backlit);
        room=mix(room,drape,(.32*sheer+.68*curtain)*smoothstep(curtainDepth-.07,curtainDepth+.03,depth));
      }
      vec2 margin=min(st,1.-st)*paneSize;
      float border=min(margin.x,margin.y);
      float reveal=smoothstep(0.,.074,border);
      // The recessed slider reflects its own balcony ceiling above the
      // sightline to the slab edge. Bay and lobby glass are flush.
      if(style==0){
        float topGap=(1.-st.y)*paneSize.y+.25;
        float overhang=smoothstep(-.15,.13,ray.y*1.76-topGap);
        reflected=mix(reflected,vec3(.087,.105,.139)*(1.-.92*skyDark),overhang*.87);
      }
      vec3 glazing=mix(room*vec3(.77,.91,1.),reflected,fresnel);
      glazing+=vec3(.006,.018,.038)*(1.-.95*skyDark);
      float bevel=(1.-smoothstep(.005,.033+fwidth(border),border))*reveal;
      glazing+=bevel*vec3(.19,.24,.31)*(1.-.93*skyDark);
      outgoingLight=(glazing+.23*reflectedLight.directSpecular)*(.52+.48*reveal);
      #include <opaque_fragment>`,
        )
    }
    return m
  }
  return { stucco, door: pane('door'), bay: pane('bay'), lobby: pane('lobby') }
}

export function architecture({ tower, put, block, pole, ball, frame, matte, flush }, scene, u) {
  const { stucco, door, bay, lobby } = surfaces(u)
  const fixture = new T.MeshBasicMaterial()
  fixture.onBeforeCompile = (s) => {
    s.uniforms.lit = u.evening
    s.fragmentShader =
      'uniform float lit;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    outgoingLight=mix(outgoingLight,vec3(1.35,.81,.29),lit);
    #include <opaque_fragment>`,
      )
  }
  const { PI, sin, cos } = Math
  const bronze = 0x443832,
    graphite = 0x222830,
    metal = 0x887158,
    cream = 0xf2e6ca
  const slab = (x, y, z, w, h, d, c, a = 0) => block(x, y, z, w, h, d, c, a, stucco)
  const panel = new T.PlaneGeometry()
  const pane = (x, y, z, w, h, m, a = 0) => put(panel, x, y, z, w, h, 1, 0xffffff, a, m)
  const face = (x, z, angle) => {
    return (i = 0, j = 0, rot = 0) =>
      frame(x + i * cos(angle) + j * sin(angle), 0, z - i * sin(angle) + j * cos(angle), angle + rot)
  }
  function window(x, y, z, w, h, material = door, n = 2, trim = graphite) {
    block(x, y, z, w + 0.12, h + 0.12, 0.115, trim)
    pane(x, y, z + 0.061, w, h, material)
    for (let j = 1; j < n; j++) block(x + w * (j / n - 0.5), y, z + 0.084, 0.063, h, 0.06, trim)
    block(x, y - h * 0.5 - 0.054, z + 0.043, w + 0.2, 0.08, 0.24, metal)
  }
  // Tinted safety panes with thin mullions, top rail and a bottom shoe.
  const balustrade = new T.MeshPhongMaterial({
    color: 0x6d9fbe,
    transparent: true,
    opacity: 0.49,
    side: T.DoubleSide,
    depthWrite: false,
    shininess: 91,
    specular: 0xaabbcb,
  })
  balustrade.forceSinglePass = true
  balustrade.onBeforeCompile = (s) => {
    glazing(s, u)
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 V=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
      vec3 R=inverseTransformDirection(reflect(-V,normal),viewMatrix);
      float weight=glassWeight(dot(V,normal),.17);
      vec3 film=vec3(.039,.113,.179)*(1.-.94*skyDark);
      // Straight alpha combines the reflected sky and tinted laminate
      // with the shutter, furniture and mullions already behind the rail.
      diffuseColor.a=weight+.22*(1.-weight);
      outgoingLight=(facadeLight(R,1.9)*weight+.22*(1.-weight)*film
          +.16*reflectedLight.directSpecular)/diffuseColor.a;
      #include <opaque_fragment>`,
    )
  }
  function rail(x, y, z, w, angle, divisions = 3, height = 1.04, colour = graphite) {
    put(panel, x, y + height * 0.51, z, w, height - 0.14, 1, 0xffffff, angle, balustrade)
    block(x, y + height, z, w + 0.04, 0.061, 0.074, colour, angle)
    block(x, y + 0.098, z, w, 0.049, 0.054, colour, angle)
    for (let k = 0; k <= divisions; k++) {
      const a = w * (k / divisions - 0.5)
      block(x + cos(angle) * a, y + height * 0.5, z - sin(angle) * a, 0.043, height, 0.05, colour, angle)
    }
  }
  function edges(points, y, colour) {
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [X, Z] = points[i]
      const len = Math.hypot(X - x, Z - z)
      rail(
        (x + X) / 2,
        y,
        (z + Z) / 2,
        len,
        Math.atan2(z - Z, X - x),
        Math.max(1, Math.round(len / 1.35)),
        1.035,
        colour,
      )
    }
  }
  const forms = new Map()
  function balcony(outline, x, y, z, c) {
    if (!forms.has(outline)) {
      const s = new T.Shape(outline.map(([a, b]) => new T.Vector2(a, -b)))
      s.closePath()
      const g = new T.ExtrudeGeometry(s, {
        depth: 0.21,
        bevelSegments: 1,
        bevelSize: 0.019,
        bevelThickness: 0.016,
      })
      g.rotateX(-PI / 2)
      forms.set(outline, g)
    }
    put(forms.get(outline), x, y - 0.21, z, 1, 1, 1, c, 0, stucco)
  }
  function chair(x, y, z, turn) {
    block(x, y + 0.4, z, 0.48, 0.075, 0.46, 0x957655, turn)
    block(x + 0.2 * sin(turn), y + 0.65, z + 0.2 * cos(turn), 0.49, 0.51, 0.071, 0x5c4537, turn, matte, 0.11)
    for (const dx of [-0.184, 0.184])
      block(x + dx * cos(turn), y + 0.2, z - dx * sin(turn), 0.041, 0.42, 0.37, 0x463d33, turn)
  }
  function furniture(a, y, z, index) {
    if (index % 9 === 2) return
    chair(a - 0.84, y, z, 0.28)
    if (index % 4 !== 1) chair(a + 0.86, y, z - 0.04, -0.32)
    put(pole, a, y + 0.52, z, 0.31, 0.049, 0.31, 0xb6a28a)
    put(pole, a, y + 0.25, z, 0.044, 0.5, 0.044, bronze)
  }
  function penthouse(x, y, z, width, depth, wall) {
    slab(x, y + 1.5, z, width, 3, depth, wall)
    slab(x, y + 3.06, z, width + 0.43, 0.16, depth + 0.41, 0xd0c8b8)
    for (const dx of [-width * 0.36, width * 0.36]) {
      for (let i = 0; i < 8; i++)
        block(x + dx, y + 0.52 + 0.252 * i, z + depth / 2 + 0.03, 2.8, 0.18, 0.12, 0x606064)
    }
    for (let i = 0; i < 4; i++)
      block(x - width * 0.21 + i * 2.5, y + 3.36, z + 0.44, 1.65, 0.57, 1.35, 0x8c8d8d)
  }
  function podium(width, stories, h, offset, step, finish, opening, rearNotch, end = Infinity) {
    const tot = stories * h + 2.15
    // The service facade follows the diagonal G driveway. Cut the solid
    // and both roof courses on the same plane, preserving the pool side.
    const edge=t=>rearNotch ? rearNotch[0]+t*rearNotch[1] : -Infinity
    function course(x,y,z,w,H,d,c){
      if(!rearNotch)return slab(x,y,z,w,H,d,c)
      const left=x-w/2, back=z-d/2, front=z+d/2
      let right = Math.min(end, x + w/2)
      if (left >= right) return
      // A shallow rear wing can end where the driveway plane leaves its front.
      if(edge(left)>=front)return
      if(edge(right)>front)right=(front-rearNotch[0])/rearNotch[1]
      const corners=[[left,Math.max(back,edge(left))]]
      if (edge(left)<back && edge(right)>back)
        corners.push([(back-rearNotch[0])/rearNotch[1],back])
      corners.push([right,Math.max(back,edge(right))])
      if(front-Math.max(back,edge(right))>1e-6)corners.push([right,front])
      corners.push([left,front])
      // Cut geometry is placed vertex by vertex. Short sides follow the
      // survey seams like the split boxes of the hall it adjoins.
      const outline=corners.flatMap(([a,b],i)=>{
        const [c,e]=corners[(i+1)%corners.length], n=Math.max(1,Math.ceil(Math.hypot(c-a,e-b)/2))
        return Array.from({length:n},(_,j)=>new T.Vector2(a+(c-a)*j/n,b+(e-b)*j/n))
      })
      const bevel=new T.Shape(outline)
      const cut=new T.ExtrudeGeometry(bevel,{depth:H,bevelEnabled:false})
      cut.rotateX(PI/2)
      put(cut,0,y+H/2,0,1,1,1,c,0,stucco)
    }
    // Leave an open bay for the walkable interior, retaining the roof and end bays.
    function band(y, z, w, height, depth, color) {
      if (!opening) return course(0, y, z, w, height, depth, color)
      for (const [lo, hi] of [
        [-w / 2, opening[0]],
        [opening[1], w / 2],
      ])
        if (hi > lo) course((lo + hi) / 2, y, z, hi - lo, height, depth, color)
    }
    const hall = stories === 2 && offset === 1
    // Terrace view 03:28. Keep the pool glazing on its datum, but step
    // the service roof back from the planted edge facing the taxi court.
    const setback = hall ? 7.6 : 0
    band(tot * .5, offset - 10 + setback/2, width, tot, 19.85-setback, 0x433d37)
    if(hall){
      band(3.23,-15.12,width,6.46,7.61,0x987c63)
      band(6.46,-15.12,width,.23,7.64,0xbcaf99)
      band(6.65,-18.84,width,.29,.18,0xc1a483)
      band(6.61,-15.12,width,.08,7.18,0x58653e)
    }
    for (let j = 0; j < stories; j++) {
      let y = 2.15 + h * j
      band(y, offset - 0.75, width + 1.4, 0.47, 3.6, finish)
      band(y + 0.36, offset + 0.22, width + 0.1, 0.33, 0.62, bronze)
      for (let i = -width * 0.5 + step * 0.5; i < width * 0.5; i += step) {
        if (opening && i + step / 2 > opening[0] && i - step / 2 < opening[1]) continue
        // Do not leave freestanding windows or posts in the garden when
        // the diagonal cut has already removed their entire backing bay.
        if (i + step/2 > end || edge(i+step/2) >= offset) continue
        window(i, y + h * 0.53, offset, step - 0.05, h - 0.85, lobby, 3, bronze)
        block(i - step * 0.5, y + h * 0.52, offset + 0.18, 0.22, h, 0.48, finish)
        block(i, y + h - 0.34, offset + 0.31, step * 0.95, 0.072, 0.077, 0x977e4a, 0, fixture)
        block(i, y + h * 0.74, offset + 0.112, step, 0.064, 0.091, graphite)
      }
    }
    // The double-height hall replaces the north end of the roof slab.
    // In the terrace frame local X advances along world Z from 25.4.
    // The high bay must clear the full curved reveal, not just the bar.
    const gap = hall ? 31.8 : 0
    // The north arcade cuts into the angled podium, including its roof.
    const arcade = offset === 22
    if (arcade) {
      band(tot,offset-9,width+3,.61,22,finish)
      band(tot+.41,offset-9,width+3.45,.16,22.34,bronze)
      // The fitted North stair and reception return use the central
      // bays. Keep the roof behind the cut and a base below both floors.
      slab(.15,3.26,12,58.1,6.52,19.85,0x433d37)
      slab(-13.06,tot,2.85,31.68,.61,1.70,finish)
      slab(-13.06,tot,5.97,31.68,.61,4.54,finish)
    } else {
    course(gap / 2, tot, offset - 9 + setback/2, width + 3 - gap, 0.61, 22-setback, finish)
    course(gap / 2, tot + 0.41, offset - 9 + setback/2, width + 3.45 - gap, 0.16, 22.34-setback, hall ? 0x96968c : bronze)
    }
    if (hall) {
      const start=-(width+3)/2, center=start+gap/2
      slab(center,17.14,-8,gap,.57,22,finish)
      slab(center,14.58,-18.86,gap,5.25,.21,finish)
      slab(center,16.81,2.86,gap,.79,.21,finish)
      for(const x of [start+.08,start+gap-.11])slab(x,14.58,-8,.21,5.25,22,finish)
      // Planted border and servicing strips visible from both hotel roofs.
      for (let j = 0; j < 7; j++) {
        const x = (j - 3) * 8.7
        if (x-4.28 < start+gap || x+4.28 > end) continue
        // Keep roof planting and plant units behind the angled G facade.
        if (edge(x+4.28) > -8.84) continue
        const unit=Math.max(-10.11,edge(x+3.95)+1.8)
        slab(x, tot + 0.506, -5.71, 8.56, 0.046, 6.25, 0x607343)
        for (const k of [-1, 1]) {
          block(x + 2.08 * k, tot + 0.89, unit, 3.73, 0.78, 3.16, 0xd1cfc2)
          put(pole, x + 2.08 * k, tot + 1.29, unit,1.26, 0.05, 1.26, 0x626563)
        }
      }
      for (const z of [-12.05, -8.39]) {
        const left=gap/2-(width+.2-gap)/2
        const right=Math.min(end,left+width+.2-gap,rearNotch ? (z-.2-rearNotch[0])/rearNotch[1] : Infinity)
        if(right>left) block((left+right)/2, tot + 0.62, z, right-left, 0.23, 0.28, 0xd2cdc1)
      }
    }
    // The same cut bounds the roof guards and boxes of foliage.
    const leftEnd=gap-width/2
    const rightEnd=Math.min(end, rearNotch ? Math.min(width/2,(offset+1-rearNotch[0])/rearNotch[1]) : width/2)
    if (!arcade && rightEnd>leftEnd)
      rail((leftEnd+rightEnd)/2, tot + 0.5, offset + 1, rightEnd-leftEnd, 0, Math.ceil(width / 1.54), 1.2)
    for (let i = -width * 0.5 + 2 + gap; i < width * 0.5 - 1; i += 4.4) {
      if(i+1.95 > end || (arcade && i>-20) || edge(i+1.95)>offset-.2)continue
      block(i, tot + 0.86, offset - 0.2, 3.9, 0.67, 1.3, 0x665247)
      for (let n = -2; n < 3; n++)
        put(
          ball,
          i + 0.69 * n,
          tot + 1.18,
          offset - 0.17,
          0.64,
          0.41 + 0.13 * cos(i + n),
          0.53,
          n % 2 ? 0x3b5320 : 0x496624,
        )
    }
  }
  // Dusit Beach. The sea-facing end has four chamfered bays. Along the
  // long wing each suite pairs an angled picture window with a recess.
  function beach() {
    const pose = face(...hotelSites.beach)
    const plinth = face(76, -42, .192)
    const sand = 0xe5ccaa,
      light = 0xfff6e9,
      edge = 0xf4e1c5
    const base = 12.2,
      h = 3.29,
      stories = 18,
      H = base + stories * h
    const width = 86,
      depth = 22
    pose()
    // The rotated tower meets the orthogonal North atrium here. Set the
    // podium back to the rear of the shops up to the top of their roof.
    const cap=base+h, cutL=2.79, cutR=31.71
    slab(0,(H+cap)/2,0,width,H-cap,depth,sand)
    // The indoor plate has its own fixed stair, lift and retail bays.
    // Only the structure above the transfer floor uses the roof axis.
    slab(0,cap-.22,0,width+.38,.44,depth+.28,light)
    tower(false)
    plinth()
    slab(0,cap/2,-4.65,width,cap,depth-9.3,sand)
    for(const [a,b] of [[-width/2,cutL],[cutR,width/2]])
      slab((a+b)/2,cap/2,6.35,b-a,cap,9.3,sand)
    slab((cutL+cutR)/2,2.91,6.35,cutR-cutL,5.82,9.3,sand)
    tower(true)
    pose()
    slab(0, H + 0.46, 0, width + 0.25, 0.92, depth + 0.26, light)
    slab(0, H + 1, 0, width + 0.42, 0.14, depth + 0.39, edge)
    penthouse(6, H + 0.94, -3, 38, 9.5, sand)
    tower(false)
    plinth()
    // The angled podium returns behind the street passage.
    podium(89, 2, 4.68, 22, 4.45, 0xbe936a, [-28.9,46.3])
    slab(38.3,5.755,9.05,12.4,11.51,13.9,0x433d37)
    // Only the foundation continues underneath the third vehicle lane.
    // The occupied upper shop floor is drawn by the street gallery.
    slab(38.3,1.99,18.995,12.4,3.98,5.99,0x433d37)
    slab(38.3,11.51,13,12.4,.61,22,light)
    // Join the skew podium to the orthogonal public wings. Keep the
    // exterior cap separate from the indoor ceiling and its light field.
    frame(0,0,0)
    slab(63.9,8.73,-27.93,36.2,5.46,11.04,sand)
    slab(63.9,11.49,-19.23,36.38,1.01,28.64,edge)
    slab(63.9,12.03,-19.23,36.54,.12,28.78,0xbca385)
    slab(45.77,11.97,-19.23,.18,.83,28.86,light)
    slab(63.9,12.15,-4.92,36.36,.39,.19,light)
    slab(91.53,15.54,-26.125,19.29,.27,29.76,0xcab295)
    for(const x of [82,101.05])slab(x,15.75,-26.125,.18,.46,29.76,light)
    for(const z of [-40.90,-11.35])slab(91.53,15.75,z,19.2,.46,.17,light)
    // Extend the podium only under the lounge at the inland stair head.
    // A walkable lower passage continues below the solid landing.
    for (const [a,b] of [[-40.77,-31.18],[-26.82,-20.39]])
      slab(104.3,7.25,(a+b)/2,6.5,7.54,b-a,sand)
    slab(104.3,5.13,-29,6.5,3.30,4.36,sand)
    slab(104.3,15.54,-30.58,6.5,.27,20.68,0xcab295)
    slab(107.54,15.75,-30.58,.18,.46,20.68,light)
    for(const z of [-40.90,-20.28])slab(104.3,15.75,z,6.5,.46,.17,light)
    // End wall turned toward the bay.
    tower(true)
    pose(-43, 0, -PI / 2)
    const end = [
      [-2.51, 0],
      [-2.51, 1.14],
      [-1.78, 1.99],
      [1.71, 1.99],
      [2.51, 1.14],
      [2.51, 0],
    ]
    for (let i = 0; i < 4; i++) {
      const a = (i - 1.5) * 5.27
      slab(a - 2.6, (base + H) / 2, 0.34, 0.27, H - base, 1.22, light)
      for (let j = 0; j < stories; j++) {
        let y = base + h * j
        if ((i === 1 || i === 2) && j >= stories - 2) continue
        balcony(end, a, y, 0, light)
        block(a, y + 2.966, 0.73, 4.98, 0.21, 1.35, 0x907357)
        block(a, y + 0.092, 0.165, 4.86, 0.17, 0.29, 0x725137)
        window(a, y + 1.42, 0.078, 4.62, 2.62, door, 3)
        edges(
          end.slice(1, -1).map(([x, z]) => [a + x, z - 0.055]),
          y,
          bronze,
        )
        for (const sign of [-1, 1]) rail(a + sign * 2.47, y, 0.62, 1.13, PI / 2, 1, 1.05, bronze)
        furniture(a, y, 0.99, j + i * 7)
      }
    }
    slab(0.025, H - 2.81, 1.06, 10.46, 7.12, 2.23, sand)
    window(0.025, H - 3.04, 2.22, 10.08, 5.87, bay, 8, bronze)
    block(0, H - 3.06, 2.34, 10.23, 0.105, 0.08, bronze)
    slab(0.025, H + 0.68, 1.13, 10.75, 0.98, 2.46, light)
    tower(false)
    plinth(-43,0,-PI/2)
    slab(0, 6.1, 1.11, 22.86, 12.1, 2.65, 0x5e4d3f)
    for (let i = 0; i < 4; i++) window(12.74 + 2.54 * i, 6.26, 1.57, 2.38, 9.89, lobby, 2)
    for (let j = 0; j < 2; j++) {
      window(0, 4.34 + 4.8 * j, 2.51, 22.18, 4.51, lobby, 14)
      slab(0, 6.68 + 4.8 * j, 2.46, 23.5, 0.36, 1.74, sand)
    }
    tower(true)
    // Turned bay geometry. Solid cheek extends to the angled glass.
    pose()
    const unit = 4.41,
      left = -36.9
    const wing = [
      [-1.44, 0],
      [-1.44, 2.09],
      [-0.72, 2.03],
      [1.44, 1.14],
      [1.44, 0],
    ]
    for (let j = 0; j < stories; j++) {
      const y = base + j * h
      for (const dx of [-41.56, -38.92])
        window(dx, y + 1.69, 11.066, j > 15 ? 2.25 : 1.18, 1.85, bay, j > 15 ? 2 : 1, bronze)
      if (j % 3 === 0) block(-40, y, 11.064, 6.03, 0.065, 0.077, 0x956f50)
    }
    for (let i = 0; i < 18; i++) {
      let a = left + i * unit,
        mid = a + 1.44
      // Above the North atrium the rotated tower is in world metres.
      // Include the angled cheek of the first bay over Applewoods.
      // The orthogonal gallery owns the full depth below the transfer.
      const start = a + unit > -6.3 && a < cutR ? cap : base
      slab(a + 2.94, (H + start) * 0.5, 11.55, 0.21, H - start, 1.32, sand)
      slab(a + 4.29, (H + start) * 0.5, 11.95, 0.22, H - start, 2.21, sand)
      for (let j = 0; j < stories; j++) {
        const y = base + j * h
        if (y < start) continue
        if (j >= stories - 2 && (i === 8 || i === 9 || i === 10)) continue
        balcony(wing, mid, y, 11, light)
        // The oblique bay has a projecting pale nosing and a dark drip
        // joint. Its diagonal meets the rail posts on the same chord.
        slab(a + 1.795, y - 0.122, 12.594, 2.292, 0.163, 0.069, light, 0.391)
        block(a + 1.79, y - 0.211, 12.555, 2.28, 0.041, 0.061, 0x6b5443, 0.391)
        block(mid, y + 2.96, 11.59, 2.87, 0.23, 1.14, 0x7a5e48)
        block(mid, y + 0.108, 11.23, 2.77, 0.205, 0.32, 0x775536)
        window(mid, y + 1.46, 11.065, 2.67, 2.61, door, 2, bronze)
        edges(
          [
            [a + 0.025, 13.028],
            [a + 0.74, 12.96],
            [a + 2.85, 12.09],
          ],
          y,
          bronze,
        )
        chair(mid + 0.25 * cos(j + i * 13), y, 11.86, 0.42 + 0.31 * sin(j * 19 + i))
        // Narrow fixed bay looks diagonally across the lagoon.
        const X = a + 3.63,
          Z = 12.53,
          rot = -0.638
        slab(X, y + h * 0.5, Z, 1.9, h, 0.31, sand, rot)
        block(X - 0.11, y + 1.7, Z + 0.151, 1.4, 1.98, 0.085, bronze, rot)
        pane(X - 0.14, y + 1.7, Z + 0.194, 1.27, 1.86, bay, rot)
        slab(X, y + 0.115, Z + 0.075, 1.95, 0.19, 0.32, light, rot)
      }
    }
    // Protruding central double-height lounge, faceted curtain wall.
    for (const i of [1, 5, 13, 16]) {
      const mid = left + (i + 0.5) * unit
      slab(mid, H - 3.35, 12.01, 8.85, 0.23, 2.84, edge)
      rail(mid, H - 3.26, 13.38, 8.78, 0, 8)
      slab(mid, H + 0.21, 12.19, 9.12, 0.49, 2.8, sand)
    }
    const center = left + 9.5 * unit
    for (let k = 0; k < 15; k++) {
      const theta = (k - 7) * 0.116,
        dx = 8.72 * sin(theta),
        dz = 8.72 * cos(theta)
      const x = center + dx,
        z = 7.81 + dz
      pane(x, H - 2.85, z, 1.056, 5.23, lobby, theta)
      block(x, H - 2.82, z + 0.014, 0.081, 5.33, 0.11, bronze, theta)
      block(x, H - 1.36, z + 0.025, 1.06, 0.103, 0.115, metal, theta)
      slab(x, H + 0.47, z, 1.14, 1.52, 1.07, light, theta)
      slab(x, H - 6.12, z, 1.14, 1.3, 1.1, light, theta)
    }
    const lounge = new T.CylinderGeometry(8.85, 8.85, 0.28, 48)
    for (const y of [H - 6.62, H + 1.16]) put(lounge, center, y, 7.85, 1, 1, 1, edge, 0, stucco)
    for (let k = 0; k < 6; k++) slab(left + 6.615 + 13.23 * k, H + 0.52, 12.02, 13.32, 0.95, 2.15, light)
    // The street end is a sand-coloured shear wall. The lettering
    // belongs to this end face, not the adjoining balcony elevation.
    pose(width / 2, 0, PI / 2)
    for (const x of [-10.84, -7.84, 7.84, 10.84]) slab(x, (H + cap) / 2, 0.065, 0.18, H - cap, 0.18, edge)
    for (let j = 2; j < stories; j++) block(0, base + j * h, 0.022, 21.88, 0.042, 0.05, 0xd0b595)
    const c = document.createElement('canvas')
    c.width = 768
    c.height = 320
    const g = c.getContext('2d')
    g.textAlign = 'center'
    g.fillStyle = '#203a69'
    g.font = 'bold 191px Georgia'
    g.fillText('Dusit', 384, 178)
    g.font = 'bold 51px Arial'
    g.fillText('B E A C H   R E S O R T', 384, 256)
    const mark = new T.CanvasTexture(c)
    mark.colorSpace = T.SRGBColorSpace
    const letters = new T.MeshLambertMaterial({ map: mark, alphaTest: 0.32, emissive: 0x112447 })
    pane(0, H - 5.21, 0.16, 13.4, 5.58, letters)
    // North-facing wing, visible from the Reef end of the walk.
    pose(0, -11, PI)
    for (let i = 0; i < 19; i++) {
      const a = (i - 9) * 4.4
      slab(a - 2.18, (H + base) / 2, 0.69, 0.26, H - base, 1.48, light)
      for (let j = 0; j < stories; j++) {
        const y = base + j * h
        slab(a, y, 0.81, 4.4, 0.22, 1.68, light)
        window(a, y + 1.58, 0.072, 3.76, 2.6, door, 2)
        rail(a, y + 0.09, 1.62, 4.25, 0, 3)
      }
    }
    flush(scene, true)
  }
  function thani() {
    // Single row of end-wall openings and a four-bay glazed club lounge.
    const pose = face(...hotelSites.thani)
    tower(true)
    const wall = 0xf5f2e9,
      white = 0xfffcf6,
      edge = 0xd6c4ac
    const base = 18.3,
      h = 3.38,
      n = 26,
      H = base + n * h,
      W = 69.3,
      D = 24
    pose()
    // The same bearing plane spans both lower roofs, including the
    // triangular overlap above Aqua. Keep the spandrel below the glazing.
    const { ceiling, deck, bearing, sill } = thaniJoint
    const soffit = deck - bearing
    slab(0, (H + soffit) / 2, 0, W, H - soffit, D, wall)
    slab(0, (sill + soffit) / 2, 0, W + .44, sill - soffit, D + .44, edge)
    slab(0, sill - .07, 12.21, W + .34, .1, .12, white)
    // Return the seaward end to the back of the lobby. On this face
    // the hall ends at z=146. The garden is open beyond the last bay.
    slab(32.4, 8.5, 0, 4.5, 17, D, wall)
    const [, z, angle] = hotelSites.thani
    const first = (z - 11.65 * cos(angle) - 146) / sin(angle)
    const last = W / 2 - 4.46
    const span = last - first
    pose((first + last) / 2, -11.65, PI)
    slab(0, 8.31, 0, span, 16.54, .64, wall)
    for (let j = 0; j < 3; j++) {
      const y = 4.21 + j * 4.28
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * span / 4
        window(x, y + 1.89, .37, span / 4 - .45, 3.29, lobby, 3, bronze)
      }
      slab(0, y, .38, span + .08, .25, .68, edge)
    }
    // Entrance end wall and its lintel are attached to the same soffit.
    pose(-W / 2, 0, -PI / 2)
    const bottom = 12.88
    slab(0, (bottom + deck) / 2, -.26, D, deck - bottom, .52, wall)
    window(0, (bottom + soffit) / 2, .04, 22.78, soffit - bottom - .72, lobby, 14, bronze)
    for (const h of [bottom + .14, soffit - .12]) slab(0, h, .21, 24.2, .29, .65, edge)
    // Keep the G portal open below the return beam. Cap the actual
    // hall, leaving the side windows clear all the way to their heads.
    frame(0, 0, 0)
    slab(83.36, 9.07, 126.6, .48, 15.8, 35.2, wall)
    slab(77.1, (bottom + deck) / 2, 104.82, 15.2, deck - bottom, 8.2, wall)
    slab(70.22, (ceiling + deck) / 2, 127.5, 26.84, deck - ceiling, 37.5, edge)
    for (const x of [57.17, 83.28]) slab(x, 14.27, 109.24, .42, 4.56, .58, wall)
    // Join the two roof edges above the motor court. The vehicle roof
    // is oblique and ends before the straight sill at the lobby.
    const cap = thaniJoint.pickupTop
    slab(63.53, cap + .17, 105.1, 12.49, .31, 8.16, edge)
    slab(63.53, cap + .35, 105.1, 12.44, .06, 8.11, 0x806d57)
    frame(63.37, 0, 108.9, PI)
    slab(0, 12.85, 0, 12.55, .44, .4, wall)
    window(0, 14.48, .05, 11.82, 2.71, lobby, 8, bronze)
    slab(0, 15.99, .1, 12.55, .24, .46, white)
    pose()
    slab(0, H + 0.73, 0.75, W + 0.28, 1.49, D + 1.9, wall)
    slab(0, H + 1.53, 0.75, W + 0.39, 0.15, D + 2.23, white)
    penthouse(-5, H + 1.45, -0.84, 42, 11.85, 0xe8e3d9)
    penthouse(1, H + 4.43, -2.22, 19.4, 8, 0xf4f2ec)
    const half = [
      [-2.46, 0],
      [-2.46, 1.49],
      [0.04, 2.38],
      [2.46, 2.38],
      [2.46, 0],
    ]
    const pair = [half, half.map(([x, y]) => [-x, y]).reverse()]
    for (let i = 0; i <= 14; i++) {
      const a = -W * 0.5 + 4.95 * i,
        wide = i % 2 === 0
      slab(a, (H + base) / 2, 12.88, wide ? 0.46 : 0.21, H - base, wide ? 2.61 : 3.08, wall)
      if (wide) slab(a, (H + base) / 2, 14.13, 0.64, H - base, 0.25, 0xefe2c7)
      if (i === 14) break
      const floor = pair[i % 2]
      for (let j = 0; j < n; j++) {
        let c = a + 2.475,
          y = base + h * j
        if (j === n - 1 && i >= 5 && i < 9) continue
        balcony(floor, c, y, 12, white)
        // Separate the slab return from the deeply shaded balcony ceiling.
        block(c, y - 0.237, 13.03, 4.74, 0.056, 1.84, 0x9c9fa0)
        slab(c + (i % 2 ? -0.98 : 0.98), y - 0.108, 14.378, 2.77, 0.209, 0.066, white)
        edges(
          floor.slice(1, -1).map(([x, z]) => [c + x, 12 + z - 0.057]),
          y,
          graphite,
        )
        // Thin shadow under the cantilever, set behind the white lip.
        block(c + (i % 2 ? -0.98 : 0.98), y - 0.222, 14.304, 2.76, 0.041, 0.134, 0x657078)
        block(c - 0.36, y + h - 0.354, 12.54, 3.7, 0.24, 1.08, 0x62686c)
        window(c - 0.36, y + 1.49, 12.076, 3.62, 2.77, door, 3, 0x465463)
        slab(c + 1.66, y + 1.63, 12.15, 0.95, 3.16, 0.42, wall)
        block(c + 1.07, y + 1.7, 12.46, 0.13, 0.43, 0.12, 0xb08968)
        furniture(c - 0.09, y, 13.14, i + 13 * j)
      }
    }
    // Inland elevation seen behind the south shops. Keep the pale
    // central core and group the openings in narrow vertical stacks.
    pose(0, -D / 2, PI)
    for (const side of [-1, 1]) {
      for (const x of [5.4, 13.6, 27.6, 34.32])
        slab(side * x, (base + H) / 2, 0.135, 0.52, H - base, 0.31, white)
      for (const x of [9.5, 30.86]) {
        slab(side * x, (base + H) / 2, 0.066, 4.16, H - base, 0.15, 0xd5d0c8)
        for (let j = 0; j < n; j++) {
          const y = base + j * h
          window(side * x, y + 1.67, 0.24, 3.47, 2.01, bay, 2, 0x77736c)
          slab(side * x, y + 0.34, 0.33, 4.32, 0.29, 0.68, white)
        }
      }
      for (let j = 0; j < n; j++) block(side * 20.54, base + j * h, 0.031, 13.7, 0.058, 0.069, 0xc6beb1)
    }
    // Recessed inland service strips flank the lighter tower core.
    // The hall roof conceals the first four tiers on this side.
    for (const side of [-1,1]) {
      slab(side*3.79,(H+base)/2,.074,2.24,H-base,.19,0xe3dccc)
      for(let j=4;j<n-1;j++){
        const y=base+j*h+1.62
        window(side*3.79,y,.23,1.19,1.61,bay,1,0x837d75)
      }
    }
    for (const y of [base, H - 0.62, H + 0.8]) slab(0, y, 0.33, W + 0.22, 0.56, 0.92, white)
    pose()
    window(0, H - 1.36, 14.47, 20.56, 4.14, lobby, 13)
    slab(0, H - 3.56, 13.33, 21.02, 0.41, 3.12, wall)
    slab(0, H + 0.84, 13.3, 21.03, 0.47, 3.37, wall)
    block(0, H - 0.54, 14.59, 20.58, 0.065, 0.085, metal)
    // Keep the glazed end of the original podium off the pool deck.
    // Only the enclosed last bay needs a solid base. The whole-width
    // roof courses in the generic podium would run through Aqua.
    for (let j=0;j<3;j++){
      const y=2.15+j*4.71
      slab(31.15,y,12.16,7.2,.35,.68,edge)
      window(31.15,y+2.36,12.07,6.53,4.02,lobby,4)
    }
    // One transom per balcony bay, inset from both end walls. The old
    // fixed pitch projected glass beyond both corners and into the beam.
    const bayWidth = W / 14
    for (let k = 0; k < 14; k++) {
      const x = (k - 6.5) * bayWidth
      window(x, (sill + base) / 2 - .1, 12.07, bayWidth - .18, base - sill - .37, lobby, 3)
    }
    for (const side of [-1, 1]) {
      pose((side * W) / 2, 0, (side * PI) / 2)
      const a = side * 5.86
      for (let j = 0; j < n; j++) {
        let y = base + h * j
        if (side > 0) window(a, y + 1.71, 0.067, 2.43, 2.09, bay, 2, 0x948873)
        else if (j === 0) {
          // The end over the screened link starts with three small vents.
          for (const x of [-7.7,0,7.7]) {
            block(x,y+1.24,.067,1.24,1.32,.11,graphite)
            for(let k=-2;k<=2;k++) block(x,y+1.24+k*.22,.14,1.27,.082,.12,0x939897)
          }
        } else {
          block(a,y+1.67,.038,2.66,3.19,.09,0x555b5b)
          window(a,y+1.7,.091,2.38,2.69,bay,1,0x84827b)
          slab(a,y+.16,.19,2.79,.22,.42,white)
        }
        block(0, y - 0.032, 0.023, D + 0.09, 0.043, 0.069, 0xadafaf)
      }
      slab(-side * 11.97, (H + base) * 0.5, 0.078, 0.82, H - base, 0.22, white)
      slab(0, H + 0.72, 0.18, 24.4, 1.48, 0.36, edge)
      if (side > 0) for (let j = 0; j < 3; j++) window(0, 4.59 + 4.69 * j, 0.17, 22.9, 4.12, lobby, 13)
    }
    flush(scene, true)
  }

  function aquaRoof() {
    // The dining room in entrance.js is the top glazed storey.
    // Carry its roof directly on the piers, with no second glass box.
    frame(45, 0, 146, -PI / 2)
    const soffit = thaniJoint.ceiling + .03
    const pier = (x,z,foot) => {
      const top = x < 0 && z > 0 ? 12.39 : soffit
      slab(x,(foot+top)/2,z,.72,top-foot,.72,0xeadac3)
    }
    for (let k of [-1, 1])
      for (let j of [-1, 1]) {
        if (k < 0 && j < 0) {
          // The pool doors and lounge entrance overlap in plan. Offset
          // the pier at the floor beam so both thresholds remain open.
          slab(-7.72, 6.145, -12.42, .72, 3.99, .72, 0xeadac3)
          slab(-8.54, 8.365, -12.42, 2.36, .45, .72, 0xeadac3)
          pier(-9.36,-12.42,8.59)
        } else {
          pier(k < 0 ? -8.98 : 10.96,j*12.42,4.15)
        }
      }
    // Join the wing to the hall roof in plan as well as in height.
    // The indoor ceiling ends at y=16.08. Both slabs bear on that ceiling.
    const { ceiling, deck } = thaniJoint
    slab(0, (ceiling + deck) / 2, 0, 23.42, deck - ceiling, 26.42, 0xe4cba9)
    slab(0, deck + .03, 0, 23.08, .06, 26.08, 0x687c3a)
    // The projecting perimeter fascia meets the tops of the terrace piers.
    slab(-11.52, 16.02, 0, .36, .36, 26.42, 0xe4cba9)
    slab(0, 16.02, 13.04, 23.4, .36, .32, 0xe4cba9)
    frame(40, 0, 141.55, PI)
    window(0, 6.21, 0, 19, 3.96, lobby, 10, bronze)
    slab(0, 4.68, 0.35, 19, 1.05, 0.9, 0xc1a68a)
    slab(0, 5.26, 0.35, 19, 0.13, 1.03, 0x674f3e)
    flush(scene, true)
  }
  function terrace() {
    const pose = face(65, 43, -PI / 2)
    pose(-17.6)
    // End the old arcade at the last supported bay of the hall.
    // Its former service extension ran over the two garden paths.
    // The G court now supplies its own roof, fascia and columns.
    podium(66, 2, 5.15, 1, 4.4, 0xa7876a, [-34, 1], [-9.1,.45], 1)
    pose()
    // The white service bay beyond the drive is built with its slatted return in cross-lane.js.
    flush(scene, true)
  }
  // Reuse the glazed terrace bays in the space between the pool deck
  // and the curved kerb. Their depth is fitted, the path stays outside.
  function gardenFront() {
    tower(true)
    const pose=face(61.46,46.5,-PI/2)
    pose()
    const w=18.4, d=3.86
    slab(0,4.19,-d/2,w,.32,d,0xb19378)
    slab(0,6.56,-d/2,w,4.72,d,0x4b4037)
    slab(0,9.05,-1.95,w+.46,.38,d+.56,0xe7d7be)
    slab(0,9.27,-1.95,w+.18,.08,d+.2,0x617049)
    for(const side of [-1,1]){
      pose(0,side>0 ? 0:-d,side>0 ? 0:PI)
      for(let j=0;j<5;j++){
        const x=(j-2)*w/5
        window(x,6.61,.08,w/5-.21,3.84,lobby,3,bronze)
        slab(x,7.56,.18,w/5,.065,.14,graphite)
        slab(x,4.59,.18,w/5,.38,.44,0xbfa485)
      }
      for(let j=0;j<=5;j++)slab((j-2.5)*w/5,6.62,.12,.22,4.6,.33,0xe5d7bd)
      for(let j=0;j<12;j++){
        const x=(j-5.5)*w/12
        slab(x,9.54,.09,1.49,.51,.52,0x695347)
        for(let k=-1;k<=1;k++)
          put(ball,x+.44*k,9.85,.1,.58,.36+.08*sin(k*3+j),.57,0x51733a)
      }
      pose(side*w/2,-d/2,side*PI/2)
      window(0,6.61,.08,d-.22,3.84,lobby,3,bronze)
      for(let j=-5;j<=5;j++)slab(j*.33,6.57,.22,.085,4.44,.2,0x76523d)
    }
    // Shade the road side with the same slatted reveals as the hall.
    pose(0,-d,PI)
    for(let i=0;i<=36;i++)slab((i-18)*.5,6.77,.35,.07,4.18,.29,0x70533d,.32)
    slab(0,4.55,.64,w+.4,.55,.83,0xb8a083)
    for(let i=0;i<33;i++)
      put(ball,(i-16)*.55,4.92,.61,.65,.44+.21*sin(i),.61,0x507441)
    tower(false)
    flush(scene,true)
  }
  // Register the two high-rises independently of their low entrance wings.
  tower(true)
  beach()
  tower(false)
  thani()
  tower(false)
  terrace()
  gardenFront()
  aquaRoof()
  frame(0, 0, 0)
}
