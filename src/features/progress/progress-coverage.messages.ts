// ============================================================
// What the Progress record could read, the messages
// ============================================================
//
// TRANSLATOR NOTE. The Progress page reads a singer's record in parts: the
// scored sessions, the voiceprints, what they did with their account, the
// marks they earned. Each of these says of one part how much of it was read.
// They are drawn in two places.
//
// At the foot of the page, the sessions, the weeks and where the sessions
// come from, joined by the app: "Latest 6 of 42 scored sessions · 13
// calendar weeks. Session, exercise, challenge and weekly results share this
// record source."
//
// And in a line over a record that could not all be read, in place of
// `{what}`, or of `{first}` and `{second}`, in progress-status.messages.ts:
// "Earned marks unavailable. The available record is still shown." So write
// each with a capital: it stands as a sentence there. None takes a full stop
// but `sessionsSource`, which is a sentence of its own.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The scored sessions ──
  // A session is one run that was scored. All of them were read, or only the
  // latest of a long history: `{loaded}` of the `{n}` there are, or `{n}` of
  // a number the app does not know.
  sessions: 'All scored sessions currently available',
  sessionsLatestOf: plural({
    other: 'Latest {loaded} of {n} scored sessions',
  }),
  sessionsLatest: plural({ other: 'Latest {n} scored sessions' }),
  sessionsUnavailable: 'Scored session history unavailable',
  // A whole sentence, the last at the foot of the page: runs of every kind
  // are counted together.
  sessionsSource:
    'Session, exercise, challenge and Legend results share this record source.',

  // The weeks the page draws, Monday to Sunday.
  weeks: '13 calendar weeks',

  // ── The parts that could not be read ──
  voiceprintsUnavailable: 'Voiceprint history unavailable',
  // What was done with an account and is no scored run: playlists, stems.
  activityUnavailable: 'Account activity unavailable',
  // Badges and achievements.
  marksUnavailable: 'Earned marks unavailable',
  // How long was sung, of runs that nobody timed.
  minutesNotShown: 'Practice minutes not shown',
} as const

export type ProgressCoverageMessages = typeof EN

export const PROGRESS_COVERAGE = /* @__PURE__ */ defineCopy(
  'i18n:progress-coverage',
  EN,
  {
    es: () => import('./progress-coverage.messages.es'),
    de: () => import('./progress-coverage.messages.de'),
    fr: () => import('./progress-coverage.messages.fr'),
    it: () => import('./progress-coverage.messages.it'),
    hr: () => import('./progress-coverage.messages.hr'),
  },
)
