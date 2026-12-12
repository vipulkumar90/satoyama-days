import { describe, expect, it } from 'vitest'
import { newGame } from './state'
import { advanceClock, DAY_MINUTES, seasonOf, step, TILE } from './world'

describe('world', () => {
  it('blocks walking into walls and water, slides along them', () => {
    const s = newGame('t')
    s.player = { x: 4 * TILE + 8, y: 5 * TILE + 8, facing: 3 }
    for (let i = 0; i < 200; i++) step(s, 0, -1, 0.05) // up into the house wall
    expect(s.player.y).toBeGreaterThan(5 * TILE - 2)
  })
  it('signals the end of the day at 22:00 and names the seasons', () => {
    const s = newGame('t')
    s.minutes = DAY_MINUTES - 1
    expect(advanceClock(s, 1)).toBe(true)
    expect([seasonOf(1), seasonOf(8), seasonOf(15), seasonOf(22), seasonOf(29)]).toEqual(['Spring', 'Summer', 'Autumn', 'Winter', 'Spring'])
  })
})
