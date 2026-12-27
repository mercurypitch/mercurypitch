// ============================================================
// The Karaoke studio's Sing view, in Italian (it-IT): listening, and what it found
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// The songs that fit are `le più simili`. How sure the app is of one is said
// of `la somiglianza`: `Certa`, `Forte`, `Media`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSingMessages } from './karaoke-sing.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-sing.it', {
  // ── Listening ──
  start: 'Inizia a cantare',
  tapToStart: 'Tocca, poi canta o\u00a0canticchia',
  singing: 'Il microfono ascolta…',
  matching: 'Ricerca in base alla tua\u00a0melodia…',
  stopAndMatch: 'Interrompi e cerca',

  // ── What it may do, and where it looks ──
  // `La più simile` is a song or a melody, both feminine.
  openBest: 'Apri subito la più simile a quello che canti',
  // It stands under the line above: from how sure it must be.
  threshold: 'Somiglianza minima:\u00a0{percent}',
  melodies: 'Melodie',
  stems: 'Canzoni',

  // ── The songs that fit so far, while the singer sings ──
  liveMatches: plural({
    one: 'Le più simili finora ({n}\u00a0nota)',
    many: 'Le più simili finora ({n}\u00a0di note)',
    other: 'Le più simili finora ({n}\u00a0note)',
  }),
  openSong: 'Apri “{song}”',

  // ── Why it stopped: a card over the view ──
  trouble: select({
    microphone:
      'Serve l’accesso al microfono. Consentilo nelle impostazioni, poi\u00a0riprova.',
    melody: 'Nessuna melodia rilevata. Prova a cantare qualche\u00a0nota!',
    matching:
      'La ricerca non è riuscita. Prova a cantare una frase più\u00a0breve.',
    match:
      'Nessuna canzone simile. Prova a cantare in modo più chiaro, o prova un’altra\u00a0melodia.',
  }),

  // ── The songs it found ──
  results: 'Le più simili a quello che canti',
  noResults: 'Nessuna canzone simile.\u00a0Riprova!',
  certain: 'Certa',
  high: 'Forte',
  medium: 'Media',
  low: 'Debole',
  weak: 'Molto debole',
  library: 'Libreria',
  practice: 'Esercitati su questa melodia',
} satisfies Translation<KaraokeSingMessages>)
