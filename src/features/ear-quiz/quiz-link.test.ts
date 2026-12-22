import { describe, expect, it } from 'vitest'
import { quizLink, theirEar } from './quiz-link'

const EAR = { cents: 12, ms: 18, notes: 6 }
const PUBLIC = {
  hostname: 'mercurypitch.com',
  origin: 'https://mercurypitch.com',
}

describe("a friend's link", () => {
  it('opens the quiz with the ear that made it', () => {
    const link = new URL(quizLink(EAR, PUBLIC))
    expect(link.origin + link.pathname).toBe(
      'https://mercurypitch.com/ear-quiz',
    )
    expect(theirEar(link.search)).toEqual(EAR)
  })

  it('says it came from a share, so friends can be told from search', () => {
    const { searchParams } = new URL(quizLink(EAR, PUBLIC))
    expect(searchParams.get('utm_source')).toBe('ear-quiz')
    expect(searchParams.get('utm_medium')).toBe('share')
  })

  it('is an ordinary start when the page was opened without one', () => {
    expect(theirEar('')).toBeNull()
    expect(theirEar('?ear=nonsense&utm_source=x')).toBeNull()
  })
})
