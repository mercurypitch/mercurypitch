// ============================================================
// The Storage screen, the messages: what the app keeps on the device
// ============================================================
//
// TRANSLATOR NOTE. Storage shows how much the app keeps on the device, in
// categories, each with its size and a Clear that asks first. "Takes" are
// the singer's recorded goes at singing; a "voiceprint" is the singer's
// voice measured at one moment (range, accuracy, steadiness), never a
// recording; "models" are the pitch model the app runs; "cached rooms" are
// rooms the app would download and keep, while every room comes with the
// app. "Imported songs" are songs the singer brought into Karaoke from
// their own files, and "Files" is the device's app they were picked in,
// where the originals stay. Start fresh gives the device a new identity,
// which no account holds.
//
// The messages that say where something is kept are written for the
// device in hand, one sentence for each: a phone, an iPad or a tablet.
// `songsStuckPhone`, `songsStuckIPad` and `songsStuckTablet` are one count,
// written for each device.
//
// The bar's name for a screen reader is a list: the screen joins its
// pieces with ", " in the order below, so only the first, `barTakes` or
// `barTakesUnread`, starts with a capital. `{size}` is a size on disk as
// the app writes it, "1.4 MB", and stays as given.
//
// "Mercury Pitch" in `kept` is the app's name and stays as it is.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The total ──
  // Under the total, the size of everything the app keeps.
  kept: select({
    phone: 'Kept by Mercury Pitch on this phone',
    iPad: 'Kept by Mercury Pitch on this iPad',
    tablet: 'Kept by Mercury Pitch on this tablet',
  }),
  barTakes: 'Takes {size}',
  barTakesUnread: 'Takes unreadable',
  barVoiceprints: 'voiceprints {size}',
  barModels: 'models {size}',
  barSongs: 'imported songs {size}',
  barSongsUnsized: 'imported songs of a size not known',
  barRooms: 'cached rooms {size}',
  barRoomsNone: 'cached rooms none',

  // ── Takes ──
  takes: 'Takes',
  takesUnread: 'Could not read the takes just now',
  // The Clear button's name for a screen reader.
  clearTakesLabel: 'Clear takes',
  // The question before the takes are cleared.
  clearTakes: plural({ one: 'Clear {n} take?', other: 'Clear {n} takes?' }),
  clearTakesFailed: 'Could not clear the takes. They are all still here.',

  // ── Voiceprints ──
  voiceprints: 'Voiceprints',
  voiceprintCount: plural({
    one: '{n} voiceprint',
    other: '{n} voiceprints',
  }),
  clearVoiceprintsLabel: 'Clear voiceprints',
  clearVoiceprints: plural({
    one: 'Clear {n} voiceprint?',
    other: 'Clear {n} voiceprints?',
  }),

  // ── Models ──
  models: 'Models',
  modelsLine: 'The pitch model and its runtime, part of the app',

  // ── Imported songs ──
  importedSongs: 'Imported songs',
  songsNone: select({
    phone: 'None on this phone',
    iPad: 'None on this iPad',
    tablet: 'None on this tablet',
  }),
  songsLine: plural({
    one: '{n} song. The originals are still in Files.',
    other: '{n} songs. The originals are still in Files.',
  }),
  removeSongsLabel: 'Remove imported songs',
  // The question before they are all removed, and what it leaves.
  removeSongs: plural({
    one: 'Remove {n} imported song?',
    other: 'Remove {n} imported songs?',
  }),
  removeSongsText: select({
    phone:
      'Their voice and music leave this phone. The originals are still in Files, and the example songs stay.',
    iPad: 'Their voice and music leave this iPad. The originals are still in Files, and the example songs stay.',
    tablet:
      'Their voice and music leave this tablet. The originals are still in Files, and the example songs stay.',
  }),
  // Said when some of them could not be removed.
  songsStuckPhone: plural({
    one: '{n} song could not be removed. It is still on this phone.',
    other: '{n} songs could not be removed. They are still on this phone.',
  }),
  songsStuckIPad: plural({
    one: '{n} song could not be removed. It is still on this iPad.',
    other: '{n} songs could not be removed. They are still on this iPad.',
  }),
  songsStuckTablet: plural({
    one: '{n} song could not be removed. It is still on this tablet.',
    other: '{n} songs could not be removed. They are still on this tablet.',
  }),
  // Under the list, while the device holds imported songs.
  examplesNote:
    "The example songs are not counted here: they are part of the app, like its rooms' pictures.",

  // ── Cached rooms ──
  cachedRooms: 'Cached rooms',
  cachedRoomsLine: 'None yet: every room ships with the app',
  clearCachedRoomsLabel: 'Clear cached rooms',

  // ── The buttons ──
  // On a category's row, and as the answer to its question.
  clear: 'Clear',
  remove: 'Remove',

  // ── Start fresh ──
  // A row, the question it asks, and the question's answer.
  startFresh: 'Start fresh',
  startFreshLine: select({
    phone: 'A new identity for this phone',
    iPad: 'A new identity for this iPad',
    tablet: 'A new identity for this tablet',
  }),
  startFreshTitle: select({
    phone: 'Start fresh on this phone?',
    iPad: 'Start fresh on this iPad?',
    tablet: 'Start fresh on this tablet?',
  }),
  startFreshText: select({
    phone:
      'This phone gets a new identity. The history made under the old one cannot be reached from this phone again.',
    iPad: 'This iPad gets a new identity. The history made under the old one cannot be reached from this iPad again.',
    tablet:
      'This tablet gets a new identity. The history made under the old one cannot be reached from this tablet again.',
  }),
  startFreshYes: 'Start fresh',
} as const

export type StorageMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: a slot's width over the wider of an English and a
 * Spanish sample's average advance in its font.
 *
 *   row labels    Inter 400 at 15 px (7.41 px a character) beside the
 *                 widest size, "999 MB": 128.2 px where the row has a
 *                 Clear or a Remove, 233.2 px for Models, which has none
 *   Clear, Remove Inter 600 at 15 px (7.53): the button's min-width of
 *                 6.2 em less its padding, 61 px; the alert's answer
 *                 allows 16
 *   Start fresh   the row, 34; its question's answer has half of the
 *                 280 px alert, 139 px of Inter 600 at 17 px (8.54), and
 *                 no padding of its own: 14 leaves 10 px on each side.
 *                 French's "Repartir de zéro" is 131.0 px, 4 px a side
 *
 * The caption under the total wraps, and the lines under the rows and the
 * questions are prose: none has a budget.
 */
const BUDGETS = {
  takes: 17,
  voiceprints: 17,
  models: 31,
  importedSongs: 17,
  cachedRooms: 17,
  clear: 8,
  remove: 8,
  startFresh: 34,
  startFreshYes: 16,
} as const

export const STORAGE = /* @__PURE__ */ defineCopy(
  'i18n:storage',
  EN,
  {
    es: () => import('./storage.messages.es'),
    de: () => import('./storage.messages.de'),
    fr: () => import('./storage.messages.fr'),
    it: () => import('./storage.messages.it'),
    hr: () => import('./storage.messages.hr'),
  },
  { budgets: BUDGETS },
)
