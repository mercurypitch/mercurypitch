// ============================================================
// Import a song, the messages: the button, and the sheet that asks first
// ============================================================
//
// TRANSLATOR NOTE. In the Karaoke room a singer imports songs of their own,
// with Mercury Pitch Cloud: sound files, which our server splits into their
// voice and their music, to sing over. These are the button that starts it,
// the sheet that asks once before anything is sent, and the note to a
// subscriber whose songs for the month are used. How many songs are left,
// and what an import uses, is in karaoke-songs.cloud.messages.ts, whose lines
// stand between these; why a file is refused, and how far each song has got,
// is in karaoke-queue.cloud.messages.ts. A line marked MONEY promises what
// its note says, no more and no less, and the owner reads its translation
// before it ships.
//
//   import      to bring a recording of the singer's own into the app
//   separate    to split a song into its voice and its music. The sheet's
//               title asks it, and its button says it
//   send        the file goes to our server over the internet
//   Mercury Pitch is the app's name and stays as it is
//
// The studio's guide names two of these buttons in its steps, `importSong`
// and `separate` (src/components/karaoke-room.cloud.messages.ts): it has to
// say them as they stand here.
//
// `{n}` is how many songs are about to be sent, or how many minutes it takes,
// and `{title}` a song by its file's name.
//
// Read by KaraokeImport.tsx alone, which only a build with KARAOKE_IMPORT on
// reaches. A build without Cloud carries none of these words, in any
// language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The row at the head of the room's songs ──
  // The button. A tap opens the device's own Files, or the offer of the
  // subscription.
  importSong: 'Import a song',

  // ── The sheet that asks before a song is sent ──
  // Its title, and its name to a screen reader: for one song, then for
  // several. Under it stand the songs, by their titles.
  separateOne: 'Separate this song?',
  separateMore: plural({ other: 'Separate {n} songs?' }),
  // A paragraph of its own, after the one on what it uses (`usesOfMonth`,
  // karaoke-songs.cloud.messages.ts): what leaves the device, and what for.
  // `one` for one song, `more` for several.
  sends: select({
    one: 'Sends: this song to our server, which splits it into voice and music.',
    more: 'Sends: these songs to our server, which splits them into voice and music.',
  }),
  // The last paragraph, two sentences. First how long the app has to stay
  // open, by a guess on the slow side: closed, or left for another app, it
  // may stop sending. For one song, which never takes longer than a minute,
  // then for several.
  keepOpenOne: select({
    halfMinute:
      'Keep Mercury Pitch open while it is sent, about half a minute.',
    minute: 'Keep Mercury Pitch open while it is sent, about a minute.',
  }),
  keepOpenMore: select({
    halfMinute:
      'Keep Mercury Pitch open while they are sent, about half a minute.',
    minute: 'Keep Mercury Pitch open while they are sent, about a minute.',
  }),
  // The same for several, from 2 minutes.
  keepOpenMinutes: plural({
    other: 'Keep Mercury Pitch open while they are sent, about {n} minutes.',
  }),
  // Then this, whichever it was: once a song is sent, our server goes on by
  // itself.
  carriesOn: 'The separating carries on if you leave.',
  // Under them, a line for each song that was picked and cannot go. `{why}`
  // is the reason as it stands over a sheet of its own ("This song is too
  // big", karaoke-queue.cloud.messages.ts), or `noneLeft`.
  leftOut: 'Left out: {title}. {why}.',
  // The reason where the singer has fewer songs left this month than they
  // picked. "It" is the song that was left out.
  noneLeft: 'No songs left for it',
  // The two buttons, one over the other: the first starts it.
  separate: 'Separate',
  cancel: 'Cancel',

  // ── The sheet for a month whose songs are used ──
  // To a subscriber, in place of the offer: its title, and its name to a
  // screen reader.
  usedUp: 'No songs left this month',
  // MONEY. After the line that says when the next ones come (`usedUp`,
  // karaoke-songs.cloud.messages.ts): the songs already imported are the
  // singer's to keep, and can be sung as before.
  stillPlay: select({
    phone: 'The songs you imported stay on this phone and still play.',
    iPad: 'The songs you imported stay on this iPad and still play.',
    tablet: 'The songs you imported stay on this tablet and still play.',
  }),
  // The one button of that sheet, and of each that says why a song cannot be
  // sent: it closes the sheet.
  ok: 'OK',
} as const

export type SongImportMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: a slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font. Each was drawn at
 * its full length there.
 *
 *   importSong     the button's one line, which never wraps: held to a phone
 *                  of 320 px, where it has 218 px of Inter 600 at 15 px
 *                  (7.53 px a character). At 390 px it has 288. Where the
 *                  songs left do not stand beside it they go under it
 *   separateOne,   the sheet's title on one line beside its cross, 302 px of
 *   separateMore   Inter 600 at 20 px (9.85)
 *   separate,      a button as wide as the sheet, less 16 px at each side:
 *   cancel, ok     326 px of Inter 600 at 15 px (7.53)
 *
 * The rest wraps. What the sheet that asks takes past its English comes out
 * of the room it has to spare, for one song 72 px on an iPhone of 390 by 844:
 * three lines of 21 px. Past that it scrolls, with its buttons at the foot.
 * `usedUp` stands over a short sheet, and may take a second line.
 */
const BUDGETS = {
  importSong: 28,
  separateOne: 29,
  separateMore: 29,
  separate: 43,
  cancel: 43,
  ok: 43,
} as const

export const SONG_IMPORT = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-import-cloud',
  EN,
  {
    es: () => import('./karaoke-import.cloud.messages.es'),
    de: () => import('./karaoke-import.cloud.messages.de'),
    fr: () => import('./karaoke-import.cloud.messages.fr'),
    it: () => import('./karaoke-import.cloud.messages.it'),
    hr: () => import('./karaoke-import.cloud.messages.hr'),
  },
  { budgets: BUDGETS },
)
