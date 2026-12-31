// ============================================================
// The Progress record's reading, the messages: when it could not be read
// ============================================================
//
// TRANSLATOR NOTE. The Progress page reads a singer's record from the phone
// and from their account. These are the lines it shows when that read failed,
// whole or in part, under a heading that says so. The tone is plain and
// says what still stands: nothing the singer did is lost.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Nothing could be read.
  failed: 'Progress could not load. Your saved practice is unchanged.',
  // A part could not be read, and the page shows the rest. `{what}`,
  // `{first}` and `{second}` are written by the app, each a few words that
  // say of one part of the record how it is, with a capital: "Earned marks
  // unavailable", "Voiceprint history unavailable". Of three or more the
  // line names two.
  partial: '{what}. The available record is still shown.',
  partialTwo: '{first}. {second}. The available record is still shown.',
  partialUnnamed: 'Some updates could not be loaded.',
} as const

export type ProgressStatusMessages = typeof EN

export const PROGRESS_STATUS = /* @__PURE__ */ defineCopy(
  'i18n:progress-status',
  EN,
  {
    es: () => import('./progress-status.messages.es'),
    de: () => import('./progress-status.messages.de'),
    fr: () => import('./progress-status.messages.fr'),
    it: () => import('./progress-status.messages.it'),
    hr: () => import('./progress-status.messages.hr'),
  },
)
