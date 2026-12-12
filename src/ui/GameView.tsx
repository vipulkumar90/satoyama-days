import { getLang, setLang, t } from '../i18n'
import { useEffect, useRef, useState } from 'react'
import { createInput } from '../core/input'
import { isMuted, setMuted, sfx } from '../core/sfx'
import { startMusic, stopMusic } from '../core/music'
import type { Profile, SaveMeta, SaveStore, Slot } from '../core/save'
import { TILE } from '../game/tileTypes'
import { autoMask } from '../art/autotile'
import { buildGround } from '../art/ground'
import { canopy, FRUIT_SPOTS, getScene } from '../art/objects'
import { applyLight } from '../art/lighting'
import { drawSpecks, makeSpecks } from '../art/particles'
import { ellipse, outlined } from '../art/pixel'
import { drawPlayer } from '../art/player'
import { drawCrop } from '../art/crops'
import { cropDef, FRUIT_TREES } from '../data/items'
import type { GameState } from '../game/state'
import { drawAnimal } from '../art/animals'
import { petFacing, spawnWild, updatePets } from '../game/pets'
import { PetsPanel, Taming } from './Pets'
import { FlowerStand, Kitchen } from './Craft'
import { Guide, Intro, Shrine } from './Story'
import { advanceClock, clockText, H, seasonIndex, seasonOf, step, W } from '../game/world'
import { endDay, interact, seedSlots } from '../game/farm'
import { Hotbar } from './Hotbar'
import { Ico } from './Ico'
import { Minimap } from './Minimap'
import { previewAction } from '../game/preview'
import { TouchControls } from './TouchControls'
import { Bag, Modal, ShipBox, Shop, SleepPrompt } from './Panels'

// Logical view size is chosen from the screen (see fit()): phones get a taller, closer view; big screens see more of the map.
const SEASON_ICON: Record<string, string> = { Spring: '🌸', Summer: '🌻', Autumn: '🍁', Winter: '❄️' }
/** Corner brackets around the tile the action button will use. */
const ACT_COLOR: Record<string, string> = { shop: '#fdbe53', box: '#fdbe53', kitchen: '#fdbe53', flowers: '#fdbe53', shrine: '#fdbe53', sleep: '#fdbe53', growing: '#8b9bb4', unripe: '#8b9bb4', needSeed: '#8b9bb4' }
function bracket(g: CanvasRenderingContext2D, x: number, y: number, color: string) {
  const L = 4 // arm length
  for (const [fill, o] of [['#3f2631', 1], [color, 0]] as const) {
    g.fillStyle = fill
    for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + 16, y, -1, 1], [x, y + 16, 1, -1], [x + 16, y + 16, -1, -1]] as const) {
      g.fillRect((dx > 0 ? cx : cx - L) - o, (dy > 0 ? cy : cy - 1) - o, L + 2 * o, 1 + 2 * o) // horizontal arm
      g.fillRect((dx > 0 ? cx : cx - 1) - o, (dy > 0 ? cy : cy - L) - o, 1 + 2 * o, L + 2 * o) // vertical arm
    }
  }
}
type PanelId = null | 'menu' | 'bag' | 'shop' | 'box' | 'sleep' | 'kitchen' | 'flowers' | 'shrine' | 'taming' | 'pets' | 'intro' | 'guide'

export function GameView({ profile, initial, store, onExit }: { profile: Profile; initial: GameState; store: SaveStore; onExit: () => void }) {
  const view = useRef({ w: 240, h: 160, k: 2, camX: 0, camY: 0 }).current
  const canvas = useRef<HTMLCanvasElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const [s] = useState(() => { const g = structuredClone(initial); if (!g.wild.length) spawnWild(g); return g })
  const [wildId, setWildId] = useState('')
  const [muted, setMutedState] = useState(isMuted)
  const [input] = useState(createInput)
  const panelRef = useRef<PanelId>(null)
  const [panel, setPanelState] = useState<PanelId>(null)
  const [hud, setHud] = useState({ day: 1, time: '06:00', season: 'Spring', gold: 0, seed: '' })
  const [toast, setToast] = useState('')
  const [promptId, setPromptId] = useState('')
  const promptRef = useRef('')
  const [coarse] = useState(() => matchMedia('(pointer: coarse)').matches)
  const [saves, setSaves] = useState<SaveMeta[]>([])
  const [, setTick] = useState(0)
  useEffect(() => { startMusic(hud.season); return stopMusic }, [hud.season])
  useEffect(() => { if (!s.flags.intro) { s.flags.intro = 1; setPanel('intro') } }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const setPanel = (p: PanelId) => { panelRef.current = p; setPanelState(p); if (p === 'menu') void store.listSaves(profile.id).then(setSaves) }
  const say = (m: string) => { /Harvest|Picked|Tied|Made|Cooked|\+🪙|arrives|収穫しました|取りました！|ができました|が入ります/.test(m) ? sfx.coin() : /trusts|pet |munch|now |仲よくなったよ|をなでました|もぐもぐ食べました/i.test(m) ? sfx.love() : /Not|Nothing|does not|have|already|Pick|何もできません|種を選びましょう|今の季節には育ちません|ごきげんです|食べ物がありません|お金が足りません/.test(m) ? sfx.nope() : sfx.ok(); setToast(m); window.setTimeout(() => setToast((t) => (t === m ? '' : t)), 2400) }
  const refreshHud = () => setHud({ day: s.day, time: clockText(s.minutes), season: seasonOf(s.day), gold: s.gold, seed: s.seed ? (cropDef(s.seed)?.icon ?? '') : '' })
  const bump = () => { refreshHud(); setTick((t) => t + 1) }
  const save = async (slot: Slot, quiet = false) => {
    try { await store.save(profile.id, slot, s); if (!quiet) say(slot === 'auto' ? t('gameview.autosaved') : t('gameview.saved', { slot: slot.slice(-1) })) }
    catch { say(t('gameview.saveError')) }
    setSaves(await store.listSaves(profile.id))
  }
  const night = (why: string) => {
    const r = endDay(s)
    spawnWild(s)
    const bits = [why, t('gameview.newDay', { day: s.day, season: t(`season.${seasonOf(s.day)}`) }), r.earned ? t('gameview.earned', { gold: r.earned }) : '', ...r.gifts, r.helped ? t('gameview.helped', { count: r.helped }) : '']
    say(bits.filter(Boolean).join(' '))
    void save('auto', true)
    refreshHud()
  }

  useEffect(() => {
    const cv = canvas.current!, g = cv.getContext('2d')!, specks = makeSpecks(), grounds = new Map<string, HTMLCanvasElement>()
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    g.imageSmoothingEnabled = false
    input.attach()
    const fit = () => {
      const el = wrap.current!, pad = parseFloat(getComputedStyle(el).paddingBottom) || 0
      const aw = el.clientWidth, ah = el.clientHeight - pad
      const k = Math.max(2, Math.min(4, Math.floor((aw / 180) * 4) / 4))
      view.k = k
      view.w = Math.max(64, Math.floor(aw / k)); view.h = Math.max(64, Math.floor(ah / k))
      cv.width = view.w; cv.height = view.h // resizing resets context state
      g.imageSmoothingEnabled = false
      cv.style.width = `${view.w * k}px`; cv.style.height = `${view.h * k}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(wrap.current!)
    refreshHud()

    let raf = 0, last = performance.now(), walk = 0, hudT = 0, autoT = 0
    const cam = { x: 0, y: 0, init: false }
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (input.takeMenu()) setPanel(panelRef.current ? null : 'menu')
      if (input.takeBag()) setPanel(panelRef.current === 'bag' ? null : panelRef.current ? panelRef.current : 'bag')
      const sl = input.takeSlot()
      if (sl && !panelRef.current) { const pick = seedSlots(s)[sl - 1]; if (pick) { s.seed = pick.c.id; bump() } }
      if (!panelRef.current) {
        let d = input.dir()
        const tg = input.target()
        if (d.x || d.y) input.clearTarget()
        else if (tg) { const ex = tg.x - s.player.x, ey = tg.y - s.player.y; if (Math.hypot(ex, ey) < 2) input.clearTarget(); else d = { x: ex, y: ey } }
        updatePets(s, dt)
        const run = input.running()
        if (step(s, d.x, d.y, dt, run ? 1.6 : 1)) walk += dt * (run ? 11 : 8)
        else if (tg) input.clearTarget() // blocked: give up on the tapped spot
        if (input.takeAct()) {
          const a = interact(s)
          if (a.msg) say(a.msg)
          if (a.wildId) setWildId(a.wildId)
          if (a.open) setPanel(a.open)
          refreshHud()
        }
        if (advanceClock(s, dt)) night(t('gameview.sleepy'))
        autoT += dt
        if (autoT > 60) { autoT = 0; void save('auto', true) }
      } else input.takeAct()

      const VW = view.w, VH = view.h
      const follow = (p: number, world: number, v: number) => (world <= v ? Math.round(-(v - world) / 2) : Math.max(0, Math.min(world - v, Math.round(p - v / 2))))
      const goalX = follow(s.player.x, W * TILE, VW), goalY = follow(s.player.y - 8, H * TILE, VH)
      if (!cam.init || reduce) { cam.x = goalX; cam.y = goalY; cam.init = true } else { const a = 1 - Math.exp(-dt * 9); cam.x += (goalX - cam.x) * a; cam.y += (goalY - cam.y) * a }
      const camX = Math.round(cam.x), camY = Math.round(cam.y)
      view.camX = camX; view.camY = camY
      const season = seasonIndex(s.day), wf = reduce ? 0 : Math.floor(now / 700) % 2
      const gk = `${season}:${wf}`
      let ground = grounds.get(gk)
      if (!ground) { ground = buildGround(season, wf); grounds.set(gk, ground) }
      const scene = getScene(season)
      g.fillStyle = '#2f5a2c'
      g.fillRect(0, 0, VW, VH)
      g.drawImage(ground, camX, camY, VW, VH, 0, 0, VW, VH)
      const mins = (s.minutes)
      const vis = (x: number, y: number, w: number, h: number) => x + w > 0 && y + h > 0 && x < VW && y < VH
      for (const [k, soil] of Object.entries(s.soil)) {
        const [tx, ty] = k.split(',').map(Number)
        const dx = tx * TILE - camX, dy = ty * TILE - camY
        if (!vis(dx, dy, TILE, TILE)) continue
        g.drawImage(scene.soilTile(soil.watered, autoMask((ox, oy) => !s.soil[`${tx + ox},${ty + oy}`])), dx, dy)
      }
      type Ent = { y: number; draw: () => void }
      const ents: Ent[] = []
      for (const o of scene.objects) {
        const ox = o.x - camX, oy = o.y - camY
        if (!vis(ox, oy, o.sprite.width, o.sprite.height)) continue
        ents.push({ y: o.sortY - 0.5, draw: () => {
          g.drawImage(o.sprite, ox, oy)
          const ft = FRUIT_TREES.find((f) => f.x === o.tx && f.y === o.ty)
          if (ft && season === ft.season && s.day >= (s.trees[ft.id] ?? 0)) {
            const [cx, cy] = canopy(o)
            FRUIT_SPOTS.forEach(([fx, fy]) => { g.fillStyle = '#33241c'; g.fillRect(cx + fx - camX - 1, cy + fy - camY - 1, 5, 5); g.fillStyle = ft.color; g.fillRect(cx + fx - camX, cy + fy - camY, 3, 3); g.fillStyle = '#ffffffaa'; g.fillRect(cx + fx - camX, cy + fy - camY, 1, 1) })
          }
        } })
      }
      for (const [k, soil] of Object.entries(s.soil)) {
        const def = soil.crop && cropDef(soil.crop.id)
        if (!soil.crop || !def) continue
        const [tx, ty] = k.split(',').map(Number)
        const dx = tx * TILE - camX, dy = ty * TILE - camY
        if (!vis(dx, dy, TILE, TILE)) continue
        const age = soil.crop.age
        ents.push({ y: (ty + 1) * TILE - 1, draw: () => drawCrop(g, dx, dy, def, age) })
      }
      const shadow = (x: number, y: number, rx: number) => { g.globalAlpha = 0.28; ellipse(g, '#201208', Math.round(x), Math.round(y), rx, 2); g.globalAlpha = 1 }
      for (const w of s.wild) ents.push({ y: w.y, draw: () => { shadow(w.x - camX, w.y - camY, 6); drawAnimal(g, w.x - camX, w.y - camY, w.species, 2, Math.floor(now / 500)) } })
      for (const p of s.pets) ents.push({ y: p.y, draw: () => { shadow(p.x - camX, p.y - camY, 6); drawAnimal(g, p.x - camX, p.y - camY, p.species, petFacing(p, s), Math.floor(walk)) } })
      ents.push({ y: s.player.y, draw: () => { shadow(s.player.x - camX, s.player.y - camY, 6); outlined(g, s.player.x - camX, s.player.y - camY, (c, ax, ay) => drawPlayer(c, ax, ay, s.player.facing, Math.floor(walk), s.appearance)) } })
      ents.sort((a, b) => a.y - b.y)
      for (const e of ents) e.draw()
      const pv = panelRef.current ? null : previewAction(s)
      if ((pv?.id ?? '') !== promptRef.current) { promptRef.current = pv?.id ?? ''; setPromptId(promptRef.current) }
      if (pv && (reduce || Math.floor(now / 450) % 2 === 0)) bracket(g, pv.target[0] * TILE - camX, pv.target[1] * TILE - camY, ACT_COLOR[pv.id] ?? '#ffffff')
      drawSpecks(g, specks, VW, VH, dt, now, season, mins, reduce)
      applyLight(g, VW, VH, mins)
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
        <span className="who">{profile.name}</span>
        <span className="when"><span className="long">{t('gameview.day', { season: t(`season.${hud.season}`), day: hud.day })}</span><span className="short">{SEASON_ICON[hud.season]} {t('gameview.shortDay', { day: hud.day })}</span> · {hud.time}</span>
        <span className="gold"><Ico n="coin" /> {hud.gold}</span>
        <button className="btn small" onClick={() => setPanel('guide')} aria-label={t('guide')}><Ico n="book" size={20} /></button>
        <button className="btn small" onClick={() => setPanel('pets')} aria-label={t('gameview.animals')}><Ico n="paw" size={20} /></button>
        <button className="btn small" onClick={() => setPanel('bag')} aria-label={t('bag')} title={t('gameview.planting', { seed: hud.seed })}><Ico n="bag" size={20} /></button>
        <button className="btn small" onClick={() => setPanel('menu')} aria-label={t('gameview.menu')}><Ico n="gear" size={20} /></button>
      </header>
      <div className="stage" ref={wrap}><canvas ref={canvas} aria-label={t('gameview.farm')} onPointerDown={(e) => { if (panelRef.current) return; const r = e.currentTarget.getBoundingClientRect(); input.setTarget(view.camX + (e.clientX - r.left) / view.k, view.camY + (e.clientY - r.top) / view.k) }} /></div>
      <Minimap s={s} />
      <Hotbar s={s} bump={bump} />
      {promptId && !panel && <div className="prompt" role="status"><kbd>{coarse ? 'A' : 'E'}</kbd> {t(`prompt.${promptId}`)}</div>}
      <TouchControls input={input} />
      {toast && <div className="toast" role="status">{toast}</div>}
      {panel === 'bag' && <Bag {...P} />}
      {panel === 'pets' && <PetsPanel {...P} />}
      {panel === 'taming' && <Taming {...P} wildId={wildId} />}
      {panel === 'shop' && <Shop {...P} />}
      {panel === 'box' && <ShipBox {...P} />}
      {panel === 'sleep' && <SleepPrompt onClose={close} onYes={() => { close(); night(t('gameview.goodNight')) }} />}
      {panel === 'kitchen' && <Kitchen {...P} />}
      {panel === 'flowers' && <FlowerStand {...P} />}
      {panel === 'intro' && <Intro onClose={close} />}
      {panel === 'guide' && <Guide s={s} onClose={close} />}
      {panel === 'shrine' && <Shrine {...P} />}
      {panel === 'menu' && (
        <Modal title={t('gameview.paused')} onClose={close}>
          {(['manual1', 'manual2', 'manual3'] as Slot[]).map((slot) => {
            const m = saves.find((x) => x.slot === slot)
            return <button key={slot} className="btn" onClick={() => void save(slot)}>{t('gameview.saveSlot', { slot: slot.slice(-1) })} <small>{m ? t('saveDetails', { day: m.day, gold: m.gold }) : t('gameview.emptySlot')}</small></button>
          })}
          <button className="btn" aria-pressed={muted} onClick={() => { setMuted(!muted); setMutedState(!muted) }}>{muted ? t('gameview.soundOff') : t('gameview.soundOn')}</button>
          <button className="btn small" onClick={() => setLang(getLang() === 'en' ? 'ja' : 'en')}>{t('language')}</button>
          <button className="btn primary" onClick={close}>{t('gameview.resume')}</button>
          <button className="btn" onClick={() => void quit()}>{t('gameview.quit')}</button>
        </Modal>
      )}
    </div>
  )
}
