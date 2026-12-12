// Small pixel-art helpers shared by the tile, object and character painters.
export const make = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
export const ctx = (c: HTMLCanvasElement) => { const g = c.getContext('2d')!; g.imageSmoothingEnabled = false; return g }
export function rect(g: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) { g.fillStyle = color; g.fillRect(x, y, w, h) }
/** Filled pixel disc (integer rows, no anti-aliasing). */
export function disc(g: CanvasRenderingContext2D, color: string, cx: number, cy: number, r: number) {
  g.fillStyle = color
  for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y) + 0.5); g.fillRect(cx - w, cy + y, w * 2 + 1, 1) }
}
export function ellipse(g: CanvasRenderingContext2D, color: string, cx: number, cy: number, rx: number, ry: number) {
  g.fillStyle = color
  for (let y = -ry; y <= ry; y++) { const w = Math.floor(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.01)) + 0.5); g.fillRect(cx - w, cy + y, w * 2 + 1, 1) }
}
/** Deterministic hash in [0,1). */
export function hash(x: number, y: number, s = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
/** Smooth value noise (bilinear over a hashed lattice); scale = lattice spacing in px. */
export function noise(x: number, y: number, scale: number, seed = 0) {
  const gx = x / scale, gy = y / scale, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy)
  const a = hash(x0, y0, seed), b = hash(x0 + 1, y0, seed), c = hash(x0, y0 + 1, seed), d = hash(x0 + 1, y0 + 1, seed)
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
}
const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }
const toHex = (c: number[]) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`
export const shade = (hex: string, f: number) => toHex(rgb(hex).map((v) => v * f))
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)) }
/** Adds a 1px dark outline around every opaque pixel (the sprite grows by 2px in each axis). */
export function outline(src: HTMLCanvasElement, color = '#33241c'): HTMLCanvasElement {
  const w = src.width + 2, h = src.height + 2
  const tint = make(w, h), tg = ctx(tint)
  tg.drawImage(src, 1, 1)
  tg.globalCompositeOperation = 'source-in'
  tg.fillStyle = color
  tg.fillRect(0, 0, w, h)
  const out = make(w, h), g = ctx(out)
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(tint, dx, dy)
  g.drawImage(src, 1, 1)
  return out
}
const scratch = make(48, 48), sg = ctx(scratch)
/** Runs `draw` at a local anchor, adds the dark outline, and blits it so sprites match the outlined scenery. */
export function outlined(g: CanvasRenderingContext2D, x: number, y: number, draw: (g: CanvasRenderingContext2D, ax: number, ay: number) => void) {
  sg.clearRect(0, 0, 48, 48)
  draw(sg, 24, 38)
  g.drawImage(outline(scratch), Math.round(x) - 25, Math.round(y) - 39)
}
