// ============================================================
// Room tally tests — what a real GameRoom tells about its own play
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PartySessionReport } from '../../../src/lib/party-game-analytics'
import type { WithTally } from '../../party-shared/src/play-tally'
import { MAX_SESSIONS_PER_ROOM } from '../../party-shared/src/play-tally'
import { TELL_TIMEOUT_MS } from '../../party-shared/src/tell-analytics'
import { FakeDesk } from '../../party-shared/src/testing/fake-desk'
import { resetLivePacksCache } from './live-packs'
import type { DebateAction } from './protocol'
import { createGameRoomState } from './room-core'
import { tallyRoom } from './room-tally'
import type { FakeSocket, TestGameRoom } from './testing/fake-game-room'
import { HOST_TOKEN, openGameRoom, ROOM_CODE, TV_TOKEN, } from './testing/fake-game-room'

const EIGHT_PM = Date.UTC(2026, 11, 31, 20, 20)
const MINUTE = 60_000

/** What a host presses to get through each phase of a debate. */
const NEXT: Record<string, DebateAction> = {
  match_intro: { kind: 'start_round' },
  twist_reveal: { kind: 'skip_prep' },
  prep: { kind: 'skip_prep' },
  arguing: { kind: 'finish_turn' },
  rebuttal: { kind: 'finish_turn' },
  voting: { kind: 'close_vote', overrideWinner: 'a' },
  round_result: { kind: 'next_step' },
  persona_guess: { kind: 'close_guess' },
  match_result: { kind: 'next_step' },
}

/** Takes the debate on, ten seconds a step, until `done`. Returns the steps. */
async function debateUntil(
  room: TestGameRoom,
  tv: FakeSocket,
  done: (state: ReturnType<FakeSocket['state']>) => boolean,
): Promise<number> {
  let steps = 0
  while (!done(tv.state())) {
    vi.advanceTimersByTime(10_000)
    const phase = tv.state().debate!.phase
    await room.say(tv, { t: 'debate', action: NEXT[phase]! })
    steps += 1
  }
  return steps
}

/** Lets the quiz run on its own alarms until the answer is shown. */
async function untilReveal(room: TestGameRoom, tv: FakeSocket): Promise<void> {
  while (tv.state().quiz?.phase !== 'reveal') {
    vi.setSystemTime(room.alarm()!)
    await room.fireAlarm()
  }
}

async function openWithPlayers(
  desk: FakeDesk,
  setup: Parameters<typeof openGameRoom>[1] = {},
): Promise<{ room: TestGameRoom; tv: FakeSocket; phones: FakeSocket[] }> {
  const room = await openGameRoom({ PARTY_ANALYTICS: desk }, setup)
  const tv = await room.tv()
  const phones = [await room.guest('Ivana'), await room.guest('Marko')]
  return { room, tv, phones }
}

const last = (desk: FakeDesk): PartySessionReport =>
  desk.reports[desk.reports.length - 1]!

beforeEach(() => {
  vi.useFakeTimers({ now: EIGHT_PM })
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('a game room and its counts', () => {
  it('tells of a room when it opens, and of nothing but the room', async () => {
    const desk = new FakeDesk()
    await openGameRoom({ PARTY_ANALYTICS: desk }, { gameId: 'quiz' })
    expect(desk.reports).toEqual([
      {
        sessionId: expect.stringMatching(/^[0-9a-f-]{36}$/) as string,
        game: 'quiz',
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
        locale: 'hr',
        contentPack: 'hr',
        packSlugs: [],
        quizMode: 'tactical',
      },
    ])
  })

  it('counts a debate to its scoreboard: rounds, a match, players and time', async () => {
    const desk = new FakeDesk()
    const { room, tv } = await openWithPlayers(desk)
    await room.guest('Petra')
    await room.say(tv, {
      t: 'configDebate',
      patch: { roundsPerMatch: 3, matchesCount: 1 },
    })
    await room.say(tv, { t: 'startGame' })
    expect(last(desk)).toMatchObject({ started: true, activeSeconds: 0 })
    const steps = await debateUntil(
      room,
      tv,
      (state) => state.phase === 'scoreboard',
    )
    expect(desk.sessions()).toHaveLength(1)
    expect(last(desk)).toMatchObject({
      game: 'debate',
      started: true,
      completed: true,
      rounds: 3,
      matches: 1,
      questions: 0,
      peakPlayers: 3,
      activeSeconds: steps * 10,
      quizMode: null,
    })
  })

  it('counts every match of a longer debate', async () => {
    const desk = new FakeDesk()
    const { room, tv } = await openWithPlayers(desk)
    await room.guest('Petra')
    await room.say(tv, {
      t: 'configDebate',
      patch: { roundsPerMatch: 3, matchesCount: 2 },
    })
    await room.say(tv, { t: 'startGame' })
    await debateUntil(room, tv, (state) => state.phase === 'scoreboard')
    expect(last(desk)).toMatchObject({ completed: true, rounds: 6, matches: 2 })
  })

  it('counts a quiz by the questions that were answered', async () => {
    const desk = new FakeDesk()
    const { room, tv } = await openWithPlayers(desk, {
      gameId: 'quiz',
      locale: 'en',
      contentPack: 'hr',
    })
    await room.say(tv, {
      t: 'configQuiz',
      patch: { tacticalMode: false, questionCount: 5 },
    })
    await room.say(tv, { t: 'startGame' })
    for (let question = 1; question <= 3; question += 1) {
      await untilReveal(room, tv)
      expect(last(desk).questions).toBe(question)
      // An answer that stays on screen is the same question.
      await room.say(tv, { t: 'quiz', action: { kind: 'hold_reveal' } })
      expect(last(desk).questions).toBe(question)
      await room.say(tv, { t: 'quiz', action: { kind: 'next_question' } })
    }
    expect(last(desk).completed).toBe(false)
    await room.say(tv, { t: 'quiz', action: { kind: 'finish_game' } })
    expect(last(desk)).toMatchObject({
      game: 'quiz',
      completed: true,
      questions: 3,
      rounds: 0,
      locale: 'en',
      contentPack: 'hr',
      quizMode: 'classic',
    })
  })

  it('leaves a game that was dropped before anything was played unfinished', async () => {
    const desk = new FakeDesk()
    const { room, tv } = await openWithPlayers(desk, { gameId: 'quiz' })
    await room.say(tv, { t: 'startGame' })
    await room.say(tv, { t: 'quiz', action: { kind: 'finish_game' } })
    await room.say(tv, { t: 'end' })
    await room.fireAlarm()
    expect(last(desk)).toMatchObject({ started: true, completed: false })
  })

  it('stays in one session for "continue", and opens the next for a new game', async () => {
    const desk = new FakeDesk()
    const { room, tv } = await openWithPlayers(desk, { gameId: 'quiz' })
    await room.say(tv, { t: 'startGame' })
    await untilReveal(room, tv)
    await room.say(tv, { t: 'quiz', action: { kind: 'finish_game' } })
    await room.say(tv, { t: 'quiz', action: { kind: 'continue_quiz' } })
    await untilReveal(room, tv)
    expect(desk.sessions()).toHaveLength(1)
    expect(last(desk).questions).toBe(2)

    // Straight from the scoreboard.
    await room.say(tv, { t: 'quiz', action: { kind: 'finish_game' } })
    vi.setSystemTime(EIGHT_PM + 60 * MINUTE)
    await room.say(tv, { t: 'startGame' })
    await untilReveal(room, tv)
    // By way of the lobby, with another game.
    await room.say(tv, { t: 'playAgain' })
    await room.say(tv, { t: 'selectGame', gameId: 'debate' })
    expect(desk.sessions()).toHaveLength(2)
    await room.say(tv, { t: 'startGame' })

    const [first, second, third, ...more] = desk.sessions()
    expect(more).toEqual([])
    expect(first).toMatchObject({ firstInRoom: true, questions: 2 })
    expect(second).toMatchObject({
      game: 'quiz',
      firstInRoom: false,
      openedHour: '2026-12-31T21:00:00.000Z',
      questions: 1,
      completed: false,
    })
    expect(third).toMatchObject({
      game: 'debate',
      firstInRoom: false,
      started: true,
      questions: 0,
    })
  })

  it('never names a collection of the host’s own', async () => {
    const desk = new FakeDesk()
    const { room, tv } = await openWithPlayers(desk, { gameId: 'quiz' })
    await room.say(tv, {
      t: 'loadCustomQuizCollection',
      title: 'Petrin rođendan',
      questions: [
        { kind: 'type', prompt: 'Koliko Petra ima godina?', answerText: '30' },
      ],
      customOnly: true,
    })
    await room.say(tv, { t: 'startGame' })
    await room.say(tv, { t: 'end' })
    expect(last(desk).packSlugs).toEqual([])
    expect(JSON.stringify(desk.reports)).not.toMatch(/Petr/)
  })

  it('names each official pack a mixed quiz has asked from', async () => {
    const pack = (slug: string) => ({
      id: `id-of-${slug}`,
      slug,
      gameId: 'quiz',
      locale: 'hr',
      title: slug,
      items: ['1', '2'].map((id) => ({
        id,
        kind: 'type',
        prompt: `Pitanje ${id} iz paketa ${slug}?`,
        answerText: 'da',
      })),
    })
    const packs = ['film-i-tv', 'zagreb-trivia', 'not-picked'].map(pack)
    vi.stubGlobal('fetch', async () => Response.json({ packs }))
    resetLivePacksCache()
    const desk = new FakeDesk()
    const room = await openGameRoom(
      { PARTY_ANALYTICS: desk, APP_API: 'https://api.example.test' },
      { gameId: 'quiz' },
    )
    const tv = await room.tv()
    await room.guest('Ivana')
    await room.say(tv, {
      t: 'configQuiz',
      patch: {
        customOnly: true,
        selectedOfficialPackIds: ['id-of-film-i-tv', 'id-of-zagreb-trivia'],
      },
    })
    await room.say(tv, { t: 'startGame' })
    await untilReveal(room, tv)
    expect(last(desk).packSlugs).toHaveLength(1)
    await room.say(tv, { t: 'quiz', action: { kind: 'next_question' } })
    await untilReveal(room, tv)
    expect([...last(desk).packSlugs].sort()).toEqual([
      'film-i-tv',
      'zagreb-trivia',
    ])
    expect(JSON.stringify(desk.reports)).not.toMatch(/Pitanje/)
  })
})

describe('the time a game room counts', () => {
  it('stops when the last phone has gone and goes on when one is back', async () => {
    const desk = new FakeDesk()
    const { room, tv, phones } = await openWithPlayers(desk)
    await room.say(tv, { t: 'startGame' })
    vi.advanceTimersByTime(MINUTE)
    await room.leave(phones[0]!)
    vi.advanceTimersByTime(MINUTE)
    await room.leave(phones[1]!)
    expect(last(desk).activeSeconds).toBe(120)

    // The TV alone is nobody playing.
    vi.advanceTimersByTime(5 * MINUTE)
    await room.say(tv, { t: 'debate', action: { kind: 'start_round' } })
    vi.advanceTimersByTime(5 * MINUTE)
    await room.guest('Ivana')
    vi.advanceTimersByTime(MINUTE)
    await room.say(tv, { t: 'debate', action: { kind: 'finish_game' } })
    expect(last(desk).activeSeconds).toBe(180)
  })

  it('takes ten minutes of a longer silence', async () => {
    const desk = new FakeDesk()
    const { room, tv } = await openWithPlayers(desk)
    await room.say(tv, { t: 'startGame' })
    vi.advanceTimersByTime(3 * 60 * MINUTE)
    await room.say(tv, { t: 'debate', action: { kind: 'finish_game' } })
    expect(last(desk).activeSeconds).toBe(600)
  })

  it('leaves out the scoreboard, the lobby and the hours before the room is deleted', async () => {
    const desk = new FakeDesk()
    const { room, tv } = await openWithPlayers(desk)
    vi.advanceTimersByTime(20 * MINUTE)
    await room.say(tv, { t: 'startGame' })
    vi.advanceTimersByTime(4 * MINUTE)
    await room.say(tv, { t: 'debate', action: { kind: 'start_round' } })
    vi.advanceTimersByTime(6 * 60 * MINUTE)
    const before = desk.reports.length
    await room.fireAlarm()
    expect(room.values.size).toBe(0)
    expect(desk.reports).toHaveLength(before + 1)
    expect(last(desk)).toMatchObject({ started: true, activeSeconds: 240 })
  })

  it('goes on from the saved counts when the room has slept', async () => {
    const desk = new FakeDesk()
    const { room, tv } = await openWithPlayers(desk, { gameId: 'quiz' })
    await room.say(tv, { t: 'startGame' })
    await untilReveal(room, tv)
    const told = last(desk)
    await room.restart()
    // The same answer, looked at again by a room that has just woken.
    await room.say(tv, { t: 'quiz', action: { kind: 'hold_reveal' } })
    await room.restart()
    vi.advanceTimersByTime(MINUTE)
    await room.say(tv, { t: 'quiz', action: { kind: 'finish_game' } })
    expect(desk.sessions()).toHaveLength(1)
    expect(last(desk)).toMatchObject({
      sessionId: told.sessionId,
      questions: 1,
      activeSeconds: told.activeSeconds + 60,
    })
  })

  it('opens one session for a room that began before there were counts', async () => {
    const desk = new FakeDesk()
    const room = await openGameRoom({ PARTY_ANALYTICS: desk })
    const screens = [await room.tv(), await room.tv(), await room.tv()]
    delete (room.values.get('game_room') as WithTally).tally
    desk.reports.length = 0
    for (const screen of screens) {
      await room.restart()
      await room.leave(screen)
    }
    expect(desk.sessions()).toHaveLength(1)
  })

  it('remembers that everybody left, even if it slept right after', async () => {
    const desk = new FakeDesk()
    const { room, tv, phones } = await openWithPlayers(desk)
    await room.say(tv, { t: 'startGame' })
    vi.advanceTimersByTime(MINUTE)
    for (const phone of phones) await room.leave(phone)
    await room.restart()
    vi.advanceTimersByTime(9 * MINUTE)
    await room.say(tv, { t: 'debate', action: { kind: 'finish_game' } })
    expect(last(desk).activeSeconds).toBe(60)
  })
})

describe('counting never gets in the way', () => {
  it('counts nothing on a home network', async () => {
    const room = await openGameRoom()
    const tv = await room.tv()
    await room.guest('Ivana')
    await room.guest('Marko')
    await room.say(tv, { t: 'startGame' })
    expect(tv.state().phase).toBe('playing')
    expect(JSON.stringify([...room.values.values()])).not.toContain('tally')
  })

  it.each([
    ['refuses', () => Promise.reject(new Error('worker is gone'))],
    [
      'throws',
      () => {
        throw new Error('no such entrypoint')
      },
    ],
    ['never answers', () => new Promise<unknown>(() => {})],
  ])('plays on when the DB Worker %s', async (_, answer) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const desk = new FakeDesk()
    desk.answer = answer
    const { room, tv, phones } = await openWithPlayers(desk, { gameId: 'quiz' })
    await room.say(tv, { t: 'startGame' })
    await untilReveal(room, tv)
    expect(tv.state().quiz?.phase).toBe('reveal')
    expect(phones[1]!.state().quiz?.phase).toBe('reveal')
    expect([...tv.got('error'), ...phones[0]!.got('error')]).toEqual([])
    await vi.advanceTimersByTimeAsync(TELL_TIMEOUT_MS)
    await room.settle()
    expect(warn).toHaveBeenCalledTimes(desk.reports.length)
    expect(String(warn.mock.calls)).not.toContain(ROOM_CODE)

    // What was lost is in the next one.
    desk.answer = async () => true
    await room.say(tv, { t: 'quiz', action: { kind: 'finish_game' } })
    expect(last(desk)).toMatchObject({ questions: 1, completed: true })
  })

  it('plays on when the storage refuses, and counts what it still knows', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const desk = new FakeDesk()
    const { room, tv, phones } = await openWithPlayers(desk)
    await room.say(tv, { t: 'startGame' })
    room.refuseWrites(true)
    vi.advanceTimersByTime(MINUTE)
    await room.leave(phones[0]!)
    await room.leave(phones[1]!)
    expect(tv.state().players.every((player) => !player.online)).toBe(true)
    expect(last(desk).activeSeconds).toBe(60)
  })

  it('tells nobody who played, in which room, or what was counted', async () => {
    const desk = new FakeDesk()
    const { room, tv, phones } = await openWithPlayers(desk)
    await room.say(tv, { t: 'startGame' })
    await debateUntil(room, tv, (state) => state.phase === 'scoreboard')
    await room.say(tv, { t: 'end' })
    await room.fireAlarm()
    const told = JSON.stringify(desk.reports)
    for (const secret of [
      ROOM_CODE,
      HOST_TOKEN,
      TV_TOKEN,
      'Ivana',
      'Marko',
      'secret-of',
    ]) {
      expect(told).not.toContain(secret)
    }
    const shown = JSON.stringify([tv, ...phones].map((screen) => screen.sent))
    expect(shown).not.toContain('tally')
    for (const { sessionId } of desk.sessions()) {
      expect(shown).not.toContain(sessionId)
    }
  })

  it('opens no more than so many sessions for a page that starts games in a loop', () => {
    const room = createGameRoomState('C', 'H', 'T', 'quiz', EIGHT_PM)
    const ids = new Set<string>()
    for (let start = 0; start < MAX_SESSIONS_PER_ROOM + 20; start += 1) {
      room.phase = 'playing'
      const report = tallyRoom(room, 2, EIGHT_PM, 'start')
      if (report !== null) ids.add(report.sessionId)
      room.phase = 'scoreboard'
      tallyRoom(room, 2, EIGHT_PM)
    }
    expect(ids.size).toBe(MAX_SESSIONS_PER_ROOM)
  })
})
