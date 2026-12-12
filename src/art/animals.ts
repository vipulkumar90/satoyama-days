import { ctx, make } from './pixel'
import { sprite } from './assets'

const flipped = new Map<string, HTMLCanvasElement>()
const mirror = (key: string) => {
  let c = flipped.get(key)
  if (!c) { const s = sprite(key); c = make(s.width, s.height); const g = ctx(c); g.translate(s.width, 0); g.scale(-1, 1); g.drawImage(s, 0, 0); flipped.set(key, c) }
  return c
}

/** Generated animal sprite, feet-centre anchored. facing: 0 down, 1 left (mirrored right), 2 right, 3 up. `frame` alternates a walk step. */
export function drawAnimal(g: CanvasRenderingContext2D, x: number, y: number, id: string, facing: number, frame: number) {
  const walk = frame % 2 === 1
  const key = `animals/${id}-${facing === 0 ? 'down' : facing === 3 ? 'up' : walk ? 'walk' : 'right'}`
  const s = facing === 1 ? mirror(key) : sprite(key)
  g.drawImage(s, Math.round(x) - Math.round(s.width / 2), Math.round(y) - s.height + 2 + (walk && (facing === 0 || facing === 3) ? -1 : 0))
}
