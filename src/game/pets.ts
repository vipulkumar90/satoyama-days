import { SPECIES } from '../data/pets'
import type { GameState, Pet } from './state'
import { isSolid, TILE, H, W, inField, MAP } from './world'
import { T } from './tileTypes'

const WILD_IDS = SPECIES.filter((s) => !s.adoptable).map((s) => s.id)
const walkable = (x: number, y: number) => !isSolid(Math.floor(x / TILE), Math.floor((y - 2) / TILE))
const dirs = new Map<string, { dx: number; dy: number; t: number }>()

/** Behaviour by affection phase: 0 wanders loosely, 1 stays close, 2+ follows the player. */
export function updatePets(s: GameState, dt: number, rand: () => number = Math.random) {
  for (const p of s.pets) {
    const dx = s.player.x - p.x, dy = s.player.y - p.y, d = Math.hypot(dx, dy)
    let mx = 0, my = 0
    const speed = 46
    if (p.phase >= 2 ? d > 22 : p.phase === 1 ? d > 48 : d > 130) { mx = dx / d; my = dy / d }
    else if (p.phase < 2) {
      const w = dirs.get(p.id) ?? { dx: 0, dy: 0, t: 0 }
      w.t -= dt
      if (w.t <= 0) { const a = rand() * Math.PI * 2, go = rand() < 0.55; w.dx = go ? Math.cos(a) * 0.4 : 0; w.dy = go ? Math.sin(a) * 0.4 : 0; w.t = 0.8 + rand() * 1.5 }
      dirs.set(p.id, w); mx = w.dx; my = w.dy
    }
    if (mx && walkable(p.x + mx * speed * dt, p.y)) p.x += mx * speed * dt
    if (my && walkable(p.x, p.y + my * speed * dt)) p.y += my * speed * dt
  }
}
export const petFacing = (p: Pet, s: GameState) => (s.player.x < p.x ? 1 : 2)

/** Spawns 2-3 wild animals on open grass 3-22 tiles from the player, away from the farm field and paths. Replaces yesterday's. */
export function spawnWild(s: GameState, rand: () => number = Math.random) {
  s.wild = []
  const n = 2 + Math.floor(rand() * 2)
  for (let tries = 0; s.wild.length < n && tries < 200; tries++) {
    const tx = 1 + Math.floor(rand() * (W - 2)), ty = 1 + Math.floor(rand() * (H - 2))
    const tile = MAP[ty][tx]
    if (isSolid(tx, ty) || inField(tx, ty) || tile === T.PATH || (d => d < 48 || d > 22 * TILE)(Math.hypot(tx * TILE - s.player.x, ty * TILE - s.player.y))) continue
    const id = WILD_IDS[Math.floor(rand() * WILD_IDS.length)]
    s.wild.push({ id: `w${s.day}-${s.wild.length}`, species: id, x: tx * TILE + 8, y: ty * TILE + 14 })
  }
}
