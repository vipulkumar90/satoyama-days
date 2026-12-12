import { getLang, t } from '../i18n'
import { give } from './farm'
import type { GameState } from './state'
import { seasonIndex } from './world'

export type Festival = { season: number; name: string; jp: string; ask: string; reward: number; line: string; thanks: string }
export const FESTIVALS: Festival[] = [
  { season: 0, get name() { return t('festival.hanami.name') }, jp: '花見', get ask() { return t('festival.hanami.ask') }, reward: 300, get line() { return t('festival.hanami.line') }, get thanks() { return t('festival.hanami.thanks') } },
  { season: 1, get name() { return t('festival.tanabata.name') }, jp: '七夕', get ask() { return t('festival.tanabata.ask') }, reward: 300, get line() { return t('festival.tanabata.line') }, get thanks() { return t('festival.tanabata.thanks') } },
  { season: 2, get name() { return t('festival.tsukimi.name') }, jp: '月見', get ask() { return t('festival.tsukimi.ask') }, reward: 300, get line() { return t('festival.tsukimi.line') }, get thanks() { return t('festival.tsukimi.thanks') } },
  { season: 3, get name() { return t('festival.snow.name') }, jp: '雪灯籠', get ask() { return t('festival.snow.ask') }, reward: 300, get line() { return t('festival.snow.line') }, get thanks() { return t('festival.snow.thanks') } },
]
export const festivalTitle = (f: Festival) => t('festival.title', { name: getLang() === 'ja' ? f.jp : `${f.name} ${f.jp}` })
const year = (day: number) => Math.floor((day - 1) / 28)
export const festivalKey = (s: GameState) => `fest_${year(s.day)}_${seasonIndex(s.day)}`
export const currentFestival = (s: GameState) => FESTIVALS[seasonIndex(s.day)]
export const festivalDone = (s: GameState) => !!s.flags[festivalKey(s)]

/** The offering item id the player could hand over right now, or 'friend' for the winter walk, or null. */
export function offering(s: GameState): string | null {
  const f = currentFestival(s)
  if (f.season === 3) return s.pets.some((p) => p.phase >= 2) ? 'friend' : null
  const prefix = f.season === 0 ? ['bq:'] : f.season === 1 ? ['jam:', 'pickle:'] : ['dish:']
  return Object.keys(s.inventory).find((id) => s.inventory[id] > 0 && prefix.some((p) => id.startsWith(p))) ?? null
}

export function giveOffering(s: GameState): string {
  const f = currentFestival(s)
  if (festivalDone(s)) return t('festival.already')
  const o = offering(s)
  if (!o) return t('festival.missing')
  if (o !== 'friend') give(s, o, -1)
  s.gold += f.reward
  s.flags[festivalKey(s)] = 1
  const all = FESTIVALS.every((x) => s.flags[`fest_${year(s.day)}_${x.season}`])
  if (all) s.flags.yearDone = (s.flags.yearDone ?? 0) + 1
  return `${f.thanks} (+🪙${f.reward})${all ? t('festival.year') : ''}`
}

export const INTRO = [
  'intro.1',
  'intro.2',
  'intro.3',
  'intro.4',
]

export const GOALS: [string, string][] = [
  ['did_till', 'goal.till'],
  ['did_plant', 'goal.plant'],
  ['did_water', 'goal.water'],
  ['did_harvest', 'goal.harvest'],
  ['did_ship', 'goal.ship'],
  ['did_pet', 'goal.pet'],
  ['did_craft', 'goal.craft'],
  ['did_tame', 'goal.tame'],
]
export const mark = (s: GameState, f: string) => { s.flags[f] = 1 }
