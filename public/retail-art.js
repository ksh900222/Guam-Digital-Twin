// The boulevard panels and the road atlas have different pixel grids.
// Paint in sign proportions, with a common height of 100, inside the existing UVs.
const styles = {
  'TIFFANY & CO.': raised,
  'B V L G A R I': raised,
  Ferragamo: raised,
  Cartier: raised,
  'LOUIS VUITTON': raised,
  'the PLAZA': plaza,
  'G O D I V A': godiva,
  GODIVA: godiva,
  LeaLea: tourist,
  'HONOLULU COFFEE': coffee,
  'little PIKA’S': pika,
  'Häagen-Dazs': ice,
  Dos: dos,
  'TGI FRIDAYS': fridays,
  'GIFT  GUAM': gift,
  'Puff Supply': supply,
  'Onigiri Seven': rice,
  'THAI Noodle Cuisine': noodle,
  'ABANDON SHIP': pub,
  'S H A M R O C K S': pub,
  'PARK  ARCADE': park,
  'A N E M O S': anemos,
  SandCastle: theatre,
  BILLABONG: surf,
  PIZZA: pizza,
  'EAT STREET GRILL': grill,
  'ABC STORES': abc,
}

export function paintShop(g, name, ratio, bg, x, y, width, height) {
  const paint = Object.hasOwn(styles, name) && styles[name]
  if (!paint) return false
  const w = 100 * ratio
  g.save()
  g.translate(x, y)
  g.scale(width / w, height / 100)
  g.beginPath()
  g.rect(0, 0, w, 100)
  g.clip()
  if (bg) {
    g.fillStyle = bg
    g.fillRect(0, 0, w, 100)
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  paint(g, w, name)
  g.restore()
  return true
}

function word(g, text, x, y, width, font, ink) {
  g.font = font
  g.fillStyle = ink
  g.fillText(text, x, y, width)
}
function oval(g, x, y, rx, ry, ink, turn = 0) {
  g.beginPath()
  g.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2)
  g.fillStyle = ink
  g.fill()
}
function line(g, points, color, weight) {
  g.beginPath()
  for (const [x, y] of points) g.lineTo(x, y)
  g.strokeStyle = color
  g.lineWidth = weight
  g.stroke()
}
function rim(g, w, color, inset = 4) {
  g.strokeStyle = color
  g.lineWidth = 2
  g.strokeRect(inset, inset, w - inset * 2, 100 - inset * 2)
}

function dos(g, w) {
  g.fillStyle = '#f9f2e4'
  g.fillRect(0, 0, w, 100)
  g.fillStyle = '#b12131'
  for (let j = 0; j < 6; j++)
    for (let i = j % 2; i < 10; i += 2) g.fillRect((i * w) / 10, (j * 100) / 6, w / 10, 100 / 6)
  g.translate(w / 2, 50)
  g.rotate(-0.12)
  oval(g, 0, 0, 0.46 * w, 46, '#fbda8d')
  oval(g, 0, 0, 0.45 * w, 44, '#241d23')
  word(g, 'Meskla', 0, -24, w * 0.52, 'italic bold 20px Georgia', '#ffcd6b')
  word(g, 'Dos', 0, 9, w * 0.67, 'italic bold 64px Georgia', '#ba2532')
  word(g, 'Dos', -2, 5, w * 0.67, 'italic bold 64px Georgia', '#fff6df')
}

function fridays(g, w) {
  g.fillStyle = '#bf1827'
  g.save()
  g.transform(1, 0, -0.58, 1, 0, 0)
  for (let i = 0; i < w + 60; i += 54) g.fillRect(i, 0, 27, 100)
  g.restore()
  g.fillStyle = '#fffaf1'
  g.fillRect(34, 9, w - 68, 82)
  g.lineWidth = 4
  g.strokeStyle = '#211d20'
  g.strokeRect(39, 14, w - 78, 72)
  word(g, 'TGI FRIDAYS', w / 2, 53, w - 96, '900 57px Arial', '#231f20')
}

function gift(g, w) {
  // Shaded sides of individually mounted letters on the orange fascia.
  const title = 'GIFT  GUAM'
  const letters = (x, y, ink) => word(g, title, w / 2 + x, y, w * 0.89, 'bold 88px Arial', ink)
  letters(-14, 65, '#963519')
  letters(-7, 56, '#562215')
  letters(-3, 52, '#281f20')
  letters(0, 49, '#fff5e7')
  letters(2, 46, '#403737')
}

function supply(g, w) {
  word(g, 'Puff Supply', w / 2, 43, 0.88 * w, 'italic bold 75px Georgia', '#fff9f1')
  line(
    g,
    [
      [w * 0.22, 83],
      [w * 0.45, 80],
      [w * 0.76, 82],
    ],
    '#c5c5c7',
    2,
  )
}

function rice(g, w) {
  rim(g, w, '#e8c582')
  g.fillStyle = '#f8f4d7'
  g.beginPath()
  g.moveTo(18, 65)
  g.quadraticCurveTo(44, -29, 76, 65)
  g.quadraticCurveTo(44, 80, 18, 65)
  g.fill()
  g.fillStyle = '#13282a'
  g.fillRect(37, 50, 20, 22)
  word(g, 'Onigiri Seven', w * 0.58, 41, w - 103, 'bold 49px Arial', '#fff8df')
  word(g, 'JAPANESE FOOD STAND', w * 0.58, 75, w - 115, 'bold 17px Arial', '#ffe09a')
}

function noodle(g, w) {
  const shade = g.createLinearGradient(0, 0, 0, 100)
  shade.addColorStop(0, '#a92a26')
  shade.addColorStop(1, '#db5443')
  g.fillStyle = shade
  g.fillRect(0, 0, w, 100)
  for (const x of [50, w - 50]) {
    for (let j = -2; j <= 2; j++) oval(g, x + j * 14, 57, 9, 29, '#f9ca72', j * 0.4)
    oval(g, x, 50, 8, 38, '#fff1b4')
  }
  word(g, 'THAI Noodle Cuisine', w / 2, 56, w - 200, 'bold 94px Georgia', '#79211b')
  word(g, 'THAI Noodle Cuisine', w / 2, 50, w - 200, 'bold 94px Georgia', '#fff2cf')
  line(
    g,
    [
      [0, 6],
      [w, 6],
    ],
    '#f2ac71',
    3,
  )
}

function pub(g, w, name) {
  const ship = name === 'ABANDON SHIP'
  rim(g, w, ship ? '#ffda9a' : '#b69f77')
  if (ship) {
    for (let i = 0; i < w; i += 25) for (const y of [9, 91]) oval(g, i, y, 3, 3, '#fff5e3')
  }
  word(g, name, w / 2, 55, w * 0.92, 'bold 71px Georgia', '#101325')
  word(g, name, w / 2, 51, w * 0.92, 'bold 71px Georgia', '#fff0d1')
}

function park(g, w) {
  word(g, 'P A R K   A R C A D E', w / 2 - 4, 56, w * 0.88, 'bold 56px Arial', '#c1ae95')
  word(g, 'P A R K   A R C A D E', w / 2, 51, w * 0.88, 'bold 56px Arial', '#474440')
}

function anemos(g, w) {
  for (const x of [50, w - 50]) {
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4
      oval(g, x + 16 * Math.cos(a), 50 + 16 * Math.sin(a), 14, 4, '#357186', a + 0.44)
    }
  }
  word(g, 'A N E M O S', w / 2, 51, w - 180, 'bold 76px Georgia', '#124356')
}

function theatre(g, w) {
  rim(g, w, '#c69755')
  for (const x of [17, w - 17]) for (const y of [18, 50, 82]) oval(g, x, y, 4, 4, '#ffdfa3')
  word(g, 'SandCastle', w / 2, 57, w - 61, 'bold 82px Georgia', '#231725')
  word(g, 'SandCastle', w / 2, 51, w - 61, 'bold 82px Georgia', '#ffe0a6')
}

function surf(g, w) {
  g.lineCap = 'round'
  for (const y of [45, 64]) {
    g.beginPath()
    g.moveTo(11, y)
    g.bezierCurveTo(29, y - 31, 44, y + 9, 71, y - 17)
    g.lineWidth = 10
    g.strokeStyle = '#fff'
    g.stroke()
  }
  word(g, 'BILLABONG', (w + 75) / 2, 52, w - 96, 'bold 72px Arial', '#fcfcfa')
}

// Narrow illustrated poster beside the surf shop.
function pizza(g, w) {
  oval(g, w / 2, 41, 26, 26, '#a26536')
  oval(g, w / 2, 41, 23, 23, '#eec17d')
  for (let i = 0; i < 48; i++) {
    const r = Math.sqrt(i) * 3.1
    oval(
      g,
      w / 2 + r * Math.cos(2.4 * i),
      41 + r * Math.sin(2.4 * i),
      2.8,
      1.6,
      ['#8f2617', '#43682f', '#fbecd2', '#cb4421'][i % 4],
      i,
    )
  }
  word(g, 'PIZZA', w / 2, 78, w * 0.8, 'bold 10px Georgia', '#fff3d7')
  g.fillStyle = '#fff7e7'
  g.fillRect(0, 87, w, 13)
  word(g, 'NOW OPEN', w / 2, 94, w * 0.95, 'bold 8px Arial', '#262228')
}

function grill(g, w) {
  rim(g, w, '#c9914e')
  word(g, 'EAT STREET', w / 2, 39, w * 0.83, 'bold 46px Georgia', '#ffcd77')
  word(g, 'G R I L L', w / 2, 76, w * 0.65, 'bold 26px Arial', '#fff4d6')
}

function abc(g, w) {
  rim(g, w, '#e0e6ef', 6)
  word(g, 'A B C   S T O R E S', w / 2, 52, w * 0.89, 'bold 62px Arial', '#fffdfc')
}

// Shop lettering on stone must leave the wall visible between the letters.
function raised(g, w, name) {
  const script = name === 'Ferragamo' || name === 'Cartier'
  const title = name === 'Ferragamo' ? 'Salvatore Ferragamo' : name
  const font = script ? 'italic bold 71px Georgia' : name === 'LOUIS VUITTON' ? 'bold 81px Arial' : '73px Georgia'
  for (const [n, c] of [
    [5, '#24170954'],
    [2, '#8d8174'],
    [0, '#171616'],
  ])
    word(g, title, w * 0.5 + n, 49 + n, w * 0.95, font, c)
}

function godiva(g, w, name) {
  const dark = name === 'G O D I V A' && w > 400
  const ink = dark ? '#f4dfaf' : name === 'GODIVA' ? '#fff7e6' : '#413225'
  if (name === 'GODIVA') {
    g.fillStyle = '#98b0bf'
    g.fillRect(0, 0, w, 100)
  }
  word(g, 'G O D I V A', w / 2, dark ? 53 : 43, w * 0.87, dark ? '79px Georgia' : '56px Georgia', ink)
  if (!dark) word(g, 'B E L G I U M   •   1 9 2 6', w / 2, 78, w * 0.68, '16px Arial', ink)
}

function tourist(g, w) {
  const green = '#207d43'
  g.fillStyle = green
  g.fillRect(0, 0, w, 100)
  const x = w * 0.19
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    oval(g, x + 17 * Math.cos(a), 50 + 17 * Math.sin(a), 14, 8, '#e2f0bb', a)
    oval(g, x + 17 * Math.cos(a), 50 + 17 * Math.sin(a), 11, 5, green, a)
  }
  oval(g, x, 50, 5, 5, '#fff')
  word(
    g,
    'LeaLea',
    w > 500 ? w * 0.44 : w * 0.59,
    w > 500 ? 51 : 42,
    w > 500 ? w * 0.37 : w * 0.59,
    'bold 66px Arial',
    '#fff',
  )
  if (w < 500) word(g, 'Tourist Information', w * 0.59, 80, w * 0.66, 'bold 19px Arial', '#ecfad4')
  else word(g, 'Tourist Information', w * 0.82, 51, w * 0.27, '32px Arial', '#fff')
}

function plaza(g, w) {
  const vertical = w < 100
  if (vertical) {
    g.translate(w, 0)
    g.rotate(Math.PI * 0.5)
    g.scale(w / 100, w / 100)
    w = 10000 / w
  }
  word(g, 'the', w * 0.17, 54, w * 0.19, 'bold 29px Georgia', '#191a20')
  word(g, 'Plaza', w * 0.59, 54, w * 0.66, 'bold 93px Georgia', '#191a20')
  line(
    g,
    [
      [w * 0.09, 89],
      [w * 0.91, 89],
    ],
    '#aa8f62',
    1.4,
  )
}

function coffee(g, w) {
  const x = w * 0.094
  oval(g, x, 50, 41, 41, '#ceb27c')
  oval(g, x, 50, 37, 37, '#192c27')
  for (const y of [38, 58]) {
    oval(g, x + (y - 48) * 0.6, y, 11, 17, '#f4e3b7', 0.5)
    oval(g, x + (y - 48) * 0.6, y, 2, 13, '#65442d', 0.5)
  }
  word(g, 'HONOLULU COFFEE', w * 0.56, 46, w * 0.82, 'bold 66px Georgia', '#fff6df')
  word(g, 'H A W A I I', w * 0.56, 85, w * 0.44, 'bold 20px Arial', '#dabb8b')
}

function pika(g, w) {
  const x = w * 0.38
  const ink = w > 400 ? '#9d463d' : '#652422'
  if (w > 400) oval(g, x + 3, 48, 42, 38, '#ffb445')
  word(g, 'little', w * 0.19, 52, w * 0.3, 'italic 63px Georgia', ink)
  word(g, 'PIKA’S', w * 0.706, 54, w * 0.52, '68px Georgia', ink)
  line(
    g,
    [
      [x, 32],
      [x + 5, 51],
      [x + 3, 77],
    ],
    '#674331',
    3,
  )
  for (let i = -2; i <= 2; i++) {
    g.beginPath()
    g.moveTo(x, 32)
    g.quadraticCurveTo(x + i * 12, 8, x + 13 * i, 33 + 3 * Math.abs(i))
    g.fillStyle = '#476443'
    g.fill()
    g.strokeStyle = '#476443'
    g.lineWidth = 3
    g.stroke()
  }
}

function ice(g, w) {
  rim(g, w, '#ba7481', 5)
  word(g, 'Häagen-Dazs', w / 2 + 3, 56, w * 0.82, 'bold 79px Georgia', '#360d1a')
  word(g, 'Häagen-Dazs', w / 2, 52, w * 0.82, 'bold 79px Georgia', '#fff4df')
}
