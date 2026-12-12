import { T, TILE } from './tileTypes'
import type { Facing, GameState } from './state'
import { FRUIT_TREES } from '../data/items'

export const W = 30
export const H = 22
export { TILE }
export const SPEED = 56 // px/s
export const DAY_MINUTES = 16 * 60 // 06:00 -> 22:00
const MINUTES_PER_SECOND = DAY_MINUTES / 300 // 5 real minutes per day
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'] as const
export const FIELD = { x0: 9, y0: 13, x1: 18, y1: 18 } // tillable rectangle (inside the fence)

function build(): number[][] {
  const m = Array.from({ length: H }, () => Array<number>(W).fill(T.GRASS))
  const put = (x: number, y: number, t: number) => { if (m[y]?.[x] !== undefined) m[y][x] = t }
  // two-tile forest border
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) m[y][x] = T.TREE
  // house (x3..6, y2..4) with a door facing the path
  for (let x = 3; x <= 6; x++) { m[2][x] = T.ROOF; m[3][x] = T.ROOF; m[4][x] = T.WALL }
  m[4][4] = T.DOOR
  // paths: down from the door, east along the village street, to the shrine, and to the field gate
  for (let y = 5; y <= 10; y++) m[y][4] = T.PATH
  for (let x = 4; x <= 27; x++) m[10][x] = T.PATH
  for (let y = 9; y <= 9; y++) put(24, y, T.PATH)
  for (let y = 11; y <= 12; y++) m[y][13] = T.PATH
  // pond
  for (let y = 1; y < 8; y++) for (let x = 19; x < 29; x++) if (((x - 24) / 3.7) ** 2 + ((y - 4) / 2.4) ** 2 <= 1) m[y][x] = T.WATER
  // field fence
  for (let x = 8; x <= 19; x++) { m[12][x] = T.FENCE; m[19][x] = T.FENCE }
  for (let y = 12; y <= 19; y++) { m[y][8] = T.FENCE; m[y][19] = T.FENCE }
  m[12][13] = T.PATH
  // stations
  m[6][8] = T.KITCHEN; m[6][10] = T.FLOWERS; m[6][6] = T.BOX; m[9][14] = T.STALL; m[8][24] = T.SHRINE
  // orchard + woodland (fruit trees are at FRUIT_TREES positions: 12,8 / 16,6 / 23,15)
  put(12, 8, T.TREE); put(16, 6, T.BLOSSOM); put(23, 15, T.TREE)
  for (const [x, y] of [[12, 3], [14, 4], [9, 3], [17, 3], [20, 8], [22, 12], [24, 13], [26, 15], [22, 17], [25, 18], [27, 12], [3, 14], [4, 16], [2, 18], [5, 18], [6, 14], [20, 15], [21, 19], [11, 8]]) put(x, y, T.TREE)
  for (const [x, y] of [[10, 4], [15, 8], [26, 17], [3, 12]]) put(x, y, T.BLOSSOM)
  for (const [x, y] of [[2, 4], [7, 4], [7, 3], [18, 9], [20, 11], [21, 9], [6, 12], [4, 20]]) put(x, y, T.BUSH)
  for (const [x, y] of [[19, 7], [27, 11], [3, 17], [20, 17], [15, 11]]) put(x, y, T.ROCK)
  return m
}
export const MAP = build()
const SOLID = new Set<number>([T.WATER, T.TREE, T.BLOSSOM, T.FENCE, T.WALL, T.ROOF, T.DOOR, T.STALL, T.BOX, T.KITCHEN, T.FLOWERS, T.SHRINE, T.BUSH, T.ROCK])
export type Station = 'shop' | 'box' | 'kitchen' | 'flowers' | 'shrine' | 'bed'
export const STATIONS: Record<string, Station> = { '14,9': 'shop', '6,6': 'box', '8,6': 'kitchen', '10,6': 'flowers', '24,8': 'shrine', '4,4': 'bed' }
export const treeAt = (tx: number, ty: number) => FRUIT_TREES.find((t) => t.x === tx && t.y === ty)

export const isSolid = (tx: number, ty: number) => tx < 0 || ty < 0 || tx >= W || ty >= H || SOLID.has(MAP[ty][tx])
const blocked = (x: number, y: number) => {
  // feet hitbox: 10 wide, 6 tall
  for (const [cx, cy] of [[x - 5, y - 6], [x + 4, y - 6], [x - 5, y - 1], [x + 4, y - 1]])
    if (isSolid(Math.floor(cx / TILE), Math.floor(cy / TILE))) return true
  return false
}

/** Moves along each axis separately so the player slides along walls. Returns true if moved. */
export function step(s: GameState, dx: number, dy: number, dt: number): boolean {
  if (!dx && !dy) return false
  const len = Math.hypot(dx, dy), vx = (dx / len) * SPEED * dt, vy = (dy / len) * SPEED * dt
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
