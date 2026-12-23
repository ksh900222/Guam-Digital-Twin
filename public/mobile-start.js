import { lite } from './render-profile.js'
import { modules, images, grids } from './mobile-files.js'

// The link and its eventual consumer must use the same URL and CORS mode.
// Keep the PC and tablet request graph free of phone images and grid data.
function hint(href, as) {
  const link = document.createElement('link')
  link.rel = as ? 'preload' : 'modulepreload'
  if (as) link.as = as
  link.crossOrigin = 'anonymous'
  link.href = href
  document.head.append(link)
}

if (lite) {
  for (const name of modules) hint(name)
  for (const name of grids) {
    if (!name.endsWith('-delta.bin') || typeof DecompressionStream === 'function')
      hint('assets/' + name, 'fetch')
  }
  for (const name of images) hint('assets/' + name, 'image')
}
