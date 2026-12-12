import { SAVE_VERSION, type GameState } from '../game/state'

/** Async key-value store. Production: window.OpenDesignGameSDK.storage when present, else localStorage. */
export type KV = {
  get(key: string): Promise<string | null>
  set(key: string, value: string): Promise<void>
  remove(key: string): Promise<void>
}

export const localKV: KV = {
  get: async (k) => localStorage.getItem(k),
  set: async (k, v) => localStorage.setItem(k, v),
  remove: async (k) => localStorage.removeItem(k),
}

export type Profile = { id: string; name: string; createdAt: number }
export type ProfileList = { profiles: Profile[]; activeId: string | null }
export const SLOTS = ['auto', 'manual1', 'manual2', 'manual3'] as const
export type Slot = (typeof SLOTS)[number]
export type SaveMeta = { slot: Slot; savedAt: number; day: number; name: string; gold: number }
type SaveFile = { version: number; savedAt: number; state: GameState }

// Storage keys are prefixed: all github.io sites share one origin (see CLAUDE.md).
const PROFILES = 'sd-profiles'
const saveKey = (profileId: string, slot: Slot) => `sd-save:${profileId}:${slot}`

export function createSaveStore(kv: KV = localKV, now: () => number = Date.now) {
  async function readProfiles(): Promise<ProfileList> {
    try {
      const raw = await kv.get(PROFILES)
      const v = raw ? JSON.parse(raw) : null
      if (v && Array.isArray(v.profiles)) return v as ProfileList
    } catch {
      /* corrupt profile list: start fresh rather than crash */
    }
    return { profiles: [], activeId: null }
  }
  const writeProfiles = (p: ProfileList) => kv.set(PROFILES, JSON.stringify(p))

  return {
    listProfiles: readProfiles,

    async createProfile(name: string): Promise<Profile> {
      const trimmed = name.trim().slice(0, 20)
      if (!trimmed) throw new Error('Profile name required')
      const list = await readProfiles()
      const profile: Profile = { id: `p${now().toString(36)}${list.profiles.length}`, name: trimmed, createdAt: now() }
      await writeProfiles({ profiles: [...list.profiles, profile], activeId: profile.id })
      return profile
    },

    async setActive(id: string) {
      const list = await readProfiles()
      if (!list.profiles.some((p) => p.id === id)) throw new Error('Unknown profile')
      await writeProfiles({ ...list, activeId: id })
    },

    async deleteProfile(id: string) {
      const list = await readProfiles()
      await Promise.all(SLOTS.map((s) => kv.remove(saveKey(id, s))))
      const profiles = list.profiles.filter((p) => p.id !== id)
      await writeProfiles({ profiles, activeId: list.activeId === id ? (profiles[0]?.id ?? null) : list.activeId })
    },

    async save(profileId: string, slot: Slot, state: GameState) {
      const file: SaveFile = { version: SAVE_VERSION, savedAt: now(), state }
      await kv.set(saveKey(profileId, slot), JSON.stringify(file))
    },

    /** Returns null for a missing, corrupt or newer-version save (never throws). */
    async load(profileId: string, slot: Slot): Promise<GameState | null> {
      try {
        const raw = await kv.get(saveKey(profileId, slot))
        if (!raw) return null
        const f = JSON.parse(raw) as SaveFile
        if (!f || typeof f.version !== 'number' || f.version > SAVE_VERSION || !f.state) return null
        return f.state // shortcut: no migrations yet; add a version->version map when SAVE_VERSION > 1
      } catch {
        return null
      }
    },

    async listSaves(profileId: string): Promise<SaveMeta[]> {
      const out: SaveMeta[] = []
      for (const slot of SLOTS) {
        try {
          const raw = await kv.get(saveKey(profileId, slot))
          if (!raw) continue
          const f = JSON.parse(raw) as SaveFile
          out.push({ slot, savedAt: f.savedAt, day: f.state.day, name: f.state.name, gold: f.state.gold })
        } catch {
          /* skip corrupt slot */
        }
      }
      return out
    },
  }
}
export type SaveStore = ReturnType<typeof createSaveStore>
