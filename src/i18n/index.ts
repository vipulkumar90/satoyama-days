import { useSyncExternalStore } from 'react'
import { en } from './en'
import { ja } from './ja'

export type Lang = 'en' | 'ja'

const STORAGE_KEY = 'sd-lang'
const dictionaries: Record<Lang, Record<string, string>> = { en, ja }
const listeners = new Set<() => void>()

function initialLang(): Lang {
  if (typeof window === 'undefined') return 'en'
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'ja') return saved
  } catch {
    // Storage can be unavailable in sandboxed frames.
  }
  return typeof navigator !== 'undefined' && navigator.language.startsWith('ja') ? 'ja' : 'en'
}

let lang = initialLang()

export function getLang(): Lang {
  return lang
}

export function setLang(next: Lang): void {
  try {
    if (typeof window !== 'undefined') localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // The in-memory language still changes.
  }
  if (lang === next) return
  lang = next
  listeners.forEach((listener) => listener())
}

export function t(key: string, vars?: Record<string, string | number>): string {
  const dict = dictionaries[getLang()]
  if (!Object.hasOwn(dict, key)) return key
  return dict[key].replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    vars && Object.hasOwn(vars, name) ? String(vars[name]) : placeholder,
  )
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, getLang)
}
