// ============================================================
// What a singer did day by day, the messages of its small pictures
// ============================================================
//
// TRANSLATOR NOTE. The website draws a singer's practice as small squares, one
// a day, darker for a day with more in it: in the panel at the side, and in a
// calendar. A square has no words of its own. Its sentence shows when the
// pointer rests on it.
//
//   session, run   one go at singing that was scored and kept. English says
//                  the one in the panel and the other in the calendar
//   {percent}      a score with its sign: "88%"

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The squares in the panel at the side ──
  // The picture's name, for a screen reader.
  heatmap: 'Practice activity heatmap',
  // {date} is the day: "2026-05-08" in English, and as your language writes a
  // date in the others.
  heatmapDay: plural({
    one: '{date}: {n} session',
    other: '{date}: {n} sessions',
  }),

  // ── A day of the calendar ──
  // Behind the day, "Fri, May 8": what was sung on it.
  noPractice: 'No practice',
  // {kinds} is one to four of the names below, with commas between them.
  day: plural({
    one: '{n} run ({kinds}), best {percent}',
    other: '{n} runs ({kinds}), best {percent}',
  }),
  // What a run was: over a melody the singer picked, a drill, a set task that
  // is ranked, or a go at the melody everybody sings. The pages that name a
  // run alone say these otherwise (run-kinds.messages.ts).
  kind: select({
    practice: 'session',
    exercise: 'exercise',
    challenge: 'challenge',
    weekly: 'weekly challenge',
  }),

  // ── The line of the last scores ──
  // The picture's name, for a screen reader: a small line that goes up and
  // down with a singer's last scores.
  sparkline: 'Score trend sparkline',
} as const

export type PracticeActivityMessages = typeof EN

export const PRACTICE_ACTIVITY = /* @__PURE__ */ defineCopy(
  'i18n:practice-activity',
  EN,
  {},
)
