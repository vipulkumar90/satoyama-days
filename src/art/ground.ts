import { SEASON_PAL } from './palette'
import { ctx, hash, make, noise, rect, shade } from './pixel'
import { H, inField, MAP, W } from '../game/world'
import { T, TILE } from '../game/tileTypes'

const pack = (hex: string) => { const n = parseInt(hex.slice(1), 16); return (255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255) }
const kindAt = (tx: number, ty: number) => (tx < 0 || ty < 0 || tx >= W || ty >= H ? T.TREE : MAP[ty][tx])
const SIDES: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]]

/** The whole terrain as one canvas: mottled grass, jagged paths, rippling water with shores, tufts and wild flowers. */
export function buildGround(season: number, frame: number): HTMLCanvasElement {
  const pal = SEASON_PAL[season]
  const cv = make(W * TILE, H * TILE), g = ctx(cv)
  const img = g.createImageData(cv.width, cv.height), px32 = new Uint32Array(img.data.buffer)
  const grass = pal.grass.map(pack), path = pal.path.map(pack), water = pal.water.map(pack)
  for (let y = 0; y < cv.height; y++)
    for (let x = 0; x < cv.width; x++) {
      const k = MAP[Math.floor(y / TILE)][Math.floor(x / TILE)]
      let c: number
      if (k === T.WATER) { const n = noise(x, y + frame * 2, 6, 4); c = n < 0.42 ? water[0] : water[1] }
      else if (k === T.PATH) { const n = noise(x, y, 5, 3); c = n < 0.4 ? path[1] : n > 0.78 ? path[2] : path[0] }
      else { const n = noise(x, y, 9, 1) * 0.65 + noise(x, y, 4, 2) * 0.35; c = n < 0.38 ? grass[1] : n > 0.66 ? grass[2] : grass[0] }
      px32[y * cv.width + x] = c
    }
  g.putImageData(img, 0, 0)

  for (let ty = 0; ty < H; ty++)
    for (let tx = 0; tx < W; tx++) {
      const k = MAP[ty][tx], ox = tx * TILE, oy = ty * TILE
      if (k === T.WATER) {
        for (let i = 0; i < 2; i++) { // ripples drift with the animation frame
          const rx = (Math.floor(hash(tx, ty, 10 + i) * 10) + frame * 2) % 12, ry = 3 + Math.floor(hash(tx, ty, 20 + i) * 10)
          rect(g, pal.water[2], ox + rx, oy + ry, 3, 1)
        }
        SIDES.forEach(([dx, dy], s) => {
          if (kindAt(tx + dx, ty + dy) === T.WATER) return
          for (let i = 0; i < TILE; i++) { // bright foam line inside, dark bank on the land side
            const inset = hash(i, tx * 4 + s, ty) > 0.7 ? 2 : 1
            const [x, y, w, h] = s === 0 ? [ox + i, oy, 1, inset] : s === 2 ? [ox + i, oy + TILE - inset, 1, inset] : s === 3 ? [ox, oy + i, inset, 1] : [ox + TILE - inset, oy + i, inset, 1]
            rect(g, pal.water[2], x, y, w, h)
          }
        })
      } else if (k === T.PATH) {
        for (let i = 0; i < 2; i++) rect(g, pal.path[1], ox + Math.floor(hash(tx, ty, 30 + i) * 13) + 1, oy + Math.floor(hash(tx, ty, 40 + i) * 13) + 1, 2, 1) // pebbles
        SIDES.forEach(([dx, dy], s) => {
          const nk = kindAt(tx + dx, ty + dy)
          if (nk === T.PATH || nk === T.DOOR) return
          const edge = shade(pal.path[1], 0.82)
          for (let i = 0; i < TILE; i++) {
            const wob = hash(i, tx * 4 + s, ty, ) > 0.6
            const [x, y] = s === 0 ? [ox + i, oy] : s === 2 ? [ox + i, oy + TILE - 1] : s === 3 ? [ox, oy + i] : [ox + TILE - 1, oy + i]
            rect(g, edge, x, y, 1, 1)
            if (wob) rect(g, pal.grass[1], s === 3 ? x + 1 : s === 1 ? x - 1 : x, s === 0 ? y + 1 : s === 2 ? y - 1 : y, 1, 1)
          }
        })
      } else {
        // grass-like tile: tufts, and decor where the land is open
        for (let i = 0; i < 2; i++) {
          const x = ox + 2 + Math.floor(hash(tx, ty, 50 + i) * 12), y = oy + 3 + Math.floor(hash(tx, ty, 60 + i) * 11)
          rect(g, pal.tuft, x, y, 1, 1); rect(g, pal.tuft, x - 1, y - 1, 1, 1); rect(g, pal.tuft, x + 1, y - 1, 1, 1)
        }
        if (k !== T.GRASS || inField(tx, ty)) continue
        const r = hash(tx, ty, 7)
        const nearPath = SIDES.some(([dx, dy]) => kindAt(tx + dx, ty + dy) === T.PATH)
        if (r < 0.2 && !nearPath && !pal.snow) {
          for (let i = 0; i < 3; i++) {
            const fx = ox + 2 + Math.floor(hash(tx, ty, 70 + i) * 11), fy = oy + 4 + Math.floor(hash(tx, ty, 80 + i) * 9)
            rect(g, pal.leaf[1], fx, fy + 1, 1, 2); rect(g, pal.flowers[Math.floor(hash(tx, ty, 90 + i) * pal.flowers.length)], fx - 1, fy - 1, 3, 2); rect(g, '#f7e26b', fx, fy - 1, 1, 1)
          }
        } else if (r < 0.3 && !nearPath) {
          const x = ox + 3 + Math.floor(hash(tx, ty, 95) * 9), y = oy + 6 + Math.floor(hash(tx, ty, 96) * 7)
          rect(g, pal.snow ? '#b4c6d4' : '#8d8d8a', x, y, 3, 2); rect(g, pal.snow ? '#ffffff' : '#b5b5b0', x, y, 2, 1) // pebble / snow clump
        }
      }
    }
  return cv
}
