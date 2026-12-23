// Shared by the full-resolution renderer, phone previews and the worker.
const { sin, cos, PI } = Math

function court(g, radius) {
  const c = g.canvas, scale = 1536 / c.width
  const R = radius
  g.translate(768, 768)
  g.scale(768 / R, 768 / R)
  let seed = 812
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  g.fillStyle = '#b9ab95'
  g.fillRect(-R, -R, R * 2, R * 2)
  for (let j = 0; j < 10; j++) {
    const r = 1.41 + 0.546 * j,
      N = 18 + 4 * j
    for (let i = 0; i < N; i++) {
      const a = ((i + (j % 2) * 0.5) * 2 * PI) / N,
        b = a + (2 * PI) / N
      const dark = j % 2 === 0 && (a < 1.53 || (a > 2.72 && a < 3.6) || a > 5.75)
      const k = Math.floor(4 * random())
      g.fillStyle = dark
        ? ['#454a47', '#4d4a43', '#373f41', '#394344'][k]
        : ['#bcb29d', '#a59c91', '#c7bfb0', '#a89988'][k]
      g.beginPath()
      g.arc(0, 0, r, a, b)
      g.arc(0, 0, r + 0.55, b, a, true)
      g.closePath()
      g.fill()
      g.strokeStyle = '#756b5f'
      g.lineWidth = 0.009
      g.stroke()
    }
  }
  g.fillStyle = '#efe2c7'
  g.beginPath()
  g.arc(0, 0, 1.405, 0, PI * 2)
  g.fill()
  for (let i = 0; i < 4; i++) {
    g.rotate(PI / 2)
    g.fillStyle = '#985944'
    g.beginPath()
    g.moveTo(0, 0)
    g.quadraticCurveTo(0.93, -0.1, 0.93, -0.93)
    g.quadraticCurveTo(0.1, -0.93, 0, 0)
    g.fill()
    g.fillStyle = '#d2a379'
    g.beginPath()
    g.ellipse(0.39, -0.39, 0.244, 0.108, -0.785, 0, 2 * PI)
    g.fill()
    g.strokeStyle = '#523c36'
    g.lineWidth = 0.039
    g.beginPath()
    g.moveTo(0.94, -0.78)
    g.bezierCurveTo(1.36, -0.35, 1.33, 0.43, 0.991, 0.27)
    g.quadraticCurveTo(0.85, 0.19, 0.989, 0.087)
    g.stroke()
  }
  g.fillStyle = '#bd894a'
  g.beginPath()
  g.arc(0, 0, 0.141, 0, 2 * PI)
  g.fill()
  const data = g.getImageData(0, 0, c.width, c.height)
  for (let y = 0, k = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++, k += 4) {
      const xx = x * scale, yy = y * scale
      const a = xx * 0.026 + sin(yy * 0.022) * 1.4 + sin(xx * 0.054 + yy * 0.03)
      const d = 4 * sin(a) + 8 * Math.pow(Math.abs(sin(a * 2 + yy * 0.012)), 20) + 17 * (random() - 0.5)
      for (let l = 0; l < 3; l++) data.data[k + l] += d
    }
  g.putImageData(data, 0, 0)
}

function street(ctx) {
  ctx.fillStyle = '#775d4b'
  ctx.fillRect(0, 0, 1024, 1024)
  for (let y = -1; y < 16; y++)
    for (let x = -1; x < 16; x++) {
      const k = (x - y + 16) % 4
      if (k === 1 || k === 2) continue
      const i = (x + 16) % 16,
        j = (y + 16) % 16
      ctx.fillStyle = ['#bf805e', '#a46c56', '#cc926f', '#af765c', '#be8566', '#ad684f'][
        Math.abs(((i * 37) ^ (j * 89) ^ (i * j)) % 6)
      ]
      ctx.fillRect(64 * x + 1.2, 64 * y + 1.2, (k === 0 ? 128 : 64) - 2.4, (k === 0 ? 64 : 128) - 2.4)
    }
  let seed = 42
  const d = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height)
  for (let i = 0; i < d.data.length; i += 4) {
    const n = 30 * ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5)
    for (let j = 0; j < 3; j++) d.data[i + j] += n
  }
  ctx.putImageData(d, 0, 0)
}

export const patterns = { court, street }
