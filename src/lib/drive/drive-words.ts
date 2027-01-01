// ============================================================
// What went wrong with Google Drive, in the app's language
// ============================================================
//
// A failure is kept as what was thrown, never as its sentence, and read here
// where it is drawn: the line then follows a change of language. What we or
// Google refused has a code (drive-client.ts) and a sentence of its own in
// every language. Anything else is the browser's own error, or our server's,
// and those write English alone. English goes on showing what it always did,
// and any other language says what it knows: that our servers did not answer,
// that Google was not reached, or the screen's own line.

import { appLocale } from '@/lib/i18n/locale'
import { failureText, isNoAnswer } from '@/lib/no-answer-copy'
import type { DriveTrouble } from './drive-client'
import { DriveError } from './drive-client'
import { DRIVE_TROUBLE } from './drive-trouble.messages'

/** The sentence of a trouble that has one. */
function troubleLine(why: DriveTrouble): string {
  switch (why.code) {
    case 'refused': {
      const { status, detail } = why
      return detail === ''
        ? DRIVE_TROUBLE.refused({ status })
        : DRIVE_TROUBLE.refusedWhy({ status, detail })
    }
    case 'sliceRefused':
    case 'downloadRefused':
    case 'listRefused':
      return DRIVE_TROUBLE[why.code]({ status: why.status })
    case 'partMissing':
      return DRIVE_TROUBLE.partMissing({ part: why.part })
    default:
      return DRIVE_TROUBLE[why.code]
  }
}

/**
 * The line a screen draws for a failure that has no sentence of ours.
 * `english` is what English says, mostly the error's own words, and `general`
 * what any other language says where nothing more exact is known.
 */
export function unknownFailureLine(
  error: unknown,
  english: string,
  general: string,
): string {
  if (appLocale() === 'en') return english
  return isNoAnswer(error) ? failureText(error, general) : general
}

/** The same for a failure on the way to Drive: a code has its own sentence,
 *  and a TypeError is what fetch() throws where there is no network. */
export function driveFailureLine(
  error: unknown,
  english: string,
  general: string,
): string {
  if (error instanceof DriveError && error.why !== undefined) {
    return troubleLine(error.why)
  }
  const line = error instanceof TypeError ? DRIVE_TROUBLE.notNow : general
  return unknownFailureLine(error, english, line)
}
