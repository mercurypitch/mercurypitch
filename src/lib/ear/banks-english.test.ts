// The item banks in English, word for word: every item's label and name, by
// id. The English diff compares the words a change holds, not where each
// one is read, so a minor third named "Major 3rd" would pass it. It would
// not pass these.

import { describe, expect, it } from 'vitest'
import type { EarBankItem } from './banks'
import { CHART_BANK, CONTOUR_BANK, ECHO_BANK, LEAP_BANK, PULSE_BANK, STACK_BANK, } from './banks'

const words = (bank: readonly EarBankItem[]): string[][] =>
  bank.map((item) => [item.itemId, item.label, item.name])

/** Pulse's patterns, which the Chart shows written: id, label, name. */
const PATTERNS: ReadonlyArray<readonly [string, string, string]> = [
  ['q3', '3 quarters', 'Three quarters'],
  ['q4', '4 quarters', 'Four quarters'],
  ['q-rest', 'rest on 2', 'A rest on two'],
  ['e-and', 'and of 2', 'The and of two'],
  ['e-one', 'eighths on 1', 'Eighths on one'],
  ['e-off', 'off the beat', 'Off the beat'],
  ['e-run', 'eighth run', 'An eighth run'],
  ['t-one', 'triplet on 1', 'A triplet on one'],
  ['t-two', 'triplet on 2', 'A triplet on two'],
  ['s-one', '16ths on 1', 'Sixteenths on one'],
  ['s-gallop', 'gallop', 'A gallop'],
  ['s-mixed', 'mixed', 'Mixed subdivisions'],
  ['e-across', '2 bars · and', 'Over the barline'],
  ['t-air', '2 bars · triplet', 'A triplet with air'],
  ['s-air', '2 bars · 16ths', 'Sixteenths with air'],
]

describe('the item banks, in English', () => {
  it("name Leap's intervals", () => {
    expect(words(LEAP_BANK)).toEqual([
      ['leap:m2', 'm2', 'Minor 2nd'],
      ['leap:M2', 'M2', 'Major 2nd'],
      ['leap:m3', 'm3', 'Minor 3rd'],
      ['leap:M3', 'M3', 'Major 3rd'],
      ['leap:P4', 'P4', 'Perfect 4th'],
      ['leap:TT', 'TT', 'Tritone'],
      ['leap:P5', 'P5', 'Perfect 5th'],
      ['leap:m6', 'm6', 'Minor 6th'],
      ['leap:M6', 'M6', 'Major 6th'],
      ['leap:m7', 'm7', 'Minor 7th'],
      ['leap:M7', 'M7', 'Major 7th'],
      ['leap:P8', 'P8', 'Octave'],
    ])
  })

  it("name Stack's chords", () => {
    expect(words(STACK_BANK)).toEqual([
      ['stack:maj', 'Maj', 'Major'],
      ['stack:min', 'Min', 'Minor'],
      ['stack:dim', 'Dim', 'Diminished'],
      ['stack:aug', 'Aug', 'Augmented'],
      ['stack:sus4', 'Sus4', 'Suspended 4th'],
      ['stack:dom7', '7', 'Dominant 7th'],
    ])
  })

  it("name Contour's gaps", () => {
    expect(words(CONTOUR_BANK)).toEqual([
      ['contour:400', '400¢', 'Wide leaps'],
      ['contour:200', '200¢', 'Whole steps'],
      ['contour:100', '100¢', 'Half steps'],
      ['contour:50', '50¢', 'Quarter tones'],
      ['contour:25', '25¢', 'Hairline gaps'],
    ])
  })

  it("name Pulse's patterns, and the Chart's the same under its own ids", () => {
    const under = (prefix: string): string[][] =>
      PATTERNS.map(([id, label, name]) => [`${prefix}${id}`, label, name])
    expect(words(PULSE_BANK)).toEqual(under('p-'))
    expect(words(CHART_BANK)).toEqual(under('c-'))
  })

  it("name Echo's phrases by their shape, and in solfege", () => {
    expect(words(ECHO_BANK)).toEqual([
      ['e-steps-up', '3 · steps', 'Do Re Mi'],
      ['e-triad-up', '3 · triad', 'Do Mi Sol'],
      ['e-steps-down', '3 · steps down', 'Mi Re Do'],
      ['e-turn', '4 · turn', 'Do Re Mi Do'],
      ['e-scale-down', '5 · scale down', 'Sol Fa Mi Re Do'],
      ['e-walk-up', '4 · walk up', 'Mi Fa Sol La'],
      ['e-fifth-turn', '4 · fifth', 'Do Sol La Sol'],
      ['e-arch', '5 · arch', 'Do Mi Sol Mi Do'],
      ['e-lead-home', '4 · to home', 'Sol La Ti Do′'],
      ['e-leap-seven', '4 · leaps', 'Do Fa Ti Do′'],
      ['e-fall', '5 · fall', 'La Fa Re Mi Do'],
      ['e-sixth', '6 · sixth', 'Do Mi La Do′ Sol Mi'],
      ['e-cascade', '6 · cascade', 'Do′ Sol Re Sol Mi Do'],
      ['e-wide', '6 · wide', 'Do La Re Do′ Fa Do'],
    ])
  })

  it("keep each Chart item's seed and payload with its pattern", () => {
    expect(CHART_BANK.map((item) => [item.seed, item.payload])).toEqual(
      PULSE_BANK.map((item) => [item.seed, item.payload]),
    )
  })
})
