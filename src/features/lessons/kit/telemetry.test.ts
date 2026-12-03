// ============================================================
// Lesson telemetry tests — what one answer sends, and when it sends nothing
// ============================================================

import type { Mock } from 'vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AnswerSent } from './telemetry'
import { lessonConsent, sendLessonAnswer, sendLessonView } from './telemetry'

const CONSENT_KEY = 'mp.consent.v1'

/** Lesson 1's question 4, answered right, asked on Lesson 2's page. */
const ANSWER: AnswerSent = { id: 'l01-q4', correct: true, k: 3, visit: 2 }

let fetchMock: Mock<typeof fetch>

/** The page as the site worker serves it: its state tag in the head. */
function stateTag(): void {
  const tag = document.createElement('script')
  tag.type = 'application/json'
  tag.id = 'lesson-state'
  tag.textContent = '{"version":1,"updatedAt":null,"lessons":{},"drafts":false}'
  document.head.append(tag)
}

const consentRecord = (status: string, implicit = false): void =>
  localStorage.setItem(
    CONSENT_KEY,
    JSON.stringify({ status, at: 1_760_000_000_000, implicit }),
  )

/** The reader's clock, as Intl reports it to the page. */
function zone(timeZone: string): void {
  vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(
    () =>
      ({
        resolvedOptions: () => ({ timeZone }),
      }) as unknown as Intl.DateTimeFormat,
  )
}

/** The one request's body, parsed. */
function sentBody(): Record<string, unknown> {
  expect(fetchMock).toHaveBeenCalledTimes(1)
  const init = fetchMock.mock.calls[0][1]
  return JSON.parse(String(init?.body)) as Record<string, unknown>
}

beforeEach(() => {
  localStorage.clear()
  vi.stubEnv('VITE_API_BASE_URL', 'https://api.test')
  window.history.replaceState(null, '', '/learn/02')
  stateTag()
  // A clock outside the consent regions, unless a test says otherwise.
  zone('America/New_York')
  fetchMock = vi.fn<typeof fetch>(
    async () => new Response(null, { status: 201 }),
  )
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  document.getElementById('lesson-state')?.remove()
  window.history.replaceState(null, '', '/')
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('sendLessonAnswer', () => {
  it("posts the lesson pages' one client id, the event and its seven numbers, and no source", () => {
    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    const body = sentBody()
    expect(Object.keys(body)).toEqual(['clientId', 'event', 'metrics'])
    expect(body).toEqual({
      clientId: 'lesson-anonymous',
      event: 'lesson_answer',
      metrics: {
        page: 2,
        qLesson: 1,
        q: 4,
        firstTry: 1,
        k: 3,
        visit: 2,
        consent: 2,
      },
    })
  })

  it('sends a wrong first answer as firstTry 0', () => {
    // Act
    sendLessonAnswer({ ...ANSWER, correct: false })

    // Assert
    expect(sentBody().metrics).toMatchObject({ firstTry: 0 })
  })

  it('sends a third or later visit as 3, and the first two as they are', () => {
    // Act
    for (const visit of [1, 2, 3, 4, 17]) sendLessonAnswer({ ...ANSWER, visit })

    // Assert
    const visits = fetchMock.mock.calls.map(
      ([, init]) =>
        (JSON.parse(String(init?.body)) as { metrics: { visit: number } })
          .metrics.visit,
    )
    expect(visits).toEqual([1, 2, 3, 3, 3])
  })

  it('sends nothing for a question whose id names no lesson', () => {
    // Act
    sendLessonAnswer({ ...ANSWER, id: 'warm-up-1' })

    // Assert
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends nothing from a page that is no lesson', () => {
    // Arrange
    window.history.replaceState(null, '', '/learn/')

    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('posts JSON to the event route with keepalive and no credentials', () => {
    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://api.test/api/mirror/event')
    expect(init).toMatchObject({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      credentials: 'omit',
    })
  })

  it('sends nothing from a build with no API base', () => {
    // Arrange
    vi.stubEnv('VITE_API_BASE_URL', '')

    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends nothing from a page no site worker served', () => {
    // Arrange: no state tag, as under pnpm dev or the e2e server
    document.getElementById('lesson-state')?.remove()

    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends nothing for a visitor who declined consent', () => {
    // Arrange
    consentRecord('denied')

    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends consent 1 for a visitor who accepted', () => {
    // Arrange
    consentRecord('granted')

    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(sentBody().metrics).toMatchObject({ consent: 1 })
  })

  it('sends consent 2 for a visitor with no consent record', () => {
    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(sentBody().metrics).toMatchObject({ consent: 2 })
  })

  it('throws nothing when the request is refused', async () => {
    // Arrange
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    // Act
    const send = (): void => sendLessonAnswer(ANSWER)

    // Assert
    expect(send).not.toThrow()
    await Promise.resolve()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('throws nothing when fetch itself throws', () => {
    // Arrange
    fetchMock.mockImplementation(() => {
      throw new TypeError('fetch is not allowed here')
    })

    // Act
    const send = (): void => sendLessonAnswer(ANSWER)

    // Assert
    expect(send).not.toThrow()
  })
})

describe('the consent regions (the owner, 23 October 2026)', () => {
  it('sends nothing from a clock in the EEA, the UK or Switzerland without a yes', () => {
    // Arrange
    zone('Europe/Berlin')

    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends nothing from a clock that names no place, UTC', () => {
    // Arrange
    zone('UTC')

    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends nothing when the clock names no zone at all', () => {
    // Arrange
    zone('')

    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends nothing when the clock cannot be read', () => {
    // Arrange
    vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(() => {
      throw new RangeError('no time zone data')
    })

    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sends from a clock elsewhere, marked never asked', () => {
    // Arrange
    zone('America/New_York')

    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(sentBody().metrics).toMatchObject({ consent: 2 })
  })

  it('sends from a clock in the regions once the reader said yes, marked 1', () => {
    // Arrange
    zone('Europe/Berlin')
    consentRecord('granted')

    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(sentBody().metrics).toMatchObject({ consent: 1 })
  })

  it('sends nothing from a clock elsewhere once the reader said no', () => {
    // Arrange
    zone('America/New_York')
    consentRecord('denied')

    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('counts a silent grant from before October 2026 as no yes', () => {
    // Arrange
    zone('Europe/Berlin')
    consentRecord('granted', true)

    // Act
    sendLessonAnswer(ANSWER)

    // Assert
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('lessonConsent', () => {
  it('reads a choice, and anything else as never asked', () => {
    // Arrange, act and assert, one record at a time
    expect(lessonConsent()).toBe(2)
    consentRecord('granted')
    expect(lessonConsent()).toBe(1)
    consentRecord('denied')
    expect(lessonConsent()).toBeNull()
    // a silent grant from before October 2026 is no choice (consent.ts)
    consentRecord('granted', true)
    expect(lessonConsent()).toBe(2)
    localStorage.setItem(CONSENT_KEY, '{not json')
    expect(lessonConsent()).toBe(2)
  })
})

describe('sendLessonView', () => {
  it('sends the lesson, the visit and the consent, and nothing else', () => {
    sendLessonView()

    const body = sentBody()
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.test/api/mirror/event')
    expect(body).toEqual({
      clientId: 'lesson-anonymous',
      event: 'lesson_view',
      metrics: { page: 2, visit: 1, consent: 2 },
    })
  })

  it('counts this device’s loads of each lesson, the third and later as 3', () => {
    for (let i = 0; i < 4; i++) sendLessonView()
    window.history.replaceState(null, '', '/learn/03')
    sendLessonView()

    const visits = fetchMock.mock.calls.map(
      ([, init]) =>
        (JSON.parse(String(init?.body)) as { metrics: { visit: number } })
          .metrics.visit,
    )
    expect(visits).toEqual([1, 2, 3, 3, 1])
  })

  it('sends nothing, and counts nothing, without consent', () => {
    consentRecord('denied')

    sendLessonView()

    expect(fetchMock).not.toHaveBeenCalled()
    expect(localStorage.getItem('fyp-views')).toBeNull()
  })

  it('sends nothing on a page no site worker served', () => {
    document.getElementById('lesson-state')?.remove()

    sendLessonView()

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
