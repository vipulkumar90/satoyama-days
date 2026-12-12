import { useEffect, useRef, useState } from 'react'
import { drawPlayer } from '../art/player'
import { EYES, HAIR, OUTFIT, SKIN } from '../art/palette'
import { cycle, EYE_NAMES, FACE_NAMES, HAIR_NAMES, OUTFIT_NAMES, randomAppearance } from '../data/appearance'
import { SPECIES } from '../data/pets'
import { defaultAppearance, type Appearance, type Facing } from '../game/state'

const STYLES: [keyof Appearance, string, string[]][] = [
  ['face', 'Face', FACE_NAMES], ['eyes', 'Eyes', EYE_NAMES], ['hair', 'Hair', HAIR_NAMES], ['outfit', 'Outfit', OUTFIT_NAMES],
]
const COLORS: [keyof Appearance, string, string[]][] = [
  ['skin', 'Skin tone', SKIN], ['eyeColor', 'Eye colour', EYES], ['hairColor', 'Hair colour', HAIR], ['outfitColor', 'Outfit colour', OUTFIT],
]

export function Creator({ name, initial = defaultAppearance, onDone, onBack }: { name: string; initial?: Appearance; onDone: (a: Appearance, starter: string) => void; onBack: () => void }) {
  const [a, setA] = useState(initial)
  const [starter, setStarter] = useState('shiba')
  const [facing, setFacing] = useState<Facing>(0)
  const cv = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const g = cv.current!.getContext('2d')!
    g.clearRect(0, 0, 32, 40)
    drawPlayer(g, 16, 32, facing, 0, a)
  }, [a, facing])

  return (
    <main className="title creator">
      <h1>Who are you, {name}?</h1>
      <div className="creator-body">
        <div className="panel preview">
          <canvas ref={cv} width={32} height={40} aria-label="Character preview" />
          <div className="row">
            <button className="btn small" aria-label="Turn left" onClick={() => setFacing(((facing + 1) % 4) as Facing)}>⟲ Turn</button>
            <button className="btn small" onClick={() => setA(randomAppearance())}>🎲 Random</button>
          </div>
        </div>
        <div className="panel options">
          {STYLES.map(([k, label, names]) => (
            <div className="opt" key={k}>
              <span>{label}</span>
              <button className="btn small" aria-label={`Previous ${label}`} onClick={() => setA(cycle(a, k, -1))}>◀</button>
              <b>{names[a[k]]}</b>
              <button className="btn small" aria-label={`Next ${label}`} onClick={() => setA(cycle(a, k, 1))}>▶</button>
            </div>
          ))}
          {COLORS.map(([k, label, pal]) => (
            <div className="opt colors" key={k} role="group" aria-label={label}>
              <span>{label}</span>
              <div className="swatches">
                {pal.map((c, i) => (
                  <button key={c} className="swatch" style={{ background: c }} aria-label={`${label} ${i + 1}`} aria-pressed={a[k] === i} onClick={() => setA({ ...a, [k]: i })} />
                ))}
              </div>
            </div>
          ))}
          <div className="opt colors" role="group" aria-label="Starting friend">
            <span>Starting friend</span>
            <div className="swatches">
              {SPECIES.filter((x) => x.adoptable).map((x) => <button key={x.id} className="btn small" aria-pressed={starter === x.id} onClick={() => setStarter(x.id)}>{x.icon} {x.name}</button>)}
            </div>
          </div>
          <div className="row">
            <button className="btn" onClick={onBack}>Back</button>
            <button className="btn primary" onClick={() => onDone(a, starter)}>Start</button>
          </div>
        </div>
      </div>
    </main>
  )
}
