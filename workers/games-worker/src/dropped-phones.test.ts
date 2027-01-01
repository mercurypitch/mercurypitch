// ============================================================
// Dropped phones — nobody loses a vote or an answer to a locked screen
// ============================================================

import { beforeEach, describe, expect, it } from 'vitest'
import { QUIZ_DECK_HR } from '../games/quiz/content-hr'
import type { QuizChoiceQuestion, QuizFlavorId } from '../games/quiz/types'
import { AWAY_GRACE_MS } from './presence'
import type { DebateAction, QuizAction } from './protocol'
import type { GameRoomState, RoomOutcome } from './room-core'
import { activeRoomAlarmAt, createGameRoomState, handleDebateAction, handleQuizAction, handleRoomPresenceChange, joinPlayer, setRoomPlayerFlavor, startRoomGame, tickRoomTimer, toRecipientState, updateDebateConfig, updateQuizConfig, } from './room-core'

const TV = { kind: 'tv' } as const
const VOTE_MS = 22_000
const GUESS_MS = 25_000
/** A round from its start to its vote, with the times a room opens with. */
const SPEECHES_MS = (15 + 45 + 20) * 1000
const CHOICE = QUIZ_DECK_HR.questions.find(
  (q): q is QuizChoiceQuestion => q.kind === 'choice',
)!

/** A room whose phones come and go, on a clock the test moves. */
class Party {
  now = 1_000
  readonly room: GameRoomState
  readonly online: Set<string>
  private seed = 4242

  constructor(game: 'debate' | 'quiz', players: number) {
    this.room = createGameRoomState(
      'DROP2345',
      'HOSTTOKEN12345678901',
      'TVTOKEN1234567890123',
      game,
      this.now,
    )
    for (let n = 1; n <= players; n += 1) {
      joinPlayer(this.room, `dropped-phone-secret-${n}`, `Igrač ${n}`)
    }
    this.online = new Set(this.room.players.map((p) => p.id))
  }

  readonly rng = (): number => {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296
    return this.seed / 4294967296
  }

  start(): void {
    startRoomGame(this.room, TV, this.online, this.rng, this.now)
  }

  wait(ms: number): void {
    this.now += ms
  }

  /** The room hears that these phones are gone. */
  drop(...ids: string[]): void {
    for (const id of ids) this.online.delete(id)
    handleRoomPresenceChange(this.room, this.online, this.now)
  }

  /** They have said hello again. */
  back(...ids: string[]): void {
    for (const id of ids) this.online.add(id)
    handleRoomPresenceChange(this.room, this.online, this.now)
  }

  debate(action: DebateAction, guestId?: string): RoomOutcome {
    const actor =
      guestId === undefined ? TV : ({ kind: 'guest', guestId } as const)
    return handleDebateAction(
      this.room,
      actor,
      action,
      this.online,
      this.now,
      this.rng,
    )
  }

  quiz(action: QuizAction, guestId?: string): RoomOutcome {
    const actor =
      guestId === undefined ? TV : ({ kind: 'guest', guestId } as const)
    return handleQuizAction(
      this.room,
      actor,
      action,
      this.online,
      this.now,
      this.rng,
    )
  }

  /** The room's own alarm goes off. */
  timeUp(): void {
    const at = activeRoomAlarmAt(this.room, this.now)
    if (at === null) throw new Error('no countdown is running')
    this.now = at
    tickRoomTimer(this.room, this.online, this.now, this.rng)
  }

  see(guestId: string | null = null) {
    const presence = { tvOnline: true, tvReady: true, online: this.online }
    return toRecipientState(this.room, presence, guestId, this.now)
  }
}

describe('a vote in Bez Filtera', () => {
  let party: Party
  /** The three who aren't on stage. */
  let first: string
  let second: string
  let third: string

  beforeEach(() => {
    party = new Party('debate', 5)
    updateDebateConfig(party.room, TV, {
      matchesCount: 1,
      roundsPerMatch: 1,
      personaMode: 'secret',
    })
    party.start()
    const { sideA, sideB } = party.room.debate!.match!
    const audience = party.room.players
      .map((p) => p.id)
      .filter((id) => id !== sideA.guestId && id !== sideB.guestId)
    first = audience[0]!
    second = audience[1]!
    third = audience[2]!
    party.debate({ kind: 'start_round' })
    party.debate({ kind: 'skip_prep' })
  })

  const match = () => party.room.debate!.match!
  const openVote = (): void => {
    party.debate({ kind: 'finish_turn' })
    party.debate({ kind: 'finish_turn' })
  }

  it('waits for a phone that dropped, and closes once it is back and has voted', () => {
    openVote()
    const endsAt = match().phaseEndsAt
    party.wait(2_000)
    party.drop(third)
    party.debate({ kind: 'vote', side: 'a' }, first)
    party.debate({ kind: 'vote', side: 'a' }, second)
    expect(match().phase).toBe('voting')
    expect(match().phaseEndsAt).toBe(endsAt)
    expect(party.see().debate).toMatchObject({
      voteCount: 2,
      eligibleVoterCount: 3,
    })

    party.wait(4_000)
    party.back(third)
    expect(party.see(third).debate).toMatchObject({
      phase: 'voting',
      myVote: null,
      myDebater: null,
    })
    expect(party.debate({ kind: 'vote', side: 'b' }, third)).toEqual({
      ok: true,
      nextAlarmAt: null,
    })
    expect(party.see().debate).toMatchObject({
      phase: 'round_result',
      votesA: 2,
      votesB: 1,
    })
  })

  it('takes the vote of a phone that dropped before the vote began', () => {
    party.drop(first)
    party.wait(3_000)
    openVote()
    party.debate({ kind: 'vote', side: 'a' }, second)
    party.debate({ kind: 'vote', side: 'a' }, third)
    expect(match().phase).toBe('voting')

    party.back(first)
    expect(party.debate({ kind: 'vote', side: 'a' }, first).ok).toBe(true)
    expect(match().phase).toBe('round_result')
  })

  it('ends on its countdown, or on the host’s button, when the phone stays away', () => {
    openVote()
    party.drop(third)
    party.debate({ kind: 'vote', side: 'b' }, first)
    party.debate({ kind: 'vote', side: 'b' }, second)
    const waiting = structuredClone(party.room)

    party.timeUp()
    expect(party.see().debate).toMatchObject({
      phase: 'round_result',
      votesB: 2,
      lastRoundOutcome: { winner: 'b' },
    })

    const closed = handleDebateAction(
      waiting,
      { kind: 'guest', guestId: 'g1' },
      { kind: 'close_vote' },
      party.online,
      party.now,
    )
    expect(closed.ok).toBe(true)
    expect(waiting.debate!.match!.phase).toBe('round_result')
  })

  it('keeps its countdown when every screen in the audience locked at once', () => {
    party.drop(first, second, third)
    openVote()
    expect(match().phaseEndsAt).toBe(party.now + VOTE_MS)
    expect(party.see().debate!.eligibleVoterCount).toBe(3)

    party.wait(5_000)
    party.back(second)
    party.debate({ kind: 'vote', side: 'a' }, second)
    expect(match().phase).toBe('voting')
    party.timeUp()
    expect(party.see().debate).toMatchObject({
      phase: 'round_result',
      votesA: 1,
      votesB: 0,
    })
  })

  it('still gets a countdown when the whole audience left long ago', () => {
    party.drop(first, second, third)
    party.wait(AWAY_GRACE_MS * 10)
    openVote()
    expect(match().phaseEndsAt).toBe(party.now + VOTE_MS)
    party.timeUp()
    expect(party.see().debate!.lastRoundOutcome!.winner).toBe('tie')
  })

  it('waits for a phone that was laid down to listen to the speeches', () => {
    // Locked some time before the round began, as on a long result screen.
    party.drop(third)
    party.wait(AWAY_GRACE_MS - 1_000)
    party.wait(SPEECHES_MS - 20_000)
    openVote()
    expect(party.see().debate!.eligibleVoterCount).toBe(3)
    party.wait(15_000)
    party.debate({ kind: 'vote', side: 'a' }, first)
    party.debate({ kind: 'vote', side: 'a' }, second)
    expect(match().phase).toBe('voting')

    party.back(third)
    party.debate({ kind: 'vote', side: 'b' }, third)
    expect(party.see().debate).toMatchObject({
      phase: 'round_result',
      votesA: 2,
      votesB: 1,
    })
  })

  it('goes by the host’s own speech times', () => {
    party.room.debateConfig.speechSec = 120
    party.drop(third)
    party.wait(AWAY_GRACE_MS + SPEECHES_MS + 30_000)
    openVote()
    expect(party.see().debate!.eligibleVoterCount).toBe(3)
  })

  it('doesn’t wait for somebody who left a while ago', () => {
    party.drop(third)
    party.wait(AWAY_GRACE_MS + SPEECHES_MS)
    openVote()
    expect(party.see().debate!.eligibleVoterCount).toBe(2)
    party.debate({ kind: 'vote', side: 'a' }, first)
    expect(match().phase).toBe('voting')
    party.debate({ kind: 'vote', side: 'b' }, second)
    expect(match().phase).toBe('round_result')
  })

  it('waits the same way while the audience guesses the secret personas', () => {
    openVote()
    for (const id of [first, second, third]) {
      party.debate({ kind: 'vote', side: 'a' }, id)
    }
    party.debate({ kind: 'next_step' })
    expect(match().phase).toBe('persona_guess')
    const { personaId: guessA } = match().sideA
    const { personaId: guessB } = match().sideB

    party.drop(third)
    party.debate({ kind: 'guess', guessA, guessB }, first)
    party.debate({ kind: 'guess', guessA, guessB }, second)
    expect(match().phase).toBe('persona_guess')
    expect(match().phaseEndsAt).toBe(party.now + GUESS_MS)
    expect(party.see().debate).toMatchObject({
      guessCount: 2,
      eligibleVoterCount: 3,
    })

    party.wait(8_000)
    party.back(third)
    party.debate({ kind: 'guess', guessA, guessB }, third)
    expect(match().phase).toBe('match_result')
    expect(match().guessResults).toHaveLength(3)
  })
})

describe('a question in Kviz na Eks', () => {
  /** A quiz in its first question, with a known right answer. */
  function askedAt(answerSec: number, flavors: QuizFlavorId[]): Party {
    const party = new Party('quiz', flavors.length)
    flavors.forEach((flavor, n) =>
      setRoomPlayerFlavor(party.room, `g${n + 1}`, flavor),
    )
    updateQuizConfig(party.room, TV, {
      answerSec,
      questionCount: 5,
      waitForRead: false,
      tacticalMode: false,
    })
    party.start()
    party.timeUp()
    party.room.quiz!.round!.question = CHOICE
    return party
  }

  const TRIO: QuizFlavorId[] = [
    'ljuti-feferon',
    'gorki-genijalac',
    'hladni-spricer',
  ]
  const round = (party: Party) => party.room.quiz!.round!
  const answer = (party: Party, guestId: string): RoomOutcome =>
    party.quiz(
      { kind: 'submit_answer', choiceIndex: CHOICE.correctIndex },
      guestId,
    )

  it('waits for a phone that dropped, and closes once it is back and has answered', () => {
    const party = askedAt(30, TRIO)
    const endsAt = round(party).phaseEndsAt
    party.wait(3_000)
    party.drop('g3')
    answer(party, 'g1')
    answer(party, 'g2')
    expect(round(party).phase).toBe('answering')
    expect(round(party).phaseEndsAt).toBe(endsAt)
    expect(party.see().quiz).toMatchObject({
      answeredCount: 2,
      totalPlayersCount: 3,
    })

    party.wait(6_000)
    party.back('g3')
    expect(answer(party, 'g3').ok).toBe(true)
    expect(round(party).phase).toBe('reveal')
    expect(party.see().quiz!.answerRows).toHaveLength(3)
  })

  it('gives a phone the rest of the countdown when it drops after everyone else answered', () => {
    const party = askedAt(30, TRIO)
    const endsAt = round(party).phaseEndsAt
    answer(party, 'g1')
    answer(party, 'g2')
    party.wait(4_000)
    party.drop('g3')
    expect(round(party).phaseEndsAt).toBe(endsAt)

    party.timeUp()
    expect(party.now).toBe(endsAt)
    expect(round(party).phase).toBe('reveal')
  })

  it('closes on the host’s button without the phone that dropped', () => {
    const party = askedAt(30, TRIO)
    party.drop('g3')
    answer(party, 'g1')
    answer(party, 'g2')
    party.quiz({ kind: 'close_question' })
    expect(round(party).phase).toBe('reveal')
  })

  it('doesn’t run a ten-minute countdown for dropped phones alone', () => {
    const party = askedAt(600, TRIO)
    party.wait(10_000)
    party.drop('g3')
    const droppedAt = party.now
    party.wait(5_000)
    answer(party, 'g1')
    // Somebody connected is still thinking: the clock is theirs.
    expect(round(party).phaseEndsAt).toBeGreaterThan(party.now + 500_000)
    party.wait(5_000)
    answer(party, 'g2')
    expect(round(party).phase).toBe('answering')
    expect(round(party).phaseEndsAt).toBe(droppedAt + AWAY_GRACE_MS)

    party.timeUp()
    expect(round(party).phase).toBe('reveal')
  })

  it('leaves half a minute to come back when a phone has been gone for a while', () => {
    const party = askedAt(600, TRIO)
    party.drop('g3')
    party.wait(AWAY_GRACE_MS - 1_000)
    answer(party, 'g1')
    answer(party, 'g2')
    expect(round(party).phaseEndsAt).toBe(party.now + 30_000)
  })

  it('doesn’t wait for somebody who left a while ago', () => {
    const party = askedAt(600, TRIO)
    party.drop('g3')
    party.wait(AWAY_GRACE_MS)
    expect(party.see().quiz!.totalPlayersCount).toBe(2)
    answer(party, 'g1')
    party.quiz({ kind: 'skip_shield' }, 'g2')
    expect(round(party).phase).toBe('reveal')
  })

  it('never counts more answers than players', () => {
    const party = askedAt(600, TRIO)
    answer(party, 'g1')
    answer(party, 'g2')
    party.drop('g1')
    party.wait(AWAY_GRACE_MS)
    expect(party.see().quiz).toMatchObject({
      answeredCount: 2,
      totalPlayersCount: 3,
    })
  })

  it('keeps the stakes open for a phone that dropped, for as long as they last', () => {
    const party = askedAt(30, TRIO)
    updateTactical(party)
    party.drop('g3')
    party.quiz({ kind: 'commit_stake', choice: 'normal' }, 'g1')
    party.quiz({ kind: 'commit_stake', choice: 'normal' }, 'g2')
    expect(round(party).phase).toBe('stake_select')

    party.wait(2_000)
    party.back('g3')
    party.quiz({ kind: 'commit_stake', choice: 'duplo' }, 'g3')
    expect(round(party).phase).toBe('answering')
    expect(round(party).submissions['g3']!.commit).toBe('duplo')
  })

  it('wakes a sleeping Spavalica in time when the only one awake dropped', () => {
    const party = askedAt(600, ['kremasti-spavalica', 'ljuti-feferon'])
    updateTactical(party)
    party.quiz({ kind: 'commit_stake', choice: 'moc' }, 'g1')
    party.drop('g2')
    const droppedAt = party.now
    party.timeUp()
    expect(round(party)).toMatchObject({
      phase: 'answering',
      submissions: { g1: { sleeping: true } },
    })
    expect(round(party).phaseEndsAt).toBe(droppedAt + AWAY_GRACE_MS)

    party.timeUp()
    expect(round(party).submissions['g1']!.sleeping).toBe(false)
    expect(answer(party, 'g1').ok).toBe(true)
  })

  /** On to a round with stakes and the same known answer, before anybody has
   * put any down. */
  function updateTactical(party: Party): void {
    party.room.quizConfig.tacticalMode = true
    party.room.quiz!.duploCharges = { g1: 2, g2: 2, g3: 2 }
    party.room.quiz!.mocCharges = { g1: 2, g2: 2, g3: 2 }
    party.quiz({ kind: 'close_question' })
    party.quiz({ kind: 'next_question' })
    party.quiz({ kind: 'start_answering' })
    party.wait(2_000)
    party.quiz({ kind: 'start_answering' })
    party.quiz({ kind: 'close_question' })
    party.quiz({ kind: 'next_question' })
    party.quiz({ kind: 'start_answering' })
    expect(round(party).phase).toBe('stake_select')
    round(party).question = CHOICE
  }
})
