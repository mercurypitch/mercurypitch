// ============================================================
// The Ear Lab's headline, the messages: the number that matters most right
// now, and how it has moved
// ============================================================
//
// TRANSLATOR NOTE. The Ear Lab's first screen opens on one number and a line
// under it, the first of these that there is:
//
//   Index 465.                  the Mercury Index, the one number for the
//   In October it was 268.      whole ear, once a calibration has sealed it
//
//   9 cents.                    the smallest difference in pitch that the ear
//   In October it was 22.       still hears, in cents, hundredths of a
//                               semitone, from practice alone
//
//   Nothing measured yet.       before either
//   Two minutes on Hairline is a first reading.
//
// A calibration is the long careful run: it alone seals the Index and marks
// the glass, a measuring glass drawn under these lines. "Hairline" is the
// drill that reads the cents, by its name as the glossary has it. `{month}`
// is a month in full, in your language ("October"), and `{date}` a day
// ("Nov 1").

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── A sealed Index ──
  // Short for the Mercury Index. The screen draws the number alone, large,
  // and only a screen reader says this line.
  index: 'Index {index}.',
  // Where it stood at the seal before.
  indexWas: 'In {month} it was {index}.',
  // In its place while there is one seal only. The Ear Report says it of the
  // newest seal, under its number.
  sealed: 'Sealed {date}.',

  // ── The cents, before a seal ──
  cents: plural({ one: '{n} cent.', other: '{n} cents.' }),
  // Where they stood at the first reading. `{n}` is a number of cents.
  centsWere: plural({ other: 'In {month} it was {n}.' }),
  // In its place while all the readings are of one week.
  unmarked: 'Run a calibration to mark the glass.',

  // ── Before either ──
  nothing: 'Nothing measured yet.',
  nothingNext: 'Two minutes on Hairline is a first reading.',
} as const

export type EarHeadlineMessages = typeof EN

export const EAR_HEADLINE = /* @__PURE__ */ defineCopy(
  'i18n:ear-headline',
  EN,
  {
    es: () => import('./ear-headline.messages.es'),
    de: () => import('./ear-headline.messages.de'),
    fr: () => import('./ear-headline.messages.fr'),
    it: () => import('./ear-headline.messages.it'),
    hr: () => import('./ear-headline.messages.hr'),
  },
)
