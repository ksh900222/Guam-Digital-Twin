import * as T from './three.module.min.js'

// Use the existing box, cylinder and sphere UVs. All decoration stays on
// the original surface, even when seen edge-on from the pavement.
function print(w, h, paint, material = new T.MeshLambertMaterial()) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d'), w, h)
  material.map = new T.CanvasTexture(canvas)
  material.map.colorSpace = T.SRGBColorSpace
  material.map.anisotropy = 4
  return material
}

function leaf(g, x, y, a, length, ink) {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.scale(length, length)
  g.fillStyle = ink
  g.beginPath()
  g.moveTo(0, 0)
  g.quadraticCurveTo(-0.49, -0.53, 0.13, -1)
  g.quadraticCurveTo(0.39, -0.34, 0, 0)
  g.fill()
  g.strokeStyle = '#ffefa067'
  g.lineWidth = 0.022
  g.beginPath()
  g.moveTo(0, 0)
  g.lineTo(0.08, -0.84)
  g.stroke()
  g.restore()
}

function hibiscus(g, x, y, size, ink) {
  g.save()
  g.translate(x, y)
  g.scale(size, size)
  g.rotate(x)
  const petal = g.createRadialGradient(0, 0, 0.08, 0, 0, 1)
  petal.addColorStop(0, '#7c1228')
  petal.addColorStop(0.68, ink)
  petal.addColorStop(1, '#ffe6be')
  for (let j = 0; j < 5; j++) {
    g.rotate(Math.PI * 0.4)
    g.fillStyle = petal
    g.beginPath()
    g.moveTo(0, 0)
    g.bezierCurveTo(-1, -0.7, 0.06, -1.21, 0.18, -0.95)
    g.bezierCurveTo(0.74, -0.92, 0.3, -0.21, 0, 0)
    g.fill()
    g.strokeStyle = '#ffefd777'
    g.lineWidth = 0.02
    for (let k = -1; k <= 1; k++) {
      g.beginPath()
      g.moveTo(0, 0)
      g.quadraticCurveTo(-0.09, -0.32, k * 0.19, -0.68)
      g.stroke()
    }
  }
  g.fillStyle = '#ffc24e'
  g.fillRect(-0.035, 0, 0.07, 0.57)
  for (let i = 0; i < 9; i++) g.fillRect(0.11 * Math.cos(i * 3), 0.39 + i * 0.03, 0.07, 0.07)
  g.restore()
}

export function giftWindow(pane, aspect) {
  const window = pane.clone()
  window.color.set(0xffffff)
  window.opacity = 0.95
  return print(
    Math.min(1536, Math.round(256 * aspect)),
    256,
    (g, w, h) => {
      const sky = g.createLinearGradient(0, 0, 70, h)
      sky.addColorStop(0, '#3546576e')
      sky.addColorStop(0.42, '#b7d8ec25')
      sky.addColorStop(1, '#34212b59')
      g.fillStyle = sky
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < w / 19; i++) {
        const x = i * 19
        const y = 212 + 19 * Math.sin(i * 0.53)
        for (let j = -2; j <= 2; j++)
          leaf(g, x, y, j * 0.61, 48 + 28 * Math.sin(i + j), ['#214d3c', '#537936', '#84a43d'][(i + j + 3) % 3])
      }
      for (let i = 0; i < w / 64; i++)
        hibiscus(
          g,
          28 + i * 64,
          164 + 28 * Math.cos(i * 1.7),
          36 + 11 * Math.sin(i),
          ['#ff8fb4', '#f55245', '#ffca46', '#fcf7e9'][i % 4],
        )
    },
    window,
  )
}

export function tropicalPanel() {
  return print(128, 480, (g, w, h) => {
    g.fillStyle = '#fff6dd'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 11; i++) {
      const s = i % 2 ? 1 : -1
      leaf(g, 64 - s * 69, 60 + i * 48, s * (0.68 + 0.41 * Math.sin(i)), 127, '#3448367c')
    }
    for (const y of [79, 266, 428]) hibiscus(g, 63, y, 58, '#fff4dc')
  })
}

export function canvasHem() {
  return print(1024, 64, (g, w, h) => {
    const shade = g.createLinearGradient(0, 0, 0, h)
    for (const [p, c] of [
      [0, '#999'],
      [0.1, '#fff'],
      [0.8, '#eee'],
      [0.92, '#aaa'],
      [1, '#fff'],
    ])
      shade.addColorStop(p, c)
    g.fillStyle = shade
    g.fillRect(0, 0, w, h)
    for (let x = 0; x < w; x += 128) {
      g.fillStyle = '#0002'
      g.fillRect(x, 0, 4, h)
      g.fillStyle = '#fff'
      g.fillRect(x + 4, 0, 2, h)
    }
    for (let x = 0; x < w; x += 5) g.fillRect(x, 54, 3, 1)
  })
}

export function marqueeLights() {
  return print(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = '#8f592d'
      g.fillRect(0, 0, w, h)
      g.translate(w / 2, h / 2)
      for (let r = 15; r < 253; r += 18) {
        g.beginPath()
        g.arc(0, 0, r, 0, Math.PI * 2)
        g.lineWidth = 14
        g.strokeStyle = '#edb966'
        g.stroke()
        const count = Math.round((2 * Math.PI * r) / 16)
        g.fillStyle = '#fffdeb'
        for (let i = 0; i < count; i++) {
          g.rotate((2 * Math.PI) / count)
          g.beginPath()
          g.arc(r, 0, 5.6, 0, Math.PI * 2)
          g.fill()
        }
      }
    },
    new T.MeshBasicMaterial(),
  )
}

// The petals and menu dishes are flattened spheres. Center the illustrations
// on the street-facing (+Z) quarter of their longitude.
export function petalVeins() {
  return print(256, 128, (g, w, h) => {
    const gradient = g.createRadialGradient(10, 64, 12, 10, 64, 112)
    gradient.addColorStop(0, '#662231')
    gradient.addColorStop(0.65, '#ffbcb6')
    gradient.addColorStop(1, '#ffffff')
    g.fillStyle = gradient
    g.fillRect(0, 0, w, h)
    g.strokeStyle = '#93383d7f'
    for (let j = -8; j <= 8; j++) {
      g.beginPath()
      g.moveTo(20, 64)
      g.quadraticCurveTo(57, 64 + 2 * j, 106 - 0.65 * j * j, 64 + j * 6)
      g.stroke()
    }
  })
}

export function menuDishes() {
  return print(256, 128, (g, w, h) => {
    g.fillStyle = '#9b4d26'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 95; i++) {
      const x = 64 + Math.cos(i * 2.4) * 5 * Math.sqrt(i)
      const y = 64 + Math.sin(i * 2.4) * 5 * Math.sqrt(i)
      g.beginPath()
      g.arc(x, y, 8, i, i + 3.7)
      g.strokeStyle = i % 2 ? '#efa84f' : '#ffe2a1'
      g.lineWidth = 2
      g.stroke()
      g.fillStyle = ['#9dde40', '#e84413', '#fef7c6', '#633b1f'][i % 4]
      g.fillRect(x, y, 6, 8)
    }
  })
}

// Smoked patterned screens sit behind the three upper panes over the steps.
// Reflections get dimmer at the lintel and warmer towards the bottom rail.
export function wovenGlass() {
  return print(
    384,
    384,
    (g, w, h) => {
      const sky = g.createLinearGradient(0, 0, 116, h)
      sky.addColorStop(0, '#293334')
      sky.addColorStop(0.28, '#546266')
      sky.addColorStop(0.48, '#6a787b')
      sky.addColorStop(0.9, '#424341')
      sky.addColorStop(1, '#25222a')
      g.fillStyle = sky
      g.fillRect(0, 0, w, h)
      for (let i = -h; i < 2 * w; i += 16) {
        for (const s of [1, -1]) {
          g.strokeStyle = s > 0 ? '#ffffff50' : '#110f1e75'
          g.lineWidth = 1.4
          g.beginPath()
          g.moveTo(i, 0)
          g.lineTo(i + s * h, h)
          g.stroke()
        }
      }
      for (let x = 0; x <= w; x += 96) {
        g.fillStyle = '#0a151937'
        g.fillRect(x, 0, 3, h)
        g.fillStyle = '#ffffff40'
        g.fillRect(x + 3, 0, 1, h)
      }
      for (let y = 0; y < h; y += 16)
        for (let x = 0; x < w; x += 16) {
          g.fillStyle = '#fffbdb69'
          g.fillRect(x + 7, y + 7, 2, 2)
        }
    },
    new T.MeshPhongMaterial({ specular: 0x677477, shininess: 42, emissive: 0x07090b }),
  )
}

export function boutiqueStone() {
  return print(256, 512, (g, w, h) => {
    g.fillStyle = '#fcfaf7'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 23000; i++) {
      g.fillStyle = i % 2 ? '#af90722a' : '#756a5616'
      g.fillRect((i * 47.503) % w, (i * 17.349) % h, 1 + Math.sin(i) * 0.7, 1)
    }
    for (let y = 0; y < h; y += 64) {
      g.fillStyle = '#d4cec4'
      g.fillRect(0, y, w, 1)
      g.fillRect(w * 0.5, y, 1, 64)
      g.fillStyle = '#fff'
      g.fillRect(0, y + 1, w, 1)
    }
  })
}

export function planterWood() {
  return print(384, 192, (g, w, h) => {
    for (let i = 0; i < 12; i++) {
      const x = i * 32
      const slat = g.createLinearGradient(x, 0, x + 32, 0)
      slat.addColorStop(0, '#39312e')
      slat.addColorStop(0.11, '#f6d3a3')
      slat.addColorStop(0.17, '#ddbd9a')
      slat.addColorStop(0.9, i % 3 ? '#d1ad8e' : '#ffe4b8')
      slat.addColorStop(1, '#282327')
      g.fillStyle = slat
      g.fillRect(x, 0, 32, h)
      for (let y = 0; y < h; y += 5) {
        g.fillStyle = '#48241938'
        g.fillRect(x + 15 + 9 * Math.sin(y * 0.05 + i), y, 1, 9)
      }
    }
    for (const y of [3, h - 10]) {
      g.fillStyle = '#433730'
      g.fillRect(0, y, w, 8)
      g.fillStyle = '#efdba3'
      g.fillRect(0, y, w, 2)
    }
  })
}

// The circular café plaque is a flattened sphere. Fit the sunset to its
// forward hemisphere, with the palms above the separate lettering strip.
export function sunsetPlaque() {
  return print(512, 256, (g, w, h) => {
    const sun = g.createRadialGradient(118, 104, 7, 128, 120, 118)
    sun.addColorStop(0, '#ffe370')
    sun.addColorStop(0.6, '#ff973f')
    sun.addColorStop(1, '#cc402a')
    g.fillStyle = sun
    g.fillRect(0, 0, w, h)
    for (const [x, y, size] of [
      [146, 77, 1],
      [178, 104, 0.65],
    ]) {
      g.save()
      g.translate(x, y)
      g.scale(size, size)
      g.fillStyle = '#311c23'
      g.beginPath()
      g.moveTo(0, 0)
      g.quadraticCurveTo(7, 46, 3, 105)
      g.lineTo(10, 105)
      g.closePath()
      g.fill()
      for (let i = 0; i < 10; i++) {
        g.rotate(Math.PI * 0.2)
        g.beginPath()
        g.moveTo(0, 0)
        g.quadraticCurveTo(14, -17, 35, 3)
        for (let j = 6; j >= 1; j--) {
          g.lineTo(j * 5, 4)
          g.lineTo(j * 5 - 1, -2)
        }
        g.fill()
      }
      g.restore()
    }
    g.fillStyle = '#fff7e5'
    g.fillRect(0, 173, w, 42)
    g.textAlign = 'center'
    g.fillStyle = '#341d17'
    g.font = 'bold 12px Arial'
    g.fillText('TUMON BAY  •  GUAM', 128, 188, 100)
  })
}
