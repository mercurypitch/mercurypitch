// ============================================================
// What went wrong with Google Drive, in words: which line, in which language
// ============================================================
//
// A trouble that has a code says its own sentence everywhere. Any other error
// is the browser's or our server's and holds English alone: English draws the
// line it always drew, and another language draws words of its own.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ApiDeadlineError } from '@/db/api-fetch'
import { failureWords } from '@/lib/failure-words'
import { definedCopies } from '@/lib/i18n/copy'
import { withLocale } from '@/lib/i18n/testing'
import { sayFailures } from '@/lib/no-answer-copy'
import { inPseudo } from '@/tests/helpers/left-behind'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { DriveTrouble } from './drive-client'
import { DriveApiError, DriveAuthError, DriveError } from './drive-client'
import { DRIVE_TROUBLE } from './drive-trouble.messages'
import { driveFailureLine, unknownFailureLine } from './drive-words'

const line = (error: unknown): string =>
  driveFailureLine(error, 'WHAT ENGLISH SAYS', 'THE SCREEN SAYS')

let release: () => void
beforeEach(() => {
  release = sayFailures(failureWords)
})
afterEach(() => release())

/** Those with a value to fill in, and what each says. */
const WITH_VALUES: readonly (readonly [DriveTrouble, string])[] = [
  [{ code: 'refused', status: 503, detail: '' }, 'Drive answered 503'],
  [
    { code: 'refused', status: 403, detail: 'Rate Limit Exceeded' },
    'Drive answered 403: Rate Limit Exceeded',
  ],
  [
    { code: 'sliceRefused', status: 500 },
    'Drive refused an upload slice (500).',
  ],
  [
    { code: 'downloadRefused', status: 404 },
    'Drive refused the download (404).',
  ],
  [
    { code: 'listRefused', status: 500 },
    'Drive refused the playlist upload (500).',
  ],
  [
    { code: 'partMissing', part: 'stem:vocal' },
    'The file has no stem:vocal part.',
  ],
]

/** Every other one, by the key of its sentence. */
const PLAIN = Object.entries(
  definedCopies().get('i18n:drive-trouble')?.english ?? {},
).flatMap(([code, said]) =>
  typeof said === 'string' && !said.includes('{') ? [{ code, said }] : [],
)

describe('a trouble with a code', () => {
  it.each(WITH_VALUES)('fills its values in: %o', (what, said) => {
    const error = new DriveError(what)
    expect(line(error)).toBe(said)
    const turned = inPseudo(() => line(error))
    expect(holdsPlain(turned, ['Rate Limit Exceeded', 'stem:vocal'])).toBe(
      false,
    )
  })

  it.each(PLAIN)('says its sentence: $code', ({ code, said }) => {
    const error = new DriveError({ code } as DriveTrouble)
    expect(line(error)).toBe(said)
    expect(holdsPlain(inPseudo(() => line(error)))).toBe(false)
  })

  it('is told apart in the console by that code', () => {
    const error = new DriveApiError(403, { code: 'uploadNotOpened' })
    expect(error.status).toBe(403)
    expect(error.message).toBe('Google Drive: {"code":"uploadNotOpened"}')
    expect(line(new DriveAuthError())).toBe(
      'Google Drive access has expired. Reconnect Drive to continue.',
    )
  })
})

describe('any other error', () => {
  it.each([
    ['an error of the browser', new Error('THE BROWSER SAYS WHY.')],
    ['one that no screen was to draw', new DriveError('a line of our own')],
    ['something that is no error', 'no'],
  ])('is the line of the screen: %s', (_, error) => {
    expect(line(error)).toBe('WHAT ENGLISH SAYS')
    expect(withLocale('de', () => line(error))).toBe('THE SCREEN SAYS')
  })

  it('says that Google was not reached where there is no network', () => {
    const error = new TypeError('Failed to fetch')
    expect(line(error)).toBe('WHAT ENGLISH SAYS')
    expect(inPseudo(() => line(error))).toBe(
      inPseudo(() => DRIVE_TROUBLE.notNow),
    )
  })

  it('says that our own servers did not answer', () => {
    const error = new ApiDeadlineError('https://api.test/api/auth/drive', 20000)
    expect(line(error)).toBe('WHAT ENGLISH SAYS')
    for (const read of [
      () => line(error),
      () => unknownFailureLine(error, 'WHAT ENGLISH SAYS', 'THE SCREEN SAYS'),
    ]) {
      const turned = inPseudo(read)
      expect(turned).not.toBe('THE SCREEN SAYS')
      expect(holdsPlain(turned)).toBe(false)
    }
  })
})
