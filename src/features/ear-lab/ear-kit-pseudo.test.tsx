// ============================================================
// The drill kit and the room's settings in the pseudo-language
// ============================================================
//
// Every word the Ear Lab's kit writes beyond the two shells comes through
// the language layer (ear-stage.messages.ts, ear-room.messages.ts and
// merc/lit/lit-chain.messages.ts): the phrase strip, its count and its
// link, the top rung's hint, the lit chain's name for a screen reader and
// its captions, the answer modes, the click voices, the glass's stops and
// value, the rulers' note and the rack's Room panel, which the Grid's idle
// line opens. What is left is named where it is asserted: the rungs' and
// the strip's names, solfège and Roman numerals, which stay data as note
// names do; and in the Room panel the room picker's words, which move with
// Premium's, and the hold's value, which the pacing module writes.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { onMount } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EngineContext } from '@/contexts/EngineContext'
import type { AudioEngine } from '@/lib/audio-engine'
import { setAppLocale } from '@/lib/i18n/locale'
import { pseudoLocalize } from '@/lib/i18n/pseudo'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import type { PracticeEngine } from '@/lib/practice-engine'
import { resetEarLabStore, setEarAutoAdvance } from '@/stores/ear-lab-store'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { ANSWER_MODES } from './answer-mode'
import { earGlassLabel, formatEarGlassValue } from './ear-glass'
import { useEarRoom } from './ear-room-context'
import { CLICK_VOICES } from './ear-sound'
import { EarRoomShell } from './EarRoomShell'
import { LitChain } from './merc/lit/LitChain'
import { PhraseConsole, SungStrip } from './PhraseConsole'
import { RulersNote } from './RulersNote'

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** The rungs' and the strip's names: solfège and the chords' Roman
 *  numerals, data as note names are. Longest first, as the sweep takes
 *  each out of the text in turn. */
const RUNG_NAMES = {
  names: [
    'Do′',
    'Sol',
    'Do',
    'Re',
    'Mi',
    'Fa',
    'La',
    'Ti',
    'vii°',
    'iii',
    'ii',
    'IV',
    'vi',
    'V',
    'I',
  ],
}

beforeEach(() => {
  localStorage.clear()
  resetEarLabStore()
  setAppLocale('en-XA')
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  setAppLocale('en')
})

/** The text a string makes, swept as the page would show it. */
function swept(text: string | null | undefined): string[] {
  const probe = document.createElement('p')
  probe.textContent = text ?? ''
  return plainEnglish(probe)
}

describe('the phrase strip in the pseudo-language', () => {
  it('counts the notes tapped back, offers one back and names the top rung', () => {
    const { container } = render(() => (
      <PhraseConsole
        expectedLength={4}
        answered={[1, 3]}
        armed
        label={pseudoLocalize('Tap the phrase back')}
        onTap={() => undefined}
        onUndo={() => undefined}
      />
    ))

    const strip = screen.getByTestId('ear-phrase-strip')
    expect(strip.getAttribute('aria-label')).toMatch(PSEUDO)
    expect(strip.querySelector('[data-count]')?.textContent).toMatch(PSEUDO)
    expect(plainEnglishAcross(container, '[data-count]', RUNG_NAMES)).toEqual(
      [],
    )
  })

  it('counts the notes the mic has heard', () => {
    const { container } = render(() => (
      <SungStrip degrees={[5]} expectedLength={4} level={0} listening />
    ))

    const strip = screen.getByTestId('ear-phrase-strip')
    expect(strip.getAttribute('aria-label')).toMatch(PSEUDO)
    expect(plainEnglishAcross(container, '[data-count]', RUNG_NAMES)).toEqual(
      [],
    )
  })
})

describe('the lit chain in the pseudo-language', () => {
  const chain = (): Element => {
    const found = document.querySelector('[data-instrument="bead-ladder"]')
    if (!found) throw new Error('no lit chain drawn')
    return found
  }

  it('says how long the chain is, what sounds and how the reveal went', () => {
    for (const props of [
      { count: 4, sounding: 0, reveal: null },
      { count: 4, sounding: 2, reveal: null },
      {
        count: 4,
        sounding: 0,
        reveal: {
          expected: [1, 3, 2, 1],
          answered: [1, 3, 2, 1],
          perNote: [true, true, true, true],
        },
      },
      {
        count: 5,
        sounding: 0,
        reveal: {
          expected: [1, 3, 2, 1, 5],
          answered: [1, 4, 2, 2, 5],
          perNote: [true, false, true, false, true],
        },
      },
    ]) {
      const said = JSON.stringify(props)
      render(() => <LitChain {...props} />)

      expect(chain().getAttribute('aria-label'), said).toMatch(PSEUDO)
      expect(
        plainEnglishAcross(chain(), '[data-part="slip"]', RUNG_NAMES),
        said,
      ).toEqual([])
      cleanup()
    }
  })

  it("says the slip's caption and Bassline's held tonic", () => {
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
    expect(document.querySelector('[data-part="slip"]')?.textContent).toMatch(
      PSEUDO,
    )
    cleanup()

    render(() => (
      <LitChain count={4} sounding={0} reveal={null} ladder="roots" />
    ))

    expect(
      [...chain().querySelectorAll('text')]
        .map((text) => text.textContent ?? '')
        .filter((text) => PSEUDO.test(text)),
    ).toHaveLength(1)
    expect(plainEnglish(chain(), RUNG_NAMES)).toEqual([])
  })
})

describe("the kit's settings words in the pseudo-language", () => {
  it('offers two ways to answer', () => {
    for (const mode of ANSWER_MODES) {
      expect(mode.label, mode.id).toMatch(PSEUDO)
    }
  })

  it('names the click voices and what each sounds like', () => {
    for (const voice of CLICK_VOICES) {
      expect(voice.label, voice.id).toMatch(PSEUDO)
      expect(voice.note, voice.id).toMatch(PSEUDO)
    }
  })

  it("names the glass's stops and says each with its share", () => {
    for (const value of [0.1, 0.3, 0.55, 0.9]) {
      expect(earGlassLabel(value)).toMatch(PSEUDO)
      expect(formatEarGlassValue(value)).toMatch(PSEUDO)
      expect(swept(formatEarGlassValue(value))).toEqual([])
    }
  })

  it('says why there is no percent', () => {
    const { container } = render(() => <RulersNote />)

    const paragraphs = [...container.querySelectorAll('p')]
    expect(paragraphs).toHaveLength(2)
    for (const p of paragraphs) expect(p.textContent).toMatch(PSEUDO)
    expect(plainEnglish(container)).toEqual([])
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

/** The hold's value: a number and its unit, written by code
 *  (reveal-pacing.ts) as numbers are until they are formatted per
 *  language. */
const HOLD_VALUE = '1.5 s'

/** The panel without the room picker (a region of its own), whose words
 *  are Premium's backgrounds' and move with them. */
function withoutPicker(rack: Element): Element {
  const copy = rack.cloneNode(true) as Element
  const picker = copy.querySelectorAll('[role="region"]')
  expect(picker).toHaveLength(1)
  for (const region of picker) region.remove()
  return copy
}

describe("the rack's Room panel in the pseudo-language", () => {
  it('names the panel and every control in it, but the picker and the hold', () => {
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
    expect(rack.querySelector('#ear-rack-title')?.textContent).toMatch(PSEUDO)
    const glassValue = screen
      .getByTestId('ear-room-glass')
      .getAttribute('aria-valuetext')
    expect(glassValue).toMatch(PSEUDO)
    expect(swept(glassValue)).toEqual([])
    expect(plainEnglish(withoutPicker(rack))).toEqual([HOLD_VALUE])
  })
})
