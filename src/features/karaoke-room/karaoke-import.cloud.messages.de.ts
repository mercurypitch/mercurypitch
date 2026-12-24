// ============================================================
// Import a song, in German (de-DE): the button, and the sheet that asks first
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongImportMessages } from './karaoke-import.cloud.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-import-cloud.de',
  {
    // ── The row at the head of the room's songs ──
    importSong: 'Song importieren',

    // ── The sheet that asks before a song is sent ──
    separateOne: 'Diesen Song trennen?',
    separateMore: plural({
      one: '{n} Song trennen?',
      other: '{n} Songs trennen?',
    }),
    sends: select({
      one: 'Dieser Song wird an unseren Server gesendet, der ihn in Gesang und Musik trennt.',
      more: 'Diese Songs werden an unseren Server gesendet, der sie in Gesang und Musik trennt.',
    }),
    keepOpenOne: select({
      halfMinute:
        'Lass Mercury Pitch geöffnet, während der Song gesendet wird, etwa eine halbe Minute.',
      minute:
        'Lass Mercury Pitch geöffnet, während der Song gesendet wird, etwa eine Minute.',
    }),
    keepOpenMore: select({
      halfMinute:
        'Lass Mercury Pitch geöffnet, während die Songs gesendet werden, etwa eine halbe Minute.',
      minute:
        'Lass Mercury Pitch geöffnet, während die Songs gesendet werden, etwa eine Minute.',
    }),
    keepOpenMinutes: plural({
      one: 'Lass Mercury Pitch geöffnet, während die Songs gesendet werden, etwa {n}\u00a0Minute.',
      other:
        'Lass Mercury Pitch geöffnet, während die Songs gesendet werden, etwa {n}\u00a0Minuten.',
    }),
    carriesOn:
      'Danach läuft das Trennen weiter, auch wenn du die App verlässt.',
    leftOut: 'Nicht dabei: „{title}“. {why}.',
    noneLeft: 'Dafür ist kein Song mehr übrig',
    separate: 'Trennen',
    cancel: 'Abbrechen',

    // ── The sheet for a month whose songs are used ──
    usedUp: 'Diesen Monat sind keine Songs mehr übrig',
    stillPlay: select({
      phone:
        'Deine importierten Songs bleiben auf diesem Handy und laufen weiterhin.',
      iPad: 'Deine importierten Songs bleiben auf diesem iPad und laufen weiterhin.',
      tablet:
        'Deine importierten Songs bleiben auf diesem Tablet und laufen weiterhin.',
    }),
    ok: 'OK',
  } satisfies Translation<SongImportMessages>,
  { sameAsEnglish: ['ok'] },
)
