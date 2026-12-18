// ============================================================
// The singer sheet in English, word for word
// ============================================================
//
// What the sheet itself builds with the singer's name: its name for a
// screen reader, the Block button that does it, and the titles that name
// the singer, as drawn. The words its copy builds are held in
// singer-sheet-english.test.ts. Written before the English moved into
// messages, and left as it was by the move.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAuthToken } from '@/db/services/user-service'
import { resetBlockedSingersForTests } from '@/stores/blocked-singers-store'
import type { SingerSheetSubject } from '@/stores/singer-sheet-store'
import { closeSingerSheet, openSingerSheet } from '@/stores/singer-sheet-store'
import { SingerSheet } from './SingerSheet'

function makeToken(provider: string): string {
  const payload = {
    sub: 'me',
    provider,
    exp: Math.floor(Date.now() / 1000) + 3600,
  }
  const body = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
  return `header.${body}.signature`
}

const SINGER: SingerSheetSubject = {
  userId: 'grace',
  displayName: 'Grace Hopper',
  onBlocked: vi.fn(),
}

const title = (): string | null =>
  screen.getByRole('heading', { level: 2 }).textContent

beforeEach(() => {
  localStorage.clear()
  setAuthToken(makeToken('password'))
  // Nothing here reaches the worker: every pane below is drawn before a
  // request would go.
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({}, { status: 500 })),
  )
  render(() => <SingerSheet onSignIn={vi.fn()} />)
  openSingerSheet(SINGER)
})

afterEach(() => {
  closeSingerSheet()
  resetBlockedSingersForTests()
  cleanup()
  vi.unstubAllGlobals()
  setAuthToken(null)
})

describe('the singer sheet, by the singer’s name, word for word', () => {
  it('names the sheet for a screen reader, and titles it with the singer', () => {
    expect(screen.getByRole('dialog').getAttribute('aria-label')).toBe(
      'Report or block Grace Hopper',
    )
    expect(title()).toBe('Grace Hopper')
  })

  it('titles the report with the singer, and counts the note', () => {
    fireEvent.click(screen.getByTestId('singer-choose-report'))

    expect(title()).toBe('Report Grace Hopper')
    expect(screen.getByText(/^\d+ of \d+$/u).textContent).toBe('0 of 500')
  })

  it('asks before a block, and names the singer on the button that does it', () => {
    fireEvent.click(screen.getByTestId('singer-choose-block'))

    expect(title()).toBe('Block Grace Hopper?')
    expect(screen.getByTestId('singer-block-confirm').textContent).toBe(
      'Block Grace Hopper',
    )
  })
})
