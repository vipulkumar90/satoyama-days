import { describe, expect, it } from 'vitest'
import { bouquet, cook, jam, pickle } from './craft'
import { bouquetPrice, itemInfo } from '../data/items'
import { newGame } from './state'

const s0 = () => { const s = newGame('t'); s.inventory = {}; return s }

describe('crafting', () => {
  it('pickles a vegetable for more than the raw price', () => {
    const s = s0(); s.inventory.daikon = 1
    expect(pickle(s, 'daikon')).toMatch(/tsukemono/)
    expect(s.inventory['pickle:daikon']).toBe(1)
    expect(itemInfo('pickle:daikon').price).toBeGreaterThan(itemInfo('daikon').price)
    expect(pickle(s, 'daikon')).toBeNull()
  })
  it('jam needs two fruit and rejects vegetables', () => {
    const s = s0(); s.inventory.strawberry = 1; s.inventory.daikon = 5
    expect(jam(s, 'strawberry')).toBeNull()
    s.inventory.strawberry = 2
    expect(jam(s, 'strawberry')).toMatch(/jam/)
    expect(jam(s, 'daikon')).toBeNull()
  })
  it('cooks a dish only with all ingredients', () => {
    const s = s0(); s.inventory = { cabbage: 1, daikon: 1 }
    expect(cook(s, 'nabe')).toBeNull()
    s.inventory.ginger = 1
    expect(cook(s, 'nabe')).toMatch(/nabe/i)
    expect(s.inventory['dish:nabe']).toBe(1)
    expect(Object.keys(s.inventory)).toEqual(['dish:nabe'])
  })
  it('ties bouquets; three different kinds beat three of a kind of equal stem value', () => {
    const s = s0(); s.inventory = { cosmos: 2, primrose: 1 }
    expect(bouquet(s, ['cosmos', 'cosmos', 'cosmos'])).toBeNull()
    const id = bouquet(s, ['cosmos', 'cosmos', 'primrose'])!
    expect(itemInfo(id).price).toBe(bouquetPrice(['cosmos', 'cosmos', 'primrose']))
    expect(bouquetPrice(['cosmos', 'primrose', 'sunflower'])).toBeGreaterThan(bouquetPrice(['cosmos', 'primrose', 'primrose']))
    expect(bouquet(s, ['daikon', 'cosmos', 'cosmos'])).toBeNull()
  })
})
