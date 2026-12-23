// ============================================================
// Lip roll's English, pinned before it moves into messages
// ============================================================
//
// Every line Lip roll builds with values, called with sample values and
// held to its exact English: Merc's lines with their notes and shares
// filled, each by its id, the result's chips in every form they take, and
// what a screen reader hears during a run and at the result, with the
// room's own words around it (the mic's name, the label under the share,
// the level sheet's lines). These cases were written before the words
// moved into their messages modules and stay as they are through the move,
// so the move is seen to change no word. demo/demo-script.test.ts pins the
// demo's tooltips, and LipRollRoom.test.tsx the chip during a run.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { LipFixtureScene } from './fixture/fixture-scenes'
import { FIXTURE_SCENES } from './fixture/fixture-scenes'
import { fixtureController } from './fixture/LipFixture'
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

// jsdom has no 2D canvas: the bay draws nothing.
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

const FIELDS = { note: 'D3', top: 'C4', pct: '88%' }

/** Every line of a moment, in the table's order, by its id, filled in. */
function linesOf(moment: LipMoment, fields = FIELDS): string[] {
  const n = LIP_LINES[moment].length
  return Array.from({ length: n }, (_, i) => {
    const line = createLipLines(() => (i + 0.5) / n).line(moment, fields)
    return `${line.id}: ${line.text}`
  })
}

describe("Merc's lines", () => {
  it('fill the note, the top and the share, and say the rest word for word', () => {
    const said = Object.fromEntries(
      (Object.keys(LIP_LINES) as LipMoment[]).map((moment) => [
        moment,
        linesOf(moment),
      ]),
    )

    expect(said).toEqual({
      intro: [
        'intro-roll: Roll your lips, brrr, and ride the wave up and back.',
        'intro-follow: Buzz your lips, then follow the wave up and down.',
      ],
      routine: ['routine-roll: Roll your lips, brrr, and ride the wave.'],
      introAny: [
        "any-set: Sing any easy note first. I'll set the waves from there.",
      ],
      found: ['found-start: Got it. The first wave starts on D3.'],
      listen: [
        "listen-reach: Here's D3. Start the buzz as the wave reaches me.",
        "listen-ride: That's D3. Buzz it, then ride up with the wave.",
      ],
      onPath: ['on-air: On the wave. Keep the air going.'],
      waveClean: [
        'clean-lit: The whole wave lit.',
        'clean-breaks: Up and back with no breaks.',
      ],
      behind: ['behind: Behind the wave. Go up sooner.'],
      ahead: ['ahead: Ahead of the wave. Slow down.'],
      shortTop: ['short-top: Short of C4. Ride all the way up.'],
      pastTop: ['past-top: Past C4. Turn around sooner.'],
      jump: ['jump: A jump near D3. Go through it slowly.'],
      break: [
        'break: The sound stopped near D3. Keep the air going through it.',
      ],
      breath: ['breath: Breathe. The next wave starts on D3.'],
      tip: [
        "tip-cheeks: I heard nothing on that one. Lips loose, and if they won't buzz, press a finger lightly on each cheek.",
      ],
      resultClean: ['result-clean: Three waves, no breaks.'],
      resultFlip: [
        'result-flip: It jumps near D3 every time. Slow down through that spot.',
      ],
      resultBreaks: [
        'result-breaks: The sound stops near D3. Take a bigger breath and keep the air going.',
      ],
      tipOo: [
        "tip-oo: If your lips won't buzz, an oo works too. I follow the pitch.",
      ],
      resultShort: [
        'result-short: The tops fell short. Ride each wave all the way up.',
      ],
      result: ['result: On the wave 88% of the time.'],
      newBest: ['new-best: New best: on the wave 88% of the time.'],
      again: ['again: Same waves, fresh breath.'],
      rest: [
        'rest-off: No sound for a minute, so the mic is off. Tap it to start again.',
      ],
      left: [
        'left-stopped: That run stopped when you left. Tap the mic to start again.',
      ],
    })
  })

  it('name a sharp note as it is written', () => {
    expect(linesOf('breath', { ...FIELDS, note: 'F#3' })).toEqual([
      'breath: Breathe. The next wave starts on F#3.',
    ])
    expect(linesOf('pastTop', { ...FIELDS, top: 'C#4' })).toEqual([
      'past-top: Past C#4. Turn around sooner.',
    ])
  })
})

const SUMMARY: LipSummary = {
  litPct: 88,
  waves: [0.9, 0.86, 0.88],
  wavesLit: 3,
  jumps: 0,
  jumpNote: null,
  breaks: 0,
  breakNote: null,
  tops: null,
  waveCount: 3,
  improved: false,
  previousBest: null,
  levelName: 'Singer',
}

const at = (over: Partial<LipSummary>): LipSummary => ({ ...SUMMARY, ...over })

describe("the result's chips", () => {
  it('count the breaks in each form, near the note they happened near most', () => {
    expect(breaksText(at({ breaks: 0 }))).toBe('No breaks')
    expect(breaksText(at({ breaks: 1, breakNote: 55 }))).toBe('1 break near G3')
    expect(breaksText(at({ breaks: 2, breakNote: 61 }))).toBe(
      '2 breaks near C#4',
    )
    expect(breaksText(at({ breaks: 1 }))).toBe('1 break')
    expect(breaksText(at({ breaks: 3 }))).toBe('3 breaks')
  })

  it('count the jumps in each form, and none for a run without them', () => {
    expect(jumpsText(at({ jumps: 0 }))).toBeNull()
    expect(jumpsText(at({ jumps: 1, jumpNote: 64 }))).toBe('1 jump near E4')
    expect(jumpsText(at({ jumps: 4, jumpNote: 64 }))).toBe('4 jumps near E4')
    expect(jumpsText(at({ jumps: 1 }))).toBe('1 jump')
    expect(jumpsText(at({ jumps: 2 }))).toBe('2 jumps')
  })

  it('count the tops reached at the level that judges them', () => {
    expect(topsText(at({ tops: 2 }))).toBe('Tops 2 of 3')
    expect(topsText(at({ tops: 0 }))).toBe('Tops 0 of 3')
    expect(topsText(at({ tops: null }))).toBeNull()
  })

  it('come in their order: the breaks, the jumps, the tops', () => {
    expect(
      resultChips(
        at({ breaks: 2, breakNote: 55, jumps: 1, jumpNote: 64, tops: 1 }),
      ),
    ).toEqual(['2 breaks near G3', '1 jump near E4', 'Tops 1 of 3'])
    expect(resultChips(at({}))).toEqual(['No breaks'])
  })
})

// ── The room ────────────────────────────────────────────────────

/** The room on a run that is only ever this one frame. */
function renderAt(over: Partial<LipFixtureScene>) {
  const scene: LipFixtureScene = { ...FIXTURE_SCENES.result, ...over }
  return render(() => (
    <LipRollRoom
      onDone={() => undefined}
      controller={fixtureController(scene)}
      still
    />
  ))
}

const heard = (): string | null =>
  screen.getByTestId('lip-said').textContent ?? null

describe('the room', () => {
  it('names the mic at rest, and the level sheet says what each level asks', () => {
    renderAt({ ...FIXTURE_SCENES.intro })

    expect(screen.getByTestId('lip-mic').getAttribute('aria-label')).toBe(
      'Start: buzz your lips over the waves',
    )
    fireEvent.click(screen.getByTestId('lip-level'))
    expect(
      screen.getAllByTestId('lip-level-option').map((o) => o.textContent),
    ).toEqual([
      'LearningSlow waves with plenty of room around the dots. The next note plays in every breath.',
      'SingerSteady waves, closer to the dots. The next note still plays in every breath.',
      'ProfessionalQuick waves, close to the dots, and no notes in the breaths. Each wave must reach its top in tune.',
    ])
  })

  it('is heard during a run as the chip, then Merc', () => {
    const view = renderAt({ ...FIXTURE_SCENES['mid-take'] })
    expect(heard()).toBe('Wave 1 of 3.')
    view.unmount()

    renderAt({
      ...FIXTURE_SCENES['mid-take'],
      chip: 'Wave 2 of 3',
      line: 'Breathe. The next wave starts on D3.',
    })
    expect(heard()).toBe('Wave 2 of 3. Breathe. The next wave starts on D3.')
  })

  it('shows the share over "of the waves lit" and its chips at the result', () => {
    renderAt({
      line: 'On the wave 88% of the time.',
      summary: at({
        breaks: 2,
        breakNote: 55,
        jumps: 1,
        jumpNote: 64,
        tops: 2,
      }),
    })

    expect(screen.getByTestId('lip-result').textContent).toBe(
      '88%of the waves lit',
    )
    expect(screen.getByTestId('lip-result-label').textContent).toBe(
      'of the waves lit',
    )
    expect(
      screen.getAllByTestId('lip-result-chip').map((c) => c.textContent),
    ).toEqual(['2 breaks near G3', '1 jump near E4', 'Tops 2 of 3'])
  })

  it('is heard at the result as the share, each chip, then Merc', () => {
    const result = (
      summary: Partial<LipSummary>,
      line = 'On the wave 88% of the time.',
    ): string | null => {
      const view = renderAt({ line, summary: at(summary) })
      const text = heard()
      view.unmount()
      return text
    }

    expect(result({})).toBe(
      '88% of the waves lit. No breaks. On the wave 88% of the time.',
    )
    expect(
      result({
        litPct: 41,
        breaks: 2,
        breakNote: 55,
        jumps: 1,
        jumpNote: 64,
        tops: 2,
      }),
    ).toBe(
      '41% of the waves lit. 2 breaks near G3. 1 jump near E4. Tops 2 of 3. On the wave 88% of the time.',
    )
    expect(result({ litPct: 100 }, 'Three waves, no breaks.')).toBe(
      '100% of the waves lit. No breaks. Three waves, no breaks.',
    )
    // Screen 4 of the storyboard shows no line.
    expect(result({}, '')).toBe('88% of the waves lit. No breaks. ')
  })
})
