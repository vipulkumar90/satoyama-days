import { useEffect, useRef, useState } from 'react'
import { Modal } from './Panels'
import { itemInfo } from '../data/items'
import { makePet, PHASE_INFO, PHASES, species } from '../data/pets'
import { feedPet, give, have } from '../game/farm'
import { isHit, LIMIT, NEED, ringAt } from '../game/taming'
import type { GameState } from '../game/state'
import { mark } from '../game/story'
import { cropDef } from '../data/items'

type P = { s: GameState; onClose: () => void; say: (m: string) => void; bump: () => void }

export function PetsPanel({ s, onClose, say, bump }: P) {
  const [, force] = useState(0)
  return (
    <Modal title="Your animals" onClose={onClose}>
      {s.pets.length === 0 && <p className="muted">No animals yet. Wild ones wander the village — bring a veg or fruit!</p>}
      {s.pets.map((p) => {
        const sp = species(p.species), next = PHASES[p.phase + 1]
        return (
          <div key={p.id} className="pet">
            <div className="row between"><b>{sp.icon} {p.name}</b><small>{PHASE_INFO[p.phase].name}</small></div>
            <div className="bar" role="progressbar" aria-valuenow={p.affection} aria-valuemin={0} aria-valuemax={100} aria-label={`${p.name} affection`}><i style={{ width: `${p.affection}%` }} /></div>
            <small className="muted">{PHASE_INFO[p.phase].note} {next ? `Next phase at ${next} ❤.` : 'Max friendship!'} Likes {itemInfo(sp.likes).name}.</small>
            <button className="btn small" onClick={() => { say(feedPet(s, p)); force((x) => x + 1); bump() }}>Feed</button>
          </div>
        )
      })}
      <p className="muted">Walk up to an animal and press the action button to pet it (once a day each).</p>
    </Modal>
  )
}

/** Tap when the shrinking ring is inside the target band. Three hits tames the animal; running out of time just sends it off for today. */
export function Taming({ s, wildId, onClose, say, bump }: P & { wildId: string }) {
  const wild = s.wild.find((w) => w.id === wildId)
  const sp = wild && species(wild.species)
  const food = sp && (have(s, sp.likes) ? sp.likes : Object.keys(s.inventory).find((id) => ['veg', 'fruit'].includes(cropDef(id)?.kind ?? '') && have(s, id)))
  const favorite = !!sp && food === sp.likes
  const [t, setT] = useState(0)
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
    const loop = (now: number) => { setT((now - start.current) / 1000); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [wild, food])

  const tryHit = () => {
    if (done.current || !wild || !sp) return
    if (isHit(t, favorite)) {
      const n = hits + 1
      setHits(n); setFlash('Nice! 💕')
      if (n >= NEED) {
        done.current = true
        mark(s, 'did_tame')
        s.pets.push(makePet(wild.species, wild.x, wild.y, 5))
        s.wild = s.wild.filter((w) => w.id !== wild.id)
        say(`${sp.name} trusts you now! Meet ${sp.pet}. 🎉`); bump(); onClose()
      }
    } else setFlash('Too early or late…')
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tryHit() } }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  })
  useEffect(() => {
    if (t > LIMIT && !done.current && wild) { done.current = true; s.wild = s.wild.filter((w) => w.id !== wild.id); say(`${sp?.name} got shy and ran off. Try again another day.`); onClose() }
  })

  if (!wild || !sp) return null
  if (!food) return <Modal title={sp.name} onClose={onClose}><p>{sp.icon} It sniffs the air. Bring a vegetable or fruit to offer — {itemInfo(sp.likes).name} is its favourite.</p></Modal>
  const r = ringAt(t)
  return (
    <Modal title={`Befriend the ${sp.name}`} onClose={() => { done.current = true; onClose() }}>
      <p className="muted">Offering {itemInfo(food).name}{favorite ? ' — its favourite!' : ''}. Tap when the ring is on the circle.</p>
      <div className="taming" aria-hidden="true">
        <span className="animal">{sp.icon}</span>
        <i className="target" />
        <i className="ring" style={{ transform: `translate(-50%,-50%) scale(${r})` }} />
      </div>
      <p aria-live="polite">{'❤'.repeat(hits)}{'♡'.repeat(NEED - hits)} {flash}</p>
      <button className="btn primary" onClick={tryHit}>Offer (Space)</button>
    </Modal>
  )
}
