import { t } from '../i18n'
import { spriteUrl } from '../art/assets'
import { cropSpriteKey } from '../art/crops'
import { CROPS, localName, type CropDef } from '../data/items'
import { have } from '../game/farm'
import type { GameState } from '../game/state'

/** Seeds in the bag, in crop order; the first nine get hotbar slots (keys 1-9). */
export const seedSlots = (s: GameState): { c: CropDef; n: number }[] =>
  CROPS.map((c) => ({ c, n: have(s, `seed:${c.id}`) })).filter((x) => x.n > 0).slice(0, 9)

export function Hotbar({ s, bump }: { s: GameState; bump: () => void }) {
  const slots = seedSlots(s)
  if (!slots.length) return <div className="hotbar empty">{t('hotbar.empty')}</div>
  return (
    <div className="hotbar" role="toolbar" aria-label={t('hotbar.label')}>
      {slots.map(({ c, n }, i) => (
        <button key={c.id} className="slot" aria-pressed={s.seed === c.id} aria-label={`${i + 1}: ${localName(c)} ×${n}`} title={localName(c)} onClick={() => { s.seed = c.id; bump() }}>
          <i>{i + 1}</i><img src={spriteUrl(cropSpriteKey(c.id, 4))} alt="" /><b>{n}</b>
        </button>
      ))}
    </div>
  )
}
