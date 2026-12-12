import { describe, expect, it } from 'vitest'
import { band, isHit, ringAt, RING_T } from './taming'
import { spawnWild } from './pets'
import { newGame } from './state'
import { inField, TILE } from './world'

describe('taming', () => {
  it('ring shrinks then repeats', () => {
    expect(ringAt(0)).toBe(1)
    expect(ringAt(RING_T / 2)).toBeCloseTo(0.5)
    expect(ringAt(RING_T + 0.0001)).toBeGreaterThan(0.99)
  })
  it('favourite food widens the hit band', () => {
    const t = (1 - 0.2) * RING_T // ring radius 0.2: only inside the favourite band
    expect(isHit(t, true)).toBe(true)
    expect(isHit(t, false)).toBe(false)
    expect(band(true).hi - band(true).lo).toBeGreaterThan(band(false).hi - band(false).lo)
  })
  it('spawns 2-3 wild animals on open ground outside the field', () => {
    const s = newGame('t')
    spawnWild(s)
    expect(s.wild.length).toBeGreaterThanOrEqual(2)
    for (const w of s.wild) expect(inField(Math.floor(w.x / TILE), Math.floor(w.y / TILE))).toBe(false)
  })
})
