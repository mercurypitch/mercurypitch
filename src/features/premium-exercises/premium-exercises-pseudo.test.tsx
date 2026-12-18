// ============================================================
// The way in to the exercises, in the pseudo-language
// ============================================================
//
// The picker, the Sing screen's row and the Ear Lab's two rows say their
// words through the language layer (exercises.messages.ts, Long note's
// long-note-entry.messages.ts, and ear-rooms.cloud.messages.ts for the
// Premium tag), and name each room as the shell titles it
// (exercise-names.ts), so a page in the pseudo-language shows none of it in
// plain English. Here the shell's titles are a copy object of the test's,
// as the app's are (screen-titles.messages.ts; the app's own test reads
// those). What it still shows, each named where it is asserted: the
// levels' names, which Settings words, the days of the week the Warm-up's
// dots are named by (warm-up-days.ts), and the free taste's line
// (free-taste.ts), none of them these files' words.
//
// What the cards print comes from stored signals read once per module
// graph, so each case seeds storage and loads everything fresh, the
// language layer included.

import { cleanup, render, screen, within } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { localDayString } from '@/lib/local-day'
import type * as FreeTaste from '@/stores/free-taste-store'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** The levels' names: Settings' words, which move with Settings' tiers. */
const LEVEL_NAMES = ['Learning', 'Singer', 'Professional']

/** The Warm-up's dots, named for a screen reader by warm-up-days.ts. */
const WEEK_SAID = /^Warmed up this week: .+$/u

/** The free taste's lines on the cards (free-taste.ts). */
const TASTE = /^(?:\d+ free runs?|Your free warm-up)$/u

/** Each room's title, as the shell's messages serve it. */
const ROOM_TITLES = {
  'long-note-lantern': 'Long note',
  'echo-stars': 'Echo',
  'warm-up-path': 'Warm-up',
  'lip-roll-bay': 'Lip roll',
  'ng-slides-bridge': 'Ng slides',
  'home-note-lighthouse': 'Home note',
  'first-note-stage': 'First note',
  'leap-cliffs': 'Leap',
  'harmony-lake': 'Harmony',
} as const

/** Long note's best on A3, the last exercise, Echo's best, today warmed up. */
function seed(): void {
  localStorage.setItem('mp_last_exercise', 'long-note-lantern')
  localStorage.setItem('pitchperfect_long_note_lantern_note', '57')
  localStorage.setItem(
    'pitchperfect_long_note_lantern_bests',
    JSON.stringify({ 57: { inBandSeconds: 9.46, steadiness: 80, at: 1 } }),
  )
  localStorage.setItem('mp_long_note_demo_seen', 'true')
  localStorage.setItem('mp_echo_demo_seen', 'true')
  localStorage.setItem(
    'pitchperfect_echo_stars_bests',
    JSON.stringify({ singer: { landed: 18, notes: 20, accuracy: 80, at: 1 } }),
  )
  localStorage.setItem('mp_ng_demo_seen', 'true')
  localStorage.setItem(
    'pitchperfect_ng_slides_bests',
    JSON.stringify({ singer: { lit: 94, arches: 4, jumps: 0, at: 1 } }),
  )
  localStorage.setItem(
    'pitchperfect_warm_up_days',
    JSON.stringify([localDayString()]),
  )
}

/** The layer in the pseudo-language and the shell naming the rooms, fresh. */
async function load() {
  vi.resetModules()
  const { setAppLocale } = await import('@/lib/i18n/locale')
  const { defineCopy } = await import('@/lib/i18n/copy')
  const { registerShellApi } = await import('@/stores/native-shell-store')
  const { setExerciseLevel } = await import('@/stores/exercise-level')
  const titles = defineCopy('i18n:test-exercise-titles', ROOM_TITLES)
  setAppLocale('en-XA')
  setExerciseLevel('singer')
  registerShellApi({
    pushSettings: () => undefined,
    exerciseName: (id) => titles[id],
  })
  return setAppLocale
}

let reset: ((locale: 'en') => void) | undefined

beforeEach(() => {
  localStorage.clear()
  seed()
})

afterEach(() => {
  cleanup()
  reset?.('en')
  reset = undefined
  vi.doUnmock('@/stores/free-taste-store')
})

describe('the exercise picker in the pseudo-language', () => {
  it('titles the sheet, its groups and every card in the layer, a room named as its bar names it', async () => {
    reset = await load()
    const { ExercisePicker } = await import('./ExercisePicker')
    render(() => (
      <ExercisePicker isOpen close={() => undefined} onPick={() => undefined} />
    ))
    const sheet = screen.getByRole('dialog')

    expect(sheet.getAttribute('aria-label')).toMatch(PSEUDO)
    expect(
      within(sheet)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual([
      expect.stringMatching(PSEUDO),
      expect.stringMatching(PSEUDO),
      expect.stringMatching(PSEUDO),
    ])
    const meta = (id: string): string | null | undefined =>
      sheet.querySelector(
        `[data-exercise="${id}"] [data-testid="sing-exercise-meta"]`,
      )?.textContent
    // Long note's best on its note, a message holding Long note's own.
    expect(meta('long-note-lantern')).toMatch(
      /^⟦⟦\D*9\.4 s[·\s]*⟧\D*A3[·\s]*⟧$/su,
    )
    expect(meta('echo-stars')).toMatch(/^⟦\D*18\D+20[·\s]*⟧$/su)
    expect(meta('ng-slides-bridge')).toMatch(/^⟦\D*94\D*⟧$/su)
    expect(meta('harmony-lake')).toMatch(PSEUDO)
    expect(plainEnglish(sheet, { names: LEVEL_NAMES })).toEqual([
      expect.stringMatching(WEEK_SAID),
    ])
  })

  it("leaves the free taste's line on each card to its own words", async () => {
    // The gate on and no subscription, as a store build before a purchase.
    vi.doMock('@/stores/free-taste-store', async (original) => ({
      ...(await original<typeof FreeTaste>()),
      tasteShows: () => true,
    }))
    reset = await load()
    const { ExercisePicker } = await import('./ExercisePicker')
    render(() => (
      <ExercisePicker isOpen close={() => undefined} onPick={() => undefined} />
    ))
    const sheet = screen.getByRole('dialog')

    const left = plainEnglish(sheet, { names: LEVEL_NAMES })
    expect(left.filter((text) => TASTE.test(text))).toHaveLength(9)
    expect(left.filter((text) => !TASTE.test(text))).toEqual([
      expect.stringMatching(WEEK_SAID),
    ])
  })

  it("titles the running Legend's heading in the layer, over the shell's own words for its card", async () => {
    reset = await load()
    const { ExercisePicker } = await import('./ExercisePicker')
    const legend = {
      title: 'Ella Fitzgerald',
      when: 'Ends in 3 days',
      line: 'Sing her songs this week.',
      best: null,
    }
    render(() => (
      <ExercisePicker
        isOpen
        close={() => undefined}
        onPick={() => undefined}
        legend={legend}
        onLegend={() => undefined}
      />
    ))
    const group = screen
      .getAllByTestId('sing-exercise-group')
      .find((one) => one.dataset.group === 'legend') as HTMLElement

    expect(group.querySelector('h3')?.textContent).toMatch(PSEUDO)
    // The card's words are the shell's (native-shell-store.ts, `legend`).
    expect(plainEnglish(group)).toEqual([
      legend.title,
      legend.when,
      legend.line,
    ])
  })
})

describe("the Sing screen's row in the pseudo-language", () => {
  it('names the pill by its words and what a tap does, and the door, in the layer', async () => {
    reset = await load()
    const { ExerciseRow } = await import('./ExerciseRow')
    const view = render(() => (
      <ExerciseRow
        disabled={false}
        onOpen={() => undefined}
        onBrowse={() => undefined}
      />
    ))

    expect(
      screen.getByTestId('sing-exercise-pill').getAttribute('aria-label'),
    ).toMatch(/^⟦.+⟧ · A3\. ⟦⟦?.+⟧\. ⟦.+⟧$/su)
    expect(
      screen.getByTestId('sing-exercise-door').getAttribute('aria-label'),
    ).toMatch(PSEUDO)
    expect(plainEnglish(view.container)).toEqual([])
  })

  it('says "Exercises" on its lone pill in the layer', async () => {
    localStorage.removeItem('mp_last_exercise')
    reset = await load()
    const { ExerciseRow } = await import('./ExerciseRow')
    const view = render(() => (
      <ExerciseRow
        disabled={false}
        onOpen={() => undefined}
        onBrowse={() => undefined}
      />
    ))

    expect(screen.getByTestId('sing-exercise-browse').textContent).toMatch(
      PSEUDO,
    )
    expect(plainEnglish(view.container)).toEqual([])
  })

  it("says the Warm-up's today in the layer, its dots named by the days", async () => {
    localStorage.setItem('mp_last_exercise', 'warm-up-path')
    reset = await load()
    const { ExerciseRow } = await import('./ExerciseRow')
    const view = render(() => (
      <ExerciseRow
        disabled={false}
        onOpen={() => undefined}
        onBrowse={() => undefined}
      />
    ))

    expect(screen.getByTestId('sing-exercise-best').textContent).toMatch(PSEUDO)
    // The pill's name holds the dots' words too, after the layer's own.
    expect(plainEnglish(view.container)).toEqual([
      expect.stringMatching(/^⟦.+⟧\. ⟦.+⟧\. Warmed up this week: .+\. ⟦.+⟧$/su),
      expect.stringMatching(WEEK_SAID),
    ])
  })
})

describe("the Ear Lab's rows in the pseudo-language", () => {
  it("heads the Ear rooms and tags them Premium in the layer, each card a room's", async () => {
    reset = await load()
    const { EarRoomsRow } = await import('./EarRoomsRow')
    const view = render(() => <EarRoomsRow onOpen={() => undefined} />)
    const row = screen.getByTestId('ear-rooms-row')

    expect(row.querySelector('h2')?.textContent).toMatch(PSEUDO)
    expect(row.textContent).not.toContain('Premium')
    expect(
      screen.getAllByTestId('ear-rooms-card').map((card) => card.textContent),
    ).toEqual([
      expect.stringMatching(/^⟦.+⟧⟦.+⟧$/su),
      expect.stringMatching(/^⟦.+⟧⟦.+⟧$/su),
      expect.stringMatching(/^⟦.+⟧⟦.+⟧$/su),
      expect.stringMatching(/^⟦.+⟧⟦.+⟧$/su),
    ])
    expect(plainEnglish(view.container)).toEqual([])
  })

  it('heads the With Merc row in the layer, each card at the level Settings names', async () => {
    reset = await load()
    const { EarMercRow } = await import('./EarMercRow')
    const view = render(() => <EarMercRow onOpen={() => undefined} />)

    expect(
      screen.getByTestId('ear-merc-row').querySelector('h2')?.textContent,
    ).toMatch(PSEUDO)
    expect(plainEnglish(view.container, { names: LEVEL_NAMES })).toEqual([])
  })
})
