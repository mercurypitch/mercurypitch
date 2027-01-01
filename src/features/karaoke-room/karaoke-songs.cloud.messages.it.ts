// ============================================================
// The month's songs, in Italian (it-IT): how many are left, what one costs,
// and how the subscription stands
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// A song that is counted is `usata`, here and in the queue's notices: all of
// them promise money, so all of them say it alike. A day stands behind a
// colon, since its article would change (`il 7`, `l’8`). A row says how the
// subscription stands, never the singer, who has no gender.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSongsMessages } from './karaoke-songs.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-songs-cloud.it', {
  // MONEY.
  perMonth: plural({
    one: '{n}\u00a0canzone al\u00a0mese',
    many: '{n}\u00a0di canzoni al\u00a0mese',
    other: '{n}\u00a0canzoni al\u00a0mese',
  }),

  // ── On the import row, "Import a song" ──
  chipOfMonth: plural({
    one: 'Resta {n}\u00a0canzone su\u00a0{total}',
    many: 'Restano {n}\u00a0di canzoni su\u00a0{total}',
    other: 'Restano {n}\u00a0canzoni su\u00a0{total}',
  }),
  chip: plural({
    one: 'Resta {n}\u00a0canzone',
    many: 'Restano {n}\u00a0di canzoni',
    other: 'Restano {n}\u00a0canzoni',
  }),
  // MONEY. `La canzone gratuita del mese` would be a song that we picked.
  chipFree: '1\u00a0canzone gratuita questo\u00a0mese',
  importWithCloud: select({
    phone:
      'Qualsiasi canzone da “File”. Il nostro server separa la voce dalla base, poi la canzone resta su questo telefono. Fa parte dell’abbonamento.',
    iPad: 'Qualsiasi canzone da “File”. Il nostro server separa la voce dalla base, poi la canzone resta su questo iPad. Fa parte dell’abbonamento.',
    tablet:
      'Qualsiasi canzone da “File”. Il nostro server separa la voce dalla base, poi la canzone resta su questo tablet. Fa parte dell’abbonamento.',
  }),
  importFiles:
    'Canzoni da “File”: MP3, M4A, WAV o FLAC, fino a 12\u00a0minuti.',

  // ── The sheet that asks before a song is used ──
  // MONEY.
  usesOfMonth: plural({
    one: 'Userai {n} delle tue {total}\u00a0canzoni di questo\u00a0mese.',
    many: 'Userai {n} delle tue {total}\u00a0canzoni di questo\u00a0mese.',
    other: 'Userai {n} delle tue {total}\u00a0canzoni di questo\u00a0mese.',
  }),
  uses: plural({
    one: 'Userai {n} delle tue\u00a0canzoni.',
    many: 'Userai {n} delle tue\u00a0canzoni.',
    other: 'Userai {n} delle tue\u00a0canzoni.',
  }),
  leftAfter: plural({
    one: 'Poi te ne resterà\u00a0{n}.',
    many: 'Poi te ne resteranno\u00a0{n}.',
    other: 'Poi te ne resteranno\u00a0{n}.',
  }),
  // About a day, never more.
  collectOne: select({
    phone:
      'Apri Mercury Pitch entro un giorno circa per scaricare la canzone su questo\u00a0telefono.',
    iPad: 'Apri Mercury Pitch entro un giorno circa per scaricare la canzone su questo\u00a0iPad.',
    tablet:
      'Apri Mercury Pitch entro un giorno circa per scaricare la canzone su questo\u00a0tablet.',
  }),
  collectMore: select({
    phone:
      'Apri Mercury Pitch entro un giorno circa per scaricare le canzoni su questo\u00a0telefono.',
    iPad: 'Apri Mercury Pitch entro un giorno circa per scaricare le canzoni su questo\u00a0iPad.',
    tablet:
      'Apri Mercury Pitch entro un giorno circa per scaricare le canzoni su questo\u00a0tablet.',
  }),

  // ── A row that says how many are left ──
  rowOfMonth: 'Canzoni del mese',
  rowOfMonthLeft: plural({
    one: 'Resta {n} su\u00a0{total}',
    many: 'Restano {n} su\u00a0{total}',
    other: 'Restano {n} su\u00a0{total}',
  }),
  row: 'Canzoni',
  rowLeft: plural({
    one: 'Ne resta\u00a0{n}',
    many: 'Ne restano\u00a0{n}',
    other: 'Ne restano\u00a0{n}',
  }),
  rowNone: 'Nessuna rimasta',

  // ── When the next ones come ──
  // MONEY. What the next month brings, and not so many more.
  usedUp: plural({
    one: 'Hai usato tutte le canzoni del mese. Il mese prossimo ne avrai\u00a0{n}.',
    many: 'Hai usato tutte le canzoni del mese. Il mese prossimo ne avrai\u00a0{n}.',
    other:
      'Hai usato tutte le canzoni del mese. Il mese prossimo ne avrai\u00a0{n}.',
  }),
  usedUpUntil: plural({
    one: 'Hai usato tutte le canzoni del mese. Prossimo rinnovo, con {n}\u00a0canzone: {day}.',
    many: 'Hai usato tutte le canzoni del mese. I prossimi {n}\u00a0di canzoni: {day}.',
    other:
      'Hai usato tutte le canzoni del mese. Le prossime {n}\u00a0canzoni: {day}.',
  }),
  usedUpEnds:
    'Hai usato tutte le canzoni del mese. Ultimo giorno dell’abbonamento: {day}.',
  // MONEY. The day is always the 1st of a month, so `il` is always right.
  nextFree: 'La tua prossima canzone gratuita arriva il\u00a0{day}.',
  // MONEY.
  confirmEmail:
    'Conferma la tua email per avere 1\u00a0canzone gratuita al\u00a0mese.',

  // ── How the subscription stands, in Settings ──
  notSubscribed: 'Nessun abbonamento',
  notChecked: 'Non ancora verificato',
  subscribed: 'Abbonamento attivo',
  // A subscription that renews is active: with both words the row is too
  // long.
  renews: 'Prossimo rinnovo: {day}',
  // `fino al` would need another form before 8 and 11.
  runsUntil: 'Ultimo giorno: {day}',

  // ── What the store answered to "Restore purchase" ──
  restored:
    'Il tuo abbonamento a Mercury Pitch Cloud è stato\u00a0ripristinato.',
  nothingToRestore:
    'Non è stato trovato nessun abbonamento a Mercury Pitch Cloud da\u00a0ripristinare.',
  purchasesUnavailable: 'Gli acquisti non sono ancora\u00a0disponibili.',
  restoreFailed:
    'Lo store non ha potuto ripristinare gli acquisti. Riprova tra un\u00a0momento.',
  restoreNoServer:
    'I nostri server non rispondono, quindi non è stato ripristinato nulla. Riprova tra un\u00a0momento.',
  carried:
    'Ora il tuo abbonamento a Mercury Pitch Cloud è su questo\u00a0account.',
} satisfies Translation<KaraokeSongsMessages>)
