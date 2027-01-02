import { roomGrid, planPoint } from './site-grid.js'
import { lite, safe } from './render-profile.js'
import { roomTiles, readRoomTile } from './room-tiles.js'
import {ocean,loungeFootprints} from './ocean-plan.js'
import {stairLounge as suite,overlook} from './rail-plan.js'
import {artBay} from './boutique-plan.js'
import {spaPlan as spa, spaDeck} from './spa-plan.js'
import { fan, carpetSets, balcony, landing, driveFrame, crossing, screens, southLink, bendNodes, liftHall, lobbyWindow, windowSeats, seatX, gourmet, shopBay, beachFloor,inNorth,checkin,rise,turn,lobbyStair,thaniDesk,diningPlan as dining } from './hotel-route.js'
import * as T from './three.module.min.js'
import { reflectPlane } from './plane-mirror.js'

// Accumulate light direction and irradiance from fixture positions, once at build
// time. Each storey has its own cells so ceiling lights never leak through slabs.
export function roomLights() {
  const w = 176,
    h = 42,
    d = 352,
    tiles = lite ? roomTiles() : null,
    data = tiles ? null : new Uint8Array(w * h * d * 4)
  let sums = tiles ? null : new Float32Array(data.length)
  const texture = tiles ? null : new T.Data3DTexture(data, w, h, d)
  if (texture) {
    texture.format = T.RGBAFormat
    texture.minFilter = texture.magFilter = T.LinearFilter
  }
  function add(x, y, z, power = 1) {
    const layer = inNorth(x,z) && y>=checkin.hall+rise ? 6 : z < 27 ? (!inNorth(x,z) && x >= landing.head && y < (x<landing.outer ? checkin.hall-.06 : 4.33) ? 5 : 3) : z < 109 ? 4 : Math.floor(y / 4.33)
    const offset = layer===6?checkin.hall+rise:layer === 5 ? 0 : layer === 3 ? beachFloor(x, z) : layer === 4 ? 4.33 : layer * 4.33
    // The two seaward wings share a shifted origin in the 3D lighting volume.
    if(layer===2||layer===1){x+=23;z-=20}
    if(layer===3||layer===6){x+=8;z+=16}
    for (let i = Math.max(0, Math.floor((x - 57) * 2)); i < Math.min(w, (x - 49) * 2); i++)
      for (let k = Math.max(0, Math.floor((z + 24) * 2)); k < Math.min(d, (z + 32) * 2); k++)
        for (let j = 0; j < 6; j++) {
          const dy = y - offset - j * 0.76
          if (dy < 0) continue
          const dx = x - 53 - i * 0.5,
            dz = z + 28 - k * 0.5,
            r2 = dx * dx + dz * dz
          const len = Math.hypot(dx, dy, dz) + 0.01
          const e = (power * Math.exp(-r2 / (0.29 + 0.19 * dy * dy)) * 1.18) / (1 + 0.13 * len * len)
          if (tiles) {
            tiles.add(i, layer, j, k, (e * dx) / len, (e * dy) / len, (e * dz) / len, e)
            continue
          }
          const p = ((k * h + layer * 6 + j) * w + i) * 4
          sums[p] += (e * dx) / len
          sums[p + 1] += (e * dy) / len
          sums[p + 2] += (e * dz) / len
          sums[p + 3] += e
        }
  }
  function finish() {
    if (tiles) return Object.assign(lights, tiles.finish())
    for (let i = 0; i < data.length; i++)
      data[i] = Math.max(0, Math.min(255, Math.round((i % 4 === 3 ? 0 : 128) + sums[i] * 60)))
    texture.needsUpdate = true
    sums = null
  }
  const lights = { add, finish, texture }
  return lights
}
// Same clear openings as the lobby facade. Only used for the rail reflection.
const railWindowMask = lobbyWindow.counts.map((count,i)=>{
  const lo = lobbyWindow.piers[i] + lobbyWindow.pierWidth / 2
  const width = lobbyWindow.piers[i+1] - lobbyWindow.pierWidth / 2 - lo
  const pitch = (width/count).toFixed(5)
  return `if(hit.z > ${lo.toFixed(4)} && hit.z < ${(lo+width).toFixed(4)})
    bar=smoothstep(.022,.074,abs(fract((hit.z-${lo.toFixed(4)})/${pitch}+.5)-.5)*${pitch});`
}).join('\n')

export function interiorFinish(u, type, floor, rise) {
  const mat = new T.MeshBasicMaterial()
  mat.userData.interior = true
  mat.customProgramCacheKey = () => 'interior-' + type
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, mat.userData.uniforms)
    s.uniforms.dusk = u.night
    s.uniforms.emitters = { value: u.roomLights.texture }
    if (lite) s.uniforms.roomPage = { value: u.roomLights.lookup }
    const vary = 'varying vec3 roomPos, roomN, localPos;\n'
    s.vertexShader =
      vary +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      roomPos = (modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      mat3 basis=mat3(modelMatrix*instanceMatrix);
      roomN=normalize(basis*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
      localPos=position;
      ${type==='LEAF'?'if(uv.x>1.5)localPos=vec3(uv.x-2.5,uv.y,2.);':''}
    `,
      )
    s.fragmentShader =
      vary +
      `
      ${roomGrid}
      uniform float dusk; uniform highp sampler3D emitters;
      ${lite ? readRoomTile : ''}
      #ifdef PAVING
      uniform sampler2D floorImage, shadowAtlas;
      uniform mat4 floorVP;
      uniform float floorPlane;
      #endif
      float cellHash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
      float marble(vec2 p){
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(cellHash(i),cellHash(i+vec2(1,0)),f.x),mix(cellHash(i+vec2(0,1)),cellHash(i+1.),f.x),f.y);
      }
    ` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 n=normalize(roomN), p=roomPos; p.xz=roomGrid(p.xz);
      float h=p.y-${floor.toFixed(3)};
      float level=step(${(rise - 0.08).toFixed(3)},h)+step(${(rise * 2 - 0.08).toFixed(3)},h);
      h-=level*${rise.toFixed(3)};
      bool beach=p.z<27., bridge=p.z>=27.&&p.z<109.&&p.x>99.;
      vec2 drive=vec2(${driveFrame[2]}-p.z,p.x+${-driveFrame[0]}.);
      bool court=p.x>59.7&&p.x<81.6&&p.z>100.43&&p.z<109.;
      bool overDrive=p.x>78.32&&p.x<81.72&&p.z>98.49&&p.z<109.;
      bool span=(overDrive||(p.z>95.28&&p.z<98.73&&p.x>78.31&&p.x<104.52))&&p.y>=8.54;
      vec2 crossingUV=overDrive?drive:p.xz;
      float dogleg=${bendNodes[1][0]-bendNodes[0][0]}*max(0.,min((${screens.end}-p.z)/4.816,(p.z-${bendNodes[2][1]})/9.632));
      vec2 cornerOffset=(p.xz-vec2(${screens.corner},95.5))/vec2(${screens.cutX},${screens.cutZ});
      bool splay=max(cornerOffset.x,cornerOffset.y)<.12&&cornerOffset.x+cornerOffset.y> -1.17;
      bool screenRun=p.y>8.54&&p.y<11.79&&(splay||(span&&p.x>89.94)||
          (abs(p.x-103.-dogleg)<1.76&&p.z>71.426&&p.z<=95.28));
      bool bay=p.y>8.48&&p.y<11.84&&p.x>90.37&&p.x<102.07&&p.z>8.72&&p.z<${southLink.glazing}+.17;
      bool foyer=p.y>8.48&&p.y<11.84&&p.x>92.77&&p.x<96.65&&p.z>4.43&&p.z<=8.72;
      bool stairSide=p.x>100.38&&p.x<106.47&&p.z>8.89&&p.z<28.12;
      float stairBlend=smoothstep(100.38,101.66,p.x)*smoothstep(8.89,10.41,p.z)*(1.-smoothstep(25.4,28.12,p.z));
      bool returnRun=screenRun&&p.z<95.5;
      float across=returnRun?p.x-${screens.corner}-dogleg:p.z-95.5;
      if(splay)across=max(0.,cornerOffset.x+cornerOffset.y+1.)*1.57;
      float along=returnRun?95.5-p.z:p.x-89.75;
      bool timberCourt=p.x>=78.52&&p.x<90.55&&p.z> -11.16&&p.z<11.92&&(p.x>=82.||p.z> -4.95);
      bool northRoom=p.x>=82.&&p.x<107.74&&p.z< -11.25;
      bool reception=p.z<= -4.95&&p.x<82.;
      bool lower=beach&&!northRoom&&(timberCourt?p.y<7.16:p.x>=85.&&p.y<8.43);
      bool salon=p.x>=52.45&&p.x<61.58&&p.z> -4.96&&p.z<${fan.side}+.11;
      bool hall=beach&&!timberCourt&&!reception&&p.x<82.&&p.z<5.6;
      bool timberFloor=hall&&p.z> -4.92&&p.x<75.33&&p.x>61.72;
      if(beach)h=p.y-(northRoom||reception?7.23:lower?4.26:timberCourt?7.23+step(88.04,p.x)*1.36*clamp((-.73-p.z)/3.,0.,1.):p.x>=82.?8.59:timberFloor?6.99:hall&&!salon?7.23:6.75);
      if(bridge) h=p.y-8.59;
      float top=(beach&&p.z<=4.?3.3:level>1.5?2.92:3.8)-h;
      bool upperNorth=northRoom&&p.y>11.48; if(upperNorth)h-=4.33; float layer=upperNorth?6.:lower?5.:beach?3.:p.z<109.?4.:level;
      vec3 at=vec3((p.x-53.)*2.,6.*layer+clamp(h/.76,0.,5.),(p.z+28.)*2.);
      if(layer==3.||layer==6.)at+=vec3(16.,0.,32.);
      if(layer==2.||layer==1.)at+=vec3(46.,0.,-40.);
      vec4 flux=${lite ? 'fluxAt(at)' : '(texture(emitters,(at+.5)/vec3(176.,42.,352.))*255.-vec4(128.,128.,128.,0.))/60.'};
      float spot=max(0.,dot(n,flux.xyz))+.22*flux.w;
      vec3 R=reflect(normalize(roomPos-cameraPosition),n);
      float dayLight=1.-dusk;
      // Extents of the actual sea-facing bays, pond doors and vehicle court.
      float terraceX=mix(${fan.hinge},${fan.turnX},clamp((p.z-${fan.side})/(${fan.returnEnd}-${fan.side}),0.,1.));
      float windowX=beach?(salon||hall?52.55:terraceX):57.36;
      float dz=beach?max((salon||hall?-4.95:4.)-p.z,0.):max(p.z-(level<.5?126.25:level>1.5?${dining.windowEnd}:${lobbyWindow.piers.at(-1)}),0.);
      if(level<.5&&!beach)dz=min(dz, max(abs(p.z-136.65)-1.22,0.));
      // The pond window continues along the reading room to the closed
      // timber leaves. Cool daylight stops at the back of the bookcase.
      bool reading=level<.5 && p.x<61.62 && p.z>126.25 && p.z<135.18;
      if(reading)dz=0.;
      float dist=length(vec2(max(0.,p.x-windowX),dz*2.));
      bool oceanHall=level>1.5&&p.x<57.36&&p.z>134.4&&p.z<145.88;
      if(oceanHall)dist=max(0.,min(p.x-${dining.wing.front.toFixed(2)},min(p.z-${dining.wing.near},${dining.wing.far}-p.z)));
      bool oceanRoom=level==1. && p.z>=${(ocean.side-.08).toFixed(2)} && p.z<${(ocean.far+.14).toFixed(2)} && p.x<57.44;
      if(oceanRoom)dist=max(0.,min(p.x-${ocean.glass},length(vec2(max(0.,p.x-${ocean.rear}),p.z-${ocean.side}.))));
      float sky=exp(-dist*.141)*dayLight;
      if(level>1.5&&p.x>74.2)sky*=max(0.,1.-.32*min(abs(p.z-126.4),abs(p.z-130.36)));
      if(p.z>126.35&&p.z<135.1&&p.x>62.&&level<.5)sky*=.12;
      if(bridge)sky=dayLight*exp(-.36*abs(p.x-101.5));
      if(court)sky=dayLight*exp(-.125*max(0.,drive.y-82.));
      vec3 light=vec3(.201,.16,.132)*(.86+.31*n.y)+vec3(1.,.737,.437)*spot
          +vec3(.61,.78,1.)*sky*(.92-.64*n.x+.42*n.y);
      if(upperNorth){
        float arch=(1.-smoothstep(96.,97.,p.x))*(1.-smoothstep(2.5,4.2,abs(p.z+33.62)));
        float shop=smoothstep(-29.,-26.,p.z)*smoothstep(91.,93.,p.x);
        float edge=exp(-1.65*abs(h-3.18)-1.95*abs(5.05-abs(p.z+33.04)));
        light+=vec3(.123,.175,.263)*(.58+spot*.53+arch*(.64-.41*n.y)+shop*.71);
        light+=arch*vec3(.31,.46,.64)*smoothstep(2.81,3.63,h)*(.88-.41*n.y);
        light+=vec3(.123,.302,.65)*edge*smoothstep(95.,97.,p.x);
        light+=vec3(.64,.143,.031)*exp(-2.1*length(vec2(p.z+27.23,h-2.88)))*smoothstep(96.,97.,p.x);
      }
      if(northRoom&&!upperNorth){
        float cool=exp(-.85*max(abs(p.x-87.85)-5.12,0.)-1.5*max(abs(p.z+23.85)-7.14,0.));
        light+=cool*vec3(.14,.235,.386)*(.57+spot*.8+.23*n.y);
        float blue=(1.-smoothstep(85.5,86.7,p.x))*(1.-smoothstep(2.55,3.35,abs(p.z+19.01)));
        light*=mix(vec3(1.),vec3(.33,.55,.98),blue);
        // Strip lights on the sales bays, a warm case and three menu panels.
        float bays=smoothstep(30.,32.,-p.z);
        light+=bays*vec3(.11,.167,.254)*(.72+spot*.43);
        light+=vec3(.06,.21,.53)*exp(-1.91*length(p-vec3(98.,6.87+2.95,-33.4)));
        light+=vec3(.58,.287,.086)*exp(-2.32*length(p-vec3(97.96,7.93,-34.04)));
        light+=vec3(.81,.056,.446)*exp(-1.17*length(p-vec3(97.5,8.78,-38.81)));
        vec3 neon=p-vec3(84.76,9.34,-21.38);
        light+=vec3(1.32,.038,.194)*exp(-1.36*length(neon))*(1.+.6*n.z);
      }
      if(p.z>109.&&level<1.5){
        // Recessed amber bands on the piers and the double-height café pendant.
        vec2 pier=vec2(min(abs(p.x-60.),min(abs(p.x-70.),abs(p.x-77.5))),abs(abs(p.z-122.9)-3.75));
        float coves=abs(abs(p.z-122.815)-3.175)+max(0.,abs(p.x-67.65)-3.23);
        if(level>.5){
          if(p.z>123. && p.x<66.)pier=p.xz-vec2(${balcony.pier.join(',')});
          if(p.x>72. && p.z<122.){
            pier=p.xz-vec2(${balcony.piers[0].join(',')});
            ${balcony.piers.slice(1).map(([x,z])=>`{
              vec2 q=p.xz-vec2(${x},${z});
              if(dot(q,q)<dot(pier,pier))pier=q;
            }`).join('')}
          }
          vec2 landing=p.xz-vec2(66.05,131.49);
          if(dot(landing,landing)<dot(pier,pier))pier=landing;
          coves=min(coves,abs(abs(p.x-68.105)-2.155)+max(0.,abs(p.z-129.1)-3.07));
        }
        light+=vec3(1.,.245,.07)*exp(-abs(top-.1)*2.7)*(1.32*exp(-dot(pier,pier)*.85)+.79*exp(-coves*2.9));
        if(level>.5) {
          // Distance to the four real LED strips inside the check-in recess.
          vec2 edge=max(vec2(${thaniDesk.cove.x0+.09},${thaniDesk.cove.z0+.09})-p.xz,
                        p.xz-vec2(${thaniDesk.cove.x1-.09},${thaniDesk.cove.z1-.09}));
          float rim=abs(min(max(edge.x,edge.y),0.))+length(max(edge,0.));
          light+=vec3(1.,.21,.087)*3.8*exp(-rim*4.9-abs(h-3.9)*5.);
          if(h>3.96 && max(edge.x,edge.y)<0. && n.y<-.5)
            light+=vec3(.18,.39,.67)*dayLight*exp(-.12*(p.x-68.));
          light+=vec3(.68,.71,.73)*dayLight*exp(-max(0.,p.x-60.)*.134-abs(p.z-138.)*.148)*(.87-.48*n.x);
          light+=vec3(.38,.45,.53)*dayLight*exp(-abs(p.z-123.)*.14)*(.86-.38*n.x);
        }else{
          if(p.z>126.35 && p.z<135.34 && p.x>66.48 && p.x<75.71) {
            // Five ceiling pools fall on the sloping line of the boutique bays.
            vec2 across=vec2(${shopBay.returnLength},-${(shopBay.front-shopBay.rear).toFixed(2)});
            vec2 local=p.xz-vec2(${shopBay.left},${shopBay.front});
            float pitch=length(across)/5.;
            vec2 axis=normalize(across);
            float side=dot(local,vec2(-axis.y,axis.x));
            float along=dot(local,axis);
            float cone=abs(fract(along/pitch)-.5);
            float pools=exp(-cone*cone*14.-abs(side)*3.-abs(h-3.08)*1.55);
            if(along>0. && along<5.*pitch)
              light+=vec3(1.,.72,.4)*pools*max(0.,dot(n.xz,vec2(-axis.y,axis.x)));
            // The cooler return is limited to the opening into the waiting area.
            float gap=smoothstep(70.1,70.9,p.x)*(1.-smoothstep(74.,75.65,p.x));
            float reach=1.-smoothstep(130.,134.,p.z);
            light+=vec3(.44,.64,.94)*dayLight*gap*reach*(.62-.39*n.z+.21*n.y);
          }
          if(p.x>61.65 && p.x<66.55 && p.z>132.1 && p.z<135.96){
            float lightLine=abs(fract((p.x-62.61)/1.388+.5)-.5);
            light+=vec3(.61,.27,.096)*exp(-lightLine*lightLine*22.-max(0.,p.z-132.4)*2.)*max(0.,n.z);
          }
          if(reading){
            float cove=min(1.13-abs(p.x-59.31),2.69-abs(p.z-131.49));
            light+=vec3(.87,.26,.074)*exp(-abs(cove)*3.1-abs(h-3.74)*6.3);
            vec3 lamp=vec3(59.31-p.x,2.59-h,131.49-p.z);
            light+=vec3(.54,.276,.095)*max(0.,dot(n,normalize(lamp)))/(1.+dot(lamp,lamp));
          }
          vec2 cafe=p.xz-vec2(${gourmet.x},${gourmet.lampZ});
          vec3 ring=vec3(-cafe.x,${gourmet.lampY}-h,-cafe.y);
          light+=vec3(.53,.31,.125)*exp(-dot(cafe,cafe)*.228)*max(.0,dot(n,normalize(ring)));
          float shelf=max(0.,abs(cafe.x)-1.55);
          float bakery=exp(-abs(p.z-${(gourmet.face+.52).toFixed(2)})*1.4-shelf*1.17);
          light+=mix(vec3(.52,.72,1.26),vec3(.57,.28,.11),smoothstep(1.32,1.85,h))*bakery*smoothstep(.23,.59,h);
          light+=vec3(.68,.34,.15)*exp(-abs(p.z-133.5)*1.42-abs(p.x-64.3)*.31);
        }
      }
      if(oceanRoom){
        // Distinguish the shaded sea doors from the high north windows.
        float sea=max(0.,p.x-${ocean.glass});
        float offset=p.x-${ocean.rear};
        float depth=max(0.,p.z-${ocean.side}.);
        float pier=abs(offset-.09*depth);
        pier=min(pier,abs(p.x-49.41-.09*depth));
        pier=min(pier,abs(p.x-42.86-.09*depth));
        float piers=mix(.36,1.,smoothstep(.12,.53+.29*depth,pier));
        float northern=piers*exp(-depth*.30)*(.64-.51*n.z+.27*n.y);
        float terrace=exp(-sea*.217)*(.81-.55*n.x+.32*n.y);
        vec3 daylight=dayLight*(vec3(.8,.89,1.)*northern+vec3(.68,.81,.94)*terrace);
        float tableRadius=length(p.xz-vec2(${ocean.rug.join(',')}));
        float barGlow=exp(-abs(p.z-${(ocean.far-.33).toFixed(2)})*2.31-max(0.,abs(p.x-${ocean.bar[0]})-4.1));
        float rail=exp(-3.8*abs(p.z-${(ocean.bar[1]-.36).toFixed(2)})-1.8*abs(h-1.)-max(0.,abs(p.x-${ocean.bar[0]})-3.54));
        float cove=exp(-4.7*abs(tableRadius-3.01)-abs(top)*3.6);
        float rim=exp(-abs(top-.09)*4.4-abs(p.z-137.36)*3.2)*smoothstep(-.16,.26,-offset);
        vec3 local=vec3(.126,.079,.06)*(.83+.21*n.y)+daylight*vec3(.87,.77,.72)+
          vec3(1.,.69,.45)*spot*(.81-.68*dayLight)+vec3(1.,.31,.14)*rim;
        local+=vec3(.96,.63,.39)*(1.76*cove+.59*rail+barGlow*(.32+.72*max(-n.z,0.)));
        if(h<.25){
          float seatDist=15.;
          ${[ocean.welcome,ocean.work,ocean.windowTable,...ocean.barSeats,...ocean.clubs].map(([x,z])=>`seatDist=min(seatDist,length(max(abs(p.xz-vec2(${x.toFixed(2)},${z}))-vec2(.91,.48),0.)));`).join('\n')}
          ${loungeFootprints.map(([[x,z],w,d])=>`seatDist=min(seatDist,length(max(abs(p.xz-vec2(${x.toFixed(3)},${z.toFixed(3)}))-vec2(${w},${d}),0.)));`).join('\n')}
          local*=(.59+.41*smoothstep(1.65,3.04,tableRadius))*(.45+.55*smoothstep(.06,.94,seatDist));
        }
        light=mix(local,light,smoothstep(55.1,57.4,p.x));
      }
      bool lobbyBay=p.x>57.32&&p.x<73.1&&p.z>102.8&&p.z<121.&&level<1.5;
      if(lobbyBay){
        float run=max(0.,p.z-109.);
        vec2 source=vec2(p.x-.52*run,p.y-4.26+.61*run);
        float edge=smoothstep(58.,60.,source.x)*(1.-smoothstep(69.6,72.5,p.x))*(1.-smoothstep(7.,8.,source.y));
        float bars=smoothstep(.03,.122,abs(fract((source.x-58.)/1.5+.5)-.5))*smoothstep(.055,.155,abs(fract(source.y/2.76+.5)-.5));
        float beam=max(0.,dot(n,normalize(vec3(-.52,.61,-1.))));
        light+=dayLight*vec3(.81,.86,.97)*(.23-.25*n.z+.2*n.y)*exp(-run*.15);
        light+=dayLight*vec3(1.,.912,.77)*edge*beam*bars*exp(-run*.108)*1.65;
        if(p.z<109.)light+=dayLight*vec3(.48,.59,.74)*max(-n.z,0.);
      }
      if(level<.5&&p.z>138.5){
        light*=vec3(.54,.46,.35);
        vec2 q=vec2(p.x-${spa.x},p.z-${spa.rimZ});
        if(abs(q.x)<${spa.half} && p.z<${spa.rear}){
          float hall=smoothstep(139.52,140.52,p.z);
          vec3 source=vec3(-q.x,3.29-h,-q.y);
          vec3 entryLight=vec3(.34,.274,.226)*(.91+.26*n.y);
          float pane=exp(-1.41*abs(abs(q.x)-${spa.screenOffset})-1.62*abs(p.z-${spa.screenZ}));
          float cove=exp(-max(0.,abs(q.x)-.85)*7.-abs(p.z-145.35)*2.49-max(0.,3.19-h)*1.36);
          vec3 fill=vec3(.52,.455,.385)*(.85+.22*n.y)
             +vec3(1.,.84,.62)*(2.12*cove+.54*pane)
             +vec3(1.,.827,.64)*(max(0.,dot(n,normalize(source)))+.24)*2.48/(1.+.38*dot(source,source));
          light+=mix(entryLight*.73,fill*.59,hall);
          float seatShadow=exp(-6.*max(0.,2.81-abs(q.x))-6.*max(0.,abs(p.z-142.72)-1.47));
          light*=1.-.6*seatShadow*(1.-smoothstep(.42,1.22,h));
          if(h<.41){
            vec2 d=max(abs(q)-vec2(.82,.71),vec2(0.));
            light*=1.-.57*exp(-10.*length(d));
            light*=1.-.48*exp(-6.*max(0.,abs(p.z-${spa.deskZ})-.33)-6.*max(0.,abs(q.x)-.88));
          }
        }
      }
      if(level<.5 && p.x>66.38 && p.x<75.82 && p.z>135.2){
        vec2 toPost=p.xz-vec2(${artBay.post[0]},${artBay.post[1]});
        float r=length(max(abs(toPost)-.61,vec2(0.)));
        float spill=.21+.72*max(0.,dot(n,normalize(vec3(-toPost.x,1.85-h,-toPost.y)+.0001)));
        light+=vec3(.97,.837,.401)*spill*exp(-r*1.32);
        vec2 toArt=p.xz-vec2(${artBay.art},${artBay.back});
        float wallWash=exp(-.37*toArt.x*toArt.x-1.84*abs(toArt.y));
        light+=vec3(.96,.639,.33)*wallWash*(.14+.73*max(0.,-n.z));
        if(h<.85){
          float base=length(max(abs(toArt+vec2(0.,.37))-vec2(1.23,.28),vec2(0.)));
          light*=1.-.57*exp(-7.*min(base,r));
        }
      }
      // Daylight and the checker tile reach the single exterior window.
      if(level>1.5 && p.x>74.27 && p.x<79.55 && p.z>109. && p.z<132.45){
        float edge=abs(abs(p.x-76.96)-.96);
        float strip=exp(-3.4*edge-3.3*abs(h-2.85))*smoothstep(112.,114.,p.z);
        float shelf=exp(-1.65*abs(p.x-74.53))*(1.-smoothstep(124.,125.,p.z));
        light+=vec3(1.,.33,.12)*strip+vec3(.61,.32,.11)*shelf*(.48+.4*n.x);
      }
      float divider=${dining.neighbour[1]};
      bool restaurant=oceanHall||level>1.5&&p.z>divider&&p.z<${dining.end}
        &&p.x<(p.z<132.43?${dining.pierX}:${dining.stepsX});
      if(level>1.5&&p.z>109.){
        float cove=abs(abs(p.x-76.955)-.965);
        light+=vec3(1.,.24,.27)*1.05*exp(-2.7*cove-3.4*abs(top-.08))*(.68+.32*cos(2.5*p.z));
        light+=vec3(.19,.24,.31)*dayLight*exp(-abs(p.z-126.4)*.46);
        if(p.x<74.&&p.z<122.)light+=vec3(.32,.245,.15);
        if(p.z>124.&&p.x>73.6)light*=.54+.38*smoothstep(129.02,129.6,p.z)*(1.-smoothstep(131.65,132.07,p.z));
        if(restaurant){
          float window=exp(-.148*max(0.,p.x-57.36))*exp(-.36*max(0.,p.z-${dining.windowEnd}));
          if(oceanHall) window=exp(-dist*.16);
          light+=vec3(.58,.84,1.26)*dayLight*window*(1.81-.98*n.x+.48*n.y);
          float aisle=exp(-.31*abs(p.x-69.07)-.42*max(0.,132.96-p.z));
          light+=vec3(.22,.45,.86)*dayLight*aisle*(.41+.81*max(n.y,0.));
          float tower=min(distance(p.xz,vec2(${dining.display.join(",")})),distance(p.xz,vec2(${dining.tower.join(",")})));
          light+=vec3(1.,.43,.13)*1.71*exp(-1.65*tower);
          float tray=max(abs(p.x-${dining.buffetX.toFixed(2)})-4.16,abs(p.z-${dining.buffetZ.toFixed(2)})-2.1);
          light+=vec3(1.,.29,.09)*exp(-abs(tray)*4.-abs(top)*3.);
        }
      }
      if(court && !span){
        float fromExit=max(0.,drive.y-82.);
        // At the garden end a solid return shades the G loading lane.
        float axial=exp(-.139*fromExit)*(.29+.71*smoothstep(78.,87.,drive.y));
        float skim=smoothstep(1.5,5.7,p.y-4.26)*abs(n.z);
        float daylight=dayLight*(.315+max(0.,n.y*.79-n.x*.56)+.21*skim)*(2.05*axial+.32*exp(-.8*fromExit));
        float dropOff=length(max(vec2(0.),abs(drive-vec2(${crossing.van}))-vec2(.92,2.18)));
        float shade=exp(-dropOff*3.)*(1.-smoothstep(4.3,4.7,p.y));
        light=(vec3(.177,.17,.163)+vec3(.79,.887,1.)*daylight+spot*vec3(.45,.32,.21))*(1.-.78*shade);
      }
      if(bridge)light+=vec3(.56,.41,.25)*exp(-abs(p.x-103.))*.7;
      if(span){
        float side=exp(-.34*max(0.,crossingUV.y-95.5));
        float sun=smoothstep(${crossing.far}-.45,${crossing.far}+2.3,crossingUV.x);
        float door=exp(-.61*(crossingUV.x-81.52));
        float pattern=smoothstep(.042,.118,abs(fract((crossingUV.x-.33*(crossingUV.y-95.5))/.805+.5)-.5));
        float room=dayLight*(.057+.094*door+(.173+1.05*sun)*side*(.64+max(overDrive?-n.x:-n.z,.77*n.y))*(.76+.24*pattern));
        // The cut-through and high clerestory are separate apertures.
        float cut=smoothstep(87.5,91.,crossingUV.x)*(1.-smoothstep(96.,99.,crossingUV.x));
        float reveal=exp(-abs(crossingUV.x-${crossing.far})*.96)*smoothstep(96.,96.65,crossingUV.y)*(1.-smoothstep(97.75,98.37,crossingUV.y));
        float slot=smoothstep(2.05,2.27,h)*smoothstep(98.23,98.45,crossingUV.y)*(1.-smoothstep(89.51,90.18,crossingUV.x));
        light=vec3(.097,.085,.072)+vec3(.86,.92,1.)*(room+dayLight*(.91*cut+.67*reveal+.48*slot))
          +vec3(.68,.51,.319)*spot;
      }
      if(screenRun){
        // Diffuse light through the open side and the high opposite vents.
        // The elbow lies beyond the last bay and gets spill from both runs.
        float crossLight=exp(-.52*abs(across));
        float aperture=returnRun?1.:1.-smoothstep(11.2,13.4,along);
        float stepW=returnRun?4.813:6.07;
        float pier=abs(fract((along+.19*across)/stepW+.5)-.5)*stepW;
        float shade=.63+.37*smoothstep(.12,.51,pier);
        float side=returnRun?-n.x:-n.z;
        float skyStrip=dayLight*exp(-1.3*abs(h-2.46)-.67*abs(3.-across));
        float bounce=dayLight*(.27+.68*aperture*shade*crossLight)*(.88+.72*side+.33*n.y);
        float trimShade=exp(-max(0.,min(across-.14,2.86-across))*6.7)*max(n.y,0.);
        vec3 filtered=(vec3(.107,.087,.075)+vec3(.93,.95,.98)*bounce+vec3(.748,.62,.48)*spot
          +vec3(.53,.68,.81)*skyStrip*.46)*(1.-.49*trimShade);
        // Blend the daylight from the two banks around the open corner.
        float corner=exp(-1.8*length(max(vec2(0.),vec2(101.52,95.5)-p.xz)));
        filtered=mix(filtered,vec3(.126,.107,.092)+vec3(.36,.351,.344)*dayLight
          +vec3(.82,.67,.54)*spot,corner*.89);
        light=mix(light,filtered,smoothstep(71.426,76.,p.z));
      }
      if(reception){
        // Cafe glass faces +Z. The return behind the art screens the alcove.
        float palm=length(vec2(max(p.x-52.55,0.)*1.38,p.z+4.95));
        float cut=1.-smoothstep(12.,13.,-p.z);
        float spill=exp(-.22*palm)*cut;
        float portal=exp(-.35*length(vec2(p.x-63.7,p.z+4.95)));
        float fill=exp(-.38*length(vec2(p.x-79.,p.z+4.95)));
        float grazing=exp(-2.*abs(p.z+22.1))*smoothstep(1.,2.75,h);
        light=vec3(.178,.144,.12)*(.92+.34*n.y)+vec3(1.,.738,.47)*(.71*spot+.49*grazing);
        light+=dayLight*vec3(.68,.81,1.)*(2.38*spill+.47*portal+.21*fill)*(.82+.72*n.z+.51*n.y);
      }
      if(salon || hall){
        float endLight=exp(-.146*length(vec2(p.x-52.55,max(-4.95-p.z,0.))));
        float sideLight=exp(-.216*length(vec2(max(p.x-61.55,0.),p.z-${fan.side})))*(1.-smoothstep(61.4,63.2,p.x));
        light+=vec3(.48,.64,.83)*dayLight*(endLight*(1.-.56*n.x+.22*n.y)+sideLight*(.81+.61*n.z+.29*n.y));
        light+=vec3(.21,.18,.14)*(.64+.36*n.y);
        // The return behind the proa is open to the side windows.
        if(hall && p.z>0.){
          float terrace=exp(-.156*length(vec2(max(p.x-61.55,0.),${fan.side}-p.z)));
          light+=vec3(.56,.68,.82)*dayLight*terrace*smoothstep(0.,2.7,p.z)*(.72+.55*n.z+.24*n.y);
        }
        if(salon){
          float back=max(0.,abs(p.x-${fan.bar[0]})-3.04);
          float wash=exp(-back*3.-1.52*abs(p.z+4.42)-1.7*abs(h-2.38));
          float lamps=exp(-2.*back-1.4*abs(p.z+2.45)-1.1*abs(h-1.36));
          light+=vec3(1.,.75,.48)*(wash*(.52+.81*max(n.z,0.))+lamps*(.34+.88*max(n.y,0.)));
          if(h<.18){
            vec2 pitch=vec2(${(fan.rows[1]-fan.rows[0]).toFixed(3)},${(fan.tables[1]-fan.tables[0]).toFixed(3)});
            vec2 seat=abs(mod(p.xz-vec2(${fan.rows[0]},${fan.tables[0]})+.5*pitch,pitch)-.5*pitch);
            if(p.x>54.48&&p.x<59.015&&p.z>.86&&p.z<9.55)
              light*=.59+.41*smoothstep(.49,1.185,length(seat));
          }
        }
        if(p.z> -4.98&&p.z<.1&&p.x>52.5&&p.y>10.2){
          float seam=abs(mod(p.y-11.28,1.52)-.76);
          light+=vec3(.63,.51,.36)*exp(-seam*9.)*smoothstep(.2,.96,abs(n.z)+abs(n.x));
        }
      }
      if(beach && p.z>0. && p.x<82. && p.z<26.){
        // Light enters along the oblique door bay, ending at the pier.
        vec2 edge=vec2(terraceX,clamp(p.z,${fan.side},${fan.returnEnd}));
        float d=distance(p.xz,edge);
        light+=vec3(.39,.54,.71)*dayLight*exp(-.28*d)*(.81+.54*dot(n.xz,vec2(-.75,.66))+.26*n.y);
      }
      if(timberCourt){
        // Cool light from the vertical bays stops at the timber return.
        float d=length(max(vec2(0.),abs(p.xz-vec2(85.73,-10.98))-vec2(2.31,.1)));
        float opening=smoothstep(82.95,83.47,p.x)*(1.-smoothstep(88.,88.3,p.x));
        float incidence=.51+max(0.,dot(n,normalize(vec3(85.73-p.x,2.8,-10.98-p.z))));
        light+=vec3(.47,.69,1.03)*dayLight*opening*exp(-.216*d)*incidence;
        float slit=length(max(abs(p-vec3(88.,10.46,-7.43))-vec3(.01,1.94,2.42),0.));
        light+=vec3(.32,.53,.87)*dayLight*exp(-.37*slit)*(.73+.48*n.x);
        float lamp=length(p-vec3(83.01,8.9,-6.73));
        light+=vec3(1.5,.67,.18)*exp(-3.6*lamp);
        float loungeGlass=length(max(abs(p.xz-vec2(82.16,8.66))-vec2(0.,2.79),vec2(0.)));
        light+=vec3(.36,.49,.68)*dayLight*exp(-.47*loungeGlass)*(.88-.49*n.x+.27*n.y);
        // Pool of daylight at each reveal. The low lounge soffit shadows
        // the upper wall. Light through a case falls towards its own aisle.
        if(p.x>82. && p.z>3.75){
          float nearest=min(abs(p.x-${landing.benchWindows[0]}),abs(p.x-${landing.benchWindows[1]}));
          float reveal=length(max(vec3(nearest,abs(p.y-8.835),abs(p.z-11.88))-vec3(.55,.66,.0),vec3(0.)));
          light+=dayLight*vec3(.35,.53,.93)*exp(-.69*reveal)*(.55+.5*max(n.z,0.)+.37*max(n.y,0.));
        }
      }
      if(p.x>76. && p.x<82.45 && p.z>0. && p.z<6.75 && p.y>6.64 && p.y<10.3){
        float cold=length(max(abs(p-vec3(79.96,8.11,3.51))-vec3(.75,.43,.04),vec3(0.)));
        float warm=length(max(abs(p-vec3(78.12,8.05,4.634))-vec3(.04,.37,.53),vec3(0.)));
        light+=vec3(.012,.44,2.39)*exp(-1.92*cold)*(1.-smoothstep(3.68,4.,p.z));
        light+=vec3(1.44,.93,.46)*exp(-2.4*warm)*(1.-smoothstep(78.27,78.6,p.x));
      }
      if(timberCourt){
        if(p.y>7.24 && p.z>3.8 && p.x>82.35)light*=.74;
        if(abs(p.x-83.42)<.17 && p.z< -3.12){
          float pool=min(abs(p.z+3.56),min(abs(p.z+6.77),abs(p.z+9.46)));
          light+=vec3(1.,.52,.17)*exp(-1.73*length(vec2(pool,p.y-6.14)));
        }
      }
      if(beach&&p.x>84.&&!timberCourt){
        float well=length(max(vec2(0.),abs(p.xz-vec2(124.715,2.675))-vec2(7.285,3.875)));
        if(p.x>114.8 && p.x<136. && p.z<8.82 && p.z> -10.8){
          // The D-shaped light and the blue office windows light different faces.
          float edge=length((p.xz-vec2(124.88,.05))/vec2(6.61,4.37));
          float wash=exp(-max(0.,edge-.74)*1.94)*smoothstep(-3.6,.66,p.z)*smoothstep(114.8,116.85,p.x);
          float shelf=length(max(abs(p.xz-vec2(125.,-10.62))-vec2(7.81,.04),vec2(0.)));
          float shop=smoothstep(115.6,117.6,p.x)*(1.-smoothstep(-5.05,-3.96,p.z));
          float mask=1.-smoothstep(.04,.75,abs(p.z+4.02));
          if(!lower){
            light*=1.-.48*shop;
            light+=vec3(.48,.84,1.35)*dayLight*exp(-shelf*.39)*(.96-.6*n.z);
            float sign=length(max(abs(p-vec3(116.56,11.39,-5.48))-vec3(.015,.17,.86),vec3(0.)));
            light+=vec3(.13,.42,1.17)*exp(-sign*3.);
            light+=mask*vec3(.14,.22,.43)*exp(-4.*abs(p.y-11.3));
          }
          float reveal=lower?1.-smoothstep(.0,.84,well):1.;
          light+=wash*reveal*vec3(.68,.84,1.06)*(.12+.88*dayLight)*(.84+.56*n.y);
          if(lower && p.z>1.9){
            float pool=length(max(abs(p.xz-vec2(119.63,4.84))-vec2(1.48,.45),vec2(0.)));
            light+=vec3(.035,.175,.33)*exp(-pool*1.58);
          }
        }
        light+=vec3(.36,.43,.55)*exp(-well*.39)*(.31+.69*dayLight)*(.88+.31*n.y);
        light+=vec3(.42,.49,.6)*exp(-abs(p.x-101.56)*.41)*dayLight*smoothstep(9.,11.,p.z);
        if(p.z<8.82 && !lower){
          float seat=length(max(abs(p.xz-vec2(90.55,.92))-vec2(.07,4.39),vec2(0.)));
          float tall=length(max(abs(p.xz-vec2(102.24,-5.58))-vec2(3.13,.07),vec2(0.)));
          float grid=length(max(abs(p.xz-vec2(98.48,-7.18))-vec2(.07,2.5),vec2(0.)));
          float skyLight=exp(-seat*.36)*(.87-.49*n.x)+exp(-grid*.42)*(.87+.5*n.x)+exp(-tall*.39)*(.87-.5*n.z);
          // Low screened side lights brighten the seating, not the inner arcade.
          float opening=1.-smoothstep(5.35,6.,p.z);
          float inner=smoothstep(6.7,8.88,-p.z);
          light*=1.-.45*inner;
          light+=vec3(.65,.77,1.04)*dayLight*skyLight*opening*(1.-.62*inner);
          float blue=length(max(abs(p.xz-vec2(108.,3.7))-vec2(2.6,2.98),vec2(0.)));
          light+=vec3(.08,.22,.39)*exp(-blue*.85);
          if(p.x>109. && p.x<117.5 && p.z<4.3){
            float led=length(max(vec3(0.),abs(p-vec3(115.36,10.,3.15))-vec3(.85,.49,.02)));
            light+=vec3(.034,.12,.29)*exp(-2.42*led)*max(0.,-n.z);
            float path=length(max(vec2(0.),abs(p.xz-vec2(113.52,2.94))-vec2(.63,.26)));
            float rock=length(max(vec2(0.),abs(p.xz-vec2(115.36,2.96))-vec2(1.12,.29)));
            light*=1.-.55*exp(-6.*min(path,rock)-9.*abs(p.y-8.59));
          }
          if(p.x>100. && p.x<116.){
            float inside=smoothstep(.2,1.41,p.z)*smoothstep(100.,102.,p.x)*(1.-smoothstep(111.,112.,p.x));
            light*=1.-.43*inside;
            float strip=length(max(abs(p-vec3(106.15,10.65,7.45))-vec3(4.66,.05,.07),vec3(0.)));
            light+=vec3(.24,.47,1.29)*exp(-1.89*strip);
            float skylight=length(max(abs(p.xz-vec2(108.21,-6.69))-vec2(.43,.09),vec2(0.)));
            light+=dayLight*vec3(.67,1.1,1.58)*exp(-skylight*.79)*(.76-.45*n.z);
          }
        }
      }
      // Project the visible sector of the west window bank. Tall piers
      // cut a tapered penumbra into the diffuse light across the floor.
      float lounge=smoothstep(8.42,8.6,p.y)*(1.-smoothstep(12.38,12.75,p.y))
        *smoothstep(117.,123.,p.z)*(1.-smoothstep(133.,137.,p.z))*(1.-smoothstep(75.4,78.,p.x));
      float aperture=0.;
      if(oceanRoom)lounge=0.;
      if(lounge>.001){
        float reach=max(0.,p.x-57.36);
        float shade=1.;
        float wash=0.;
        for(int i=0;i<4;i++){
          vec2 r=p.xz-(i==0?vec2(${balcony.pier.join(',')}):i==1?vec2(${overlook.pier}):i==2?vec2(66.05,131.49):vec2(${suite.pier.join(',')}));
          float width=.54+max(0.,r.x)*.28;
          shade*=1.-.75*smoothstep(.04,.72,r.x)*(1.-smoothstep(.31,width+.42,abs(r.y-.2*r.x)));
          float corner=max(abs(r.x),abs(r.y));
          wash+=exp(-3.4*max(0.,corner-.44)-4.1*abs(p.y-12.285));
        }
        float bay=p.z-reach*.21;
        aperture=dayLight*shade*smoothstep(118.,123.,bay)*(1.-smoothstep(133.,137.,bay));
        vec3 sunward=normalize(vec3(-1.,.23,-.16));
        float incidence=max(dot(n,sunward),0.);
        float slope=exp(-.133*reach);
        vec3 spill=vec3(.59,.88,1.49)*aperture*(.38+1.73*incidence)*slope;
        float warm=exp(-abs(p.x-70.)*2.5-abs(p.y-12.24)*4.3);
        vec3 ambient=vec3(.084,.072,.066)+vec3(.35,.238,.121)*spot;
        vec3 cove=vec3(1.,.234,.119)*(wash*1.23+.42*warm);
        vec2 edge=abs(p.xz-vec2(${suite.pier.join(',')}))-vec2(${suite.half-.024});
        float cornerBeam=exp(-length(edge)*12.-max(0.,h)*3.2);
        // Light falls off behind the marble display pier and under the lift lintel.
        float recess=smoothstep(70.5,72.,p.x)*(1.-smoothstep(124.5,127.5,p.z))*smoothstep(122.,123.,p.z);
        float wallSpot=exp(-abs(p.x-74.14)*4.5-abs(p.z-123.55)*6.-abs(p.y-10.33)*1.7);
        light=mix(light,(ambient+spill+.18*light)*(1.-.48*recess)+vec3(1.,.55,.16)*wallSpot+cove+vec3(1.,.54,.17)*cornerBeam*1.6,lounge);
      }
      if(level==1. && p.z>114. && p.z<123.){
        float bay=smoothstep(114.,116.15,p.z)*(1.-smoothstep(121.,123.,p.z));
        float shade=bay*smoothstep(69.,75.3,p.x)*(1.-smoothstep(80.6,82.,p.x));
        light*=1.-.49*shade;
        // The two rugs sit in the spill from the windows across the void.
        // Keep the face of each sofa darker than the top and window side.
        float opening=bay*smoothstep(72.,73.4,p.x)*(1.-smoothstep(77.3,78.7,p.x));
        light+=dayLight*opening*vec3(.145,.214,.341)*max(0.,dot(n,vec3(-.89,.43,.14)));
        vec3 reading=vec3(p.x-${balcony.lamp[0]},h-1.1,p.z-${balcony.lamp[1]});
        light+=opening*vec3(.59,.36,.166)*exp(-3.*dot(reading,reading));
        float recess=abs(p.z-118.09);
        float sconces=min(recess,abs(recess-1.754));
        light+=vec3(.72,.381,.162)*exp(-5.*sconces-2.9*abs(h-1.92)-4.2*abs(p.x-81.32));
      }
      // The lower lobby has a screened return to the right of the lifts.
      // Stop the ceiling grid at the return and follow the wall fixtures beyond.
      if(level==1. && p.x>75.78 && p.x<83. && p.z>109. && p.z<142.){
        float hallMask=smoothstep(75.78,77.12,p.x)*smoothstep(121.,123.4,p.z);
        float wing=smoothstep(131.,132.35,p.z);
        hallMask*=mix(1.,smoothstep(79.38,79.65,p.x),wing);
        float dx=min(abs(p.x-77.21),min(abs(p.x-79.52),abs(p.x-81.35)));
        vec2 lamp=vec2(dx,mod(p.z-125.48+1.335,2.67)-1.335);
        vec2 branch=vec2(p.x-80.56,mod(p.z-132.68+1.239,2.478)-1.239);
        float pools=mix(exp(-dot(lamp,lamp)*1.91),exp(-dot(branch,branch)*2.2),wing);
        float dz=abs(p.z-${liftHall.centre});
        float sconce=min(dz,abs(dz-${liftHall.spacing}));
        float dy=abs(h-1.83);
        float cone=exp(-pow(sconce/(.067+.17*dy),2.)-1.68*dy-5.*abs(p.x-${liftHall.face}));
        float niche=exp(-abs(p.z-128.336)*6.-max(0.,abs(p.x-76.97)-1.15)*12.);
        float rim=min(abs(h-2.491),abs(abs(p.x-76.97)-1.15));
        float lampShade=length(vec2(abs(p.x-76.97)-.566,p.z-128.));
        float fall=max(.0,1.325-h);
        float tables=exp(-pow(lampShade/(.112+.95*fall),2.)-2.65*fall)*(1.-smoothstep(1.31,1.39,h));
        float seatDrop=max(.0,2.03-h);
        float chair=exp(-abs(p.z-127.74)*6.-pow(abs(p.x-78.61)/(.106+.68*seatDrop),2.)-2.43*seatDrop)
          *(1.-smoothstep(2.01,2.13,h));
        vec3 warmLight=vec3(1.,.728,.382);
        vec3 liftLight=vec3(.054,.046,.04)+warmLight*(.13*spot+5.8*cone+1.46*max(n.y,0.)*pools+tables*3.9+chair*3.2);
        liftLight+=vec3(1.,.209,.132)*niche*(.07+2.8*exp(-rim*8.))*(1.-smoothstep(2.49,2.55,h));
        // The screen wall cuts off the bank lights. Repeat the sconces
        // only on the olive bays, below the visible side of each shade.
        float branchZ=mod(p.z-133.616+1.239,2.478)-1.239;
        float wallDist=min(abs(p.x-81.75),abs(p.x-79.65));
        float bounce=exp(-3.1*wallDist-1.8*abs(h-1.81)-2.5*abs(branchZ));
        liftLight+=warmLight*wing*(2.84*bounce+.55*pools*max(n.y,0.));
        light=mix(light,liftLight,hallMask);
        float entry=smoothstep(78.,78.45,p.x)*(1.-smoothstep(112.,123.4,p.z));
        light=mix(light,vec3(.068,.056,.046)+vec3(.41,.287,.163)*spot,entry);
      }
      if(level==1. && p.x>77.2 && p.x<81.53 && p.z>95.31 && p.z<109.01){
        float sidelight=exp(-abs(p.x-81.5)*.58-abs(p.z-97.)*.67);
        light=vec3(.089,.076,.062)+vec3(.29,.36,.47)*dayLight*sidelight+vec3(.58,.42,.27)*spot;
      }
      if(level==1. && p.x>79.&&p.x<81.53&&p.z>95.31&&p.z<98.65){
        float warm=exp(-2.13*distance(p.xz,vec2(80.68,97.)));
        light=light*.65+vec3(.64,.38,.15)*warm*max(n.y,.09);
      }
      float occlusion=.66+.34*smoothstep(0.,.38,h);
      occlusion*=.84+.16*smoothstep(0.,.28,top);
      // One continuous stairwell across the floor boundary. Keep a cooler
      // daylight return on the stone and a separate wash above the stringer.
      if(p.z>131.6 && p.z<142.5 && p.x>73.2 && p.x<80. && p.y>8.48){
        float sy=p.y-8.59;
        float shaft=smoothstep(73.2,74.7,p.x)*(1.-smoothstep(79.45,80.,p.x))
          *smoothstep(131.6,132.65,p.z)*(1.-smoothstep(141.5,142.5,p.z));
        float reveal=exp(-4.3*abs(sy-7.)-2.2*abs(p.x-79.19));
        float returnZ=clamp((p.z-${lobbyStair.upperStart})/${(turn.bend-lobbyStair.upperStart).toFixed(3)},0.,1.);
        float underside=mix(${rise},${lobbyStair.landing},returnZ)-.38;
        float under=smoothstep(76.86,77.44,p.x)*(1.-smoothstep(underside-.35,underside+.1,sy));
        float low=1.-smoothstep(2.45,4.05,sy);
        float bounce=exp(-2.1*abs(sy-underside+.3)-2.5*abs(p.x-79.2));
        float slotLight=exp(-5.*abs(sy-4.56))+exp(-5.*abs(sy-6.13));
        slotLight*=exp(-4.*abs(p.z-${lobbyStair.screen}+.105))*max(0.,-n.z);
        vec3 skyFill=vec3(.28,.44,.68)*dayLight*(.17+.89*max(-n.x,0.)+.21*max(n.y,0.));
        vec3 stair=vec3(.104,.083,.069)+skyFill*(.23+.77*low)*(1.-.41*under)
          +vec3(1.,.65,.32)*(1.39*reveal+.31*bounce+.92*slotLight);
        light=mix(light,stair+(.105+.088*low)*light,shaft);
        occlusion=mix(occlusion,.67+.33*smoothstep(0.,.42,sy),shaft);
      }
      if(level==1. && p.z>135. && p.x<81.) {
        // Daylight from the last window bay through the clear check-in aisle.
        vec2 pillar=p.xz-vec2(${thaniDesk.pier.join(',')});
        float spill=exp(-.145*max(0.,p.x-58.)-.32*max(0.,abs(p.z-140.73)-1.45));
        if(p.x<63. && p.z>142.6 && n.y>.7 && h<.05){
          float gap=length(max(abs(p.xz-vec2(${thaniDesk.bench.join(',')}))-vec2(1.51,.45),0.));
          occlusion*=.48+.52*smoothstep(.0,.29,gap);
        }
        light+=vec3(.36,.69,1.34)*dayLight*spill*(.74-.38*n.x+.36*n.y);
        light+=vec3(1.,.31,.14)*exp(-abs(top-.1)*5.-dot(pillar,pillar));
        if(p.z>144.18&&abs(p.x-70.17)<4.97){
          float edge=min(abs(p.x-65.32),abs(p.x-75.03));
          float side=exp(-edge*3.3), strip=exp(-abs(h-.89)*3.4);
          float wall=1.-smoothstep(.09,.32,abs(p.z-144.74));
          vec3 breeze=vec3(.23,.43,.72)*dayLight*max(.16,-n.z)*(.86+.13*cos(.67*p.x));
          vec3 border=vec3(1.,.285,.14)*(1.02*side+1.0*strip);
          light=mix(light,.14*light+vec3(.186,.163,.14)+breeze+border,wall);
        }
        if(p.x>75.24&&p.z>142.12) {
          float reveal=abs(p.z-143.93)+abs(h-3.52);
          light+=vec3(1.,.27,.11)*1.1*exp(-3.3*reveal);
          light+=vec3(.89,.56,.18)*exp(-.88*abs(p.x-77.63)-2.2*abs(p.z-145.37));
        }
      }
      if(p.y>7.25&&p.y<12.13&&p.x>86.22&&p.x<93.93&&p.z>8.8&&p.z<16.73){
        float roof=max(1.-smoothstep(90.27,90.65,p.x),smoothstep(12.78,13.14,p.z));
        light+=vec3(1.,.982,.94)*dayLight*roof*(1.45+.73*n.y+.43*n.x);
      }
      if(bay){
        // The end screen looks onto a recessed roof garden. Shade
        // the opening at each pier, including the last one by the door.
        float pier=min(abs(p.x-${(southLink.end+southLink.junction)/2}),abs(p.x-101.5));
        float sideLight=exp(-.358*abs(p.z-${southLink.glazing}))*(.67+.38*n.y+.51*n.z);
        float westLight=exp(-.364*abs(p.x-${southLink.end}))*(.71+.34*n.y-.47*n.x);
        float sideShade=mix(.57,1.,smoothstep(.06,.46+.32*abs(${southLink.glazing}-p.z),pier));
        float slats=abs(fract((p.x-.34*(${southLink.glazing}-p.z)-${southLink.end})/.736)-.5);
        float daylight=dayLight*(sideLight*sideShade*(.87+.13*smoothstep(.02,.32,slats))+westLight);
        vec3 daylightWash=vec3(.985,.978,.942)*daylight*1.11;
        light=mix(light,vec3(.135,.103,.08)+daylightWash+vec3(1.,.76,.51)*spot*.92,
          1.-smoothstep(100.88,102.07,p.x));
      }
      if(foyer){
        float throughDoor=exp(-.6*abs(p.z-8.82))*(1.-smoothstep(1.05,1.8,abs(p.x-94.4)));
        float hallLight=1.-smoothstep(4.33,6.96,p.z);
        vec3 reflected=vec3(.32,.25,.177)+vec3(1.,.817,.622)*spot*.81+
          vec3(.52,.55,.58)*dayLight*(throughDoor+hallLight)*(.7+.35*n.y);
        light=mix(light,reflected,.78*smoothstep(4.43,5.05,p.z));
      }
      if(stairSide){
        // The stair has a long open west face. Fade daylight below the
        // cut and around the landing separately from the ceiling strips.
        float transom=smoothstep(7.,9.53,p.y);
        float opening=exp(-.37*max(0.,p.x-101.5))*smoothstep(11.47,13.41,p.z);
        float pier=min(abs(p.z-20.8),abs(p.z-12.84));
        float shaft=dayLight*(.127+.236*transom+.85*transom*opening*smoothstep(.06,.52,pier));
        float planter=min(distance(p.xz,vec2(105.49,16.29)),distance(p.xz,vec2(${southLink.palms[1]})));
        float edge=min(106.11-p.x,.707*(92.75-p.x+p.z));
        float footShade=1.-(.63*exp(-6.*max(0.,planter-.23))+.38*exp(-9.*abs(edge)))*max(n.y,0.);
        vec3 cove=vec3(.117,.094,.071)+vec3(.965,.964,.952)*shaft*(.9+.42*n.y-.53*n.x)
            +vec3(1.,.786,.56)*spot*.77;
        light=mix(light,cove*footShade,stairBlend);
      }
      vec2 faceUV=abs(n.y)>.6?p.xz:vec2(p.x+p.z,p.y);
      float speck=cellHash(floor(faceUV*350.));
      outgoingLight*=light*occlusion*(.965+.07*speck);
      #if defined(PAVING) || defined(STONE)
        vec2 stone=faceUV*vec2(1.64,2.12);
        float grit=marble(stone*7.)*.16+marble(stone*21.)*.054;
        float strata=marble(stone*.87+grit)+.37*marble(stone*2.3)+grit;
        float vein=exp(-abs(strata-.73)*44.);
        outgoingLight*=.837+.19*strata+.14*vein+.12*grit;
        #ifdef STONE
          if(court && !span && abs(n.z)>.95 && drive.y<95.49){
            float sheen=pow(max(0.,-R.z),7.)*dayLight;
            outgoingLight+=vec3(.046,.059,.074)*sheen*(.4+speck*.28+grit);
          }
          if(level==1.&&abs(p.z-144.77)<.013&&abs(p.x-70.17)<4.89){
            vec2 uv=(p.xy-vec2(65.32,8.59))/vec2(.97,.76);
            vec2 edge=abs(fract(uv+.5)-.5);
            float grooves=sin(151.*h+.24*strata)*(1.-smoothstep(.012,.054,fwidth(h)));
            outgoingLight*=(.965+.065*cellHash(floor(uv))+.072*grooves)
              *(.84+.16*smoothstep(.001,.005+fwidth(h),min(edge.x,edge.y)));
          }
          if(((lobbyBay&&p.z>109.)||(level==1.&&p.z>137.55&&p.z<138.94&&p.x>66.4&&p.x<73.7))&&abs(n.y)<.1){
            vec2 courses=faceUV/vec2(.648,.347);
            courses.x+=mod(floor(courses.y),2.)*.5;
            vec2 edge=abs(fract(courses+.5)-.5);
            float joint=min(edge.x,edge.y);
            outgoingLight*=(.813+.343*cellHash(floor(courses)))*(.81+.19*smoothstep(.001,.006+fwidth(joint),joint));
          }
          if(lobbyBay&&p.z<109.){
            // Above one texel per sample the grain aliases into dark bands.
            float grain=1.-smoothstep(.45,1.15,350.*length(fwidth(faceUV)));
            outgoingLight*=.88+.22*grain*(speck-.5);
          }
          float fleck=marble(stone*4.+strata*1.7);
          outgoingLight*=1.+lounge*(.24*fleck+.23*strata-.34+.09*sin(p.y*83.+fleck)*grit);
          outgoingLight+=lounge*vec3(.09,.108,.14)*dayLight*pow(max(0.,-R.x),6.)*fleck;
        #endif
      #endif
      #if defined(WINDOW) || defined(RAIL)
        float angle=clamp(1.-abs(dot(n,R)),0.,1.);
        vec3 ceilRay=p+R*max(.04,top)/max(.03,R.y);
        float frame=1.-smoothstep(.016,.052,abs(fract(ceilRay.z/1.7)-.5));
        float glint=exp(-abs(abs(ceilRay.z-122.81)-3.19)*11.)*smoothstep(.01,.27,R.y);
        outgoingLight=vec3(.11,.19,.21)+vec3(.47,.61,.76)*dayLight*(1.-frame)*max(0.,-R.x)+vec3(1.,.62,.31)*(glint+spot*.38);
        #ifdef RAIL
          if(abs(p.z+4.01)<.035 && p.x>117.1 && p.x<136. && p.y>8.58){
            // The office reflects the half-round ceiling and the brass cap.
            vec3 ceiling=p+R*(12.38-p.y)/max(.005,R.y);
            float crescent=(1.-smoothstep(.925,1.,length((ceiling.xz-vec2(124.88,.05))/vec2(6.61,4.37))))
                         *smoothstep(.02,.12,ceiling.z)*smoothstep(.015,.065,R.y);
            float rail=exp(-38.*abs(p.y+R.y*2.81/max(.015,R.z)-9.643));
            outgoingLight=vec3(.018,.047,.064)+vec3(.76,.9,1.06)*crescent*(.25+dayLight)+vec3(.52,.39,.27)*rail;
            diffuseColor.a=.166+.347*pow(angle,3.)+.13*crescent;
          }else if((bay||stairSide) && p.y>8.45){
            float cap=pow(angle,3.);
            outgoingLight=vec3(.031,.067,.049)+dayLight*(.103+.28*cap)*vec3(.65,.82,.89)
                +vec3(.72,.63,.46)*spot*.17;
            diffuseColor.a=.098+.356*cap;
          }else if(level==1. && p.x>82.2 && p.z>120.69 && p.z<${liftHall.endZ}){
            // The dark bay looks across the two rugs at a grazing angle.
            outgoingLight=vec3(.018,.024,.027)+vec3(.14,.21,.29)*dayLight*max(0.,-R.x)*angle
              +vec3(.83,.56,.35)*glint;
            diffuseColor.a=.46+.38*angle;
          }else if(p.x>74.6&&p.x<79.3&&p.z>132.47&&p.z<141.25&&p.y>8.58){
            // The return and opaque stair wall screen most of the sea.
            float reflected=smoothstep(.14,.66,-R.x)*(1.-smoothstep(11.,12.9,p.y));
            float head=exp(-57.*abs(R.y-.235));
            outgoingLight=vec3(.044,.056,.062)+dayLight*vec3(.21,.31,.42)*reflected
              +vec3(.78,.442,.198)*head;
            diffuseColor.a=.105+.382*pow(angle,3.);
          }else if(span){
            outgoingLight=vec3(.073,.084,.092)+dayLight*vec3(.098,.123,.156)*max(R.x,0.);
            diffuseColor.a=.065+.55*pow(angle,3.);
          }else if(abs(p.z-109.)<.05&&p.x<73.){
            vec3 hitDoor=p+R*6.8;
            float lintel=smoothstep(.04,.105,abs(fract(hitDoor.y/2.73+.5)-.5));
            float frameX=smoothstep(.026,.093,abs(fract(hitDoor.x/1.624+.5)-.5));
            float gleam=lintel*frameX*max(0.,-R.x+.22)*dayLight;
            outgoingLight=vec3(.022,.031,.042)+vec3(.53,.71,.83)*gleam+vec3(1.,.61,.24)*glint;
            diffuseColor.a=.32+.32*angle;
          }else{
          float fresnel=.045+.87*pow(angle,4.);
          vec3 hit=p+R*(57.36-p.x)/min(-.025,R.x);
          float pane=step(R.x,-.02)*smoothstep(8.55,8.72,hit.y)*(1.-smoothstep(12.23,12.42,hit.y));
          float bar=0.;
          ${railWindowMask}
          bar*=smoothstep(.025,.078,abs(hit.y-(${floor}+${rise}+${lobbyWindow.transom})));
          outgoingLight+=lounge*dayLight*vec3(.47,.71,.94)*pane*bar;
          if(abs(p.x-62.14)<.03 && p.z<125.16 && p.z>119. && level==1.){
            float silhouette=marble(hit.zy*vec2(3.1,2.3))*.66+.34*marble(hit.zy*8.);
            outgoingLight=mix(vec3(.032,.042,.04),vec3(.51,.76,.96),dayLight*pane*bar*smoothstep(.3,.64,silhouette));
            diffuseColor.a=.104+.17*fresnel+.093*dayLight*pane;
          } else diffuseColor.a=mix(.106+.52*pow(angle,2.)+.22*glint, .037+fresnel+.1*glint,lounge);}

        #else
          diffuseColor.a=.039+.47*pow(angle,3.);
          if(p.x>115. && p.x<136. && abs(p.z+10.55)<.05 && p.y>9.){
            float wash=smoothstep(9.22,10.94,p.y);
            outgoingLight=vec3(.024,.05,.094)+vec3(1.32,2.17,2.92)*dayLight*(.52+.77*wash);
            diffuseColor.a=.91;
          }
          bool lowWest=abs(p.x-90.55)<.028&&p.z> -3.5&&p.z<5.36;
          bool lowEast=abs(p.x-98.48)<.028&&p.z< -4.67&&p.z> -9.7;
          bool highSouth=abs(p.z+5.58)<.025&&p.x>98.93&&p.x<105.53;
          if(p.y>8.8&&p.y<11.76&&(lowWest||lowEast||highSouth)){
            float wash=smoothstep(9.22,11.36,p.y);
            float fleck=.78+.22*sin(1.84*p.z+.69*p.x);
            outgoingLight=vec3(.053,.074,.085)+dayLight*vec3(1.53,2.03,2.6)*(.58+.64*wash)*fleck
                          +vec3(.49,.32,.18)*spot;
            diffuseColor.a=(lowWest?.57:highSouth?.26:.39)+.17*pow(angle,3.);
          }
          // Daylit recess shared by the low lounge and the return pane.
          // The frames, jambs and foliage behind these sheets are geometry.
          bool waitingBay=abs(p.z-11.933)<.021&&p.x>82.51&&p.x<86.36&&p.y>8.11&&p.y<9.53;
          bool returnPane=abs(p.x-82.)<.018&&p.z>11.73&&p.z<17.52&&p.y>7.15&&p.y<10.1;
          if(waitingBay||returnPane){
            float wash=smoothstep(7.94,9.83,p.y);
            outgoingLight=.23*outgoingLight+dayLight*vec3(.69,1.14,1.59)*(.59+.67*wash);
            diffuseColor.a=.16+.16*angle+dayLight*(waitingBay?.165:.06);
          }
          // C7. Intersect the reflected ray with the two opposite window
          // bays. Bars and jambs remain tied to the wall as the viewer turns.
          if(p.y>8.62 && p.y<11.81 && p.x>101.24 && p.x<106.02 && p.z>-.06 && p.z<2.25){
            vec3 front=normalize(vec3(p.x-106.,0.,p.z-6.2));
            vec3 ray=reflect(normalize(roomPos-cameraPosition),front);
            vec3 hit=p+ray*((-5.58-p.z)/min(-.002,ray.z));
            float dx=min(abs(hit.x-100.22),abs(hit.x-104.26));
            float dh=hit.y-8.59;
            float bar=abs(fract((dh-.46)/.313+.5)-.5)*.313;
            float pane=smoothstep(.0,.05,min(1.216-dx,min(dh-.35,3.04-dh)))
                      *smoothstep(.018,.05,abs(dx-.46))*smoothstep(.018,.048,bar)
                      *smoothstep(.08,.3,-ray.z);
            float sheen=pow(1.-abs(dot(front,normalize(roomPos-cameraPosition))),3.);
            outgoingLight=vec3(.023,.054,.064)+vec3(.89,1.36,1.85)*dayLight*pane
                          +spot*.21*vec3(.98,.88,.67);
            diffuseColor.a=.187+.34*sheen+.17*dayLight*pane;
          }
          if(((p.x>112.3 && p.x<113.98 && abs(p.z+5.58)<.03)||(abs(p.x-108.65)<.61&&abs(p.z+6.066)<.03)) && p.y>9.1){
            outgoingLight=vec3(.046,.082,.135)+vec3(2.,2.22,2.46)*dayLight;
            diffuseColor.a=.76;
          }
          if(timberCourt&&abs(p.z+10.98)<.08){
            float ground=p.y-4.26;
            float bank=marble(p.xy*6.7);
            vec3 outlook=mix(vec3(.17,.29,.41),vec3(.11,.28,.135)*(.51+bank),
              smoothstep(.5,.77,ground)*(1.-smoothstep(.88,1.22,ground-.31*bank)));
            outlook=mix(outlook,vec3(.58,1.05,1.54),smoothstep(1.05,1.39,ground-.21*bank));
            outgoingLight=.14*outgoingLight+dayLight*outlook;
            diffuseColor.a=.83+.12*angle;
          }
          if(timberCourt&&abs(p.x-88.025)<.04&&p.z< -4.93){
            outgoingLight=vec3(.02,.05,.08)+dayLight*vec3(.64,1.,1.55);
            diffuseColor.a=.81;
          }
          // Diffusing glass at the G-floor waiting recess. It shares
          // the physical stair enclosure rather than mirroring another grid.
          if(level<.5 && abs(p.x-70.15)<.04 && p.z>126.55 && p.z<131.72){
            float wash=smoothstep(.71,3.46,h);
            outgoingLight=vec3(.043,.057,.066)+vec3(.197,.423,.704)*dayLight*(.42+.86*wash)+vec3(.48,.33,.17)*spot;
            diffuseColor.a=.8+.15*angle;
          }
          if(p.x<58.0){
            outgoingLight+=dayLight*lounge*vec3(.22,.39,.56)*(.25+.75*smoothstep(8.83,10.95,p.y));
            diffuseColor.a=mix(diffuseColor.a,.046+.28*pow(angle,3.),lounge);
          }
          // Clear outward glazing. Blend the room reflection once, keeping
          // transmitted daylight independent of the reflected sky.
          bool aquaPane=level>1.5 && p.x<58. && p.z>126. && p.z<157.7;
          if(aquaPane || oceanRoom){
            float grazing=pow(angle,4.);
            vec3 bounce=mix(vec3(.039,.046,.054),vec3(.16,.204,.246),dayLight);
            float rim=smoothstep(.05,.47,R.y)*(1.-frame);
            outgoingLight=bounce+vec3(.19,.27,.39)*rim*dayLight+
              vec3(1.,.67,.37)*(.39*spot+.42*glint);
            diffuseColor.a=.034+.56*grazing;
          }
        #endif
      #endif
      #if defined(CLOTH) || defined(RUG)
        bool saddle=level==1. && p.x>60.98 && p.x<62.1 && p.z>119.12 && p.z<125.55;
        float thread=saddle ? .51:cellHash(floor(faceUV*255.));
        outgoingLight*=.76+.42*thread;
        outgoingLight+=vec3(.06,.045,.035)*pow(1.-abs(dot(n,R)),4.);
        #ifdef CLOTH
          if(salon && p.y<6.78){
            float ripple=p.x*14.+3.*sin(5.2*p.z+sin(4.*p.x))+sin(11.*p.z);
            outgoingLight*=.72+.42*smoothstep(-.91,-.32,sin(ripple));
          }
          if(p.y<5.&&distance(p.xz,vec2(70.55,120.02))<3.){
            float wave=sin(6.*p.x+2.*cos(3.7*p.z)+sin(2.*p.z));
            outgoingLight*=mix(vec3(.52,.63,.76),vec3(1.94,1.73,1.58),smoothstep(-.4,-.32,wave));
          }
          vec2 weave=faceUV*vec2(485.,740.);
          float lint=sin(weave.x)*cos(weave.y)/(1.+length(fwidth(weave)));
          if(saddle){
            lint=.33*(marble(faceUV*149.)-.5);
            outgoingLight*=.89+.14*marble(faceUV*19.);
            outgoingLight+=vec3(.11,.093,.077)*pow(max(0.,-R.x),5.)*dayLight;
          }
          float rim=pow(1.-abs(dot(n,R)),3.);
          if(oceanRoom){
            outgoingLight*=.92+.16*lint+.17*thread+.07*marble(faceUV*72.);
            outgoingLight+=vec3(.052,.048,.045)*(.38+dayLight)*rim;
          }
          outgoingLight*=1.+lounge*(.23*lint+.2*thread-.11+.092*marble(faceUV*58.));
          outgoingLight+=lounge*vec3(.048,.041,.034)*(.2+aperture)*rim;
        #endif
        #ifdef RUG
          // This runner sits over the slab. Shade the actual feet and
          // plinths here rather than stamping circles on the timber.
          if(abs(p.y-6.766)<.025 && p.x>59.3 && p.x<63.8 && p.z>2.1 && p.z<8.1){
            float contact=5.,shade=5.;
            ${carpetSets.map(({x,z,stool,chairs})=>`{
              vec2 delta=p.xz-vec2(${x},${z});
              contact=min(contact,length(delta)-.265);
              ${stool?`contact=min(contact,distance(p.xz,vec2(${stool.x},${stool.z}))-.19);`:''}
              ${chairs.map(q=>`{
                vec2 v=p.xz-vec2(${q.x},${q.z});
                vec2 seat=abs(mat2(${q.c},${q.s},${-q.s},${q.c})*v);
                shade=min(shade,length(max(seat-vec2(.21,.18),0.)));
                contact=min(contact,distance(seat,vec2(${q.footX},${q.footZ})));
              }`).join('\n              ')}
            }`).join('\n            ')}
            outgoingLight*=(1.-.43*exp(-6.*shade))*(1.-.76*exp(-23.*max(0.,contact)));
          }
          if(p.x>101.23&&p.x<111.53&&p.z>0.&&p.z<8.&&p.y>8.55){
            float contact=min(length(p.xz-vec2(108.14,2.69))-.65,length(p.xz-vec2(108.34,4.66))-1.23);
            outgoingLight*=(.72+.2*marble(42.*faceUV))*(1.-.67*exp(-5.*max(contact,0.)));
          }else outgoingLight*=.65+1.31*marble(9.*faceUV+marble(faceUV*3.))+.52*abs(sin(13.*faceUV.y+4.*marble(faceUV)));
          if(salon && p.y<6.78){
            float ripple=p.x*14.+3.*sin(5.2*p.z+sin(4.*p.x))+sin(11.*p.z);
            outgoingLight*=.72+.42*smoothstep(-.91,-.32,sin(ripple));
          }
          if(p.y<5.&&distance(p.xz,vec2(70.55,120.02))<3.){
            float wave=sin(6.*p.x+2.*cos(3.7*p.z)+sin(2.*p.z));
            outgoingLight*=mix(vec3(.52,.63,.76),vec3(1.94,1.73,1.58),smoothstep(-.4,-.32,wave));
          }
          if(oceanRoom && p.z<140.4){
            // Short pile on the long woven runner under the two window groups.
            vec2 q=p.xz*vec2(147.,224.);
            float yarn=sin(q.x)*sin(q.y)/(1.+length(fwidth(q)));
            outgoingLight*=.79+.43*marble(p.xz*53.)+.19*yarn;
          }else if(oceanRoom && distance(p.xz,vec2(${ocean.rug}))<3.18){
            vec2 q=fract((p.xz-vec2(${ocean.rug}))/1.54+.5)-.5;
            float r=length(q);
            vec2 polar=vec2(atan(q.y,q.x+.00001)*6.37,r*14.);
            vec2 dots=fract(polar)-.5;
            float bead=1.-smoothstep(.13,.25+min(.25,fwidth(polar.y)),length(dots));
            float ring=bead*smoothstep(.122,.151,r)*(1.-smoothstep(.42,.49,r));
            outgoingLight=mix(.73*outgoingLight,vec3(.26,.32,.44)*light,.46*ring);
          }
          vec2 weave=faceUV*vec2(1.6,1.26);
          float petals=abs(sin(3.14*weave.x+1.12*sin(weave.y*6.28))*cos(3.14*weave.y));
          float threadline=1.-smoothstep(.05,.115,abs(petals-.49));
          if(level==1. && p.x>70. && p.x<72.8 && p.z>127.76 && p.z<131.64){
            // Dark rosettes run to the cut edges of the rug in 08:05.
            vec2 q=p.xz-vec2(${suite.rug.slice(0,2).join(',')});
            vec2 tile=fract(q*vec2(.77,.81)+.5)-.5;
            float r=length(tile);
            float a=atan(tile.y,tile.x+.00001);
            float band=r+.081*cos(6.*a)+.021*cos(12.*a);
            float petal=min(abs(band-.36),abs(band-.205));
            float line=1.-smoothstep(.015,.033+fwidth(r),petal);
            float nearest=length(max(vec2(0.),abs(p.xz-vec2(${suite.sofa.join(',')}))-vec2(.47,1.07)));
            ${[ [suite.table,.36,.695], ...suite.stools.map(p=>[p,.305,.37]), ...suite.chairs.map(p=>[p,.42,.4]) ].map(([p,w,d])=>
              `nearest=min(nearest,length(max(vec2(0.),abs(p.xz-vec2(${p.join(',')}))-vec2(${w},${d}))));`).join('')}
            outgoingLight*=mix(vec3(.98,1.25,1.68),vec3(.097,.132,.174),line)*(.27+.73*smoothstep(.0,.27,nearest));
          }else outgoingLight*=mix(1.,.57+1.89*threadline,lounge);
          if(level==1. && p.x>73.4 && p.x<77.4 && p.z>115.9 && p.z<122.){
            vec2 local=p.xz-vec2(75.45,p.z<118.95?${balcony.couches[0][1]}:${balcony.couches[1][1]});
            float flower=abs(sin(4.*length(local)+.86*cos(5.*atan(local.y,local.x+.0001))));
            float petals=1.-smoothstep(.107,.187,flower);
            float foot=length(max(abs(local-vec2(.16,0.))-vec2(.261,.46),vec2(0.)));
            foot=min(foot,length(max(abs(local+vec2(1.04,0.))-vec2(.39,.956),vec2(0.))));
            foot=min(foot,max(0.,length(vec2(local.x-1.18,abs(local.y)-.585))-.34));
            outgoingLight*=mix(vec3(.41,.52,.66),vec3(2.18,2.31,2.39),petals)*(.26+.74*smoothstep(.0,.22,foot));
          }
          if(level==1. && !oceanRoom && p.x<62. && p.z>127.7) {
            vec2 d=p.xz-(p.z<132.14?vec2(${seatX(windowSeats[0])},${windowSeats[0]}):vec2(${seatX(windowSeats[1])},${windowSeats[1]}));

            float r=length(d);
            float flower=abs(r-1.02-.35*cos(6.*atan(d.y,d.x)));
            outgoingLight=mix(vec3(.054,.026,.015),vec3(.048,.16,.174),1.-smoothstep(.13,.17,flower))*(light+.1)*(.65+.27*thread)*smoothstep(.24,.53,r);
          }
        #endif
      #endif
      #ifdef LEAF
        if(court&&drive.y<78.1)outgoingLight*=.32+.3*marble(p.xy*2.14);
        if(localPos.z>1.5){
          float rib=abs(localPos.x);
          float t=localPos.y;
          float midrib=1.-smoothstep(.008,.025+fwidth(rib),rib);
          float veins=sin(83.*(t-.36*rib-.11*localPos.x*localPos.x));
          float gloss=pow(max(0.,dot(R,normalize(vec3(-.57,.86,.44)))),16.);
          vec3 tint=gl_FrontFacing?vec3(.83,.95,.86):vec3(1.13,1.16,.91);
          outgoingLight*=tint*(.64+.5*t+.26*abs(n.y)+.34*midrib+.061*veins);
          outgoingLight+=vec3(.055,.071,.039)*gloss*(.26+.74*dayLight);
        }else{
          float vein=abs(localPos.x);
          outgoingLight*=1.08+.081*sin(100.*(localPos.y-vein))+.21*abs(n.y)+.52*smoothstep(-.46,.5,localPos.y)+.37*sky*abs(n.x);
          outgoingLight+=vec3(.025,.032,.006)*pow(max(0.,dot(R,normalize(vec3(-.5,1.,.2)))),9.);
        }
      #endif
      #ifdef TIMBER
        if(screenRun && h>2.92 && n.y<-.8){
          // Reflected uprights in the timber underside fade towards the inner wall.
          float v=returnRun?-R.x:-R.z;
          float reflected=along+(returnRun?-R.z:R.x)*across/max(.22,v);
          float post=abs(fract(reflected/.675+.5)-.5);
          float sheen=dayLight*smoothstep(.08,.47,v)*exp(-.5*abs(across));
          outgoingLight+=vec3(.37,.26,.18)*sheen*(.23+.77*smoothstep(.0,.26,post));
        }
        float grain=faceUV.x*136.+sin(faceUV.y*2.+faceUV.x*8.)+sin(faceUV.x*44.);
        if(timberCourt&&p.x>=82.&&p.x<=83.43&&p.z<=-3.){
          float veneer=marble(vec2(p.x+p.z,p.y*.13)*5.);
          outgoingLight*=.87+.28*veneer+.027*sin(grain);
        }else outgoingLight*=.92+.08*sin(grain)+.058*cos(grain*2.17)+.09*sin(grain*.24);
        outgoingLight+=.035*pow(max(0.,1.-abs(dot(n,R))),3.);
      #endif
      #ifdef PAVING
        vec2 uv=p.xz/(hall?vec2(.29,1.32):beach?vec2(.91,1.16):level>1.5?vec2(.76):vec2(1.48,.93));
        if(timberCourt&&!lower&&p.z>2.8&&p.x>82. && p.x<90.54){
          float table=100.;
          ${landing.tables.map(([x,z])=>'table=min(table,length(p.xz-vec2('+x+','+z+')));').join('\n          ')}
          float trough=length(max(abs(p.xz-vec2(${(landing.palm[0]+landing.palm[1])/2},${landing.palm[2]}))-vec2(${(landing.palm[1]-landing.palm[0])/2},.272),vec2(0.)));
          outgoingLight*=1.-.31*exp(-3.9*max(0.,table-.55))-.32*exp(-4.2*trough);
        }
        if(p.x>76.&&p.x<82.6&&p.z>.18&&p.z<6.9&&abs(p.y-7.23)<.12){
          vec2 inset=abs(p.xz-vec2(80.025,4.765))-vec2(2.04,1.47);
          float outline=max(inset.x,inset.y);
          if(abs(outline)<.052)outgoingLight*=vec3(.17,.147,.11);
          outgoingLight*=1.-.35*exp(-5.*max(0.,outline));
        }
        if(timberCourt&&lower){
          uv=p.xz/vec2(.48,.54);
          uv.x+=.5*mod(floor(uv.y/2.),2.);
          float chip=cellHash(floor(uv));
          float grain=marble(p.xz*7.+chip*17.);
          outgoingLight*=mix(vec3(.245,.23,.237),vec3(.74,.674,.584),chip)*(.68+.61*grain);
          float door=exp(-.31*abs(p.z+10.98)-.93*abs(p.x-86.88));
          outgoingLight+=dayLight*vec3(.14,.33,.61)*door*(.42+grain);
          outgoingLight*=.61+.39*smoothstep(0.,.53,min(p.x-83.42,87.74-p.x));
        }
        if(span)uv=crossingUV/vec2(.92,.305);
        if(screenRun)uv=vec2(across,along)/vec2(.917,.391);
        if(lounge>.5)uv=p.xz/vec2(1.14,.94);else if(!(timberCourt&&lower))uv.x+=.5*floor(uv.y);
        vec2 line=min(fract(uv),1.-fract(uv));
        float joint=min(line.x,line.y);
        float variation=sin(p.x*4.+p.z*2.3+sin(p.x*9.)+sin(p.z*13.));
        outgoingLight*=.94+.075*cellHash(floor(uv))+.022*variation;
        float seam=(beach?.126:.22)*(1.-smoothstep(.001,.002+fwidth(joint),joint));
        outgoingLight*=1.-seam*(1.-lounge*.69);
        if(northRoom&&!upperNorth&&p.z< -16.32&&p.z> -31.04){
          float strip=min(abs(p.x-85.89),abs(p.x-89.51));
          float crossBand=min(abs(p.z+21.7),min(abs(p.z+27.14),abs(p.z+30.88)));
          if(p.x>85.74&&p.x<89.66&&(strip<.14||crossBand<.16))outgoingLight*=vec3(.066,.065,.078);
          if(p.x>89.64&&p.x<93.1&&p.z< -21.7&&p.z> -27.14)
            outgoingLight*=.96-.61*step(.7,fract(p.x*3.2));
        }
        if(reception){
          float bow=p.z+16.47+.066*pow(abs(p.x-67.96),2.);
          float band=min(min(abs(p.x-66.34),abs(p.x-74.36)),min(abs(p.z+14.68),abs(p.z+8.17)));
          if(bow<0. && abs(p.x-67.96)<6.48){
            vec2 q=mat2(.866,.5,-.5,.866)*p.xz/.218;
            vec2 base=floor(q);
            bool flip=mod(base.x-base.y,6.)<3.;
            vec2 board=flip?q:q.yx;
            board.x+=flip?-floor(board.y):1.-floor(board.y);
            board.x/=3.;
            float grain=sin(board.y*77.+sin(board.x*7.));
            float gap=max(abs(fract(board.x)-.5),abs(fract(board.y)-.5));
            outgoingLight*=vec3(.68,.52,.416)*(.69+.37*cellHash(floor(board))+.031*grain-.18*smoothstep(.477,.51,gap));
          }else if(p.x>61.5&&band<.54)outgoingLight*=vec3(.43,.342,.287);
          if(abs(p.x-67.96)<6.48&&abs(bow)<.119)outgoingLight*=vec3(.31,.26,.23);
        }
        // Follow the height of the curved timber landing around the
        // proa, including the section that reaches beyond the salon.
        bool boatDeck=beach && abs(p.y-6.99)<.015 && p.x>61.72 && p.x<75.33 &&
          p.z> -4.92 && (p.z<5.6 || (p.x>63. && p.x<74.41 && p.z<11.51));
        float finish=.0;
        if(hall && p.y>6.78 || beach && abs(p.y-6.99)<.015 &&
           p.x>63. && p.x<74.41 && p.z>=5.6 && p.z<11.51){
          vec2 board=p.xz/vec2(.159,1.42);
          board.y+=cellHash(vec2(floor(board.x),.31));
          float joint=max(abs(fract(board.x)-.5),abs(fract(board.y)-.5));
          float tone=.89+.19*cellHash(floor(board))+.045*sin(84.*p.x+sin(6.*p.z));
          if(boatDeck){
            // Cut the grain along the existing long joints. Filter the
            // fibres in the distance and vary the varnish per board.
            finish=cellHash(floor(board)+vec2(3.41,15.));
            float fibres=board.x*39.+2.6*sin(p.z*2.5+finish*5.)+.78*sin(board.x*9.+p.z*4.);
            float figure=sin(board.x*9.+.89*sin(p.z*2.)+finish*6.);
            tone*=.92+.13*finish+.063*figure+.051*sin(fibres)*(1.-smoothstep(.9,3.,fwidth(fibres)));
          }
          outgoingLight*=vec3(.38,.312,.282)*tone*(1.-.15*smoothstep(.477,.5,joint));
        }

        if(level>1.5&&p.x<74.19&&p.z<=${dining.neighbour[1]}&&p.z>109.){
          vec2 tile=abs(fract(p.xz*2.32)-.5);
          float line=max(max(tile.x,tile.y),dot(tile,vec2(.701)));
          outgoingLight*=vec3(.20,.131,.097)*(.76+.33*smoothstep(.452,.464,line));
        }
        if(restaurant){
          if(p.x>64.0||p.z<136.){
            vec2 square=abs(fract((p.xz-vec2(.21,.04))/.89)-.5);
            float k=max(square.x,square.y);
            outgoingLight*=mix(vec3(.119,.139,.162),vec3(1.12),smoothstep(.151,.157+fwidth(k),k));
          }else{
            float grain=sin(121.*p.z+sin(p.x*2.)+sin(45.*p.z));
            outgoingLight*=vec3(.665,.375,.211)*(.88+.055*grain+.15*step(.013,fract(p.z*6.)));
          }
        }
        if(northRoom&&!upperNorth){
          float edge=min(abs(p.z+38.55),abs(p.z+27.32)+max(0.,abs(p.x-93.14)-3.55));
          if(edge<.149 || (p.x<85.86&&abs(p.z+31.01)<.14))outgoingLight*=vec3(.072,.068,.081);
          if(abs(p.x-98.78)<2.09 && abs(p.z+26.36)<.185)outgoingLight*=.094;
        }
        if(beach&&!northRoom&&p.x>98.5&&p.z<8.81)outgoingLight*=mix(vec3(.67,.555,.467),vec3(.47,.342,.237),smoothstep(98.5,101.,p.x));
        float atlasIndex=beach?3.:level;
        vec2 atlas=(p.xz-vec2(atlasIndex==2.?30.:beach?45.:56.,beach?-42.:108.))*(beach?11.05:atlasIndex==2.?14.:18.)/1536.+.5*vec2(mod(atlasIndex,2.),step(2.,atlasIndex));
        float ao=(beach&&!lower&&!upperNorth&&p.x<103.&&p.z> -41.9)||p.z>109.?texture2D(shadowAtlas,atlas).r:1.;
        bool spaWood=level<.5&&abs(p.x-${spa.x})<${spa.half}&&p.z>140.49&&p.z<${spa.rear}&&abs(h-${spaDeck})<.01;
        if(spaWood){
          float plank=floor(p.z*5.);
          float grain=.86+.11*cellHash(vec2(plank,4.))+.03*cos(p.z*313.+3.*marble(p.xz*3.));
          outgoingLight=diffuseColor.rgb*light*grain*(.8+.2*smoothstep(0.,.023,fract(p.z*5.)));
        }
        if(oceanRoom && p.x>37.3){
          // Warm stone in the shadow of the host desk. Keep the window
          // reflection neutral and attenuate it at the plinths below.
          float shadow=smoothstep(39.,48.,p.x)*(1.-smoothstep(54.,57.35,p.x));
          outgoingLight*=mix(vec3(1.),vec3(.82,.62,.53),shadow*dayLight);
        }
        if(abs(floorPlane-p.y)<.06 && n.y>.98){
          vec4 q=floorVP*vec4(roomPos,1.);
          vec2 st=.5+.5*q.xy/max(.01,q.w);
          float blur=spaWood?3.04:hall?2.02:beach?.29:level>1.5?1.72:.72;
          if(oceanRoom)blur=.21+.28*marble(p.xz*1.83);
          if(stairSide)blur+=2.9*stairBlend;
          if(bay||foyer)blur+=3.;
          blur+=lounge*(-.31+.49*marble(p.xz*1.3));
          if(boatDeck){
            // Project the reflected ray to the salon's glazed return.
            // The timber facing the bar sees a much broader, dimmer
            // lobe. The mirror still supplies the actual occluders.
            float travel=max(0.,p.x-${fan.hinge})/max(.08,-R.x);
            float windowZ=p.z+travel*R.z;
            float glazing=smoothstep(6.3,9.45,windowZ)*smoothstep(.08,.5,-R.x)
                         *(1.-smoothstep(4.6,6.5,travel*R.y));
            float slope=pow(1.-clamp(R.y,0.,1.),4.);
            float polish=glazing*dayLight;
            float rough=mix(2.47,1.32,polish)+finish*.58+.2*variation;
            vec2 along=normalize((floorVP*vec4(0.,0.,1.,0.)).xy+vec2(.0001));
            vec2 spread=along*(.003+.006*finish);
            vec2 uvMirror=st+along*.0014*variation;
            vec3 sheen=textureLod(floorImage,uvMirror,rough).rgb*.5+
              (textureLod(floorImage,uvMirror+spread,rough).rgb+
               textureLod(floorImage,uvMirror-spread,rough).rgb)*.25;
            // The low-resolution mirror compresses the bright exterior.
            // Recover that contrast only on rays returning from the glass.
            sheen*=1.+polish*2.9*smoothstep(.06,.34,sheen.g);
            float spec=(.022+.012*finish+.043*slope+.031*dusk+polish*(.092+.12*slope));
            outgoingLight=mix(outgoingLight,sheen,spec*mix(.35,1.,ao));
          }else{
            vec3 reflected=textureLod(floorImage,st+variation*(hall?.0024:.0011),blur+R.y+grit*2.).rgb;
            if(hall){
              vec2 d=vec2(.002,.018);
              reflected=(reflected*2.+textureLod(floorImage,st+d,blur).rgb+textureLod(floorImage,st-d,blur).rgb)*.25;
            }
            outgoingLight=mix(outgoingLight,reflected,(bay?.16:foyer?.32:1.-.81*stairBlend)*(1.-smoothstep(.012,.06,abs(floorPlane-p.y)))*(spaWood?.075+.048*max(0.,1.-R.y):(span?.069:hall?.29:beach?.214:level>1.5?.092:oceanRoom?.164+.19*smoothstep(38.,48.,p.x)*(1.-smoothstep(54.,57.4,p.x)):.164+.156*lounge)+.31*grit+.237*pow(1.-max(0.,R.y),3.)));
          }
        }
        if(level==1. && p.z>134. && p.x<67.){
          vec2 localDesk=p.xz-vec2(${ocean.welcome});
          const float theta=${ocean.deskAngle};
          vec2 radial=(mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*localDesk)/vec2(1.23,.63);
          float edge=abs(length(radial)-1.)+max(0.,.18-radial.y+.16*radial.x);
          ${ocean.consoles.map((p,i)=>`edge=min(edge,length(max(abs(p.xz-vec2(${p}))-vec2(.282,${ocean.consoleLengths[i]/2-.025}),0.))); `).join('')}
          edge=min(edge,max(0.,distance(p.xz,vec2(${ocean.urn}))-.227));
          float stool=length(max(vec2(0.),abs(p.xz-(vec2(${ocean.work})+vec2(-.47,.32)))-vec2(.247,.219)));
          float corner=length(max(abs(p.xz-vec2(${ocean.rear},137.05))-vec2(.29,.284),0.));
          float leg=length(max(abs(p.xz-vec2(${ocean.work}))-vec2(.32,.75),0.));
          float base=length(max(abs(p.xz-vec2(${ocean.core}))-vec2(.82,.54),0.));
          float seat=distance(p.xz,vec2(${ocean.crescent}));
          outgoingLight*=1.-.7*exp(-min(min(edge,corner),min(stool,leg))*11.);
          outgoingLight*=.56+.44*smoothstep(0.,.46,min(base,abs(seat-1.34)));
        }
        if(level<.5 && p.x<61.62 && p.z>126.25 && p.z<135.18){
          float sofa=length(max(abs(p.xz-vec2(60.09,130.74))-vec2(.35,.95),vec2(0.)));
          float chairs=length(max(abs(p.xz-vec2(59.295,127.96))-vec2(.82,.37),vec2(0.)));
          float table=max(0.,distance(p.xz,vec2(58.62,130.76))-.57);
          float base=min(min(sofa,chairs),min(table,max(0.,61.19-p.x)));
          outgoingLight*=1.-.63*exp(-base*9.);
        }
        outgoingLight*=mix(.31,1.,ao);
        if(level==1. && p.x>75.6 && p.x<83. && p.z>117. && p.z<142.){
          float chairFoot=length(max(abs(p.xz-vec2(78.61,127.14))-vec2(.39,.344),vec2(0.)));
          float caseFoot=length(max(abs(p.xz-vec2(76.97,128.045))-vec2(.779,.211),vec2(0.)));
          float nook=length(max(abs(p.xz-vec2(${liftHall.bench}))-vec2(.323,1.09),vec2(0.)));
          outgoingLight*=1.-.64*exp(-6.7*min(nook,min(chairFoot,caseFoot)));
        }
        if(lounge>.0){
          float plinth=length(max(abs(p.xz-vec2(${lobbyWindow.drift}))-vec2(.24,.305),vec2(0.)));
          float vase=max(0.,distance(p.xz,vec2(${lobbyWindow.pot}))-.19);
          float leather=length(max(abs(p.xz-vec2(61.55,122.29))-vec2(.39,3.07),vec2(0.)));
          outgoingLight*=1.-.69*lounge*exp(-min(min(plinth,vase)*14.,leather*5.));
          float pierShadow=length(max(vec2(0.),abs(p.xz-vec2(${overlook.pier}))-vec2(.72,.46)));
          float benchShadow=length(max(vec2(0.),abs(p.xz-vec2(${overlook.bench}))-vec2(1.08,.3)));
          outgoingLight*=1.-lounge*(.57*exp(-pierShadow*2.7)+.64*exp(-benchShadow*3.9));
          float edging=length(max(vec2(0.),abs(p.xz-vec2(${suite.rug.slice(0,2).join(',')}))-vec2(${suite.rug.slice(2).map(v=>v/2).join(',')})));
          outgoingLight*=1.-lounge*.5*exp(-edging*27.);
          float underBench=max(0.,distance(p.xz,vec2(${suite.bench}))-.64);
          float treadEdge=length(max(abs(p.xz-vec2(${turn.lower},${turn.start+.6}))-vec2(${turn.half},.60),vec2(0.)));
          outgoingLight*=1.-.63*exp(-7.5*min(underBench,treadEdge));
          float baseShade=length(max(vec2(0.),abs(p.xz-vec2(${suite.pier.join(',')}))-vec2(${suite.half})));
          float potShade=max(0.,distance(p.xz,vec2(${suite.pot.join(',')}))-.274);
          outgoingLight*=1.-lounge*.65*exp(-min(baseShade,potShade)*8.);
          float planter=length(vec2(abs(p.x-${overlook.bench[0]})-${overlook.potOffset},p.z-${overlook.bench[1]-.045}));
          vec2 jambDelta=abs(p.xz-vec2(75.505,124.235))-vec2(.645,.725);
          float jambShade=length(max(jambDelta,vec2(0.)));
          outgoingLight*=1.-lounge*.52*exp(-jambShade*6.);
          outgoingLight*=1.-lounge*.62*exp(-max(0.,planter-.231)*7.);
        }
      #endif
      #ifdef PAVING
        if(p.y>8.56 && p.y<8.63 && p.x>115.1 && p.x<136. && p.z> -5.62 && p.z<8.82){
          vec2 tile=(p.xz-vec2(116.36,-1.2))/.79;
          vec2 gap=abs(fract(tile+.5)-.5);
          float seam=smoothstep(.001,.009,min(gap.x,gap.y));
          float joint=.91+.21*marble(floor(tile)*.43);
          float inset=1.-smoothstep(.0,.32,length(max(abs(p.xz-vec2(116.82,-4.04))-vec2(.35,.34),vec2(0.))));
          outgoingLight*=vec3(.693,.572,.496)*joint*(.78+.22*seam)*(1.-.64*inset);
        }
        if(p.y>8.56&&p.y<8.63&&p.x>90.55&&p.x<115.11&&p.z<5.34&&p.z> -10.95){
          float pillar=length(max(vec2(0.),abs(p.xz-vec2(95.26,-5.44))-vec2(.29,.32)));
          float seatEdge=length(max(vec2(0.),abs(p.xz-vec2(92.36,-1.565))-vec2(1.5,2.29)));
          float wall=min(abs(p.x-90.55),p.z< -4.?abs(p.x-98.48):8.);
          outgoingLight*=1.-.55*exp(-8.*min(wall,min(pillar,seatEdge)));
          if(p.x>98.61 && p.z> -5.57 && p.z<3.28){
            vec2 slab=(p.xz-vec2(98.61,-3.74))/.79;
            vec2 tile=fract(slab);
            float edge=min(min(tile.x,tile.y),min(1.-tile.x,1.-tile.y));
            float post=length(p.xz-vec2(106.,0.))-.454;
            float stair=length(p.xz-vec2(107.57,-4.13))-1.53;
            float column=length(p.xz-vec2(114.62,.2))-.335;
            float ao=1.-.69*exp(-6.*max(0.,min(column,min(post,stair))));
            outgoingLight*=vec3(.64,.486,.365)*(.76+.24*smoothstep(.002,.011,edge))
                *(.87+.29*marble(floor(slab)*7.)) * ao;
          }
        }
      #endif
      #ifdef PAVING
        if(bay){
          float potDist=8.;
          ${southLink.palms.slice(2).map(pt=>'potDist=min(potDist,distance(p.xz,vec2('+pt+')));').join('\n')}
          outgoingLight*=(1.-.68*exp(-6.5*max(0.,potDist-.21)))*(1.-.23*exp(-6.*abs(p.z-8.91)));
        }
        if(span&&overDrive){
          float potDist=min(distance(drive,vec2(${crossing.pots[0]})),min(distance(drive,vec2(${crossing.pots[1]})),distance(drive,vec2(${crossing.pots[2]}))));
          float edge=min(abs(drive.y-95.56),abs(drive.y-98.41));
          outgoingLight*=vec3(.91,.844,.777)*(1.-.74*exp(-6.4*max(0.,potDist-.24)))*(1.-.49*exp(-edge*6.));
        }
      #endif
      #ifdef WINDSCREEN
        float canopy=smoothstep(-.58,-.26,R.z+.22*R.x);
        outgoingLight=vec3(.016,.031,.045)+dayLight*mix(vec3(.035,.056,.072),vec3(.22,.35,.49),canopy)*(.23+.77*R.y*R.y);
        if(court)outgoingLight=vec3(.009,.013,.016)+vec3(.088,.094,.106)*dayLight*(.23+.74*smoothstep(.33,.84,-R.x));
      #endif
      #ifdef TREAD
        float groove=abs(fract((abs(n.y)>.5?p.z:p.y)*54.)-.5);
        outgoingLight*=.47+.97*smoothstep(.06,.32+fwidth(groove),groove);
      #endif
      #ifdef METAL
        // Project to the storey ceiling, windows and slotted stair wall.
        vec3 hit=p+R*top/max(.05,R.y);
        float band=abs(abs(hit.x-76.955)-.965);
        float line=exp(-band*9.)*smoothstep(109.,114.,hit.z)*(1.-smoothstep(134.,136.,hit.z));
        float wh=p.y+(windowX-p.x)*R.y/min(-.01,R.x);
        float port=smoothstep(.05,.25,-R.x)*(1.-smoothstep(1.6,2.1,abs(wh-p.y+h-1.9)));
        vec3 wallHit=p+R*((111.98-p.z)/min(-.01,R.z));
        float slot=exp(-abs(fract((wallHit.y-9.72)/1.28+.5)-.5)*34.)*smoothstep(.2,.6,-R.z)*(1.-smoothstep(4.8,5.,abs(wallHit.x-69.43)));
        float spec=pow(max(0.,dot(R,normalize(flux.xyz+vec3(.0001)))),32.)*flux.w;
        bool liftSteel=level==1. && p.x>82.2 && p.x<82.7 && p.z>120.69 && p.z<129.;
        if(liftSteel){port=0.;spec*=.24;line=0.;}
        if(foyer){
          // The warm brushed plaque catches the ceiling lamps in a soft
          // vertical streak. This interior return cannot see the sea.
          port=0.;slot=0.;line=0.;
          float brush=cellHash(vec2(floor(p.y*531.),1.));
          float glint=exp(-6.7*abs(p.z-7.04-.31*R.z));
          spec=.023+.046*brush+.28*glint+.078*smoothstep(-.3,.7,R.y);
        }
        outgoingLight=outgoingLight*.46+diffuseColor.rgb*(.042+.16*smoothstep(-.18,.25,R.y)+port*(.1+dayLight)*1.35+line+slot*1.7+spec*2.);
        if(level<.5 && abs(p.x-${spa.x})<${spa.half} && p.z>138.53 && p.z<145.8){
          // This enclosed hall has no pool window or slotted stair wall.
          vec2 canopy=hit.xz-vec2(${spa.x},${spa.rimZ});
          float glints=(1.-smoothstep(.9,1.17,max(abs(canopy.x*.5),abs(canopy.y*.68))))*smoothstep(.01,.22,R.y);
          float sparkle=pow(max(0.,cos(canopy.x*43.)*cos(canopy.y*42.)),4.);
          outgoingLight=diffuseColor.rgb*(.46*light+vec3(spec+.26+glints*(.37+sparkle)));
        }
        if((span || (level==1.&&p.z>95.44&&p.z<98.6&&p.x>81.2))&&p.x<90.){
          float stripGlint=pow(max(0.,dot(R,normalize(vec3(.91,.38,-.1)))),25.);
          float ramp=pow(max(0.,-R.z),4.)*dayLight;
          outgoingLight=diffuseColor.rgb*(.059+.27*light+.25*ramp+.32*stripGlint)
            +vec3(.52,.61,.7)*dayLight*exp(-48.*abs(R.y-.12))*.17;
        }
        if(screenRun){
          float gleam=pow(max(0.,1.-abs(R.y-.072)),33.);
          outgoingLight=diffuseColor.rgb*(.069+.37*light+.29*dayLight*(.5+.5*R.y))
            +vec3(.76,.84,.91)*(.12+.38*dayLight)*gleam;
        }
        if(liftSteel && p.z>${liftHall.endZ}){
          vec3 jamb=p+R*((75.65-p.x)/min(-.1,R.x));
          float pane=exp(-.67*pow(abs(jamb.z-125.95),2.)-.49*pow(abs(jamb.y-10.08),2.));
          outgoingLight+=vec3(.027,.251,.686)*dayLight*pane*smoothstep(.15,.68,-R.x);
        }
        if(p.y>8.58&&p.y<9.66&&distance(p.xz,vec2(${suite.pot}))<.313){
          float rib=sin((p.y-8.62)*116.36);
          outgoingLight=vec3(.008,.005,.008)+vec3(.186,.199,.231)*dayLight*pow(max(0.,-R.x),3.)*(.36+.29*rib);
        }
        if(p.x>74.&&p.z>132.&&p.y>8.59){
          if(p.x<79.27&&p.z<141.28)outgoingLight*=vec3(.57,.57,.56);
          if(abs(p.x-${(turn.upper+turn.lower)/2})<.245 && p.z<${turn.bend}){
            float glint=exp(-52.*abs(R.y-.07))*smoothstep(.03,.61,-R.x);
            float horizon=exp(-17.*abs(R.y+.09))*smoothstep(.05,.64,-R.x);
            outgoingLight*=.54;
            outgoingLight+=vec3(.84,.92,1.)*dayLight*glint*2.4
              +diffuseColor.rgb*horizon*(.65+dayLight*1.3);
          }
          float beam=pow(max(0.,dot(R,normalize(vec3(-.95,.23,-.18)))),14.);
          float strip=exp(-38.*abs(R.y-.34))*smoothstep(.0,.65,-R.x);
          outgoingLight+=diffuseColor.rgb*(.12+dayLight)*(beam*1.36+strip*1.78);
        }
      #endif
      #include <opaque_fragment>
    `,
      )
  }
  mat.defines = { [type]: 1 }
  return mat
}

// Four separate footprints share an atlas. Project the low furniture, planters
// and wall bases from their actual instance matrices onto the supporting slab.
function floorShadows(objects, base, rise) {
  const sheet = document.createElement('canvas')
  const density = safe ? .25 : lite ? .5 : 1
  sheet.width = sheet.height = 1536 * density
  const ctx = sheet.getContext('2d')
  ctx.scale(density, density)
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, 1536, 1536)
  const m = new T.Matrix4(),
    bounds = new T.Box3()
  for (const o of objects) {
    if (!o.isInstancedMesh || o.material.transparent) continue
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m)
      bounds.copy(o.geometry.boundingBox).applyMatrix4(m)
      const [x,z]=planPoint(m.elements[12],m.elements[14])
      const west = z < 27
      const n = west ? 3 : Math.round((bounds.min.y - base) / rise)
      if (n < 0 || n > 3 || (!west && n === 3)) continue
      const height = base + (west ? beachFloor(x, z) : n * rise)
      if (bounds.max.y < height + 0.06 || bounds.min.y > height + 0.38 || bounds.min.y < height - 0.65)
        continue
      const scale = west ? 11.05 : n===2 ? 14 : 18,
        dx = (n % 2) * 768,
        dz = n >= 2 ? 768 : 0
      ctx.save()
      ctx.beginPath()
      ctx.rect(dx, dz, 768, 768)
      ctx.clip()
      ctx.translate(dx + (x - (n===2?30:west?45:56)) * scale, dz + (z - (west ? -42 : 108)) * scale)
      const w = (bounds.max.x - bounds.min.x) * scale,
        d = (bounds.max.z - bounds.min.z) * scale
      ctx.fillStyle = 'rgba(0,0,0,.16)'
      for (const blur of [4, 15]) {
        ctx.shadowColor = 'rgba(0,0,0,.87)'
        ctx.shadowBlur = blur * density
        ctx.fillRect(-w / 2, -d / 2, w, d)
      }
      ctx.restore()
    }
  }
  const tex = new T.CanvasTexture(sheet)
  if (lite) tex.format = T.RedFormat
  tex.flipY = false
  return tex
}

export function floorReflections(scene, objects, floor, base, rise, u) {
  const target = new T.WebGLRenderTarget(448, 272, {
    ...u.bufferFormat,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const mirror = new T.PerspectiveCamera(),
    vp = new T.Matrix4()
  mirror.layers.set(3)
  for (const o of objects)
    o.traverse((mesh) => {
      if (mesh.material !== floor) mesh.layers.enable(3)
    })
  const height = { value: -100 }
  floor.userData.uniforms = {
    floorVP: { value: vp },
    floorImage: { value: target.texture },
    floorPlane: height,
    shadowAtlas: { value: floorShadows(objects, base, rise) },
  }
  const eye = new T.Vector3(),
    view = new T.Quaternion()
  let last = -1,
    lastSun
  return (renderer, camera) => {
    const { x:X, y, z:Z } = camera.position
    const [x,z]=planPoint(X,Z)
    height.value = -100
    if (
      (x < (z<= -4.95?45.8:z<12?52.45:56.86) && !(x>31.9&&z>134.4&&z<157.6&&y>8.55)) ||
      y > 17 ||
      y < 4 ||
      !u.rt.value ||
      !((z > 109 && (z < 146 || (x<57.72 && z<157.6 && y>8.55)) && x < 83) || (z < 27 && x > 45.8))
    )
      return
    const atDoor=x>=landing.head && x<landing.end && z>landing.door && z<landing.rail && y<base+checkin.hall
    // Move the one planar pass between floors while climbing, fading
    // its weight out whenever it is between the two real surfaces.
    const inSpa=y<base+rise && Math.abs(x-spa.x)<spa.half && z>spa.front && z<spa.rear
    const plane = base + (inSpa ? spaDeck*Math.min(1,Math.max(0,(z-spa.bottom+.1)/(.2+spa.tread*(spa.count-1)))) : atDoor ? 0 : inNorth(x,z) && y>base+checkin.hall+rise ? checkin.hall+rise : z < 27 && (x < landing.outer || inNorth(x,z)) ? beachFloor(x, z) : Math.round((y - base - 1.64) / rise) * rise)
    if (y - plane < 0.35) return
    height.value = plane
    const now = performance.now()
    if (
      (now - last < 80 ||
        (eye.distanceToSquared(camera.position) < 1e-7 &&
          view.angleTo(camera.quaternion) < 0.0001 &&
          lastSun === u.shadowVersion)) &&
      mirror.aspect === camera.aspect &&
      eye.distanceToSquared(camera.position) < 0.061 &&
      view.angleTo(camera.quaternion) < 0.06 &&
      mirror.fov === camera.fov
    )
      return
    lastSun = u.shadowVersion
    last = now
    eye.copy(camera.position)
    view.copy(camera.quaternion)
    reflectPlane(camera, mirror, plane, vp)
    const previous = renderer.getRenderTarget()
    renderer.setRenderTarget(target)
    u.stream.drawMirror(mirror)
    renderer.setRenderTarget(previous)
  }
}
