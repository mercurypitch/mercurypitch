// ============================================================
// The words a lesson's set says, held to their English
// ============================================================
//
// A drill narrowed to a lesson's set says what the set asks, in a sentence
// whose two counts are words ("four of the twelve"), lists its answers
// with "and" or "or", and says the drill's own rating is left alone. These
// are the lines the drills draw for every count a set can reach: Leap's
// and Gravity's twelve, Stack's six and Subdivide's five metres, each
// asked two at a time up to all but one (all five of the metres, from
// fewer than all ten bars).

import { describe, expect, it } from 'vitest'
import { listWords, subsetLine, subsetRatingLine } from './subsets'

const WORDS = [
  'no',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
]

/** `count` sample answers, as a set names them. */
const answers = (count: number): string[] =>
  Array.from({ length: count }, (_, i) => `a${i + 1}`)

/** The sample answers listed as the line lists them. */
const listed = (count: number): string =>
  count === 2 ? 'a1 and a2' : `${answers(count - 1).join(', ')} and a${count}`

describe('the words a set says', () => {
  it.each([2, 3, 4, 5, 6, 7, 8, 9, 10, 11])(
    'says %i of the twelve in words',
    (count) => {
      expect(subsetLine(answers(count), 12)).toBe(
        `Only ${listed(count)} this time, ${WORDS[count]} of the twelve.`,
      )
    },
  )

  it.each([2, 3, 4, 5])('says %i of the six in words', (count) => {
    expect(subsetLine(answers(count), 6)).toBe(
      `Only ${listed(count)} this time, ${WORDS[count]} of the six.`,
    )
  })

  it.each([2, 3, 4, 5])('says %i of the five metres in words', (count) => {
    expect(subsetLine(answers(count), 5, 'metres')).toBe(
      `Only ${listed(count)} this time, ${WORDS[count]} of the five metres.`,
    )
  })

  it('writes a count past fifteen in digits, with or without its noun', () => {
    expect(subsetLine(answers(16), 20)).toBe(
      `Only ${listed(16)} this time, 16 of the 20.`,
    )
    expect(subsetLine(answers(16), 20, 'metres')).toBe(
      `Only ${listed(16)} this time, 16 of the 20 metres.`,
    )
  })

  it("says the lessons' own sets as the bench shows them", () => {
    expect(subsetLine(['P4', 'TT', 'P5', 'P8'], 12)).toBe(
      'Only P4, TT, P5 and P8 this time, four of the twelve.',
    )
    expect(subsetLine(['♭7 (Te)', '7 (Ti)'], 12)).toBe(
      'Only ♭7 (Te) and 7 (Ti) this time, two of the twelve.',
    )
    expect(subsetLine(['major', 'minor'], 6)).toBe(
      'Only major and minor this time, two of the six.',
    )
    expect(subsetLine(['3/4', '6/8'], 5, 'metres')).toBe(
      'Only 3/4 and 6/8 this time, two of the five metres.',
    )
  })

  it('lists with "and", or with "or" where it is asked for', () => {
    expect(listWords(['P4'])).toBe('P4')
    expect(listWords(['P4', 'P5'])).toBe('P4 and P5')
    expect(listWords(['P4', 'TT', 'P5', 'P8'])).toBe('P4, TT, P5 and P8')
    expect(listWords(['triplets', 'sixteenths'], 'or')).toBe(
      'triplets or sixteenths',
    )
    expect(listWords(['Te', 'Ti', 'Do'], 'or')).toBe('Te, Ti or Do')
  })

  it("says the drill's own rating is left alone, by the drill's name", () => {
    expect(subsetRatingLine('Leap')).toBe(
      'Rated on their own: your Leap rating stays as it is.',
    )
    expect(subsetRatingLine('Subdivide')).toBe(
      'Rated on their own: your Subdivide rating stays as it is.',
    )
  })
})
