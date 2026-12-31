// ============================================================
// The seek bar, the message: its name
// ============================================================
//
// TRANSLATOR NOTE. The thin bar over the notes on a phone, in the Sing,
// Piano and Karaoke rooms: it fills as the song plays, and a drag along it
// moves the song. Its name is for a screen reader, which says how far the
// song is after it.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  position: 'Playback position',
} as const

export type ScrubberMessages = typeof EN

export const SCRUBBER = /* @__PURE__ */ defineCopy('i18n:scrubber', EN, {
  es: () => import('./scrubber.messages.es'),
  de: () => import('./scrubber.messages.de'),
  fr: () => import('./scrubber.messages.fr'),
  it: () => import('./scrubber.messages.it'),
  hr: () => import('./scrubber.messages.hr'),
})
