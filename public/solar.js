import { lite } from './render-profile.js'
// SunCalc 1.9.0, UTC instants throughout. Guam uses UTC+10 year round.
// The model's local -X points out to sea. Its heading is approximate.
import { starField } from './stars.js'
import ephemeris from './suncalc.js'
import * as T from './three.module.min.js'
const offset = 10 * 3600000,
  latitude = 13.515,
  longitude = 144.805,
  heading = .39
const params = new URLSearchParams(location.search)
const $ = (id) => document.getElementById(id)
const smooth = T.MathUtils.smoothstep
const toDeg = (x) => (x * 180) / Math.PI
function direction(out, { azimuth, altitude }) {
  const a = azimuth - heading,
    c = Math.cos(altitude)
  out.set(-Math.sin(a) * c, Math.sin(altitude), Math.cos(a) * c)
}
export function solar({ u, sun, hemi, scene, renderer, bake }, look) {
  // The dusk sampler contributes exactly zero in full daylight. Reuse the
  // day map until just before twilight, including a manual jump to night.
  const sunsetMap = u.dusk.value
  const stars = starField(scene, u, latitude, longitude, heading)
  const speeds = [0, 1, 60, 360, 1440]
  u.probeReset = u.probeVersion = u.shadowVersion = 0
  let speed = Number(params.get('speed') ?? 60)
  if (!speeds.includes(speed)) speed = 60
  const presets = [14 * 60 + 40, 17 * 60 + 41, 5 * 60 + 18, 6 * 60 + 55]
  // A reproducible moonlit morning and a late afternoon over the bay.
  const requestedTime = params.get('time') ?? ''
  const namedPresets = { night: 2, sunset: 1, dawn: 3 }
  let preset = Object.hasOwn(namedPresets, requestedTime) ? namedPresets[requestedTime] : 0
  const clockTime = /^(\d{2}):(\d{2})$/.exec(requestedTime)
  const initialMinute =
    clockTime && +clockTime[1] < 24 && +clockTime[2] < 60
      ? Number(clockTime[1]) * 60 + Number(clockTime[2])
      : presets[preset]
  let instant = Date.UTC(2026, 11, 24, 0, initialMinute) - offset
  if (requestedTime === 'now') {
    instant = Date.now()
    speed = 1
  }
  let lastShadow = -Infinity,
    lastAtlas = -Infinity,
    lastProbe = -Infinity,
    lastZ = Infinity, focusX=21, oldX=21,
    stamp = ''
  let traced = false
  let dirty = true,
    z = 70,
    sunAlt,
    moonAlt
  const tmp = new T.Color()
  $('speed').value = String(speed)
  function update(force = false) {
    const date = new Date(instant)
    const star = ephemeris.getPosition(date, latitude, longitude)
    const moon = ephemeris.getMoonPosition(date, latitude, longitude)
    const phase = ephemeris.getMoonIllumination(date)
    direction(u.sunDir.value, star)
    direction(u.moonDir.value, moon)
    stars.update(instant)
    u.moonRoll.value = moon.parallacticAngle
    u.lunar.value = phase.fraction
    sunAlt = toDeg(star.altitude)
    moonAlt = toDeg(moon.altitude)
    const dusk = (u.evening.value = 1 - smooth(sunAlt, 1, 23))
    u.dusk.value = sunAlt > 25 ? u.day.value : sunsetMap
    const night = (u.night.value = 1 - smooth(sunAlt, -10, 1.5))
    const moonlight = phase.fraction * smooth(moonAlt, -0.4, 9)
    const direct = smooth(sunAlt, -1.1, 5)
    const lunar = sunAlt < -1.1
    const keyDir = lunar ? u.moonDir.value : u.sunDir.value
    // A smaller camera covers the walking corridor at ~3.6 cm/texel.
    // Follow in steps to avoid shimmering as the visitor walks.
    const focusZ = Math.round(z / 24) * 24
    sun.target.position.set(focusX, 12, focusZ)
    sun.position.copy(sun.target.position).addScaledVector(keyDir, 212)
    sun.intensity = lunar ? 0.135 * moonlight * smooth(-sunAlt, 1.1, 8) : direct * (3.62 - 2.18 * dusk)
    sun.color.set(0xfff6e9).lerp(tmp.set(0xff9e4a), dusk).lerp(tmp.set(0x93b0ff), night)
    hemi.intensity = T.MathUtils.lerp(1.02 - 0.26 * dusk, 0.099 + 0.029 * moonlight, night)
    hemi.color.set(0xcde4ff).lerp(tmp.set(0x98aade), dusk).lerp(tmp.set(0x8198c4), night)
    hemi.groundColor.set(0xffeac9).lerp(tmp.set(0x6576a6), night)
    // Same horizontal irradiance reference for sand and lagoon. The night
    // shader still applies moon colour and the lunar specular lobe separately.
    u.illumination.value
      .copy(sun.color)
      .multiplyScalar(Math.max(0, keyDir.y) * sun.intensity)
      .add(tmp.copy(hemi.color).multiplyScalar(hemi.intensity))
      .multiplyScalar(1 / Math.PI)
      .lerp(tmp.setRGB(0.74, 0.84, 0.93), night)
    scene.fog.color.set(0xafcfe6).lerp(tmp.set(0xe5b18e), dusk).lerp(tmp.set(0x09102a), night)
    // Track both bodies continuously but amortize the shadow and reflection passes.
    const fast = dusk > 0 && night < 1
    if (
      (force && instant !== lastShadow) ||
      oldX !== focusX || Math.round(z / 24) !== Math.round(lastZ / 24) ||
      Math.abs(instant - lastShadow) > (u.indoorDepth > 5 || u.elevated ? 90000 : 40000)
    ) {
      if (renderer.shadowMap.enabled) {
        renderer.shadowMap.needsUpdate = true
        u.shadowVersion++
      }
      lastShadow = instant
      lastZ = z
      oldX = focusX
    }
    if ((dirty && instant !== lastProbe) || Math.abs(instant - lastProbe) > (fast ? 110000 : 340000)) {
      lastProbe = instant
      u.probeVersion++
      if (dirty) u.probeReset = u.probeVersion
    }
    // Both shoreline shaders skip their atlas lookups when tracing is off.
    // Switching it on must work even while the simulation clock is frozen.
    if (lite && !u.rt.value) lastAtlas = -Infinity
    else if ((force && instant !== lastAtlas) || Math.abs(instant - lastAtlas) > (fast ? 140000 : 450000)) {
      lastAtlas = instant
      bake(renderer)
    }
    const iso = new Date(instant + offset).toISOString()
    const hm = iso.slice(11, 16)
    if (stamp !== iso.slice(0, 16) || force) {
      stamp = iso.slice(0, 16)
      $('time').querySelector('span').textContent = hm
      $('time').classList.toggle('night', night > 0.55)
      $('date').value = iso.slice(0, 10)
      $('hour').value = Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3))
      $('hm').textContent = hm
      for (const [id, alt, name] of [
        ['findSun', sunAlt, '태양'],
        ['findMoon', moonAlt, '달'],
      ]) {
        $(id).disabled = alt < 0
        $(id).textContent = name + (alt < 0 ? ' · 지평선 아래' : ' ' + Math.round(alt) + '° 보기')
      }
      $('findStar').hidden = sunAlt > -7
      $('phase').textContent = '달의 밝은 면 ' + Math.round(phase.fraction * 100) + '%'
    }
  }
  const midnight = () => Math.floor((instant + offset) / 86400000) * 86400000 - offset
  function change(t) {
    instant = t
    dirty = true
  }
  for (const b of document.querySelectorAll('[data-time]'))
    b.onclick = () => {
      preset = +b.dataset.time
      change(midnight() + 60000 * presets[preset])
      $('hours').hidden = true
    }
  $('hour').oninput = () => change(midnight() + Number($('hour').value) * 60000)
  $('date').onchange = () => {
    const t = $('date').valueAsNumber
    if (Number.isFinite(t)) change(t - offset + instant - midnight())
  }
  $('speed').onchange = () => {
    speed = Number($('speed').value)
  }
  $('now').onclick = () => {
    speed = 1
    $('speed').value = '1'
    change(Date.now())
  }
  $('findSun').onclick = () => look(u.sunDir.value)
  $('findStar').onclick = () => {
    const target = stars.focus()
    if (target) look(target)
  }
  $('findMoon').onclick = () => look(u.moonDir.value)
  return {
    advance(elapsed, pos, force = false, x = 21) {
      // Keep the pool's stable shadow origin, then follow the walker inland.
      // The old coast-only band also caught Route 14 at x=180..300.
      focusX = pos > 161 || x > 75 ? Math.round(x / 24) * 24 : 21
      z = pos
      if (!dirty) instant += Math.max(0, elapsed) * speed
      const toggle = lite && traced !== !!u.rt.value
      traced = !!u.rt.value
      if (toggle || force || dirty || speed || oldX !== focusX || Math.round(z / 24) !== Math.round(lastZ / 24)) update(force || dirty)
      dirty = false
    },
    state: () => ({
      evening: preset,
      utc: instant,
      speed,
      sunAlt,
      moonAlt,
      daylight: 1 - u.night.value,
      sun: u.sunDir.value.toArray(),
      moon: u.moonDir.value.toArray(),
      phase: u.lunar.value,
    }),
  }
}
