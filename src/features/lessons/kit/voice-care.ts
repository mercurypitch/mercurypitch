// ============================================================
// Voice care — the one film every lesson's film points to, and its page, /learn/voice-care
// ============================================================
//
// "Look after your voice" says once what each lesson's film would otherwise
// repeat: when to just listen along, how loud to sing, when to stop and when
// to see a doctor (the owner's decision of 23 December 2026). It belongs to no
// lesson, so it has no number: films.ts, watch-pages.ts and the lesson state
// do not know it, and the site worker serves its page, learn/voice-care.html,
// as the asset layer has it, whatever the lessons' state.
//
// Every film's player has the way to it underneath, on the lesson's page and
// on its watch page: the same line of markup in each document (`.care-note`,
// lesson-sections.css), so it is there before any script. A lesson whose film
// goes up later takes the line with it; src/tests/voice-care-page.test.ts
// fails until it does, and holds the page and every copy to the facts below.
//
// Its MP4s are versions on R2, as the lessons' are (films.ts): a fixed cut
// goes up beside the old one, and its line here moves to the new folder in
// the same commit as its captions, chapters and length. `uploadDate` stays
// the first one.
//
// Pure data, read by the build and the tests too: nothing here may touch the
// DOM or `import.meta`.

import type { FilmSources } from './films'

export const VOICE_CARE = {
  title: 'Look after your voice',
  /** The page's clean path, and its document from the repository root. */
  path: '/learn/voice-care',
  document: 'learn/voice-care.html',
  /** How long the film runs, as the pages print it, and measured from the published MP4. */
  len: '2:09',
  duration: 'PT2M9S',
  /** The day its first MP4s went up. */
  uploadDate: '2026-12-23T00:00:00+01:00',
} as const

/** The film's two MP4s, both cut from its delivery master. */
export const VOICE_CARE_FILM: FilmSources = {
  hd: 'https://media.mercurypitch.com/learn/voice-care/v1/voice-care-1080p.mp4',
  sd: 'https://media.mercurypitch.com/learn/voice-care/v1/voice-care-720p.mp4',
}
