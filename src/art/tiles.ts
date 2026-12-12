import { C } from './palette'

export const TILE = 16
// Atlas columns, in order. Procedural pixel art: swap for hand-made sprites later without touching callers.
export const T = { GRASS: 0, GRASS2: 1, PATH: 2, WATER: 3, TREE: 4, FENCE: 5, WALL: 6, ROOF: 7, DOOR: 8, SOIL: 9, BLOSSOM: 10 } as const
const COUNT = 11

function px(g: CanvasRenderingContext2D, color: string, x: number, y: number, w = 1, h = 1) {
  g.fillStyle = color
  g.fillRect(x, y, w, h)
}

const draw: Record<number, (g: CanvasRenderingContext2D) => void> = {
  [T.GRASS]: (g) => { px(g, C.grassA, 0, 0, 16, 16); px(g, C.grassB, 3, 4, 1, 2); px(g, C.grassC, 11, 9, 1, 2); px(g, C.grassB, 8, 13, 2, 1) },
  [T.GRASS2]: (g) => { px(g, C.grassA, 0, 0, 16, 16); px(g, C.grassC, 5, 3, 1, 2); px(g, C.grassB, 12, 6, 1, 2); px(g, C.grassC, 2, 12, 2, 1) },
  [T.PATH]: (g) => { px(g, C.path, 0, 0, 16, 16); px(g, C.pathD, 3, 3, 2, 1); px(g, C.pathD, 10, 9, 2, 2); px(g, C.pathD, 5, 13, 1, 1) },
  [T.WATER]: (g) => { px(g, C.water, 0, 0, 16, 16); px(g, C.waterL, 2, 4, 5, 1); px(g, C.waterL, 9, 11, 5, 1) },
  [T.TREE]: (g) => {
    px(g, C.grassA, 0, 0, 16, 16); px(g, C.trunk, 7, 10, 3, 6)
    px(g, C.leafD, 2, 3, 12, 9); px(g, C.leaf, 3, 2, 10, 9); px(g, C.leafL, 5, 3, 3, 2); px(g, C.leafL, 10, 6, 2, 2)
  },
  [T.BLOSSOM]: (g) => {
    px(g, C.grassA, 0, 0, 16, 16); px(g, C.trunk, 7, 10, 3, 6)
    px(g, C.blossom, 2, 3, 12, 9); px(g, '#f9d3df', 4, 2, 8, 8); px(g, '#e58fab', 5, 7, 2, 2); px(g, '#e58fab', 10, 5, 2, 2)
  },
  [T.FENCE]: (g) => { px(g, C.grassA, 0, 0, 16, 16); px(g, C.woodD, 1, 4, 3, 10); px(g, C.woodD, 12, 4, 3, 10); px(g, C.wood, 0, 6, 16, 2); px(g, C.wood, 0, 10, 16, 2) },
  [T.WALL]: (g) => { px(g, C.plaster, 0, 0, 16, 16); px(g, C.woodD, 0, 0, 16, 2); px(g, C.woodD, 0, 14, 16, 2); px(g, C.wood, 7, 2, 2, 12) },
  [T.ROOF]: (g) => { px(g, C.roof, 0, 0, 16, 16); for (let i = 0; i < 16; i += 4) px(g, C.roofD, 0, i + 3, 16, 1) },
  [T.DOOR]: (g) => { px(g, C.plaster, 0, 0, 16, 16); px(g, C.woodD, 3, 2, 10, 14); px(g, C.wood, 4, 3, 8, 13); px(g, C.ink, 10, 9, 1, 2) },
  [T.SOIL]: (g) => { px(g, C.soil, 0, 0, 16, 16); for (let r = 2; r < 16; r += 5) px(g, C.soilD, 1, r, 14, 2); px(g, C.soilW, 4, 13, 2, 1) },
}

export function makeAtlas(): HTMLCanvasElement {
  const cv = document.createElement('canvas')
  cv.width = TILE * COUNT
  cv.height = TILE
  const g = cv.getContext('2d')!
  for (let i = 0; i < COUNT; i++) {
    g.save()
    g.translate(i * TILE, 0)
    g.beginPath()
    g.rect(0, 0, TILE, TILE)
    g.clip()
    draw[i](g)
    g.restore()
  }
  return cv
}
