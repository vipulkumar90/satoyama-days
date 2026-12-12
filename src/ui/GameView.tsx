import { useEffect, useRef, useState } from 'react'
import { createInput } from '../core/input'
import type { Profile, SaveMeta, SaveStore, Slot } from '../core/save'
import { makeAtlas, T, TILE } from '../art/tiles'
import { drawPlayer } from '../art/player'
import { drawCrop, FRUIT_DOT } from '../art/crops'
import { C } from '../art/palette'
import { cropDef, FRUIT_TREES } from '../data/items'
import type { GameState } from '../game/state'
import { drawAnimal } from '../art/animals'
import { petFacing, spawnWild, updatePets } from '../game/pets'
import { PetsPanel, Taming } from './Pets'
import { FlowerStand, Kitchen } from './Craft'
import { Guide, Intro, Shrine } from './Story'
import { advanceClock, clockText, H, MAP, seasonIndex, seasonOf, step, W } from '../game/world'
import { endDay, interact } from '../game/farm'
import { TouchControls } from './TouchControls'
import { Bag, Modal, ShipBox, Shop, SleepPrompt } from './Panels'

const VW = 240, VH = 160 // logical pixels
type PanelId = null | 'menu' | 'bag' | 'shop' | 'box' | 'sleep' | 'kitchen' | 'flowers' | 'shrine' | 'taming' | 'pets' | 'intro' | 'guide'

export function GameView({ profile, initial, store, onExit }: { profile: Profile; initial: GameState; store: SaveStore; onExit: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const [s] = useState(() => { const g = structuredClone(initial); if (!g.wild.length) spawnWild(g); return g })
  const [wildId, setWildId] = useState('')
  const [input] = useState(createInput)
  const panelRef = useRef<PanelId>(null)
  const [panel, setPanelState] = useState<PanelId>(null)
  const [hud, setHud] = useState({ day: 1, time: '06:00', season: 'Spring', gold: 0, seed: '' })
  const [toast, setToast] = useState('')
  const [saves, setSaves] = useState<SaveMeta[]>([])
  const [, setTick] = useState(0)
  useEffect(() => { if (!s.flags.intro) { s.flags.intro = 1; setPanel('intro') } }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const setPanel = (p: PanelId) => { panelRef.current = p; setPanelState(p); if (p === 'menu') void store.listSaves(profile.id).then(setSaves) }
  const say = (m: string) => { setToast(m); window.setTimeout(() => setToast((t) => (t === m ? '' : t)), 2400) }
  const refreshHud = () => setHud({ day: s.day, time: clockText(s.minutes), season: seasonOf(s.day), gold: s.gold, seed: s.seed ? (cropDef(s.seed)?.icon ?? '') : '' })
  const bump = () => { refreshHud(); setTick((t) => t + 1) }
  const save = async (slot: Slot, quiet = false) => {
    try { await store.save(profile.id, slot, s); if (!quiet) say(slot === 'auto' ? 'Autosaved' : `Saved to slot ${slot.slice(-1)}`) }
    catch { say('Could not save (storage full?)') }
    setSaves(await store.listSaves(profile.id))
  }
  const night = (why: string) => {
    const r = endDay(s)
    spawnWild(s)
    const bits = [why, `Day ${s.day}, ${seasonOf(s.day)}.`, r.earned ? `🪙 ${r.earned} from the box.` : '', ...r.gifts, r.helped ? `Helpers watered ${r.helped} plots.` : '']
    say(bits.filter(Boolean).join(' '))
    void save('auto', true)
    refreshHud()
  }

  useEffect(() => {
    const cv = canvas.current!, g = cv.getContext('2d')!, atlas = makeAtlas()
    g.imageSmoothingEnabled = false
    input.attach()
    const fit = () => {
      const r = wrap.current!.getBoundingClientRect()
      const k = Math.max(1, Math.floor(Math.min(r.width / VW, r.height / VH) * 4) / 4)
      cv.style.width = `${VW * k}px`; cv.style.height = `${VH * k}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(wrap.current!)
    refreshHud()

    let raf = 0, last = performance.now(), walk = 0, hudT = 0, autoT = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (input.takeMenu()) setPanel(panelRef.current ? null : 'menu')
      if (input.takeBag()) setPanel(panelRef.current === 'bag' ? null : panelRef.current ? panelRef.current : 'bag')
      if (!panelRef.current) {
        const d = input.dir()
        updatePets(s, dt)
        if (step(s, d.x, d.y, dt)) walk += dt * 8
        if (input.takeAct()) {
          const a = interact(s)
          if (a.msg) say(a.msg)
          if (a.wildId) setWildId(a.wildId)
          if (a.open) setPanel(a.open)
          refreshHud()
        }
        if (advanceClock(s, dt)) night('You were so sleepy…')
        autoT += dt
        if (autoT > 60) { autoT = 0; void save('auto', true) }
      } else input.takeAct()

      const camX = Math.max(0, Math.min(W * TILE - VW, Math.round(s.player.x - VW / 2)))
      const camY = Math.max(0, Math.min(H * TILE - VH, Math.round(s.player.y - VH / 2 - 8)))
      g.fillStyle = C.grassA
      g.fillRect(0, 0, VW, VH)
      const x0 = Math.floor(camX / TILE), x1 = Math.floor((camX + VW) / TILE), y0 = Math.floor(camY / TILE), y1 = Math.floor((camY + VH) / TILE)
      for (let ty = y0; ty <= y1; ty++)
        for (let tx = x0; tx <= x1; tx++) {
          if (tx < 0 || ty < 0 || tx >= W || ty >= H) continue
          g.drawImage(atlas, MAP[ty][tx] * TILE, 0, TILE, TILE, tx * TILE - camX, ty * TILE - camY, TILE, TILE)
        }
      for (const [k, soil] of Object.entries(s.soil)) {
        const [tx, ty] = k.split(',').map(Number)
        const dx = tx * TILE - camX, dy = ty * TILE - camY
        if (dx < -TILE || dy < -TILE || dx > VW || dy > VH) continue
        g.drawImage(atlas, T.SOIL * TILE, 0, TILE, TILE, dx, dy, TILE, TILE)
        if (soil.watered) g.drawImage(atlas, T.WET * TILE, 0, TILE, TILE, dx, dy, TILE, TILE)
        const def = soil.crop && cropDef(soil.crop.id)
        if (soil.crop && def) drawCrop(g, dx, dy, def, soil.crop.age)
      }
      for (const t of FRUIT_TREES)
        if (seasonIndex(s.day) === t.season && s.day >= (s.trees[t.id] ?? 0)) FRUIT_DOT(g, t.x * TILE - camX, t.y * TILE - camY, t.color)
      const ents = [
        ...s.wild.map((w) => ({ y: w.y, draw: () => drawAnimal(g, w.x - camX, w.y - camY, w.species, 2, Math.floor(now / 500)) })),
        ...s.pets.map((p) => ({ y: p.y, draw: () => drawAnimal(g, p.x - camX, p.y - camY, p.species, petFacing(p, s), Math.floor(walk)) })),
        { y: s.player.y, draw: () => drawPlayer(g, s.player.x - camX, s.player.y - camY, s.player.facing, Math.floor(walk), s.appearance) },
      ].sort((a, b) => a.y - b.y)
      for (const e of ents) e.draw()
      hudT += dt
      if (hudT > 0.25) { hudT = 0; refreshHud() }
    }
    raf = requestAnimationFrame(frame)

    // Phones kill background tabs without warning: save whenever the page is hidden.
    const onHide = () => { if (document.visibilityState === 'hidden') void save('auto', true) }
    document.addEventListener('visibilitychange', onHide)
    addEventListener('pagehide', onHide)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); input.detach(); document.removeEventListener('visibilitychange', onHide); removeEventListener('pagehide', onHide) }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-time setup; the state object `s` is mutated in place
  }, [])

  const quit = async () => { await save('auto', true); onExit() }
  const close = () => setPanel(null)
  const P = { s, onClose: close, say, bump }
  return (
    <div className="game">
      <header className="hud">
        <span>{profile.name}</span>
        <span>{hud.season} · Day {hud.day} · {hud.time}</span>
        <span>🪙 {hud.gold}</span>
        <button className="btn small" onClick={() => setPanel('guide')} aria-label="Guide">📖</button>
        <button className="btn small" onClick={() => setPanel('pets')} aria-label="Animals">🐾</button>
        <button className="btn small" onClick={() => setPanel('bag')} aria-label="Bag">🎒{hud.seed}</button>
        <button className="btn small" onClick={() => setPanel('menu')} aria-label="Menu">☰</button>
      </header>
      <div className="stage" ref={wrap}><canvas ref={canvas} width={VW} height={VH} aria-label="Farm" /></div>
      <TouchControls input={input} />
      {toast && <div className="toast" role="status">{toast}</div>}
      {panel === 'bag' && <Bag {...P} />}
      {panel === 'pets' && <PetsPanel {...P} />}
      {panel === 'taming' && <Taming {...P} wildId={wildId} />}
      {panel === 'shop' && <Shop {...P} />}
      {panel === 'box' && <ShipBox {...P} />}
      {panel === 'sleep' && <SleepPrompt onClose={close} onYes={() => { close(); night('Good night. 😴') }} />}
      {panel === 'kitchen' && <Kitchen {...P} />}
      {panel === 'flowers' && <FlowerStand {...P} />}
      {panel === 'intro' && <Intro onClose={close} />}
      {panel === 'guide' && <Guide s={s} onClose={close} />}
      {panel === 'shrine' && <Shrine {...P} />}
      {panel === 'menu' && (
        <Modal title="Paused" onClose={close}>
          {(['manual1', 'manual2', 'manual3'] as Slot[]).map((slot) => {
            const m = saves.find((x) => x.slot === slot)
            return <button key={slot} className="btn" onClick={() => void save(slot)}>Save to slot {slot.slice(-1)} <small>{m ? `Day ${m.day} · 🪙${m.gold}` : 'empty'}</small></button>
          })}
          <button className="btn primary" onClick={close}>Resume</button>
          <button className="btn" onClick={() => void quit()}>Save &amp; quit to title</button>
        </Modal>
      )}
    </div>
  )
}
