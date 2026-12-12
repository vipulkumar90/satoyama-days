import { getLang, setLang, t } from '../i18n'
import { useEffect, useState } from 'react'
import type { Profile, SaveMeta, SaveStore, Slot } from '../core/save'
import type { GameState } from '../game/state'

const LABEL: Record<Slot, string> = { auto: 'title.autosave', manual1: 'title.slot1', manual2: 'title.slot2', manual3: 'title.slot3' }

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
    catch (e) { setErr(e instanceof Error && e.message === 'Profile name required' ? 'title.nameRequired' : 'title.profileError') }
  }
  const load = async (slot: Slot) => { const s = active && (await store.load(active.id, slot)); if (s && active) onPlay(active, s); else setErr('title.unreadable') }
  const remove = async (p: Profile) => { if (confirm(t('title.deleteConfirm', { name: p.name }))) { await store.deleteProfile(p.id); setActive(null); await refresh() } }

  return (
    <main className="title">
      <h1>{t('gameTitle')}</h1>
      <button className="btn small" onClick={() => setLang(getLang() === 'en' ? 'ja' : 'en')}>{t('language')}</button>
      <p className="sub">{t('title.subtitle')}</p>
      {!active ? (
        <section className="panel">
          <h2>{t('title.who')}</h2>
          {profiles.map((p) => <button key={p.id} className="btn" onClick={() => void pick(p)}>{p.name}</button>)}
          <form onSubmit={(e) => { e.preventDefault(); void add() }} className="row">
            <input value={name} maxLength={20} placeholder={t('title.playerName')} onChange={(e) => setName(e.target.value)} aria-label={t('title.playerName')} />
            <button className="btn primary" type="submit">{t('title.add')}</button>
          </form>
          {err && <p className="err" role="alert">{t(err)}</p>}
        </section>
      ) : (
        <section className="panel">
          <h2>{active.name}</h2>
          {saves.map((m) => <button key={m.slot} className="btn" onClick={() => void load(m.slot)}>{t(LABEL[m.slot])} <small>{t('saveDetails', { day: m.day, gold: m.gold })}</small></button>)}
          <button className="btn primary" onClick={() => onNew(active)}>{t('title.newGame')}</button>
          <div className="row">
            <button className="btn" onClick={() => setActive(null)}>{t('back')}</button>
            <button className="btn danger" onClick={() => void remove(active)}>{t('title.delete')}</button>
          </div>
          {err && <p className="err" role="alert">{t(err)}</p>}
        </section>
      )}
    </main>
  )
}
