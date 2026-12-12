import { useState } from 'react'
import { Modal } from './Panels'
import { currentFestival, festivalDone, giveOffering, GOALS, INTRO, offering } from '../game/story'
import { itemInfo } from '../data/items'
import type { GameState } from '../game/state'

type P = { s: GameState; onClose: () => void; say: (m: string) => void; bump: () => void }

export function Intro({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0)
  return (
    <Modal title="⛩ Shrine guardian" onClose={onClose}>
      <p aria-live="polite">{INTRO[i]}</p>
      <div className="row between">
        <button className="btn small" onClick={onClose}>Skip</button>
        <button className="btn primary" onClick={() => (i + 1 < INTRO.length ? setI(i + 1) : onClose())}>{i + 1 < INTRO.length ? 'Next' : 'Let\'s begin'}</button>
      </div>
    </Modal>
  )
}

export function Shrine({ s, onClose, say, bump }: P) {
  const [, force] = useState(0)
  const f = currentFestival(s), done = festivalDone(s), o = offering(s)
  return (
    <Modal title={`⛩ ${f.name} ${f.jp}`} onClose={onClose}>
      <p>{done ? 'Thank you for joining this season\'s festival. Rest and enjoy!' : f.line}</p>
      {!done && <p className="muted">{f.ask} Reward: 🪙{f.reward}.</p>}
      {!done && <p className="muted">{o ? (o === 'friend' ? 'Your friend is ready to come along.' : `You can offer: ${itemInfo(o).name}`) : 'You do not have it yet.'}</p>}
      <button className="btn primary" disabled={done || !o} onClick={() => { say(giveOffering(s)); force((x) => x + 1); bump(); onClose() }}>{f.season === 3 ? 'Take my friend' : 'Offer it'}</button>
    </Modal>
  )
}

export function Guide({ s, onClose }: { s: GameState; onClose: () => void }) {
  const done = GOALS.filter(([k]) => s.flags[k]).length
  return (
    <Modal title="Guide" onClose={onClose}>
      <p className="muted">First steps: {done}/{GOALS.length}</p>
      <ul className="goals">{GOALS.map(([k, t]) => <li key={k} className={s.flags[k] ? 'done' : ''}>{s.flags[k] ? '✅' : '⬜'} {t}</li>)}</ul>
      <p className="muted">Controls: move WASD/arrows or the pad · action Space/E or A · bag B · menu Esc. Season festivals at the shrine ⛩ give gold.</p>
    </Modal>
  )
}
