// ============================================================
// The reset page, pinned: the line built with the address
// ============================================================
//
// Once a link is asked for, the page names the address it went to, in
// bold, inside one sentence; and the request form's own line, whose
// apostrophe the source writes as an entity. Each read whole, as a singer
// reads it. Written before the move of this English into a messages module
// (CONVENTIONS.md section 9) and left as it is by it.

import { fireEvent, render, screen } from '@solidjs/testing-library'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  requestPasswordReset: vi.fn(async () => undefined),
}))
vi.mock('@/stores/ui-store', () => ({ openAuthModal: vi.fn() }))

const { ResetPasswordPage } = await import('./ResetPasswordPage')

describe('asking for a reset link', () => {
  it('says what to enter, then names the address the link went to', async () => {
    render(() => <ResetPasswordPage token={null} onClose={vi.fn()} />)
    const asked = screen
      .getByTestId('reset-password-page')
      .querySelector('p')?.textContent

    fireEvent.input(screen.getByTestId('reset-email-input'), {
      target: { value: 'singer@example.test' },
    })
    fireEvent.click(screen.getByTestId('reset-request-submit'))
    const sent = await screen.findByTestId('reset-request-sent')
    const line = sent.querySelector('p')

    expect(asked).toBe(
      "Enter your account email and we'll send you a link to choose a new password.",
    )
    expect([
      line?.textContent,
      line?.querySelector('strong')?.textContent,
    ]).toEqual([
      'If an account exists for singer@example.test, a reset link is on its way. The link expires in 2 hours.',
      'singer@example.test',
    ])
  })
})
