// ============================================================
// The alley, in Italian (it-IT): the rooms' doors
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The venues' names stay as they are, so a door reads "Canto · Retro
// Analog Studio".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyMessages } from './alley.messages'

export const MESSAGES = registerCatalog(
  'i18n:alley.it',
  {
    // ── The welcome, on the first visit ──
    // The second half holds together, so that it has a line of its own in the
    // 236 px the welcome has on its side.
    headline: 'Scegli una stanza. Fatti\u00a0sentire.',
    // The no-break space keeps the Ear Lab's name on one line.
    subline: 'Aperto stasera: Canto, Karaoke, Ear\u00a0Lab, Piano e Chitarra.',
    offline:
      'Sei offline, ma puoi cantare lo stesso. Per accedere al tuo account serve la connessione.',

    // ── The top of the alley ──
    returnTitle: 'Stanze',
    brand: 'MercuryPitch',
    doorsLabel: 'Stanze',

    // ── The doors, by the room each opens ──
    ear: 'Ear Lab',
    piano: 'Piano',
    karaoke: 'Karaoke',
    sing: 'Canto',
    guitar: 'Chitarra',

    // ── The one line under a door's name: what its room does ──
    singLine: 'La tua voce sul palco, dal vivo.',
    earLine: 'Misure in cent e millisecondi, mai in percentuale.',
    pianoLine: 'Suona le note che scendono.',
    guitarLine: 'Le tue tablature, battuta\u00a0per\u00a0battuta.',
    karaokeLine: 'Canta seguendo il testo.',

    // ── The card under a picked door ──
    doorTitle: '{room} · {venue}',
    doorLabel: '{room}, {venue}. {line}',
    enter: 'Entra',
  } satisfies Translation<AlleyMessages>,
  { sameAsEnglish: ['brand', 'ear', 'piano', 'karaoke'] },
)
