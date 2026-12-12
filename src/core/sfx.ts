// Tiny WebAudio blips (no assets). Muted state is stored per browser under an sd- prefixed key.
const KEY = 'sd-muted'
let ctx: AudioContext | null = null
const read = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } } // sandboxed frames throw on access
let muted = read()
export const isMuted = () => muted
export function setMuted(m: boolean) { muted = m; try { localStorage.setItem(KEY, m ? '1' : '0') } catch { /* private mode */ } }

export function blip(freq = 660, ms = 90, type: OscillatorType = 'square', vol = 0.04) {
  if (muted || typeof AudioContext === 'undefined') return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type; o.frequency.value = freq
    g.gain.setValueAtTime(vol, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + ms / 1000)
    o.connect(g).connect(ctx.destination)
    o.start(); o.stop(ctx.currentTime + ms / 1000)
  } catch { /* audio is optional */ }
}
export const sfx = {
  ok: () => { blip(660, 70); setTimeout(() => blip(880, 90), 70) },
  nope: () => blip(220, 120, 'triangle'),
  coin: () => { blip(988, 60); setTimeout(() => blip(1319, 110), 60) },
  love: () => { blip(523, 80, 'sine', 0.06); setTimeout(() => blip(659, 80, 'sine', 0.06), 80); setTimeout(() => blip(784, 140, 'sine', 0.06), 160) },
}
