import { t } from '../i18n'
import { spriteUrl } from '../art/assets'
import { cropSpriteKey } from '../art/crops'
import { localName } from '../data/items'
import { seedSlots } from '../game/farm'
import type { GameState } from '../game/state'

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
