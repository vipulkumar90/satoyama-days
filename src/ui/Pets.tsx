import { t } from '../i18n'
import { useEffect, useRef, useState } from 'react'
import { Modal } from './Panels'
import { cropDef, itemInfo, localName } from '../data/items'
import { makePet, petName, PHASE_INFO, PHASES, species } from '../data/pets'
import { feedPet, give, have } from '../game/farm'
import { isHit, LIMIT, NEED, ringAt } from '../game/taming'
import type { GameState } from '../game/state'
import { mark } from '../game/story'

type P = { s: GameState; onClose: () => void; say: (m: string) => void; bump: () => void }

export function PetsPanel({ s, onClose, say, bump }: P) {
  const [, force] = useState(0)
  return (
    <Modal title={t('pets.animals')} onClose={onClose}>
      {s.pets.length === 0 && <p className="muted">{t('pets.noAnimals')}</p>}
      {s.pets.map((p) => {
        const sp = species(p.species), next = PHASES[p.phase + 1]
        return (
          <div key={p.id} className="pet">
            <div className="row between"><b>{sp.icon} {petName(p)}</b><small>{PHASE_INFO[p.phase].name}</small></div>
            <div className="bar" role="progressbar" aria-valuenow={p.affection} aria-valuemin={0} aria-valuemax={100} aria-label={t('pets.affection', { name: petName(p) })}><i style={{ width: `${p.affection}%` }} /></div>
            <small className="muted">{PHASE_INFO[p.phase].note} {next ? t('pets.nextPhase', { next }) : t('pets.max')} {t('pets.likes', { food: itemInfo(sp.likes).name })}</small>
            <button className="btn small" onClick={() => { say(feedPet(s, p)); force((x) => x + 1); bump() }}>{t('pets.feed')}</button>
          </div>
        )
      })}
      <p className="muted">{t('pets.petHelp')}</p>
    </Modal>
  )
}

/** Tap when the shrinking ring is inside the target band. Three hits tames the animal; running out of time just sends it off for today. */
export function Taming({ s, wildId, onClose, say, bump }: P & { wildId: string }) {
  const wild = s.wild.find((w) => w.id === wildId)
  const sp = wild && species(wild.species)
  const food = sp && (have(s, sp.likes) ? sp.likes : Object.keys(s.inventory).find((id) => ['veg', 'fruit'].includes(cropDef(id)?.kind ?? '') && have(s, id)))
  const favorite = !!sp && food === sp.likes
  const [elapsed, setElapsed] = useState(0)
  const [hits, setHits] = useState(0)
  const [flash, setFlash] = useState('')
  const start = useRef(performance.now())
  const done = useRef(false)
  const eaten = useRef(false)

  useEffect(() => {
    if (!wild || !food || eaten.current) return
    eaten.current = true
    give(s, food, -1); bump() // the offering is spent when the attempt starts
  }, [wild, food, s, bump])

  useEffect(() => {
    if (!wild || !food) return
    let raf = 0
    const loop = (now: number) => { setElapsed((now - start.current) / 1000); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [wild, food])

  const tryHit = () => {
    if (done.current || !wild || !sp) return
    if (isHit(elapsed, favorite)) {
      const n = hits + 1
      setHits(n); setFlash(t('pets.nice'))
      if (n >= NEED) {
        done.current = true
        mark(s, 'did_tame')
        s.pets.push(makePet(wild.species, wild.x, wild.y, 5))
        s.wild = s.wild.filter((w) => w.id !== wild.id)
        say(t('pets.tamed', { species: localName(sp), name: petName({ species: sp.id, name: sp.pet }) })); bump(); onClose()
      }
    } else setFlash(t('pets.miss'))
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tryHit() } }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  })
  useEffect(() => {
    if (elapsed > LIMIT && !done.current && wild) { done.current = true; s.wild = s.wild.filter((w) => w.id !== wild.id); say(t('pets.ran', { species: sp ? localName(sp) : '' })); onClose() }
  })

  if (!wild || !sp) return null
  if (!food) return <Modal title={localName(sp)} onClose={onClose}><p>{sp.icon} {t('pets.bring', { food: itemInfo(sp.likes).name })}</p></Modal>
  const r = ringAt(elapsed)
  return (
    <Modal title={t('pets.befriend', { species: localName(sp) })} onClose={() => { done.current = true; onClose() }}>
      <p className="muted">{favorite ? t('pets.offerFavorite', { food: itemInfo(food).name }) : t('pets.offerFood', { food: itemInfo(food).name })}</p>
      <div className="taming" aria-hidden="true">
        <span className="animal">{sp.icon}</span>
        <i className="target" />
        <i className="ring" style={{ transform: `translate(-50%,-50%) scale(${r})` }} />
      </div>
      <p aria-live="polite">{'❤'.repeat(hits)}{'♡'.repeat(NEED - hits)} {flash}</p>
      <button className="btn primary" onClick={tryHit}>{t('pets.offer')}</button>
    </Modal>
  )
}
