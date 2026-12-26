import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { openRoom, TV_TOKEN } from './testing/fake-room'

const servers = [{ urls: ['turn:relay.test'], username: 'u', credential: 'c' }]
const open: RateLimit = { limit: async () => ({ success: true }) }

/** Ana is on stage with a song of ours, Ben waits. */
async function onStage(env: Parameters<typeof openRoom>[0]) {
  const party = await openRoom(env)
  const tv = await party.tv()
  const ana = await party.guest('Ana')
  const ben = await party.guest('Ben')
  await party.say(ana, { t: 'addExample', songId: 'josephine', req: 1 })
  await party.say(ben, { t: 'addExample', songId: 'josephine', req: 1 })
  const itemId = tv.state().current?.id ?? ''
  const ask = (from = ana, id = itemId): Promise<void> =>
    party.say(from, { t: 'voiceRelay', itemId: id })
  return { party, tv, ana, ben, itemId, ask }
}

function lender(
  lend = vi.fn(async (): Promise<typeof servers | null> => servers),
) {
  return { lend, env: { RELAY: { lend }, PARTY_RELAY_LIMIT: open } }
}

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

describe('a voice whose phone and TV find no direct way', () => {
  it('gets the relay at both ends, for as long as a song takes', async () => {
    const { lend, env } = lender()
    const { party, tv, ana, ben, itemId, ask } = await onStage(env)
    await ask()
    const word = { t: 'voiceRelay', itemId, servers }
    expect(tv.got('voiceRelay')).toEqual([word])
    expect(ana.got('voiceRelay')).toEqual([word])
    expect(ben.got('voiceRelay')).toEqual([])
    expect(lend).toHaveBeenCalledExactlyOnceWith('party', 1200)
    expect(party.saved()).toMatchObject({ relayed: 1, current: { relayed: 1 } })
  })

  it('is only lent it while it is on stage', async () => {
    const { lend, env } = lender()
    const { party, tv, ana, ben, ask } = await onStage(env)
    const next = tv.state().queue[0]?.id
    await ask(ben)
    await ask(tv)
    await ask(ben, next)
    await ask(ben, '')
    await ask(ana, 'i99')
    expect(lend).not.toHaveBeenCalled()
    expect(ben.got('voiceRelay')).toEqual([])
    expect(party.saved()).not.toHaveProperty('relayed')
  })

  it('hears when there is none, and the TV nothing of it', async () => {
    const away = vi.fn(() => Promise.reject(new Error('gone')))
    for (const env of [
      {},
      lender(vi.fn(async () => null)).env,
      lender(away).env,
    ]) {
      const { tv, ana, itemId, ask } = await onStage(env)
      await ask()
      const none = { t: 'voiceRelay', itemId, servers: null }
      expect(ana.got('voiceRelay')).toEqual([none])
      expect(tv.got('voiceRelay')).toEqual([])
    }
  })

  it('needs a TV that listens, and no video', async () => {
    const { lend, env } = lender()
    const alone = await onStage(env)
    alone.tv.close(1001)
    await alone.ask()
    expect(alone.ana.got('voiceRelay')).toMatchObject([{ servers: null }])
    // This one's browser can't connect to a phone.
    const old = alone.party.open()
    await alone.party.say(old, { t: 'hello', role: 'tv', tvToken: TV_TOKEN })
    await alone.ask()
    expect(alone.ana.got('voiceRelay')).toHaveLength(2)
    expect(alone.ana.got('voiceRelay').pop()).toMatchObject({ servers: null })
    const party = await openRoom(env)
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    vi.stubGlobal('fetch', async () =>
      Response.json({ title: 'A video', author_name: 'Somebody' }),
    )
    const text = 'https://youtu.be/jNQXAC9IVRw'
    await party.say(ana, { t: 'add', text, req: 1 })
    vi.unstubAllGlobals()
    const itemId = tv.state().current?.id ?? ''
    expect(itemId).not.toBe('')
    await party.say(ana, { t: 'voiceRelay', itemId })
    expect(ana.got('voiceRelay')).toMatchObject([{ servers: null }])
    expect(lend).not.toHaveBeenCalled()
  })

  it('shares ten tries with its song', async () => {
    const { lend, env } = lender()
    const { ana, ask } = await onStage(env)
    for (let n = 0; n < 12; n += 1) {
      vi.advanceTimersByTime(60_000)
      await ask()
    }
    expect(lend).toHaveBeenCalledTimes(10)
    expect(ana.got('voiceRelay').pop()).toMatchObject({ servers: null })
  })

  it('gets none when the song or the TV goes while the room asks', async () => {
    type Party = Awaited<ReturnType<typeof onStage>>
    const events: ((all: Party) => unknown)[] = [
      ({ party, ana, itemId }) => party.say(ana, { t: 'skip', itemId }),
      ({ party, ana }) => party.say(ana, { t: 'end' }),
      ({ tv }) => tv.close(1001),
    ]
    for (const happen of events) {
      let answer = (_lent: typeof servers): void => undefined
      const lent = new Promise<typeof servers>((resolve) => {
        answer = resolve
      })
      const { lend, env } = lender(vi.fn(() => lent))
      const all = await onStage(env)
      const asked = all.ask()
      await happen(all)
      expect(lend).toHaveBeenCalledOnce()
      answer(servers)
      await asked
      expect(all.tv.got('voiceRelay')).toEqual([])
      expect(all.ana.got('voiceRelay')).toMatchObject([{ servers: null }])
    }
  })

  it('passes the number of an offer to the TV and back', async () => {
    const { party, tv, ana, itemId } = await onStage({})
    const offer = { t: 'voice', itemId, n: 7, sdp: 'offer' } as const
    await party.say(ana, offer)
    expect(tv.got('voice')).toEqual([offer])
    await party.say(tv, { ...offer, sdp: 'answer' })
    expect(ana.got('voice')).toEqual([{ ...offer, sdp: 'answer' }])
  })

  it('tells the TV how long the phone’s offer took, if that is a number', async () => {
    const { party, tv, ana, itemId } = await onStage({})
    const offer = { t: 'voice', itemId, n: 7, sdp: 'offer' } as const
    await party.say(ana, { ...offer, wait: 245 })
    await party.say(ana, { ...offer, wait: '<b>' as unknown as number })
    expect(tv.got('voice')).toEqual([{ ...offer, wait: 245 }, offer])
  })
})
