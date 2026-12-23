import { patterns } from './paving-pattern.js'

self.onmessage = ({ data: { key, size, radius } }) => {
  const canvas = new OffscreenCanvas(size, size)
  const ctx = canvas.getContext('2d')
  patterns[key](ctx, radius)
  const pixels = ctx.getImageData(0, 0, size, size)
  self.postMessage(pixels, [pixels.data.buffer])
}
