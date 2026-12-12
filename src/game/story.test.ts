import { describe, expect, it } from 'vitest'
import { festivalDone, giveOffering, offering } from './story'
import { newGame } from './state'

describe('festivals', () => {
  it('spring asks for a bouquet and pays once', () => {
    const s = newGame('t'); s.inventory = {}
    expect(offering(s)).toBeNull()
    s.inventory['bq:cosmos+cosmos+cosmos'] = 1
    const before = s.gold
    expect(giveOffering(s)).toMatch(/\+🪙300/)
    expect(s.gold).toBe(before + 300)
    expect(s.inventory['bq:cosmos+cosmos+cosmos']).toBeUndefined()
    expect(festivalDone(s)).toBe(true)
    expect(giveOffering(s)).toMatch(/already/)
  })
  it('winter needs a Friendly animal', () => {
    const s = newGame('t'); s.day = 22
    expect(offering(s)).toBeNull()
    s.pets[0].phase = 2
    expect(offering(s)).toBe('friend')
    expect(giveOffering(s)).toMatch(/lanterns/)
    expect(s.pets).toHaveLength(1)
  })
  it('a new year resets festivals', () => {
    const s = newGame('t'); s.inventory = { 'dish:nabe': 1 }; s.day = 15
    giveOffering(s)
    expect(festivalDone(s)).toBe(true)
    s.day = 43
    expect(festivalDone(s)).toBe(false)
  })
})
