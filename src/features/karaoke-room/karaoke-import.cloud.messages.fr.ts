// ============================================================
// Import a song, in French (fr-FR): the row over the room's songs, and what
// it asks before one is sent
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The app is kept `à l’écran`, not `ouverte`: with that word its name would
// need a gender.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongImportMessages } from './karaoke-import.cloud.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-import-cloud.fr',
  {
    // ── The row at the head of the room's songs ──
    importSong: 'Importer une chanson',

    // ── The sheet that asks before a song is sent ──
    separateOne: 'Séparer cette chanson\u00a0?',
    separateMore: plural({
      one: 'Séparer {n}\u00a0chanson\u00a0?',
      many: 'Séparer {n} de chansons\u00a0?',
      other: 'Séparer {n}\u00a0chansons\u00a0?',
    }),
    sends: select({
      one: 'Cette chanson sera envoyée à notre serveur, qui séparera la voix et la\u00a0musique.',
      more: 'Ces chansons seront envoyées à notre serveur, qui séparera la voix et la\u00a0musique.',
    }),
    keepOpenOne: select({
      halfMinute:
        'Laisse Mercury Pitch à l’écran pendant l’envoi, environ une demi-\u2060minute.',
      minute:
        'Laisse Mercury Pitch à l’écran pendant l’envoi, environ une\u00a0minute.',
    }),
    keepOpenMore: select({
      halfMinute:
        'Laisse Mercury Pitch à l’écran pendant l’envoi, environ une demi-\u2060minute.',
      minute:
        'Laisse Mercury Pitch à l’écran pendant l’envoi, environ une\u00a0minute.',
    }),
    keepOpenMinutes: plural({
      one: 'Laisse Mercury Pitch à l’écran pendant l’envoi, environ {n}\u00a0minute.',
      many: 'Laisse Mercury Pitch à l’écran pendant l’envoi, environ {n} de minutes.',
      other:
        'Laisse Mercury Pitch à l’écran pendant l’envoi, environ {n}\u00a0minutes.',
    }),
    // `Ensuite` is once it is sent: before that, leaving stops it.
    carriesOn: 'Ensuite, la séparation continue même si tu quittes\u00a0l’app.',
    leftOut: 'De côté\u00a0: «\u00a0{title}\u00a0». {why}.',
    noneLeft: 'Il ne te reste pas assez de\u00a0chansons',
    separate: 'Séparer',
    cancel: 'Annuler',

    // ── The sheet for a month whose songs are used ──
    usedUp: 'Il ne te reste aucune chanson ce\u00a0mois-\u2060ci',
    // MONEY.
    stillPlay: select({
      phone:
        'Les chansons que tu as importées restent sur ce téléphone, et tu peux toujours les\u00a0chanter.',
      iPad: 'Les chansons que tu as importées restent sur cet iPad, et tu peux toujours les\u00a0chanter.',
      tablet:
        'Les chansons que tu as importées restent sur cette tablette, et tu peux toujours les\u00a0chanter.',
    }),
    ok: 'OK',
  } satisfies Translation<SongImportMessages>,
  { sameAsEnglish: ['ok'] },
)
