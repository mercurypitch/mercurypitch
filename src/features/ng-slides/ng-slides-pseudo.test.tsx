// ============================================================
// Ng slides in the pseudo-language: what is left in English
// ============================================================
//
// Every word Ng slides writes itself comes through the language layer
// (ng-slides.messages.ts, merc-lines.messages.ts and
// demo/demo-cues.messages.ts), and the page around the bridge is the glide
// rooms' (glide.messages.ts and the room kit's), so a room in the
// pseudo-language shows none of it in plain English: the mic's name, the
// chip during a run, the result, its chips and the best, what a screen
// reader hears of them, Merc's lines, the level's lines and the demo's
// tooltips. What it still shows is named where it is asserted: the level's
// name on its pill and the levels' names on the level sheet, which are
// Settings' words.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { setExerciseLevel } from '@/stores/exercise-level'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { DEMO_CUES, demoCueText } from './demo/demo-cues'
import type { NgFixtureScene } from './fixture/fixture-scenes'
import { FIXTURE_SCENES } from './fixture/fixture-scenes'
import { fixtureController } from './fixture/NgFixture'
import type { NgMoment } from './merc-lines'
import { createNgLines, NG_LINES } from './merc-lines'
import type { NgSummary } from './ng-run'
import { jumpsText, topsText } from './ng-run'
import { NG_SLIDES } from './ng-slides.messages'
import { NgSlidesRoom, resultChips } from './NgSlidesRoom'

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

/** The level's name on its pill in the bar, at the singer's level. */
const LEVEL_PILL = ['Singer']

/** Any text inside one message, the pseudo-language's padding included. */
const IN = '[^⟦⟧]*'

/**
 * What a screen reader hears: these messages, in this order, joined as
 * sentences are (". "), and no more.
 */
const heard = (...messages: string[]): RegExp =>
  new RegExp(`^${messages.join('\\. ')}$`, 'u')

const FIELDS = { note: 'A2', top: 'E3', pct: '84%' }

beforeEach(() => {
  setAppLocale('en-XA')
  setExerciseLevel('singer')
  // jsdom has no 2D canvas: the bridge draws nothing.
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

/** Merc's first line for a moment, read in the language in use. */
const said = (moment: NgMoment): string =>
  createNgLines(() => 0).line(moment, FIELDS).text

const SUMMARY: NgSummary = {
  litPct: 64,
  arches: [0.6, 0.66, 0.64, 0.62, 0.68],
  archesLit: 2,
  jumps: 2,
  jumpNote: 52,
  breaks: 0,
  tops: 3,
  slides: 5,
  improved: false,
  previousBest: 70,
  levelName: 'Singer',
}

/** The room on a run that is only ever this one frame. */
function renderAt(over: Partial<NgFixtureScene>) {
  const scene: NgFixtureScene = { ...FIXTURE_SCENES.intro, ...over }
  return render(() => (
    <NgSlidesRoom
      onDone={() => undefined}
      controller={fixtureController(scene)}
      still
    />
  ))
}

const text = (id: string): string | null =>
  screen.getByTestId(id).textContent ?? null

describe('Ng slides in the pseudo-language', () => {
  it("names the mic and says Merc's line in the layer's words", () => {
    const view = renderAt({ line: said('intro') })

    expect(screen.getByTestId('ng-mic').getAttribute('aria-label')).toMatch(
      PSEUDO,
    )
    expect(text('ng-bubble')).toMatch(PSEUDO)
    expect(text('ng-said')).toMatch(PSEUDO)
    expect(plainEnglish(view.container)).toEqual(LEVEL_PILL)
  })

  it('says the chip during a run, and what a screen reader hears of it', () => {
    const view = renderAt({
      ...FIXTURE_SCENES['mid-take'],
      chip: NG_SLIDES.chip(5, { index: 3 }),
      line: said('breath'),
    })

    expect(text('ng-chip')).toMatch(PSEUDO)
    expect(text('ng-chip')).toContain('3')
    // The chip, then Merc, joined as sentences.
    expect(text('ng-said')).toMatch(
      heard(`⟦${IN}3${IN}5${IN}⟧`, `⟦${IN}A2\\.${IN}⟧`),
    )
    expect(plainEnglish(view.container)).toEqual([])
  })

  it('says the result, its chips and the best, and what a screen reader hears of them', () => {
    const view = renderAt({
      ...FIXTURE_SCENES.result,
      line: said('result'),
      summary: SUMMARY,
    })

    expect(text('ng-result-label')).toMatch(PSEUDO)
    const chips = screen
      .getAllByTestId('ng-result-chip')
      .map((chip) => chip.textContent)
    expect(chips).toHaveLength(2)
    for (const chip of chips) expect(chip).toMatch(PSEUDO)
    expect(text('ng-best')).toMatch(PSEUDO)
    // The share lit, each chip, then Merc, joined as sentences.
    expect(text('ng-said')).toMatch(
      heard(
        `⟦64%${IN}⟧`,
        `⟦2 ${IN}E3${IN}⟧`,
        `⟦${IN}3${IN}5${IN}⟧`,
        `⟦${IN}84%${IN}⟧`,
      ),
    )
    expect(plainEnglish(view.container)).toEqual(LEVEL_PILL)
  })

  it('counts the jumps and the tops in the layer, in every form', () => {
    const at = (over: Partial<NgSummary>): NgSummary => ({
      ...SUMMARY,
      ...over,
    })
    const forms = [
      jumpsText(at({ jumps: 0 })),
      jumpsText(at({ jumps: 1, jumpNote: 52 })),
      jumpsText(at({ jumps: 3, jumpNote: 54 })),
      jumpsText(at({ jumps: 1, jumpNote: null })),
      jumpsText(at({ jumps: 2, jumpNote: null })),
      topsText(at({ tops: 0 })),
      topsText(at({ tops: 1, slides: 3 })),
    ]
    for (const form of forms) {
      expect(form).toMatch(PSEUDO)
      expect(swept(form ?? '')).toEqual([])
    }
    expect(resultChips(at({}))).toEqual([jumpsText(at({})), topsText(at({}))])
  })

  it("says every one of Merc's lines whole, its fields filled in", () => {
    for (const moment of Object.keys(NG_LINES) as NgMoment[]) {
      const n = NG_LINES[moment].length
      for (let i = 0; i < n; i++) {
        const line = createNgLines(() => (i + 0.5) / n).line(moment, FIELDS)
        expect(line.text, line.id).toMatch(PSEUDO)
        expect(line.text, line.id).not.toMatch(/\{\w+\}/u)
        expect(swept(line.text), line.id).toEqual([])
      }
    }
  })

  it("says each level's line, but the levels' names", () => {
    renderAt({})
    fireEvent.click(screen.getByTestId('ng-level'))
    const sheet = screen.getByRole('dialog')

    for (const option of screen.getAllByTestId('ng-level-option')) {
      expect(option.textContent).toMatch(/⟦.+⟧/su)
    }
    expect(plainEnglish(sheet, { names: LEVEL_NAMES })).toEqual([])
  })

  it("says the demo's tooltips", () => {
    for (const { id } of DEMO_CUES) {
      expect(demoCueText(id), id).toMatch(PSEUDO)
      expect(swept(demoCueText(id)), id).toEqual([])
    }
  })
})
