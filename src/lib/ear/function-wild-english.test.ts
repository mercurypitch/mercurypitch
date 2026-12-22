// The Pull's leanings, the Field Book's keys and names, and the words the
// player's record keeps, in English, word for word. The drills show most of
// them inside sentences of their own, which are pinned with the drills; here
// is each by itself, so that one cannot take another's place.

import { describe, expect, it } from 'vitest'
import { solfegeOf } from './phrase'
import { leaningWord, PULL_BANK } from './tendency'
import { keyLabel, numeralOf, solfegeOfPhrase, WILD_DRILLS, wildBankItem, } from './wild'

describe('The Pull, in English', () => {
  it('says where each degree leans, or that it rests', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map((d) => leaningWord(d))).toEqual([
      'Do at rest',
      'Re leaning to Do',
      'Mi at rest',
      'Fa leaning to Mi',
      'Sol at rest',
      'La leaning to Sol',
      'Ti leaning to Do′',
    ])
  })

  it('names its pairs', () => {
    expect(PULL_BANK.map((item) => [item.label, item.name])).toEqual([
      ['7 vs 1', 'Ti against Do'],
      ['7 vs 3', 'Ti against Mi'],
      ['7 vs 5', 'Ti against Sol'],
      ['4 vs 1', 'Fa against Do'],
      ['4 vs 3', 'Fa against Mi'],
      ['4 vs 5', 'Fa against Sol'],
      ['6 vs 1', 'La against Do'],
      ['6 vs 3', 'La against Mi'],
      ['6 vs 5', 'La against Sol'],
      ['2 vs 1', 'Re against Do'],
      ['2 vs 3', 'Re against Mi'],
      ['2 vs 5', 'Re against Sol'],
      ['7 vs 6', 'Ti against La'],
      ['7 vs 2', 'Ti against Re'],
      ['4 vs 6', 'Fa against La'],
      ['4 vs 2', 'Fa against Re'],
    ])
  })
})

describe('the Field Book, in English', () => {
  it("names a song's key, major or minor", () => {
    expect(keyLabel({ tonicPc: 6, mode: 'major', keyName: 'F#' })).toBe(
      'F# major',
    )
    expect(keyLabel({ tonicPc: 9, mode: 'minor', keyName: 'A' })).toBe(
      'A minor',
    )
  })

  it('names its three drills', () => {
    expect(
      Object.values(WILD_DRILLS).map((drill) => [
        drill.id,
        drill.name,
        drill.faculty,
      ]),
    ).toEqual([
      ['wild-home', 'Home in the Wild', 'wild'],
      ['wild-echo', 'Echo in the Wild', 'wild'],
      ['wild-bassline', 'Bassline in the Wild', 'wild'],
    ])
  })

  it("names a song's items in its key", () => {
    const phrase = {
      kind: 'echo' as const,
      itemId: 'phrase',
      startS: 0,
      endS: 1,
      degrees: [1, 3, 7],
      midis: [60, 64, 71],
      onsetsS: [0, 0.3, 0.6],
    }
    const motion = {
      kind: 'bassline' as const,
      itemId: 'motion',
      startS: 0,
      endS: 1,
      fromDegree: 1,
      toDegree: 6,
      switchS: 0.5,
    }
    const landing = {
      kind: 'home' as const,
      itemId: 'landing',
      startS: 0,
      endS: 1,
      degree: 3,
      midi: 64,
    }
    const named = (mode: 'major' | 'minor'): string[][] =>
      [landing, phrase, motion].map((item) => {
        const { label, name } = wildBankItem(item, mode)
        return [label, name]
      })

    expect(named('major')).toEqual([
      ['3', 'Mi'],
      ['1 3 7', 'Do Mi Ti'],
      ['I-vi', 'I to vi'],
    ])
    expect(named('minor')).toEqual([
      ['3', 'Me'],
      ['1 3 7', 'Do Me Te'],
      ['i-VI', 'i to VI'],
    ])
    expect([1, 2, 3, 4, 5, 6, 7].map((d) => numeralOf(d, 'major'))).toEqual([
      'I',
      'ii',
      'iii',
      'IV',
      'V',
      'vi',
      'vii°',
    ])
    expect([1, 2, 3, 4, 5, 6, 7].map((d) => numeralOf(d, 'minor'))).toEqual([
      'i',
      'ii°',
      'III',
      'iv',
      'v',
      'VI',
      'VII',
    ])
  })
})

describe('what the record keeps of a missed phrase', () => {
  it('is its syllables, in the key it was asked in', () => {
    const phrase = [1, 2, 3, 4, 5, 6, 7]

    expect(solfegeOf([...phrase, 8])).toBe('Do Re Mi Fa Sol La Ti Do′')
    expect(solfegeOfPhrase(phrase, 'major')).toBe('Do Re Mi Fa Sol La Ti')
    expect(solfegeOfPhrase(phrase, 'minor')).toBe('Do Re Me Fa Sol Le Te')
  })
})
