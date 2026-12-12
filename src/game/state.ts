import { makePet } from '../data/pets'

// Single serialisable game state. Additive changes need no version bump: normalize() fills new fields on load.
export const SAVE_VERSION = 2

export type Appearance = { face: number; skin: number; eyes: number; eyeColor: number; hair: number; hairColor: number; outfit: number; outfitColor: number }
export type Facing = 0 | 1 | 2 | 3 // down, left, right, up
export type Soil = { watered: boolean; crop?: { id: string; age: number } }
export type Pet = { id: string; species: string; name: string; affection: number; phase: number; petted: boolean; fed: boolean; x: number; y: number }
export type Wild = { id: string; species: string; x: number; y: number }

export type GameState = {
  name: string
  day: number // 1-based, 28 days per year (4 seasons x 7)
  minutes: number // minutes since 06:00 of the current day
  gold: number
  appearance: Appearance
  player: { x: number; y: number; facing: Facing } // pixels, feet-centre
  soil: Record<string, Soil> // 'x,y' -> tilled tile
  inventory: Record<string, number>
  shipping: Record<string, number> // items in the shipping box, paid out at dawn
  trees: Record<string, number> // fruit tree id -> first day it is ripe again
  seed: string | null // crop id chosen for planting
  pets: Pet[]
  wild: Wild[]
  flags: Record<string, number> // story/tutorial progress
}

export const defaultAppearance: Appearance = { face: 0, skin: 1, eyes: 0, eyeColor: 0, hair: 0, hairColor: 0, outfit: 0, outfitColor: 0 }

export function newGame(name: string, appearance: Appearance = defaultAppearance, starter = 'shiba'): GameState {
  const px = 4 * 16 + 8, py = 7 * 16
  return {
    name, day: 1, minutes: 0, gold: 200, appearance, player: { x: px, y: py, facing: 0 }, soil: {},
    inventory: { 'seed:daikon': 3, 'seed:cabbage': 3, 'seed:strawberry': 2 }, shipping: {}, trees: {}, seed: 'daikon',
    pets: [makePet(starter, px + 14, py, 5)], wild: [], flags: {},
  }
}

/** Fills missing fields (older saves) and migrates v1 `tilled` lists. Never throws on odd input. */
export function normalize(raw: unknown): GameState {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const base = newGame(typeof r.name === 'string' ? r.name : 'Player')
  const out = { ...base, ...(r as Partial<GameState>) } as GameState
  out.player = { ...base.player, ...(r.player as object) }
  if (Array.isArray(r.tilled)) { out.soil = { ...Object.fromEntries((r.tilled as string[]).map((k) => [k, { watered: false }])), ...out.soil } }
  delete (out as Record<string, unknown>).tilled
  for (const k of ['soil', 'inventory', 'shipping', 'trees', 'flags'] as const) if (!out[k] || typeof out[k] !== 'object') (out as Record<string, unknown>)[k] = base[k]
  if (!Array.isArray(out.pets)) out.pets = base.pets
  if (!Array.isArray(out.wild)) out.wild = []
  return out
}
