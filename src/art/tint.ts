import { ctx, make } from './pixel'
import type { SeasonPal } from './palette'

/** Per-pixel recolour into a new canvas. Return [r,g,b] to replace, null to make transparent, undefined to keep. */
export function remap(src: HTMLCanvasElement, fn: (r: number, g: number, b: number) => number[] | null | undefined): HTMLCanvasElement {
  const out = make(src.width, src.height), g = ctx(out)
  g.drawImage(src, 0, 0)
  const img = g.getImageData(0, 0, out.width, out.height), d = img.data
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue
    const r = fn(d[i], d[i + 1], d[i + 2])
    if (r === null) d[i + 3] = 0
    else if (r) { d[i] = r[0]; d[i + 1] = r[1]; d[i + 2] = r[2] }
  }
  g.putImageData(img, 0, 0)
  return out
}
export const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }
const lum = (r: number, g: number, b: number) => 0.3 * r + 0.59 * g + 0.11 * b
const pick3 = (p: [string, string, string], l: number) => rgb(l < 95 ? p[0] : l < 140 ? p[1] : p[2])

// Kenney's three grass tones (and the identical ones baked into terrain tiles).
const GRASS = [0x84c669, 0x65a556, 0x8bd87d]
/** Season-tinted ground canvas: swaps Kenney's grass tones for the season's grass. Spring keeps the original. */
export const tintGround = (src: HTMLCanvasElement, pal: SeasonPal, season: number) => season === 0 ? src : remap(src, (r, g, b) => { const i = GRASS.indexOf((r << 16) | (g << 8) | b); return i < 0 ? undefined : rgb(pal.grass[i]) })
/** Kenney's tree greens follow the season's leaf palette. */
export const tintTree = (src: HTMLCanvasElement, pal: SeasonPal, season: number) => season === 0 ? src : remap(src, (r, g, b) => { const k = (r << 16) | (g << 8) | b; return k === 0x479f4a ? rgb(pal.leaf[1]) : k === 0x65a556 || k === 0x8bd87d || k === 0x84c669 ? rgb(pal.leaf[2]) : undefined })
/** Removes Kenney's flat grass background so a tile can sit on any ground. */
export const keyGrass = (src: HTMLCanvasElement) => remap(src, (r, g, b) => (r << 16 | g << 8 | b) === 0x84c669 ? null : undefined)
/** Generated tree: any green-dominant pixel takes the season leaf palette; `bare` also turns orange fruit into leaves; `blossom` recolours pink. */
export const tintBigTree = (src: HTMLCanvasElement, pal: SeasonPal, opts: { bare?: boolean; blossom?: boolean }) => remap(src, (r, g, b) => {
  if (g > r + 6 && g > b + 10) return pick3(pal.leaf, lum(r, g, b))
  if (opts.bare && r > 190 && g > 90 && g < 175 && b < 100) return rgb(pal.leaf[1])
  if (opts.blossom && r > 180 && b > 120 && g < r - 30) { const l = lum(r, g, b); return rgb(l < 165 ? pal.blossom[0] : l < 195 ? pal.blossom[1] : pal.blossom[2]) }
  return undefined
})
