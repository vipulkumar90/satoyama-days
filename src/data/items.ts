import { getLang, t } from '../i18n'

export type CropDef = { id: string; name: string; jp: string; icon: string; kind: 'veg' | 'fruit' | 'flower'; seasons: number[]; days: number; price: number; seed: number; color: string }
const S = { spring: 0, summer: 1, autumn: 2, winter: 3 }

export const CROPS: CropDef[] = [
  { id: 'daikon', name: 'Daikon', jp: '大根', icon: '🥕', kind: 'veg', seasons: [S.spring, S.winter], days: 3, price: 35, seed: 15, color: '#f4f1e8' },
  { id: 'eggplant', name: 'Eggplant', jp: '茄子', icon: '🍆', kind: 'veg', seasons: [S.summer], days: 4, price: 45, seed: 20, color: '#6a3d8f' },
  { id: 'tomato', name: 'Tomato', jp: 'トマト', icon: '🍅', kind: 'veg', seasons: [S.summer], days: 4, price: 40, seed: 20, color: '#d9442f' },
  { id: 'strawberry', name: 'Strawberry', jp: 'いちご', icon: '🍓', kind: 'fruit', seasons: [S.spring], days: 4, price: 55, seed: 25, color: '#e5384f' },
  { id: 'kabocha', name: 'Kabocha', jp: 'かぼちゃ', icon: '🎃', kind: 'veg', seasons: [S.autumn], days: 5, price: 70, seed: 30, color: '#e0902f' },
  { id: 'edamame', name: 'Edamame', jp: '枝豆', icon: '🫛', kind: 'veg', seasons: [S.summer, S.autumn], days: 3, price: 30, seed: 12, color: '#6fb05c' },
  { id: 'ginger', name: 'Ginger', jp: '生姜', icon: '🫚', kind: 'veg', seasons: [S.autumn], days: 4, price: 50, seed: 22, color: '#e3c98b' },
  { id: 'cabbage', name: 'Cabbage', jp: 'キャベツ', icon: '🥬', kind: 'veg', seasons: [S.spring, S.autumn, S.winter], days: 4, price: 38, seed: 16, color: '#9ed26b' },
  { id: 'cosmos', name: 'Cosmos', jp: 'コスモス', icon: '🌸', kind: 'flower', seasons: [S.autumn], days: 3, price: 30, seed: 12, color: '#f08fb5' },
  { id: 'primrose', name: 'Sakura-sō', jp: '桜草', icon: '🌷', kind: 'flower', seasons: [S.spring], days: 3, price: 32, seed: 12, color: '#f4a3d0' },
  { id: 'sunflower', name: 'Sunflower', jp: 'ひまわり', icon: '🌻', kind: 'flower', seasons: [S.summer], days: 4, price: 38, seed: 16, color: '#f2c230' },
  { id: 'hydrangea', name: 'Hydrangea', jp: '紫陽花', icon: '💠', kind: 'flower', seasons: [S.summer], days: 5, price: 50, seed: 22, color: '#6c8fe0' },
]
export const localName = ({ name, jp }: { name: string; jp: string }) => getLang() === 'ja' ? jp : name
export const cropDef = (id: string) => CROPS.find((c) => c.id === id)

/** Orchard trees on the map: fruit ripens every 2 days while in season. */
export const FRUIT_TREES = [
  { id: 'persimmon', name: 'Persimmon', jp: '柿', icon: '🍊', season: S.autumn, price: 60, x: 28, y: 10, color: '#e8802a' },
  { id: 'ume', name: 'Ume plum', jp: '梅', icon: '🫐', season: S.spring, price: 45, x: 31, y: 9, color: '#b8587a' },
  { id: 'mikan', name: 'Mikan', jp: '蜜柑', icon: '🍊', season: S.winter, price: 50, x: 50, y: 24, color: '#f0a030' },
] as const

export type Dish = { id: string; name: string; icon: string; needs: Record<string, number>; price: number }
export const DISHES: Dish[] = [
  { id: 'onigiri', get name() { return t('dish.onigiri') }, icon: '🍙', needs: { edamame: 2 }, price: 110 },
  { id: 'salad', get name() { return t('dish.salad') }, icon: '🥗', needs: { tomato: 1, cabbage: 1, daikon: 1 }, price: 150 },
  { id: 'tempura', get name() { return t('dish.tempura') }, icon: '🍤', needs: { eggplant: 1, kabocha: 1 }, price: 190 },
  { id: 'nabe', get name() { return t('dish.nabe') }, icon: '🍲', needs: { cabbage: 1, daikon: 1, ginger: 1 }, price: 210 },
  { id: 'daifuku', get name() { return t('dish.daifuku') }, icon: '🍡', needs: { strawberry: 2 }, price: 170 },
]

export type ItemInfo = { id: string; name: string; icon: string; price: number; group: 'seed' | 'crop' | 'product' | 'bouquet' }

/** Bouquet ids look like `bq:cosmos+cosmos+sunflower` (sorted). Value: stems x1.3, +20% same-flower, +40% three kinds. */
export function bouquetPrice(stems: string[]) {
  const base = stems.reduce((n, id) => n + (cropDef(id)?.price ?? 0), 0)
  const kinds = new Set(stems).size
  return Math.round(base * 1.3 * (kinds === 1 ? 1.2 : kinds === stems.length ? 1.4 : 1))
}
export const bouquetId = (stems: string[]) => `bq:${[...stems].sort().join('+')}`

export function itemInfo(id: string): ItemInfo {
  const [head, rest = ''] = id.split(/:(.*)/s)
  if (head === 'seed') { const c = cropDef(rest); return { id, name: t('item.seed', { name: c ? localName(c) : rest }), icon: '🌱', price: Math.floor((c?.seed ?? 0) / 2), group: 'seed' } }
  if (head === 'pickle' || head === 'jam') {
    const c = cropDef(rest) ?? FRUIT_TREES.find((f) => f.id === rest)
    const base = c?.price ?? 0
    return head === 'pickle'
      ? { id, name: t('item.pickle', { name: c ? localName(c) : rest }), icon: '🥒', price: base * 2 + 10, group: 'product' }
      : { id, name: t('item.jam', { name: c ? localName(c) : rest }), icon: '🍯', price: base * 2 + 15, group: 'product' }
  }
  if (head === 'dish') { const d = DISHES.find((x) => x.id === rest); return { id, name: d?.name ?? rest, icon: d?.icon ?? '🍽️', price: d?.price ?? 0, group: 'product' } }
  if (head === 'bq') { const stems = rest.split('+'); return { id, name: t('item.bouquet', { flowers: stems.map((s) => { const crop = cropDef(s); return crop ? localName(crop) : s }).join(getLang() === 'ja' ? '、' : ', ') }), icon: '💐', price: bouquetPrice(stems), group: 'bouquet' } }
  if (head === 'gift') {
    const key = `gift.${rest}`, label = t(key)
    return { id, name: label === key ? rest : label, icon: '🎁', price: 25, group: 'product' }
  }
  const c = cropDef(id) ?? FRUIT_TREES.find((f) => f.id === id)
  return { id, name: c ? localName(c) : id, icon: c?.icon ?? '❔', price: c?.price ?? 0, group: 'crop' }
}
