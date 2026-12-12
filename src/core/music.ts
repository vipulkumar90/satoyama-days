import { blip, isMuted } from './sfx'

// Soft generative loop on a Japanese pentatonic scale (hirajoshi). Root note shifts with the season. No audio files.
const SCALE = [0, 2, 3, 7, 8]
const ROOT: Record<string, number> = { Spring: 57, Summer: 59, Autumn: 55, Winter: 52 }
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12)
let timer = 0

export function startMusic(season: string) {
  stopMusic()
  const root = ROOT[season] ?? 57
  let beat = 0
  timer = window.setInterval(() => {
    if (isMuted() || document.hidden) return
    if (beat % 4 === 0) blip(hz(root - 12 + SCALE[(beat >> 2) % SCALE.length]), 1100, 'sine', 0.02)
    if (Math.random() < 0.7) blip(hz(root + SCALE[Math.floor(Math.random() * SCALE.length)] + (Math.random() < 0.3 ? 12 : 0)), 700, 'triangle', 0.016)
    beat++
  }, 560)
}
export const stopMusic = () => window.clearInterval(timer)
