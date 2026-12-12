import { useEffect, useRef } from 'react'
import { MAP, W, H } from '../game/world'
import { T } from '../game/tileTypes'
import type { GameState } from '../game/state'

const COL: Record<number, string> = { [T.GRASS]: '#84c669', [T.PATH]: '#d9a066', [T.WATER]: '#5b9bd5', [T.BRIDGE]: '#a8683a', [T.TREE]: '#2f7a3a', [T.BLOSSOM]: '#f4a6c0', [T.FENCE]: '#8b5e34', [T.WALL]: '#e8d5a8', [T.ROOF]: '#b5483a', [T.DOOR]: '#6b3f26', [T.ROCK]: '#9aa0a6', [T.BUSH]: '#4f9a4f' }
let base: HTMLCanvasElement | undefined
const terrain = () => {
  if (base) return base
  base = document.createElement('canvas'); base.width = W; base.height = H
  const g = base.getContext('2d')!
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { g.fillStyle = COL[MAP[y][x]] ?? '#f2c14e'; g.fillRect(x, y, 1, 1) }
  return base
}

export function Minimap({ s }: { s: GameState }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const draw = () => {
      const g = ref.current?.getContext('2d'); if (!g) return
      g.drawImage(terrain(), 0, 0)
      g.fillStyle = '#fff'; g.fillRect(Math.floor(s.player.x / 16) - 1, Math.floor(s.player.y / 16) - 1, 3, 3)
      g.fillStyle = '#d6453d'; g.fillRect(Math.floor(s.player.x / 16), Math.floor(s.player.y / 16), 1, 1)
    }
    draw(); const id = setInterval(draw, 400); return () => clearInterval(id)
  }, [s])
  return <canvas ref={ref} className="minimap" width={W} height={H} aria-hidden="true" />
}
