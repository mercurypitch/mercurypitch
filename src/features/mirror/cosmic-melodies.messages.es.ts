// ============================================================
// Sing the Universe, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.9). Missions, places and catalogs are named as ESA and NASA name
// them in Spanish: `cúmulo de Perseo`, `Observatorio de rayos X Chandra`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { CosmicMessages } from './cosmic-melodies.messages'

export const MESSAGES = registerCatalog('i18n:cosmic.es', {
  // ── The three to pick from ──
  title: 'Canta el universo',
  lede: 'Melodías cortas hechas con datos reales del cosmos y ajustadas a tu rango. Escúchalas y luego repítelas.',
  melody: select({
    orion: 'El ascenso de Orión',
    'pulsar-clock': 'El reloj de púlsares',
    perseus: 'La nota de Perseo',
  }),
  blurb: select({
    orion:
      'El cinturón y los hombros de Orión, cantados según su declinación: un semitono por cada grado de cielo.',
    'pulsar-clock':
      'Cinco púlsares famosos: la frecuencia de giro de cada uno, llevada por octavas hasta tu\u00a0voz.',
    perseus:
      'La nota más grave observada en el universo: el agujero negro del cúmulo de Perseo tararea un B♭. Mantenla, 57\u00a0octavas más\u00a0arriba.',
  }),
  source: select({
    orion: 'Posiciones de las estrellas: ESA Gaia\u00a0/\u00a0Hipparcos',
    'pulsar-clock': 'Velocidades de giro: catálogo de púlsares\u00a0ATNF',
    perseus: 'Observatorio de rayos X Chandra de la NASA\u00a0(2003)',
  }),
  back: select({
    results: 'Volver a los resultados',
    mirror: 'Volver a Voice Mirror',
  }),
  noMic:
    'No se ha podido abrir el micrófono. Comprueba el permiso del micrófono en el navegador y vuelve a intentarlo.',

  // ── Singing one ──
  noteOf: 'Nota {n} de {all}: {note} (vale cualquier\u00a0octava)',

  // ── The score ──
  share: 'Compartir',
  copyHint: 'Copiar la imagen de la tarjeta al portapapeles',
  another: 'Cantar otra',
  done: 'Hecho',
} satisfies Translation<CosmicMessages>)
