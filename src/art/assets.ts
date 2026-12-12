import { ctx, make } from './pixel'

// Kenney "Tiny Town" (CC0) tilemap + terrain autotiles + generated sprites. All under public/assets, loaded once before the game starts.
export type Mat = 'water' | 'soil' | 'soilwet' | 'path'
const ROW: Record<Mat, number> = { water: 0, soil: 1, soilwet: 2, path: 3 }
type Atlas = Record<string, Record<string, { w: number; h: number }>>

let town: HTMLImageElement | undefined, terrain: HTMLImageElement | undefined
const sprites = new Map<string, HTMLCanvasElement>()
const memo = new Map<string, HTMLCanvasElement>()

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(`asset failed: ${src}`)); i.src = src })
const cut = (img: HTMLImageElement, x: number, y: number, w: number, h: number) => { const c = make(w, h); ctx(c).drawImage(img, x, y, w, h, 0, 0, w, h); return c }
const once = (key: string, make: () => HTMLCanvasElement) => { let c = memo.get(key); if (!c) { c = make(); memo.set(key, c) } return c }

export async function loadAssets(): Promise<void> {
  if (town) return
  const base = `${import.meta.env.BASE_URL}assets/`
  const atlas: Atlas = await (await fetch(`${base}gen/atlas.json`)).json()
  const jobs: Promise<void>[] = []
  for (const [sheet, items] of Object.entries(atlas))
    for (const key of Object.keys(items)) jobs.push(load(`${base}gen/${sheet}/${key}.png`).then((i) => { sprites.set(`${sheet}/${key}`, cut(i, 0, 0, i.width, i.height)) }))
  const [t, tr] = await Promise.all([load(`${base}kenney/tiny-town.png`), load(`${base}gen/terrain.png`), ...jobs])
  town = t; terrain = tr
}

/** `w` x `h` tiles of the Kenney sheet starting at column `cx`, row `cy` (16px tiles, no gaps). */
export const tile = (cx: number, cy: number, w = 1, h = 1) => once(`k${cx},${cy},${w},${h}`, () => cut(town!, cx * 16, cy * 16, w * 16, h * 16))
/** Autotile for a material; `mask` from autoMask(): sides touching grass N=1,E=2,S=4,W=8 plus grass diagonals NE=16,SE=32,SW=64,NW=128. */
export const terrainTile = (mat: Mat, mask: number) => once(`t${mat}${mask}`, () => cut(terrain!, (mask % 16) * 16, (ROW[mat] * 16 + (mask >> 4)) * 16, 16, 16))
/** Generated sprite by `sheet/key`, e.g. `crops/daikon-4`, `animals/fox-right`, `shrine/stall`, `icons/coin`. */
export const sprite = (key: string) => { const s = sprites.get(key); if (!s) throw new Error(`unknown sprite ${key}`); return s }

const urls = new Map<string, string>()
/** Data URL of a generated sprite, for <img> icons in the HUD. */
export const spriteUrl = (key: string) => { let u = urls.get(key); if (!u) { u = sprite(key).toDataURL(); urls.set(key, u) } return u }
