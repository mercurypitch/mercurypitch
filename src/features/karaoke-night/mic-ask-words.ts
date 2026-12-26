// ============================================================
// What Merc's microphone card says
// ============================================================
//
// Karaoke Night's own page is English only (its messages, unlike the stage's,
// are never translated), so its words are kept here together, for a copy pass
// and for the tests.

import { deviceNoun } from '@/lib/device-noun'
import { isTvDevice } from '@/lib/device-tier'
import type { MicErrorKind } from '@/lib/mic-errors'

/**
 * What the visitor is holding, or sitting at. `isTvDevice()` comes first: an
 * Android TV otherwise reads as a tablet, an LG as a computer. `deviceNoun()`
 * knows a phone, an iPad and a tablet, and calls everything else a phone; on
 * the web that can be a computer, so a browser that names no phone is taken
 * for one.
 */
export function visitorDevice():
  | 'TV'
  | 'phone'
  | 'iPad'
  | 'tablet'
  | 'computer' {
  if (isTvDevice()) return 'TV'
  const noun = deviceNoun()
  if (noun !== 'phone') return noun
  return /\b(?:Mobi|Mobile|iPhone|iPod|Android)\b/u.test(navigator.userAgent)
    ? 'phone'
    : 'computer'
}

export const MIC_ASK = {
  title: "Turn on your mic and I'll score you",
  /** The one worry a microphone brings, answered under the question. */
  stays: (device: string): string => `Your voice stays on this ${device}.`,
  turnOn: 'Turn on my mic',
  listen: 'Just play the song',
  mixer: 'Open the full mixer',
  /** The X: back to the page the song was picked on. */
  leave: 'Back to the songs',

  /** While the browser's own question is up. */
  opening: "Choose Allow and I'm all ears",
  /** The next song of a singer whose microphone has said yes already. */
  again: 'Here we go',
  /** The microphone is on and nothing has come in yet. */
  sayHello: 'Say hello',
  /** Counted in without a sound. */
  micOn: 'Your mic is on',
  hearYou: 'I can hear you',
  level: 'Your microphone',
  headphones: 'Best with headphones',
  loading: (percent: number | null): string =>
    percent === null
      ? 'The song is on its way'
      : `The song is on its way: ${percent}%`,
  firstLine: 'First line',

  tryAgain: 'Try again',
} as const

/** Why there is no microphone, and what would help. */
export const MIC_TROUBLE: Record<
  MicErrorKind,
  { title: string; help: string }
> = {
  'permission-denied': {
    title: 'Your browser said no to the mic',
    help: 'Allow the microphone in the site settings, next to the address, then try again.',
  },
  'device-busy': {
    title: 'Another app has your mic',
    help: 'Close it there, then try again.',
  },
  'no-device': {
    title: "I can't find a microphone",
    help: 'Plug one in and try again, or just play the song.',
  },
  'held-elsewhere': {
    title: 'Another MercuryPitch tab has your mic',
    help: 'Close that tab, then try again.',
  },
  unknown: {
    title: 'The mic went off',
    help: 'Try again, or just play the song.',
  },
}
