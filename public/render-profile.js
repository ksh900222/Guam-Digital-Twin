// Choose once, before the first texture decode. Window width changes on
// rotation and in iPad split view, so it must not select a different asset set.
const override = new URLSearchParams(globalThis.location?.search).get('lite')
const ua = globalThis.navigator?.userAgent || ''
const phone = !/iPad|Macintosh/i.test(ua) && (
  /iPhone|iPod|Android.*Mobile/i.test(ua) || globalThis.navigator?.userAgentData?.mobile === true
)
export const lite = override === '1' || (override !== '0' && phone)
export const textureRoot = lite ? 'assets/m-' : 'assets/'
