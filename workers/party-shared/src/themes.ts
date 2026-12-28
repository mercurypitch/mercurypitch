// ============================================================
// Party shared theme catalog — reusable across Party Games & Karaoke Party
// ============================================================

export type PartyThemeId = 'obsidian' | 'neon' | 'velvet' | 'cobalt'

export const DEFAULT_PARTY_THEME: PartyThemeId = 'obsidian'

export const PARTY_THEME_IDS: readonly PartyThemeId[] = [
  'obsidian',
  'neon',
  'velvet',
  'cobalt',
]

export interface PartyThemeMeta {
  id: PartyThemeId
  name: string
  bg: string
  swatchBg: string
  dotA: string
  dotB: string
  metaColor: string
}

export const PARTY_THEMES: readonly PartyThemeMeta[] = [
  {
    id: 'obsidian',
    name: 'Obsidian',
    bg: '#0a0c10',
    swatchBg: '#0a0c10',
    dotA: '#f4f7fb',
    dotB: '#6cb2ff',
    metaColor: '#0a0c10',
  },
  {
    id: 'neon',
    name: 'Neon Party',
    bg: '#130822',
    swatchBg: '#190a2e',
    dotA: 'linear-gradient(120deg, #ff6ec7, #ffb86c, #58f0c8)',
    dotB: '#ffffff',
    metaColor: '#130822',
  },
  {
    id: 'velvet',
    name: 'Velvet',
    bg: '#0f0d10',
    swatchBg: '#161217',
    dotA: '#f6f0e8',
    dotB: '#f27d42',
    metaColor: '#0f0d10',
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    bg: '#080c18',
    swatchBg: '#0d152b',
    dotA: '#1c66ff',
    dotB: '#ff8426',
    metaColor: '#080c18',
  },
]

export function isPartyThemeId(raw: unknown): raw is PartyThemeId {
  return (
    raw === 'obsidian' || raw === 'neon' || raw === 'velvet' || raw === 'cobalt'
  )
}

export function partyThemeMeta(id: PartyThemeId): PartyThemeMeta {
  for (let i = 0; i < PARTY_THEMES.length; i += 1) {
    const item = PARTY_THEMES[i]
    if (item !== undefined && item.id === id) return item
  }
  return PARTY_THEMES[0] as PartyThemeMeta
}
