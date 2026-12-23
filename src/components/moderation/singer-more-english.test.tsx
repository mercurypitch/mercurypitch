// ============================================================
// The button for more about a singer, by name, in English
// ============================================================
//
// Word for word, as a screen reader says it: named for the singer, or by
// the name its row gives it. Written before this English moved into
// messages, and left as it was by the move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { SingerMoreButton } from './SingerMoreButton'

const ADA = { userId: 'user-9', displayName: 'Ada' }

function named(label?: string): string | null {
  render(() => <SingerMoreButton subject={ADA} label={label} />)
  return screen.getByRole('button').getAttribute('aria-label')
}

afterEach(cleanup)

describe('the button for more about a singer', () => {
  it('is named for the singer', () => {
    expect(named()).toBe('More about Ada')
  })

  it('keeps the name its row gives it', () => {
    expect(named('More about Ode to Joy, shared by Ada')).toBe(
      'More about Ode to Joy, shared by Ada',
    )
  })
})
