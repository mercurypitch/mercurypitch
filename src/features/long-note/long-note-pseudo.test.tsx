// ============================================================
// Long note in the pseudo-language: what is left in English
// ============================================================
//
// Every word Long note writes itself comes through the language layer
// (long-note.messages.ts, merc-lines.messages.ts and
// demo/demo-cues.messages.ts), so a room in the pseudo-language shows none
// of it in plain English: the picker and the note's tag, the mic's names,
// a held note's chip, the result and what a screen reader hears of it,
// Merc's lines, the level's lines and the demo's tooltips, pill and words.
// What it still shows is named where it is asserted: the seconds held,
// written in code with their unit ("9.4 s", formatHoldSeconds: a unit's
// formatting is the next phase's), and the levels' names on the level
// sheet, which are Settings' words.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { setExerciseLevel } from '@/stores/exercise-level'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { DemoCueId } from './demo/demo-cues'
import { DEMO_COPY, DEMO_CUES, demoCueText } from './demo/demo-cues'
import type { LongNoteFixtureScene } from './fixture/fixture-scenes'
import { FIXTURE_SCENES } from './fixture/fixture-scenes'
import { fixtureController } from './fixture/LongNoteFixture'
import type { LongNoteController, LongNoteRunSummary, } from './long-note-controller-types'
import type { LongNotePhase } from './long-note-machine'
import { LongNoteLevel } from './LongNoteLevel'
import { LongNoteRoom } from './LongNoteRoom'
import type { LongNoteMoment } from './merc-lines'
import { createMercLineSelector, MERC_LINES } from './merc-lines'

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

/** The seconds held as the timer and the result write them, in code. */
const SECONDS = '9.4 s'

beforeEach(() => {
  setAppLocale('en-XA')
  setExerciseLevel('singer')
  // jsdom has no 2D canvas: the trace draws nothing.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
  setAppLocale('en')
})

/** The text a string makes, swept as the page would show it. */
function swept(text: string): string[] {
  const probe = document.createElement('p')
  probe.textContent = text
  return plainEnglish(probe)
}

/** Merc's next line for a moment, read in the language in use. */
const said = (moment: LongNoteMoment): string =>
  createMercLineSelector(() => 0).next(moment, { note: 'A3' })

const SUMMARY: LongNoteRunSummary = {
  inBandSeconds: 9.46,
  steadiness: 80.4,
  locked: true,
  improved: false,
  full: false,
  brim: false,
}

/** The room on a run that is only ever this one frame. */
function renderAt(
  phase: LongNotePhase,
  over: Partial<LongNoteFixtureScene> = {},
  controller: Partial<LongNoteController> = {},
) {
  const scene: LongNoteFixtureScene = {
    ...FIXTURE_SCENES.intro,
    phase,
    line: '',
    ...over,
  }
  return render(() => (
    <LongNoteRoom
      onDone={() => undefined}
      controller={{ ...fixtureController(scene), ...controller }}
      still
    />
  ))
}

const micName = (): string | null =>
  screen.getByTestId('long-note-mic').getAttribute('aria-label')

describe('Long note in the pseudo-language', () => {
  it("names the note, the picker and the mic in the layer's words", () => {
    const view = renderAt('intro', { line: said('intro') })

    expect(micName()).toMatch(PSEUDO)
    expect(micName()).toContain('A3')
    expect(
      screen.getByTestId('long-note-note').getAttribute('aria-label'),
    ).toMatch(PSEUDO)
    expect(
      screen.getByTestId('long-note-picker').getAttribute('aria-label'),
    ).toMatch(PSEUDO)
    expect(screen.getByTestId('long-note-line').textContent).toMatch(PSEUDO)
    expect(plainEnglish(view.container)).toEqual([])
  })

  it('offers any easy note before the singer has one', () => {
    const view = renderAt(
      'intro',
      { line: said('introAny') },
      { noteName: () => '' },
    )

    expect(micName()).toMatch(PSEUDO)
    expect(screen.getByTestId('long-note-any').textContent).toMatch(PSEUDO)
    expect(plainEnglish(view.container)).toEqual([])
  })

  it("says a held note's chip, the mic and why the note will not play, but the seconds", () => {
    const view = renderAt('hold', {
      chip: said('lock'),
      inBandSeconds: 9.46,
    })

    expect(screen.getByTestId('long-note-chip').textContent).toMatch(PSEUDO)
    expect(micName()).toMatch(PSEUDO)
    expect(screen.getByTestId('long-note-note').title).toMatch(PSEUDO)
    expect(plainEnglish(view.container)).toEqual([SECONDS])
  })

  it('says the result and what a screen reader hears of it, but the seconds', () => {
    const view = renderAt('result', {
      line: said('result'),
      summary: SUMMARY,
    })

    expect(screen.getByTestId('long-note-steadiness').textContent).toMatch(
      PSEUDO,
    )
    expect(screen.getByTestId('long-note-said').textContent).toMatch(
      /^⟦9\.4 .+⟧ ⟦.+ 80\..+⟧ ⟦.+⟧$/su,
    )
    expect(plainEnglish(view.container)).toEqual([SECONDS])
  })

  it("says every one of Merc's lines whole, the note filled in", () => {
    for (const moment of Object.keys(MERC_LINES) as LongNoteMoment[]) {
      const n = MERC_LINES[moment].length
      for (let i = 0; i < n; i++) {
        const line = createMercLineSelector(() => (i + 0.5) / n).next(moment, {
          note: 'A3',
        })
        expect(line, `${moment} ${i}`).toMatch(PSEUDO)
        expect(line, `${moment} ${i}`).not.toMatch(/\{\w+\}/u)
        expect(swept(line), `${moment} ${i}`).toEqual([])
      }
    }
  })

  it("says each level's line, but the levels' names", () => {
    render(() => <LongNoteLevel />)
    fireEvent.click(screen.getByTestId('long-note-level'))
    const sheet = screen.getByRole('dialog')

    for (const option of screen.getAllByTestId('long-note-level-option')) {
      expect(option.textContent).toMatch(/⟦.+⟧/su)
    }
    expect(plainEnglish(sheet, { names: LEVEL_NAMES })).toEqual([])
  })

  it("says the demo's tooltips, its pill and its words", () => {
    const ids: DemoCueId[] = DEMO_CUES.map((cue) => cue.id)
    for (const id of ids) {
      for (const own of [true, false]) {
        const tip = demoCueText(id, 'A3', own)
        expect(tip, id).toMatch(PSEUDO)
        expect(swept(tip), id).toEqual([])
      }
    }
    expect(demoCueText('line', 'C#4', true)).toContain('C#4')
    for (const [key, words] of Object.entries(DEMO_COPY)) {
      expect(words, key).toMatch(PSEUDO)
    }
  })
})
