// ============================================================
// The notice on practice left on the device, in the pseudo-language
// ============================================================
//
// Its title, its paragraphs with the practice counted in bold, its two
// buttons, and the note it drafts for the team come through the language
// layer (local-progress.messages.ts), so a page in the pseudo-language
// shows none of them in plain English. What it still shows, named where it
// is asserted: the note's two lines for the team, `device:` and
// `account:` with their ids. The first paragraph is one message drawn
// around the bold count, which holds messages of its own, so it is swept
// whole (src/tests/helpers/pseudo-rich.ts).

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as LocalProgressNoticeModule from '@/features/account/local-progress-notice'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'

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

  it("drafts the note for the team in the layer's words, but the lines with its ids", () => {
    const message = new URL(
      progressHandoffUrl('device-a', 'account-b', {
        sessions: 3,
        ascentDays: 4,
      }),
    ).searchParams.get('message')
    const note = document.createElement('div')
    for (const line of message?.split('\n') ?? []) {
      const p = document.createElement('p')
      p.textContent = line
      note.append(p)
    }

    // For the team, in every language.
    expect(plainEnglish(note)).toEqual([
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
