// Original illustrations for the two square lightboxes. The same drawing is
// used on the mobile panels and on the streamed desktop prints.
function portrait(g, rose) {
  g.save()
  g.scale(g.canvas.width / 600, g.canvas.height / 600)
  const paint = (color, d) => {
    g.fillStyle = color
    g.fill(new Path2D(d))
  }
  const stroke = (color, width, d) => {
    g.lineWidth = width
    g.strokeStyle = color
    g.stroke(new Path2D(d))
  }
  const oval = (color, x, y, w, h) => {
    g.beginPath()
    g.ellipse(x, y, w, h, 0, 0, 2 * Math.PI)
    g.fillStyle = color
    g.fill()
  }
  const shade = (x, y, X, Y, ...colors) => {
    const grad = g.createLinearGradient(x, y, X, Y)
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c))
    return grad
  }
  const bg = rose
    ? shade(0, 0, 90, 600, '#d9e4e1', '#ffc4af', '#cea6ae')
    : shade(0, 0, 600, 550, '#151d44', '#4d68a0', '#707ac0')
  g.fillStyle = bg
  g.fillRect(0, 0, 600, 600)
  if (rose) {
    for (let i = 0; i < 140; i++) {
      const x = 300 + Math.cos(i * 12.95) * (222 + 74 * Math.cos(i * 1.7))
      oval(i % 3 ? '#fffbcc75' : '#726c572d', x, 305 + 259 * Math.sin(i * 2.1), 6 + (i % 22), 6 + (i % 21))
    }
    g.translate(64, 98)
    g.scale(0.8, 0.8)
  }
  const shadow = rose ? '#9d4f4b' : '#4a2034',
    mid = rose ? '#e19b7e' : '#974b4b',
    light = rose ? '#ffe2c3' : '#d68266'
  const skin = shade(173, 196, 411, 251, shadow, mid, light, mid, shadow)
  const hair = shade(137, 35, 458, 250, '#120e1e', rose ? '#623b37' : '#432932', '#16101d', '#311321')
  const silk = shade(100, 450, 450, 550, '#101523', '#392b3f', '#0d0d19')
  const gold = shade(185, 370, 412, 489, '#995d24', '#fff1c6', '#e8ac50', '#fff9d5', '#d59b53')
  if (rose) paint(hair, 'M125 410 Q187 316 133 217 C78 -102 532 -45 469 229 Q458 324 526 463 L247 548Z')
  paint(skin, 'M224 276 Q251 415 146 429 L268 628 L390 591 L473 418 Q339 403 373 260Z')
  paint('#3c0c2d74', 'M226 303 L373 271 L377 356 Q300 449 223 370Z')
  paint(silk, 'M-63 658 Q-9 412 194 404 L307 591 L415 387 Q602 380 686 671Z')
  paint('#0a0c17', 'M85 641 L104 479 L165 431 L118 560 L211 656ZM581 649 L484 465 L472 520 L528 650Z')
  g.save()
  g.translate(300, 220)
  g.rotate(rose ? 0.19 : -0.13)
  g.translate(-300, -220)
  for (const x of [170, 430]) oval(mid, x, 224, 23, 43)
  paint(skin, 'M166 126 C179 -13 432 12 434 145 L412 268 Q395 320 324 361 Q297 377 264 355 Q180 301 177 243Z')
  paint('#ffccab40', 'M205 232 Q254 251 267 218 Q276 274 247 284ZM333 230 Q360 252 397 221 L357 279Z')
  paint(
    hair,
    'M177 226 Q125 151 157 79 C188 -3 245 25 283 13 Q414 -12 450 112 L425 216 Q406 126 366 98 Q275 143 192 118Z',
  )
  for (let i = 0; i < 12; i++)
    stroke('#fbbe9817', 2, 'M173 ' + (105 - i * 3) + ' Q264 ' + (146 - i * 12) + ' 373 ' + (87 - i * 4))
  for (const s of [-1, 1]) {
    g.save()
    g.translate(300, 0)
    g.scale(s, 1)
    paint('#2a1321', 'M20 176 Q62 135 101 173 Q73 156 27 183Z')
    paint('#692b3b9c', 'M24 205 Q52 164 99 186 L80 203Z')
    paint('#ffe1c9', 'M30 205 Q56 177 86 194 Q60 218 30 205')
    oval('#261627', 55, 197, 12, 11)
    oval('#fffde9', 52, 194, 3, 3)
    paint('#1d1121', 'M27 206 Q53 175 99 185 L84 195 Q58 183 27 206')
    stroke('#582133', 2, 'M37 209 Q61 215 82 200')
    oval(gold, 129, 249, 11, 12)
    oval('#fff9ef', 127, 245, 4, 4)
    stroke(gold, 4, 'M130 251 Q106 292 133 309 Q158 301 130 251')
    oval('#fff9ec', 132, 298, 6, 8)
    g.restore()
  }
  paint('#59223580', 'M302 206 L321 259 Q306 272 281 259 L305 255Z')
  stroke('#ffe1b087', 4, 'M291 217 L285 249')
  paint('#862d40', 'M255 293 Q278 286 291 285 L301 289 L310 285 L346 292 Q300 340 255 293')
  paint('#ee7671', 'M262 295 Q303 300 340 293 Q302 319 262 295')
  stroke('#ffc8a7', 3, 'M286 301 Q300 304 309 301')
  g.restore()
  for (let k = 0; k < 3; k++) {
    const path = 'M218 ' + (380 + 12 * k) + ' Q281 ' + (523 + 21 * k) + ' 389 ' + (379 + 11 * k)
    stroke('#6f442b', 9, path)
    stroke(gold, 6, path)
    g.setLineDash([2, 7])
    stroke('#fffbe2', 4, path)
    g.setLineDash([])
  }
  oval(gold, 297, 492, 16, 24)
  oval(rose ? '#822138' : '#17918f', 297, 493, 11, 17)
  oval('#fff', 293, 484, 4, 4)
  g.restore()
}

const panels = new Map()
export function lightbox(rose) {
  if (panels.has(rose)) return panels.get(rose)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 768
  portrait(canvas.getContext('2d'), rose)
  panels.set(rose, canvas)
  return canvas
}
