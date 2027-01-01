// ============================================================
// The room kit and the demo's words in the pseudo-language
// ============================================================
//
// What the kit says in every room comes through the language layer
// (room-kit.messages.ts, glide.messages.ts, demo-words.messages.ts): a
// result's Again and Done, why the mic did not open and the way back, the
// mic's names, the level pill and its sheet, a Warm-up stop's words and the
// demo's cards and pill. So a page in the pseudo-language shows none of it
// in plain English. What it still shows, each named where it is asserted:
// the levels' names, which Settings words, and the lines a room hands the
// level sheet, which are the room's.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEMO_WORDS } from '@/components/demo-kit/demo-words'
import { DemoLayer } from '@/components/demo-kit/DemoLayer'
import { DemoTakePill } from '@/components/demo-kit/DemoTakePill'
import type { ExerciseDemo } from '@/components/demo-kit/useExerciseDemo'
import { EXERCISE_WARM_UP_PATH } from '@/lib/domain/exercise-contracts'
import { defineCopy } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as NativeBuild from '@/lib/native-build'
import { setExerciseLevel } from '@/stores/exercise-level'
import { registerShellApi } from '@/stores/native-shell-store'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { bestText } from './glide/glide-run'
import { LevelControl } from './LevelControl'
import { micLabel } from './mic-state'
import { MicBlocked, ResultActions } from './RoomControls'
import { ROUTINE_WORDS, routineChip } from './routine-stop'

// The app: what the website says of a refused microphone is a module of its
// own (mic-refused.messages.ts), and RoomControls.test.tsx turns it.
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** What a room asks at each level: the room's own lines. */
const LINES = {
  learning: 'A wide band around the note',
  singer: 'A narrower band',
  professional: 'The narrowest band',
} as const

/** The shell's title for the Warm-up, as its messages serve it. */
const TITLES = defineCopy('i18n:test-room-kit-titles', {
  warmUp: 'Warm-up',
} as const)

/** The text a string makes, swept as the page would show it. */
function swept(text: string): string[] {
  const probe = document.createElement('p')
  probe.textContent = text
  return plainEnglish(probe)
}

let unregister: (() => void) | undefined

beforeEach(() => {
  setAppLocale('en-XA')
  setExerciseLevel('singer')
})

afterEach(() => {
  cleanup()
  unregister?.()
  unregister = undefined
  setAppLocale('en')
})

describe('a room in the pseudo-language', () => {
  it("says a result's Again and Done in the layer's words", () => {
    const view = render(() => (
      <ResultActions
        onAgain={() => undefined}
        onDone={() => undefined}
        againTestId="again"
        doneTestId="done"
      />
    ))

    expect([
      screen.getByTestId('again').textContent,
      screen.getByTestId('done').textContent,
    ]).toEqual([expect.stringMatching(PSEUDO), expect.stringMatching(PSEUDO)])
    expect(plainEnglish(view.container)).toEqual([])
  })

  it('says why the mic did not open, and the way back, for each reason', () => {
    const failed = render(() => (
      <MicBlocked
        block="unavailable"
        onRetry={() => undefined}
        retryTestId="retry"
      />
    ))
    expect(screen.getByRole('alert').textContent).toMatch(PSEUDO)
    expect(screen.getByTestId('retry').textContent).toMatch(PSEUDO)
    expect(plainEnglish(failed.container)).toEqual([])
    cleanup()

    const refused = render(() => (
      <MicBlocked
        block="denied"
        onRetry={() => undefined}
        retryTestId="retry"
      />
    ))
    expect(screen.getByRole('alert').textContent).toMatch(PSEUDO)
    expect(plainEnglish(refused.container)).toEqual([])
    cleanup()

    unregister = registerShellApi({
      pushSettings: () => undefined,
      openAppSettings: async () => true,
    })
    const settings = render(() => (
      <MicBlocked
        block="denied"
        onRetry={() => undefined}
        retryTestId="retry"
      />
    ))
    expect(screen.getByTestId('mic-open-settings').textContent).toMatch(PSEUDO)
    expect(screen.queryByTestId('retry')).toBeNull()
    expect(plainEnglish(settings.container)).toEqual([])
  })

  it("names the mic's states in the layer's words, and the room's own start as given", () => {
    expect(
      (['wait', 'sing', 'done'] as const).map((state) =>
        micLabel(state, 'Start'),
      ),
    ).toEqual([
      expect.stringMatching(PSEUDO),
      expect.stringMatching(PSEUDO),
      expect.stringMatching(PSEUDO),
    ])
    expect(micLabel('ready', 'Start')).toBe('Start')
  })

  it('names the level pill, its sheet and each level, but the lines', () => {
    const view = render(() => (
      <LevelControl lines={LINES} testId="room-level" />
    ))
    const pill = screen.getByTestId('room-level')
    expect(pill.getAttribute('aria-label')).toMatch(PSEUDO)
    expect(plainEnglish(view.container)).toEqual([])

    fireEvent.click(pill)
    const sheet = screen.getByRole('dialog')
    expect(sheet.querySelector('h2')?.textContent).toMatch(PSEUDO)
    expect(plainEnglish(sheet, { names: Object.values(LINES) })).toEqual([])
  })

  it("says a Warm-up stop's words, the Warm-up named as the shell titles it", () => {
    unregister = registerShellApi({
      pushSettings: () => undefined,
      exerciseName: (id) =>
        id === EXERCISE_WARM_UP_PATH ? TITLES.warmUp : 'Other',
    })

    const chip = routineChip({ index: 1, count: 4 })
    expect(chip).toMatch(/^⟦⟦.+⟧ 2 \S+ 4[·\s]*⟧$/su)
    expect(swept(chip)).toEqual([])
    expect([ROUTINE_WORDS.skip, ROUTINE_WORDS.onward]).toEqual([
      expect.stringMatching(PSEUDO),
      expect.stringMatching(PSEUDO),
    ])
  })

  it("says the glide rooms' best in the layer's words", () => {
    expect(bestText({ litPct: 64, improved: true, previousBest: 51 })).toMatch(
      PSEUDO,
    )
    expect(bestText({ litPct: 64, improved: false, previousBest: 88 })).toMatch(
      /^⟦\D*88\D*⟧$/su,
    )
  })
})

describe("the demo's words in the pseudo-language", () => {
  /** A demo on one of its cards, its words the kit's. */
  function demoOn(mode: 'card' | 'end'): ExerciseDemo<string, string> {
    return {
      mode: () => mode,
      due: () => false,
      take: () => null,
      tip: () => null,
      fast: () => false,
      run: () => null,
      micPulse: () => false,
      said: () => DEMO_WORDS.watch,
      canAsk: () => true,
      asked: () => true,
      still: true,
      ask: () => undefined,
      dismiss: () => undefined,
      skip: () => undefined,
      tryIt: () => undefined,
    }
  }

  it('says every word in the layer, the end card\'s title the kit\'s "Your turn"', () => {
    for (const word of Object.values(DEMO_WORDS)) expect(word).toMatch(PSEUDO)
  })

  it("draws the play card and the end card in the layer's words", () => {
    for (const mode of ['card', 'end'] as const) {
      const view = render(() => (
        <DemoLayer
          demo={demoOn(mode)}
          aim={() => null}
          copy={DEMO_WORDS}
          testId="demo"
        />
      ))
      expect(screen.getByRole('heading', { level: 2 }).textContent).toMatch(
        PSEUDO,
      )
      expect(plainEnglish(view.container)).toEqual([])
      cleanup()
    }
  })

  it("draws the takes' pill in the layer's words", () => {
    for (const take of ['off', 'on'] as const) {
      const view = render(() => (
        <DemoTakePill take={take} copy={DEMO_WORDS} testId="take" />
      ))
      expect(screen.getByTestId('take').textContent).toMatch(PSEUDO)
      expect(plainEnglish(view.container)).toEqual([])
      cleanup()
    }
  })
})
