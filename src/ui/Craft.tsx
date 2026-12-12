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
    <Modal title="Kitchen" onClose={onClose}>
      <div className="row" role="tablist">
        {(['pickle', 'jam', 'dish'] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} className="btn small" aria-pressed={tab === t} onClick={() => setTab(t)}>{t === 'pickle' ? '🥒 Tsukemono' : t === 'jam' ? '🍯 Jam' : '🍲 Dishes'}</button>)}
      </div>
      <div className="list">
        {tab === 'pickle' && (owned(s, isVeg).length ? owned(s, isVeg).map((id) => <button key={id} className="btn" onClick={() => run(pickle(s, id))}><span>{cropDef(id)?.icon} Pickle {cropDef(id)?.name} <small>have {have(s, id)}</small></span><small>→ 🪙{itemInfo(`pickle:${id}`).price}</small></button>) : <p className="muted">Harvest a vegetable first. 1 vegetable → 1 jar.</p>)}
        {tab === 'jam' && (owned(s, isFruit).length ? owned(s, isFruit).map((id) => <button key={id} className="btn" disabled={have(s, id) < JAM_FRUIT} onClick={() => run(jam(s, id))}><span>{itemInfo(id).icon} {itemInfo(id).name} jam <small>need {JAM_FRUIT}, have {have(s, id)}</small></span><small>→ 🪙{itemInfo(`jam:${id}`).price}</small></button>) : <p className="muted">Collect strawberries or orchard fruit. {JAM_FRUIT} fruit → 1 jar.</p>)}
        {tab === 'dish' && DISHES.map((d) => {
          const ok = Object.entries(d.needs).every(([id, n]) => have(s, id) >= n)
          return <button key={d.id} className="btn" disabled={!ok} onClick={() => run(cook(s, d.id))}><span>{d.icon} {d.name} <small>{Object.entries(d.needs).map(([id, n]) => `${itemInfo(id).name}×${n}`).join(', ')}</small></span><small>→ 🪙{d.price}</small></button>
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
    if (id) { mark(s, 'did_craft'); say(`Tied a ${itemInfo(id).name} worth 🪙${itemInfo(id).price}! 💐`); setStems([]); bump() }
  }
  return (
    <Modal title="Flower stand" onClose={onClose}>
      <p className="muted">Pick 3 stems. Three different flowers look best (+40%); matching stems +20%.</p>
      <div className="list">
        {flowers.length === 0 && <p className="muted">Grow and harvest some flowers first.</p>}
        {flowers.map((id) => <button key={id} className="btn" disabled={left(id) < 1 || stems.length >= 3} onClick={() => setStems([...stems, id])}><span>{CROPS.find((c) => c.id === id)?.icon} {itemInfo(id).name} ×{left(id)}</span><small>add</small></button>)}
      </div>
      <p>Bouquet: {stems.length ? stems.map((id) => cropDef(id)?.icon).join(' ') : '—'} {stems.length === 3 && <b>→ 🪙{bouquetPrice(stems)}</b>}</p>
      <div className="row"><button className="btn" onClick={() => setStems([])}>Clear</button><button className="btn primary" disabled={stems.length !== 3} onClick={tie}>Tie bouquet</button></div>
    </Modal>
  )
}
