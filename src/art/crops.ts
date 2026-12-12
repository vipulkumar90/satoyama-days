import { C } from './palette'
import type { CropDef } from '../data/items'
import { TILE } from './tiles'

/** Four growth stages from the crop's age; mature stage uses the crop colour (fruit dots or flower heads). */
export function drawCrop(g: CanvasRenderingContext2D, x: number, y: number, def: CropDef, age: number) {
  const stage = age >= def.days ? 3 : Math.min(2, Math.floor((age / def.days) * 3))
  const r = (c: string, dx: number, dy: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x + dx, y + dy, w, h) }
  if (stage === 0) { r(C.soilD, 6, 10, 4, 3); r(C.leaf, 7, 9, 2, 2) }
  else if (stage === 1) { r(C.leaf, 7, 7, 2, 6); r(C.leafL, 5, 7, 2, 2); r(C.leafL, 9, 8, 2, 2) }
  else if (stage === 2) { r(C.leafD, 7, 5, 2, 8); r(C.leaf, 3, 6, 4, 3); r(C.leaf, 9, 7, 4, 3); r(C.leafL, 5, 4, 3, 2) }
  else if (def.kind === 'flower') { r(C.leafD, 7, 7, 2, 7); r(C.leaf, 4, 9, 3, 2); r(C.leaf, 9, 9, 3, 2); r(def.color, 4, 3, 8, 5); r(C.white, 7, 4, 2, 2); r(def.color, 6, 2, 4, 2) }
  else { r(C.leafD, 6, 4, 4, 9); r(C.leaf, 2, 6, 5, 4); r(C.leaf, 9, 6, 5, 4); r(def.color, 3, 9, 4, 4); r(def.color, 9, 9, 4, 4); r(def.color, 6, 5, 4, 4); r(C.white, 4, 9, 1, 1) }
}
export const FRUIT_DOT = (g: CanvasRenderingContext2D, x: number, y: number, color: string) => {
  g.fillStyle = color
  for (const [dx, dy] of [[3, 5], [9, 4], [6, 8], [11, 8]]) g.fillRect(x + dx, y + dy, 2, 2)
}
export { TILE }
