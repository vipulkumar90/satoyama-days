import { SEASON_PAL } from './palette'
import { ctx, hash, make } from './pixel'
import { sprite, terrainTile, tile } from './assets'
import { keyGrass, tintBigTree, tintGround, tintTree } from './tint'
import { FRUIT_TREES } from '../data/items'
import { MAP, H, W } from '../game/world'
import { T, TILE } from '../game/tileTypes'

export type Obj = { sprite: HTMLCanvasElement; x: number; y: number; sortY: number; tx: number; ty: number; kind: number }
export type Scene = { objects: Obj[]; soilTile: (wet: boolean, mask: number) => HTMLCanvasElement }

/** Kenney fence pieces by neighbour mask (N=1, E=2, S=4, W=8). */
const FENCE_TILE: Record<number, [number, number]> = { 6: [8, 3], 12: [10, 3], 3: [8, 5], 9: [10, 5], 5: [11, 4], 10: [9, 6] }
const fenceTile = (mask: number) => FENCE_TILE[mask] ?? (mask & 10 ? [9, 6] : [11, 4])

const stack = (cols: [number, number][][]) => { // rows of tile coords -> one canvas
  const c = make(cols[0].length * TILE, cols.length * TILE), g = ctx(c)
  cols.forEach((row, y) => row.forEach(([cx, cy], x) => g.drawImage(tile(cx, cy), x * TILE, y * TILE)))
  return c
}
/** Four tiles wide, three tall: red roof over a stone wall with the door in the second column (map x4,y4). */
const house = () => stack([
  [[4, 4], [5, 4], [5, 4], [6, 4]],
  [[4, 5], [5, 5], [5, 5], [6, 5]],
  [[4, 7], [5, 7], [4, 7], [4, 7]],
])

/** Fruit orchard trees are drawn bare; the game overlays ripe fruit by season. Anchor of fruit = canopy centre of the sprite. */
export const canopy = (o: Obj): [number, number] => [o.x + o.sprite.width / 2, o.y + o.sprite.height * 0.38]
export const FRUIT_SPOTS = [[-11, -3], [8, -9], [0, 6], [11, 3], [-8, 9]]

const cache: (Scene | undefined)[] = []
export function getScene(season: number): Scene {
  if (cache[season]) return cache[season]!
  const pal = SEASON_PAL[season], autumn = season === 2
  const green = [tile(4, 0, 1, 2), tile(4, 0, 1, 2), tile(4, 2)].map((c) => tintTree(keyGrass(c), pal, season))
  const orange = tintTree(keyGrass(tile(3, 0, 1, 2)), pal, 0)
  const bush = tintTree(keyGrass(tile(5, 0)), pal, season), rock = keyGrass(tile(7, 3))
  const orchard = tintBigTree(sprite('shrine/persimmonTree'), pal, { bare: true })
  const blossom = tintBigTree(sprite('shrine/blossomTree'), pal, { blossom: true })
  const fixed = { [T.STALL]: sprite('shrine/stall'), [T.BOX]: sprite('shrine/box'), [T.KITCHEN]: sprite('shrine/kitchen'), [T.FLOWERS]: sprite('shrine/flowers'), [T.SHRINE]: sprite('shrine/shrine') } as Record<number, HTMLCanvasElement>
  const objects: Obj[] = []
  const add = (s: HTMLCanvasElement, tx: number, ty: number, kind: number) => {
    // anchored at the bottom centre of tile (tx, ty)
    objects.push({ sprite: s, x: tx * TILE + 8 - Math.round(s.width / 2), y: (ty + 1) * TILE - s.height, sortY: (ty + 1) * TILE, tx, ty, kind })
  }
  const orchardAt = new Set(FRUIT_TREES.filter((f) => f.id !== 'ume').map((f) => `${f.x},${f.y}`))
  for (let ty = 0; ty < H; ty++)
    for (let tx = 0; tx < W; tx++) {
      const k = MAP[ty][tx], v = Math.floor(hash(tx, ty, 3) * 3)
      if (k === T.TREE) add(orchardAt.has(`${tx},${ty}`) ? orchard : autumn && hash(tx, ty, 4) < 0.6 ? orange : green[v], tx, ty, k)
      else if (k === T.BLOSSOM) add(blossom, tx, ty, k)
      else if (k === T.BUSH) add(bush, tx, ty, k)
      else if (k === T.ROCK) add(rock, tx, ty, k)
      else if (fixed[k]) add(fixed[k], tx, ty, k)
      else if (k === T.FENCE) {
        const at = (x: number, y: number) => (MAP[y]?.[x] === T.FENCE ? 1 : 0)
        const [cx, cy] = fenceTile(at(tx, ty - 1) | (at(tx + 1, ty) << 1) | (at(tx, ty + 1) << 2) | (at(tx - 1, ty) << 3))
        add(tile(cx, cy), tx, ty, k)
      }
    }
  const h = house()
  objects.push({ sprite: h, x: 3 * TILE, y: 2 * TILE, sortY: 5 * TILE, tx: 3, ty: 4, kind: T.ROOF })
  objects.sort((a, b) => a.sortY - b.sortY)
  const soil = (wet: boolean, mask: number) => tintGround(terrainTile(wet ? 'soilwet' : 'soil', mask), pal, season)
  const tiles = new Map<number, HTMLCanvasElement>()
  cache[season] = { objects, soilTile: (wet, mask) => { const key = mask * 2 + (wet ? 1 : 0); let c = tiles.get(key); if (!c) { c = soil(wet, mask); tiles.set(key, c) } return c } }
  return cache[season]!
}
