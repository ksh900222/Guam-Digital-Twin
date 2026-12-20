import http from 'node:http'
import { networkInterfaces } from 'node:os'
import { readFile, stat } from 'node:fs/promises'
import { createReadStream } from 'node:fs'
const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  css: 'text/css',
  jpg: 'image/jpeg',
  svg: 'image/svg+xml',
  txt: 'text/plain',
  bin: 'application/octet-stream',
  gltf: 'model/gltf+json',
}
// Safari requests byte ranges when opening and seeking in the walk video.
async function walkVideo(req, res, url) {
  const { size } = await stat(url)
  const range = req.headers.range?.match(/^bytes=(\d*)-(\d*)$/)
  let start = 0,
    end = size - 1
  if (range) {
    start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]))
    if (range[1] && range[2]) end = Math.min(end, Number(range[2]))
    if (start > end) return res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end()
    res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`)
  }
  res.writeHead(range ? 206 : 200, {
    'Content-Type': 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Content-Length': end - start + 1,
  })
  if (req.method === 'HEAD') return res.end()
  const stream = createReadStream(url, { start, end })
  res.on('close', () => stream.destroy())
  stream.on('error', () => res.destroy()).pipe(res)
}
async function respond(req, res) {
  const path = req.url.split('?')[0]
  // Only the rendered gallery is served. Keep references, scripts and logs private.
  if (
    path === '/interior' ||
    path === '/tour' ||
    path === '/lounge' ||
    path === '/levels' || path === '/lobby-plan' || path === '/lobby-corner' || path === '/lobby-stairs' || path === '/aqua-entry' || path === '/pool-track' ||
    path === '/atlas'
  )
    return res.writeHead(302, { Location: path + '/' }).end()
  const gallery =
    path.match(/^\/(interior|tour)\/(index\.html|(?:before|after|walk)\/[\w-]+\.jpg|review\.mp4)?$/) ||
    path.match(/^\/(levels|lobby-plan|lobby-corner|lobby-stairs|aqua-entry|pool-track)\/(index\.html|(?:before|after)\/[\w-]+\.jpg|review\.mp4)?$/) ||
    path.match(/^\/(lounge)\/(index\.html|(?:before|improved|after)\/[\w-]+\.jpg)?$/)
  if (gallery) {
    const asset = gallery[2] || 'index.html'
    const folder = gallery[1] === 'interior' ? 'interior-pass' : gallery[1]
    const url = new URL('previews/' + folder + '/' + asset, import.meta.url)
    try {
      if (asset === 'review.mp4') return await walkVideo(req, res, url)
      const data = await readFile(url)
      res.writeHead(200, {
        'Content-Type': asset === 'index.html' ? types.html : types.jpg,
        'Cache-Control': 'private, no-cache',
      })
      return res.end(data)
    } catch {
      return res.writeHead(404).end()
    }
  }
  if (path === '/atlas/Tumon-walk.pdf') {
    try {
      const pdf = await readFile(new URL('previews/atlas/Tumon-walk.pdf', import.meta.url))
      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Cache-Control': 'private, no-cache',
        'Content-Length': pdf.length,
      })
      return res.end(req.method === 'HEAD' ? undefined : pdf)
    } catch {
      return res.writeHead(404).end()
    }
  }
  const atlas = /^\/atlas\/(?:index\.html|compare\.html|plans\.js|reader\.js)?$/.test(path)
  const file = path === '/' ? 'index.html' : path === '/atlas/' ? 'atlas/index.html' : path.slice(1)
  const mime = types[file.split('.').pop()]
  if ((atlas || /^(assets\/)?[\w.-]+$/.test(file)) && mime) {
    try {
      const data = await readFile(new URL('public/' + file, import.meta.url))
      res.writeHead(200, {
        'Content-Type': mime,
        'Cache-Control': file.endsWith('.jpg') ? 'max-age=86400' : 'no-cache',
      })
      return res.end(data)
    } catch {}
  }
  res.writeHead(404).end()
}
function listen(port, address, onError) {
  const server = http.createServer(respond)
  server.on('error', (error) => {
    if (onError) onError(error)
    else console.error(address, port, error.message)
  })
  server.listen(port, address, () =>
    console.log('http://' + (address === '::1' ? '[::1]' : address) + ':' + port),
  )
  return server
}

// macOS AirPlay can reserve *:5000 while allowing listeners on individual
// addresses. Track DHCP changes and VPN interfaces that appear after launch.
function followInterfaces(port) {
  const listeners = new Map()
  function sync() {
    const addresses = new Set(
      Object.values(networkInterfaces())
        .flat()
        .filter((item) => item.family === 'IPv4')
        .map((item) => item.address),
    )
    for (const [address, server] of listeners) {
      if (addresses.has(address)) continue
      listeners.delete(address)
      server.close()
    }
    for (const address of addresses) {
      if (listeners.has(address)) continue
      const server = listen(port, address, (error) => {
        listeners.delete(address)
        console.error(address, port, error.message)
      })
      listeners.set(address, server)
    }
  }
  sync()
  setInterval(sync, 5000)
}

for (const port of [5000, 8080]) {
  listen(port, '0.0.0.0', (error) => {
    if (process.platform === 'darwin' && error.code === 'EADDRINUSE') {
      console.warn('Wildcard port occupied, binding IPv4 interfaces separately', port)
      followInterfaces(port)
    } else console.error(port, error.message)
  })
}
// Keep localhost working in browsers that prefer IPv6 over IPv4.
listen(5000, '::1')
