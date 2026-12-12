import { cropDef, FRUIT_TREES, itemInfo } from '../data/items'
import { phaseOf, PHASE_INFO, species } from '../data/pets'
import type { GameState, Pet } from './state'
import { facingTile, FIELD, inField, isSolid, MAP, seasonIndex, STATIONS, TILE, treeAt, type Station } from './world'
import { T } from '../art/tiles'
import { mark } from './story'

export type Act = { msg?: string; open?: Exclude<Station, 'bed'> | 'sleep' | 'taming'; wildId?: string }
const key = (x: number, y: number) => `${x},${y}`
export const have = (s: GameState, id: string) => s.inventory[id] ?? 0
export const give = (s: GameState, id: string, n = 1) => { s.inventory[id] = have(s, id) + n; if (s.inventory[id] <= 0) delete s.inventory[id] }
export const seasonIndexOf = seasonIndex

/** Nearest pet or wild animal within reach of the tile in front of the player. */
function creatureNear<T extends { x: number; y: number }>(list: T[], s: GameState): T | undefined {
  const [tx, ty] = facingTile(s)
  const cx = tx * TILE + 8, cy = ty * TILE + 8
  return list.find((c) => Math.hypot(c.x - cx, c.y - 4 - cy) < 14)
}

export function petPet(s: GameState, p: Pet): string {
  const sp = species(p.species)
  if (p.petted) return `${p.name} is happy already. 💕`
  p.petted = true; mark(s, 'did_pet')
  return gainAffection(s, p, 4, `You pet ${p.name}. ${sp.icon}`)
}
export function feedPet(s: GameState, p: Pet): string {
  const sp = species(p.species)
  const food = have(s, sp.likes) ? sp.likes : Object.keys(s.inventory).find((id) => ['veg', 'fruit'].includes(cropDef(id)?.kind ?? '') && have(s, id))
  if (p.fed) return `${p.name} is full for today.`
  if (!food) return `You have nothing ${p.name} would eat.`
  give(s, food, -1); p.fed = true
  return gainAffection(s, p, food === sp.likes ? 8 : 4, `${p.name} munches ${itemInfo(food).name}!`)
}
export function gainAffection(s: GameState, p: Pet, n: number, msg: string): string {
  const before = p.phase
  p.affection = Math.min(100, p.affection + n)
  p.phase = phaseOf(p.affection)
  if (p.phase > before) {
    const info = PHASE_INFO[p.phase]
    s.gold += info.reward
    return `${msg} ${p.name} is now ${info.name}! ${info.note} (+🪙${info.reward})`
  }
  return msg
}

/** One context action for the tile in front of the player (hoe / plant / water / harvest / station / animal). */
export function interact(s: GameState): Act {
  const wild = creatureNear(s.wild, s)
  if (wild) return { open: 'taming', wildId: wild.id }
  const pet = creatureNear(s.pets, s)
  if (pet) return { msg: petPet(s, pet) }

  const [tx, ty] = facingTile(s), k = key(tx, ty)
  const st = STATIONS[k]
  if (st) return { open: st === 'bed' ? 'sleep' : st }

  const tree = treeAt(tx, ty)
  if (tree) {
    const ripe = seasonIndex(s.day) === tree.season && s.day >= (s.trees[tree.id] ?? 0)
    if (!ripe) return { msg: seasonIndex(s.day) === tree.season ? 'The fruit is not ripe yet.' : `${tree.name} fruit comes in another season.` }
    s.trees[tree.id] = s.day + 2
    give(s, tree.id)
    return { msg: `Picked a ${tree.name}! ${tree.icon}` }
  }

  const soil = s.soil[k]
  if (!soil) {
    if (!inField(tx, ty) || isSolid(tx, ty) || MAP[ty]?.[tx] === T.PATH) return { msg: 'Nothing to do here.' }
    s.soil[k] = { watered: false }; mark(s, 'did_till')
    return { msg: 'Tilled the soil.' }
  }
  if (!soil.crop) {
    const def = s.seed ? cropDef(s.seed) : undefined
    if (!def || !have(s, `seed:${def.id}`)) return { msg: 'Pick seeds in your bag (🎒) first.' }
    if (!def.seasons.includes(seasonIndex(s.day))) return { msg: `${def.name} does not grow in this season.` }
    give(s, `seed:${def.id}`, -1)
    soil.crop = { id: def.id, age: 0 }; mark(s, 'did_plant')
    return { msg: `Planted ${def.name}. Water it each day!` }
  }
  const def = cropDef(soil.crop.id)!
  if (soil.crop.age >= def.days) {
    give(s, def.id)
    soil.crop = undefined; mark(s, 'did_harvest')
    return { msg: `Harvested ${def.name}! ${def.icon}` }
  }
  if (soil.watered) return { msg: 'Already watered. It grows overnight.' }
  soil.watered = true; mark(s, 'did_water')
  return { msg: 'Watered. 💧' }
}

export type DayReport = { earned: number; gifts: string[]; helped: number }

/** Runs the night: helper pets water crops, crops grow, the shipping box pays out, pets reset, gifts arrive. */
export function endDay(s: GameState): DayReport {
  let helped = 0
  const limit = 4 * s.pets.filter((p) => p.phase >= 4).length // each best-friend pet waters up to 4 plots
  for (const soil of Object.values(s.soil)) if (soil.crop && !soil.watered && helped < limit) { soil.watered = true; helped++ }
  for (const soil of Object.values(s.soil)) {
    if (soil.crop && soil.watered) soil.crop.age++
    soil.watered = false
  }
  let earned = 0
  for (const [id, n] of Object.entries(s.shipping)) earned += itemInfo(id).price * n
  s.shipping = {}
  s.gold += earned
  const gifts: string[] = []
  for (const p of s.pets) {
    if (p.phase >= 3) {
      const sp = species(p.species)
      const g = sp.gift[Math.floor(Math.random() * sp.gift.length)]
      give(s, g); gifts.push(`${p.name} brought ${itemInfo(g).name}`)
    }
    p.petted = false; p.fed = false
  }
  s.day += 1
  s.minutes = 0
  return { earned, gifts, helped }
}

export { FIELD, FRUIT_TREES }
