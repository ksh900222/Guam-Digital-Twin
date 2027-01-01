// One set of parts for the filmed drive and the freely walkable resort.
// The calling survey places the joints at its own gallery and stair piers.
export function drivewayCanopy({ box, beam, put, tube, slab, soffit, metal, lamp, wood },
  rear, stairEdge, nextPier) {
  // Recessed lamps with a bronze reveal and a smaller luminous lens.
  // Keep the two rows aligned with the pools on the concrete below.
  for (let j = 0; j <= 16; j++) {
    const x = -35.4 - j * 1.22
    const high = j > 4
    const y = high ? 4.55 : 4.48
    const width = high ? 7.76 : 9.44
    const z0 = high ? 2.16 : 2.47
    if(j<16)box(x-.61,y-.06,z0,.98,.094,width,0x75634e,0,soffit)
    box(x,y-.14,z0,.32,.34,width,0xd6b58a,0,soffit)
    box(x, y-.302, z0, .26, .038, width, 0xbfa47e, 0, soffit)
    for (const z of [.12,4.2]) {
      box(x, y-.34, z, .55, .105, .53, 0xd9b98b, 0, soffit)
      put(tube, x, y-.403, z, .113, .03, .113, 0x49382c, 0, metal)
      put(tube, x, y-.422, z, .053, .014, .053, 0xdabe92, 0, lamp)
    }
  }
  for (const [z,end] of [[-1.23,-57.98],[5.68,-54.26]]) {
    beam(-34.9, z, end, z, 4.36, .42, .29, 0xcbb192, soffit)
    beam(-34.9, z, end, z, 4.15, .044, .12, wood)
  }
  const pier = [-53.14, 6.52]
  const eave = [-58.22, -1.92]
  const corner = [-56.64, 4.15]
  // The last crossbeam is the outer edge of a filled canopy. Tie the
  // underside to both wings and stay on the road side of the stair slot.
  slab([rear, [-40.6, 6.36], stairEdge, pier, corner, eave, [-55.13, -2.14]],
    4.54, .26, 0xe1cab0, [], soffit)
  for (const x of [-56.1,-54.2,-52.3]) {
    const end = x < -55 ? 4.42 : 5.65
    beam(x, -1.9, x, end, 4.515, .066, .046, 0x7c6552)
  }
  // Turn the trim down the angled edge to meet the last stair pier.
  beam(-54.23, 5.68, ...corner, 4.36, .42, .29, 0xcbb192, soffit)
  beam(-54.23, 5.68, ...corner, 4.15, .044, .12, wood)
  beam(...eave, ...corner, 4.793, .073, .42, 0x665443)
  for (let i = 0; i < 9; i++) {
    const t = (i+.5)/9
    box(eave[0]+t*(corner[0]-eave[0]), 4.26, eave[1]+t*(corner[1]-eave[1]), .36, .075, .069, 0x574339)
  }
  beam(...eave, ...corner, 4.43, 0.28, 0.36, wood)
  beam(...corner, ...pier, 4.43, 0.28, 0.36, wood)
  beam(...pier, ...nextPier, 4.5, 0.28, 0.36, wood)
  return pier
}

export function pickupSideDoor(b, { glass, masonry, metal, lamp, wood }) {
  // The side entrance is seen across the lane before the main doors.
  // Give the tall transom and each leaf their own glass and metal frame.
  const bronze = 0x433b35
  b(1.92, 2.17, 4.99, 2.04, 4.34, .19, bronze)
  for (const s of [.81,3.04]) b(s, 2.21, 4.92, .17, 4.42, .29, 0xbeb29f, masonry)
  for (const offset of [-.48,.48]) {
    const s = 1.92 + offset
    b(s, 1.38, 4.89, .885, 2.39, .059, 0x476262, glass)
    b(s, 3.47, 4.89, .885, 1.55, .059, 0x42595a, glass)
    b(s, .21, 4.84, .88, .12, .046, 0x938067, metal)
    const handle = 1.92 + offset*.29
    b(handle, 1.36, 4.756, .037, .96, .039, 0xe6cf9f, metal)
    for (const y of [.91,1.8]) b(handle, y, 4.81, .035, .036, .12, 0xae9365, metal)
  }
  for (const x of [.945,1.92,2.895]) b(x, 2.19, 4.848, .082, 4.36, .087, bronze)
  b(1.92, 2.634, 4.84, 2.02, .12, .144, bronze)
  b(1.92, 4.36, 4.8, 2.27, .113, .34, 0xb8a381)
  b(1.92, 4.285, 4.69, 1.86, .031, .045, 0xe9e5dc, lamp)
  b(2, 4.45, 4.92, 2.17, 0.11, 0.32, wood)
}

// Artwork is drawn in the physical aspect of each sign. The same art
// supplies the small plates in the walk, aerial view and driving tour.
export function entrancePrint(kind) {
  const canvas=document.createElement('canvas')
  const [w,h]={
    grill:[1024,224], ocean:[384,392], reef:[384,512], trek:[640,384],
    strip:[512,112], bus:[448,324], notice:[144,188],
    directory:[224,896], stand:[256,288],
  }[kind]
  canvas.width=w
  canvas.height=h
  const c=canvas.getContext('2d')
  function rect(x,y,width,height,fill){
    c.fillStyle=fill
    c.fillRect(x,y,width,height)
  }
  function fade(...colors){
    const g=c.createLinearGradient(0,0,0,h)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    rect(0,0,w,h,g)
  }
  function text(str,x,y,font,max,fill='#fff',align='center'){
    c.font=font
    c.fillStyle=fill
    c.textAlign=align
    c.fillText(str,x,y,max)
  }
  function ellipse(x,y,a,b,col,r=0){
    c.fillStyle=col
    c.beginPath()
    c.ellipse(x,y,a,b,r,0,Math.PI*2)
    c.fill()
  }
  function arrow(x,y,angle,length,color){
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.scale(length,length)
    c.fillStyle=color
    c.fill(new Path2D('M-.5 -.12H.04V-.32L.53 0 .04 .32V.12H-.5Z'))
    c.restore()
  }
  if(kind==='bus'){
    const ink='#252419'
    rect(0,0,w,h,'#918970')
    rect(5,5,w-10,h-10,'#efe4bf')
    for(const [i,str] of ['DUSIT THANI','BUS','ENTRANCE'].entries())
      text(str,20,91+i*76,'bold 64px Arial',i===2?290:399,ink,'left')
    arrow(363,246,-.71,133,ink)
  }else if(kind==='notice'){
    rect(0,0,w,h,'#e4e9ed')
    for(let i=0;i<9;i++)rect(12,16+18*i,120,i===0?11:4,'#788896')
  }else if(kind==='directory'){
    fade('#738fa2','#314f6d','#22456b','#153e44')
    for(const x of [1,w-5])rect(x,0,4,h,'#8b999a')
    arrow(112,164,Math.PI,49,'#fff')
    text('DUSIT THANI',112,228,'bold 30px Georgia',192)
    text('GUAM RESORT',112,257,'14px Georgia',147,'#dee8ee')
    rect(26,319,172,2,'#a2bed2')
    text('LOBBY',112,383,'bold 24px Arial',174)
    text('DROP OFF',112,421,'20px Arial',169)
    text('The Plaza',112,505,'italic 29px Georgia',174)
    rect(26,559,172,2,'#acc6dd')
    rect(21,593,182,173,'#164791')
    arrow(112,637,0,66,'#fafcff')
    text('Dusit',112,708,'bold 47px Georgia',162)
    text('BEACH RESORT',112,737,'15px Arial',143)
  }else if(kind==='stand'){
    fade('#336699','#144580')
    text('DUSIT THANI',128,67,'bold 30px Georgia',230)
    text('GUAM RESORT',128,95,'17px Arial',190)
    rect(22,126,212,2,'#a2bed2')
    text('LOBBY',128,173,'bold 26px Arial',209)
    arrow(128,228,Math.PI,79,'white')
  }else if(kind==='grill'){
    rect(0,70,w,148,'#d9dfe0')
    rect(0,213,w,11,'#5b717c')
    c.shadowOffsetY=6
    c.shadowBlur=3
    c.shadowColor='#0b243788'
    for(const [str,x,size,width] of [['S',12,245,145],['EA',147,168,239],['G',393,259,209],['RILL',580,166,432]])
      text(str,x,191,'bold '+size+'px Georgia',width,'#142736','left')
  }else if(kind==='ocean'){
    fade('#d3e3ea','#a5bbc8')
    ellipse(193,112,101,99,'#17608d')
    ellipse(211,106,69,77,'#30b5d0')
    c.fillStyle='#deeff3'
    c.fill(new Path2D('M98 141Q158 54 238 98L276 65 261 107 287 141 233 113Q167 97 98 141'))
    text('UNDERWATER',192,292,'900 53px Arial',372,'#104f78')
    text('WORLD',192,359,'900 72px Arial',349,'#104f78')
  }else if(kind==='strip'){
    fade('#e4f7f9','#4295bc','#135384')
    text('TRY IT OUT!',201,91,'bold italic 59px Arial',365)
    for(const x of [409,474]){
      ellipse(x,56,31,33,'#203b68')
      ellipse(x,56,25,26,'#efbb5f')
      ellipse(x,56,17,19,'#196196')
    }
  }else{
    const poster=kind==='reef'
    if(poster){
      c.beginPath()
      c.moveTo(0,h)
      c.lineTo(0,68)
      c.quadraticCurveTo(w/2,-64,w,68)
      c.lineTo(w,h)
      c.clip()
    }
    fade('#246298','#57bfdc','#0c5083','#0e224a')
    for(let i=0;i<30;i++){
      const x=i*w/30
      c.fillStyle='#eafcff19'
      c.fill(new Path2D('M'+x+' 0l-81 287 103 -287Z'))
    }
    for(let i=0;i<95;i++){
      const x=(i*113)%w,y=h-40-64*Math.cos(i*3.6)
      ellipse(x,y,6+i%13,29+i%32,['#174960','#728959','#246b8e','#154366'][i%4],Math.sin(i))
      ellipse(x,h*.21+(i*43)%(h*.63),1+i%4,1+i%4,'#d7f6ff6a')
    }
    if(poster){
      for(let i=0;i<17;i++){
        const x=43+i*83%290,y=117+i*61%232
        const s=i%3+1
        ellipse(x-14*s,y,6*s,9*s,'#f3c651')
        ellipse(x,y,14*s,7*s,i%2?'#fff1a8':'#7cc0de',-.1)
        ellipse(x+6*s,y-2*s,s,s,'#0f3849')
      }
      text('AQUARIUM',192,459,'bold 51px Georgia',349)
    }else{
      // Helmet, viewing port, shoulders and air line.
      c.fillStyle='#13427d'
      c.fill(new Path2D('M383 0H640V384H241Z'))
      c.strokeStyle='#edfaf9'
      c.lineWidth=10
      c.beginPath()
      c.moveTo(213,102)
      c.quadraticCurveTo(168,15,33,12)
      c.stroke()
      ellipse(182,280,144,85,'#79a6cc',-.24)
      ellipse(195,194,116,118,'#e0eef1')
      ellipse(216,184,86,86,'#708fab')
      ellipse(220,183,75,73,'#183f71')
      ellipse(199,149,47,19,'#8bd1ef',-.51)
      ellipse(189,250,111,20,'#adc8de')
      text('SeaTREK',440,263,'bold italic 79px Georgia',367)
      text('UNDERWATER WORLD',449,308,'bold 24px Arial',342)
    }
  }
  return canvas
}
