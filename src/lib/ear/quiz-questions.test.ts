import { describe, expect, it } from 'vitest'
import type { QuizQuestion } from './quiz-questions'
import { choicesOf, makeQuestion, rightChoice, scoreOfSound, } from './quiz-questions'
import type { RoundId } from './quiz-rounds'
import { CLICKS, QUESTIONS } from './quiz-rounds'

const many = <T>(make: () => T): T[] => Array.from({ length: 200 }, make)

/** The right answers of a whole round, each question made as the page makes
 *  it: with the ones before it to look back at. */
function answersOf(round: RoundId, size: number): number[] {
  const asked: QuizQuestion[] = []
  while (asked.length < QUESTIONS[round]) {
    asked.push(makeQuestion(round, size, Math.random, asked))
  }
  return asked.map(rightChoice)
}

/** The same answer `times` times one after another, somewhere in a round. */
const running = (answers: readonly number[], times: number): boolean =>
  answers.some(
    (answer, i) =>
      i + times <= answers.length &&
      answers.slice(i, i + times).every((other) => other === answer),
  )

describe('the right answer', () => {
  it('is never the same three times running in the tunes, and may be twice', () => {
    for (const length of [3, 4, 9]) {
      const rounds = many(() => answersOf('tune', length))
      expect(rounds.filter((answers) => running(answers, 3))).toEqual([])
      expect(rounds.some((answers) => running(answers, 2))).toBe(true)
    }
  })

  it('is left to chance in the tones and the clicks, whose readings count on it', () => {
    for (const [round, size] of [
      ['tones', 12],
      ['clicks', 60],
    ] as const) {
      const rounds = many(() => answersOf(round, size))
      expect(rounds.some((answers) => running(answers, 3))).toBe(true)
    }
  })
})

describe('two tones', () => {
  it('stand exactly the asked gap apart, either one higher', () => {
    const questions = many(() => makeQuestion('tones', 12))
    const firstHigher = questions.filter((q) => rightChoice(q) === 0).length
    expect(firstHigher).toBeGreaterThan(60)
    expect(firstHigher).toBeLessThan(140)
    for (const q of questions) {
      if (q.round !== 'tones') throw new Error('asked for tones')
      const [first, second] = q.midis
      expect(Math.abs(first - second) * 100).toBeCloseTo(12, 6)
      expect(rightChoice(q)).toBe(first > second ? 0 : 1)
    }
  })

  it('never start from the same pitch twice, so the first cannot be learned', () => {
    const starts = new Set(
      many(() => makeQuestion('tones', 12)).map((q) =>
        q.round === 'tones' ? q.midis[0].toFixed(3) : '',
      ),
    )
    expect(starts.size).toBeGreaterThan(150)
  })

  it('sound one after the other, and the answer is due when both are over', () => {
    const { cues, over, clicks } = scoreOfSound(makeQuestion('tones', 12))
    expect(cues.map((cue) => cue.lit)).toEqual([1, 0, 2, 0])
    expect(cues.filter((cue) => cue.note !== undefined)).toHaveLength(2)
    expect(over).toBe(cues[3].at)
    expect(clicks).toEqual([])
  })
})

describe('six clicks', () => {
  it('offer the last four, one of them off by the asked time', () => {
    for (const q of many(() => makeQuestion('clicks', 30))) {
      if (q.round !== 'clicks') throw new Error('asked for clicks')
      expect(choicesOf(q)).toEqual([3, 4, 5, 6])
      expect(choicesOf(q)[rightChoice(q)]).toBe(q.pattern.displacedIndex + 1)
      expect(Math.abs(q.pattern.shiftMs)).toBe(30)
    }
  })

  it('light on the beat and open the pads on time, wherever the off one is, so the eye cannot answer', () => {
    for (const size of [CLICKS.min, 120, CLICKS.max]) {
      const seen = many(() => makeQuestion('clicks', size)).map((q) => {
        const { cues, clicks, over } = scoreOfSound(q)
        // Past the last click, and past its ring.
        expect(over).toBeGreaterThan(Math.max(...clicks) * 1000 + 100)
        return cues.map((cue) => `${cue.lit}@${cue.at}`).join(' ')
      })
      expect(new Set(seen)).toEqual(
        new Set(['1@200 2@700 3@1200 4@1700 5@2200 6@2700 0@3100']),
      )
    }
  })
})

describe('a tune, twice', () => {
  it('plays both times at the asked length and offers every note', () => {
    for (const length of [3, 6, 9]) {
      const q = makeQuestion('tune', length)
      const { cues, over } = scoreOfSound(q)
      const notes = cues.filter((cue) => cue.note !== undefined)
      expect(notes).toHaveLength(length * 2)
      expect(notes.map((cue) => cue.pass)).toEqual([
        ...Array.from({ length }, () => 1),
        ...Array.from({ length }, () => 2),
      ])
      expect(choicesOf(q)).toHaveLength(length)
      expect(over).toBeGreaterThan(notes[notes.length - 1].at)
    }
  })

  it('differs between the two playings only at the right answer', () => {
    for (const q of many(() => makeQuestion('tune', 5))) {
      const midis = scoreOfSound(q).cues.flatMap((cue) => cue.note?.midi ?? [])
      const moved = midis
        .slice(0, 5)
        .flatMap((midi, i) => (midi === midis[i + 5] ? [] : [i]))
      expect(moved).toEqual([rightChoice(q)])
    }
  })

  it('rests between the playings, so the beads start again from the first', () => {
    const { cues } = scoreOfSound(makeQuestion('tune', 3))
    expect(cues.map((cue) => cue.lit)).toEqual([1, 2, 3, 0, 1, 2, 3, 0])
    expect(cues.map((cue) => cue.pass)).toEqual([1, 1, 1, 2, 2, 2, 2, 2])
  })
})
