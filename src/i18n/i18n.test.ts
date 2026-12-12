import { afterEach, describe, expect, it, vi } from 'vitest'
import { en } from './en'
import { ja } from './ja'

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()

describe('localisation dictionaries', () => {
  it('has matching keys', () => {
    expect(Object.keys(ja).sort()).toEqual(Object.keys(en).sort())
  })

  it('has matching placeholders for each key', () => {
    const japanese: Record<string, string> = ja
    for (const [key, text] of Object.entries(en)) {
      expect(placeholders(japanese[key] ?? ''), key).toEqual(placeholders(text))
    }
  })
})

describe('language preference', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('prefers the saved language and persists changes', async () => {
    vi.stubGlobal('window', {})
    vi.stubGlobal('navigator', { language: 'ja-JP' })
    const getItem = vi.fn(() => 'en')
    const setItem = vi.fn()
    vi.stubGlobal('localStorage', { getItem, setItem })

    const { getLang, setLang, t } = await import('./index')
    expect(getItem).toHaveBeenCalledWith('sd-lang')
    expect(getLang()).toBe('en')
    setLang('ja')
    expect(setItem).toHaveBeenCalledWith('sd-lang', 'ja')
    expect(t('item.seed', { name: '大根' })).toBe('大根の種')
  })

  it('uses the browser language and keeps changes in memory with blocked storage', async () => {
    vi.stubGlobal('window', {})
    vi.stubGlobal('navigator', { language: 'ja-JP' })
    vi.stubGlobal('localStorage', undefined)
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() { throw new Error('Storage is blocked') },
    })

    const { getLang, setLang } = await import('./index')
    expect(getLang()).toBe('ja')
    setLang('en')
    expect(getLang()).toBe('en')
  })
})
