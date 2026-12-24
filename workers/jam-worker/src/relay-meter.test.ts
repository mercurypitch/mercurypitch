// ============================================================
// Relay meter — what Cloudflare's analytics are asked, and what they answer
// ============================================================

import { afterEach, describe, expect, it, vi } from 'vitest'
import { FakeCloudflare, METER_KEYS } from '../test-support/relay'
import { hasMeter, meterQuery, readMeter } from './relay-meter'

// A few minutes after midnight in UTC, on the day the clocks change.
const NOW = Date.UTC(2027, 2, 28, 0, 5, 7, 890)
const answering = (body: unknown, status = 200): typeof fetch =>
  vi.fn(async () => Response.json(body, { status }))
const read = (fetchImpl: typeof fetch) => readMeter(METER_KEYS, NOW, fetchImpl)

afterEach(() => vi.restoreAllMocks())

describe('hasMeter', () => {
  it('takes a token and an account', () => {
    expect(hasMeter(METER_KEYS)).toBe(true)
    expect(hasMeter({})).toBe(false)
    expect(hasMeter({ ...METER_KEYS, RELAY_USAGE_TOKEN: '' })).toBe(false)
    expect(hasMeter({ ...METER_KEYS, RELAY_ACCOUNT_ID: '' })).toBe(false)
  })

  it('and no account that would change the question', () => {
    const RELAY_ACCOUNT_ID = `${METER_KEYS.RELAY_ACCOUNT_ID}" }) { x }`
    expect(hasMeter({ ...METER_KEYS, RELAY_ACCOUNT_ID })).toBe(false)
  })
})

describe('meterQuery', () => {
  const query = meterQuery(METER_KEYS.RELAY_ACCOUNT_ID, NOW)

  it('asks for our account, 31 days with today, and today', () => {
    expect(query).toContain(`accountTag: "${METER_KEYS.RELAY_ACCOUNT_ID}"`)
    const spans = [
      ...query.matchAll(/datetime_geq: "(.+?)", datetime_leq: "(.+?)"/g),
    ]
    expect(spans.map(([, from, to]) => [from, to])).toEqual([
      ['2027-02-26T00:00:00Z', '2027-03-28T00:05:07Z'],
      ['2027-03-28T00:00:00Z', '2027-03-28T00:05:07Z'],
      ['2027-03-28T00:00:00Z', '2027-03-28T00:05:07Z'],
    ])
  })

  it('and for the accesses that sent the most', () => {
    const busiest = query.slice(query.indexOf('busiest'))
    expect(busiest).toContain('limit: 50')
    expect(busiest).toContain('orderBy: [sum_egressBytes_DESC]')
    expect(busiest).toContain('dimensions { username }')
  })
})

describe('readMeter', () => {
  it('reads what was sent', async () => {
    const cloudflare = new FakeCloudflare()
    cloudflare.sent = { month: 900, today: 70, busiest: [['a', 60]] }
    expect(await read(cloudflare.fetch)).toEqual({
      at: NOW,
      month: 900,
      today: 70,
      busiest: [['a', 60]],
    })
  })

  it('shows the token to Cloudflare’s analytics, and to nobody else', async () => {
    const fetchImpl = vi.fn(new FakeCloudflare().fetch)
    await read(fetchImpl)
    const [url, init] = fetchImpl.mock.calls[0] ?? []
    expect(url).toBe('https://api.cloudflare.com/client/v4/graphql')
    expect(init?.headers).toMatchObject({ Authorization: 'Bearer may-read' })
    expect(String(init?.body)).not.toContain('may-read')
  })

  it('gets no answer from before', async () => {
    const cloudflare = new FakeCloudflare()
    await read(cloudflare.fetch)
    cloudflare.sent = { month: 5, today: 5, busiest: [['a', 5]] }
    const later = await readMeter(METER_KEYS, NOW + 1000, cloudflare.fetch)
    expect(later).toMatchObject({ month: 5, today: 5, busiest: [['a', 5]] })
  })

  it('takes an empty list for nothing sent', async () => {
    expect(await read(new FakeCloudflare().fetch)).toMatchObject({
      month: 0,
      today: 0,
    })
  })

  const account = { month: [], today: [], busiest: [] }
  const accounts = (...list: unknown[]): unknown => ({
    data: { viewer: { accounts: list } },
  })
  it.each([
    ['a refusal, whatever it says', answering(accounts(account), 403)],
    [
      'less than nothing',
      answering(
        accounts({ ...account, today: [{ sum: { egressBytes: -1 } }] }),
      ),
    ],
    [
      'an error with half an answer',
      answering({
        ...(accounts(account) as object),
        errors: [{ message: '' }],
      }),
    ],
    ['no data', answering({ data: null })],
    ['a token without access to the account', answering(accounts())],
    [
      'a part that is missing',
      answering(accounts({ ...account, month: undefined })),
    ],
    [
      'a sum that is no number',
      answering(accounts({ ...account, today: [{ sum: null }] })),
    ],
    [
      'the busiest without a count',
      answering(accounts({ ...account, busiest: [{ dimensions: {} }] })),
    ],
    ['no answer at all', vi.fn(async () => Promise.reject(new Error('lost')))],
  ])('is no count to go by: %s', async (_, fetchImpl) => {
    await expect(read(fetchImpl)).rejects.toThrow()
  })

  it('waits for twenty seconds, no longer', async () => {
    const patience = new AbortController()
    const timeout = vi
      .spyOn(AbortSignal, 'timeout')
      .mockReturnValue(patience.signal)
    const reading = read(
      (_, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new Error('aborted')),
          )
        }),
    )
    patience.abort()
    await expect(reading).rejects.toThrow('aborted')
    expect(timeout).toHaveBeenCalledWith(20_000)
  })
})
