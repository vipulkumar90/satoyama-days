import { C } from './palette'
import { disc, outlined, shade } from './pixel'
import type { CropDef } from '../data/items'

/** Four growth stages; sprites get the shared dark outline. Mature stage shows the crop colour (fruit or bloom). */
function paint(g: CanvasRenderingContext2D, x: number, y: number, def: CropDef, age: number) {
  const stage = age >= def.days ? 3 : Math.min(2, Math.floor((age / def.days) * 3))
  const r = (c: string, dx: number, dy: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x + dx, y + dy, w, h) }
  const d = (c: string, dx: number, dy: number, rad: number) => disc(g, c, x + dx, y + dy, rad)
  if (stage === 0) { d(C.soilL, 8, 13, 2); r(C.leafL, 7, 10, 2, 3); r(C.leaf, 6, 9, 1, 2); r(C.leaf, 9, 9, 1, 2) }
  else if (stage === 1) { r(C.leafD, 7, 7, 2, 7); d(C.leaf, 5, 8, 2); d(C.leaf, 11, 9, 2); d(C.leafL, 5, 7, 1); d(C.leafL, 11, 8, 1) }
  else if (stage === 2) { r(C.leafD, 7, 5, 2, 9); d(C.leafD, 4, 9, 3); d(C.leaf, 4, 8, 3); d(C.leafD, 12, 9, 3); d(C.leaf, 12, 8, 3); d(C.leafL, 8, 4, 3); d(C.leafL, 7, 3, 1) }
  else if (def.kind === 'flower') {
    r(C.leafD, 7, 8, 2, 6); d(C.leaf, 4, 11, 2); d(C.leaf, 12, 11, 2)
    d(shade(def.color, 0.8), 8, 6, 5); d(def.color, 8, 5, 5); d('#ffffff', 6, 3, 1)
    r('#f7e26b', 7, 4, 3, 3); r(shade(def.color, 0.7), 8, 5, 1, 1)
  } else {
    r(C.leafD, 7, 4, 2, 10); d(C.leaf, 4, 7, 3); d(C.leaf, 12, 7, 3); d(C.leafL, 8, 3, 3)
    for (const [fx, fy] of [[4, 11], [12, 11], [8, 9]]) { d(shade(def.color, 0.78), fx, fy + 1, 3); d(def.color, fx, fy, 3); r('#ffffffaa', fx - 1, fy - 2, 1, 1) }
  }
}
export function drawCrop(g: CanvasRenderingContext2D, x: number, y: number, def: CropDef, age: number) {
  outlined(g, x + 8, y + 15, (c, ax, ay) => paint(c, ax - 8, ay - 15, def, age))
}
export const FRUIT_DOT = (g: CanvasRenderingContext2D, x: number, y: number, color: string) => {
  g.fillStyle = color
  for (const [dx, dy] of [[3, 5], [9, 4], [6, 8], [11, 8]]) g.fillRect(x + dx, y + dy, 2, 2)
}
