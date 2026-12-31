// ============================================================
// The rooms alley with three doors, the messages: its welcome's line
// ============================================================
//
// TRANSLATOR NOTE. Only a build without the Piano and Guitar rooms shows
// this: the line under the welcome's headline on the first visit, which
// names the rooms that open. A build with them names all five (`subline` in
// alley.messages.ts); keep the two alike.
//
// Sing is the room's name on its door, never the verb. Ear Lab and Karaoke
// stay in English in every language.
//
// Read only where PIANO_GUITAR is off (alley-copy.ts), so a build with the
// two rooms carries none of these words, in any language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The rooms a door opens, by the names their cards wear.
  subline: 'Open tonight: Sing, Karaoke and Ear Lab.',
} as const

export type AlleyThreeDoorsMessages = typeof EN

export const ALLEY_THREE_DOORS = /* @__PURE__ */ defineCopy(
  'i18n:alley-three-doors',
  EN,
  {
    es: () => import('./alley-three-doors.messages.es'),
    de: () => import('./alley-three-doors.messages.de'),
    fr: () => import('./alley-three-doors.messages.fr'),
    it: () => import('./alley-three-doors.messages.it'),
    hr: () => import('./alley-three-doors.messages.hr'),
  },
)
