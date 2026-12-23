// ============================================================
// Voice-care film — its chapters and captions
// ============================================================
//
// Where the film plays from and how long it runs are kit/voice-care.ts's.
// Captions and chapters travel with the film: a re-cut regenerates both, and
// the copies here change in the same commit as the MP4 URLs.

import chapters from './assets/chapters.json'
import captionsText from './assets/voice-care.en.vtt?raw'

/** The film's chapters, each starting at a scene cut in the final film. */
export const FILM_CHAPTERS: readonly { title: string; start: number }[] =
  chapters.map((c) => ({ title: c.title, start: c.start }))

/** The captions' own text, for the transcript (the player loads the same file as a track). */
export const FILM_CAPTIONS_TEXT: string = captionsText
