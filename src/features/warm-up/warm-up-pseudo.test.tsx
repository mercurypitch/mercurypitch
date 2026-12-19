// ============================================================
// The Warm-up path in the pseudo-language: what is left in English
// ============================================================
//
// Every word the path writes itself comes through the language layer
// (warm-up.messages.ts, and warm-up.cloud.messages.ts for the padlock),
// and each stop is named as the shell titles its room (exercise-names.ts),
// so a path in the pseudo-language shows none of it in plain English: the
// chip, the stops and what a screen reader hears of each, the card back
// from a stop, Again, Skip and Next, the countdown and its pause, the end,
// the padlock and the level's lines. Here the shell's titles are a copy
// object of the test's, as the app's are (screen-titles.messages.ts), and a
// stop's result is the line its room wrote, in the language it was sung in.
// What it still shows, each named where it is asserted: the level's name
// on its pill and the levels' names on its sheet, which are Settings'
// words, and the week's dots, which warm-up-days.ts names for a screen
// reader.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GLIDE } from '@/components/room-kit/glide/glide.messages'
import { defineCopy } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { setExerciseLevel } from '@/stores/exercise-level'
import { registerShellApi } from '@/stores/native-shell-store'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { ACTIONS_MS } from './path-motion'
import { pinnedSource } from './path-source'
import { PATH_WORDS } from './path-view'
import type { StopMark, WarmUpDay } from './routine'
import { atEnd, freshDay, tally } from './routine'
import type { WarmUpPlan } from './warm-up-plan'
import { OWNER_ROUTINE, WEB_ROUTINE } from './warm-up-plan'
import type { LastMove } from './warm-up-store'
import { WarmUpPath } from './WarmUpPath'

vi.mock('@/lib/haptics', () => ({
  haptics: { tapLight: vi.fn(), tapMedium: vi.fn(), success: vi.fn() },
}))

vi.mock('@/components/room-kit/MercView', () => ({
  MERC_FEET: 0.81,
  MercView: () => document.createElement('div'),
}))

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** The levels' names: Settings' words, which move with Settings' tiers. */
const LEVEL_NAMES = ['Learning', 'Singer', 'Professional']

/** The level's name on its pill in the bar, at the singer's level. */
const LEVEL_PILL = ['Singer']

/** The week's dots, named for a screen reader by warm-up-days.ts. */
const WEEK_SAID = 'Warmed up this week: today'

/** Each room's title, as the shell's messages serve it. */
const TITLES = defineCopy('i18n:test-warm-up-titles', {
  'long-note-lantern': 'Long note',
  'echo-stars': 'Echo',
  'warm-up-path': 'Warm-up',
  'lip-roll-bay': 'Lip roll',
  'ng-slides-bridge': 'Ng slides',
  'home-note-lighthouse': 'Home note',
  'first-note-stage': 'First note',
  'leap-cliffs': 'Leap',
  'harmony-lake': 'Harmony',
} as const)

let unregister: (() => void) | undefined

beforeEach(() => {
  setAppLocale('en-XA')
  setExerciseLevel('singer')
  unregister = registerShellApi({
    pushSettings: () => undefined,
    exerciseName: (id) => TITLES[id],
  })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  unregister?.()
  unregister = undefined
  document.body.innerHTML = ''
  setAppLocale('en')
})

/** A stop sung, its line written by its room in the language in use. */
const lit = (pct: number): StopMark => ({
  state: 'done',
  line: GLIDE.litLine({ pct }),
})
const SKIPPED: StopMark = { state: 'skipped' }

/** A day of a plan with these marks, the rest waiting. */
function dayWith(
  marks: readonly StopMark[],
  plan: WarmUpPlan = OWNER_ROUTINE,
): WarmUpDay {
  const fresh = freshDay(plan, '2026-10-19', 0)
  const day = {
    ...fresh,
    marks: fresh.marks.map((mark, i) => marks[i] ?? mark),
  }
  return { ...day, warmedUp: atEnd(day) && tally(day).done > 0 }
}

/** The path on a run pinned as it is handed in; still unless it counts down. */
function mount(
  day: WarmUpDay,
  last: LastMove | null,
  { canStart = true, still = true } = {},
): void {
  render(() => (
    <WarmUpPath
      source={pinnedSource({ day, last, canStart })}
      onOpenRoom={() => undefined}
      onDone={() => undefined}
      onSong={() => undefined}
      still={still}
    />
  ))
}

const text = (id: string): string | null =>
  screen.getByTestId(id).textContent ?? null
const label = (id: string): string | null =>
  screen.getByTestId(id).getAttribute('aria-label')
const heard = (): string | null =>
  document.querySelector('[role="status"][aria-live="polite"]')?.textContent ??
  null
const stopsHeard = (): (string | null)[] =>
  screen
    .getAllByTestId(/^warm-up-stop-\d+$/u)
    .map((stop) => stop.getAttribute('aria-label'))

describe('the Warm-up path in the pseudo-language', () => {
  it('says the minutes, the stops and Start, each room named as the shell titles it', () => {
    mount(dayWith([]), null)

    expect(text('warm-up-chip')).toMatch(PSEUDO)
    expect(text('warm-up-start')).toMatch(PSEUDO)
    expect(screen.getByRole('list').getAttribute('aria-label')).toMatch(PSEUDO)
    // Each stop, its name the shell's or the song's, in its own message.
    for (const said of stopsHeard()) expect(said).toMatch(/^⟦⟦.+⟧, .+⟧$/su)
    expect(plainEnglish(document.body)).toEqual(LEVEL_PILL)
  })

  it('says the card back from a stop, Again, Skip and Next', () => {
    mount(dayWith([lit(86)]), { index: 0, state: 'done' })

    // The stop's name and its line, each a message of its own, in one.
    expect(text('warm-up-card')).toMatch(/⟦⟦.+⟧: ⟦86% .+⟧.*⟧/su)
    expect(heard()).toMatch(/^⟦⟦.+⟧: ⟦86% .+⟧.*⟧$/su)
    expect(text('warm-up-again')).toMatch(PSEUDO)
    expect(text('warm-up-skip')).toMatch(PSEUDO)
    expect(label('warm-up-skip')).toMatch(/^⟦.+ ⟦.+⟧.*⟧$/su)
    expect(text('warm-up-next')).toMatch(/^⟦.+ ⟦.+⟧.*⟧$/su)
    expect(stopsHeard()[0]).toMatch(/^⟦⟦.+⟧, .+, ⟦86% .+⟧.*⟧$/su)
    expect(plainEnglish(document.body)).toEqual(LEVEL_PILL)
  })

  it('says the countdown once, its pause named as its button says it', () => {
    vi.useFakeTimers()
    mount(dayWith([lit(86)]), { index: 0, state: 'done' }, { still: false })
    vi.advanceTimersByTime(ACTIONS_MS)

    expect(label('warm-up-stay')).toMatch(PSEUDO)
    expect(heard()).toMatch(PSEUDO)
    expect(heard()).toContain(PATH_WORDS.stay)
    expect(heard()).toContain(TITLES['ng-slides-bridge'])
    expect(plainEnglish(document.body)).toEqual(LEVEL_PILL)
  })

  it('says each stop skipped, and the rooms sung so far', () => {
    mount(dayWith([lit(86), SKIPPED]), null)

    expect(text('warm-up-chip')).toMatch(/^⟦1 .+ 5.*⟧$/su)
    expect(stopsHeard()[1]).toMatch(/^⟦⟦.+⟧, .+⟧$/su)
    expect(text('warm-up-next')).toMatch(PSEUDO)
    expect(plainEnglish(document.body)).toEqual(LEVEL_PILL)
  })

  it('says the end, Done and Sing a song, and what a screen reader hears of it', () => {
    mount(dayWith([lit(86), lit(92), SKIPPED, SKIPPED, SKIPPED]), {
      index: 4,
      state: 'skipped',
    })

    expect(text('warm-up-title')).toMatch(PSEUDO)
    expect(heard()).toMatch(/^⟦.+ 2 .+ 5.*⟧$/su)
    expect(label('warm-up-song-stop')).toMatch(PSEUDO)
    for (const said of stopsHeard()) expect(said).toMatch(PSEUDO)
    expect(plainEnglish(document.body)).toEqual([])
  })

  it("says the day warmed up and Warm up again, but the week's dots", () => {
    mount(dayWith([lit(86), lit(92), SKIPPED, SKIPPED, SKIPPED]), null)

    expect(text('warm-up-chip')).toMatch(PSEUDO)
    expect(plainEnglish(document.body)).toEqual([WEEK_SAID, ...LEVEL_PILL])
  })

  it("says the padlock's words once the free run is used", () => {
    mount(dayWith([]), null, { canStart: false })

    expect(text('warm-up-premium')).toMatch(PSEUDO)
    expect(PATH_WORDS.freeUsed).toMatch(PSEUDO)
    expect(screen.getByText(PATH_WORDS.freeUsed)).not.toBeNull()
    expect(plainEnglish(document.body)).toEqual([])
  })

  it("says each level's line on either plan, but the levels' names", () => {
    for (const plan of [OWNER_ROUTINE, WEB_ROUTINE]) {
      mount(dayWith([], plan), null)
      fireEvent.click(screen.getByTestId('warm-up-level'))
      const sheet = screen.getByRole('dialog')

      const options = screen.getAllByTestId('warm-up-level-option')
      expect(options).toHaveLength(3)
      for (const option of options) {
        expect(option.textContent).toMatch(/⟦.+⟧/su)
      }
      expect(plainEnglish(sheet, { names: LEVEL_NAMES })).toEqual([])
      cleanup()
    }
  })
})
