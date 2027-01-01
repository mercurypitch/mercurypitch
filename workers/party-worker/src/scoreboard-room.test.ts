// ============================================================
// Scoreboard in the real room — who may open it, what waits, older TVs
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PartyEnv } from './env'
import { PartyRoom } from './party-room'
import type { ClientMessage } from './protocol'
import type { FakeSocket, TestRoom } from './testing/fake-room'
import { openRoom, TV_TOKEN } from './testing/fake-room'

let videos = 0

function freshLink(): string {
  videos += 1
  return `https://youtu.be/${String(videos).padStart(11, 's')}`
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json({ title: 'A made-up song', author_name: 'A channel' }),
    ),
  )
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const tvHello = (scoreboard?: boolean): ClientMessage => ({
  t: 'hello',
  role: 'tv',
  tvToken: TV_TOKEN,
  receives: true,
  after: true,
  ...(scoreboard === undefined ? {} : { scoreboard }),
})

async function tvThat(party: TestRoom, scoreboard?: boolean) {
  const tv = party.open()
  await party.say(tv, tvHello(scoreboard))
  return tv
}

/** Ana sings one song to its end, with Ben in the party. */
async function afterOneSong(scoreboard = true) {
  const party = await openRoom()
  const tv = await tvThat(party, scoreboard)
  const ana = await party.guest('Ana')
  const ben = await party.guest('Ben')
  await party.say(ana, { t: 'add', text: freshLink(), req: 1 })
  const itemId = tv.state().current?.id ?? ''
  await party.say(tv, { t: 'ended', itemId, score: 82 })
  return { party, tv, ana, ben, itemId }
}

const errors = (socket: FakeSocket) => socket.got('error').map((e) => e.error)

describe('the scoreboard in the room', () => {
  it('opens for a host where the TV can show it: the TV gets the list, the phones hear that it stands', async () => {
    const { party, tv, ana, ben, itemId } = await afterOneSong()
    expect(ana.state()).toMatchObject({ singers: 1, tvScoreboard: true })
    expect(ana.state().scoreboard).toBeUndefined()
    const stranger = party.open()
    await party.say(ana, { t: 'scoreboard', open: true })
    expect(stranger.got('state')).toEqual([])
    const expected = [
      {
        guestId: 'g1',
        name: 'Ana',
        songs: 1,
        cheers: 0,
        score: 82,
        itemId,
        title: 'A made-up song',
      },
    ]
    expect(tv.state().scoreboard).toEqual(expected)
    expect(ana.state().scoreboard).toEqual([])
    expect(ben.state().scoreboard).toEqual([])
  })

  it('answers a guest who is no host with not_allowed, and stays shut', async () => {
    const { party, ben } = await afterOneSong()
    await party.say(ben, { t: 'scoreboard', open: true })
    expect(errors(ben)).toContain('not_allowed')
    expect(ben.state().scoreboard).toBeUndefined()
  })

  it('makes a song added while it stands wait, and puts it on when it closes', async () => {
    const { party, tv, ana, ben } = await afterOneSong()
    await party.say(tv, { t: 'continue' })
    expect(tv.state().after).toBeUndefined()
    await party.say(ana, { t: 'scoreboard', open: true })
    await party.say(ben, { t: 'add', text: freshLink(), req: 2 })
    expect(tv.state().current).toBeNull()
    expect(tv.state().queue).toHaveLength(1)
    expect(tv.state().scoreboard).toHaveLength(1)
    await party.say(ana, { t: 'scoreboard', open: false })
    expect(tv.state().scoreboard).toBeUndefined()
    expect(tv.state().current?.guestId).toBe('g2')
  })

  it('stays shut where the TV can’t show it', async () => {
    const { party, ana, ben } = await afterOneSong(false)
    expect(ana.state().tvScoreboard).toBe(false)
    await party.say(ana, { t: 'scoreboard', open: true })
    expect(errors(ana)).toEqual([])
    await party.say(ben, { t: 'scoreboard', open: true })
    expect(errors(ben)).toContain('not_allowed')
    expect(ana.state().scoreboard).toBeUndefined()
  })

  it('closes when an older TV page takes the party over, and stays for a newer one', async () => {
    const { party, ana } = await afterOneSong()
    await party.say(ana, { t: 'scoreboard', open: true })
    const reloaded = await tvThat(party, true)
    expect(reloaded.state().scoreboard).toHaveLength(1)
    await tvThat(party)
    expect(ana.state().scoreboard).toBeUndefined()
  })

  it('is kept in storage, so a room that slept has it for every new screen', async () => {
    const { party, ana } = await afterOneSong()
    await party.say(ana, { t: 'scoreboard', open: true })
    expect(party.saved()).toMatchObject({ board: true })
    const ctx = (party.room as unknown as { ctx: DurableObjectState }).ctx
    const woken = new PartyRoom(ctx, {
      APP_API: 'https://api.example.test',
    } as PartyEnv)
    await Promise.resolve()
    const screen = party.open()
    await woken.webSocketMessage(
      screen as unknown as WebSocket,
      JSON.stringify(tvHello(true)),
    )
    expect(screen.state().scoreboard?.map((s) => s.name)).toEqual(['Ana'])
  })
})
