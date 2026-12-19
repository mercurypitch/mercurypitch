// ============================================================
// Echo in the pseudo-language: what is left in English
// ============================================================
//
// Every word Echo writes itself comes through the language layer
// (echo.messages.ts, merc-lines.messages.ts and
// demo/demo-cues.messages.ts), so a room in the pseudo-language shows none
// of it in plain English: the mic's names and the replay's, Merc's lines
// with every field they name, the result and what a screen reader hears of
// it, the line the room hands the Warm-up, the level's lines and the
// demo's tooltips and words. What it still shows is named where it is
// asserted: the levels' names on the level pill and its sheet, which are
// Settings' words. The turn's chip is the room kit's "Your turn", walked
// in a live run in EchoRoom.test.tsx.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetPlatesForTests } from '@/components/room-kit/plate-loader'
import type { RoutineStop, StopResult, } from '@/components/room-kit/routine-stop'
import { setAppLocale } from '@/lib/i18n/locale'
import { setExerciseLevel } from '@/stores/exercise-level'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { DEMO_COPY, DEMO_CUES, demoCueText } from './demo/demo-cues'
import type { EchoController, EchoSummary } from './echo-controller-contract'
import type { EchoPhase } from './echo-machine'
import { EchoLevel } from './EchoLevel'
import { EchoRoom } from './EchoRoom'
import { roomFixtureController } from './fixture/EchoRoomFixture'
import type { EchoMoment, LineFields } from './merc-lines'
import { createEchoLines, ECHO_LINES } from './merc-lines'
import { EMPTY_SCENE } from './sky-scene'

// Merc's renderer is WebGL: a stand-in that does nothing.
vi.mock('@/lib/merc/stage', () => ({
  mountMercStage: () => ({
    ok: true,
    setState: () => undefined,
    setVoice: () => undefined,
    setPaused: () => undefined,
    destroy: () => undefined,
  }),
}))

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** The levels' names: Settings' words, which move with Settings' tiers. */
const LEVEL_NAMES = ['Learning', 'Singer', 'Professional']

/** The room's level pill names the level in use. */
const NAMED = { names: LEVEL_NAMES }

/** Every field a line can name. */
const FIELDS: LineFields = {
  note: 'C4',
  nth: 2,
  sung: 'D4',
  target: 'E4',
  landed: 3,
  count: 4,
  total: 20,
  level: 'Singer',
}

beforeEach(() => {
  setAppLocale('en-XA')
  setExerciseLevel('singer')
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) =>
    setTimeout(() => cb(performance.now()), 0),
  )
  vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  )
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(390)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(844)
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  // jsdom loads no pictures: every plate decodes at once.
  Object.defineProperty(HTMLImageElement.prototype, 'decode', {
    configurable: true,
    value: () => Promise.resolve(),
  })
})

afterEach(() => {
  vi.useRealTimers()
  resetPlatesForTests()
  Reflect.deleteProperty(HTMLImageElement.prototype, 'decode')
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
  setAppLocale('en')
})

/** The text a string makes, swept as the page would show it. */
function swept(text: string): string[] {
  const probe = document.createElement('p')
  probe.textContent = text
  return plainEnglish(probe)
}

/** Every line of a moment, in the table's order, its fields filled. */
function linesOf(moment: EchoMoment, fields: LineFields): string[] {
  const n = ECHO_LINES[moment].length
  return Array.from({ length: n }, (_, i) =>
    createEchoLines(() => (i + 0.5) / n).next(moment, fields),
  )
}

const summary = (over: Partial<EchoSummary> = {}): EchoSummary => ({
  landed: 17,
  notes: 20,
  accuracy: 80.4,
  inTime: null,
  improved: false,
  levelName: 'Singer',
  ...over,
})

interface Frame {
  readonly phase: EchoPhase
  readonly summary?: EchoSummary | null
  readonly line?: string
}

/** The room on a run that is only ever this one frame. */
function controllerAt(frame: Frame): EchoController {
  return roomFixtureController({
    phase: frame.phase,
    scene: EMPTY_SCENE,
    summary: frame.summary ?? null,
    line: frame.line ?? '',
    merc: 'idle',
  })
}

function renderAt(
  frame: Frame,
  over: Partial<EchoController> = {},
  routine?: RoutineStop,
) {
  return render(() => (
    <EchoRoom
      onDone={() => undefined}
      controller={{ ...controllerAt(frame), ...over }}
      still
      routine={routine}
    />
  ))
}

const micName = (): string | null =>
  screen.getByTestId('echo-mic').getAttribute('aria-label')

describe('Echo in the pseudo-language', () => {
  it("names the mic at rest, as it opens and as it listens, in the layer's words", () => {
    const view = renderAt({
      phase: 'intro',
      line: linesOf('intro', FIELDS)[0],
    })
    expect(micName()).toMatch(PSEUDO)
    expect(screen.getByTestId('echo-bubble').textContent).toMatch(PSEUDO)
    expect(plainEnglish(view.container, NAMED)).toEqual([])
    view.unmount()

    for (const phase of ['starting', 'settle'] as const) {
      const opening = renderAt({ phase })
      expect(micName(), phase).toMatch(PSEUDO)
      expect(plainEnglish(opening.container, NAMED), phase).toEqual([])
      opening.unmount()
    }
  })

  it('names the button that sings the phrase again', () => {
    const view = renderAt({ phase: 'call' }, { canReplay: () => true })

    expect(
      screen.getByTestId('echo-replay').getAttribute('aria-label'),
    ).toMatch(PSEUDO)
    expect(plainEnglish(view.container, NAMED)).toEqual([])
  })

  it('says the result, its accuracy and its timing, and what a screen reader hears', () => {
    for (const over of [
      {},
      { inTime: 15 },
      { accuracy: null, inTime: 0, landed: 0 },
      { accuracy: null, inTime: null },
    ] satisfies Partial<EchoSummary>[]) {
      const view = renderAt({
        phase: 'result',
        summary: summary(over),
        line: linesOf('result', FIELDS)[0],
      })
      const label = JSON.stringify(over)

      expect(
        screen.getByTestId('echo-result-label').textContent,
        label,
      ).toMatch(PSEUDO)
      expect(screen.getByTestId('echo-said').textContent, label).toMatch(
        /^⟦.+⟧( ⟦.+⟧)? ⟦.+⟧$/su,
      )
      expect(plainEnglish(view.container, NAMED), label).toEqual([])
      view.unmount()
    }
  })

  it("hands the Warm-up its line in the layer's words", async () => {
    vi.useFakeTimers()
    const finished: StopResult[] = []
    const stop: RoutineStop = {
      index: 3,
      count: 5,
      settledNote: null,
      finish: (result) => finished.push(result),
      skip: () => undefined,
    }
    renderAt(
      { phase: 'result', summary: summary({ landed: 8, notes: 9 }) },
      {},
      stop,
    )
    await vi.advanceTimersByTimeAsync(60_000)

    expect(finished.map((result) => result.line)).toEqual([
      expect.stringMatching(/^⟦8 .+ 9 .+⟧$/su),
    ])
  })

  it("says every one of Merc's lines whole, every field filled in", () => {
    for (const moment of Object.keys(ECHO_LINES) as EchoMoment[]) {
      for (const line of linesOf(moment, FIELDS)) {
        expect(line, moment).toMatch(PSEUDO)
        expect(line, moment).not.toMatch(/\{\w+\}/u)
        expect(swept(line), moment).toEqual([])
      }
    }
  })

  it('names a note by its place in a whole sentence, past the sixth by its number', () => {
    for (const moment of ['flatNote', 'sharpNote'] as const) {
      for (const nth of [1, 2, 3, 4, 5, 6, 7, 8]) {
        for (const line of linesOf(moment, { nth })) {
          expect(line, `${moment} ${nth}`).toMatch(PSEUDO)
          expect(swept(line), `${moment} ${nth}`).toEqual([])
          if (nth > 6) expect(line, `${moment} ${nth}`).toContain(`${nth}`)
        }
      }
    }
  })

  it("says each level's line, but the levels' names", () => {
    render(() => <EchoLevel />)
    fireEvent.click(screen.getByTestId('echo-level'))
    const sheet = screen.getByRole('dialog')

    for (const option of screen.getAllByTestId('echo-level-option')) {
      expect(option.textContent).toMatch(/⟦.+⟧/su)
    }
    expect(plainEnglish(sheet, { names: LEVEL_NAMES })).toEqual([])
  })

  it("says the demo's tooltips and its words", () => {
    for (const { id } of DEMO_CUES) {
      expect(demoCueText(id), id).toMatch(PSEUDO)
      expect(swept(demoCueText(id)), id).toEqual([])
    }
    for (const [key, words] of Object.entries(DEMO_COPY)) {
      expect(words, key).toMatch(PSEUDO)
    }
  })
})
