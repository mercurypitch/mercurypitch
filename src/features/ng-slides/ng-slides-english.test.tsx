// ============================================================
// Ng slides' English, pinned before it moves into messages
// ============================================================
//
// Every line Ng slides builds with values, called with sample values and
// held to its exact English: Merc's lines with their notes and shares
// filled, each by its id, the result's chips in every form they take, and
// what a screen reader hears during a run and at the result, with the
// room's own words around it (the mic's name, the label under the share,
// the level sheet's lines). These cases were written before the words
// moved into their messages modules and stay as they are through the move,
// so the move is seen to change no word. demo/demo-script.test.ts pins the
// demo's tooltips, and NgSlidesRoom.test.tsx the chip during a run.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { NgFixtureScene } from './fixture/fixture-scenes'
import { FIXTURE_SCENES } from './fixture/fixture-scenes'
import { fixtureController } from './fixture/NgFixture'
import type { NgMoment } from './merc-lines'
import { createNgLines, NG_LINES } from './merc-lines'
import type { NgSummary } from './ng-run'
import { jumpsText, topsText } from './ng-run'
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

// jsdom has no 2D canvas: the bridge draws nothing.
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

const FIELDS = { note: 'A2', top: 'E3', pct: '84%' }

/** Every line of a moment, in the table's order, by its id, filled in. */
function linesOf(moment: NgMoment, fields = FIELDS): string[] {
  const n = NG_LINES[moment].length
  return Array.from({ length: n }, (_, i) => {
    const line = createNgLines(() => (i + 0.5) / n).line(moment, fields)
    return `${line.id}: ${line.text}`
  })
}

describe("Merc's lines", () => {
  it('fill the note, the top and the share, and say the rest word for word', () => {
    const said = Object.fromEntries(
      (Object.keys(NG_LINES) as NgMoment[]).map((moment) => [
        moment,
        linesOf(moment),
      ]),
    )

    expect(said).toEqual({
      intro: [
        'intro-sing: Hum ng, like the end of sing. Slide up and back.',
        'intro-follow: Hum ng and follow the arch up and down.',
      ],
      routine: ['routine-slide: Hum ng and slide over the arch.'],
      introAny: [
        "any-build: Hum any easy note first. I'll build the slides from there.",
      ],
      found: ['found-start: Got it. The first slide starts on A2.'],
      listen: [
        "listen-reach: Here's A2. Hum it as the arch reaches me.",
        "listen-start: That's A2. Start humming when the arch reaches me.",
      ],
      onPath: ['on-keep: On the line. Keep sliding.'],
      behind: ['behind: A little behind. Start the slide sooner.'],
      ahead: ['ahead: Ahead of the line. Slow the slide down.'],
      topFlat: ['top-flat: Short of E3. Reach a little higher.'],
      topSharp: ['top-sharp: Past E3. Turn around sooner.'],
      jump: ['jump: That jumped near A2. Slide through it slowly.'],
      break: ['break: The hum stopped. Keep it going to the end of the slide.'],
      breath: ['breath: Breathe. The next slide starts on A2.'],
      silent: ['silent: I heard no hum on that one. The next starts on A2.'],
      archClean: [
        'clean-smooth: Smooth slide.',
        'clean-jumps: No jumps on that one.',
      ],
      resultClean: ['result-clean: Five slides, no jumps.'],
      resultFlip: [
        'result-flip: It jumps near A2 every time. Slow down through that spot.',
      ],
      resultTopsFlat: [
        'result-tops: The tops sat flat. Reach the top note fully.',
      ],
      resultLate: [
        'result-late: You trailed the line. Start each slide a little sooner.',
      ],
      result: ['result: On the line 84% of the time.'],
      newBest: ['new-best: New best: on the line 84% of the time.'],
      again: ['again: Same slides, fresh breath.'],
      rest: [
        'rest-off: No hum for a minute, so the mic is off. Tap it to start again.',
      ],
      left: [
        'left-stopped: That run stopped when you left. Tap the mic to start again.',
      ],
    })
  })

  it('name a sharp note as it is written', () => {
    expect(linesOf('silent', { ...FIELDS, note: 'C#3' })).toEqual([
      'silent: I heard no hum on that one. The next starts on C#3.',
    ])
    expect(linesOf('topFlat', { ...FIELDS, top: 'G#3' })).toEqual([
      'top-flat: Short of G#3. Reach a little higher.',
    ])
  })
})

const SUMMARY: NgSummary = {
  litPct: 92,
  arches: [0.94, 0.9, 0.93, 0.91, 0.92],
  archesLit: 5,
  jumps: 0,
  jumpNote: null,
  breaks: 0,
  tops: null,
  slides: 5,
  improved: false,
  previousBest: null,
  levelName: 'Singer',
}

const at = (over: Partial<NgSummary>): NgSummary => ({ ...SUMMARY, ...over })

describe("the result's chips", () => {
  it('count the jumps in each form, near the note the voice jumped at', () => {
    expect(jumpsText(at({ jumps: 0 }))).toBe('No jumps')
    expect(jumpsText(at({ jumps: 1, jumpNote: 52 }))).toBe('1 jump near E3')
    expect(jumpsText(at({ jumps: 3, jumpNote: 54 }))).toBe('3 jumps near F#3')
    expect(jumpsText(at({ jumps: 1 }))).toBe('1 jump')
    expect(jumpsText(at({ jumps: 2 }))).toBe('2 jumps')
  })

  it('count the tops reached at the level that judges them', () => {
    expect(topsText(at({ tops: 4 }))).toBe('Tops 4 of 5')
    expect(topsText(at({ tops: 1, slides: 3 }))).toBe('Tops 1 of 3')
    expect(topsText(at({ tops: null }))).toBeNull()
  })

  it('come in their order: the jumps, then the tops', () => {
    expect(resultChips(at({ jumps: 2, jumpNote: 52, tops: 3 }))).toEqual([
      '2 jumps near E3',
      'Tops 3 of 5',
    ])
    expect(resultChips(at({}))).toEqual(['No jumps'])
  })
})

// ── The room ────────────────────────────────────────────────────

/** The room on a run that is only ever this one frame. */
function renderAt(over: Partial<NgFixtureScene>) {
  const scene: NgFixtureScene = { ...FIXTURE_SCENES.result, ...over }
  return render(() => (
    <NgSlidesRoom
      onDone={() => undefined}
      controller={fixtureController(scene)}
      still
    />
  ))
}

const heard = (): string | null =>
  screen.getByTestId('ng-said').textContent ?? null

describe('the room', () => {
  it('names the mic at rest, and the level sheet says what each level asks', () => {
    renderAt({ ...FIXTURE_SCENES.intro })

    expect(screen.getByTestId('ng-mic').getAttribute('aria-label')).toBe(
      'Start: hum the slides over the bridge',
    )
    fireEvent.click(screen.getByTestId('ng-level'))
    expect(
      screen.getAllByTestId('ng-level-option').map((o) => o.textContent),
    ).toEqual([
      'LearningSlow slides with plenty of room around the line. The next note plays in every breath.',
      'SingerSteady slides, closer to the line. The next note still plays in every breath.',
      'ProfessionalQuick slides, close to the line, and no notes in the breaths. Each top must land in tune.',
    ])
  })

  it('is heard during a run as the chip, then Merc', () => {
    const view = renderAt({ ...FIXTURE_SCENES['mid-take'] })
    expect(heard()).toBe('Slide 2 of 5.')
    view.unmount()

    renderAt({
      ...FIXTURE_SCENES['mid-take'],
      chip: 'Slide 3 of 5',
      line: 'Breathe. The next slide starts on A2.',
    })
    expect(heard()).toBe('Slide 3 of 5. Breathe. The next slide starts on A2.')
  })

  it('shows the share over "of the bridge lit" and its chips at the result', () => {
    renderAt({ summary: at({ jumps: 1, jumpNote: 52, tops: 4 }) })

    expect(screen.getByTestId('ng-result').textContent).toBe(
      '92%of the bridge lit',
    )
    expect(screen.getByTestId('ng-result-label').textContent).toBe(
      'of the bridge lit',
    )
    expect(
      screen.getAllByTestId('ng-result-chip').map((c) => c.textContent),
    ).toEqual(['1 jump near E3', 'Tops 4 of 5'])
  })

  it('is heard at the result as the share, each chip, then Merc', () => {
    const result = (
      summary: Partial<NgSummary>,
      line = 'Five slides, no jumps.',
    ): string | null => {
      const view = renderAt({ line, summary: at(summary) })
      const text = heard()
      view.unmount()
      return text
    }

    expect(result({})).toBe(
      '92% of the bridge lit. No jumps. Five slides, no jumps.',
    )
    expect(
      result(
        { litPct: 64, jumps: 2, jumpNote: 52, tops: 3 },
        'It jumps near E3 every time. Slow down through that spot.',
      ),
    ).toBe(
      '64% of the bridge lit. 2 jumps near E3. Tops 3 of 5. It jumps near E3 every time. Slow down through that spot.',
    )
    expect(result({}, '')).toBe('92% of the bridge lit. No jumps. ')
  })
})
