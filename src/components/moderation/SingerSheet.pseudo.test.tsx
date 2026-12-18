// ============================================================
// The singer sheet in the pseudo-language
// ============================================================
//
// Every word the singer sheet writes itself comes through the language
// layer (singer-sheet.messages.ts, read by SingerSheet.tsx and
// singer-sheet-copy.ts), so a page in the pseudo-language shows none of it
// in plain English, on any pane: the two choices, the report with its
// reasons and its count, sending it, sent and already sent, the block,
// blocking and blocked, the sign-in a guest is asked for, and every way a
// report or a block can fail. What it still shows is named where it is
// asserted: the singer's own name, the first pane's title. The requests
// are stand-ins that answer as each test says, or hold their answer back.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import type * as ModerationService from '@/db/services/moderation-service'
import type { ModerationProblem } from '@/db/services/moderation-service'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as BlockedSingers from '@/stores/blocked-singers-store'
import type { SingerSheetSubject } from '@/stores/singer-sheet-store'
import { closeSingerSheet, openSingerSheet } from '@/stores/singer-sheet-store'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { SingerSheet } from './SingerSheet'

const answers = vi.hoisted(() => ({
  registered: true,
  /** Hold every request's answer back, to show the sheet while it is out. */
  hold: false,
  report: { status: 'sent' } as { status: string },
  block: { status: 'blocked' } as { status: string },
}))

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  accountHeld: () => answers.registered,
  handleCloudSessionRejected: vi.fn(() => true),
}))

vi.mock('@/db/services/moderation-service', async (importOriginal) => ({
  ...(await importOriginal<typeof ModerationService>()),
  reportContent: vi.fn(async () =>
    answers.hold ? new Promise(() => {}) : answers.report,
  ),
}))

vi.mock('@/stores/blocked-singers-store', async (importOriginal) => ({
  ...(await importOriginal<typeof BlockedSingers>()),
  blockSingerAndHide: vi.fn(async () =>
    answers.hold ? new Promise(() => {}) : answers.block,
  ),
}))

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** The singer's own name, as they wrote it. */
const NAME = 'Grace Hopper'

const SINGER: SingerSheetSubject = { userId: 'grace', displayName: NAME }

const sheet = (): HTMLElement => screen.getByRole('dialog')

const pane = (): string | null =>
  screen.getByTestId('singer-sheet').getAttribute('data-pane')

function open(): void {
  render(() => <SingerSheet onSignIn={vi.fn()} />)
  openSingerSheet(SINGER)
}

/** To the report, with its first reason chosen. */
function toReport(): void {
  fireEvent.click(screen.getByTestId('singer-choose-report'))
  const reason = sheet().querySelector<HTMLInputElement>('input[type="radio"]')
  if (reason) fireEvent.click(reason)
}

async function sendReport(): Promise<void> {
  toReport()
  fireEvent.click(screen.getByTestId('singer-report-send'))
  await waitFor(() => expect(pane()).not.toBe('report'))
}

async function block(): Promise<void> {
  fireEvent.click(screen.getByTestId('singer-choose-block'))
  fireEvent.click(screen.getByTestId('singer-block-confirm'))
  await waitFor(() => expect(pane()).not.toBe('block'))
}

beforeEach(() => {
  setAppLocale('en-XA')
  answers.registered = true
  answers.hold = false
  answers.report = { status: 'sent' }
  answers.block = { status: 'blocked' }
})

afterEach(() => {
  closeSingerSheet()
  cleanup()
})

describe('the singer sheet in the pseudo-language', () => {
  it('names the sheet and its two choices in the layer’s words, under the singer’s name', () => {
    open()

    expect(sheet().getAttribute('aria-label')).toMatch(PSEUDO)
    expect(plainEnglish(sheet(), { names: [NAME] })).toEqual([])
  })

  it('asks for the report in the layer’s words, and counts the note', () => {
    open()
    toReport()

    expect(pane()).toBe('report')
    expect(
      [...sheet().querySelectorAll('input[type="radio"]')].map(
        (input) => input.parentElement?.textContent,
      ),
    ).toHaveLength(6)
    expect(plainEnglish(sheet())).toEqual([])
  })

  it('says a report is on its way, sent, or with us already, in the layer’s words', async () => {
    answers.hold = true
    open()
    toReport()
    fireEvent.click(screen.getByTestId('singer-report-send'))
    expect(screen.getByTestId('singer-report-send').textContent).toMatch(PSEUDO)
    expect(plainEnglish(sheet())).toEqual([])
    closeSingerSheet()
    cleanup()

    answers.hold = false
    open()
    await sendReport()
    expect(pane()).toBe('sent')
    expect(plainEnglish(sheet())).toEqual([])
    closeSingerSheet()
    cleanup()

    answers.report = { status: 'already-open' }
    open()
    await sendReport()
    expect(pane()).toBe('already')
    expect(plainEnglish(sheet())).toEqual([])
  })

  it('asks before a block, blocks, and says so, in the layer’s words', async () => {
    open()
    fireEvent.click(screen.getByTestId('singer-choose-block'))
    expect(pane()).toBe('block')
    expect(plainEnglish(sheet())).toEqual([])
    closeSingerSheet()
    cleanup()

    answers.hold = true
    open()
    fireEvent.click(screen.getByTestId('singer-choose-block'))
    fireEvent.click(screen.getByTestId('singer-block-confirm'))
    expect(screen.getByTestId('singer-block-confirm').textContent).toMatch(
      PSEUDO,
    )
    expect(plainEnglish(sheet())).toEqual([])
    closeSingerSheet()
    cleanup()

    answers.hold = false
    open()
    await block()
    expect(pane()).toBe('blocked')
    expect(plainEnglish(sheet())).toEqual([])
  })

  it('asks a guest to sign in in the layer’s words', () => {
    answers.registered = false
    open()

    expect(pane()).toBe('account')
    expect(plainEnglish(sheet())).toEqual([])
  })

  const REPORT_PROBLEMS: ModerationProblem[] = [
    'refused',
    'suspended',
    'missing',
    'self',
    'invalid',
    'busy',
    'full',
    'unreachable',
    'server',
  ]

  it.each(REPORT_PROBLEMS)(
    'says why a report failed in the layer’s words: %s',
    async (problem) => {
      answers.report = { status: problem }
      open()
      await sendReport()

      expect(pane()).toBe('problem')
      expect(plainEnglish(sheet())).toEqual([])
    },
  )

  it.each(REPORT_PROBLEMS.filter((problem) => problem !== 'invalid'))(
    'says why a block failed in the layer’s words: %s',
    async (problem) => {
      answers.block = { status: problem }
      open()
      await block()

      expect(pane()).toBe('problem')
      expect(plainEnglish(sheet())).toEqual([])
    },
  )
})
