const SIDE: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]]
const DIAG: [number, number][] = [[1, -1], [1, 1], [-1, 1], [-1, -1]]
/** Autotile mask from a `land(dx, dy)` test for "this neighbour is grass". A diagonal only counts when both its sides are the same material. */
export function autoMask(land: (dx: number, dy: number) => boolean): number {
  let m = 0
  SIDE.forEach(([dx, dy], i) => { if (land(dx, dy)) m |= 1 << i })
  DIAG.forEach(([dx, dy], i) => { if (!((m >> i) & 1) && !((m >> ((i + 1) % 4)) & 1) && land(dx, dy)) m |= 16 << i })
  return m
}
