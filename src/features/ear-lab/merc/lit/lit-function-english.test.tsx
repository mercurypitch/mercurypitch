// ============================================================
// The Function instruments' and the Field Book's own words
// ============================================================
//
// The glass orb (Home, Gravity and Home in the Wild), the beam (The Pull) and
// the song's timeline (the Field Book), each in every state: what it says of
// itself to a screen reader, whole, and every caption it draws. The degree,
// the leaning and the reading's step are handed in by the drill, so those are
// pinned with their drills; here is what the drawing puts around them.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it } from 'vitest'
import type { WildBook } from '@/lib/ear/wild'
import { LitBeam } from './LitBeam'
import { LitFieldBook } from './LitFieldBook'
import { LitProbe } from './LitProbe'

afterEach(cleanup)

/** Draw one, and read what it is to a screen reader. */
function nameOf(drawing: () => JSX.Element): string | null {
  cleanup()
  render(drawing)
  return screen.getByRole('img').getAttribute('aria-label')
}

/** Every text drawn on it, in order. */
const captions = (): (string | null)[] =>
  [...document.querySelectorAll('text')].map((text) => text.textContent)

describe('the glass orb', () => {
  const orb = (
    state: Partial<Parameters<typeof LitProbe>[0]> = {},
  ): (() => JSX.Element) => {
    return () => (
      <LitProbe
        cadenceStep={state.cadenceStep ?? 0}
        ringing={state.ringing ?? false}
        listening={false}
        scale={state.scale}
        reveal={state.reveal ?? null}
      />
    )
  }

  it('says which of the cadence, the note and the degree it is on', () => {
    expect(nameOf(orb())).toBe('A glass orb over the scale')
    expect(nameOf(orb({ cadenceStep: 1 }))).toBe(
      "A glass orb, the cadence's chord 1 of 4",
    )
    expect(nameOf(orb({ cadenceStep: 3 }))).toBe(
      "A glass orb, the cadence's chord 3 of 4",
    )
    expect(nameOf(orb({ cadenceStep: 4 }))).toBe('A glass orb over the scale')
    expect(nameOf(orb({ cadenceStep: 4, ringing: true }))).toBe(
      'A glass orb, the note ringing',
    )
    expect(
      nameOf(
        orb({
          reveal: {
            degree: '♭6',
            solfege: 'Le',
            correct: true,
            semitone: 8,
          },
        }),
      ),
    ).toBe('A glass orb over the scale: Le (♭6)')
  })

  it('names the scale by its syllables, home at its foot, and the degree told', () => {
    render(orb({ reveal: { degree: '6', solfege: 'La', correct: true } }))

    expect(captions()).toEqual([
      'I',
      'IV',
      'V',
      'I',
      'La',
      '6',
      'Do',
      'Re',
      'Mi',
      'Fa',
      'Sol',
      'La',
      'Ti',
      'home',
    ])
  })
})

describe('the beam', () => {
  const beam =
    (
      sounding: 0 | 1 | 2,
      reveal: Parameters<typeof LitBeam>[0]['reveal'] = null,
    ): (() => JSX.Element) =>
    () => <LitBeam sounding={sounding} reveal={reveal} />

  it('says which pan sounds, and which note leans harder', () => {
    expect(nameOf(beam(0))).toBe('A beam with two pans, level')
    expect(nameOf(beam(1))).toBe(
      'A beam with two pans, the first note sounding',
    )
    expect(nameOf(beam(2))).toBe(
      'A beam with two pans, the second note sounding',
    )
    expect(
      nameOf(beam(0, { side: 1, pull: 4, word: 'Ti leaning to Do′' })),
    ).toBe('A beam tipped toward the first note: Ti leaning to Do′')
    expect(
      nameOf(
        beam(0, {
          side: 2,
          pull: 3,
          word: 'Fa leaning to Mi',
          rest: 'Mi at rest',
        }),
      ),
    ).toBe('A beam tipped toward the second note: Fa leaning to Mi; Mi at rest')
    expect(
      nameOf(beam(0, { side: 2, pull: 3, word: 'Fa leaning to Mi' })),
    ).toBe('A beam tipped toward the second note: Fa leaning to Mi')
  })

  it('names the two pans', () => {
    render(beam(0))

    expect(captions()).toEqual(['I', 'IV', 'V', 'I', 'First', 'Second'])
  })
})

describe("the song's timeline", () => {
  const BOOK: WildBook = {
    sessionId: 'song',
    key: { tonicPc: 4, mode: 'minor', keyName: 'E' },
    home: [],
    echo: [],
    bassline: [],
  }

  it('says a song is not read yet, with its length once it is known', () => {
    expect(
      nameOf(() => <LitFieldBook pct={null} keyName={null} counts={null} />),
    ).toBe("The song's timeline, not read yet")
    expect(captions()).toEqual([
      'Not read yet',
      'Landings',
      'Phrases',
      'Root motions',
    ])

    cleanup()
    render(() => (
      <LitFieldBook pct={null} keyName={null} counts={null} duration={65} />
    ))
    expect(captions()[0]).toBe('Not read yet · 1:05')
  })

  it('says how far the reading is, and which step it is on', () => {
    expect(
      nameOf(() => (
        <LitFieldBook
          pct={45}
          keyName={null}
          counts={null}
          phase="listening to the vocal"
          duration={252}
        />
      )),
    ).toBe("The song's timeline: reading, 45%")
    expect(captions().slice(0, 2)).toEqual([
      'Reading: listening to the vocal',
      '45%',
    ])
  })

  it('says what the reading found, and of which kind it found none', () => {
    expect(
      nameOf(() => (
        <LitFieldBook
          pct={null}
          keyName="E minor"
          counts={{ home: 1, echo: 6, bassline: 0 }}
          duration={252}
          book={BOOK}
        />
      )),
    ).toBe(
      "The song's timeline: E minor; 1 landings, 6 phrases, 0 root motions",
    )
    expect(captions()).toEqual([
      'Read: E minor · 4:12',
      'Landings',
      '1',
      'Phrases',
      '6',
      'Root motions',
      '0',
      'none found in this song',
      '0:00',
      '1:00',
      '2:00',
      '3:00',
      '4:12',
    ])
  })

  it('says the same without a step, or without a key', () => {
    render(() => <LitFieldBook pct={45} keyName={null} counts={null} />)
    expect(captions()[0]).toBe('Reading: the song')

    cleanup()
    expect(
      nameOf(() => (
        <LitFieldBook
          pct={null}
          keyName={null}
          counts={{ home: 1, echo: 6, bassline: 0 }}
          duration={252}
        />
      )),
    ).toBe("The song's timeline: read; 1 landings, 6 phrases, 0 root motions")
    expect(captions()[0]).toBe('Read: the song · 4:12')
  })
})
