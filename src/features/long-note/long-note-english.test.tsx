// ============================================================
// Long note's English, pinned before it moves into messages
// ============================================================
//
// Every line Long note builds with values, called with sample values and
// held to its exact English: Merc's lines with the note in them, the note
// the picker and the stage's tag name, why the note will not play now,
// the mic's names, the result's steadiness, and what a screen reader hears
// at the result. These cases were written before the words moved into
// their messages modules and stay as they are through the move, so the
// move is seen to change no word. demo/demo-script.test.ts pins the demo's
// tooltip that names the note.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEMO_WORDS } from '@/components/demo-kit/demo-words'
import { DEMO_COPY } from './demo/demo-cues'
import type { LongNoteFixtureScene } from './fixture/fixture-scenes'
import { FIXTURE_SCENES } from './fixture/fixture-scenes'
import { fixtureController } from './fixture/LongNoteFixture'
import type { LongNoteController, LongNoteRunSummary, } from './long-note-controller-types'
import type { LongNotePhase } from './long-note-machine'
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

// jsdom has no 2D canvas: the trace draws nothing.
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

/** Every line of a moment, in the table's order, the note filled in. */
function linesOf(moment: LongNoteMoment, note = 'A3'): string[] {
  const n = MERC_LINES[moment].length
  return Array.from({ length: n }, (_, i) =>
    createMercLineSelector(() => (i + 0.5) / n).next(moment, { note }),
  )
}

describe("Merc's lines", () => {
  it('fill the note into every line that names it, and say the rest word for word', () => {
    const said = Object.fromEntries(
      (Object.keys(MERC_LINES) as LongNoteMoment[]).map((moment) => [
        moment,
        linesOf(moment),
      ]),
    )

    expect(said).toEqual({
      intro: [
        'Breathe in, then hold your note.',
        'Hold your note for as long as it feels easy.',
        'Hold your note. The light fills while you stay on it.',
      ],
      routine: ['Breathe in, then hold your note.'],
      introAny: [
        "Sing any note that sits easy. I'll find it.",
        "Start on a note that feels easy. I'll follow.",
      ],
      listen: [
        "Whenever you're ready. I'm listening.",
        'Take a breath, then sing A3.',
      ],
      lock: ['On A3. Hold it there.', 'Right on A3.'],
      found: ['Got it: A3. Now hold it.', 'A3 it is. Hold it there.'],
      steady: ['Steady. Keep it there.', 'Nice and steady.'],
      driftSharp: ['A little sharp. Come down a touch.', 'Sharp. Ease down.'],
      driftFlat: ['A little flat. Come up a touch.', 'Flat. Lift a little.'],
      break: ['Off the note. Find A3 again.'],
      full: [
        '12 seconds, half full. Keep going for the top.',
        'Halfway there. Stay on it to fill the top.',
      ],
      topSteady: [
        'Steady. The top is filling.',
        'Nice and steady. The top is filling.',
      ],
      topFilling: [
        'On the note. The top is filling.',
        'Still on the note. The top is filling.',
      ],
      topStalled: [
        'The top needs a steadier note.',
        'On the note. Hold it stiller for the top.',
      ],
      brim: [
        'Full to the top. You can let go now.',
        'Full to the brim. Let go when you like.',
      ],
      newBest: ['New best on A3!', "That's your longest A3 yet."],
      result: [
        'Nice hold. Another?',
        'Nice hold. 12 seconds on the note fill it halfway.',
      ],
      resultLonger: [
        'Past 12 seconds on A3. Hold on longer for the top.',
        'Hold A3 longer and the top fills too.',
      ],
      resultSteadier: [
        'Past 12 seconds on A3. A steadier note fills the top.',
        'Hold A3 stiller to fill more of the top.',
      ],
      resultBrim: [
        'Full to the brim on A3.',
        'You filled it to the top on A3.',
      ],
      missed: [
        'Tap A3 to hear it, then go again.',
        'Never quite on A3. Hear it, then go again.',
      ],
      again: ['Same note, fresh breath.', 'Round two. Breathe in first.'],
      sleep: ['Sing A3 to wake me.'],
      sleepAny: ['Sing any note to wake me.'],
      rest: [
        'No voice for a minute, so the mic is off. Tap it to sing.',
        'Mic off after a quiet minute. Tap it to go again.',
      ],
      left: ['The note stopped when you left. Tap the mic to go again.'],
    })
  })

  it('name a sharp note as it is written', () => {
    expect(linesOf('lock', 'C#4')).toEqual([
      'On C#4. Hold it there.',
      'Right on C#4.',
    ])
    expect(linesOf('newBest', 'F#3')).toEqual([
      'New best on F#3!',
      "That's your longest F#3 yet.",
    ])
  })
})

describe("the demo's own words", () => {
  it("keep the kit's words, with the fast-forward and a mic hint of its own", () => {
    expect(DEMO_COPY.fast).toBe('4x')
    expect(DEMO_COPY.fastLabel).toBe('Four times faster')
    expect(DEMO_COPY.micHint).toBe('Tap the mic, then hold your note.')
    for (const key of Object.keys(DEMO_WORDS) as (keyof typeof DEMO_WORDS)[]) {
      if (key !== 'micHint') expect(DEMO_COPY[key], key).toBe(DEMO_WORDS[key])
    }
  })
})

// ── The room ────────────────────────────────────────────────────

const SUMMARY: LongNoteRunSummary = {
  inBandSeconds: 9.46,
  steadiness: 80.4,
  locked: true,
  improved: false,
  full: false,
  brim: false,
}

const LINE = 'Nice hold. Another?'

/** The room on a run that is only ever this one frame, and what it changes. */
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

describe('the note to hold', () => {
  it('is named on the stage and in the picker, between a note lower and a note higher', () => {
    renderAt('intro')

    expect(micName()).toBe('Start: hold A3')
    expect(
      screen.getByTestId('long-note-note').getAttribute('aria-label'),
    ).toBe('Hear A3')
    expect(screen.getAllByRole('button', { name: 'Hear A3' })).toHaveLength(1)
    expect(screen.getByRole('group', { name: 'The note to hold' })).toBe(
      screen.getByTestId('long-note-picker'),
    )
    expect(
      screen.getByTestId('long-note-lower').getAttribute('aria-label'),
    ).toBe('A note lower')
    expect(
      screen.getByTestId('long-note-higher').getAttribute('aria-label'),
    ).toBe('A note higher')
  })

  it('is any easy note before the singer has one', () => {
    renderAt('intro', {}, { noteName: () => '' })

    expect(micName()).toBe('Start: sing any easy note')
    expect(screen.getByTestId('long-note-any').textContent).toBe(
      'Any easy note',
    )
  })

  it('says why it will not play while the take listens, or while the demo plays', () => {
    const view = renderAt('hold', { chip: 'Right on A3.' })
    expect(screen.getByTestId('long-note-note').title).toBe(
      'Hear A3 after the take: the mic is listening.',
    )
    view.unmount()

    renderAt(
      'intro',
      {},
      {
        canHear: () => false,
        script: {
          ...fixtureController(FIXTURE_SCENES.intro).script,
          active: () => true,
        },
      },
    )
    expect(screen.getByTestId('long-note-note').title).toBe(
      'Hear A3 after the demo.',
    )
  })
})

describe("the mic's name", () => {
  it('says what it is doing as it opens and while the note is held', () => {
    const named = (phase: LongNotePhase): string | null => {
      const view = renderAt(phase)
      const name = micName()
      view.unmount()
      return name
    }

    expect(named('starting')).toBe('Opening the microphone')
    expect(named('hold')).toBe('Listening. Tap to finish')
  })
})

describe('the result', () => {
  const at = (summary: Partial<LongNoteRunSummary>) =>
    renderAt('result', {
      line: LINE,
      summary: { ...SUMMARY, ...summary },
    })

  it('shows the seconds and the steadiness, and offers another note', () => {
    at({})

    expect(screen.getByTestId('long-note-result').textContent).toBe(
      '9.4\u00a0sSteadiness 80',
    )
    expect(screen.getByTestId('long-note-steadiness').textContent).toBe(
      'Steadiness 80',
    )
    expect(screen.getByText('Pick another note').tagName).toBe('BUTTON')
  })

  it('hides a steadiness of none, of 0 and of no number', () => {
    for (const steadiness of [null, 0, Number.NaN]) {
      const view = at({ steadiness })
      expect(screen.queryByTestId('long-note-steadiness')).toBeNull()
      view.unmount()
    }
  })

  it('is heard as the seconds, the steadiness where there is one, and Merc', () => {
    const heard = (summary: Partial<LongNoteRunSummary>): string | null => {
      const view = at(summary)
      const text = screen.getByTestId('long-note-said').textContent
      view.unmount()
      return text
    }

    expect(heard({})).toBe('9.4 seconds. Steadiness 80. Nice hold. Another?')
    expect(heard({ inBandSeconds: 12, steadiness: 79.5 })).toBe(
      '12.0 seconds. Steadiness 80. Nice hold. Another?',
    )
    expect(heard({ inBandSeconds: 1.04, steadiness: null })).toBe(
      '1.0 seconds. Nice hold. Another?',
    )
    expect(heard({ inBandSeconds: 0.5, steadiness: 0 })).toBe(
      '0.5 seconds. Steadiness 0. Nice hold. Another?',
    )
  })
})
