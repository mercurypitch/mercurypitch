// ============================================================
// The alley, in Croatian (hr-HR): the rooms' doors
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The venues' names stay as they are, so a door reads "Pjevanje · Retro
// Analog Studio".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyMessages } from './alley.messages'

export const MESSAGES = registerCatalog(
  'i18n:alley.hr',
  {
    // ── The welcome, on the first visit ──
    // The second sentence holds together, so it stands on a row of its own.
    headline: 'Odaberi sobu. Neka\u00a0se\u00a0čuje.',
    // "Otvoreno", as on the sign of a shop, agrees with none of the rooms.
    subline:
      'Večeras otvoreno: Pjevanje, Karaoke, Ear\u00a0Lab, Klavir i\u00a0Gitara.',
    offline:
      'Nema interneta. Pjevati možeš i bez njega. Za prijavu treba veza.',

    // ── The top of the alley ──
    returnTitle: 'Sobe',
    brand: 'MercuryPitch',
    doorsLabel: 'Sobe',

    // ── The doors, by the room each opens ──
    ear: 'Ear Lab',
    piano: 'Klavir',
    karaoke: 'Karaoke',
    sing: 'Pjevanje',
    guitar: 'Gitara',

    // ── The one line under a door's name ──
    singLine: 'Pozornica za tvoj glas, uživo.',
    earLine: 'Centi i milisekunde, nikad\u00a0postoci.',
    pianoLine: 'Note padaju. Sviraj uz njih.',
    guitarLine: 'Tvoje tabulature, takt po takt.',
    karaokeLine: 'Pjevaj uz tekst pjesme.',

    // ── The card under a picked door ──
    doorTitle: '{room} · {venue}',
    doorLabel: '{room}, {venue}. {line}',
    enter: 'Uđi',
  } satisfies Translation<AlleyMessages>,
  { sameAsEnglish: ['brand', 'ear', 'karaoke'] },
)
