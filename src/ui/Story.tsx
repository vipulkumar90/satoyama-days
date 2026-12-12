import { t } from '../i18n'
import { useState } from 'react'
import { Modal } from './Panels'
import { currentFestival, festivalDone, festivalTitle, giveOffering, GOALS, INTRO, offering } from '../game/story'
import { itemInfo } from '../data/items'
import type { GameState } from '../game/state'

type P = { s: GameState; onClose: () => void; say: (m: string) => void; bump: () => void }

export function Intro({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0)
  return (
    <Modal title={t('story.guardian')} onClose={onClose}>
      <p aria-live="polite">{t(INTRO[i])}</p>
      <div className="row between">
        <button className="btn small" onClick={onClose}>{t('story.skip')}</button>
        <button className="btn primary" onClick={() => (i + 1 < INTRO.length ? setI(i + 1) : onClose())}>{i + 1 < INTRO.length ? t('story.next') : t('story.begin')}</button>
      </div>
    </Modal>
  )
}

export function Shrine({ s, onClose, say, bump }: P) {
  const [, force] = useState(0)
  const f = currentFestival(s), done = festivalDone(s), o = offering(s)
  return (
    <Modal title={festivalTitle(f)} onClose={onClose}>
      <p>{done ? t('story.thanks') : f.line}</p>
      {!done && <p className="muted">{t('story.reward', { ask: f.ask, reward: f.reward })}</p>}
      {!done && <p className="muted">{o ? (o === 'friend' ? t('story.friendReady') : t('story.canOffer', { item: itemInfo(o).name })) : t('story.missing')}</p>}
      <button className="btn primary" disabled={done || !o} onClick={() => { say(giveOffering(s)); force((x) => x + 1); bump(); onClose() }}>{f.season === 3 ? t('story.takeFriend') : t('story.offer')}</button>
    </Modal>
  )
}

export function Guide({ s, onClose }: { s: GameState; onClose: () => void }) {
  const done = GOALS.filter(([k]) => s.flags[k]).length
  return (
    <Modal title={t('guide')} onClose={onClose}>
      <p className="muted">{t('story.steps', { done, total: GOALS.length })}</p>
      <ul className="goals">{GOALS.map(([k, key]) => <li key={k} className={s.flags[k] ? 'done' : ''}>{s.flags[k] ? '✅' : '⬜'} {t(key)}</li>)}</ul>
      <p className="muted">{t('story.controls')}</p>
    </Modal>
  )
}
