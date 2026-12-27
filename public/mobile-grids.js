import { lite } from './render-profile.js'

// Planar RGBA, delta from the same column one row above. Decode the
// gzip stream straight into the final interleaved array, including when
// a chunk ends halfway through a row or colour channel.
export async function unpackGrid(stream, width, pixels, layout) {
  const bytes = new Uint8Array(layout ? layout.size : pixels * 4)
  const previous = new Uint8Array(width)
  const rowStart = layout?.row ?? ((row) => row * width * 4)
  const reader = stream.pipeThrough(new DecompressionStream('gzip')).getReader()
  let offset = 0
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    if (offset + value.length > pixels * 4) {
      await reader.cancel()
      throw Error('Oversized grid')
    }
    let start = 0
    while (start < value.length) {
      const channel = Math.floor(offset / pixels)
      const i = offset % pixels
      let column = i % width
      if (i === 0) previous.fill(0)
      const end = Math.min(value.length, start + width - column)
      offset += end - start
      // Predictor order stays in source space even when two consecutive
      // rows land on opposite sides of the stacked phone texture.
      let dst = rowStart(Math.floor(i / width)) + column * 4 + channel
      for (; start < end; dst += 4, column++) {
        previous[column] += value[start++]
        bytes[dst] = previous[column]
      }
    }
  }
  if (offset !== pixels * 4) throw Error('Incomplete grid')
  layout?.pad(bytes)
  return bytes
}

export async function loadGrid(name, width, pixels, layout) {
  if (lite && !name.startsWith('s-') && typeof DecompressionStream === 'function') {
    try {
      const response = await fetch('assets/m-' + name + '-delta.bin')
      if (!response.ok) throw Error(String(response.status))
      return await unpackGrid(response.body, width, pixels, layout)
    } catch (error) {
      console.warn('Using original grid', name, error)
    }
  }
  const source = await fetch('assets/' + name + '.bin')
  if (!source.ok) throw Error('Missing grid ' + name)
  const data = new Uint8Array(await source.arrayBuffer())
  if (data.length !== pixels * 4) throw Error('Invalid grid ' + name)
  return data
}
