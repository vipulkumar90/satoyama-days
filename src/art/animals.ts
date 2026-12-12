import { C } from './palette'
import { species } from '../data/pets'

/** Procedural 16x12 animal, feet-centre anchored. Species differ by colours, ears and tail. */
export function drawAnimal(g: CanvasRenderingContext2D, x: number, y: number, id: string, facing: number, frame: number) {
  const sp = species(id), left = facing === 1
  const ox = Math.round(x) - 8, oy = Math.round(y) - 12, bob = frame % 2
  const r = (c: string, dx: number, dy: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(ox + (left ? 16 - dx - w : dx), oy + dy, w, h) }
  const big = id === 'kuma'
  r(sp.accent, 3, 9 + bob, 2, 2); r(sp.accent, 9, 9 + (1 - bob), 2, 2) // legs
  r(sp.body, 2, big ? 3 : 4, 10, big ? 7 : 6) // body
  r(sp.belly, 4, big ? 8 : 8, 6, 2)
  // tail
  if (id === 'fox') { r(sp.body, -2, 4, 5, 4); r(sp.accent, -3, 4, 2, 4) }
  else if (id === 'cat') r(sp.accent, -1, 1, 2, 6)
  else if (id === 'rabbit') r(sp.belly, 1, 6, 3, 3)
  else if (id === 'shiba') { r(sp.body, 1, 2, 3, 3); r(sp.belly, 1, 2, 1, 1) }
  else r(sp.accent, 1, 5, 3, 3)
  // head
  r(sp.body, 9, big ? 1 : 2, 6, 6)
  r(sp.belly, 11, 5, 4, 3)
  // ears
  if (id === 'rabbit') { r(sp.body, 10, -3, 2, 5); r(sp.body, 13, -3, 2, 5); r(sp.accent, 10, -2, 1, 3) }
  else if (id === 'fox' || id === 'cat') { r(sp.accent, 9, 0, 2, 3); r(sp.accent, 13, 0, 2, 3) }
  else { r(sp.accent, 9, 0, 2, 2); r(sp.accent, 13, 0, 2, 2) }
  if (id === 'tanuki') r(sp.accent, 10, 3, 5, 2) // mask
  r(C.ink, 12, 3, 1, 2); r(C.ink, 15, 5, 1, 1) // eye, nose
  r('#ffffff', 12, 3, 1, 1); r('#f4a3a3', 11, 5, 1, 1) // eye glint, cheek
}
