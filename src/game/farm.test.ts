import { describe, expect, it } from 'vitest'
import { have, interact, endDay, petPet } from './farm'
import { newGame } from './state'
import { FIELD, TILE } from './world'

const atField = () => {
  const s = newGame('t')
  s.pets = []
  s.player = { x: FIELD.x0 * TILE + 8, y: (FIELD.y0 + 1) * TILE + 8, facing: 0 } // facing tile (x0, y0+1)... below feet
  return s
}

describe('farm loop', () => {
  it('tills, plants in season, waters, grows overnight, harvests', () => {
    const s = atField()
    expect(interact(s).msg).toMatch(/Tilled/)
    expect(interact(s).msg).toMatch(/Planted Daikon/) // spring seed in spring
    expect(have(s, 'seed:daikon')).toBe(2)
    expect(interact(s).msg).toMatch(/Watered/)
    for (let i = 0; i < 2; i++) { endDay(s); interact(s) } // sleep, re-water
    endDay(s) // third night: age reaches 3 days
    expect(interact(s).msg).toMatch(/Harvested Daikon/)
    expect(have(s, 'daikon')).toBe(1)
  })
  it('does not grow unwatered crops and never kills them', () => {
    const s = atField()
    interact(s); interact(s)
    endDay(s); endDay(s)
    const soil = Object.values(s.soil)[0]
    expect(soil.crop?.age).toBe(0)
  })
  it('refuses out-of-season planting', () => {
    const s = atField()
    s.seed = 'tomato'; s.inventory['seed:tomato'] = 1
    interact(s)
    expect(interact(s).msg).toMatch(/season/)
    expect(have(s, 'seed:tomato')).toBe(1)
  })
  it('pays the shipping box at dawn', () => {
    const s = atField()
    s.shipping = { daikon: 2 }
    const before = s.gold
    expect(endDay(s).earned).toBe(70)
    expect(s.gold).toBe(before + 70)
    expect(s.shipping).toEqual({})
  })
  it('petting once a day raises affection', () => {
    const s = newGame('t')
    const p = s.pets[0], a = p.affection
    petPet(s, p); petPet(s, p)
    expect(p.affection).toBe(a + 4)
    endDay(s)
    expect(s.pets[0].petted).toBe(false)
  })
  it('best-friend pets water crops at dawn', () => {
    const s = atField()
    interact(s); interact(s)
    s.pets = [{ ...newGame('x').pets[0], phase: 4 }]
    expect(endDay(s).helped).toBe(1)
    expect(Object.values(s.soil)[0].crop?.age).toBe(1)
  })
})
