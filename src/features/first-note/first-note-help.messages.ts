// ============================================================
// First note's "?", the messages: what the room is, and where a song stops
// ============================================================
//
// TRANSLATOR NOTE. The sheet the room's "?" opens: a round in four steps,
// then what makes a place in a song where the band can stop and ask for
// the singer's first note. "First note" is the room's name. "Songs" in the
// last line is the name of the room's songs sheet, and "the i beside it"
// is the info button on a song's row there.
//
// The numbers (1.6 seconds, 0.6 seconds) are the room's rules: keep them
// as they are, written the way your language writes a decimal.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The sheet's name and title, and the name of the "?" that opens it.
  title: 'How First note works',
  lead: "Come in on the singer's first note, from the band alone.",
  close: 'Close',
  // A round, in the order it goes.
  roundBand: 'The band plays a song, without its singer.',
  roundStop: 'It counts in and stops where the singer comes in.',
  roundSing: "Sing the singer's first note. Any octave counts.",
  roundHold: 'Hold it until it lands in the light, and the song carries on.',
  needsTitle: 'Where a song can stop',
  needsLead:
    'First note listens to each song for places to stop the band and ask for the next note. Each place needs:',
  // What a place to come in needs: a name, and its plain words.
  pauseName: 'A pause before the line',
  pauseLine:
    'The band plays alone for a moment, 1.6 seconds or more, so you can hear where you are.',
  clearName: 'A clear first note',
  clearLine:
    'The singer lands on it straight away, with no slide, rasp or growl into it.',
  sureName: 'A note we are sure of',
  sureLine:
    'Two ways of hearing the voice agree on it, it is sung in tune, and it sits near the rest of the song.',
  // `{n}` is the places a song needs, two.
  few: plural({
    other:
      'A song needs at least {n} such places. One sung line after line, with few pauses, is also tried at shorter pauses, 0.6 seconds or more, where its synced lyrics start a line. A song that still has too few sits out: the i beside it in Songs says why.',
  }),
} as const

export type FirstNoteHelpMessages = typeof EN

export const FIRST_NOTE_HELP = /* @__PURE__ */ defineCopy(
  'i18n:first-note-help',
  EN,
  {
    es: () => import('./first-note-help.messages.es'),
    de: () => import('./first-note-help.messages.de'),
    fr: () => import('./first-note-help.messages.fr'),
    it: () => import('./first-note-help.messages.it'),
    hr: () => import('./first-note-help.messages.hr'),
  },
)
