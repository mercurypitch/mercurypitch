// ============================================================
// Test rooms — a party room and hosts who click a whole game through
// ============================================================

import type { PublicPartyGamePack } from '../../../../src/lib/party-game-packs'
import { countPlayed, lobbyContentOf } from '../../client/pack-selection'
import type { DebatePhase } from '../../games/debate/types'
import type { QuizPhase } from '../../games/quiz/types'
import type { PlayableGameId } from '../../games/registry'
import type { GamesLocale } from '../i18n'
import { filterLivePacks, summarizeLivePacks } from '../live-packs'
import { executeStartGame } from '../live-packs-room'
import type { DebateAction, PublicRoomState, QuizAction } from '../protocol'
import type { GameRoomState, LiveRoomPackExtra, RoomActor, RoomOutcome, } from '../room-core'
import { createGameRoomState, handleDebateAction, handleQuizAction, joinPlayer, startRoomGame, toRecipientState, } from '../room-core'

export const HOST = { kind: 'guest', guestId: 'g1' } as const
export const GUEST = { kind: 'guest', guestId: 'g2' } as const

/** Time between two clicks: past the guard that keeps stakes open a moment. */
const CLICK_MS = 2_000

export interface PartyRoom {
  room: GameRoomState
  online: Set<string>
  /** Time of the latest click. */
  now: number
}

type Rng = () => number

const first: Rng = () => 0

export function partyRoom(
  gameId: PlayableGameId,
  playerCount: number,
  locale: GamesLocale = 'hr',
): PartyRoom {
  const room = createGameRoomState(
    'ABCD2345',
    'HOSTTOKEN12345678901',
    'TVTOKEN1234567890123',
    gameId,
    1000,
    undefined,
    locale,
  )
  for (let i = 1; i <= playerCount; i += 1) {
    joinPlayer(room, `secret-player-key-${i}-0000`, `Player ${i}`)
  }
  return { room, online: new Set(room.players.map((p) => p.id)), now: 1000 }
}

export function seededRng(seed: number): Rng {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

export function startGame(
  party: PartyRoom,
  rng: Rng = first,
  liveExtra?: LiveRoomPackExtra,
): void {
  const { room, online } = party
  party.now += CLICK_MS
  const outcome = startRoomGame(room, HOST, online, rng, party.now, liveExtra)
  if (!outcome.ok) throw new Error(`start: ${outcome.error}`)
}

/** A published Croatian pack with numbered items. */
export function publishedPack(
  gameId: PlayableGameId,
  slug: string,
  size: number,
): PublicPartyGamePack {
  const numbers = Array.from({ length: size }, (_, i) => i + 1)
  return {
    id: `p-${slug}`,
    slug,
    gameId,
    locale: 'hr',
    title: `Paket ${slug}`,
    description: '',
    schemaVersion: 1,
    revision: 1,
    items:
      gameId === 'quiz'
        ? numbers.map((n) => ({
            id: `q${n}`,
            kind: 'type' as const,
            prompt: `${slug}: pitanje broj ${n}?`,
            answerText: `Odgovor ${n}`,
            hint: '',
          }))
        : numbers.map((n) => ({
            id: `d${n}`,
            statement: `${slug}: tvrdnja broj ${n}`,
            stanceA: 'Za',
            stanceB: 'Protiv',
          })),
    publishedAt: null,
    updatedAt: '',
  }
}

/** The ids in a room's history, without the entries for what the items say. */
export function playedIds(history: readonly string[]): string[] {
  return history.filter((entry) => !entry.startsWith('words:'))
}

/** Starts a game the way the room does, once it has read the published packs. */
export async function startWithPacks(
  party: PartyRoom,
  packs: readonly PublicPartyGamePack[],
  rng: Rng = first,
): Promise<void> {
  party.now += CLICK_MS
  const outcome = await executeStartGame({
    getRoom: () => party.room,
    actor: HOST,
    hasApi: true,
    fetchPacks: () => Promise.resolve([...packs]),
    getOnline: () => party.online,
    now: () => party.now,
    rng,
  })
  if (!outcome.ok) throw new Error(`start: ${outcome.error}`)
}

/** The state as one phone gets it, or the TV for `null`. */
export function viewFor(
  { room, online }: PartyRoom,
  guestId: string | null,
): PublicRoomState {
  return toRecipientState(
    room,
    { tvOnline: true, tvReady: true, online },
    guestId,
  )
}

/** "Još neodigrano" on the host phone: what is left to play, and the whole selection. */
export function freshInLobby(
  party: PartyRoom,
  published: readonly PublicPartyGamePack[] = [],
): [fresh: number, total: number] {
  const view = viewFor(party, party.room.players.find((p) => p.isHost)!.id)
  const packs = filterLivePacks(published, {
    gameId: view.gameId,
    locale: view.contentPack,
  })
  const content = lobbyContentOf(view, summarizeLivePacks(packs))
  const played = countPlayed(content, view.seenBySource!)
  return [content.total - played, content.total]
}

/** Sends a quiz action and returns the answer, refusals included. */
export function tryQuiz(
  party: PartyRoom,
  action: QuizAction,
  actor: RoomActor = HOST,
  rng: Rng = first,
): RoomOutcome {
  const { room, online } = party
  party.now += CLICK_MS
  return handleQuizAction(room, actor, action, online, party.now, rng)
}

export function quizAct(
  party: PartyRoom,
  action: QuizAction,
  rng: Rng = first,
  actor: RoomActor = HOST,
): void {
  const outcome = tryQuiz(party, action, actor, rng)
  if (!outcome.ok) throw new Error(`${action.kind}: ${outcome.error}`)
}

const QUIZ_CLICKS: Record<QuizPhase, QuizAction> = {
  topic_spin: { kind: 'start_answering' },
  stake_select: { kind: 'start_answering' },
  final_wager: { kind: 'start_answering' },
  reading: { kind: 'start_answering' },
  answering: { kind: 'close_question' },
  reveal: { kind: 'next_question' },
}

/** Clicks the open quiz forward until it reaches `phase`. */
export function quizUntil(
  party: PartyRoom,
  phase: QuizPhase,
  rng: Rng = first,
): void {
  while (party.room.quiz!.round!.phase !== phase) {
    quizAct(party, QUIZ_CLICKS[party.room.quiz!.round!.phase], rng)
  }
}

export interface PlayedQuiz {
  questions: string[]
  topics: string[]
  /** Text of the room notice as each question opened. */
  notices: (string | null)[]
}

/** Plays the open quiz to the scoreboard and returns what it showed. */
export function playQuiz(party: PartyRoom, rng: Rng): PlayedQuiz {
  const shown: PlayedQuiz = { questions: [], topics: [], notices: [] }
  while (party.room.phase === 'playing') {
    const round = party.room.quiz!.round!
    if (round.phase === 'topic_spin') {
      shown.questions.push(round.question.id)
      shown.topics.push(round.topicId)
      shown.notices.push(party.room.notice?.text ?? null)
    }
    quizAct(party, QUIZ_CLICKS[round.phase], rng)
  }
  return shown
}

/** Sends a debate action and returns the answer, refusals included. */
export function tryDebate(
  party: PartyRoom,
  action: DebateAction,
  actor: RoomActor = HOST,
  rng: Rng = first,
): RoomOutcome {
  const { room, online } = party
  party.now += CLICK_MS
  return handleDebateAction(room, actor, action, online, party.now, rng)
}

export function debateAct(
  party: PartyRoom,
  action: DebateAction,
  rng: Rng = first,
  actor: RoomActor = HOST,
): void {
  const outcome = tryDebate(party, action, actor, rng)
  if (!outcome.ok) throw new Error(`${action.kind}: ${outcome.error}`)
}

const DEBATE_CLICKS: Record<DebatePhase, DebateAction> = {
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

/** Clicks the open debate forward until it reaches `phase`. */
export function debateUntil(
  party: PartyRoom,
  phase: DebatePhase,
  rng: Rng = first,
): void {
  while (party.room.debate!.match!.phase !== phase) {
    debateAct(party, DEBATE_CLICKS[party.room.debate!.match!.phase], rng)
  }
}

export interface PlayedDebate {
  prompts: string[]
  topics: string[]
  twists: string[]
  /** Text of the room notice as each prompt was debated. */
  notices: (string | null)[]
  /** One entry per match: `guestId` to persona. */
  casts: Record<string, string>[]
  /** One entry per match: the two guest ids, sorted. */
  pairs: string[]
}

/** Plays the open debate to the scoreboard and returns what it showed. */
export function playDebate(party: PartyRoom, rng: Rng): PlayedDebate {
  const shown: PlayedDebate = {
    prompts: [],
    topics: [],
    twists: [],
    notices: [],
    casts: [],
    pairs: [],
  }
  while (party.room.phase === 'playing') {
    const match = party.room.debate!.match!
    const { sideA, sideB } = match
    if (match.phase === 'match_intro') {
      shown.pairs.push([sideA.guestId, sideB.guestId].sort().join('|'))
    }
    if (match.phase === 'twist_reveal') shown.twists.push(match.twist!.id)
    if (match.phase === 'arguing') {
      shown.prompts.push(match.promptId)
      shown.topics.push(match.topicId)
      shown.notices.push(party.room.notice?.text ?? null)
    }
    if (match.phase === 'match_result') {
      shown.casts.push({
        [sideA.guestId]: sideA.personaId,
        [sideB.guestId]: sideB.personaId,
      })
    }
    debateAct(party, DEBATE_CLICKS[match.phase], rng)
  }
  return shown
}
