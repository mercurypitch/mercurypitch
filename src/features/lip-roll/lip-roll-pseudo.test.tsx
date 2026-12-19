// ============================================================
// Lip roll in the pseudo-language: what is left in English
// ============================================================
//
// Every word Lip roll writes itself comes through the language layer
// (lip-roll.messages.ts, merc-lines.messages.ts and
// demo/demo-cues.messages.ts), and the page around the bay is the glide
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
import type { LipFixtureScene } from './fixture/fixture-scenes'
import { FIXTURE_SCENES } from './fixture/fixture-scenes'
import { fixtureController } from './fixture/LipFixture'
import { LIP_ROLL } from './lip-roll.messages'
import type { LipSummary } from './lip-run'
import { breaksText, jumpsText, resultChips, topsText } from './lip-run'
import { LipRollRoom } from './LipRollRoom'
import type { LipMoment } from './merc-lines'
import { createLipLines, LIP_LINES } from './merc-lines'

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

/** What a screen reader hears: these messages, in this order, and no more. */
const heard = (...messages: string[]): RegExp =>
  new RegExp(`^${messages.join(' ')}$`, 'u')

const FIELDS = { note: 'D3', top: 'C4', pct: '88%' }

beforeEach(() => {
  setAppLocale('en-XA')
  setExerciseLevel('singer')
  // jsdom has no 2D canvas: the bay draws nothing.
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
const said = (moment: LipMoment): string =>
  createLipLines(() => 0).line(moment, FIELDS).text

const SUMMARY: LipSummary = {
  litPct: 41,
  waves: [0.4, 0.42, 0.41],
  wavesLit: 1,
  jumps: 1,
  jumpNote: 64,
  breaks: 2,
  breakNote: 55,
  tops: 2,
  waveCount: 3,
  improved: false,
  previousBest: 52,
  levelName: 'Singer',
}

/** The room on a run that is only ever this one frame. */
function renderAt(over: Partial<LipFixtureScene>) {
  const scene: LipFixtureScene = { ...FIXTURE_SCENES.intro, ...over }
  return render(() => (
    <LipRollRoom
      onDone={() => undefined}
      controller={fixtureController(scene)}
      still
    />
  ))
}

const text = (id: string): string | null =>
  screen.getByTestId(id).textContent ?? null

describe('Lip roll in the pseudo-language', () => {
  it("names the mic and says Merc's line in the layer's words", () => {
    const view = renderAt({ line: said('intro') })

    expect(screen.getByTestId('lip-mic').getAttribute('aria-label')).toMatch(
      PSEUDO,
    )
    expect(text('lip-bubble')).toMatch(PSEUDO)
    expect(text('lip-said')).toMatch(PSEUDO)
    expect(plainEnglish(view.container)).toEqual(LEVEL_PILL)
  })

  it('says the chip during a run, and what a screen reader hears of it', () => {
    const view = renderAt({
      ...FIXTURE_SCENES['mid-take'],
      chip: LIP_ROLL.chip(3, { index: 2 }),
      line: said('breath'),
    })

    expect(text('lip-chip')).toMatch(PSEUDO)
    expect(text('lip-chip')).toContain('2')
    // The chip, as a sentence of its own, then Merc.
    expect(text('lip-said')).toMatch(
      heard(`⟦⟦${IN}2${IN}3${IN}⟧\\.${IN}⟧`, `⟦${IN}D3\\.${IN}⟧`),
    )
    expect(plainEnglish(view.container)).toEqual([])
  })

  it('says the result, its chips and the best, and what a screen reader hears of them', () => {
    const view = renderAt({
      ...FIXTURE_SCENES.result,
      line: said('result'),
      summary: SUMMARY,
    })

    expect(text('lip-result-label')).toMatch(PSEUDO)
    const chips = screen
      .getAllByTestId('lip-result-chip')
      .map((chip) => chip.textContent)
    expect(chips).toHaveLength(3)
    for (const chip of chips) expect(chip).toMatch(PSEUDO)
    expect(text('lip-best')).toMatch(PSEUDO)
    // The share lit, each chip as a sentence of its own, then Merc.
    expect(text('lip-said')).toMatch(
      heard(
        `⟦41%${IN}⟧`,
        `⟦⟦2 ${IN}G3${IN}⟧\\.${IN}⟧`,
        `⟦⟦1 ${IN}E4${IN}⟧\\.${IN}⟧`,
        `⟦⟦${IN}2${IN}3${IN}⟧\\.${IN}⟧`,
        `⟦${IN}88%${IN}⟧`,
      ),
    )
    expect(plainEnglish(view.container)).toEqual(LEVEL_PILL)
  })

  it('counts the breaks, the jumps and the tops in the layer, in every form', () => {
    const at = (over: Partial<LipSummary>): LipSummary => ({
      ...SUMMARY,
      ...over,
    })
    const forms = [
      breaksText(at({ breaks: 0 })),
      breaksText(at({ breaks: 1, breakNote: 55 })),
      breaksText(at({ breaks: 2, breakNote: 61 })),
      breaksText(at({ breaks: 1, breakNote: null })),
      breaksText(at({ breaks: 3, breakNote: null })),
      jumpsText(at({ jumps: 1, jumpNote: 64 })),
      jumpsText(at({ jumps: 4, jumpNote: 64 })),
      jumpsText(at({ jumps: 1, jumpNote: null })),
      jumpsText(at({ jumps: 2, jumpNote: null })),
      topsText(at({ tops: 0 })),
    ]
    for (const form of forms) {
      expect(form).toMatch(PSEUDO)
      expect(swept(form ?? '')).toEqual([])
    }
    expect(resultChips(at({}))).toEqual([
      breaksText(at({})),
      jumpsText(at({})),
      topsText(at({})),
    ])
  })

  it("says every one of Merc's lines whole, its fields filled in", () => {
    for (const moment of Object.keys(LIP_LINES) as LipMoment[]) {
      const n = LIP_LINES[moment].length
      for (let i = 0; i < n; i++) {
        const line = createLipLines(() => (i + 0.5) / n).line(moment, FIELDS)
        expect(line.text, line.id).toMatch(PSEUDO)
        expect(line.text, line.id).not.toMatch(/\{\w+\}/u)
        expect(swept(line.text), line.id).toEqual([])
      }
    }
  })

  it("says each level's line, but the levels' names", () => {
    renderAt({})
    fireEvent.click(screen.getByTestId('lip-level'))
    const sheet = screen.getByRole('dialog')

    for (const option of screen.getAllByTestId('lip-level-option')) {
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
