import { SEASON_PAL } from './palette'
import { ctx, hash, make } from './pixel'
import { terrainTile, tile, type Mat } from './assets'
import { autoMask } from './autotile'
import { tintGround } from './tint'
import { H, inField, MAP, W } from '../game/world'
import { T, TILE } from '../game/tileTypes'

const SIDES: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]]
const kindAt = (tx: number, ty: number) => (tx < 0 || ty < 0 || tx >= W || ty >= H ? -1 : MAP[ty][tx])
const same = (mat: Mat) => (k: number) => k === -1 || (mat === 'water' ? k === T.WATER || k === T.BRIDGE : k === T.PATH || k === T.DOOR || k === T.BRIDGE)

/** Wooden bridge deck over water, in Kenney's brown and outline colours: vertical planks with rails top and bottom. */
function planks(g: CanvasRenderingContext2D, x: number, y: number) {
  g.fillStyle = '#cf8254'; g.fillRect(x, y + 1, 16, 14)
  g.fillStyle = '#bd6c4a'; for (const px of [3, 7, 11, 15]) g.fillRect(x + px, y + 1, 1, 14)
  g.fillStyle = '#3f2631'; g.fillRect(x, y, 16, 1); g.fillRect(x, y + 15, 16, 1)
}

/** The whole terrain as one canvas: Kenney grass, autotiled path and pond, tinted for the season. `frame` (0/1) moves the water sparkles. */
export function buildGround(season: number, frame: number): HTMLCanvasElement {
  const cv = make(W * TILE, H * TILE), g = ctx(cv)
  const snow = SEASON_PAL[season].snow
  for (let ty = 0; ty < H; ty++)
    for (let tx = 0; tx < W; tx++) {
      const k = MAP[ty][tx], x = tx * TILE, y = ty * TILE
      if (k === T.WATER || k === T.BRIDGE) {
        g.drawImage(terrainTile('water', autoMask((dx, dy) => !same('water')(kindAt(tx + dx, ty + dy)))), x, y)
        g.fillStyle = '#76e4ff'
        for (let i = 0; i < 2; i++) g.fillRect(x + 5 + ((Math.floor(hash(tx, ty, 10 + i) * 6) + frame * 3) % 6), y + 5 + Math.floor(hash(tx, ty, 20 + i) * 6), 2, 1)
        if (k === T.BRIDGE) planks(g, x, y)
      } else if (k === T.PATH) g.drawImage(terrainTile('path', autoMask((dx, dy) => !same('path')(kindAt(tx + dx, ty + dy)))), x, y)
      else {
        const r = hash(tx, ty, 7), nearPath = SIDES.some(([dx, dy]) => kindAt(tx + dx, ty + dy) === T.PATH)
        const open = k === T.GRASS && !inField(tx, ty) && !nearPath && !snow
        g.drawImage(r < 0.06 && open ? tile(2, 0) : tile(r < 0.5 ? 0 : 1, 0), x, y)
      }
    }
  return tintGround(cv, SEASON_PAL[season], season)
}
