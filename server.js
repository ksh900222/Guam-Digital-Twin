import http from 'node:http'
import { networkInterfaces } from 'node:os'
import { readFile } from 'node:fs/promises'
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
async function respond(req, res) {
  const path = req.url.split('?')[0]
  const file = path === '/' ? 'index.html' : path.slice(1)
  const mime = types[file.split('.').pop()]
  if (/^(assets\/)?[\w.-]+$/.test(file) && mime) {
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
      Object.values(networkInterfaces()).flat().filter((item) => item.family === 'IPv4').map((item) => item.address),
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
