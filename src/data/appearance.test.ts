import { describe, expect, it } from 'vitest'
import { clampAppearance, COLOR_COUNT, cycle, randomAppearance, STYLE_COUNT } from './appearance'

describe('appearance', () => {
  it('clamps garbage into range', () => {
    const a = clampAppearance({ face: -1, eyes: 99, hair: NaN, skin: 2.7, hairColor: undefined })
    expect(a.face).toBe(STYLE_COUNT.face - 1)
    expect(a.eyes).toBe(99 % STYLE_COUNT.eyes)
    expect(a.hair).toBe(0)
    expect(a.skin).toBe(2)
    expect(a.hairColor).toBe(0)
  })
  it('random values stay in range for any rng output', () => {
    for (const r of [0, 0.5, 0.999999]) {
      const a = randomAppearance(() => r)
      expect(a.hair).toBeLessThan(STYLE_COUNT.hair)
      expect(a.outfitColor).toBeLessThan(COLOR_COUNT.outfitColor)
    }
  })
  it('cycles with wrap-around both ways', () => {
    const a = clampAppearance({})
    expect(cycle(a, 'hair', -1).hair).toBe(STYLE_COUNT.hair - 1)
    expect(cycle(cycle(a, 'hair', -1), 'hair', 1).hair).toBe(0)
  })
})
