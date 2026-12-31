// ============================================================
// Small controls many screens share, the messages: what each is called
// ============================================================
//
// TRANSLATOR NOTE. Buttons drawn as a symbol, or as nothing but a dot, so
// these are their names to a screen reader and their tips on a computer.
// What a button does, in as few words as say it.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The dots of a rest, in a song's lyrics ──
  // Between two lines the singer waits. A row of dots fills up until the
  // next line comes: the row's name, then each dot's. A press on a dot jumps
  // to that moment of the song. `{n}` is the moment in seconds from the
  // song's start, and may have a fraction ("12.34"). Give your language the
  // forms it needs.
  rest: 'Rest countdown',
  seek: plural({ one: 'Seek to {n} second', other: 'Seek to {n} seconds' }),

  // ── The count-in's switch ──
  // Four clicks before a melody starts. The tip, then the button's name with
  // its state. The Sing room's options name the row it stands in, as
  // `precount` in sing-options.messages.ts: use the same word.
  precount: 'Precount',
  precountIs: select({ on: 'Precount: On', off: 'Precount: Off' }),

  // ── The microphone's button, in the bars of Piano and Guitar ──
  // What a press does: the first while the microphone is off.
  micEnable: 'Enable microphone',
  micDisable: 'Disable microphone',

  // ── The first thing on every page ──
  // A link nobody sees until a keyboard or a screen reader comes to it: past
  // the menus, straight to the page itself.
  skipToMain: 'Skip to main content',
} as const

export type ControlNamesMessages = typeof EN

export const CONTROL_NAMES = /* @__PURE__ */ defineCopy(
  'i18n:control-names',
  EN,
  {
    es: () => import('./control-names.messages.es'),
    de: () => import('./control-names.messages.de'),
    fr: () => import('./control-names.messages.fr'),
    it: () => import('./control-names.messages.it'),
    hr: () => import('./control-names.messages.hr'),
  },
)
