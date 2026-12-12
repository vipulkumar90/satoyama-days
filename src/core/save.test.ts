import { describe, expect, it } from 'vitest'
import { createSaveStore, defaultKV, localKV, type KV } from './save'
import { newGame } from '../game/state'

const memKV = (): KV & { data: Map<string, string> } => {
  const data = new Map<string, string>()
  return {
    data,
    get: async (k) => data.get(k) ?? null,
    set: async (k, v) => void data.set(k, v),
    remove: async (k) => void data.delete(k),
  }
}

describe('save store', () => {
  it('round-trips a manual save', async () => {
    const s = createSaveStore(memKV())
    const p = await s.createProfile('Aya')
    const g = { ...newGame('Aya'), gold: 321, day: 5 }
    await s.save(p.id, 'manual1', g)
    expect(await s.load(p.id, 'manual1')).toEqual(g)
  })

  it('keeps auto and manual slots independent', async () => {
    const s = createSaveStore(memKV())
    const p = await s.createProfile('Aya')
    await s.save(p.id, 'auto', { ...newGame('Aya'), day: 2 })
    await s.save(p.id, 'manual1', { ...newGame('Aya'), day: 9 })
    expect((await s.load(p.id, 'auto'))?.day).toBe(2)
    expect((await s.listSaves(p.id)).map((m) => m.slot)).toEqual(['auto', 'manual1'])
  })

  it('isolates users and deletes only the chosen profile', async () => {
    const kv = memKV()
    const s = createSaveStore(kv)
    const a = await s.createProfile('Aya')
    const b = await s.createProfile('Ben')
    await s.save(a.id, 'auto', newGame('Aya'))
    await s.save(b.id, 'auto', newGame('Ben'))
    expect((await s.load(b.id, 'auto'))?.name).toBe('Ben')
    await s.deleteProfile(a.id)
    expect(await s.load(a.id, 'auto')).toBeNull()
    expect((await s.load(b.id, 'auto'))?.name).toBe('Ben')
    expect((await s.listProfiles()).activeId).toBe(b.id)
  })

  it('returns null for corrupt or future-version saves', async () => {
    const kv = memKV()
    const s = createSaveStore(kv)
    const p = await s.createProfile('Aya')
    kv.data.set(`sd-save:${p.id}:auto`, '{not json')
    expect(await s.load(p.id, 'auto')).toBeNull()
    kv.data.set(`sd-save:${p.id}:auto`, JSON.stringify({ version: 999, savedAt: 0, state: newGame('x') }))
    expect(await s.load(p.id, 'auto')).toBeNull()
  })

  it('rejects empty profile names', async () => {
    await expect(createSaveStore(memKV()).createProfile('  ')).rejects.toThrow()
  })
})

describe('default storage', () => {
  it('uses OpenDesignGameSDK.storage when the host provides it', async () => {
    const mem = new Map<string, unknown>()
    ;(globalThis as Record<string, unknown>).OpenDesignGameSDK = {
      storage: { getJson: (k: string, f: unknown) => mem.get(k) ?? f, setJson: (k: string, v: unknown) => void mem.set(k, v), remove: (k: string) => void mem.delete(k) },
    }
    try {
      await defaultKV.set('sd-x', 'hello')
      expect(mem.get('sd-x')).toBe('hello')
      expect(await defaultKV.get('sd-x')).toBe('hello')
      await defaultKV.remove('sd-x')
      expect(await defaultKV.get('sd-x')).toBeNull()
    } finally { delete (globalThis as Record<string, unknown>).OpenDesignGameSDK }
  })
})

describe('blocked localStorage', () => {
  it('keeps working in memory when localStorage throws (sandboxed iframe)', async () => {
    const real = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new DOMException('blocked', 'SecurityError') } })
    try {
      const s = createSaveStore(localKV)
      const p = await s.createProfile('Aya')
      await s.save(p.id, 'auto', newGame('Aya'))
      expect((await s.load(p.id, 'auto'))?.name).toBe('Aya')
    } finally {
      if (real) Object.defineProperty(globalThis, 'localStorage', real); else delete (globalThis as Record<string, unknown>).localStorage
    }
  })
})

describe('map migration', () => {
  it('moves an old-map field onto the new field and sends player and pets home', async () => {
    const { normalize } = await import('../game/state')
    const s = normalize({ name: 'Old', soil: { '9,13': { watered: true, crop: { id: 'daikon', age: 1 } } }, player: { x: 150, y: 220, facing: 1 }, wild: [{ id: 'w', species: 'fox', x: 1, y: 1 }] })
    expect(s.soil['12,18']?.crop?.id).toBe('daikon')
    expect(s.soil['9,13']).toBeUndefined()
    expect(s.player.x).toBe(4 * 16 + 8)
    expect(s.wild).toEqual([])
    expect(normalize(s).soil['12,18']).toBeDefined() // already migrated: stays put
  })
})
