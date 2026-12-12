export const C = {
  grassA: '#7bb661', soil: '#8a5a3b', soilD: '#6e4529', soilW: '#5e3b24', soilL: '#a8734d',
  trunk: '#6b4328', trunkL: '#8a5c38', wood: '#b07a4a', woodD: '#8b5e34', plaster: '#f1e6cf', roof: '#b9503c', roofD: '#933e2d',
  ink: '#2b1d17', white: '#ffffff', shadow: 'rgba(40,25,15,0.28)', leaf: '#4f8f46', leafD: '#3a7035', leafL: '#6fb05c',
} as const

export type SeasonPal = {
  grass: [string, string, string] // base, shadow, light
  tuft: string
  path: [string, string, string]
  water: [string, string, string] // deep, mid, light
  leaf: [string, string, string] // dark, mid, light
  blossom: [string, string, string]
  flowers: string[]
  snow: boolean
}
export const SEASON_PAL: SeasonPal[] = [
  { grass: ['#86c45c', '#72b04e', '#9bd36b'], tuft: '#5e9c41', path: ['#e1c28a', '#cfa970', '#ecd3a0'], water: ['#4a93c6', '#62aedb', '#a4dcf2'], leaf: ['#3f8a3b', '#5aa84a', '#86c867'], blossom: ['#e58fab', '#f4b6c8', '#fbe0e9'], flowers: ['#f7e26b', '#ffffff', '#f4a3d0', '#a9c8ff'], snow: false },
  { grass: ['#68b551', '#55a047', '#80c95f'], tuft: '#468c3b', path: ['#dcbc82', '#c8a269', '#e9cf9b'], water: ['#3f8fc4', '#58aedc', '#9bdcf4'], leaf: ['#2f7a34', '#47963f', '#6bb552'], blossom: ['#3f8f3a', '#55a64a', '#7cc263'], flowers: ['#f2c230', '#e5384f', '#ffffff', '#6c8fe0'], snow: false },
  { grass: ['#b4b857', '#9fa64a', '#c8cc6c'], tuft: '#8a8f3c', path: ['#d6b57e', '#c19b64', '#e4c993'], water: ['#4f8ab0', '#66a3c6', '#a9d3e6'], leaf: ['#c4631f', '#e08a2e', '#f2b04a'], blossom: ['#b8452a', '#d9642f', '#f0953f'], flowers: ['#f08fb5', '#e8a23a', '#ffffff', '#b583d9'], snow: false },
  { grass: ['#e4ecf1', '#ccdae4', '#f7fafc'], tuft: '#b4c6d4', path: ['#d8cdb8', '#c2b59b', '#e8e0cf'], water: ['#5f93b8', '#7fb0cf', '#cfe8f4'], leaf: ['#2f5a45', '#3f7556', '#5c9272'], blossom: ['#5a4a42', '#7a6458', '#9a8678'], flowers: ['#ffffff'], snow: true },
]
export const SKIN = ['#fbe3cf', '#f1c9a5', '#d9a273', '#b87a4b', '#8d5a36', '#5f3b24']
export const HAIR = ['#2b1d17', '#5a3a22', '#a8672f', '#d9b25f', '#c7503d', '#8a8f99', '#e8a3c0', '#4a6fa5', '#3f8f6b', '#f2f2f2']
export const OUTFIT = ['#4f7fbf', '#c4553f', '#5ea36a', '#e0b13e', '#8a62b8', '#d97aa0', '#3f3f4a', '#f2efe6']
export const EYES = ['#2b1d17', '#4a6fa5', '#3f8f6b', '#7a4a2a', '#8a62b8', '#5a8f8f', '#c7503d', '#444444']
