import { describe, expect, it } from 'vitest'
import { newGame } from './state'
import { advanceClock, DAY_MINUTES, FIELD, seasonOf, step, till, TILE } from './world'

describe('world', () => {
  it('blocks walking into walls and water, slides along them', () => {
    const s = newGame('t')
    s.player = { x: 4 * TILE + 8, y: 5 * TILE + 8, facing: 3 }
    for (let i = 0; i < 200; i++) step(s, 0, -1, 0.05) // up into the house wall
    expect(s.player.y).toBeGreaterThan(5 * TILE - 2)
  })
  it('tills only inside the field, once per tile', () => {
    const s = newGame('t')
    s.player = { x: FIELD.x0 * TILE + 8, y: (FIELD.y0 + 1) * TILE + 8, facing: 0 }
    expect(till(s)).toBe(true)
    expect(till(s)).toBe(false)
    s.player = { x: 4 * TILE + 8, y: 8 * TILE, facing: 0 }
    expect(till(s)).toBe(false)
  })
  it('rolls over the day and the season', () => {
    const s = newGame('t')
    s.minutes = DAY_MINUTES - 1
    expect(advanceClock(s, 1)).toBe(true)
    expect([s.day, s.minutes]).toEqual([2, 0])
    expect([seasonOf(1), seasonOf(8), seasonOf(15), seasonOf(22), seasonOf(29)]).toEqual(['Spring', 'Summer', 'Autumn', 'Winter', 'Spring'])
  })
})
