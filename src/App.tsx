import { useEffect, useMemo, useState } from 'react'
import { t, useLang } from './i18n'
import { createSaveStore, type Profile } from './core/save'
import { newGame, type GameState } from './game/state'
import { Creator } from './ui/Creator'
import { GameView } from './ui/GameView'
import { Title } from './ui/Title'

export default function App() {
  const lang = useLang()
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t('gameTitle')
  }, [lang])
  const store = useMemo(() => createSaveStore(), [])
  const [creating, setCreating] = useState<Profile | null>(null)
  const [run, setRun] = useState<{ profile: Profile; state: GameState } | null>(null)
  if (run) return <GameView profile={run.profile} initial={run.state} store={store} onExit={() => setRun(null)} />
  if (creating)
    return <Creator name={creating.name} onBack={() => setCreating(null)} onDone={(a, starter) => { setRun({ profile: creating, state: newGame(creating.name, a, starter) }); setCreating(null) }} />
  return <Title store={store} onPlay={(profile, state) => setRun({ profile, state })} onNew={setCreating} />
}
