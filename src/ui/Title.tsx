import { useEffect, useState } from 'react'
import type { Profile, SaveMeta, SaveStore, Slot } from '../core/save'
import type { GameState } from '../game/state'

const LABEL: Record<Slot, string> = { auto: 'Autosave', manual1: 'Slot 1', manual2: 'Slot 2', manual3: 'Slot 3' }

export function Title({ store, onPlay, onNew }: { store: SaveStore; onPlay: (p: Profile, s: GameState) => void; onNew: (p: Profile) => void }) {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [active, setActive] = useState<Profile | null>(null)
  const [saves, setSaves] = useState<SaveMeta[]>([])
  const [name, setName] = useState('')
  const [err, setErr] = useState('')

  const refresh = async () => { const l = await store.listProfiles(); setProfiles(l.profiles); return l }
  useEffect(() => { void refresh() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const pick = async (p: Profile) => { setActive(p); setSaves(await store.listSaves(p.id)) }
  const add = async () => {
    try { const p = await store.createProfile(name); setName(''); setErr(''); await refresh(); await pick(p) }
    catch (e) { setErr((e as Error).message) }
  }
  const load = async (slot: Slot) => { const s = active && (await store.load(active.id, slot)); if (s && active) onPlay(active, s); else setErr('That save could not be read.') }
  const remove = async (p: Profile) => { if (confirm(`Delete ${p.name} and all their saves?`)) { await store.deleteProfile(p.id); setActive(null); await refresh() } }

  return (
    <main className="title">
      <h1>Satoyama Days</h1>
      <p className="sub">A cozy village farm</p>
      {!active ? (
        <section className="panel">
          <h2>Who is playing?</h2>
          {profiles.map((p) => <button key={p.id} className="btn" onClick={() => void pick(p)}>{p.name}</button>)}
          <form onSubmit={(e) => { e.preventDefault(); void add() }} className="row">
            <input value={name} maxLength={20} placeholder="New player name" onChange={(e) => setName(e.target.value)} aria-label="New player name" />
            <button className="btn primary" type="submit">Add</button>
          </form>
          {err && <p className="err" role="alert">{err}</p>}
        </section>
      ) : (
        <section className="panel">
          <h2>{active.name}</h2>
          {saves.map((m) => <button key={m.slot} className="btn" onClick={() => void load(m.slot)}>{LABEL[m.slot]} <small>Day {m.day} · 🪙{m.gold}</small></button>)}
          <button className="btn primary" onClick={() => onNew(active)}>New game</button>
          <div className="row">
            <button className="btn" onClick={() => setActive(null)}>Back</button>
            <button className="btn danger" onClick={() => void remove(active)}>Delete player</button>
          </div>
          {err && <p className="err" role="alert">{err}</p>}
        </section>
      )}
    </main>
  )
}
