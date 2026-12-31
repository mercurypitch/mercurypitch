// ============================================================
// Party tally tests — what a real PartyRoom tells about its own play
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PartySessionReport } from '../../../src/lib/party-game-analytics'
import type { WithTally } from '../../party-shared/src/play-tally'
import { FakeDesk } from '../../party-shared/src/testing/fake-desk'
import type { FakeSocket, TestRoom } from './testing/fake-room'
import { HOST_TOKEN, openRoom, TV_TOKEN } from './testing/fake-room'

const EIGHT_PM = Date.UTC(2026, 11, 31, 20, 20)
const MINUTE = 60_000

const last = (desk: FakeDesk): PartySessionReport =>
  desk.reports[desk.reports.length - 1]!

let videos = 0

/** Adds a video nobody has added yet. */
async function addSong(party: TestRoom, phone: FakeSocket): Promise<void> {
  videos += 1
  const text = `https://youtu.be/${String(videos).padStart(11, 't')}`
  await party.say(phone, { t: 'add', text, req: videos })
}

/** The song on stage is over, and the next one may start. */
async function endSong(party: TestRoom, tv: FakeSocket): Promise<void> {
  const itemId = tv.state().current!.id
  await party.say(tv, { t: 'ended', itemId })
}

/** A TV that has had its OK press and shows the end card between two songs. */
async function openWithSinger(
  desk: FakeDesk,
): Promise<{ party: TestRoom; tv: FakeSocket; ana: FakeSocket }> {
  const party = await openRoom({ PARTY_ANALYTICS: desk })
  const tv = party.open()
  await party.say(tv, {
    t: 'hello',
    role: 'tv',
    tvToken: TV_TOKEN,
    ready: true,
    after: true,
  })
  const ana = await party.guest('Ana')
  return { party, tv, ana }
}

beforeEach(() => {
  vi.useFakeTimers({ now: EIGHT_PM })
  vi.stubGlobal('fetch', async () =>
    Response.json({ title: 'Dancing Queen', author_name: 'A channel' }),
  )
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('a karaoke party and its counts', () => {
  it('tells of a party when it opens, and of nothing but the party', async () => {
    const desk = new FakeDesk()
    await openRoom({ PARTY_ANALYTICS: desk })
    expect(desk.reports).toEqual([
      {
        sessionId: expect.stringMatching(/^[0-9a-f-]{36}$/) as string,
        game: 'karaoke',
        openedHour: '2026-12-31T20:00:00.000Z',
        firstInRoom: true,
        started: false,
        completed: false,
        activeSeconds: 0,
        peakPlayers: 0,
        rounds: 0,
        matches: 0,
        questions: 0,
        songs: 0,
        locale: null,
        contentPack: null,
        packSlugs: [],
        quizMode: null,
      },
    ])
  })

  it('counts the songs sung, the guests, and the time a song was on stage', async () => {
    const desk = new FakeDesk()
    const { party, tv, ana } = await openWithSinger(desk)
    await party.guest('Ben')
    await addSong(party, ana)
    expect(last(desk)).toMatchObject({ started: true, songs: 0 })
    await addSong(party, ana)
    vi.advanceTimersByTime(3 * MINUTE)
    await endSong(party, tv)
    expect(last(desk)).toMatchObject({ songs: 1, activeSeconds: 180 })

    // They chat over the end card. That isn't singing.
    expect(tv.state().current).toBeNull()
    await party.say(ana, { t: 'hold' })
    vi.advanceTimersByTime(7 * MINUTE)
    await party.say(ana, { t: 'continue' })
    vi.advanceTimersByTime(4 * MINUTE)
    await endSong(party, tv)
    await party.say(ana, { t: 'end' })
    expect(desk.sessions()).toHaveLength(1)
    expect(last(desk)).toMatchObject({
      completed: true,
      songs: 2,
      peakPlayers: 2,
      activeSeconds: 420,
    })
  })

  it('counts no time while paused, or without a TV that plays', async () => {
    const desk = new FakeDesk()
    const party = await openRoom({ PARTY_ANALYTICS: desk })
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    await addSong(party, ana)
    // Nobody has pressed OK on this TV yet, so it plays nothing.
    vi.advanceTimersByTime(5 * MINUTE)
    expect(last(desk).started).toBe(false)
    await party.say(tv, { t: 'ready' })
    expect(last(desk).started).toBe(true)
    vi.advanceTimersByTime(MINUTE)
    await party.say(ana, { t: 'pause' })
    vi.advanceTimersByTime(5 * MINUTE)
    await party.say(ana, { t: 'resume' })
    vi.advanceTimersByTime(MINUTE)
    await party.leave(tv)
    expect(last(desk).activeSeconds).toBe(120)

    // A room that slept right after still knows that its TV had gone.
    await party.restart()
    vi.advanceTimersByTime(5 * MINUTE)
    await party.say(ana, { t: 'end' })
    await party.fireAlarm()
    expect(last(desk).activeSeconds).toBe(120)
  })

  it('leaves a party that everybody walked out of unfinished', async () => {
    const desk = new FakeDesk()
    const { party, tv, ana } = await openWithSinger(desk)
    await addSong(party, ana)
    vi.advanceTimersByTime(3 * MINUTE)
    await endSong(party, tv)
    vi.advanceTimersByTime(7 * 60 * MINUTE)
    await party.fireAlarm()
    expect(party.saved()).toBeUndefined()
    expect(last(desk)).toMatchObject({
      started: true,
      completed: false,
      songs: 1,
      activeSeconds: 180,
    })
  })

  it('leaves a party that was ended without a song unfinished', async () => {
    const desk = new FakeDesk()
    const { party, ana } = await openWithSinger(desk)
    await party.say(ana, { t: 'end' })
    expect(last(desk)).toMatchObject({ completed: false, songs: 0 })
  })

  it('goes on from the saved counts when the room has slept', async () => {
    const desk = new FakeDesk()
    const { party, tv, ana } = await openWithSinger(desk)
    await addSong(party, ana)
    await addSong(party, ana)
    vi.advanceTimersByTime(MINUTE)
    await endSong(party, tv)
    await party.restart()
    await party.say(ana, { t: 'continue' })
    vi.advanceTimersByTime(MINUTE)
    await party.restart()
    await endSong(party, tv)
    expect(desk.sessions()).toHaveLength(1)
    expect(last(desk)).toMatchObject({ songs: 2, activeSeconds: 120 })
  })

  it('opens one session for a party that began before there were counts', async () => {
    const desk = new FakeDesk()
    const party = await openRoom({ PARTY_ANALYTICS: desk })
    delete (party.saved() as WithTally).tally
    desk.reports.length = 0
    for (let visit = 0; visit < 3; visit += 1) {
      await party.restart()
      await party.leave(party.open())
    }
    expect(desk.sessions()).toHaveLength(1)
  })

  it('saves and sends nothing at each word of where the song stands', async () => {
    const desk = new FakeDesk()
    const { party, tv, ana } = await openWithSinger(desk)
    await addSong(party, ana)
    const itemId = tv.state().current!.id
    const told = desk.reports.length
    // Every write puts a new copy there.
    const saved = party.saved()
    for (let minute = 0; minute < 3; minute += 1) {
      const atMs = minute * MINUTE
      const where = { itemId, atMs, ofMs: 3 * MINUTE, runs: true }
      await party.say(tv, { t: 'songTime', ...where })
      expect(ana.state().songTime?.atMs).toBe(atMs)
      vi.advanceTimersByTime(MINUTE)
    }
    expect(party.saved()).toBe(saved)
    expect(desk.reports).toHaveLength(told)
    await endSong(party, tv)
    expect(last(desk)).toMatchObject({ songs: 1, activeSeconds: 180 })
  })
})

describe('counting never gets in the way of a party', () => {
  it('counts nothing on a home network', async () => {
    const party = await openRoom()
    const tv = await party.tv()
    await party.say(tv, { t: 'ready' })
    await addSong(party, await party.guest('Ana'))
    expect(tv.state().current).not.toBeNull()
    expect(JSON.stringify(party.saved())).not.toContain('tally')
  })

  it('sings on when the DB Worker is gone, and tells it all later', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const desk = new FakeDesk()
    desk.answer = () => Promise.reject(new Error('worker is gone'))
    const { party, tv, ana } = await openWithSinger(desk)
    await addSong(party, ana)
    vi.advanceTimersByTime(MINUTE)
    await endSong(party, tv)
    expect(tv.state().played).toBe(1)
    expect([...tv.got('error'), ...ana.got('error')]).toEqual([])
    desk.answer = async () => true
    await party.say(ana, { t: 'end' })
    expect(last(desk)).toMatchObject({ songs: 1, activeSeconds: 60 })
  })

  it('tells nobody who sang, what, or in which room', async () => {
    const desk = new FakeDesk()
    const { party, tv, ana } = await openWithSinger(desk)
    await addSong(party, ana)
    await endSong(party, tv)
    await party.say(ana, { t: 'end' })
    await party.fireAlarm()
    const told = JSON.stringify(desk.reports)
    for (const secret of [
      'ABCD2345',
      HOST_TOKEN,
      TV_TOKEN,
      'Ana',
      'secret-of',
      'Dancing Queen',
      'youtu',
    ]) {
      expect(told).not.toContain(secret)
    }
    const shown = JSON.stringify([...tv.sent, ...ana.sent])
    expect(shown).not.toContain('tally')
    expect(shown).not.toContain(last(desk).sessionId)
  })
})
