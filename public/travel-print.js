// Display prints at the gallery turn, 11:33–36. Use the silhouettes and
// colour order as landmarks without reproducing the shop advertisements.
export function travelPrint(ctx,kind) {
  const bag=kind===0, blue=kind===2
  const field=ctx.createLinearGradient(30,100,725,520)
  field.addColorStop(0,bag?'#ef9857':blue?'#b6e0f6':'#181521')
  field.addColorStop(1,bag?'#ac7070':blue?'#38658c':'#453942')
  ctx.fillStyle=bag?'#fff6ee':'#191921'
  ctx.fillRect(0,0,768,768)
  ctx.fillStyle=field
  ctx.fillRect(bag?36:4,bag?104:4,bag?696:760,bag?555:760)
  ctx.save()
  ctx.scale(1,.7)
  const ellipse=(x,y,rx,ry,c)=>{
    ctx.fillStyle=c
    ctx.beginPath()
    ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2)
    ctx.fill()
  }
  if(bag){
    ctx.translate(416,516)
    ctx.rotate(-.21)
    ctx.fillStyle='#48291e'
    ctx.fillRect(-256,-115,498,454)
    ctx.fillStyle='#a65225'
    ctx.fillRect(-225,-120,445,436)
    ctx.fillStyle='#572d1b'
    ctx.fillRect(-155,-153,17,469)
    ctx.fillRect(107,-153,17,469)
    ctx.lineWidth=24
    ctx.strokeStyle='#21181d'
    for(const y of [-113,-80]){
      ctx.beginPath()
      ctx.moveTo(-150,y)
      ctx.bezierCurveTo(-130,-436,62,-430,117,y)
      ctx.stroke()
    }
    ctx.fillStyle='#dfab6a'
    for(const x of [-156,105])ctx.fillRect(x,-130,21,35)
  }else{
    ctx.translate(blue?339:488,blue?545:643)
    ctx.rotate(blue?.45:-.23)
    const chrome=ctx.createLinearGradient(-130,0,124,22)
    for(const [i,c] of ['#333238','#faf5eb','#787575','#282931','#fbf8ed','#383735'].entries())
      chrome.addColorStop(i/5,c)
    ctx.fillStyle=chrome
    ctx.fillRect(-102,-437,204,874)
    for(let i=-11;i<=11;i++){
      ctx.fillStyle='rgba(30,31,33,.65)'
      ctx.fillRect(-102,i*36,204,5)
      ctx.fillRect(-58,i*36+6,116,20)
    }
    for(const [r,c] of [[199,chrome],[181,'#221f25'],[152,chrome],[144,blue?'#132432':'#392b27']])ellipse(0,0,r,r,c)
    for(let j=0;j<60;j++){
      ctx.rotate(Math.PI/30)
      ctx.fillStyle='#e9decb'
      ctx.fillRect(-3,119,6,j%5?7:19)
    }
    for(const a of [-1.06,1.07,.48]){
      ctx.save();ctx.rotate(a)
      ctx.fillStyle=a===.48?'#dc744a':'#f0ece0'
      ctx.fillRect(-6,-111,a===.48?3:12,132);ctx.restore()
    }
    ellipse(0,0,9,9,'#ebd385')
  }
  ctx.restore()
  if(!blue&&!bag){
    ctx.fillStyle='#a7382b';ctx.fillRect(63,258,289,75)
    ctx.fillStyle='#ffebe1';ctx.font='27px Georgia'
    ctx.fillText('TIME  /  ISLAND',89,306)
  }
  // Subtle reflections from the open ribs on the glazing of the frames.
  ctx.save()
  ctx.transform(1,0,.055,1,0,0)
  ctx.fillStyle=bag?'rgba(235,250,255,.045)':'rgba(235,250,255,.16)'
  for(let j=0;j<8;j++)for(let k=0;k<5;k++)ctx.fillRect(55+k*133,36+j*83,112,36)
  ctx.restore()
}
