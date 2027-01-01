// ============================================================
// The month's songs, in French (fr-FR): how many are left, what one costs,
// and how the subscription stands
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A song that is used is `décomptée`, here, in the queue and in the room's
// notices: all of them promise money, so all of them say it alike. A row
// says how the subscription stands, never the singer, who has no gender.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSongsMessages } from './karaoke-songs.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-songs-cloud.fr', {
  // MONEY.
  perMonth: plural({
    one: '{n}\u00a0chanson par\u00a0mois',
    many: '{n} de chansons par\u00a0mois',
    other: '{n}\u00a0chansons par\u00a0mois',
  }),

  // ── On the import row, "Import a song" ──
  chipOfMonth: plural({
    one: 'Il reste {n}\u00a0chanson sur\u00a0{total}',
    many: 'Il reste {n} de chansons sur\u00a0{total}',
    other: 'Il reste {n}\u00a0chansons sur\u00a0{total}',
  }),
  chip: plural({
    one: 'Il reste {n}\u00a0chanson',
    many: 'Il reste {n} de chansons',
    other: 'Il reste {n}\u00a0chansons',
  }),
  // MONEY.
  chipFree: 'Ta chanson gratuite du mois',
  importWithCloud: select({
    phone:
      'N’importe quelle chanson de «\u00a0Fichiers\u00a0». Notre serveur sépare la voix et la musique, puis la chanson reste sur ce téléphone. C’est inclus dans l’abonnement.',
    iPad: 'N’importe quelle chanson de «\u00a0Fichiers\u00a0». Notre serveur sépare la voix et la musique, puis la chanson reste sur cet iPad. C’est inclus dans l’abonnement.',
    tablet:
      'N’importe quelle chanson de «\u00a0Fichiers\u00a0». Notre serveur sépare la voix et la musique, puis la chanson reste sur cette tablette. C’est inclus dans l’abonnement.',
  }),
  importFiles:
    'Chansons de «\u00a0Fichiers\u00a0»\u00a0: MP3, M4A, WAV ou FLAC, 12\u00a0minutes au\u00a0plus.',

  // ── The sheet that asks before a song is used ──
  // MONEY.
  usesOfMonth: plural({
    one: '{n} de tes {total}\u00a0chansons du mois sera\u00a0décomptée.',
    many: '{n} de tes {total}\u00a0chansons du mois seront\u00a0décomptées.',
    other: '{n} de tes {total}\u00a0chansons du mois seront\u00a0décomptées.',
  }),
  uses: plural({
    one: '{n} de tes chansons sera\u00a0décomptée.',
    many: '{n} de tes chansons seront\u00a0décomptées.',
    other: '{n} de tes chansons seront\u00a0décomptées.',
  }),
  leftAfter: plural({
    one: 'Il t’en restera\u00a0{n}.',
    many: 'Il t’en restera\u00a0{n}.',
    other: 'Il t’en restera\u00a0{n}.',
  }),
  // About a day, never more.
  collectOne: select({
    phone:
      'Ouvre Mercury Pitch d’ici un jour environ pour récupérer la chanson sur ce\u00a0téléphone.',
    iPad: 'Ouvre Mercury Pitch d’ici un jour environ pour récupérer la chanson sur cet\u00a0iPad.',
    tablet:
      'Ouvre Mercury Pitch d’ici un jour environ pour récupérer la chanson sur cette\u00a0tablette.',
  }),
  collectMore: select({
    phone:
      'Ouvre Mercury Pitch d’ici un jour environ pour récupérer les chansons sur ce\u00a0téléphone.',
    iPad: 'Ouvre Mercury Pitch d’ici un jour environ pour récupérer les chansons sur cet\u00a0iPad.',
    tablet:
      'Ouvre Mercury Pitch d’ici un jour environ pour récupérer les chansons sur cette\u00a0tablette.',
  }),

  // ── A row that says how many are left ──
  rowOfMonth: 'Chansons du mois',
  rowOfMonthLeft: plural({
    one: 'Il en reste {n} sur\u00a0{total}',
    many: 'Il en reste {n} sur\u00a0{total}',
    other: 'Il en reste {n} sur\u00a0{total}',
  }),
  row: 'Chansons',
  rowLeft: plural({
    one: 'Il en reste {n}',
    many: 'Il en reste {n}',
    other: 'Il en reste {n}',
  }),
  rowNone: 'Plus aucune',

  // ── When the next ones come ──
  // MONEY.
  usedUp: plural({
    one: 'Tu as utilisé toutes tes chansons du mois. Le mois prochain, tu en auras\u00a0{n}.',
    many: 'Tu as utilisé toutes tes chansons du mois. Le mois prochain, tu en auras\u00a0{n}.',
    other:
      'Tu as utilisé toutes tes chansons du mois. Le mois prochain, tu en auras\u00a0{n}.',
  }),
  usedUpUntil: plural({
    one: 'Tu as utilisé toutes tes chansons du mois. Le\u00a0{day}, tu en auras\u00a0{n}.',
    many: 'Tu as utilisé toutes tes chansons du mois. Le\u00a0{day}, tu en auras\u00a0{n}.',
    other:
      'Tu as utilisé toutes tes chansons du mois. Le\u00a0{day}, tu en auras\u00a0{n}.',
  }),
  usedUpEnds:
    'Tu as utilisé toutes tes chansons du mois. Ton abonnement est actif jusqu’au\u00a0{day}.',
  // MONEY.
  nextFree: 'Le\u00a0{day}, tu auras ta prochaine chanson\u00a0gratuite.',
  // MONEY.
  confirmEmail:
    'Confirme ton adresse e-\u2060mail pour avoir 1\u00a0chanson gratuite par\u00a0mois.',

  // ── How the subscription stands, in Settings ──
  notSubscribed: 'Sans abonnement',
  notChecked: 'Pas encore vérifié',
  subscribed: 'Abonnement actif',
  // A subscription that renews is active: with both words the row is too
  // long.
  renews: 'Se renouvelle le {day}',
  runsUntil: 'Actif jusqu’au {day}',

  // ── What the store answered to "Restore purchase" ──
  restored: 'Ton abonnement Mercury Pitch Cloud est\u00a0restauré.',
  nothingToRestore:
    'Aucun abonnement Mercury Pitch Cloud à restaurer n’a été\u00a0trouvé.',
  purchasesUnavailable: 'Les achats ne sont pas encore\u00a0disponibles.',
  restoreFailed:
    'La boutique n’a pas pu restaurer les achats. Réessaie dans un\u00a0instant.',
  restoreNoServer:
    'Notre serveur est injoignable, rien n’a été restauré. Réessaie dans un\u00a0instant.',
  carried:
    'Ton abonnement Mercury Pitch Cloud est maintenant sur ce\u00a0compte.',
} satisfies Translation<KaraokeSongsMessages>)
