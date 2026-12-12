import { give } from './farm'
import type { GameState } from './state'
import { seasonIndex } from './world'

export type Festival = { season: number; name: string; jp: string; ask: string; reward: number; line: string; thanks: string }
export const FESTIVALS: Festival[] = [
  { season: 0, name: 'Hanami', jp: '花見', ask: 'Bring a bouquet for the cherry-blossom picnic.', reward: 300, line: 'The blossoms are open! The village would love flowers for the picnic.', thanks: 'The whole village sat under the blossoms. Thank you!' },
  { season: 1, name: 'Tanabata', jp: '七夕', ask: 'Bring a jar of jam or pickles for the star festival.', reward: 300, line: 'Tanabata is near. Something homemade for the wish-tree feast would be perfect.', thanks: 'Everyone made wishes by lantern light. Yours smelled delicious!' },
  { season: 2, name: 'Tsukimi', jp: '月見', ask: 'Bring a cooked dish for the moon-viewing feast.', reward: 300, line: 'The harvest moon rises soon. A warm dish would make the feast.', thanks: 'We watched the moon together. What a lovely meal!' },
  { season: 3, name: 'Snow Lantern', jp: '雪灯籠', ask: 'Bring a Friendly (or better) animal friend to the lantern walk.', reward: 300, line: 'Winter lanterns glow tonight. Friends are welcome — furry ones too.', thanks: 'The lanterns shone on happy faces, fur and all.' },
]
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
  if (festivalDone(s)) return 'You already joined this season\'s festival. See you next season!'
  const o = offering(s)
  if (!o) return 'You do not have what the festival needs yet.'
  if (o !== 'friend') give(s, o, -1)
  s.gold += f.reward
  s.flags[festivalKey(s)] = 1
  const all = FESTIVALS.every((x) => s.flags[`fest_${year(s.day)}_${x.season}`])
  if (all) s.flags.yearDone = (s.flags.yearDone ?? 0) + 1
  return `${f.thanks} (+🪙${f.reward})${all ? ' You joined every festival this year — the village is yours at heart. 🌸' : ''}`
}

export const INTRO = [
  'Welcome home. This was your grandparent\'s farm, in the quiet hills of the village. The fields have slept for a long time.',
  'I am the shrine guardian. I woke up when you arrived. Till the soil, plant seeds, and water them every day — crops grow overnight.',
  'Sell what you grow through the shipping box by the house. Pickle, cook and tie flowers into bouquets for more coin.',
  'Wild animals wander the village. Bring them a vegetable or fruit and earn their trust. Each season has a festival — visit me here to join.',
]

export const GOALS: [string, string][] = [
  ['did_till', 'Till some soil (action button on grass in the field)'],
  ['did_plant', 'Plant a seed (pick one in your 🎒 bag)'],
  ['did_water', 'Water your crop'],
  ['did_harvest', 'Harvest a ripe crop'],
  ['did_ship', 'Put something in the shipping box'],
  ['did_pet', 'Pet your animal friend'],
  ['did_craft', 'Craft a pickle, jam, dish or bouquet'],
  ['did_tame', 'Befriend a wild animal'],
]
export const mark = (s: GameState, f: string) => { s.flags[f] = 1 }
