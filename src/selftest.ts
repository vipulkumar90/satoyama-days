import { itemInfo } from './data/items'
import { t } from './i18n'
import { cook, jam, pickle } from './game/craft'
import { endDay, interact } from './game/farm'
import { normalize, newGame } from './game/state'
import { FIELD, TILE } from './game/world'
import { isHit, RING_T } from './game/taming'

type Check = { pass: boolean; detail?: string }

/** Runs the production rules on isolated inputs. Exposed as window.__omGame.runSelfTests for OpenGame Studio's playtest. */
export function runSelfTests(): Record<string, Check> {
  const out: Record<string, Check> = {}
  const check = (name: string, fn: () => boolean, detail?: string) => {
    try { out[name] = { pass: fn(), detail } } catch (e) { out[name] = { pass: false, detail: String(e) } }
  }
  const field = () => {
    const s = newGame('t'); s.pets = []
    s.player = { x: FIELD.x0 * TILE + 8, y: (FIELD.y0 + 1) * TILE + 8, facing: 0 }
    return s
  }
  check('till-plant-water-grow-harvest', () => {
    const s = field()
    interact(s); interact(s); interact(s)
    for (let i = 0; i < 2; i++) { endDay(s); interact(s) }
    endDay(s)
    const { name, icon } = itemInfo('daikon')
    return interact(s).msg === t('farm.harvested', { name, icon }) && s.inventory.daikon === 1
  })
  check('unwatered-crops-never-die', () => { const s = field(); interact(s); interact(s); endDay(s); endDay(s); return Object.values(s.soil)[0].crop?.age === 0 })
  check('shipping-box-pays-at-dawn', () => { const s = field(); s.shipping = { daikon: 2 }; const g = s.gold; endDay(s); return s.gold === g + 70 })
  check('crafting-consumes-ingredients', () => {
    const s = newGame('t'); s.inventory = { daikon: 1, strawberry: 2, cabbage: 1, ginger: 1 }
    return !!pickle(s, 'daikon') && !!jam(s, 'strawberry') && cook(s, 'nabe') === null // daikon is already used, so nabe must fail
  })
  check('taming-band-widens-for-favourite', () => isHit((1 - 0.2) * RING_T, true) && !isHit((1 - 0.2) * RING_T, false))
  check('old-saves-load', () => normalize({ name: 'Old', tilled: ['9,13'] }).soil['12,18'] !== undefined) // v1 tilled list, shifted onto the new field
  return out
}

declare global { interface Window { __omGame?: { runSelfTests: () => Record<string, Check> } } }
export const installSelfTests = () => { window.__omGame = { runSelfTests } }
