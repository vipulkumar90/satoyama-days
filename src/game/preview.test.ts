import { describe, expect, it } from 'vitest'
import { endDay, interact } from './farm'
import { previewAction } from './preview'
import { newGame } from './state'
import { FIELD, STATIONS, TILE } from './world'

const field = () => {
  const s = newGame('t'); s.pets = []
  s.player = { x: FIELD.x0 * TILE + 8, y: (FIELD.y0 + 1) * TILE + 8, facing: 0 } // facing the tile below
  return s
}

describe('previewAction agrees with interact', () => {
  it('walks till -> plant -> water -> growing -> harvest', () => {
    const s = field()
    expect(previewAction(s)?.id).toBe('till'); interact(s)
    expect(previewAction(s)?.id).toBe('plant'); interact(s)
    expect(previewAction(s)?.id).toBe('water'); interact(s)
    expect(previewAction(s)?.id).toBe('growing')
    for (let i = 0; i < 2; i++) { endDay(s); interact(s) }
    endDay(s)
    expect(previewAction(s)?.id).toBe('harvest'); interact(s)
    expect(s.inventory.daikon).toBe(1)
    expect(previewAction(s)?.id).toBe('plant') // tilled soil stays
  })
  it('asks for a seed when none is left, and says nothing for plain grass', () => {
    const s = field(); s.inventory = {}
    interact(s)
    expect(previewAction(s)?.id).toBe('needSeed')
    s.player.y = 3 * TILE; s.player.x = 12 * TILE
    expect(previewAction(s)).toBeNull()
  })
  it('names stations', () => {
    const s = newGame('t'); s.pets = []
    const [x, y] = Object.keys(STATIONS).find((k) => STATIONS[k] === 'shop')!.split(',').map(Number)
    s.player = { x: x * TILE + 8, y: (y + 2) * TILE - 2, facing: 3 }
    expect(previewAction(s)).toEqual({ id: 'shop', target: [x, y] })
  })
})
