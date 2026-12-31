// ============================================================
// A song the app can finish again, the messages: Cloud's, on a song's card
// ============================================================
//
// TRANSLATOR NOTE. A song is taken apart into its voice and its instruments
// by Mercury Pitch Cloud's server. Where that was stopped half way, the song
// stays in the karaoke studio's list, and its card says what became of the
// file the singer brought: the app looks for it, still has it, or does not.
// While the file is there the song can be processed again. The rest of the
// card is in karaoke-song-card.messages.ts.
//
//   the original   the file the singer brought, kept until its stems are made
//   stems          the voice and the instruments, one sound file for each
//   the card       the song's box in the list
//
// The web app and a phone's build with Cloud show these. A phone's build
// without Cloud can finish no song and says so in the plain module's words.
//
// Read only behind `IS_NATIVE_BUILD && !KARAOKE_IMPORT ? ... : ...`, in the
// function that says the line, so a build without Cloud carries none of
// these words, in any language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The card's one line under the song's name.
  interrupted: 'Interrupted. Please retry.',

  // A box under it: a short heading, and a line on what comes next. While the
  // app looks:
  looking: 'Looking for the original',
  lookingText: 'It is kept until the song is ready.',
  // The file is there:
  kept: 'Original song kept',
  keptText: 'Process it again to finish creating karaoke stems.',
  // It is not:
  gone: 'The original is gone',
  goneText: 'Delete this card, or import the song again.',
} as const

export type KaraokeStudioCloudMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font.
 *
 *   interrupted   the card's bar, beside the mark that says where the song is
 *                 from: 205.8 px of Inter 500 at 12.48 px (6.21 px a
 *                 character), as for the lines of karaoke-song-card.messages
 *   looking, kept, gone
 *                 the box's heading on one line: 275 px of Inter 700 at
 *                 11.52 px (5.83)
 *
 * The lines under the headings wrap.
 */
const BUDGETS = {
  interrupted: 33,
  looking: 47,
  kept: 47,
  gone: 47,
} as const

export const KARAOKE_STUDIO_CLOUD = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-studio-cloud',
  EN,
  {
    es: () => import('./karaoke-studio.cloud.messages.es'),
    de: () => import('./karaoke-studio.cloud.messages.de'),
    fr: () => import('./karaoke-studio.cloud.messages.fr'),
    it: () => import('./karaoke-studio.cloud.messages.it'),
    hr: () => import('./karaoke-studio.cloud.messages.hr'),
  },
  { budgets: BUDGETS },
)
