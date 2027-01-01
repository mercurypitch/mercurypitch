// ============================================================
// Practice mails — what the five say, and the headers they go with
// ============================================================

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PracticeMailSpec } from './email-practice'
import { renderPracticeMail, sendPracticeMail } from './email-practice'

const BASE = {
  appOrigin: 'https://mercurypitch.com',
  assetOrigin: 'https://mercurypitch.com',
  sender: {
    name: 'Example Audio Workshop',
    street: 'Example Street 1',
    city: '00000 Exampletown',
    country: 'Exampleland',
  },
  unsubscribeUrl:
    'https://api.mercurypitch.com/api/practice-mails/unsubscribe?t=u1.sig',
}

const FIVE_MAILS: PracticeMailSpec[] = [
  { ...BASE, kind: 'day2' },
  {
    ...BASE,
    kind: 'day7',
    days: 4,
    sessions: 11,
    best: { name: 'Warm-up Study in C', percent: 82 },
  },
  {
    ...BASE,
    kind: 'weekly_practice',
    days: 3,
    sessions: 9,
    best: { name: 'Evening Scale Walk', percent: 88 },
    prevBestPercent: 81,
  },
  {
    ...BASE,
    kind: 'weekly_challenge',
    challengeTitle: 'The Octave Climb',
    challengeDescription:
      'Sing a clean C4 to C5 arc and step back down in one breath, landing each note on pitch.',
  },
  { ...BASE, kind: 'paused' },
]

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('renderPracticeMail', () => {
  it('renders all five mails with footer stop link and without forbidden wording', () => {
    for (const spec of FIVE_MAILS) {
      const rendered = renderPracticeMail(spec)
      const combined = `${rendered.subject}\n${rendered.html}\n${rendered.text}`

      expect(rendered.html).toContain('Stop practice mails')
      expect(rendered.html).toContain(BASE.unsubscribeUrl)
      expect(rendered.html).toContain(
        'You get this because you turned on practice mails on your MercuryPitch account.',
      )
      expect(rendered.html).toContain('Example Audio Workshop')
      expect(rendered.text).toContain(
        `Stop practice mails: ${BASE.unsubscribeUrl}`,
      )

      expect(combined).not.toMatch(/\bscores?\b/i)
      expect(combined).not.toMatch(/\byou didn't practice\b/i)
      expect(combined).not.toMatch(/\bAI\b/)
    }
  })

  it('omits best-session percent and prior-week comparison when absent', () => {
    const day7 = renderPracticeMail({
      ...BASE,
      kind: 'day7',
      days: 1,
      sessions: 1,
      best: null,
    })
    expect(day7.subject).toBe('Your first week: 1 day of singing')
    expect(day7.html).toContain('1 session.')
    expect(day7.html).not.toContain('of the notes hit')

    const weekly = renderPracticeMail({
      ...BASE,
      kind: 'weekly_practice',
      days: 2,
      sessions: 3,
      best: { name: 'Morning Scale', percent: 79 },
      prevBestPercent: null,
    })
    expect(weekly.html).toContain('79%')
    expect(weekly.html).not.toContain('the week before')
    expect(weekly.text).not.toContain('the week before')
  })

  it('states that the weekly challenge board is opt-in', () => {
    const mail = renderPracticeMail(FIVE_MAILS[3])
    expect(mail.subject).toBe("This week's challenge: The Octave Climb")
    expect(mail.html).toContain(
      'Sing it for practice, or opt in to put your best try on the board.',
    )
    expect(mail.text).toContain(
      'Sing it for practice, or opt in to put your best try on the board.',
    )
  })
})

describe('sendPracticeMail', () => {
  it('sends List-Unsubscribe and List-Unsubscribe-Post headers', async () => {
    const fetchMock = vi.fn(
      async (_input: string | URL, _init?: RequestInit) =>
        new Response(JSON.stringify({ id: 're_practice_1' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const result = await sendPracticeMail(
      { apiKey: 're_test' },
      'sam.singer@example.com',
      renderPracticeMail(FIVE_MAILS[0]),
      BASE.unsubscribeUrl,
      'practice-day2-u1',
    )

    expect(result).toEqual({ ok: true, id: 're_practice_1' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const init = fetchMock.mock.calls[0]?.[1]
    const reqHeaders = init?.headers as Record<string, string>
    expect(reqHeaders['Idempotency-Key']).toBe('practice-day2-u1')

    const payload = JSON.parse(String(init?.body)) as {
      headers: Record<string, string>
      subject: string
    }
    expect(payload.subject).toBe('Sing one verse, see what you hit')
    expect(payload.headers).toEqual({
      'List-Unsubscribe': `<${BASE.unsubscribeUrl}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    })
  })
})
