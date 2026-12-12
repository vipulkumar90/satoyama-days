import { C, EYES, HAIR, OUTFIT, SKIN } from './palette'
import { clampAppearance } from '../data/appearance'
import type { Appearance, Facing } from '../game/state'

type R = (c: string, dx: number, dy: number, w: number, h: number) => void

const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16)
  const ch = (s: number) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)))
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`
}

// Head occupies x2..9, y1..8 in a 12x20 cell. Each face shape is a list of [x, y, w, h] rects.
const FACE: number[][][] = [
  [[2, 1, 8, 8]], // round
  [[3, 1, 6, 1], [2, 2, 8, 7]], // oval (narrow crown)
  [[2, 2, 8, 6], [3, 8, 6, 1]], // square
  [[2, 1, 8, 5], [3, 6, 6, 2], [4, 8, 4, 1]], // heart (pointed chin)
]

function hairBack(r: R, style: number, hair: string) {
  if (style === 2) r(hair, 1, 3, 10, 12) // long
  if (style === 3) r(hair, 9, 4, 3, 8) // ponytail
}
function hairFront(r: R, style: number, hair: string, facing: Facing) {
  const up = facing === 3
  if (up) { r(hair, 1, 0, 10, style === 2 ? 12 : 8); return }
  const dark = shade(hair, 0.8)
  switch (style) {
    case 0: r(hair, 1, 0, 10, 3); r(hair, 1, 3, 2, 3); r(hair, 9, 3, 2, 3); break
    case 1: r(hair, 1, 0, 10, 3); r(hair, 1, 3, 2, 6); r(hair, 9, 3, 2, 6); break
    case 2: r(hair, 1, 0, 10, 3); r(hair, 1, 3, 2, 8); r(hair, 9, 3, 2, 8); break
    case 3: r(hair, 1, 0, 10, 3); r(hair, 1, 3, 2, 3); r(hair, 9, 3, 2, 3); break
    case 4: for (let x = 1; x < 10; x += 2) r(hair, x, 0, 2, 2); r(hair, 2, 2, 8, 2); r(dark, 1, 3, 2, 2); break
    case 5: r(hair, 1, 0, 10, 3); r(hair, 1, 3, 2, 3); r(hair, 9, 3, 2, 3); r(hair, 4, -3, 4, 3); break
    case 6: r(hair, 2, 0, 8, 2); break
    case 7: r(hair, 1, 0, 10, 4); r(hair, 2, 4, 2, 1); r(hair, 5, 4, 2, 2); r(hair, 8, 4, 2, 1); r(hair, 1, 4, 1, 3); r(hair, 10, 4, 1, 3); break
  }
}
function outfit(r: R, style: number, c: string) {
  const dark = shade(c, 0.75), light = shade(c, 1.25)
  r(c, 2, 9, 8, 7)
  switch (style) {
    case 1: r(C.plaster, 5, 9, 2, 3); r(C.woodD, 2, 12, 8, 2); break // kimono: collar + obi
    case 2: r(C.plaster, 2, 9, 8, 3); r(c, 3, 11, 6, 5); r(c, 3, 9, 1, 2); r(c, 8, 9, 1, 2); break // overalls
    case 3: r(dark, 2, 9, 8, 2); r(dark, 5, 12, 2, 3); break // hoodie
    case 4: for (let x = 3; x < 10; x += 2) r(light, x, 10, 1, 6); break // yukata stripes
    case 5: r(C.plaster, 3, 11, 6, 5); r(C.wood, 3, 11, 6, 1); break // apron
  }
}
function eyes(r: R, style: number, color: string, facing: Facing) {
  if (facing === 3) return
  const spots = facing === 0 ? [4, 7] : facing === 1 ? [3] : [8]
  for (const x of spots) {
    switch (style) {
      case 0: r(color, x, 5, 1, 2); break
      case 1: r(C.white, x - 1 + (facing === 0 ? 0 : 0), 4, 2, 3); r(color, x, 5, 1, 2); break
      case 2: r(color, x, 6, 2, 1); break
      case 3: r(color, x, 5, 1, 2); r(C.white, x, 5, 1, 1); break
      case 4: r(color, x, 6, 1, 1); r(color, x + 1, 5, 1, 1); break
    }
  }
}

/** Draws the layered character: hair-back, shadow, feet, outfit, hands, head, eyes, hair-front. Feet-centre anchored. */
export function drawPlayer(g: CanvasRenderingContext2D, x: number, y: number, facing: Facing, frame: number, input: Appearance) {
  const a = clampAppearance(input)
  const skin = SKIN[a.skin], hair = HAIR[a.hairColor], out = OUTFIT[a.outfitColor], eye = EYES[a.eyeColor]
  const ox = Math.round(x) - 6, oy = Math.round(y) - 20, bob = frame % 2 ? 1 : 0
  const r: R = (c, dx, dy, w, h) => { g.fillStyle = c; g.fillRect(ox + dx, oy + dy, w, h) }
  if (facing !== 0) hairBack(r, a.hair, hair)
  r('#5a3b2a', 2 + bob, 16, 3, 3); r('#5a3b2a', 7 - bob, 16, 3, 3); r(C.ink, 2 + bob, 18, 3, 1); r(C.ink, 7 - bob, 18, 1 + 2, 1)
  outfit(r, a.outfit, out)
  r(shade(out, 0.78), 2, 15, 8, 1); r(shade(out, 1.18), 2, 9, 8, 1) // hem shadow, shoulder light
  r(skin, 0, 10 + bob, 2, 4); r(skin, 10, 10 + (1 - bob), 2, 4); r(shade(skin, 0.85), 0, 13 + bob, 2, 1); r(shade(skin, 0.85), 10, 13 + (1 - bob), 2, 1)
  for (const [fx, fy, fw, fh] of FACE[a.face]) r(skin, fx, fy, fw, fh)
  r(shade(skin, 0.88), 3, 8, 6, 1) // chin shade
  eyes(r, a.eyes, eye, facing)
  if (facing === 0) { r('#f08a8a', 3, 7, 1, 1); r('#f08a8a', 8, 7, 1, 1) } // blush
  hairFront(r, a.hair, hair, facing)
  if (facing !== 3) r(shade(hair, 1.3), 3, 0, 3, 1) // hair highlight
}
