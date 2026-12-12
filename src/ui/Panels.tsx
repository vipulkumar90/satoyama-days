import { Ico } from './Ico'
import { getLang, t } from '../i18n'
import { useState, type ReactNode } from 'react'
import { CROPS, itemInfo, FRUIT_TREES, localName } from '../data/items'
import { seasonIndex, SEASONS } from '../game/world'
import { give, have } from '../game/farm'
import type { GameState } from '../game/state'
import { mark } from '../game/story'

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="overlay" role="dialog" aria-label={title} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="panel wide">
        <div className="row between"><h2>{title}</h2><button className="btn small" onClick={onClose} aria-label={t('panels.close')}>✕</button></div>
        {children}
      </div>
    </div>
  )
}

type P = { s: GameState; onClose: () => void; say: (m: string) => void; bump: () => void }

export function Bag({ s, onClose, bump }: P) {
  const items = Object.entries(s.inventory).filter(([, n]) => n > 0)
  return (
    <Modal title={t('bag')} onClose={onClose}>
      <p className="muted">{t('panels.seedHelp', { gold: s.gold })}</p>
      <div className="list">
        {items.length === 0 && <p className="muted">{t('panels.emptyBag')}</p>}
        {items.map(([id, n]) => {
          const it = itemInfo(id), seedId = id.startsWith('seed:') ? id.slice(5) : null
          return seedId ? (
            <button key={id} className="btn" aria-pressed={s.seed === seedId} onClick={() => { s.seed = seedId; bump() }}>
              <span>{it.icon} {it.name} ×{n}</span><small>{s.seed === seedId ? t('panels.planting') : t('panels.select')}</small>
            </button>
          ) : (
            <div key={id} className="item"><span>{it.icon} {it.name} ×{n}</span><small><Ico n="coin" />{it.price}</small></div>
          )
        })}
      </div>
    </Modal>
  )
}

export function Shop({ s, onClose, say, bump }: P) {
  const season = seasonIndex(s.day)
  const buy = (id: string, price: number, name: string) => {
    if (s.gold < price) return say(t('panels.noGold'))
    s.gold -= price; give(s, `seed:${id}`); say(t('panels.bought', { name })); bump()
  }
  const sorted = [...CROPS].sort((a, b) => Number(b.seasons.includes(season)) - Number(a.seasons.includes(season)))
  return (
    <Modal title={t('panels.seedStall', { gold: s.gold })} onClose={onClose}>
      <p className="muted">{t('panels.inSeason', { season: t(`season.${SEASONS[season]}`) })}</p>
      <div className="list">
        {sorted.map((c) => (
          <button key={c.id} className="btn" onClick={() => buy(c.id, c.seed, localName(c))}>
            <span>{c.icon} {localName(c)} <small>{getLang() === 'en' && `${c.jp} · `}{t('panels.growDays', { days: c.days })} · {c.seasons.map((x) => t(`season.short.${SEASONS[x]}`)).join('/')}</small></span>
            <small className={c.seasons.includes(season) ? 'good' : ''}><Ico n="coin" />{c.seed}</small>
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
    <Modal title={t('panels.shipping')} onClose={onClose}>
      <p className="muted">{t('panels.paid', { total })}</p>
      <div className="list">
        {sellable.map(([id, n]) => <button key={id} className="btn" onClick={() => move(id, 1)} onContextMenu={(e) => { e.preventDefault(); move(id, n) }}><span>{itemInfo(id).icon} {itemInfo(id).name} ×{n}</span><small>+1 · <Ico n="coin" />{itemInfo(id).price}</small></button>)}
        {sellable.length === 0 && <p className="muted">{t('panels.nothingToShip')}</p>}
      </div>
      {shipped.length > 0 && <><h3>{t('panels.inBox')}</h3><div className="list">{shipped.map(([id, n]) => <button key={id} className="btn" onClick={() => takeBack(id)}><span>{itemInfo(id).icon} {itemInfo(id).name} ×{n}</span><small>{t('panels.takeBack')}</small></button>)}</div></>}
      <button className="btn primary" onClick={() => { say(total ? t('panels.arrives', { total }) : t('panels.emptyBox')); onClose() }}>{t('panels.done')}</button>
    </Modal>
  )
}

export function SleepPrompt({ onYes, onClose }: { onYes: () => void; onClose: () => void }) {
  return (
    <Modal title={t('panels.home')} onClose={onClose}>
      <p>{t('panels.sleepPrompt')}</p>
      <button className="btn primary" onClick={onYes}>{t('panels.sleep')}</button>
      <button className="btn" onClick={onClose}>{t('panels.notYet')}</button>
    </Modal>
  )
}
export { have, FRUIT_TREES }
