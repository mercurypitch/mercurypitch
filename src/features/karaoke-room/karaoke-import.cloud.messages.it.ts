// ============================================================
// Import a song, in Italian (it-IT): the button, and the sheet that asks first
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// The guide quotes two of these buttons, `Importa una canzone` and `Separa`.
// The sheet asks first, so what it will send is said in the future. Mercury
// Pitch is left `sullo schermo`: `aperta` would need a gender.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongImportMessages } from './karaoke-import.cloud.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-import-cloud.it',
  {
    // ── The row at the head of the room's songs ──
    importSong: 'Importa una canzone',

    // ── The sheet that asks before a song is sent ──
    separateOne: 'Separare questa canzone?',
    separateMore: plural({
      one: 'Separare {n}\u00a0canzone?',
      many: 'Separare {n}\u00a0di canzoni?',
      other: 'Separare {n}\u00a0canzoni?',
    }),
    sends: select({
      one: 'Questa canzone verrà inviata al nostro server, che separerà la voce dalla\u00a0base.',
      more: 'Queste canzoni verranno inviate al nostro server, che separerà la voce dalla\u00a0base.',
    }),
    keepOpenOne: select({
      halfMinute:
        'Lascia Mercury Pitch sullo schermo durante l’invio, per circa mezzo\u00a0minuto.',
      minute:
        'Lascia Mercury Pitch sullo schermo durante l’invio, per circa un\u00a0minuto.',
    }),
    keepOpenMore: select({
      halfMinute:
        'Lascia Mercury Pitch sullo schermo durante l’invio, per circa mezzo\u00a0minuto.',
      minute:
        'Lascia Mercury Pitch sullo schermo durante l’invio, per circa un\u00a0minuto.',
    }),
    keepOpenMinutes: plural({
      one: 'Lascia Mercury Pitch sullo schermo durante l’invio, per circa {n}\u00a0minuto.',
      many: 'Lascia Mercury Pitch sullo schermo durante l’invio, per circa {n}\u00a0di minuti.',
      other:
        'Lascia Mercury Pitch sullo schermo durante l’invio, per circa {n}\u00a0minuti.',
    }),
    // `Poi` is once it is sent: before that, leaving stops it.
    carriesOn: 'Poi la separazione continua anche se esci\u00a0dall’app.',
    leftOut: 'Esclusa: “{title}”. {why}.',
    noneLeft: 'Non ti restano abbastanza\u00a0canzoni',
    separate: 'Separa',
    cancel: 'Annulla',

    // ── The sheet for a month whose songs are used ──
    usedUp: 'Non ti restano canzoni questo\u00a0mese',
    // MONEY.
    stillPlay: select({
      phone:
        'Le canzoni che hai importato restano su questo telefono e puoi cantarle come\u00a0prima.',
      iPad: 'Le canzoni che hai importato restano su questo iPad e puoi cantarle come\u00a0prima.',
      tablet:
        'Le canzoni che hai importato restano su questo tablet e puoi cantarle come\u00a0prima.',
    }),
    ok: 'OK',
  } satisfies Translation<SongImportMessages>,
  { sameAsEnglish: ['ok'] },
)
