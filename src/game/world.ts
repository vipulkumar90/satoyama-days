import { T } from '../art/tiles'
import type { Facing, GameState } from './state'
import { FRUIT_TREES } from '../data/items'

export const W = 30
export const H = 22
export const TILE = 16
export const SPEED = 56 // px/s
export const DAY_MINUTES = 16 * 60 // 06:00 -> 22:00
const MINUTES_PER_SECOND = DAY_MINUTES / 300 // 5 real minutes per day
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'] as const
export const FIELD = { x0: 9, y0: 13, x1: 18, y1: 18 } // tillable rectangle (inside the fence)

function build(): number[][] {
  const m = Array.from({ length: H }, () => Array<number>(W).fill(T.GRASS))
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((x * 7 + y * 13) % 5 === 0) m[y][x] = T.GRASS2
  for (let x = 0; x < W; x++) { m[0][x] = T.TREE; m[H - 1][x] = T.TREE }
  for (let y = 0; y < H; y++) { m[y][0] = T.TREE; m[y][W - 1] = T.TREE }
  for (let x = 3; x <= 6; x++) { m[2][x] = T.ROOF; m[3][x] = T.ROOF; m[4][x] = T.WALL }
  m[4][4] = T.DOOR
  for (let y = 5; y <= 10; y++) m[y][4] = T.PATH
  for (let x = 4; x <= 27; x++) m[10][x] = T.PATH
  for (let x = 22; x <= 26; x++) for (let y = 2; y <= 5; y++) m[y][x] = T.WATER
  for (let x = 8; x <= 19; x++) { m[12][x] = T.FENCE; m[19][x] = T.FENCE }
  for (let y = 12; y <= 19; y++) { m[y][8] = T.FENCE; m[y][19] = T.FENCE }
  m[12][13] = T.GRASS
  for (let y = 11; y <= 12; y++) m[y][13] = T.PATH
  m[6][8] = T.KITCHEN; m[6][10] = T.FLOWERS; m[6][6] = T.BOX; m[9][14] = T.STALL; m[8][24] = T.SHRINE
  m[7][10] = T.BLOSSOM; m[8][12] = T.TREE; m[6][16] = T.BLOSSOM; m[15][23] = T.TREE; m[16][25] = T.BLOSSOM
  return m
}
export const MAP = build()
const SOLID = new Set<number>([T.WATER, T.TREE, T.BLOSSOM, T.FENCE, T.WALL, T.ROOF, T.DOOR, T.STALL, T.BOX, T.KITCHEN, T.FLOWERS, T.SHRINE])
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
