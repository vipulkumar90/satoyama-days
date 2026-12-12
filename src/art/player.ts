import { C, EYES, HAIR, OUTFIT, SKIN } from './palette'
import type { Appearance, Facing } from '../game/state'

/** Placeholder 12x20 character drawn from the Appearance indices; M2 replaces it with the layered compositor. */
export function drawPlayer(g: CanvasRenderingContext2D, x: number, y: number, facing: Facing, frame: number, a: Appearance) {
  const skin = SKIN[a.skin % SKIN.length], hair = HAIR[a.hairColor % HAIR.length]
  const out = OUTFIT[a.outfitColor % OUTFIT.length], eye = EYES[a.eyeColor % EYES.length]
  const ox = Math.round(x) - 6, oy = Math.round(y) - 20, bob = frame % 2 ? 1 : 0
  const r = (c: string, dx: number, dy: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(ox + dx, oy + dy, w, h) }
  r(C.shadow, 1, 18, 10, 2)
  r(C.ink, 2 + bob, 16, 3, 3); r(C.ink, 7 - bob, 16, 3, 3) // feet
  r(out, 2, 9, 8, 7) // body
  r(skin, 0, 10 + bob, 2, 4); r(skin, 10, 10 + (1 - bob), 2, 4) // hands
  r(skin, 2, 1, 8, 8) // head
  if (facing === 3) { r(hair, 1, 0, 10, 8) } else {
    r(hair, 1, 0, 10, 3); r(hair, 1, 3, 2, 4); r(hair, 9, 3, 2, 4)
    if (facing === 0) { r(eye, 4, 5, 1, 2); r(eye, 7, 5, 1, 2) }
    else if (facing === 1) r(eye, 3, 5, 1, 2)
    else r(eye, 8, 5, 1, 2)
  }
}
