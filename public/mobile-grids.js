import { lite } from './render-profile.js'

// Planar RGBA, delta from the same column one row above. Decode the
// gzip stream straight into the final interleaved array, including when
// a chunk ends halfway through a row or colour channel.
export async function unpackGrid(stream, width, pixels) {
  const bytes = new Uint8Array(pixels * 4)
  const reader = stream.pipeThrough(new DecompressionStream('gzip')).getReader()
  let offset = 0
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    if (offset + value.length > bytes.length) {
      await reader.cancel()
      throw Error('Oversized grid')
    }
    let start = 0
    while (start < value.length) {
      const channel = Math.floor(offset / pixels)
      const i = offset % pixels
      const end = Math.min(value.length, start + pixels - i)
      offset += end - start
      for (let dst = i * 4 + channel; start < end; dst += 4) {
        bytes[dst] = value[start++] + (dst < width * 4 ? 0 : bytes[dst - width * 4])
      }
    }
  }
  if (offset !== bytes.length) throw Error('Incomplete grid')
  return bytes
}

export async function loadGrid(name, width, pixels) {
  if (lite && !name.startsWith('s-') && typeof DecompressionStream === 'function') {
    try {
      const response = await fetch('assets/m-' + name + '-delta.bin')
      if (!response.ok) throw Error(String(response.status))
      return await unpackGrid(response.body, width, pixels)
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
