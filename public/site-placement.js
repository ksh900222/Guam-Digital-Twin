import * as T from './three.module.min.js'
import { beyondStreet, onStreetPlate, outsideGrid, northPlate, surveySeams, survey } from './site-grid.js'

// Place parts before batching, not by changing the camera lens. Thus
// shadows, ray tests, LOD cells and the offline baker see the same geometry.
// Split long axis-aligned spans exactly at survey changes. A median
// split alone creates thousands of small strips along each paving joint.
const seams = [[94,93,117,142,52,northPlate.left,northPlate.right,140], [], surveySeams]
function joint(e) {
  for (const axis of [0,8]) {
    const k=Math.abs(e[axis])>Math.abs(e[axis+2]) ? 0 : 2
    if(Math.abs(e[axis+2-k])>1e-6 || Math.abs(e[axis+k])<.3) continue
    for(const at of seams[k]){
      const fraction=(at-e[12+k])/e[axis+k]
      if(Math.abs(fraction)<.49999)return [axis,fraction]
    }
  }
}
const columns = [0,4,8]
const shiftX = new Float64Array(3), shiftZ = new Float64Array(3)
const child = Array.from({length:15},()=>new T.Matrix4())
const placed = new T.Matrix4()
const v = new T.Vector3(), inverse = new T.Matrix4()

function move(m,x,z){
  const [a,b]=survey(x,z)
  m.elements[12]+=a-x
  m.elements[14]+=b-z
  return m
}

export function placePart(g,m,mat,emit,rigid,depth=0){
  const e=m.elements, x=e[12], z=e[14]
  // Coordinates in a registered building frame already are world metres.
  // A floor threshold here used to split windows from their mullions.
  if (rigid) return emit(g,m)
  if (!g.boundingBox) g.computeBoundingBox()
  const b=g.boundingBox, u=b.min, w=b.max
  const a=Math.max(Math.abs(u.x),Math.abs(w.x))
  const h=Math.max(Math.abs(u.y),Math.abs(w.y))
  const d=Math.max(Math.abs(u.z),Math.abs(w.z))
  const r=Math.abs(e[0])*a+Math.abs(e[4])*h+Math.abs(e[8])*d
  const s=Math.abs(e[2])*a+Math.abs(e[6])*h+Math.abs(e[10])*d
  if(x+r<=128 && outsideGrid(x+r,z-s))return emit(g,m)
  // Castings, planters and posts are rigid objects, not sections of
  // paving. Use one common shift for each casting and its details.
  const anchor=mat.userData.surveyAnchor
  if(anchor)return emit(g,move(placed.copy(m),...anchor))
  // Only use the one-translation fast path outside the fitted road ends.
  if(z-s>=-12 && z+s<=55 && onStreetPlate(x-r,x+r,z+s))
    return emit(g,move(placed.copy(m),x,z))
  if(x-r>224 && z-s>200 && beyondStreet(x-r,z-s))
    return emit(g,move(placed.copy(m),x,z))
  const courtyard=x>82 && x<121 && z>0 && z<85
  if(courtyard && ((g.type==='CylinderGeometry' && Math.max(r,s)<.29 && Math.abs(e[4])+Math.abs(e[6])<1e-6) ||
      mat.userData.leaf || mat.userData.rosette))
    return emit(g,move(placed.copy(m),x,z))
  if(mat.userData.vehicle || mat.userData.contact || (mat.userData.leaf && e[13]>7)) return emit(g,move(placed.copy(m),x,z))
  const box=g.type==='BoxGeometry' || (g.type==='PlaneGeometry' && g.parameters.width===1 && g.parameters.height===1 && g.attributes.position.count===4 && u.z===0 && w.z===0)
  const outline = !box && Math.max(r,s)>4 && g.attributes.position.count<5000 &&
    ['PlaneGeometry','BufferGeometry','ExtrudeGeometry','ShapeGeometry'].includes(g.type)
  if(g.userData.siteShell || outline){
    // Irregular footprints (the drop-off ribbon and cut podium) use
    // non-centred local vertices. Fit each station, not their origin.
    const copy=g.clone(), p=copy.attributes.position
    inverse.copy(m).invert()
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(m)
      const [X,Z]=survey(v.x,v.z)
      v.x=X
      v.z=Z
      v.applyMatrix4(inverse)
      p.setXYZ(i,v.x,v.y,v.z)
    }
    // Packed facade normals are normalized signed bytes.
    copy.deleteAttribute('normal')
    copy.computeVertexNormals()
    copy.computeBoundingBox()
    copy.computeBoundingSphere()
    return emit(copy,m)
  }
  const [X,Z]=survey(x,z)
  let length=0, axis=0
  for(let i=0;i<3;i++){
    const k=columns[i], dx=e[k]*.5,dz=e[k+2]*.5
    const [a,b]=survey(x+dx,z+dz), [c,d]=survey(x-dx,z-dz)
    shiftX[i]=a-c-2*dx
    shiftZ[i]=b-d-2*dz
    const size=Math.abs(dx)+Math.abs(dz)
    if ((i!==2 || g.type!=='PlaneGeometry') && size>length) { length=size; axis=k }
  }
  if(g.type==='PlaneGeometry' && box)shiftX[2]=shiftZ[2]=0
  // A wall or slab spanning two patches needs a joint. Split only
  // non-affine boxes, retaining instancing and shared unit geometry.
  if(box && length>.17 && depth<child.length){
    for(let i=0;i<8;i++){
      const l=i&1?.5:-.5, j=i&2?.5:-.5, k=g.type==='PlaneGeometry'?0:i&4?.5:-.5
      const dx=l*e[0]+j*e[4]+k*e[8], dz=l*e[2]+j*e[6]+k*e[10]
      const [u,v]=survey(x+dx,z+dz)
      if(Math.abs(u-X-dx-l*shiftX[0]-j*shiftX[1]-k*shiftX[2])<.008 &&
         Math.abs(v-Z-dz-l*shiftZ[0]-j*shiftZ[1]-k*shiftZ[2])<.033)continue
      const [divide,cut]=joint(e) || [axis,0]
      for(const sign of [-1,1]){
        const half=child[depth].copy(m), c=half.elements
        for(let n=0;n<3;n++){
          c[12+n]+=(sign*.25+.5*cut)*e[divide+n]
          c[divide+n]*=.5-sign*cut
        }
        placePart(g,half,mat,emit,null,depth+1)
      }
      return
    }
  }
  const result=move(placed.copy(m),x,z)
  for(let i=0;i<3;i++){
    result.elements[columns[i]]+=shiftX[i]
    result.elements[columns[i]+2]+=shiftZ[i]
  }
  emit(g,result)
}
