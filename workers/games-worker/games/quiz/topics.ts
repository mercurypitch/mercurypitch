// ============================================================
// Kviz na Eks topic & preset catalog — shared safely with client UI (no answers)
// ============================================================

import type { QuizPresetId, QuizTopic } from './types'

export interface QuizPreset {
  id: QuizPresetId
  name: string
  enName: string
  description: string
}

export const QUIZ_PRESETS: readonly QuizPreset[] = [
  {
    id: 'all',
    name: 'Sve skupa',
    enName: 'Everything',
    description: 'Sve teme i svi formati pitanja',
  },
  {
    id: 'party_fun',
    name: 'Party i lude priče',
    enName: 'Party & Wild Insights',
    description: 'Paprene priče, Guinness rekordi, procjene i 2 laži',
  },
  {
    id: 'croatia',
    name: 'Hrvatski miks',
    enName: 'Croatian Mix',
    description: 'Hrvatski apsurdi, hrana, Jadran, glazba, sport i izumi',
  },
  {
    id: 'hard',
    name: 'Za kvizaše',
    enName: 'Pub Quiz Hard',
    description:
      'Teža runda iz hrvatske i svjetske opće kulture za iskusnu ekipu',
  },
  {
    id: 'world_history',
    name: 'Svijet i povijest',
    enName: 'World & History',
    description: 'Opća kultura, luda povijest, geografija i rekordi',
  },
  {
    id: 'estimates',
    name: 'Samo procjene',
    enName: 'Estimates Only',
    description: 'Klizač i najbliži broj nosi bodove',
  },
  {
    id: 'voice_demo',
    name: 'Potjera demo (glas)',
    enName: 'Host Voice Demo',
    description: '12 pitanja s hrvatskim glasom voditelja · prvo čita, pa sat',
  },
]

export const ALL_QUIZ_PRESET_IDS: readonly QuizPresetId[] = QUIZ_PRESETS.map(
  (p) => p.id,
)

export function isQuizPresetId(raw: unknown): raw is QuizPresetId {
  return (
    typeof raw === 'string' &&
    ALL_QUIZ_PRESET_IDS.indexOf(raw as QuizPresetId) !== -1
  )
}

export function presetNameOf(id: QuizPresetId): string {
  return QUIZ_PRESETS.find((p) => p.id === id)?.name ?? 'Sve skupa'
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
