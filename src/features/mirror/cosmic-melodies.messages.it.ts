// ============================================================
// Sing the Universe, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.9). `Universo` has its capital, as Italian astronomers write the
// one they measure, and a `pulsar` is feminine. The note keeps the app's name,
// `B♭`, and `la nota` its pronoun, `Tienila` (section 5).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { CosmicMessages } from './cosmic-melodies.messages'

export const MESSAGES = registerCatalog('i18n:cosmic.it', {
  // ── The three to pick from ──
  title: 'Canta l’Universo',
  lede: 'Brevi melodie nate da veri dati del cosmo, adattate alla tua estensione. Ascolta, poi canta\u00a0tu.',
  melody: select({
    orion: 'Il sorgere di Orione',
    'pulsar-clock': 'L’orologio delle pulsar',
    perseus: 'La nota di Perseo',
  }),
  blurb: select({
    orion:
      'La cintura e le spalle di Orione, cantate secondo la loro declinazione: un semitono per ogni grado di\u00a0cielo.',
    'pulsar-clock':
      'Cinque pulsar celebri: la frequenza di rotazione di ognuna, trasposta di ottava in ottava fino alla tua\u00a0voce.',
    perseus:
      'La nota più grave mai osservata nell’Universo: il buco nero dell’ammasso di Perseo canticchia la nota B♭. Tienila, 57\u00a0ottave più\u00a0in\u00a0alto.',
  }),
  source: select({
    orion: 'Posizioni delle stelle: ESA Gaia\u00a0/\u00a0Hipparcos',
    'pulsar-clock': 'Rotazioni: catalogo delle pulsar\u00a0dell’ATNF',
    perseus: 'Telescopio a raggi X Chandra della NASA\u00a0(2003)',
  }),
  back: select({
    results: 'Torna ai risultati',
    mirror: 'Torna a Voice Mirror',
  }),
  noMic:
    'Il microfono non si è acceso. Controlla nel browser che l’accesso al microfono sia consentito, poi\u00a0riprova.',

  // ── Singing one ──
  noteOf: 'Nota {n} di {all}: {note} (in qualsiasi\u00a0ottava)',

  // ── The score ──
  share: 'Condividi',
  copyHint: 'Copia l’immagine della scheda negli appunti',
  another: 'Cantane un’altra',
  done: 'Fine',
} satisfies Translation<CosmicMessages>)
