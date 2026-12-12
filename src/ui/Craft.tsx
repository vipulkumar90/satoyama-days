import { Ico } from './Ico'
import { t } from '../i18n'
import { useState } from 'react'
import { Modal } from './Panels'
import { bouquetPrice, cropDef, CROPS, DISHES, itemInfo } from '../data/items'
import { bouquet, cook, isFlower, isFruit, isVeg, jam, JAM_FRUIT, pickle } from '../game/craft'
import { have } from '../game/farm'
import type { GameState } from '../game/state'
import { mark } from '../game/story'

type P = { s: GameState; onClose: () => void; say: (m: string) => void; bump: () => void }
const owned = (s: GameState, pred: (id: string) => boolean) => Object.keys(s.inventory).filter((id) => pred(id) && have(s, id) > 0)

export function Kitchen({ s, onClose, say, bump }: P) {
  const [tab, setTab] = useState<'pickle' | 'jam' | 'dish'>('pickle')
  const [, force] = useState(0)
  const run = (msg: string | null) => { if (msg) { say(msg); mark(s, 'did_craft') } force((x) => x + 1); bump() }
  return (
    <Modal title={t('craft.kitchen')} onClose={onClose}>
      <div className="row" role="tablist">
        {(['pickle', 'jam', 'dish'] as const).map((kind) => <button key={kind} role="tab" aria-selected={tab === kind} className="btn small" aria-pressed={tab === kind} onClick={() => setTab(kind)}>{kind === 'pickle' ? t('craft.pickleTab') : kind === 'jam' ? t('craft.jamTab') : t('craft.dishTab')}</button>)}
      </div>
      <div className="list">
        {tab === 'pickle' && (owned(s, isVeg).length ? owned(s, isVeg).map((id) => <button key={id} className="btn" onClick={() => run(pickle(s, id))}><span>{cropDef(id)?.icon} {t('craft.pickleAction', { name: itemInfo(id).name })} <small>{t('craft.have', { count: have(s, id) })}</small></span><small>→ <Ico n="coin" />{itemInfo(`pickle:${id}`).price}</small></button>) : <p className="muted">{t('craft.pickleHelp')}</p>)}
        {tab === 'jam' && (owned(s, isFruit).length ? owned(s, isFruit).map((id) => <button key={id} className="btn" disabled={have(s, id) < JAM_FRUIT} onClick={() => run(jam(s, id))}><span>{itemInfo(id).icon} {itemInfo(`jam:${id}`).name} <small>{t('craft.need', { need: JAM_FRUIT, count: have(s, id) })}</small></span><small>→ <Ico n="coin" />{itemInfo(`jam:${id}`).price}</small></button>) : <p className="muted">{t('craft.jamHelp', { count: JAM_FRUIT })}</p>)}
        {tab === 'dish' && DISHES.map((d) => {
          const ok = Object.entries(d.needs).every(([id, n]) => have(s, id) >= n)
          return <button key={d.id} className="btn" disabled={!ok} onClick={() => run(cook(s, d.id))}><span>{d.icon} {d.name} <small>{Object.entries(d.needs).map(([id, n]) => `${itemInfo(id).name}×${n}`).join(', ')}</small></span><small>→ <Ico n="coin" />{d.price}</small></button>
        })}
      </div>
    </Modal>
  )
}

export function FlowerStand({ s, onClose, say, bump }: P) {
  const [stems, setStems] = useState<string[]>([])
  const flowers = owned(s, isFlower)
  const left = (id: string) => have(s, id) - stems.filter((x) => x === id).length
  const tie = () => {
    const id = bouquet(s, stems)
    if (id) { mark(s, 'did_craft'); say(t('craft.tied', { name: itemInfo(id).name, price: itemInfo(id).price })); setStems([]); bump() }
  }
  return (
    <Modal title={t('craft.flowers')} onClose={onClose}>
      <p className="muted">{t('craft.flowerHelp')}</p>
      <div className="list">
        {flowers.length === 0 && <p className="muted">{t('craft.growFlowers')}</p>}
        {flowers.map((id) => <button key={id} className="btn" disabled={left(id) < 1 || stems.length >= 3} onClick={() => setStems([...stems, id])}><span>{CROPS.find((c) => c.id === id)?.icon} {itemInfo(id).name} ×{left(id)}</span><small>{t('craft.addStem')}</small></button>)}
      </div>
      <p>{t('craft.bouquet', { flowers: stems.length ? stems.map((id) => cropDef(id)?.icon).join(' ') : '—' })} {stems.length === 3 && <b>→ <Ico n="coin" />{bouquetPrice(stems)}</b>}</p>
      <div className="row"><button className="btn" onClick={() => setStems([])}>{t('craft.clear')}</button><button className="btn primary" disabled={stems.length !== 3} onClick={tie}>{t('craft.tie')}</button></div>
    </Modal>
  )
}
