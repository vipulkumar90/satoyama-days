import { C, SEASON_PAL, type SeasonPal } from './palette'
import { ctx, disc, ellipse, hash, make, mix, outline, rect, shade } from './pixel'
import { H, MAP, W } from '../game/world'
import { T, TILE } from '../game/tileTypes'

export type Obj = { sprite: HTMLCanvasElement; x: number; y: number; sortY: number; tx: number; ty: number; kind: number }
const OUT = '#33241c'

function tree(pal: SeasonPal, kind: 'tree' | 'blossom', v: number): HTMLCanvasElement {
  const c = make(32, 42), g = ctx(c)
  const [dark, mid, light] = kind === 'blossom' ? pal.blossom : v === 1 && !pal.snow ? [shade(pal.leaf[0], 0.92), shade(pal.leaf[1], 1.06), pal.leaf[2]] : pal.leaf
  // trunk with roots, lit from the left
  rect(g, C.trunk, 13, 28, 6, 13); rect(g, C.trunkL, 13, 28, 2, 13); rect(g, shade(C.trunk, 0.7), 17, 28, 2, 13)
  rect(g, C.trunk, 11, 39, 10, 2); rect(g, shade(C.trunk, 0.7), 18, 39, 3, 2)
  const blobs: [number, number, number][] = [[16, 13, 11], [8, 19, 8], [24, 19, 8], [16, 22, 8]]
  for (const [x, y, r] of blobs) disc(g, dark, x, y + 2, r)
  for (const [x, y, r] of blobs) disc(g, mid, x, y, r)
  for (const [x, y, r] of blobs) disc(g, light, x - 3, y - 4, Math.max(2, r - 6))
  for (let i = 0; i < 26; i++) { // leaf speckle, kept inside the canopy
    const x = 4 + Math.floor(hash(i, v, 5) * 24), y = 4 + Math.floor(hash(i, v, 6) * 24)
    if (g.getImageData(x, y, 1, 1).data[3]) rect(g, hash(i, v, 7) > 0.5 ? dark : light, x, y, 2, 1)
  }
  if (pal.snow) { disc(g, '#f4f8fb', 16, 6, 6); disc(g, '#f4f8fb', 8, 14, 4); disc(g, '#f4f8fb', 24, 14, 4); rect(g, '#cfe0ea', 10, 8, 3, 1) }
  return outline(c, OUT)
}
function bush(pal: SeasonPal): HTMLCanvasElement {
  const c = make(16, 12), g = ctx(c)
  disc(g, pal.leaf[0], 8, 7, 5); disc(g, pal.leaf[1], 5, 6, 4); disc(g, pal.leaf[1], 11, 6, 4); disc(g, pal.leaf[2], 5, 4, 2)
  if (pal.snow) disc(g, '#f4f8fb', 8, 3, 3); else for (const [x, y] of [[4, 7], [10, 5], [8, 8]]) rect(g, pal.flowers[0], x, y, 1, 1)
  return outline(c, OUT)
}
function rock(pal: SeasonPal): HTMLCanvasElement {
  const c = make(14, 10), g = ctx(c)
  ellipse(g, '#7d7d83', 7, 6, 6, 3); ellipse(g, '#a2a2a8', 6, 5, 5, 3); ellipse(g, '#c2c2c7', 5, 3, 2, 1)
  if (pal.snow) ellipse(g, '#f4f8fb', 7, 3, 4, 1)
  return outline(c, OUT)
}
function fence(mask: number): HTMLCanvasElement { // mask bits: 1 N, 2 E, 4 S, 8 W
  const c = make(16, 14), g = ctx(c)
  if (mask & 2) { rect(g, C.wood, 8, 5, 8, 2); rect(g, C.wood, 8, 9, 8, 2); rect(g, C.woodD, 8, 7, 8, 1); rect(g, C.woodD, 8, 11, 8, 1) }
  if (mask & 8) { rect(g, C.wood, 0, 5, 8, 2); rect(g, C.wood, 0, 9, 8, 2); rect(g, C.woodD, 0, 7, 8, 1); rect(g, C.woodD, 0, 11, 8, 1) }
  if (mask & 1) rect(g, C.wood, 6, 0, 4, 6)
  rect(g, C.wood, 6, 2, 4, 11); rect(g, '#d09660', 6, 2, 1, 11); rect(g, C.woodD, 9, 2, 1, 11); rect(g, '#d09660', 6, 2, 4, 1)
  return outline(c, OUT)
}
function house(): HTMLCanvasElement {
  const c = make(72, 60), g = ctx(c)
  // walls: plaster, timber frame, stone foundation
  rect(g, C.plaster, 4, 29, 64, 26); rect(g, shade(C.plaster, 0.9), 4, 29, 64, 4)
  rect(g, '#7a4f2e', 4, 29, 64, 2); rect(g, '#7a4f2e', 4, 52, 64, 3); rect(g, '#7a4f2e', 4, 29, 2, 26); rect(g, '#7a4f2e', 66, 29, 2, 26); rect(g, '#7a4f2e', 36, 29, 2, 26)
  rect(g, '#8d8d92', 4, 55, 64, 4); for (let x = 4; x < 68; x += 6) rect(g, '#6f6f75', x, 55, 1, 4)
  // door (tile column 4) with lintel and step
  rect(g, '#5b3a22', 21, 37, 14, 18); rect(g, '#8a5a35', 23, 39, 10, 16); rect(g, '#6e4529', 27, 39, 2, 16); rect(g, '#f2c230', 31, 47, 1, 2)
  rect(g, '#a9a9ae', 20, 55, 16, 3)
  // windows with shutters
  for (const wx of [8, 44]) { rect(g, '#7a4f2e', wx - 1, 35, 14, 12); rect(g, '#9ed4ea', wx, 36, 12, 10); rect(g, '#cdeaf5', wx, 36, 5, 4); rect(g, '#7a4f2e', wx + 5, 36, 2, 10); rect(g, '#7a4f2e', wx, 40, 12, 1); rect(g, '#4f8f46', wx - 3, 35, 3, 12); rect(g, '#4f8f46', wx + 12, 35, 3, 12) }
  // sweeping roof with tile rows, ridge and eave shadow
  for (let r = 0; r < 29; r++) {
    const inset = Math.floor((28 - r) * 0.55), w = 72 - inset * 2
    rect(g, r % 4 === 3 ? '#8a3a2b' : '#aa4b38', inset, r, w, 1)
    if (r % 4 !== 3) for (let x = inset + (Math.floor(r / 4) % 2) * 3; x < inset + w; x += 6) rect(g, '#933e2d', x, r, 1, 1)
    rect(g, '#c8604a', inset, r, 3, 1)
    rect(g, '#7e3224', inset + w - 3, r, 3, 1)
  }
  rect(g, '#6e2c20', 0, 28, 72, 2); rect(g, '#5a2a1e', 11, 0, 50, 3) // ridge
  rect(g, '#8a8a90', 12, 6, 9, 14); rect(g, '#a8a8ae', 12, 6, 3, 14); rect(g, '#5d5d63', 11, 5, 11, 2)
  return outline(c, OUT)
}
function stall(): HTMLCanvasElement {
  const c = make(24, 28), g = ctx(c)
  rect(g, C.woodD, 2, 10, 3, 18); rect(g, C.woodD, 19, 10, 3, 18); rect(g, C.wood, 2, 17, 20, 11); rect(g, '#d09660', 2, 17, 20, 2); rect(g, C.woodD, 2, 26, 20, 2)
  for (const [x, col] of [[4, '#e5384f'], [9, '#f2c230'], [14, '#6fb05c']] as [number, string][]) { rect(g, col, x, 13, 4, 4); rect(g, shade(col, 1.25), x, 13, 2, 1) }
  for (let x = 0; x < 24; x += 4) { rect(g, (x / 4) % 2 ? '#fffaf0' : '#c4392d', x, 2, 4, 9); rect(g, (x / 4) % 2 ? '#fffaf0' : '#c4392d', x + 1, 11, 2, 2) }
  rect(g, '#8f2a20', 0, 2, 24, 1)
  return outline(c, OUT)
}
function box(): HTMLCanvasElement {
  const c = make(16, 14), g = ctx(c)
  rect(g, C.woodD, 1, 4, 14, 10); rect(g, C.wood, 2, 5, 12, 8); rect(g, '#d09660', 2, 5, 12, 1); rect(g, C.woodD, 2, 9, 12, 1)
  rect(g, '#9a6b3e', 0, 2, 16, 4); rect(g, '#d09660', 0, 2, 16, 1); rect(g, C.ink, 4, 7, 8, 1)
  return outline(c, OUT)
}
function kitchen(): HTMLCanvasElement {
  const c = make(18, 24), g = ctx(c)
  rect(g, '#b86f4a', 1, 10, 16, 13); for (let y = 12; y < 23; y += 4) rect(g, '#8f5236', 1, y, 16, 1); rect(g, '#d98e68', 1, 10, 16, 1)
  rect(g, '#34343a', 3, 4, 12, 7); rect(g, '#55555d', 3, 4, 12, 2); rect(g, '#34343a', 2, 3, 14, 2); rect(g, '#ff9a3c', 6, 18, 6, 4); rect(g, '#ffd166', 8, 19, 2, 3)
  rect(g, '#ffffff', 7, 0, 2, 2); rect(g, '#e8f0f4', 10, 1, 2, 2)
  return outline(c, OUT)
}
function flowerStand(): HTMLCanvasElement {
  const c = make(24, 20), g = ctx(c)
  rect(g, C.woodD, 1, 8, 22, 12); rect(g, C.wood, 1, 8, 22, 4); rect(g, '#d09660', 1, 8, 22, 1)
  for (const [x, cols] of [[3, ['#f08fb5', '#f4a3d0', '#fff']], [13, ['#f2c230', '#6c8fe0', '#e5384f']]] as [number, string[]][]) {
    rect(g, '#5b8fb0', x, 12, 8, 7); rect(g, '#7fb0cf', x, 12, 8, 2)
    cols.forEach((col, i) => { rect(g, '#3f8a3b', x + 1 + i * 3, 5, 1, 7); disc(g, col, x + 1 + i * 3, 4, 2); rect(g, '#f7e26b', x + 1 + i * 3, 4, 1, 1) })
  }
  return outline(c, OUT)
}
function torii(): HTMLCanvasElement {
  const c = make(36, 34), g = ctx(c)
  const red = '#c4392d', redD = '#8f2a20'
  for (const x of [4, 27]) { rect(g, red, x, 8, 5, 26); rect(g, '#dd5a4a', x, 8, 1, 26); rect(g, redD, x + 4, 8, 1, 26); rect(g, '#2b2b30', x - 1, 31, 7, 3) }
  rect(g, red, 2, 13, 32, 3); rect(g, redD, 2, 15, 32, 1)
  rect(g, '#2b2b30', 0, 4, 36, 4); rect(g, '#43434a', 0, 4, 36, 1); rect(g, '#2b2b30', 1, 3, 2, 2); rect(g, '#2b2b30', 33, 3, 2, 2)
  rect(g, red, 4, 8, 28, 2); rect(g, '#f4e3b0', 16, 17, 4, 6) // plaque
  return outline(c, OUT)
}

export type Scene = { objects: Obj[]; soil: HTMLCanvasElement; wet: HTMLCanvasElement; house: Obj }
export const FRUIT_SPOTS = [[-7, -2], [5, -5], [0, 5], [8, 4], [-9, 6]]
/** World position of a tree sprite's canopy centre (for fruit dots). */
export const canopy = (tx: number, ty: number): [number, number] => [tx * TILE + 8, (ty + 1) * TILE - 42 + 14 - 1]

function soilTile(wet: boolean): HTMLCanvasElement {
  const c = make(TILE, TILE), g = ctx(c)
  rect(g, C.soil, 0, 0, 16, 16)
  for (const y of [2, 7, 12]) { rect(g, C.soilD, 1, y, 14, 2); rect(g, C.soilL, 1, y - 1, 14, 1) }
  rect(g, C.soilW, 0, 0, 16, 1); rect(g, C.soilW, 0, 15, 16, 1); rect(g, C.soilW, 0, 0, 1, 16); rect(g, C.soilW, 15, 0, 1, 16)
  if (wet) { g.fillStyle = 'rgba(25,15,10,0.38)'; g.fillRect(0, 0, 16, 16); rect(g, '#6f93b8', 3, 5, 3, 1); rect(g, '#6f93b8', 9, 10, 4, 1) }
  return c
}

const cache: (Scene | undefined)[] = []
export function getScene(season: number): Scene {
  if (cache[season]) return cache[season]!
  const pal = SEASON_PAL[season]
  const objects: Obj[] = []
  const sprites = { bush: bush(pal), rock: rock(pal), stall: stall(), box: box(), kitchen: kitchen(), flowers: flowerStand(), torii: torii() }
  const trees = [0, 1, 2].map((v) => tree(pal, 'tree', v)), blossoms = [0, 1, 2].map((v) => tree(pal, 'blossom', v))
  const fences: HTMLCanvasElement[] = []
  const add = (sprite: HTMLCanvasElement, tx: number, ty: number, kind: number, ax: number, ay: number) => {
    // ax/ay: sprite size excluding outline; anchored at the bottom centre of tile (tx, ty)
    objects.push({ sprite, x: tx * TILE + 8 - ax / 2 - 1, y: (ty + 1) * TILE - ay - 1, sortY: (ty + 1) * TILE, tx, ty, kind })
  }
  for (let ty = 0; ty < H; ty++)
    for (let tx = 0; tx < W; tx++) {
      const k = MAP[ty][tx], v = Math.floor(hash(tx, ty, 3) * 3)
      if (k === T.TREE) add(trees[v], tx, ty, k, 32, 42)
      else if (k === T.BLOSSOM) add(blossoms[v], tx, ty, k, 32, 42)
      else if (k === T.BUSH) add(sprites.bush, tx, ty, k, 16, 12)
      else if (k === T.ROCK) add(sprites.rock, tx, ty, k, 14, 10)
      else if (k === T.STALL) add(sprites.stall, tx, ty, k, 24, 28)
      else if (k === T.BOX) add(sprites.box, tx, ty, k, 16, 14)
      else if (k === T.KITCHEN) add(sprites.kitchen, tx, ty, k, 18, 24)
      else if (k === T.FLOWERS) add(sprites.flowers, tx, ty, k, 24, 20)
      else if (k === T.SHRINE) add(sprites.torii, tx, ty, k, 36, 34)
      else if (k === T.FENCE) {
        const at = (x: number, y: number) => (MAP[y]?.[x] === T.FENCE ? 1 : 0)
        const mask = at(tx, ty - 1) | (at(tx + 1, ty) << 1) | (at(tx, ty + 1) << 2) | (at(tx - 1, ty) << 3)
        add((fences[mask] ??= fence(mask)), tx, ty, k, 16, 14)
      }
    }
  const h = house()
  const houseObj: Obj = { sprite: h, x: 3 * TILE - 4 - 1, y: 5 * TILE - 60 - 1, sortY: 5 * TILE, tx: 3, ty: 4, kind: T.ROOF }
  objects.push(houseObj)
  objects.sort((a, b) => a.sortY - b.sortY)
  cache[season] = { objects, soil: soilTile(false), wet: soilTile(true), house: houseObj }
  void mix
  return cache[season]!
}
