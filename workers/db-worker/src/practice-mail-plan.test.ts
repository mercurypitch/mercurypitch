// @vitest-environment node
// ============================================================
// Practice-mail plan — who gets which mail on which day
// ============================================================

import { describe, expect, it, vi } from 'vitest'
import type { Challenge, PracticeMailAccount, PracticeMailSend, PracticeSession, } from './practice-mail-plan'
import { planPracticeMail } from './practice-mail-plan'

const CHALLENGE: Challenge = {
  title: 'The Octave Climb',
  description: 'Sing a clean C4 to C5 arc.',
  endsAt: '2027-02-01T00:00:00.000Z',
}

/** The daily job's time, 07:17 UTC, on a date. */
const morning = (date: string): number => Date.parse(`${date}T07:17:00.000Z`)

const sang = (
  at: string,
  hit = 8,
  total = 10,
  melody = 'Scale',
): PracticeSession => ({
  at,
  notes: { melody, hit, total },
})

/** An account confirmed in November that said yes before December. Its last
 *  practice is the newest of `practice`, unless the test says otherwise. */
function account(over: Partial<PracticeMailAccount> = {}): PracticeMailAccount {
  const practice = over.practice ?? []
  return {
    confirmedAt: '2026-11-01T10:00:00.000Z',
    optInAt: '2026-11-30T10:00:00.000Z',
    lastPracticeAt:
      practice
        .map((session) => session.at)
        .sort()
        .at(-1) ?? null,
    practice,
    sends: [],
    ...over,
  }
}

const plan = (
  who: PracticeMailAccount,
  date: string,
  challenge: Challenge | null = CHALLENGE,
) => planPracticeMail(who, morning(date), async () => challenge)

const kindOn = async (
  who: PracticeMailAccount,
  date: string,
): Promise<string | null> => (await plan(who, date))?.content.kind ?? null

describe('the first two weeks', () => {
  const confirmedAt = '2026-12-01T20:00:00.000Z' // a Tuesday evening

  it('sends day 2 once, two days after confirming, when nothing is saved', async () => {
    const fresh = account({ confirmedAt, optInAt: confirmedAt })
    expect(await kindOn(fresh, '2026-12-02')).toBeNull()
    expect(await plan(fresh, '2026-12-03')).toEqual({
      mailKey: 'day2',
      content: { kind: 'day2' },
    })
    // A yes given on day 4 still gets it.
    expect(await kindOn(fresh, '2026-12-05')).toBe('day2')

    const sends = [
      { mailKey: 'day2', kind: 'day2', sentAt: '2026-12-03T07:17:00.000Z' },
    ]
    expect(await kindOn({ ...fresh, sends }, '2026-12-04')).toBeNull()
    expect(
      await kindOn(
        { ...fresh, lastPracticeAt: '2026-08-01T10:00:00.000Z' },
        '2026-12-03',
      ),
    ).toBeNull()
  })

  it('sends day 7 with the practice of the first seven days and no other', async () => {
    const practice = [
      sang('2026-12-01T19:30:00.000Z', 7, 10, 'Before the link'),
      sang('2026-12-07T21:00:00.000Z', 9, 10, 'Day six'),
      sang('2026-12-08T06:30:00.000Z', 10, 10, 'Day seven'),
    ]
    const planned = await plan(account({ confirmedAt, practice }), '2026-12-08')
    expect(planned).toEqual({
      mailKey: 'day7',
      content: {
        kind: 'day7',
        days: 2,
        sessions: 2,
        best: { name: 'Day six', percent: 90 },
      },
    })
  })

  it('never counts more than seven days in a first week', async () => {
    const practice = Array.from({ length: 12 }, (_, i) =>
      sang(new Date(Date.parse(confirmedAt) + i * 86_400_000).toISOString()),
    )
    // Asked on day 12: the yes came late.
    const planned = await plan(account({ confirmedAt, practice }), '2026-12-13')
    expect(planned?.content).toMatchObject({ kind: 'day7', days: 7 })
  })

  it('stays silent on day 7 when the first week was empty', async () => {
    const practice = [sang('2026-12-09T10:00:00.000Z')]
    expect(
      await kindOn(account({ confirmedAt, practice }), '2026-12-10'),
    ).toBeNull()
  })

  it('starts the Mondays a week after day 7, whatever second the job ran at', async () => {
    const monday = { confirmedAt: '2026-11-30T10:00:00.000Z' }
    const sends = [
      { mailKey: 'day7', kind: 'day7', sentAt: '2026-12-07T07:17:48.000Z' },
    ]
    const practice = [sang('2026-12-09T10:00:00.000Z')]
    expect(
      await kindOn(account({ ...monday, sends, practice }), '2026-12-14'),
    ).toBe('weekly_practice')
    // Day 7 on a Saturday: the next Monday is two days later, so not yet.
    const saturday = [{ ...sends[0], sentAt: '2026-12-12T07:17:00.000Z' }]
    expect(
      await kindOn(
        account({ ...monday, sends: saturday, practice }),
        '2026-12-14',
      ),
    ).toBeNull()
  })
})

describe('Mondays', () => {
  it('counts Monday to Sunday, never this morning and never eight days', async () => {
    // Twice a day from last Monday morning to this one.
    const practice = Array.from({ length: 15 }, (_, i) =>
      sang(
        new Date(
          Date.parse('2026-12-07T06:30:00.000Z') + i * 43_200_000,
        ).toISOString(),
      ),
    )
    const planned = await plan(account({ practice }), '2026-12-14')
    expect(planned?.mailKey).toBe('week:2026-12-14')
    expect(planned?.content).toMatchObject({
      kind: 'weekly_practice',
      days: 7,
      sessions: 14,
    })
  })

  it('takes the day from the clock in Zagreb', async () => {
    const practice = [
      sang('2026-12-08T23:30:00.000Z'), // 00:30 on the 9th in Zagreb
      sang('2026-12-09T20:00:00.000Z'),
      sang('2026-12-13T23:30:00.000Z'), // 00:30 this Monday
    ]
    const planned = await plan(account({ practice }), '2026-12-14')
    expect(planned?.content).toMatchObject({ days: 1, sessions: 2 })
  })

  it('names the best session with notes, and the best of the week before', async () => {
    const practice: PracticeSession[] = [
      sang('2026-12-02T10:00:00.000Z', 81, 100, 'Prior Walk'),
      { at: '2026-12-08T10:00:00.000Z', notes: null }, // a karaoke run
      sang('2026-12-08T11:00:00.000Z', 0, 0, 'Held Note'),
      sang('2026-12-09T10:00:00.000Z', 9, 10, 'Short'),
      sang('2026-12-10T10:00:00.000Z', 90, 100, 'Long'),
      sang('2026-12-11T10:00:00.000Z', 10, 10, '  '),
    ]
    const planned = await plan(account({ practice }), '2026-12-14')
    expect(planned?.content).toEqual({
      kind: 'weekly_practice',
      days: 4,
      sessions: 5,
      best: { name: 'Long', percent: 90 },
      prevBestPercent: 81,
    })
  })

  it('cuts a melody name no mail has room for', async () => {
    const practice = [sang('2026-12-09T10:00:00.000Z', 1, 2, 'x'.repeat(500))]
    const planned = await plan(account({ practice }), '2026-12-14')
    const best =
      planned?.content.kind === 'weekly_practice' ? planned.content.best : null
    expect(best?.name).toBe(`${'x'.repeat(80)}…`)
  })

  it('sends nothing on another day, and nothing twice', async () => {
    const practice = [sang('2026-12-09T10:00:00.000Z')]
    expect(await kindOn(account({ practice }), '2026-12-15')).toBeNull()
    const sends = [
      {
        mailKey: 'week:2026-12-14',
        kind: 'weekly_practice',
        sentAt: '2026-12-14T07:17:00.000Z',
      },
    ]
    expect(await kindOn(account({ practice, sends }), '2026-12-14')).toBeNull()
  })
})

describe('weeks without practice', () => {
  const WEDNESDAYS = [
    '2026-12-09',
    '2026-12-16',
    '2026-12-23',
    '2026-12-30',
    '2027-01-06',
    '2027-01-13',
    '2027-01-20',
  ]

  /** What goes out on each day, each one remembered for the next. */
  async function walk(
    who: PracticeMailAccount,
    days = WEDNESDAYS,
  ): Promise<Array<string | null>> {
    const sends: PracticeMailSend[] = [...who.sends]
    const kinds: Array<string | null> = []
    for (const date of days) {
      const planned = await plan({ ...who, sends }, date)
      kinds.push(planned?.content.kind ?? null)
      if (planned === null) continue
      sends.push({
        mailKey: planned.mailKey,
        kind: planned.content.kind,
        sentAt: new Date(morning(date)).toISOString(),
      })
    }
    return kinds
  }

  it('name the challenge four times, then say goodbye once, then nothing', async () => {
    const challenge = 'weekly_challenge'
    expect(await walk(account())).toEqual([
      challenge,
      challenge,
      challenge,
      challenge,
      'paused',
      null,
      null,
    ])
  })

  it('start again after practice, and after a fresh yes', async () => {
    const paused = [
      {
        mailKey: 'week:2026-12-28',
        kind: 'paused',
        sentAt: '2026-12-30T07:17:00.000Z',
      },
    ]
    const practice = [sang('2027-01-01T10:00:00.000Z')]
    expect(
      await walk(account({ sends: paused, practice }), [
        '2027-01-04',
        '2027-01-06',
        '2027-01-11',
        '2027-01-13',
      ]),
    ).toEqual(['weekly_practice', null, null, 'weekly_challenge'])
    expect(
      await kindOn(
        account({ sends: paused, optInAt: '2026-12-31T10:00:00.000Z' }),
        '2027-01-06',
      ),
    ).toBe('weekly_challenge')
  })

  it('send nothing without a challenge, or for one that has ended', async () => {
    expect(await plan(account(), '2026-12-16', null)).toBeNull()
    const ended = { ...CHALLENGE, endsAt: '2026-12-16T00:00:00.000Z' }
    expect(await plan(account(), '2026-12-16', ended)).toBeNull()
  })

  it('wait for Wednesday, and stay silent for who sang since Monday', async () => {
    expect(await kindOn(account(), '2026-12-14')).toBeNull()
    expect(await kindOn(account(), '2026-12-15')).toBeNull()
    expect(await plan(account(), '2026-12-16')).toMatchObject({
      mailKey: 'week:2026-12-14',
      content: { kind: 'weekly_challenge' },
    })
    const back = account({ practice: [sang('2026-12-15T18:00:00.000Z')] })
    expect(await kindOn(back, '2026-12-16')).toBeNull()
    // Practice last week was Monday's mail, sent or not.
    const sangLast = account({ practice: [sang('2026-12-10T18:00:00.000Z')] })
    expect(await kindOn(sangLast, '2026-12-16')).toBeNull()
  })

  it('bring one mail a week at most, and none before the first Monday', async () => {
    const sends = [
      {
        mailKey: 'week:2026-12-14',
        kind: 'weekly_practice',
        sentAt: '2026-12-14T07:17:00.000Z',
      },
    ]
    expect(await kindOn(account({ sends }), '2026-12-16')).toBeNull()
    // Confirmed on a Thursday: day 14 is a Thursday too, and the Wednesday
    // after it belongs to the first week that began past day 14.
    const fresh = account({ confirmedAt: '2026-12-03T10:00:00.000Z' })
    expect(await kindOn(fresh, '2026-12-16')).toBeNull()
    expect(await kindOn(fresh, '2026-12-23')).toBe('weekly_challenge')
  })

  it('ask for the challenge only when a mail needs it', async () => {
    const challenge = vi.fn(async () => CHALLENGE)
    const practice = [sang('2026-12-09T10:00:00.000Z')]
    await planPracticeMail(
      account({ practice }),
      morning('2026-12-14'),
      challenge,
    )
    await planPracticeMail(account(), morning('2026-12-14'), challenge)
    await planPracticeMail(account(), morning('2026-12-15'), challenge)
    expect(challenge).not.toHaveBeenCalled()
  })
})
