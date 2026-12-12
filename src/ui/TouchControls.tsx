import { t } from '../i18n'
import type { Btn, Input } from '../core/input'

const PAD: { b: Btn; label: string; cls: string }[] = [
  { b: 'up', label: '▲', cls: 'up' }, { b: 'left', label: '◀', cls: 'left' },
  { b: 'right', label: '▶', cls: 'right' }, { b: 'down', label: '▼', cls: 'down' },
]

export function TouchControls({ input }: { input: Input }) {
  return (
    <div className="touch" aria-label={t('touchcontrols.controls')}>
      <div className="dpad">
        {PAD.map(({ b, label, cls }) => (
          <button
            key={b}
            className={`pad ${cls}`}
            aria-label={t(`touchcontrols.${b}`)}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); input.press(b) }}
            onPointerUp={() => input.release(b)}
            onPointerCancel={() => input.release(b)}
            onContextMenu={(e) => e.preventDefault()}
          >{label}</button>
        ))}
      </div>
      <button className="act" aria-label={t('touchcontrols.action')} onPointerDown={() => input.pressAct()} onContextMenu={(e) => e.preventDefault()}>A</button>
    </div>
  )
}
