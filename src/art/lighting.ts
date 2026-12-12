import { mix } from './pixel'

// Time of day as a multiply tint: warm dawn, clear noon, golden evening, blue dusk. minutes = since 06:00.
const KEYS: [number, string][] = [[0, '#ffd9b0'], [70, '#ffffff'], [480, '#ffffff'], [660, '#ffcf9c'], [840, '#a2a4dc'], [960, '#6c76bb']]
export function tint(minutes: number): string {
  const m = Math.max(0, Math.min(960, minutes))
  for (let i = 1; i < KEYS.length; i++) if (m <= KEYS[i][0]) { const [a, ca] = KEYS[i - 1], [b, cb] = KEYS[i]; return mix(ca, cb, (m - a) / (b - a)) }
  return KEYS[KEYS.length - 1][1]
}
export function applyLight(g: CanvasRenderingContext2D, w: number, h: number, minutes: number) {
  g.save()
  g.globalCompositeOperation = 'multiply'
  g.fillStyle = tint(minutes)
  g.fillRect(0, 0, w, h)
  const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.max(w, h) * 0.75) // soft vignette
  v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(1, 'rgba(190,190,200,1)')
  g.fillStyle = v
  g.fillRect(0, 0, w, h)
  g.restore()
}
