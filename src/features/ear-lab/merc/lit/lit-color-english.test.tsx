// ============================================================
// The Color station's instruments' own words, in English
// ============================================================
//
// The desk's strips (Color, Weight and Critique), the chord's discs (Stack)
// and the chord orbs (Cadence, and Bassline in the Wild), each in every state:
// what it says of itself to a screen reader, whole, and every caption it
// draws. The bands, the faults, the chords and the progressions are handed in
// by the drill, so those are pinned with their drills; here is what the
// drawing puts around them. The marks on a rule, a chord's tones ("♭3") and
// its numerals ("vi") are data.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it } from 'vitest'
import { LitDesk } from './LitDesk'
import { LitDiscs } from './LitDiscs'
import { LitOrbs } from './LitOrbs'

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

describe("the desk's strips", () => {
  type Desk = Parameters<typeof LitDesk>[0]
  const BANDS = ['125 Hz', '250 Hz', '500 Hz', '1 kHz', '2 kHz', '4 kHz']
  const TWO = ['The first', 'The second']
  const desk =
    (labels: readonly string[], state: Partial<Desk> = {}) =>
    (): JSX.Element => (
      <LitDesk
        labels={labels}
        playing={state.playing ?? false}
        highlight={state.highlight ?? 0}
        reveal={state.reveal ?? null}
      />
    )

  it('says how many strips it has, and that the mix plays', () => {
    expect(nameOf(desk(BANDS))).toBe("The desk's 6 strips at rest")
    expect(captions()).toEqual(['EQ', ...BANDS])
    expect(nameOf(desk(BANDS, { playing: true }))).toBe(
      "The desk's 6 strips, the mix playing",
    )
    expect(nameOf(desk(TWO))).toBe("The desk's 2 strips at rest")
    expect(captions()).toEqual(['EQ', ...TWO])
  })

  it('says which of two renders plays', () => {
    // A pad's name opens upper case and has its own article.
    expect(nameOf(desk(TWO, { playing: true, highlight: 1 }))).toBe(
      "The desk's 2 strips, the The first playing",
    )
    expect(nameOf(desk(TWO, { playing: true, highlight: 2 }))).toBe(
      "The desk's 2 strips, the The second playing",
    )
  })

  it('names the answer over its strip, and says it', () => {
    expect(
      nameOf(desk(TWO, { reveal: { index: 1, name: 'The second' } })),
    ).toBe("The desk's 2 strips: The second")
    expect(captions()).toEqual(['EQ', ...TWO, 'The second'])
  })

  it('writes a boost over its band, and says the band before it', () => {
    expect(
      nameOf(
        desk(BANDS, {
          reveal: {
            index: 3,
            name: '1 kHz (upper-mid)',
            lift: '+6.0 dB · upper-mid',
          },
        }),
      ),
    ).toBe("The desk's 6 strips: 1 kHz (upper-mid), +6.0 dB · upper-mid")
    expect(captions()).toEqual(['EQ', ...BANDS, '+6.0 dB · upper-mid'])
  })
})

describe("the chord's discs", () => {
  type Discs = Parameters<typeof LitDiscs>[0]
  const discs =
    (state: Partial<Discs> = {}) =>
    (): JSX.Element => (
      <LitDiscs
        sounding={state.sounding ?? false}
        reveal={state.reveal ?? null}
      />
    )
  const RULE = ['0', '12', 'semitones']

  it('says that the chord sounds, and marks the rule it stands on', () => {
    expect(nameOf(discs())).toBe('A stack of discs at rest')
    expect(captions()).toEqual(RULE)
    expect(nameOf(discs({ sounding: true }))).toBe(
      'A stack of discs, the chord sounding',
    )
    expect(captions()).toEqual(RULE)
  })

  it.each([
    ['Major', [4, 7], ['root', '3', '5'], ['M3', 'm3']],
    ['Minor', [3, 7], ['root', '♭3', '5'], ['m3', 'M3']],
    ['Diminished', [3, 6], ['root', '♭3', '♭5'], ['m3', 'm3']],
    ['Augmented', [4, 8], ['root', '3', '♯5'], ['M3', 'M3']],
    ['Suspended 4th', [5, 7], ['root', '4', '5'], ['P4', 'M2']],
    ['Dominant 7th', [4, 7, 10], ['root', '3', '5', '♭7'], ['M3', 'm3', 'm3']],
  ])(
    'names a chord by its quality, its tones and the gaps between them: %s',
    (name, intervals, tones, gaps) => {
      expect(nameOf(discs({ reveal: { intervals, name } }))).toBe(
        `A stack of ${tones.length} discs: ${name}`,
      )
      expect(captions()).toEqual([...RULE, ...tones, ...gaps, name])
    },
  )
})

describe('the chord orbs', () => {
  type Orbs = Parameters<typeof LitOrbs>[0]
  const orbs =
    (count: number, state: Partial<Orbs> = {}) =>
    (): JSX.Element => (
      <LitOrbs
        count={count}
        sounding={state.sounding ?? 0}
        reveal={state.reveal ?? null}
      />
    )

  it('says how many chords there are, and which one sounds', () => {
    for (const count of [2, 3, 4]) {
      expect(nameOf(orbs(count))).toBe(`${count} chord orbs at rest`)
      for (let chord = 1; chord <= count; chord++) {
        expect(nameOf(orbs(count, { sounding: chord }))).toBe(
          `${count} chord orbs, chord ${chord} sounding`,
        )
      }
      expect(captions()).toEqual([])
    }
  })

  it('names the progression, and each chord by its numeral', () => {
    expect(
      nameOf(orbs(4, { reveal: { degrees: [1, 5, 6, 4], name: 'I-V-vi-IV' } })),
    ).toBe('4 chord orbs lifted to their roots: I-V-vi-IV')
    expect(captions()).toEqual(['I', 'V', 'vi', 'IV', 'I-V-vi-IV'])

    expect(
      nameOf(orbs(4, { reveal: { degrees: [2, 5, 1], name: 'ii-V-I' } })),
    ).toBe('3 chord orbs lifted to their roots: ii-V-I')
    expect(captions()).toEqual(['ii', 'V', 'I', 'ii-V-I'])

    // Two chords of a song in a minor key, as Bassline in the Wild has them.
    expect(
      nameOf(
        orbs(2, {
          reveal: {
            degrees: [2, 1],
            name: 'ii° to i',
            numerals: ['ii°', 'i'],
          },
        }),
      ),
    ).toBe('2 chord orbs lifted to their roots: ii° to i')
    expect(captions()).toEqual(['ii°', 'i', 'ii° to i'])
  })
})
