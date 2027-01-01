// ============================================================
// The names of the website's pages, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Its section 4.11 has each name in the sentences it stands in: a page is
// `la página Ruta`, and a button that opens it says `Abrir Ruta`.
//
// What a screen reader says begins with the name on the tab, written as it is
// there, so that whoever steers by voice finds it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TabNamesMessages } from './tab-names.messages'

export const MESSAGES = registerCatalog(
  'i18n:tab-names.es',
  {
    // ── The pages, as their tabs show them ──
    home: 'Inicio',
    path: 'Ruta',
    progress: 'Progreso',
    'voice-history': 'Escúchate',
    singing: 'Canto',
    piano: 'Piano',
    guitar: 'Guitarra',
    exercises: 'Ejercicios',
    challenges: 'Retos',
    'ear-lab': 'Ear Lab',
    karaoke: 'Karaoke',
    jam: 'Jam',
    community: 'Comunidad',
    leaderboard: 'Clasificación',
    'studio-night': 'Estudio',
    compose: 'Componer',
    analysis: 'Análisis',
    settings: 'Ajustes',

    // ── The same pages, to a screen reader ──
    full: select({
      path: 'Ruta guiada: El ascenso',
      progress: 'Progreso de tu práctica',
      'voice-history': 'Escúchate: tus tomas guardadas',
      singing: 'Canto: práctica',
      piano: 'Piano con notas que caen',
      guitar: 'Guitarra: práctica',
      exercises: 'Ejercicios de canto',
      jam: 'Jam: sesión en grupo',
      'studio-night': 'Estudio: proyectos de audio',
      compose: 'Componer melodías',
      analysis: 'Análisis de la voz',
    }),

    // ── The four groups of the row at the top ──
    group: select({
      you: 'Tú',
      practice: 'Práctica',
      play: 'Diversión',
      create: 'Creatividad',
      studio: 'Estudio',
    }),
  } satisfies Translation<TabNamesMessages>,
  { sameAsEnglish: ['piano', 'ear-lab', 'karaoke', 'jam'] },
)
