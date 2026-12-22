// ============================================================
// The day's close in the pseudo-language
// ============================================================
//
// Every word of the page that closes today's three comes through the
// language layer (day-done.messages.ts, the path's in
// lib/ear/path.messages.ts, and the drills' and the bench's from their own
// modules): the head, each kind of move, the path's count and its line, the
// reminder's row in each state, and the ways out. A line drawn around an
// element, the path's count or a move from one number to the next, is read
// as the one line a singer reads.
//
// The page is opened in English, and the app turns to the pseudo-language
// with it open: a word read once, as the page opened, would stay in English.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PathMilestone, PathSnapshot } from '@/lib/ear/path'
import { earPath } from '@/lib/ear/path'
import type { SprintSegment } from '@/lib/ear/sprint'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import type { NativeDeviceApi, NativeReminders, NativeShellApi, } from '@/stores/native-shell-store'
import { registerNativeDevice, registerShellApi, } from '@/stores/native-shell-store'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'
import styles from './bench.module.css'
import { resetRemindersForTests, turnRemindersOff } from './reminder'
import { recordTodayMove } from './session'
import { TodayDone } from './TodayDone'

const kept = vi.hoisted(() => ({ day: 0 }))

vi.mock('@/stores/ear-lab-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  earToday: (): string => `day ${kept.day}`,
  todaysSprint: (): SprintSegment[] => [
    {
      kind: 'threshold',
      drillId: 'hairline',
      reason: 'weakest',
      reversals: 4,
    },
    {
      kind: 'identification',
      drillId: 'home',
      reason: 'unmeasured',
      rounds: 8,
    },
    {
      kind: 'identification',
      drillId: 'stack',
      reason: 'rotation',
      rounds: 8,
    },
  ],
}))
// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

/** Letters the pseudo-language did not write: a word handed to a message
 *  as a value without coming through the layer, which a sweep lets pass. */
const PLAIN = /[a-z]+/giu

/** The lines drawn around an element: a move's numbers, the path's count. */
const ACROSS = `.${styles.move}, .${styles.count}`

const releases: Array<() => void> = []

// The moves are kept by the day: each test has a day of its own.
beforeEach(() => {
  localStorage.clear()
  kept.day += 1
})

afterEach(async () => {
  cleanup()
  await turnRemindersOff()
  resetRemindersForTests()
  for (const release of releases.splice(0)) release()
  setAppLocale('en')
})

const DARK: PathSnapshot = {
  attempted: new Set<string>(),
  seals: [],
  regulationDays: 0,
}

/** The path with its first `lit` orbs lit. */
const pathLit = (lit: number): PathMilestone[] =>
  earPath(DARK).map((milestone, at) => ({ ...milestone, lit: at < lit }))

/** Open the close in English. The path is laid out again when the language
 *  changes, as the screen that opens the close lays it out. */
function openPage(lit = 0, litAtOpen: readonly string[] = []): HTMLElement {
  setAppLocale('en')
  render(() => (
    <TodayDone
      milestones={pathLit(lit)}
      litAtOpen={litAtOpen}
      onReport={() => undefined}
      onClose={() => undefined}
    />
  ))
  return screen.getByTestId('merc-today-done')
}

/** How many lines the page says, one drawn around an element as one. */
function lines(page: HTMLElement): number {
  const copy = page.cloneNode(true) as HTMLElement
  for (const block of copy.querySelectorAll(ACROSS)) {
    const whole = block.textContent
    block.textContent = whole
  }
  const texts = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT)
  let count = 0
  while (texts.nextNode()) {
    if (texts.currentNode.nodeValue?.trim() !== '') count += 1
  }
  return count
}

/** Turn the open page from English to the pseudo-language, and list what did
 *  not come through the layer. A page that says fewer lines or more than it
 *  did in English, or none at all, is on the list too. */
function leftInEnglish(page: HTMLElement): string[] {
  const english = lines(page)
  setAppLocale('en-XA')
  const turned = lines(page)
  return [
    ...(english > 0 && turned === english
      ? []
      : [`${english} lines, then ${turned}`]),
    ...plainEnglishAcross(page, ACROSS),
    ...(page.textContent?.match(PLAIN) ?? []),
  ]
}

describe("the day's close in the pseudo-language", () => {
  it('leaves nothing in English with no move noted', () => {
    expect(leftInEnglish(openPage())).toEqual([])
  })

  it('leaves nothing in English in any kind of move', () => {
    const at = { before: '11.2 ¢', after: '9.4 ¢' }
    for (const caption of [
      'practice',
      'provisional',
      'rating',
      'rating, settling',
    ] as const) {
      kept.day += 1
      const day = `day ${kept.day}`
      recordTodayMove(day, { ...at, drillId: 'hairline', caption })
      recordTodayMove(day, { ...at, drillId: 'home', before: null, caption })

      expect(leftInEnglish(openPage()), caption).toEqual([])
      cleanup()
    }
  })

  it('leaves nothing in English at any place on the path', () => {
    const all = earPath(DARK).map((milestone) => milestone.id)
    for (let lit = 0; lit <= all.length; lit++) {
      // The day lit the last of them, then none of them.
      for (const before of [Math.max(0, lit - 1), lit]) {
        const page = openPage(lit, all.slice(0, before))
        expect(leftInEnglish(page), `${before} lit, then ${lit}`).toEqual([])
        cleanup()
      }
    }
  })

  it.each([
    ['set', { answer: 'granted', takes: true }],
    ['refused, with the way to Settings', { answer: 'denied', takes: true }],
    ['not on this phone', { answer: 'unavailable', takes: true }],
    ['not taken by the phone', { answer: 'granted', takes: false }],
  ] as const)(
    'leaves nothing in English on the reminder: %s',
    async (_, { answer, takes }) => {
      const reminders = {
        permission: vi.fn(async () => answer),
        ask: vi.fn(async () => answer),
        schedule: vi.fn(async () => takes),
        cancel: vi.fn(async () => true),
      } satisfies NativeReminders
      releases.push(
        registerNativeDevice({ reminders } as unknown as NativeDeviceApi),
        registerShellApi({
          openAppSettings: async () => true,
        } as unknown as NativeShellApi),
      )
      const page = openPage()
      expect(leftInEnglish(page)).toEqual([])
      setAppLocale('en')

      fireEvent.click(screen.getByRole('switch'))
      const note = screen.getByTestId('merc-reminder-note')
      if (answer === 'granted' && takes) {
        await waitFor(() => expect(reminders.schedule).toHaveBeenCalled())
      } else {
        await waitFor(() => expect(note.textContent).not.toBe(''))
      }

      expect(leftInEnglish(page)).toEqual([])
      expect(screen.queryAllByTestId('merc-reminder-settings')).toHaveLength(
        answer === 'denied' ? 1 : 0,
      )
    },
  )
})
