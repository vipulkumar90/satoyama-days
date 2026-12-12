import { expect, it } from 'vitest'
import { runSelfTests } from './selftest'

it('all in-game self tests pass', () => {
  const r = runSelfTests()
  expect(Object.entries(r).filter(([, c]) => !c.pass)).toEqual([])
})
