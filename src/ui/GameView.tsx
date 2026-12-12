import { useEffect, useRef, useState } from 'react'
import { createInput } from '../core/input'
import type { Profile, SaveMeta, SaveStore, Slot } from '../core/save'
import { makeAtlas, T, TILE } from '../art/tiles'
import { drawPlayer } from '../art/player'
import { C } from '../art/palette'
import type { GameState } from '../game/state'
import { advanceClock, clockText, H, MAP, seasonOf, step, till, W } from '../game/world'
import { TouchControls } from './TouchControls'

const VW = 240, VH = 160 // logical pixels

export function GameView({ profile, initial, store, onExit }: { profile: Profile; initial: GameState; store: SaveStore; onExit: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const [state] = useState(() => ({ current: structuredClone(initial) }))
  const [input] = useState(createInput)
  const menuOpen = useRef(false)
  const [menu, setMenu] = useState(false)
  const [hud, setHud] = useState({ day: 1, time: '06:00', season: 'Spring', gold: 0 })
  const [toast, setToast] = useState('')
  const [saves, setSaves] = useState<SaveMeta[]>([])

  const say = (m: string) => { setToast(m); window.setTimeout(() => setToast((t) => (t === m ? '' : t)), 1800) }
  const save = async (slot: Slot) => {
    try { await store.save(profile.id, slot, state.current); say(slot === 'auto' ? 'Autosaved' : `Saved to slot ${slot.slice(-1)}`) }
    catch { say('Could not save (storage full?)') }
    setSaves(await store.listSaves(profile.id))
  }
  const toggleMenu = (open: boolean) => { menuOpen.current = open; setMenu(open); if (open) void store.listSaves(profile.id).then(setSaves) }

  useEffect(() => {
    const cv = canvas.current!, g = cv.getContext('2d')!, atlas = makeAtlas()
    g.imageSmoothingEnabled = false
    const fit = () => {
      const r = wrap.current!.getBoundingClientRect()
      const s = Math.max(1, Math.floor(Math.min(r.width / VW, r.height / VH) * 4) / 4)
      cv.style.width = `${VW * s}px`; cv.style.height = `${VH * s}px`
    }
    input.attach()
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(wrap.current!)

    let raf = 0, last = performance.now(), walk = 0, hudT = 0, autoT = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const s = state.current
      if (input.takeMenu()) toggleMenu(!menuOpen.current)
      if (!menuOpen.current) {
        const d = input.dir()
        if (step(s, d.x, d.y, dt)) walk += dt * 8
        if (input.takeAct() && !till(s)) say('Nothing to do here')
        if (advanceClock(s, dt)) void save('auto')
        autoT += dt
        if (autoT > 60) { autoT = 0; void save('auto') }
      } else input.takeAct()
      const camX = Math.max(0, Math.min(W * TILE - VW, Math.round(s.player.x - VW / 2)))
      const camY = Math.max(0, Math.min(H * TILE - VH, Math.round(s.player.y - VH / 2 - 8)))
      g.fillStyle = C.grassA
      g.fillRect(0, 0, VW, VH)
      for (let ty = Math.floor(camY / TILE); ty <= Math.floor((camY + VH) / TILE); ty++)
        for (let tx = Math.floor(camX / TILE); tx <= Math.floor((camX + VW) / TILE); tx++) {
          if (tx < 0 || ty < 0 || tx >= W || ty >= H) continue
          g.drawImage(atlas, MAP[ty][tx] * TILE, 0, TILE, TILE, tx * TILE - camX, ty * TILE - camY, TILE, TILE)
        }
      for (const k of s.tilled) {
        const [tx, ty] = k.split(',').map(Number)
        g.drawImage(atlas, T.SOIL * TILE, 0, TILE, TILE, tx * TILE - camX, ty * TILE - camY, TILE, TILE)
      }
      drawPlayer(g, s.player.x - camX, s.player.y - camY, s.player.facing, Math.floor(walk), s.appearance)
      hudT += dt
      if (hudT > 0.25) { hudT = 0; setHud({ day: s.day, time: clockText(s.minutes), season: seasonOf(s.day), gold: s.gold }) }
    }
    raf = requestAnimationFrame(frame)

    // Phones kill background tabs without warning: save whenever the page is hidden.
    const onHide = () => { if (document.visibilityState === 'hidden') void save('auto') }
    document.addEventListener('visibilitychange', onHide)
    addEventListener('pagehide', onHide)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); input.detach(); document.removeEventListener('visibilitychange', onHide); removeEventListener('pagehide', onHide) }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-time setup; refs hold the live state
  }, [])

  const quit = async () => { await save('auto'); onExit() }
  return (
    <div className="game">
      <header className="hud">
        <span>{profile.name}</span>
        <span>{hud.season} · Day {hud.day} · {hud.time}</span>
        <span>🪙 {hud.gold}</span>
        <button className="btn small" onClick={() => toggleMenu(true)} aria-label="Menu">☰</button>
      </header>
      <div className="stage" ref={wrap}><canvas ref={canvas} width={VW} height={VH} aria-label="Farm" /></div>
      <TouchControls input={input} />
      {toast && <div className="toast" role="status">{toast}</div>}
      {menu && (
        <div className="overlay" role="dialog" aria-label="Game menu">
          <div className="panel">
            <h2>Paused</h2>
            {(['manual1', 'manual2', 'manual3'] as Slot[]).map((slot) => {
              const m = saves.find((x) => x.slot === slot)
              return <button key={slot} className="btn" onClick={() => void save(slot)}>Save to slot {slot.slice(-1)} <small>{m ? `Day ${m.day} · 🪙${m.gold}` : 'empty'}</small></button>
            })}
            <button className="btn primary" onClick={() => toggleMenu(false)}>Resume</button>
            <button className="btn" onClick={() => void quit()}>Save &amp; quit to title</button>
          </div>
        </div>
      )}
    </div>
  )
}
