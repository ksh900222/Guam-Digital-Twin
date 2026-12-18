// Produce a fixed-step comparison of the normal guided walk. Capture each
// WebGL frame immediately after the display pass, before the canvas clears.
import { chromium } from 'playwright-core'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { channelSwim } from '../public/layout.js'
// Optional second route: record-bridge.js OUTPUT cove-tree
const [out, place = 'pool-path'] = process.argv.slice(2)
if (!['pool-path', 'cove-tree'].includes(place)) throw Error('Unknown recording route')
const swim = place === 'cove-tree'
if (!out) throw Error('Provide an output directory')
await mkdir(out, { recursive: true })
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const base = process.env.BASE
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1 })
  if (base)
    await p.route('**/*', (r) => {
      const path = new URL(r.request().url()).pathname
      return r.fulfill({ path: base + (path === '/' ? '/index.html' : path) })
    })
  await p.route('**/main.js', async (r) => {
    const source = base ? await readFile(base + '/main.js', 'utf8') : await (await r.fetch()).text()
    const body = source.replace('  requestAnimationFrame(render)\n}', '}').replace(
      'requestAnimationFrame(render)',
      `
    window.advance=()=>{render(then+1000/24);return state()}
    window.record=()=>{const {x,z,auto}=advance();return [x,z,auto,canvas.toDataURL('image/jpeg',.94)]}
    for(let i=0;i<38;i++) window.advance()
    `,
    )
    await r.fulfill({ body, contentType: 'text/javascript' })
  })
  await p.goto(
    (process.env.SIMULATOR_URL || 'http://localhost:5000') +
      '/?place=' +
      place +
      '&time=' +
      (swim ? '14:40' : 'night') +
      '&speed=0',
  )
  await p.waitForSelector('#loading', { state: 'hidden' })
  const path = []
  // Two seconds from the photo position before the guided swim starts.
  const hold = swim ? 48 : 0
  for (let i = 0; i < (swim ? 520 : 192); i++) {
    if (i === hold) await p.click('#auto')
    const [x, z, auto, data] = await p.evaluate(() => window.record())
    path.push([x, z])
    await writeFile(out + '/' + i + '.jpg', Buffer.from(data.split(',')[1], 'base64'))
    if (!auto && i >= hold) {
      if (!swim) throw Error('Unexpected stop at frame ' + i)
      break
    }
  }
  if (swim) {
    const [a, b] = channelSwim.at(-1)
    const [x, z] = path.at(-1)
    if (Math.hypot(x - a, z - b) > 0.05) throw Error('Swim ended at ' + [x, z])
  }
  console.log(path[0], path.at(-1))
  await writeFile(out + '/path.json', JSON.stringify(path))
} finally {
  await b.close()
}
