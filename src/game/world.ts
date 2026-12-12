import { T, TILE } from './tileTypes'
import type { Facing, GameState } from './state'
import { FRUIT_TREES } from '../data/items'

export const W = 64
export const H = 48
export { TILE }
export const SPEED = 56 // px/s
export const DAY_MINUTES = 16 * 60 // 06:00 -> 22:00
const MINUTES_PER_SECOND = DAY_MINUTES / 300 // 5 real minutes per day
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'] as const
export const FIELD = { x0: 12, y0: 18, x1: 23, y1: 27 } // tillable rectangle (inside the fence)

/** Deterministic hash in [0,1) (same idea as art/pixel.hash, which needs a DOM). */
function rnd(x: number, y: number, s = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
const STREET = 14, RIVER_X = 43

function build(): number[][] {
  const m = Array.from({ length: H }, () => Array<number>(W).fill(T.GRASS))
  const put = (x: number, y: number, t: number) => { if (m[y]?.[x] !== undefined) m[y][x] = t }
  const keep = new Set<string>() // tiles scenery must leave open
  const reserve = (x: number, y: number, r = 1) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) keep.add(`${x + i},${y + j}`) }
  // house (x3..6, y2..4) with a door facing the path
  for (let x = 3; x <= 6; x++) { m[2][x] = T.ROOF; m[3][x] = T.ROOF; m[4][x] = T.WALL }
  m[4][4] = T.DOOR
  for (let y = 1; y <= 5; y++) for (let x = 2; x <= 7; x++) keep.add(`${x},${y}`)
  // pond in the north-east and a river winding south from it
  for (let y = 4; y <= 12; y++) for (let x = 34; x <= 46; x++) if (((x - 40) / 5.5) ** 2 + ((y - 8) / 3.5) ** 2 <= 1) m[y][x] = T.WATER
  for (let y = 11; y < H; y++) { const cx = Math.round(RIVER_X + 1.5 * Math.sin(y / 5)); for (let x = cx - 1; x <= cx + 1; x++) m[y][x] = T.WATER }
  // paths: house door -> village street (with a bridge over the river) -> field gate and shrine steps
  for (let y = 5; y <= STREET; y++) m[y][4] = T.PATH
  for (let x = 4; x <= 58; x++) m[STREET][x] = m[STREET][x] === T.WATER ? T.BRIDGE : T.PATH
  for (let y = STREET + 1; y <= FIELD.y0 - 1; y++) m[y][17] = T.PATH
  for (let y = 9; y < STREET; y++) m[y][54] = T.PATH
  // field fence with a gate at (17, FIELD.y0 - 1)
  for (let x = FIELD.x0 - 1; x <= FIELD.x1 + 1; x++) { m[FIELD.y0 - 1][x] = T.FENCE; m[FIELD.y1 + 1][x] = T.FENCE }
  for (let y = FIELD.y0 - 1; y <= FIELD.y1 + 1; y++) { m[y][FIELD.x0 - 1] = T.FENCE; m[y][FIELD.x1 + 1] = T.FENCE }
  m[FIELD.y0 - 1][17] = T.PATH
  // stations along the farmyard, the shop by the street and the shrine across the river
  put(7, 9, T.BOX); put(10, 9, T.KITCHEN); put(14, 9, T.FLOWERS); put(20, 13, T.STALL); put(54, 8, T.SHRINE)
  for (const [x, y] of [[7, 9], [10, 9], [14, 9], [20, 13], [54, 8]]) reserve(x, y, 2)
  // orchard trees (persimmon + mikan are T.TREE, ume is a blossom)
  for (const f of FRUIT_TREES) { put(f.x, f.y, f.id === 'ume' ? T.BLOSSOM : T.TREE); reserve(f.x, f.y, 1) }
  // scenery: forest border and patches, then sparse meadow trees, bushes and rocks
  const open = (x: number, y: number) => m[y][x] === T.GRASS && !keep.has(`${x},${y}`) && !(x >= FIELD.x0 - 2 && x <= FIELD.x1 + 2 && y >= FIELD.y0 - 2 && y <= FIELD.y1 + 2)
  const nearSolid = (x: number, y: number) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = m[y + j]?.[x + i]; if (k !== undefined && k !== T.GRASS && k !== T.TREE && k !== T.BUSH && k !== T.ROCK && k !== T.BLOSSOM) return true } return false }
  const patch = (x: number, y: number) => (x < 2 || y < 2 || x >= W - 2 || y >= H - 2 ? 1 : x < 8 || y < 6 || x >= W - 6 || y >= H - 6 ? 0.55 : (x < 12 && y > 30) || (x > 47 && y > 32) || (x > 12 && x < 31 && y < 7) || (x > 55 && y > 15) ? 0.5 : 0.02)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!open(x, y) && !(patch(x, y) === 1 && m[y][x] === T.GRASS)) continue
    if (patch(x, y) < 1 && nearSolid(x, y)) continue
    const r = rnd(x, y, 5)
    if (r < patch(x, y)) m[y][x] = T.TREE
    else if (patch(x, y) < 0.1) { const q = rnd(x, y, 9); m[y][x] = q < 0.02 ? T.BUSH : q < 0.028 ? T.ROCK : q < 0.031 ? T.BLOSSOM : T.GRASS }
  }
  return m
}
export const MAP = build()
const SOLID = new Set<number>([T.WATER, T.TREE, T.BLOSSOM, T.FENCE, T.WALL, T.ROOF, T.DOOR, T.STALL, T.BOX, T.KITCHEN, T.FLOWERS, T.SHRINE, T.BUSH, T.ROCK])
export type Station = 'shop' | 'box' | 'kitchen' | 'flowers' | 'shrine' | 'bed'
export const STATIONS: Record<string, Station> = { '20,13': 'shop', '7,9': 'box', '10,9': 'kitchen', '14,9': 'flowers', '54,8': 'shrine', '4,4': 'bed' }
export const treeAt = (tx: number, ty: number) => FRUIT_TREES.find((t) => t.x === tx && t.y === ty)

export const isSolid = (tx: number, ty: number) => tx < 0 || ty < 0 || tx >= W || ty >= H || SOLID.has(MAP[ty][tx])
const blocked = (x: number, y: number) => {
  // feet hitbox: 10 wide, 6 tall
  for (const [cx, cy] of [[x - 5, y - 6], [x + 4, y - 6], [x - 5, y - 1], [x + 4, y - 1]])
    if (isSolid(Math.floor(cx / TILE), Math.floor(cy / TILE))) return true
  return false
}

/** Moves along each axis separately so the player slides along walls. Returns true if moved. */
export function step(s: GameState, dx: number, dy: number, dt: number, speed = 1): boolean {
  if (!dx && !dy) return false
  const len = Math.hypot(dx, dy), vx = (dx / len) * SPEED * speed * dt, vy = (dy / len) * SPEED * speed * dt
  const p = s.player
  if (Math.abs(dx) >= Math.abs(dy)) p.facing = (dx < 0 ? 1 : 2) as Facing; else p.facing = (dy < 0 ? 3 : 0) as Facing
  let moved = false
  if (vx && !blocked(p.x + vx, p.y)) { p.x += vx; moved = true }
  if (vy && !blocked(p.x, p.y + vy)) { p.y += vy; moved = true }
  return moved
}

export function facingTile(s: GameState): [number, number] {
  const tx = Math.floor(s.player.x / TILE), ty = Math.floor((s.player.y - 3) / TILE)
  const d = [[0, 1], [-1, 0], [1, 0], [0, -1]][s.player.facing]
  return [tx + d[0], ty + d[1]]
}

export const inField = (tx: number, ty: number) => tx >= FIELD.x0 && tx <= FIELD.x1 && ty >= FIELD.y0 && ty <= FIELD.y1

/** Advances the clock; returns true at 22:00 (the caller runs endDay, which starts the next day). */
export function advanceClock(s: GameState, dt: number): boolean {
  s.minutes = Math.min(DAY_MINUTES, s.minutes + dt * MINUTES_PER_SECOND)
  return s.minutes >= DAY_MINUTES
}

export const seasonIndex = (day: number) => Math.floor(((day - 1) % 28) / 7)
export const seasonOf = (day: number) => SEASONS[seasonIndex(day)]
export const clockText = (minutes: number) => {
  const m = 6 * 60 + Math.floor(minutes / 10) * 10
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
