import { t } from '../i18n'
import { bouquetId, cropDef, DISHES, FRUIT_TREES, itemInfo } from '../data/items'
import { give, have } from './farm'
import type { GameState } from './state'

export const JAM_FRUIT = 2 // fruit per jar
export const isFruit = (id: string) => cropDef(id)?.kind === 'fruit' || FRUIT_TREES.some((t) => t.id === id)
export const isVeg = (id: string) => cropDef(id)?.kind === 'veg'
export const isFlower = (id: string) => cropDef(id)?.kind === 'flower'

export function pickle(s: GameState, id: string): string | null {
  if (!isVeg(id) || have(s, id) < 1) return null
  give(s, id, -1); give(s, `pickle:${id}`)
  return t('craft.made', { name: itemInfo(`pickle:${id}`).name })
}
export function jam(s: GameState, id: string): string | null {
  if (!isFruit(id) || have(s, id) < JAM_FRUIT) return null
  give(s, id, -JAM_FRUIT); give(s, `jam:${id}`)
  return t('craft.made', { name: itemInfo(`jam:${id}`).name })
}
export function cook(s: GameState, dishId: string): string | null {
  const d = DISHES.find((x) => x.id === dishId)
  if (!d || Object.entries(d.needs).some(([id, n]) => have(s, id) < n)) return null
  for (const [id, n] of Object.entries(d.needs)) give(s, id, -n)
  give(s, `dish:${d.id}`)
  return t('craft.cooked', { name: d.name, icon: d.icon })
}
/** Three flower stems (repeats allowed if you own enough of each). Returns the bouquet item id, or null if you lack the stems. */
export function bouquet(s: GameState, stems: string[]): string | null {
  if (stems.length !== 3 || !stems.every(isFlower)) return null
  const need: Record<string, number> = {}
  for (const id of stems) need[id] = (need[id] ?? 0) + 1
  if (Object.entries(need).some(([id, n]) => have(s, id) < n)) return null
  for (const [id, n] of Object.entries(need)) give(s, id, -n)
  const out = bouquetId(stems)
  give(s, out)
  return out
}
