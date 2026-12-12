import { spriteUrl } from '../art/assets'

/** Pixel-art icon from the generated sprite sheet (`public/assets/gen/icons`). */
export const Ico = ({ n, size = 16 }: { n: string; size?: number }) => (
  <img className="ico" src={spriteUrl(`icons/${n}`)} width={size} height={size} alt="" draggable={false} />
)
