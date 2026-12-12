// ============================================================
// A song card's find-by-singing marks say Mercury Sing
// ============================================================
//
// A song whose vocal is fingerprinted carries a small mark on its Vocal
// pill, and Show more adds a button that indexes the vocal again. Both are
// named after the feature they feed, Mercury Sing, on the web and on the
// phone, and neither says Shazam, in its words or in its tooltip.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

const SESSION_ID = 'session-mercury-sing'

async function renderCard(isNative: boolean): Promise<void> {
  vi.resetModules()
  vi.doMock('@/lib/native-build', async (importOriginal) => ({
    ...((await importOriginal()) as Record<string, unknown>),
    IS_NATIVE_BUILD: isNative,
    CAN_TAKE_PAYMENT: !isNative,
  }))
  vi.doMock('@/lib/shazam/melody-fingerprints', async (importOriginal) => ({
    ...((await importOriginal()) as Record<string, unknown>),
    hasStemFingerprint: () => true,
  }))
  const { saveAllUvrSessions } = await import('@/stores/app-store')
  saveAllUvrSessions([
    {
      sessionId: SESSION_ID,
      status: 'completed',
      progress: 100,
      outputs: { vocal: '/stems/vocal.wav', instrumental: '/stems/inst.wav' },
      createdAt: Date.now() - 3_600_000,
    } as never,
  ])
  const { UvrSessionResult } = await import('@/components/UvrSessionResult')
  render(() => <UvrSessionResult sessionId={SESSION_ID} />)
}

/** Words on the card, and every tooltip and accessible name on it. */
function everythingShown(): string {
  const labels = [...document.querySelectorAll('[title], [aria-label]')].map(
    (el) =>
      `${el.getAttribute('title') ?? ''} ${el.getAttribute('aria-label') ?? ''}`,
  )
  return `${document.body.textContent ?? ''} ${labels.join(' ')}`
}

const IMPORT_BUDGET_MS = 30_000

afterEach(() => {
  cleanup()
  vi.doUnmock('@/lib/native-build')
  vi.doUnmock('@/lib/shazam/melody-fingerprints')
  vi.resetModules()
})

describe("a fingerprinted song's card", () => {
  for (const isNative of [false, true]) {
    it(
      `names Mercury Sing on the ${isNative ? 'phone' : 'web'}, never Shazam`,
      async () => {
        await renderCard(isNative)
        fireEvent.click(screen.getByRole('button', { name: 'Show more' }))

        const mark = document.querySelector('.stem-pill-shazam')
        expect(mark).not.toBeNull()
        expect(mark).toHaveTextContent('Mercury Sing')
        expect(mark?.getAttribute('title')).toBe(
          'Mercury Sing can find this song',
        )
        expect(
          document.querySelector('.stem-pill-reindex')?.getAttribute('title'),
        ).toBe('Re-index for Mercury Sing')
        expect(everythingShown()).not.toMatch(/shazam/i)
      },
      IMPORT_BUDGET_MS,
    )
  }
})
