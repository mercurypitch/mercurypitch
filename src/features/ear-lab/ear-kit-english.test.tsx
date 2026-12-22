// ============================================================
// The drill kit's words and the room's settings, held to their English
// ============================================================
//
// What the Ear Lab's kit writes beyond the two shells, where Merc's room
// draws it: the strip over the ladder a phrase is tapped or sung back on,
// the phrase drills' lit chain, the pacing switch, the answer modes the
// station sheet offers, the click voices and the stage volume, the room's
// glass, the rulers' note under "?", and the rack's Room panel, which the
// Grid's idle line opens.

import { cleanup, render, screen, within } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { onMount } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EngineContext } from '@/contexts/EngineContext'
import type { AudioEngine } from '@/lib/audio-engine'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import type { PracticeEngine } from '@/lib/practice-engine'
import { resetEarLabStore, setEarAutoAdvance } from '@/stores/ear-lab-store'
import { ANSWER_MODES } from './answer-mode'
import { earGlassLabel, formatEarGlassValue } from './ear-glass'
import { useEarRoom } from './ear-room-context'
import { CLICK_VOICES } from './ear-sound'
import { EarRoomShell } from './EarRoomShell'
import { AutoAdvanceSwitch } from './EarStage'
import { LitChain } from './merc/lit/LitChain'
import { PhraseConsole, SungStrip } from './PhraseConsole'
import { RulersNote } from './RulersNote'

beforeEach(() => {
  localStorage.clear()
  resetEarLabStore()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe("the phrase strip's words", () => {
  it('counts the notes tapped back, offers one back, and names the top rung', () => {
    render(() => (
      <PhraseConsole
        expectedLength={4}
        answered={[1, 3]}
        armed
        label="Tap the phrase back"
        onTap={() => undefined}
        onUndo={() => undefined}
      />
    ))

    const strip = screen.getByTestId('ear-phrase-strip')
    expect(strip.getAttribute('aria-label')).toBe('Your phrase so far')
    expect(strip.querySelector('[data-count]')?.textContent).toBe('2 of 4')
    expect(within(strip).getByRole('button').textContent).toBe('Take one back')
    expect(screen.getByText(/is home again/u).textContent).toBe(
      '1′ is home again, an octave up: the top rung.',
    )
  })

  it('counts the notes the mic has heard', () => {
    render(() => (
      <SungStrip degrees={[5]} expectedLength={4} level={0} listening />
    ))

    const strip = screen.getByTestId('ear-phrase-strip')
    expect(strip.getAttribute('aria-label')).toBe(
      'What the mic has heard so far',
    )
    expect(strip.querySelector('[data-count]')?.textContent).toBe('1 of 4')
  })
})

describe("the lit chain's words", () => {
  const named = (): string | null | undefined =>
    document
      .querySelector('[data-instrument="bead-ladder"]')
      ?.getAttribute('aria-label')

  it('says how long the chain is, what sounds, and how the reveal went', () => {
    render(() => <LitChain count={4} sounding={0} reveal={null} />)
    expect(named()).toBe('A chain of 4 beads, their heights not yet shown')
    cleanup()

    render(() => <LitChain count={4} sounding={2} reveal={null} />)
    expect(named()).toBe('A chain of 4 beads, note 2 sounding')
    cleanup()

    render(() => (
      <LitChain
        count={4}
        sounding={0}
        reveal={{
          expected: [1, 3, 2, 1],
          answered: [1, 3, 2, 1],
          perNote: [true, true, true, true],
        }}
      />
    ))
    expect(named()).toBe('A chain of 4 beads on the ladder, all matched')
    cleanup()

    render(() => (
      <LitChain
        count={5}
        sounding={0}
        reveal={{
          expected: [1, 3, 2, 1, 5],
          answered: [1, 4, 2, 2, 5],
          perNote: [true, false, true, false, true],
        }}
      />
    ))
    expect(named()).toBe('A chain of 5 beads on the ladder, 2 off')
    expect(document.querySelector('[data-part="slip"]')?.textContent).toBe(
      'first slip at note 2',
    )
  })

  it("says Bassline's tonic is held under the line", () => {
    render(() => (
      <LitChain count={4} sounding={0} reveal={null} ladder="roots" />
    ))

    expect(
      [...document.querySelectorAll('text')].map((text) => text.textContent),
    ).toContain('I held under the line')
  })
})

describe("the kit's settings words", () => {
  it('names the pacing switch and what each position does', () => {
    setEarAutoAdvance(true)
    render(() => <AutoAdvanceSwitch label="Auto-advance" />)

    const toggle = screen.getByTestId('ear-auto-advance')
    expect(toggle.getAttribute('aria-label')).toBe('Auto-advance')
    expect(toggle.getAttribute('title')).toBe(
      'Auto-advance on: the next trial follows the verdict',
    )

    setEarAutoAdvance(false)

    expect(toggle.getAttribute('title')).toBe(
      'Auto-advance off: each verdict waits for Next',
    )
  })

  it('offers two ways to answer', () => {
    expect(ANSWER_MODES.map((mode) => [mode.id, mode.label])).toEqual([
      ['tap', 'Tap'],
      ['mic', 'Sing or play'],
    ])
  })

  it('names the three click voices and what each sounds like', () => {
    expect(
      CLICK_VOICES.map((voice) => [voice.id, voice.label, voice.note]),
    ).toEqual([
      ['wood', 'Wood', 'a round woodblock, kind to earbuds'],
      ['tick', 'Tick', 'bright and sharp'],
      ['soft', 'Soft', 'low and gentle'],
    ])
  })

  it("names the glass's four stops, and says each with its share", () => {
    expect([0.1, 0.3, 0.55, 0.9].map(earGlassLabel)).toEqual([
      'Focused',
      'Soft',
      'Clear',
      'Open',
    ])
    expect([0.1, 0.3, 0.55, 0.9].map(formatEarGlassValue)).toEqual([
      'Focused · 10% room visibility',
      'Soft · 30% room visibility',
      'Clear · 55% room visibility',
      'Open · 90% room visibility',
    ])
  })

  it('says why there is no percent, in two paragraphs', () => {
    const { container } = render(() => <RulersNote />)

    expect(
      [...container.querySelectorAll('p')].map((p) => p.textContent),
    ).toEqual([
      'Adaptive drills hold everyone near 75% correct forever, so a score can never show growth. The Ear Lab reports thresholds in real units (cents, milliseconds, notes) that keep falling, and ratings against items of frozen difficulty that keep rising.',
      'Calibration re-measures you on a sealed protocol. The marks on the glass are earned, not estimated; practice only ever draws the fainter line above them.',
    ])
  })
})

// ── The rack's Room panel ───────────────────────────────────────

/** Enough engine for the room: it trims tones to the stage volume. */
const engine = {
  init: vi.fn(async () => undefined),
  resume: vi.fn(async () => undefined),
  getAudioContext: () => null,
  getVolume: () => 0.8,
  setToneTrim: vi.fn(),
}

/** Opens the rack's Room panel as the Grid's idle line does. */
function OpenRoomPanel(): JSX.Element {
  const room = useEarRoom()
  onMount(() => room.openPanel('room'))
  return null
}

describe("the rack's Room panel", () => {
  it('names the panel and every control in it', () => {
    setEarAutoAdvance(true)
    render(() => (
      <EngineContext.Provider
        value={{
          audioEngine: engine as unknown as AudioEngine,
          playbackRuntime: {} as PlaybackRuntime,
          practiceEngine: {} as PracticeEngine,
          ready: () => true,
        }}
      >
        <EarRoomShell onNavigate={() => undefined}>
          <OpenRoomPanel />
        </EarRoomShell>
      </EngineContext.Provider>
    ))

    const rack = screen.getByTestId('ear-rack')
    const title = rack.querySelector('#ear-rack-title')
    expect(title?.textContent).toBe('Choose the room')
    expect(title?.parentElement?.firstElementChild?.textContent).toBe('Room')
    expect(within(rack).getByRole('button', { name: 'Close' })).toBeTruthy()
    expect(
      [...rack.querySelectorAll('p')].map((p) => p.textContent?.trim()),
    ).toEqual([
      'The room is visual only. It never changes a sound or a reading, and your choice stays on this device.',
      'On, the next trial follows the verdict after the hold; off, every drill parks on its verdict until Next. The switch in each stage bar is this one.',
      "Every tone on the bench and the Grid's clicks follow the stage volume, on top of the app's own. Choosing a click plays it once.",
    ])

    const glass = screen.getByTestId('ear-room-glass')
    expect(glass.getAttribute('aria-label')).toBe('Room visibility')
    expect(glass.getAttribute('aria-valuetext')).toBe(
      'Clear · 55% room visibility',
    )
    const glassRow = glass.closest('label')
    expect(glassRow?.getAttribute('title')).toBe('How much of the room shows')
    expect(glassRow?.textContent).toBe('Room visibilityClear')

    const volume = screen.getByTestId('ear-room-volume')
    expect(volume.getAttribute('aria-label')).toBe('Stage volume')
    const volumeRow = volume.closest('label')
    expect(volumeRow?.getAttribute('title')).toBe(
      "How loud the bench is, on top of the app's volume",
    )
    expect(volumeRow?.textContent).toBe('Stage volume70%')

    const hold = screen.getByTestId('ear-room-hold')
    expect(hold.getAttribute('aria-label')).toBe('Hold after the verdict')
    const holdRow = hold.closest('label')
    expect(holdRow?.getAttribute('title')).toBe(
      'How long the verdict holds before the next trial sounds',
    )
    expect(holdRow?.firstElementChild?.textContent).toBe(
      'Hold after the verdict',
    )

    const pace = screen
      .getByTestId('ear-auto-advance')
      .closest('div')?.parentElement
    expect(pace?.firstElementChild?.textContent).toBe('Between trials')
    expect(screen.getByTestId('ear-auto-advance').textContent).toBe(
      'Auto-advance',
    )

    expect(rack.querySelector('#ear-click-voice-label')?.textContent).toBe(
      "The Grid's click",
    )
    expect(
      ['wood', 'tick', 'soft'].map(
        (id) => screen.getByTestId(`ear-click-${id}`).textContent,
      ),
    ).toEqual([
      'Wooda round woodblock, kind to earbuds',
      'Tickbright and sharp',
      'Softlow and gentle',
    ])
  })
})
