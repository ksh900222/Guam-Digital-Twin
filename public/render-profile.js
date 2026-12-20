// Decide before decoding images or allocating the first drawing buffer.
// A small split-view window is not evidence that a device is a phone.
export const lite = new URLSearchParams(globalThis.location?.search).get('lite') === '1'
export const textureRoot = lite ? 'assets/m-' : 'assets/'
