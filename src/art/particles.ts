// Ambient drifting specks: petals (spring), fireflies (summer dusk), leaves (autumn), snow (winter).
export type Speck = { x: number; y: number; vx: number; vy: number; s: number; ph: number }
const COLOR = ['#f9c9d9', '#fff3a0', '#e8892e', '#ffffff']
export function makeSpecks(n = 36): Speck[] {
  return Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), vx: 0.02 + Math.random() * 0.03, vy: 0.03 + Math.random() * 0.05, s: Math.random() < 0.3 ? 2 : 1, ph: Math.random() * 6.28 }))
}
export function drawSpecks(g: CanvasRenderingContext2D, specks: Speck[], w: number, h: number, dt: number, now: number, season: number, minutes: number, still: boolean) {
  const dusk = minutes > 600
  if (season === 1 && !dusk) return
  g.save()
  for (const p of specks) {
    if (!still) {
      p.x += (season === 1 ? Math.sin(now / 900 + p.ph) * 0.01 : p.vx) * dt
      p.y += (season === 1 ? Math.cos(now / 1100 + p.ph) * 0.01 : season === 3 ? p.vy * 1.2 : p.vy * 0.7) * dt
      if (p.x > 1) p.x -= 1
      if (p.y > 1) { p.y -= 1; p.x = Math.random() }
      if (p.x < 0) p.x += 1
      if (p.y < 0) p.y += 1
    }
    g.fillStyle = COLOR[season]
    g.globalAlpha = season === 1 ? 0.5 + 0.5 * Math.sin(now / 400 + p.ph) : 0.9
    g.fillRect(Math.floor(p.x * w), Math.floor(p.y * h), p.s, p.s)
  }
  g.restore()
}
