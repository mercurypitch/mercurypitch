// ============================================================
// The notice on practice left on the device, in the pseudo-language
// ============================================================
//
// Its title, its paragraphs with the practice counted in bold, and its two
// buttons come through the language layer (local-progress.messages.ts), so a
// page in the pseudo-language shows none of them in plain English. The note
// it drafts for the team stays English in every language, word for word. The
// first paragraph is one message drawn around the bold count, which holds
// messages of its own, so it is swept whole (src/tests/helpers/pseudo-rich.ts).

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as LocalProgressNoticeModule from '@/features/account/local-progress-notice'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'

const stand = vi.hoisted(() => ({
  progress: { sessions: 3, ascentDays: 4 },
}))

vi.mock('@/db/services/user-service', () => ({
  getDeviceId: () => 'device-a',
  getUserId: () => 'account-b',
  authVersion: () => 0,
}))
vi.mock('@/features/account/local-progress-notice', async (importOriginal) => ({
  ...(await importOriginal<typeof LocalProgressNoticeModule>()),
  localProgressNoticeDue: () => true,
  localProgressAtSignIn: () => stand.progress,
}))

const { LocalProgressNotice } = await import('./LocalProgressNotice')
const { describeLocalProgress, progressHandoffUrl } =
  await import('@/features/account/local-progress-notice')

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

beforeEach(() => {
  setAppLocale('en-XA')
})

afterEach(() => {
  cleanup()
  resetLocaleForTests()
})

describe('the notice in the pseudo-language', () => {
  it.each([
    { sessions: 1, ascentDays: 0 },
    { sessions: 0, ascentDays: 4 },
    { sessions: 3, ascentDays: 4 },
  ])("says everything in the layer's words for %o", (progress) => {
    stand.progress = progress

    const { getByTestId } = render(() => <LocalProgressNotice />)

    expect(
      plainEnglishAcross(getByTestId('local-progress-notice'), 'p'),
    ).toEqual([])
  })

  it('drafts the note for the team in English, whatever the language', () => {
    const message = new URL(
      progressHandoffUrl('device-a', 'account-b', {
        sessions: 1,
        ascentDays: 4,
      }),
    ).searchParams.get('message')

    expect(message?.split('\n')).toEqual([
      'Move my practice history to my account.',
      '',
      'I signed in and my earlier practice stayed on my old device identity.',
      'What is on the device: 1 practice session and 4 days of The Ascent.',
      '',
      'Please can you move it across?',
      '',
      '--- for Mercury Pitch, please leave this in ---',
      'device: device-a',
      'account: account-b',
    ])
  })

  it('counts what was left through the layer, alone, joined, or nothing', () => {
    for (const progress of [
      { sessions: 1, ascentDays: 0 },
      { sessions: 0, ascentDays: 1 },
      { sessions: 2, ascentDays: 5 },
      { sessions: 0, ascentDays: 0 },
    ]) {
      expect(describeLocalProgress(progress)).toMatch(PSEUDO)
    }
  })
})
