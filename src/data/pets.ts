import { t } from '../i18n'
import type { Pet } from '../game/state'

export type Species = { id: string; name: string; jp: string; icon: string; adoptable: boolean; likes: string; pet: string; body: string; belly: string; accent: string; gift: string[] }
export const SPECIES: Species[] = [
  { id: 'shiba', name: 'Shiba dog', jp: '柴犬', icon: '🐕', adoptable: true, likes: 'edamame', pet: 'Mochi', body: '#e0a050', belly: '#fbeccc', accent: '#b87a30', gift: ['gift:Old coin', 'daikon'] },
  { id: 'cat', name: 'Cat', jp: '猫', icon: '🐈', adoptable: true, likes: 'strawberry', pet: 'Tama', body: '#8d8d96', belly: '#f2f2f2', accent: '#5f5f68', gift: ['cosmos', 'primrose'] },
  { id: 'kuma', name: 'Bear cub', jp: '熊', icon: '🐻', adoptable: true, likes: 'persimmon', pet: 'Kuma', body: '#6b4a32', belly: '#b08a60', accent: '#3b2a20', gift: ['gift:Honeycomb', 'persimmon'] },
  { id: 'tanuki', name: 'Tanuki', jp: '狸', icon: '🦝', adoptable: false, likes: 'mikan', pet: 'Pon', body: '#8a6a4a', belly: '#d9c4a0', accent: '#3b2a20', gift: ['gift:Lucky leaf', 'ginger'] },
  { id: 'fox', name: 'Fox', jp: '狐', icon: '🦊', adoptable: false, likes: 'tomato', pet: 'Kon', body: '#d9692e', belly: '#fbeccc', accent: '#f4f1e8', gift: ['gift:Fox charm', 'hydrangea'] },
  { id: 'rabbit', name: 'Rabbit', jp: '兎', icon: '🐇', adoptable: false, likes: 'cabbage', pet: 'Usagi', body: '#f4f1e8', belly: '#ffffff', accent: '#f4a3d0', gift: ['gift:Clover', 'cabbage'] },
]
export const species = (id: string) => SPECIES.find((s) => s.id === id)!
export const petName = ({ species: id, name }: Pick<Pet, 'species' | 'name'>) => {
  const sp = species(id)
  return name === sp.pet ? t(`petName.${id}`) : name
}

/** Affection phases: enter phase i at PHASES[i] affection. Behaviour and reward per phase are listed in PHASE_INFO. */
export const PHASES = [0, 15, 35, 60, 85]
export const PHASE_INFO = [
  { get name() { return t('phase.wary') }, reward: 0, get note() { return t('phase.wary.note') } },
  { get name() { return t('phase.curious') }, reward: 20, get note() { return t('phase.curious.note') } },
  { get name() { return t('phase.friendly') }, reward: 50, get note() { return t('phase.friendly.note') } },
  { get name() { return t('phase.buddy') }, reward: 100, get note() { return t('phase.buddy.note') } },
  { get name() { return t('phase.best') }, reward: 200, get note() { return t('phase.best.note') } },
]
export const phaseOf = (affection: number) => PHASES.reduce((p, at, i) => (affection >= at ? i : p), 0)

export function makePet(speciesId: string, x = 0, y = 0, affection = 0): Pet {
  const sp = species(speciesId)
  return { id: `${speciesId}-${Math.random().toString(36).slice(2, 7)}`, species: speciesId, name: sp.pet, affection, phase: phaseOf(affection), petted: false, fed: false, x, y }
}
