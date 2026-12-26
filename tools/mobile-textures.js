// Prepare only the simulator's tracked material maps. Never include local
// reference photos or captures. Ship these alongside the full-size maps so
// a phone never needs to decode a large source image just to resize it.
import { execFileSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const recovery = process.argv.includes('--safe')
const paths = execFileSync('git', ['ls-files', 'public/assets/*.jpg'], { encoding: 'utf8' })
  .trim().split('\n').filter(path => !/\/(?:[ms]-|print-|walk-)|_(?:nor_gl|diff)_2k\.jpg$/.test(path))
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  for (const path of paths) {
    const bytes = await readFile(path)
    const size = path.endsWith('_puresky.jpg') ? (recovery ? 1024 : 2048) : (recovery ? 256 : 512)
    const encoded = await page.evaluate(async ([input, limit]) => {
      const img = new Image()
      img.src = 'data:image/jpeg;base64,' + input
      await img.decode()
      const ratio = limit / Math.max(img.width, img.height)
      if (ratio >= 1) return input
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * ratio)
      canvas.height = Math.round(img.height * ratio)
      const ctx = canvas.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      return canvas.toDataURL('image/jpeg', .91).split(',')[1]
    }, [bytes.toString('base64'), size])
    await writeFile(path.replace('/assets/', recovery ? '/assets/s-' : '/assets/m-'), Buffer.from(encoded, 'base64'))
  }
  console.log('Mobile material maps', paths.length)
} finally {
  await browser.close()
}
