import { EYES, HAIR, OUTFIT, SKIN } from '../art/palette'
import type { Appearance } from '../game/state'

/** Style counts (shapes) and palette sizes (colours) per attribute. Add rows here + a draw case in art/player.ts. */
export const STYLE_COUNT = { face: 4, eyes: 5, hair: 8, outfit: 6 } as const
export const COLOR_COUNT = { skin: SKIN.length, eyeColor: EYES.length, hairColor: HAIR.length, outfitColor: OUTFIT.length } as const
const LIMITS: Record<keyof Appearance, number> = { ...STYLE_COUNT, ...COLOR_COUNT }
export const FACE_NAMES = ['Round', 'Oval', 'Square', 'Heart']
export const EYE_NAMES = ['Dot', 'Wide', 'Sleepy', 'Sparkle', 'Happy']
export const HAIR_NAMES = ['Short', 'Bob', 'Long', 'Ponytail', 'Spiky', 'Bun', 'Buzz', 'Bangs']
export const OUTFIT_NAMES = ['Tee', 'Kimono', 'Overalls', 'Hoodie', 'Yukata', 'Apron']

/** Always returns in-range integers, so old or hand-edited saves can never crash the renderer. */
export function clampAppearance(a: Partial<Appearance> | undefined): Appearance {
  const out = {} as Appearance
  for (const k of Object.keys(LIMITS) as (keyof Appearance)[]) {
    const v = Math.trunc(Number(a?.[k]))
    out[k] = Number.isFinite(v) ? ((v % LIMITS[k]) + LIMITS[k]) % LIMITS[k] : 0
  }
  return out
}

export function randomAppearance(rand: () => number = Math.random): Appearance {
  const out = {} as Appearance
  for (const k of Object.keys(LIMITS) as (keyof Appearance)[]) out[k] = Math.floor(rand() * LIMITS[k])
  return out
}

export const cycle = (a: Appearance, k: keyof Appearance, d: 1 | -1): Appearance => clampAppearance({ ...a, [k]: a[k] + d })
