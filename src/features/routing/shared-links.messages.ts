// ============================================================
// Links people share, the messages
// ============================================================
//
// TRANSLATOR NOTE. A singer can send somebody a melody, an exercise or a
// practice routine as a link to the website. One of these stands in the
// corner of the page when such a link is opened, or copied.
//
//   an exercise   one practice game with the voice
//   a routine     several of them in a row, its steps called segments

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // It opened. {name} is what its maker called it.
  melodyLoaded: 'Loaded shared melody: {name}',
  exerciseLoaded: 'Loaded shared exercise: {name}',
  routineLoaded: 'Loaded shared routine: {name}',
  // It took the place of the routine somebody was in the middle of.
  routineReplaced:
    'Loaded shared routine. Your previous progress was replaced.',
  // It has nothing in it that can be played.
  melodyEmpty: 'Shared melody is empty or invalid',
  exerciseInvalid: 'Shared exercise is invalid',
  routineEmpty: 'Shared routine has no segments',
  // The link itself no longer works: it is of a kind the website no longer
  // reads, the server has nothing under it any more, or what it has is broken.
  outdated:
    'This shared link may have expired or was created in an older version.',
  expired: 'This shared link has expired or is invalid.',
  broken: 'Shared content is corrupted or in an older format.',

  // ── The button that copies a link to the open melody ──
  nothingToShare: 'No melody to share',
  copied: 'Share link copied!',
  // The panel of the daily routine says it too, of a link to the routine.
  notCopied: 'Failed to copy link',
} as const

export type SharedLinksMessages = typeof EN

export const SHARED_LINKS = /* @__PURE__ */ defineCopy('i18n:shared-links', EN)
