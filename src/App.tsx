import { useEffect, useMemo, useState } from 'react'
import { t, useLang } from './i18n'
import { loadAssets } from './art/assets'
import { createSaveStore, type Profile } from './core/save'
import { newGame, type GameState } from './game/state'
import { CROPS } from './data/items'
import { FIELD, TILE } from './game/world'
import { Creator } from './ui/Creator'
import { GameView } from './ui/GameView'
import { Title } from './ui/Title'

// Dev only: `?demo` boots straight into a fresh farm so screenshots need no clicking. Options: &day=N (1, 8, 15, 22 = seasons), &min=M, &at=tileX,tileY, &farm (till + plant every crop).
const demo = import.meta.env.DEV ? new URLSearchParams(location.search) : null
const demoRun = () => {
  if (!demo?.has('demo')) return null
  const state = newGame('Demo')
  state.day = Number(demo.get('day')) || 1; state.minutes = Number(demo.get('min') ?? 360); state.flags.intro = 1
  const at = demo.get('at')?.split(',').map(Number)
  if (at) state.player = { x: at[0] * TILE + 8, y: at[1] * TILE + 8, facing: 0 }
  if (demo.has('farm'))
    for (let y = FIELD.y0; y <= FIELD.y1; y++) for (let x = FIELD.x0; x <= FIELD.x1; x++) {
      const c = CROPS[(x - FIELD.x0 + (y - FIELD.y0) * 3) % CROPS.length]
      if ((x + y) % 7) state.soil[`${x},${y}`] = { watered: y % 2 === 0, crop: y > FIELD.y0 + 1 ? { id: c.id, age: (x * 2 + y) % (c.days + 1) } : undefined }
    }
  return { profile: { id: 'demo', name: 'Demo' } as Profile, state }
}

export default function App() {
  const lang = useLang()
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t('gameTitle')
  }, [lang])
  const store = useMemo(() => createSaveStore(), [])
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => { loadAssets().then(() => setReady(true), () => setFailed(true)) }, [])
  const [creating, setCreating] = useState<Profile | null>(null)
  const [run, setRun] = useState<{ profile: Profile; state: GameState } | null>(demoRun)
  if (failed) return <p className="err" role="alert">Could not load the game art. Reload the page.</p>
  if (!ready) return <div className="title" aria-busy="true" />
  if (run) return <GameView profile={run.profile} initial={run.state} store={store} onExit={() => setRun(null)} />
  if (creating)
    return <Creator name={creating.name} onBack={() => setCreating(null)} onDone={(a, starter) => { setRun({ profile: creating, state: newGame(creating.name, a, starter) }); setCreating(null) }} />
  return <Title store={store} onPlay={(profile, state) => setRun({ profile, state })} onNew={setCreating} />
}
