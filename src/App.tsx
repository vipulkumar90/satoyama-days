import { useMemo, useState } from 'react'
import { createSaveStore, type Profile } from './core/save'
import type { GameState } from './game/state'
import { GameView } from './ui/GameView'
import { Title } from './ui/Title'

export default function App() {
  const store = useMemo(() => createSaveStore(), [])
  const [run, setRun] = useState<{ profile: Profile; state: GameState } | null>(null)
  return run
    ? <GameView profile={run.profile} initial={run.state} store={store} onExit={() => setRun(null)} />
    : <Title store={store} onPlay={(profile, state) => setRun({ profile, state })} />
}
