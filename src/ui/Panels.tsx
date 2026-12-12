import { useState, type ReactNode } from 'react'
import { CROPS, itemInfo, FRUIT_TREES } from '../data/items'
import { seasonIndex, SEASONS } from '../game/world'
import { give, have } from '../game/farm'
import type { GameState } from '../game/state'
import { mark } from '../game/story'

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="overlay" role="dialog" aria-label={title} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="panel wide">
        <div className="row between"><h2>{title}</h2><button className="btn small" onClick={onClose} aria-label="Close">✕</button></div>
        {children}
      </div>
    </div>
  )
}

type P = { s: GameState; onClose: () => void; say: (m: string) => void; bump: () => void }

export function Bag({ s, onClose, bump }: P) {
  const items = Object.entries(s.inventory).filter(([, n]) => n > 0)
  return (
    <Modal title="Bag" onClose={onClose}>
      <p className="muted">Tap a seed packet to plant it. 🪙 {s.gold}</p>
      <div className="list">
        {items.length === 0 && <p className="muted">Empty.</p>}
        {items.map(([id, n]) => {
          const it = itemInfo(id), seedId = id.startsWith('seed:') ? id.slice(5) : null
          return seedId ? (
            <button key={id} className="btn" aria-pressed={s.seed === seedId} onClick={() => { s.seed = seedId; bump() }}>
              <span>{it.icon} {it.name} ×{n}</span><small>{s.seed === seedId ? 'planting' : 'select'}</small>
            </button>
          ) : (
            <div key={id} className="item"><span>{it.icon} {it.name} ×{n}</span><small>🪙{it.price}</small></div>
          )
        })}
      </div>
    </Modal>
  )
}

export function Shop({ s, onClose, say, bump }: P) {
  const season = seasonIndex(s.day)
  const buy = (id: string, price: number, name: string) => {
    if (s.gold < price) return say('Not enough gold.')
    s.gold -= price; give(s, `seed:${id}`); say(`Bought ${name} seeds.`); bump()
  }
  const sorted = [...CROPS].sort((a, b) => Number(b.seasons.includes(season)) - Number(a.seasons.includes(season)))
  return (
    <Modal title={`Seed stall — 🪙 ${s.gold}`} onClose={onClose}>
      <p className="muted">It is {SEASONS[season]}. Seeds only sprout in their season.</p>
      <div className="list">
        {sorted.map((c) => (
          <button key={c.id} className="btn" onClick={() => buy(c.id, c.seed, c.name)}>
            <span>{c.icon} {c.name} <small>{c.jp} · {c.days}d · {c.seasons.map((x) => SEASONS[x][0]).join('/')}</small></span>
            <small className={c.seasons.includes(season) ? 'good' : ''}>🪙{c.seed}</small>
          </button>
        ))}
      </div>
    </Modal>
  )
}

export function ShipBox({ s, onClose, say, bump }: P) {
  const [, force] = useState(0)
  const sellable = Object.entries(s.inventory).filter(([id, n]) => n > 0 && !id.startsWith('seed:'))
  const shipped = Object.entries(s.shipping)
  const total = shipped.reduce((n, [id, c]) => n + itemInfo(id).price * c, 0)
  const move = (id: string, n: number) => { mark(s, 'did_ship'); give(s, id, -n); s.shipping[id] = (s.shipping[id] ?? 0) + n; force((x) => x + 1); bump() }
  const takeBack = (id: string) => { s.shipping[id] -= 1; if (s.shipping[id] <= 0) delete s.shipping[id]; give(s, id); force((x) => x + 1); bump() }
  return (
    <Modal title="Shipping box" onClose={onClose}>
      <p className="muted">Paid at dawn. In the box: 🪙 {total}</p>
      <div className="list">
        {sellable.map(([id, n]) => <button key={id} className="btn" onClick={() => move(id, 1)} onContextMenu={(e) => { e.preventDefault(); move(id, n) }}><span>{itemInfo(id).icon} {itemInfo(id).name} ×{n}</span><small>+1 · 🪙{itemInfo(id).price}</small></button>)}
        {sellable.length === 0 && <p className="muted">Nothing to ship. Harvest something!</p>}
      </div>
      {shipped.length > 0 && <><h3>In the box</h3><div className="list">{shipped.map(([id, n]) => <button key={id} className="btn" onClick={() => takeBack(id)}><span>{itemInfo(id).icon} {itemInfo(id).name} ×{n}</span><small>take back</small></button>)}</div></>}
      <button className="btn primary" onClick={() => { say(total ? `🪙 ${total} arrives at dawn.` : 'Box is empty.'); onClose() }}>Done</button>
    </Modal>
  )
}

export function SleepPrompt({ onYes, onClose }: { onYes: () => void; onClose: () => void }) {
  return (
    <Modal title="Home" onClose={onClose}>
      <p>Sleep until morning? Crops grow and the shipping box is paid.</p>
      <button className="btn primary" onClick={onYes}>😴 Sleep</button>
      <button className="btn" onClick={onClose}>Not yet</button>
    </Modal>
  )
}
export { have, FRUIT_TREES }
