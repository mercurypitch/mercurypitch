import { beforeEach, describe, expect, it, vi } from 'vitest'
import { closeQuizOffer, markQuizPlayed, QUIZ_OFFER_KEY, quizOffered, resetQuizOffer, takeQuizOfferAfterRun, } from './quiz-offer'

/** The app opened again, on what the device kept. */
async function reopened() {
  vi.resetModules()
  return import('./quiz-offer')
}

beforeEach(() => resetQuizOffer())

describe('who is offered the Ear Quiz', () => {
  it('is somebody who has neither played it nor closed the offer', async () => {
    localStorage.clear()

    expect((await reopened()).quizOffered()).toBe(true)
  })

  it.each([
    ['closed', closeQuizOffer],
    ['played', markQuizPlayed],
  ])('is nobody once it was %s, on later visits too', async (word, act) => {
    act()

    expect(quizOffered()).toBe(false)
    expect(localStorage.getItem(QUIZ_OFFER_KEY)).toBe(word)
    expect((await reopened()).quizOffered()).toBe(false)
  })

  it('gets the one after an exercise once, and keeps the others', async () => {
    expect(takeQuizOfferAfterRun()).toBe(true)
    expect(takeQuizOfferAfterRun()).toBe(false)

    const later = await reopened()
    expect(later.takeQuizOfferAfterRun()).toBe(false)
    expect(later.quizOffered()).toBe(true)
  })

  it('gets none after an exercise once the offer is closed', () => {
    closeQuizOffer()

    expect(takeQuizOfferAfterRun()).toBe(false)
    expect(localStorage.getItem(QUIZ_OFFER_KEY)).toBe('closed')
  })

  it.each([
    ['closed', 'closeQuizOffer'],
    ['played', 'markQuizPlayed'],
  ] as const)(
    'is nobody in a tab that has not heard it was %s in another',
    async (word, act) => {
      // The app is open here, and the quiz or the app in a tab beside it.
      const beside = await reopened()
      beside[act]()
      expect(quizOffered()).toBe(true)

      // A run ends here before the browser has told this tab.
      expect(takeQuizOfferAfterRun()).toBe(false)
      expect(quizOffered()).toBe(false)
      expect(localStorage.getItem(QUIZ_OFFER_KEY)).toBe(word)
    },
  )

  it.each([
    [
      'the browser says another tab kept it',
      () => new StorageEvent('storage', { key: QUIZ_OFFER_KEY }),
    ],
    ['Back brings the page as it was left', () => new Event('pageshow')],
  ])('ends in an open page when %s', (_, event) => {
    localStorage.setItem(QUIZ_OFFER_KEY, 'played')
    expect(quizOffered()).toBe(true)

    window.dispatchEvent(event())

    expect(quizOffered()).toBe(false)
  })

  it('keeps that the quiz was played when the offer is closed after it', () => {
    markQuizPlayed()
    closeQuizOffer()

    expect(localStorage.getItem(QUIZ_OFFER_KEY)).toBe('played')
  })

  it('stays closed for the visit where the browser keeps nothing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('refused', 'QuotaExceededError')
    })
    closeQuizOffer()
    vi.restoreAllMocks()
    // The older word it still holds does not bring the offer back.
    window.dispatchEvent(new Event('pageshow'))

    expect(quizOffered()).toBe(false)
  })

  it('reads a word it does not know as an offer still open', async () => {
    localStorage.setItem(QUIZ_OFFER_KEY, 'something else')

    expect((await reopened()).quizOffered()).toBe(true)
  })
})
