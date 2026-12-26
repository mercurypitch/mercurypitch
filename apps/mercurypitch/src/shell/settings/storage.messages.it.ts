// ============================================================
// Storage, in Italian (it-IT): what the app keeps on the device
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// take is a `registrazione` here: the row counts the sound it keeps. The
// rows are narrow, so a long word may part at a soft hyphen (U+00AD).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { StorageMessages } from './storage.messages'

export const MESSAGES = registerCatalog('i18n:storage.it', {
  // ── The total ──
  kept: select({
    phone: 'Quello che Mercury Pitch conserva su questo\u00a0telefono',
    iPad: 'Quello che Mercury Pitch conserva su questo\u00a0iPad',
    tablet: 'Quello che Mercury Pitch conserva su questo\u00a0tablet',
  }),
  barTakes: 'Registrazioni {size}',
  barTakesUnread: 'Registrazioni non leggibili',
  barVoiceprints: 'impronte vocali {size}',
  barModels: 'modelli {size}',
  barSongs: 'canzoni importate {size}',
  barSongsUnsized: 'canzoni importate di dimensioni sconosciute',
  barRooms: 'stanze scaricate {size}',
  barRoomsNone: 'nessuna stanza scaricata',

  // ── Takes ──
  takes: 'Regi\u00adstra\u00adzioni',
  takesUnread: 'Le registrazioni non sono leggibili al\u00a0momento',
  clearTakesLabel: 'Elimina le registrazioni',
  clearTakes: plural({
    one: 'Eliminare {n}\u00a0registrazione?',
    many: 'Eliminare {n}\u00a0di registrazioni?',
    other: 'Eliminare {n}\u00a0registrazioni?',
  }),
  clearTakesFailed:
    'Le registrazioni non sono state eliminate. Sono ancora tutte\u00a0qui.',

  // ── Voiceprints ──
  voiceprints: 'Im\u00adpronte vocali',
  voiceprintCount: plural({
    one: '{n}\u00a0impronta vocale',
    many: '{n}\u00a0di impronte vocali',
    other: '{n}\u00a0impronte vocali',
  }),
  clearVoiceprintsLabel: 'Elimina le impronte vocali',
  clearVoiceprints: plural({
    one: 'Eliminare {n}\u00a0impronta\u00a0vocale?',
    many: 'Eliminare {n}\u00a0di impronte\u00a0vocali?',
    other: 'Eliminare {n}\u00a0impronte\u00a0vocali?',
  }),

  // ── Models ──
  models: 'Modelli',
  modelsLine:
    'Il modello di analisi dell’intonazione e il suo motore, parte\u00a0dell’app',

  // ── Imported songs ──
  importedSongs: 'Le tue canzoni',
  songsNone: select({
    phone: 'Nessuna su questo telefono',
    iPad: 'Nessuna su questo iPad',
    tablet: 'Nessuna su questo tablet',
  }),
  songsLine: plural({
    one: '{n}\u00a0canzone. L’originale è ancora in\u00a0“File”.',
    many: '{n}\u00a0di canzoni. Gli originali sono ancora in\u00a0“File”.',
    other: '{n}\u00a0canzoni. Gli originali sono ancora in\u00a0“File”.',
  }),
  removeSongsLabel: 'Elimina le canzoni importate',
  removeSongs: plural({
    one: 'Eliminare {n}\u00a0canzone\u00a0importata?',
    many: 'Eliminare {n}\u00a0di canzoni\u00a0importate?',
    other: 'Eliminare {n}\u00a0canzoni\u00a0importate?',
  }),
  // The question over it counts from 1, so the text reads right with one
  // song and with many. `La voce` alone could be the singer's own.
  removeSongsText: select({
    phone:
      'La voce originale e la base verranno eliminate da questo telefono. Il file originale di ogni canzone è ancora nell’app “File”, e le canzoni di esempio\u00a0restano.',
    iPad: 'La voce originale e la base verranno eliminate da questo iPad. Il file originale di ogni canzone è ancora nell’app “File”, e le canzoni di esempio\u00a0restano.',
    tablet:
      'La voce originale e la base verranno eliminate da questo tablet. Il file originale di ogni canzone è ancora nell’app “File”, e le canzoni di esempio\u00a0restano.',
  }),
  songsStuckPhone: plural({
    one: '{n}\u00a0canzone non è stata eliminata. È ancora su questo\u00a0telefono.',
    many: '{n}\u00a0di canzoni non sono state eliminate. Sono ancora su questo\u00a0telefono.',
    other:
      '{n}\u00a0canzoni non sono state eliminate. Sono ancora su questo\u00a0telefono.',
  }),
  songsStuckIPad: plural({
    one: '{n}\u00a0canzone non è stata eliminata. È ancora su questo\u00a0iPad.',
    many: '{n}\u00a0di canzoni non sono state eliminate. Sono ancora su questo\u00a0iPad.',
    other:
      '{n}\u00a0canzoni non sono state eliminate. Sono ancora su questo\u00a0iPad.',
  }),
  songsStuckTablet: plural({
    one: '{n}\u00a0canzone non è stata eliminata. È ancora su questo\u00a0tablet.',
    many: '{n}\u00a0di canzoni non sono state eliminate. Sono ancora su questo\u00a0tablet.',
    other:
      '{n}\u00a0canzoni non sono state eliminate. Sono ancora su questo\u00a0tablet.',
  }),
  examplesNote:
    'Le canzoni di esempio non sono contate qui: fanno parte dell’app, come gli sfondi delle\u00a0stanze.',

  // ── Cached rooms ──
  cachedRooms: 'Stanze scaricate',
  cachedRoomsLine: 'Per ora nessuna: tutte le stanze sono già nell’app',
  clearCachedRoomsLabel: 'Elimina le stanze scaricate',

  // ── The buttons ──
  clear: 'Elimina',
  remove: 'Elimina',

  // ── Start fresh ──
  startFresh: 'Riparti da zero',
  startFreshLine: select({
    phone: 'Un nuovo identificativo per questo\u00a0telefono',
    iPad: 'Un nuovo identificativo per questo\u00a0iPad',
    tablet: 'Un nuovo identificativo per questo\u00a0tablet',
  }),
  startFreshTitle: select({
    phone: 'Ripartire da zero su questo\u00a0telefono?',
    iPad: 'Ripartire da zero su questo\u00a0iPad?',
    tablet: 'Ripartire da zero su questo\u00a0tablet?',
  }),
  startFreshText: select({
    phone:
      'Questo telefono riceverà un nuovo identificativo. La cronologia legata a quello vecchio non sarà più raggiungibile da questo\u00a0telefono.',
    iPad: 'Questo iPad riceverà un nuovo identificativo. La cronologia legata a quello vecchio non sarà più raggiungibile da questo\u00a0iPad.',
    tablet:
      'Questo tablet riceverà un nuovo identificativo. La cronologia legata a quello vecchio non sarà più raggiungibile da questo\u00a0tablet.',
  }),
  startFreshYes: 'Riparti da zero',
} satisfies Translation<StorageMessages>)
