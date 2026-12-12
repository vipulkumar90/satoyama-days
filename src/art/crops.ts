import { sprite } from './assets'
import type { CropDef } from '../data/items'

const KEY: Record<string, string> = { primrose: 'sakurasou' } // data id -> sprite name
export const cropSpriteKey = (id: string, stage: number) => `crops/${KEY[id] ?? id}-${stage}`
/** Generated sprite for the crop's growth stage (1-4), bottom-centred on its tile at (x, y). */
export function drawCrop(g: CanvasRenderingContext2D, x: number, y: number, def: CropDef, age: number) {
  const stage = age >= def.days ? 4 : Math.min(3, Math.floor((age / def.days) * 3) + 1)
  const s = sprite(cropSpriteKey(def.id, stage))
  g.drawImage(s, x + 8 - Math.round(s.width / 2), y + TILE_BOTTOM - s.height)
}
const TILE_BOTTOM = 15
