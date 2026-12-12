import { describe, expect, it } from 'vitest'
import { autoMask } from './autotile'

// land(dx, dy) = neighbour at that offset is grass. Bits: N=1 E=2 S=4 W=8, diagonals NE=16 SE=32 SW=64 NW=128.
describe('autoMask', () => {
  it('is 0 when every neighbour is the same material', () => expect(autoMask(() => false)).toBe(0))
  it('marks sides that touch grass', () => expect(autoMask((dx, dy) => dx === 0 && dy === -1)).toBe(1))
  it('marks all four sides for an isolated tile', () => expect(autoMask((dx, dy) => dx === 0 || dy === 0)).toBe(15))
  it('adds an inner corner only when both its sides are material', () => {
    expect(autoMask((dx, dy) => dx === 1 && dy === -1)).toBe(16) // NE grass, N and E are material
    expect(autoMask((dx, dy) => (dx === 1 && dy === -1) || (dx === 0 && dy === -1))).toBe(1) // N is grass: the diagonal is ignored
  })
})
