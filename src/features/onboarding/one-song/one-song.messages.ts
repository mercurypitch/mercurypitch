// ============================================================
// One song, the messages: the rooms the first visit plays its way through
// ============================================================
//
// TRANSLATOR NOTE. The last part of a first visit. One song of twenty seconds
// goes round and round, and the visitor walks through the rooms of the app
// with it: they sing it, take its singer out, play it on a piano, a guitar or
// drums, and send it to a party's TV. In each room they do one thing, and the
// big line says which, in a few words: two to five, as you would say it to a
// friend beside you. It stands at 44 pixels on a phone 320 pixels wide, so
// keep each title short. The rooms are names and stay as they are: Karaoke
// Night, Piano Night, Guitar Night, Drum Night, Karaoke Party. Merc is the
// mascot who listens. The song has one word, "oh": it is a sound, and stays.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // The whole part, for a screen reader.
  label: 'One song, room by room',

  // ── The bar at the top ──
  soundOn: 'Turn the sound on',
  soundOff: 'Turn the sound off',
  // The rooms in a row; on a phone only the open one shows its name.
  rooms: 'Rooms',
  tab: select({
    sing: 'Sing',
    karaoke: 'Karaoke',
    piano: 'Piano',
    guitar: 'Guitar',
    drums: 'Drums',
    party: 'Party',
  }),

  // ── A room ──
  // Its name.
  room: select({
    sing: 'Sing',
    karaoke: 'Karaoke Night',
    piano: 'Piano Night',
    guitar: 'Guitar Night',
    drums: 'Drum Night',
    party: 'Karaoke Party',
  }),
  // The one thing to do there. `sing`: the song's only word is "oh".
  // `karaoke`: the singer's volume goes down, and `karaokeDone` is what it
  // says once the singer is gone. `party`: one line on the smallest phone,
  // with the TV under it, so 19 characters at most.
  title: select({
    sing: 'One word to sing: oh.',
    karaoke: 'Take the singer out.',
    piano: 'Tap to play it.',
    guitar: 'Strum it.',
    drums: 'Drum it.',
    party: 'Make them cheer.',
  }),
  karaokeDone: "Now it's your stage.",
  // The three instruments to pick from, and the button that leads to them.
  instruments: 'What you play',
  toInstruments: 'Piano, guitar or drums',
  // The last button, once the party has been seen.
  toHome: 'Go to Home',

  // Where a room's control will be, while the cookie question is open at the
  // foot of the window: the song waits for its answer.
  afterCookies: 'Answer the cookie question and the song starts.',

  // ── Sing ──
  // The round button. Once the microphone is on it is no button any more but
  // a sign, which says `listening` until it hears somebody. The small button
  // beside it then says `off`, and `turnOff` to a screen reader.
  turnOn: 'Turn on the microphone',
  // After the press, while the browser asks or the microphone comes on.
  opening: 'Waiting for the microphone',
  listening: 'Sing. Merc is listening.',
  turnOff: 'Turn off the microphone',
  off: 'Turn off',
  // Beside the round button, small: an example voice sings the song until it is
  // stopped. `exampleNote` says above it whose voice that is.
  example: 'Hear an example',
  endExample: 'Stop the example',
  exampleNote: 'An example voice.',
  // Above the button, where somebody said no to the microphone, or their
  // browser did: what there is instead.
  micRefused: 'The microphone stayed off. Hear the example instead.',
  // Another tab of Mercury Pitch is listening already. In the same place.
  micTaken: 'Another tab has the microphone. Close that one first.',
  // The microphone is on and gives no sound at all: it is muted, or another
  // app or a pair of earphones has it. In the same place as `micRefused`.
  micSilent: 'Your microphone gives no sound. Is it muted?',
  heard: 'Merc can hear you',
  // How many notes of the song were held, after a phrase.
  notes: plural({ one: '{n} note in tune', other: '{n} notes in tune' }),
  // On an iPhone, where the switch on its side silences web pages.
  ringSwitch: 'No sound? Turn silent mode off.',

  // ── Karaoke Night ──
  // The fader for the singer's volume, and its name for a screen reader.
  singer: 'Singer',
  singerVolume: 'Singer volume',

  // ── Piano, guitar, drums ──
  // The playing surface, for the keyboard and a screen reader.
  surface: select({
    piano: 'Play the next note',
    guitar: 'Strum the chord',
    drums: 'Hit the bass drum',
  }),
  // How a drum hit sat on the beat, in a small word over the drum.
  timing: select({
    on: 'On the beat',
    bitEarly: 'A little early',
    early: 'Early',
    bitLate: 'A little late',
    late: 'Late',
  }),

  // ── Karaoke Party ──
  // The song's name on the TV, and the line under the code there: it is for
  // the phones of the others.
  song: 'One Word',
  scan: 'Friends join like this',
  // Over the four guests, who are nobody in particular.
  guests: 'Example guests',
  // A guest's button: their phone sends something up to the TV.
  cheer: '{name} cheers',
} as const

export type OneSongMessages = typeof EN

/** What fits at 320 pixels: the row of rooms, the round button, the way on. */
const BUDGETS = {
  tab: 10,
  title: 29,
  karaokeDone: 29,
  toInstruments: 28,
  toHome: 28,
  turnOn: 30,
  opening: 30,
  listening: 32,
  turnOff: 26,
  off: 12,
  example: 22,
  endExample: 22,
  heard: 30,
  notes: 30,
  singer: 8,
  timing: 18,
  song: 14,
  scan: 26,
  guests: 24,
} as const

export const ONE_SONG = /* @__PURE__ */ defineCopy(
  'i18n:one-song',
  EN,
  {
    de: () => import('./one-song.messages.de'),
    es: () => import('./one-song.messages.es'),
    fr: () => import('./one-song.messages.fr'),
    hr: () => import('./one-song.messages.hr'),
    it: () => import('./one-song.messages.it'),
  },
  { budgets: BUDGETS },
)
