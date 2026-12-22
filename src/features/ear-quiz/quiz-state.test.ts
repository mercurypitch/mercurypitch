import { describe, expect, it } from 'vitest'
import { QUESTIONS, TUNE } from '@/lib/ear/quiz-rounds'
import { answerQuiz, bandOf, nextSize, quizEar, startQuiz, streakOf, } from './quiz-state'

/** The quiz after one round of these answers. */
const after = (
  round: 'tones' | 'clicks' | 'tune',
  answers: readonly boolean[],
) =>
  answers.reduce((quiz, right) => answerQuiz(quiz, round, right), startQuiz())

const all = (right: boolean, count: number): boolean[] =>
  Array.from({ length: count }, () => right)

describe('the quiz so far', () => {
  it('opens each round easy: a semitone, a plain stumble, four notes', () => {
    const quiz = startQuiz()
    expect(nextSize(quiz, 'tones')).toBe(100)
    expect(nextSize(quiz, 'clicks')).toBe(120)
    expect(nextSize(quiz, 'tune')).toBe(4)
  })

  it('leaves the other rounds alone when one is answered', () => {
    const quiz = after('tones', [true, true])
    expect(nextSize(quiz, 'clicks')).toBe(120)
    expect(quiz.marks).toEqual({ tones: [true, true], clicks: [], tune: [] })
  })

  it('makes the tune a note longer after a catch and shorter after a miss', () => {
    expect(nextSize(after('tune', [true]), 'tune')).toBe(5)
    expect(nextSize(after('tune', [true, false]), 'tune')).toBe(4)
    expect(nextSize(after('tune', all(false, 6)), 'tune')).toBe(TUNE.min)
    expect(nextSize(after('tune', all(true, 12)), 'tune')).toBe(TUNE.max)
  })

  it('reads the longest tune caught, not the last one', () => {
    expect(quizEar(after('tune', [true, true, false, false])).notes).toBe(5)
    expect(quizEar(after('tune', all(true, QUESTIONS.tune))).notes).toBe(9)
  })

  it('says so when no tune was caught, one under the shortest asked', () => {
    expect(quizEar(after('tune', all(false, 6))).notes).toBe(TUNE.min - 1)
  })

  it('reads a finer ear for more right answers', () => {
    const sharp = quizEar(after('tones', all(true, 12)))
    const rough = quizEar(
      after(
        'tones',
        all(true, 12).map((_, i) => i % 2 === 0),
      ),
    )
    expect(sharp.cents).toBeLessThan(rough.cents)
  })

  it('gives the tones and the clicks a band around the reading, and the tune none', () => {
    const answers = [true, true, false, true, true, false]
    const tones = after('tones', answers)
    const clicks = after('clicks', answers)
    for (const [value, band] of [
      [quizEar(tones).cents, bandOf(tones, 'tones')],
      [quizEar(clicks).ms, bandOf(clicks, 'clicks')],
    ] as const) {
      expect(band?.low).toBeLessThan(value)
      expect(band?.high).toBeGreaterThan(value)
    }
    expect(bandOf(tones, 'tune')).toBeNull()
  })

  it('counts the run of right answers that is still going', () => {
    expect(streakOf(after('clicks', [true, false, true, true]), 'clicks')).toBe(
      2,
    )
    expect(streakOf(after('clicks', [true, false]), 'clicks')).toBe(0)
  })
})
