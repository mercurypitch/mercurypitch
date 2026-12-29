// ============================================================
// Kviz na Eks topic & preset catalog — shared safely with client UI (no answers)
// ============================================================

import type { GamesLocale } from '../../src/i18n'
import type { QuizPresetId, QuizTopic } from './types'

export interface QuizPreset {
  id: QuizPresetId
  name: string
  enName: string
  description: string
  enDescription: string
  hrOnly?: boolean
}

export const QUIZ_PRESETS: readonly QuizPreset[] = [
  {
    id: 'all',
    name: 'Sve skupa',
    enName: 'Everything',
    description: 'Sve teme i svi formati pitanja',
    enDescription: 'All topics and all five party formats mixed together',
  },
  {
    id: 'party_fun',
    name: 'Party i lude priče',
    enName: 'Party & Wild Insights',
    description: 'Paprene priče, Guinness rekordi, procjene i 2 laži',
    enDescription: 'Spicy stories, Guinness records, estimates, and 2 Lies',
  },
  {
    id: 'croatia',
    name: 'Hrvatski miks',
    enName: 'Croatian Mix',
    description: 'Hrvatski apsurdi, hrana, Jadran, glazba, sport i izumi',
    enDescription: 'Croatian absurdities, food, Adriatic, music, and sports',
    hrOnly: true,
  },
  {
    id: 'hard',
    name: 'Za kvizaše',
    enName: 'Pub Quiz Hard',
    description:
      'Teža runda iz hrvatske i svjetske opće kulture za iskusnu ekipu',
    enDescription: 'Tougher general-knowledge round for seasoned quiz teams',
  },
  {
    id: 'world_history',
    name: 'Svijet i povijest',
    enName: 'World & History',
    description: 'Opća kultura, luda povijest, geografija i rekordi',
    enDescription: 'World culture, wild history, geography, and records',
  },
  {
    id: 'estimates',
    name: 'Samo procjene',
    enName: 'Estimates Only',
    description: 'Klizač i najbliži broj nosi bodove',
    enDescription: 'Slider round where the closest guess takes the points',
  },
  {
    id: 'voice_demo',
    name: 'Potjera demo (glas)',
    enName: 'Host Voice Demo (HR)',
    description: '12 pitanja s hrvatskim glasom voditelja · prvo čita, pa sat',
    enDescription:
      '12 Croatian-voiced questions · reads aloud before the clock',
    hrOnly: true,
  },
]

export const ALL_QUIZ_PRESET_IDS: readonly QuizPresetId[] = QUIZ_PRESETS.map(
  (p) => p.id,
)

export function presetsForPack(
  pack: GamesLocale | undefined,
): readonly QuizPreset[] {
  return pack === 'en' ? QUIZ_PRESETS.filter((p) => !p.hrOnly) : QUIZ_PRESETS
}

export function isQuizPresetId(raw: unknown): raw is QuizPresetId {
  return (
    typeof raw === 'string' &&
    ALL_QUIZ_PRESET_IDS.indexOf(raw as QuizPresetId) !== -1
  )
}

export function presetNameOf(
  id: QuizPresetId,
  locale: GamesLocale | undefined = 'hr',
): string {
  const found = QUIZ_PRESETS.find((p) => p.id === id)
  if (found === undefined) return locale === 'en' ? 'Everything' : 'Sve skupa'
  return locale === 'en' ? found.enName : found.name
}

export function presetDescriptionOf(
  id: QuizPresetId,
  locale: GamesLocale | undefined = 'hr',
): string {
  const found = QUIZ_PRESETS.find((p) => p.id === id)
  if (found === undefined) return ''
  return locale === 'en' ? found.enDescription : found.description
}

export const QUIZ_TOPICS_HR: readonly QuizTopic[] = [
  {
    id: 'hr-apsurdi',
    name: 'Hrvatski apsurdi i zakoni',
    enName: 'Croatian Absurdities',
  },
  {
    id: 'hrana-pice',
    name: 'Hrana, piće i kafana',
    enName: 'Food, Drink & Cafe',
  },
  {
    id: 'jadran',
    name: 'Jadran, otoci i gradovi',
    enName: 'Adriatic & Cities',
  },
  {
    id: 'pop-muzika',
    name: 'Glazba, film i trash',
    enName: 'Music, Film & Pop',
  },
  {
    id: 'sport-drama',
    name: 'Sport i navijačke legende',
    enName: 'Sports & Legends',
  },
  {
    id: 'cijene-brojke',
    name: 'Procjene i lude brojke',
    enName: 'Wild Estimates',
  },
  {
    id: 'izumi-svijet',
    name: 'Izumi i tko je prvi',
    enName: 'Inventions & Firsts',
  },
  {
    id: 'vizualno',
    name: 'Vizualna i likovna runda',
    enName: 'Visual Round',
  },
  {
    id: 'guinness-rekordi',
    name: 'Guinness i bizarne brojke',
    enName: 'Guinness & Bizarre Numbers',
  },
  {
    id: 'papreno-party',
    name: 'Papreno, dejtanje i noćne priče',
    enName: 'Spicy, Dating & Late-Night',
  },
  {
    id: 'svijet-povijest',
    name: 'Svijet, povijest i opća kultura',
    enName: 'World, History & General',
  },
]
