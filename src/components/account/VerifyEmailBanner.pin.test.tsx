// ============================================================
// The confirm-your-email nudge, pinned: the line built with the address
// ============================================================
//
// It names the address the link went to, in bold, at the end of its one
// line. Read whole, as a singer reads it. Written before the move of this
// English into a messages module (CONVENTIONS.md section 9) and left as it
// is by it.

import { render, waitFor } from '@solidjs/testing-library'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/db/services/auth-service', () => ({
  authStamp: () => 0,
  hasValidToken: () => true,
  fetchMe: vi.fn(async () => ({
    user: {
      authProvider: 'password',
      email: 'singer@example.test',
      emailVerified: false,
    },
  })),
  resendVerificationEmail: vi.fn(async () => undefined),
  takeEmailVerifyResult: () => null,
}))
vi.mock('@/stores/notifications-store', () => ({ showNotification: vi.fn() }))

const { VerifyEmailBanner } = await import('./VerifyEmailBanner')

describe('the nudge', () => {
  it('names the address the link went to, in bold', async () => {
    const { queryByTestId } = render(() => <VerifyEmailBanner />)
    await waitFor(() =>
      expect(queryByTestId('verify-email-banner')).not.toBeNull(),
    )
    const line = queryByTestId('verify-email-banner')?.querySelector('p')

    expect([
      line?.textContent,
      line?.querySelector('strong')?.textContent,
    ]).toEqual([
      'Confirm your email: we sent a link to singer@example.test',
      'singer@example.test',
    ])
  })
})
