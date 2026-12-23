// ============================================================
// Voice-care page — "Look after your voice" as a film, on its own page
// ============================================================
//
// A watch page like a lesson film's (kit/watch-pages.ts), for a film that
// belongs to no lesson: the markup plays it, and this adds the chapters, the
// transcript and the jumps between them (kit/episode.ts). It imports no CSS:
// the page links kit/lesson-watch.css, which says why.

import { createEpisode } from '@/features/lessons/kit/episode'
import { VOICE_CARE_FILM } from '@/features/lessons/kit/voice-care'
import vttUrl from './assets/voice-care.en.vtt?url'
import { FILM_CAPTIONS_TEXT, FILM_CHAPTERS } from './film'

createEpisode({
  film: VOICE_CARE_FILM,
  captions: vttUrl,
  vtt: FILM_CAPTIONS_TEXT,
  chapters: FILM_CHAPTERS,
  inMarkup: true,
})
