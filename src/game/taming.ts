// Taming minigame rules as pure functions so they can be unit-tested. A ring shrinks; tap while it overlaps the target band.
export const RING_T = 1.4 // seconds for the ring to shrink from full size to nothing
export const NEED = 3 // hits to win
export const LIMIT = 16 // seconds before the animal gets shy
export const ringAt = (t: number) => 1 - (t % RING_T) / RING_T // 1 -> 0, repeating
/** The favourite food widens the target band. */
export const band = (favorite: boolean) => (favorite ? { lo: 0.18, hi: 0.52 } : { lo: 0.3, hi: 0.46 })
export const isHit = (t: number, favorite: boolean) => { const r = ringAt(t), b = band(favorite); return r >= b.lo && r <= b.hi }
