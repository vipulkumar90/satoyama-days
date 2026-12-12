import { describe, expect, it } from 'vitest'
import { newGame } from './state'
import { advanceClock, DAY_MINUTES, FIELD, H, isSolid, seasonOf, STATIONS, step, TILE, W } from './world'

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
  it('keeps every station, the field gate, the bridge and the shrine reachable from the front door', () => {
    const seen = new Set<string>(), q: [number, number][] = [[4, 7]]
    while (q.length) {
      const [x, y] = q.pop()!, k = `${x},${y}`
      if (seen.has(k) || x < 0 || y < 0 || x >= W || y >= H || isSolid(x, y)) continue
      seen.add(k); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
    }
    const reachable = (x: number, y: number) => [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`))
    for (const key of Object.keys(STATIONS)) { const [x, y] = key.split(',').map(Number); expect(reachable(x, y), key).toBe(true) }
    expect(seen.has(`17,${FIELD.y0 - 1}`)).toBe(true) // field gate
    expect(seen.has(`${FIELD.x0},${FIELD.y0}`) && seen.has(`${FIELD.x1},${FIELD.y1}`)).toBe(true)
    expect(seen.has('56,14')).toBe(true) // street east of the river: crossed the bridge
  })
})
