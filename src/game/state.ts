// Single serialisable game state. Grow it per milestone; bump SAVE_VERSION on breaking shape changes.
export const SAVE_VERSION = 1

export type Appearance = {
  face: number
  skin: number
  eyes: number
  eyeColor: number
  hair: number
  hairColor: number
  outfit: number
  outfitColor: number
}

export type Facing = 0 | 1 | 2 | 3 // down, left, right, up

export type GameState = {
  name: string
  day: number // 1-based, 28 days per year (4 seasons x 7)
  minutes: number // minutes since 06:00 of the current day
  gold: number
  appearance: Appearance
  player: { x: number; y: number; facing: Facing } // pixels, feet-centre
  tilled: string[] // 'x,y' tile keys
  inventory: Record<string, number>
}

export const defaultAppearance: Appearance = {
  face: 0, skin: 1, eyes: 0, eyeColor: 0, hair: 0, hairColor: 0, outfit: 0, outfitColor: 0,
}

export function newGame(name: string, appearance: Appearance = defaultAppearance): GameState {
  return { name, day: 1, minutes: 0, gold: 100, appearance, player: { x: 4 * 16 + 8, y: 7 * 16, facing: 0 }, tilled: [], inventory: {} }
}
