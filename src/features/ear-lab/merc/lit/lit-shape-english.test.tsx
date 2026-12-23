// ============================================================
// The Shape and Resolution instruments' own words, in English
// ============================================================
//
// The pen (Contour), the dial (Leap), the two strings (Beat Hunt) and the
// upright loupe (Hairline), each in every state: what it says of itself to a
// screen reader, whole, and every caption it draws. The dial is handed an
// interval's name, and the rest is the instrument's: the way the tone went,
// how fast a pair beats, which tone was higher. The numbers are the drill's.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it } from 'vitest'
import { LEAP_BANK } from '@/lib/ear/banks'
import { RoomLoupe } from '../RoomLoupe'
import { LitDial } from './LitDial'
import { LitStrings } from './LitStrings'
import { LitTrace } from './LitTrace'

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

describe("Contour's pen", () => {
  type Trace = Parameters<typeof LitTrace>[0]
  const pen =
    (state: Partial<Trace> = {}): (() => JSX.Element) =>
    () => (
      <LitTrace
        sounding={state.sounding ?? 0}
        armed={state.armed ?? false}
        reveal={state.reveal ?? null}
      />
    )
  const went = (
    direction: 'up' | 'down' | 'same',
    cents?: number,
  ): (() => JSX.Element) => pen({ reveal: { direction, wrong: null, cents } })

  it('says which tone is sounding, and that it waits', () => {
    expect(nameOf(pen())).toBe('A pen trace at rest')
    expect(nameOf(pen({ sounding: 1 }))).toBe(
      'A pen trace, the first tone drawing',
    )
    expect(nameOf(pen({ sounding: 2 }))).toBe(
      'A pen trace, the second tone sounding',
    )
    expect(nameOf(pen({ armed: true }))).toBe(
      'A pen trace waiting at the second tone',
    )
  })

  it('says which way the second tone went, and how far', () => {
    expect(nameOf(went('up', 100))).toBe(
      'A pen trace: the second tone went up, 100 cents',
    )
    expect(nameOf(went('down', 25))).toBe(
      'A pen trace: the second tone went down, 25 cents',
    )
    expect(nameOf(went('same', 100))).toBe(
      'A pen trace: the second tone was the same',
    )
    expect(nameOf(went('up'))).toBe('A pen trace: the second tone went up')
    expect(nameOf(went('down'))).toBe('A pen trace: the second tone went down')
    expect(nameOf(went('same'))).toBe(
      'A pen trace: the second tone was the same',
    )
  })

  it('names the two tones, then writes the way and the gap', () => {
    const drawn = (drawing: () => JSX.Element): (string | null)[] => {
      nameOf(drawing)
      return captions()
    }
    const tones = ['first tone', 'the second tone: your call']

    expect(drawn(pen())).toEqual(tones)
    expect(drawn(pen({ armed: true }))).toEqual(tones)
    expect(drawn(went('up', 400))).toEqual([...tones, 'Up · 400¢'])
    expect(drawn(went('down', 50))).toEqual([...tones, 'Down · 50¢'])
    expect(drawn(went('same', 50))).toEqual([...tones, 'The same'])
    expect(drawn(went('up'))).toEqual([...tones, 'Up'])
    expect(drawn(went('down'))).toEqual([...tones, 'Down'])
  })
})

describe("Leap's dial", () => {
  type Dial = Parameters<typeof LitDial>[0]
  const dial =
    (state: Partial<Dial> = {}): (() => JSX.Element) =>
    () => (
      <LitDial
        sounding={state.sounding ?? 0}
        hunting={state.hunting ?? false}
        reveal={state.reveal ?? null}
      />
    )
  const told = (semitones: number, name: string): (() => JSX.Element) =>
    dial({ reveal: { semitones, name, wrongSemitones: null } })

  it('says which note is sounding, and that the needle hunts', () => {
    expect(nameOf(dial())).toBe('An arc of twelve semitones at rest')
    expect(nameOf(dial({ sounding: 1 }))).toBe(
      'An arc of twelve semitones, note 1 sounding',
    )
    expect(nameOf(dial({ sounding: 2 }))).toBe(
      'An arc of twelve semitones, note 2 sounding',
    )
    expect(nameOf(dial({ hunting: true }))).toBe(
      'An arc of twelve semitones, the needle hunting',
    )
    expect(captions()).toEqual(['root', 'octave'])
  })

  it('names the interval, and says how many semitones it has', () => {
    expect(nameOf(told(7, 'Perfect 5th'))).toBe(
      'An arc of twelve semitones: Perfect 5th, 7 semitones',
    )
    expect(captions()).toEqual(['root', 'octave', 'Perfect 5th', '7 semitones'])
    // Drawn as one, and heard by a screen reader as "1 semitones" today.
    expect(nameOf(told(1, 'Minor 2nd'))).toBe(
      'An arc of twelve semitones: Minor 2nd, 1 semitone',
    )
    expect(captions()).toEqual(['root', 'octave', 'Minor 2nd', '1 semitone'])
    expect(nameOf(told(12, 'Octave'))).toBe(
      'An arc of twelve semitones: Octave, 12 semitones',
    )
    expect(captions().at(-1)).toBe('12 semitones')
  })

  it('spans as many semitones as its words say, the widest of the twelve', () => {
    const spans = LEAP_BANK.map((item) => item.payload[0])

    expect(Math.max(...spans)).toBe(12)
    expect(Math.min(...spans)).toBe(1)
  })
})

describe("Beat Hunt's strings", () => {
  type Strings = Parameters<typeof LitStrings>[0]
  const strings =
    (state: Partial<Strings> = {}): (() => JSX.Element) =>
    () => (
      <LitStrings
        sounding={state.sounding ?? 0}
        reveal={state.reveal ?? null}
      />
    )
  const beating = (pair: 1 | 2, rateHz: number): (() => JSX.Element) =>
    strings({ reveal: { pair, rateHz } })

  it('says which pair is sounding, and numbers them', () => {
    expect(nameOf(strings())).toBe('Two strings of light at rest')
    expect(nameOf(strings({ sounding: 1 }))).toBe(
      'Two strings of light, the first pair sounding',
    )
    expect(nameOf(strings({ sounding: 2 }))).toBe(
      'Two strings of light, the second pair sounding',
    )
    expect(captions()).toEqual(['Pair 1', 'Pair 2'])
  })

  it.each([
    [12.4, '12 beats a second'],
    [9.96, '10 beats a second'],
    [5.62, '5.6 beats a second'],
    [1.04, '1 beat a second'],
    [0.95, '1 beat a second'],
    [0.94, 'a beat every 1.1 s'],
    [0.25, 'a beat every 4 s'],
    [0, 'no beating'],
  ])('says how fast a pair beats, %d times a second', (rateHz, rate) => {
    expect(nameOf(beating(1, rateHz))).toBe(
      `Two strings of light: the first pair was beating, ${rate}`,
    )
    expect(captions()).toEqual([
      'Pair 1',
      `Beating · ${rate}`,
      'Pair 2',
      'In tune',
    ])
    expect(nameOf(beating(2, rateHz))).toBe(
      `Two strings of light: the second pair was beating, ${rate}`,
    )
    expect(captions()).toEqual([
      'Pair 1',
      'In tune',
      'Pair 2',
      `Beating · ${rate}`,
    ])
  })
})

describe("Hairline's loupe", () => {
  type Loupe = Parameters<typeof RoomLoupe>[0]
  const loupe =
    (gap: number, reveal: Loupe['reveal'] = null): (() => JSX.Element) =>
    () => <RoomLoupe gap={gap} sounding={0} reveal={reveal} />
  /** The ends of the scale beside the glass, and its middle. */
  const scale = ['+50¢', '0', '−50¢']

  it('says how far apart the two hairlines stand', () => {
    expect(nameOf(loupe(50))).toBe(
      'An upright scale under a loupe: two hairlines 50.0¢ apart',
    )
    expect(captions()).toEqual([...scale, '50.0¢', '1', '2'])
  })

  it.each([
    [200, 1, '1 time'],
    [50, 1, '1 time'],
    [12.5, 4, '4 times'],
    [4.96, 10, '10 times'],
    [0.5, 12, '12 times'],
  ])(
    'names the higher tone at a gap of %d cents, and how far the glass magnifies',
    (gap, times, magnified) => {
      const written = `${gap.toFixed(1)}¢`

      expect(nameOf(loupe(gap, 'first'))).toBe(
        `An upright scale under a loupe: two hairlines ${written} apart, magnified ${magnified}, the first tone higher`,
      )
      expect(captions()).toEqual([
        ...scale,
        written,
        'The first, higher',
        `×${times}`,
        '1',
        '2',
      ])
      expect(nameOf(loupe(gap, 'second'))).toBe(
        `An upright scale under a loupe: two hairlines ${written} apart, magnified ${magnified}, the second tone higher`,
      )
      expect(captions()[4]).toBe('The second, higher')
    },
  )
})
