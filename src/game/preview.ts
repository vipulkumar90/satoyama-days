import { cropDef } from '../data/items'
import { have } from './farm'
import type { GameState } from './state'
import { facingTile, inField, isSolid, MAP, seasonIndex, STATIONS, TILE, treeAt } from './world'
import { T } from './tileTypes'

export type Preview = { id: string; target: [number, number] }
const near = (list: { x: number; y: number }[], tx: number, ty: number) => list.some((c) => Math.hypot(c.x - (tx * TILE + 8), c.y - 4 - (ty * TILE + 8)) < 14)

/** What the action button would do on the tile in front of the player, without doing it. Mirrors farm.interact; the label key is `prompt.<id>`. */
export function previewAction(s: GameState): Preview | null {
  const [tx, ty] = facingTile(s), target: [number, number] = [tx, ty], hit = (id: string): Preview => ({ id, target })
  if (near(s.wild, tx, ty)) return hit('tame')
  if (near(s.pets, tx, ty)) return hit('pet')
  const st = STATIONS[`${tx},${ty}`]
  if (st) return hit(st === 'bed' ? 'sleep' : st)
  const tree = treeAt(tx, ty)
  if (tree) return hit(seasonIndex(s.day) === tree.season && s.day >= (s.trees[tree.id] ?? 0) ? 'pick' : 'unripe')
  const soil = s.soil[`${tx},${ty}`]
  if (!soil) return inField(tx, ty) && !isSolid(tx, ty) && MAP[ty]?.[tx] !== T.PATH ? hit('till') : null
  if (!soil.crop) {
    const def = s.seed ? cropDef(s.seed) : undefined
    return hit(def && have(s, `seed:${def.id}`) && def.seasons.includes(seasonIndex(s.day)) ? 'plant' : 'needSeed')
  }
  const def = cropDef(soil.crop.id)!
  return hit(soil.crop.age >= def.days ? 'harvest' : soil.watered ? 'growing' : 'water')
}
