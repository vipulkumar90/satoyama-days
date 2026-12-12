import { t } from '../i18n'
import { useEffect, useRef, useState } from 'react'
import { drawPlayer } from '../art/player'
import { EYES, HAIR, OUTFIT, SKIN } from '../art/palette'
import { cycle, EYE_NAME_KEYS, FACE_NAME_KEYS, HAIR_NAME_KEYS, OUTFIT_NAME_KEYS, randomAppearance } from '../data/appearance'
import { localName } from '../data/items'
import { SPECIES } from '../data/pets'
import { defaultAppearance, type Appearance, type Facing } from '../game/state'

const STYLES: [keyof Appearance, string, string[]][] = [
  ['face', 'creator.face', FACE_NAME_KEYS], ['eyes', 'creator.eyes', EYE_NAME_KEYS], ['hair', 'creator.hair', HAIR_NAME_KEYS], ['outfit', 'creator.outfit', OUTFIT_NAME_KEYS],
]
const COLORS: [keyof Appearance, string, string[]][] = [
  ['skin', 'creator.skin', SKIN], ['eyeColor', 'creator.eyeColor', EYES], ['hairColor', 'creator.hairColor', HAIR], ['outfitColor', 'creator.outfitColor', OUTFIT],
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
      <h1>{t('creator.who', { name })}</h1>
      <div className="creator-body">
        <div className="panel preview">
          <canvas ref={cv} width={32} height={40} aria-label={t('creator.preview')} />
          <div className="row">
            <button className="btn small" aria-label={t('creator.turnLeft')} onClick={() => setFacing(((facing + 1) % 4) as Facing)}>{t('creator.turn')}</button>
            <button className="btn small" onClick={() => setA(randomAppearance())}>{t('creator.random')}</button>
          </div>
        </div>
        <div className="panel options">
          {STYLES.map(([k, key, names]) => {
            const label = t(key)
            return (
              <div className="opt" key={k}>
                <span>{label}</span>
                <button className="btn small" aria-label={t('creator.previous', { label })} onClick={() => setA(cycle(a, k, -1))}>◀</button>
                <b>{t(names[a[k]])}</b>
                <button className="btn small" aria-label={t('creator.next', { label })} onClick={() => setA(cycle(a, k, 1))}>▶</button>
              </div>
            )
          })}
          {COLORS.map(([k, key, pal]) => {
            const label = t(key)
            return (
              <div className="opt colors" key={k} role="group" aria-label={label}>
                <span>{label}</span>
                <div className="swatches">
                  {pal.map((c, i) => (
                    <button key={c} className="swatch" style={{ background: c }} aria-label={t('creator.swatch', { label, number: i + 1 })} aria-pressed={a[k] === i} onClick={() => setA({ ...a, [k]: i })} />
                  ))}
                </div>
              </div>
            )
          })}
          <div className="opt colors" role="group" aria-label={t('creator.friend')}>
            <span>{t('creator.friend')}</span>
            <div className="swatches">
              {SPECIES.filter((x) => x.adoptable).map((x) => <button key={x.id} className="btn small" aria-pressed={starter === x.id} onClick={() => setStarter(x.id)}>{x.icon} {localName(x)}</button>)}
            </div>
          </div>
          <div className="row">
            <button className="btn" onClick={onBack}>{t('back')}</button>
            <button className="btn primary" onClick={() => onDone(a, starter)}>{t('creator.start')}</button>
          </div>
        </div>
      </div>
    </main>
  )
}
