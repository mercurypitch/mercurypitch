// ============================================================
// Games room core — shared lobby, players, hosts, game switching & redaction
// ============================================================
//
// Pure functions over one GameRoomState object. Shared across all party games
// hosted on /games so every game reuses join, reconnect, host handoff, scores,
// and replay without touching Durable Object APIs.

import type { WithTally } from '../../party-shared/src/play-tally'
import { cleanName } from '../../party-shared/src/room-codes'
import type { PartyThemeId } from '../../party-shared/src/themes'
import { DEFAULT_PARTY_THEME, isPartyThemeId, } from '../../party-shared/src/themes'
import { selectionForNewLanguage } from '../games/content-sources'
import type { CustomDebatePromptInput, DebateActor, DebateOutcome, DebateRoomPlayer, } from '../games/debate/debate-core'
import { addCustomDebatePrompt, applyDebateAction, clearCustomDebateCollection, dropCustomDebateCollection, loadCustomDebateCollection, putCustomDebateCollection, removeCustomDebatePrompt, sanitizeDebateConfig, startDebateSession, tickDebateTimer, toPublicDebateView, } from '../games/debate/debate-core'
import type { DebatePoolEntry } from '../games/debate/prompt-pool'
import type { DebateConfig, DebatePersonaId, DebateSessionState, } from '../games/debate/types'
import { DEFAULT_DEBATE_CONFIG } from '../games/debate/types'
import type { RoomFreshness } from '../games/freshness'
import { emptyFreshness } from '../games/freshness'
import type { NoticeHost } from '../games/notice'
import { setNotice } from '../games/notice'
import type { CustomQuizQuestionInput } from '../games/quiz/quiz-core'
import { addCustomQuizQuestion, applyQuizAction, clearCustomQuizCollection, defaultFlavorForIndex, dropCustomQuizCollection, initLateJoinerTacticalCharges, loadCustomQuizCollection, nextQuizAlarmAt, onQuizPresenceChange, putCustomQuizCollection, removeCustomQuizQuestion, sanitizeQuizConfig, setPlayerFlavor, setPlayerTeam, startQuizSession, tickQuizTimer, toPublicQuizView, } from '../games/quiz/quiz-core'
import type { QuizConfig, QuizFlavorId, QuizQuestion, QuizSessionState, QuizTeamId, } from '../games/quiz/types'
import { DEFAULT_QUIZ_CONFIG } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from './i18n'
import { DEFAULT_GAMES_LOCALE, isGamesLocale } from './i18n'
import { noteWhoIsAway } from './presence'
import type { DebateAction, GamesErrorCode, PublicPlayer, PublicRoomState, QuizAction, RoomPhase, } from './protocol'
import { GAMES_LIMITS } from './protocol'
import { forgetContentLanguage, forgetHistory, seenBySource, } from './room-freshness'

export interface RoomPlayer extends DebateRoomPlayer {
  secret: string
  flavorId: QuizFlavorId
  teamId: QuizTeamId | null
  lastPersonaId: DebatePersonaId | null
}

/** `tally` is what the room counts of its own play (room-tally.ts). It stays
 * on the server: toRecipientState names every field a screen gets. */
export interface GameRoomState extends RoomFreshness, NoticeHost, WithTally {
  version: 1
  code: string
  createdAt: number
  lastActiveAt: number
  hostToken: string
  tvToken: string
  gameId: PlayableGameId
  theme: PartyThemeId
  locale: GamesLocale
  contentPack: GamesLocale
  phase: RoomPhase
  scoreboardOpen: boolean
  players: RoomPlayer[]
  debateConfig: DebateConfig
  debate: DebateSessionState | null
  quizConfig: QuizConfig
  quiz: QuizSessionState | null
}

export interface RoomPresence {
  tvOnline: boolean
  tvReady: boolean
  online: ReadonlySet<string>
}

export type RoomActor = DebateActor
export type RoomOutcome = DebateOutcome

const OK: RoomOutcome = { ok: true }
const fail = (error: GamesErrorCode): RoomOutcome => ({ ok: false, error })

export function isPlayableGame(raw: unknown): raw is PlayableGameId {
  return raw === 'debate' || raw === 'quiz'
}

export function createGameRoomState(
  code: string,
  hostToken: string,
  tvToken: string,
  gameId: PlayableGameId,
  now: number,
  theme: PartyThemeId = DEFAULT_PARTY_THEME,
  locale: GamesLocale = DEFAULT_GAMES_LOCALE,
  contentPack: GamesLocale = locale,
): GameRoomState {
  const safeLocale = isGamesLocale(locale) ? locale : DEFAULT_GAMES_LOCALE
  const safePack = isGamesLocale(contentPack) ? contentPack : safeLocale
  return {
    version: 1,
    code,
    createdAt: now,
    lastActiveAt: now,
    hostToken,
    tvToken,
    gameId,
    theme: isPartyThemeId(theme) ? theme : DEFAULT_PARTY_THEME,
    locale: safeLocale,
    contentPack: safePack,
    phase: 'lobby',
    scoreboardOpen: false,
    players: [],
    debateConfig: {
      ...DEFAULT_DEBATE_CONFIG,
      selectedTopicIds: [],
      customPrompts: [],
    },
    debate: null,
    quizConfig: {
      ...DEFAULT_QUIZ_CONFIG,
      deckId: safePack === 'en' ? 'en-starter' : 'hr-starter',
      selectedTopicIds: [],
      customQuestions: [],
    },
    quiz: null,
    notice: null,
    ...emptyFreshness(),
  }
}

export function touchRoom(state: GameRoomState, now: number): void {
  state.lastActiveAt = now
}

export function isHost(state: GameRoomState, guestId: string): boolean {
  return state.players.some((p) => p.id === guestId && p.isHost)
}

function isHostLike(state: GameRoomState, actor: RoomActor): boolean {
  return actor.kind === 'tv' || isHost(state, actor.guestId)
}

export function joinPlayer(
  state: GameRoomState,
  secret: string,
  rawName: string,
  asHost = false,
): { ok: true; player: RoomPlayer } | { ok: false; error: GamesErrorCode } {
  if (state.phase === 'ended') return { ok: false, error: 'ended' }
  const known = state.players.find((p) => p.secret === secret)
  if (known !== undefined) {
    if (rawName.trim() !== '') {
      known.name = cleanName(rawName, GAMES_LIMITS.maxNameLength, 'Igrač')
    }
    if (asHost) {
      for (const p of state.players) p.isHost = p.id === known.id
    }
    return { ok: true, player: known }
  }
  if (state.players.length >= GAMES_LIMITS.maxGuests) {
    return { ok: false, error: 'room_full' }
  }
  const shouldHost = asHost || state.players.length === 0
  if (shouldHost) {
    for (const p of state.players) p.isHost = false
  }
  const player: RoomPlayer = {
    id: `g${state.players.length + 1}`,
    secret,
    name: cleanName(rawName, GAMES_LIMITS.maxNameLength, 'Igrač'),
    isHost: shouldHost,
    points: 0,
    matchesWon: 0,
    roundsWon: 0,
    guessesCorrect: 0,
    flavorId: defaultFlavorForIndex(state.players.length),
    teamId: null,
    lastPersonaId: null,
  }
  state.players.push(player)
  if (
    state.gameId === 'quiz' &&
    state.phase === 'playing' &&
    state.quiz !== null
  ) {
    initLateJoinerTacticalCharges(state, state.quiz, player)
  }
  return { ok: true, player }
}

export function renamePlayer(
  state: GameRoomState,
  guestId: string,
  rawName: string,
): RoomOutcome {
  const player = state.players.find((p) => p.id === guestId)
  if (player === undefined) return fail('not_joined')
  player.name = cleanName(rawName, GAMES_LIMITS.maxNameLength, 'Igrač')
  return OK
}

export function setRoomPlayerFlavor(
  state: GameRoomState,
  guestId: string,
  flavorId: unknown,
): RoomOutcome {
  if (state.phase !== 'lobby') return fail('invalid_action')
  return setPlayerFlavor(state, guestId, flavorId)
}

export function setRoomPlayerTeam(
  state: GameRoomState,
  guestId: string,
  teamId: unknown,
): RoomOutcome {
  if (state.phase !== 'lobby') return fail('invalid_action')
  return setPlayerTeam(state, guestId, teamId)
}

export function makePlayerHost(
  state: GameRoomState,
  actor: RoomActor,
  guestId: string,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  const target = state.players.find((p) => p.id === guestId)
  if (target === undefined) return fail('invalid_action')
  for (const p of state.players) {
    p.isHost = p.id === target.id
  }
  setNotice(
    state,
    state.locale === 'en'
      ? `New host: ${target.name}`
      : `Novi domaćin: ${target.name}`,
  )
  return OK
}

export function setRoomTheme(
  state: GameRoomState,
  actor: RoomActor,
  theme: unknown,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (!isPartyThemeId(theme)) return fail('bad_message')
  state.theme = theme
  return OK
}

export function setRoomLocale(
  state: GameRoomState,
  actor: RoomActor,
  locale: unknown,
  contentPack?: unknown,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase === 'ended') return fail('ended')
  if (!isGamesLocale(locale)) return fail('bad_message')
  const nextPack: GamesLocale = isGamesLocale(contentPack)
    ? contentPack
    : state.contentPack
  const packChanged = nextPack !== state.contentPack
  state.locale = locale
  state.contentPack = nextPack
  if (packChanged) {
    const { debateConfig, quizConfig } = state
    forgetContentLanguage(state)
    state.debateConfig = sanitizeDebateConfig(
      debateConfig,
      selectionForNewLanguage(debateConfig, debateConfig.customPrompts),
      nextPack,
    )
    state.quizConfig = sanitizeQuizConfig(
      quizConfig,
      {
        ...selectionForNewLanguage(quizConfig, quizConfig.customQuestions),
        ...(nextPack === 'en' ? { voiceHost: false } : {}),
      },
      nextPack,
    )
  }
  return OK
}

export function selectGame(
  state: GameRoomState,
  actor: RoomActor,
  gameId: PlayableGameId,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase === 'ended') return fail('ended')
  state.gameId = gameId
  state.phase = 'lobby'
  state.scoreboardOpen = false
  state.debate = null
  state.quiz = null
  state.notice = null
  return OK
}

/** Lets a new group start fresh in the room of the previous one. */
export function resetSeenHistory(
  state: GameRoomState,
  actor: RoomActor,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby' && state.phase !== 'scoreboard') {
    return fail('invalid_action')
  }
  forgetHistory(state)
  return OK
}

export function toggleRoomScoreboard(
  state: GameRoomState,
  actor: RoomActor,
  open?: boolean,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'playing') return fail('invalid_action')
  state.scoreboardOpen = open !== undefined ? open : !state.scoreboardOpen
  return OK
}

export function updateDebateConfig(
  state: GameRoomState,
  actor: RoomActor,
  patch: Partial<DebateConfig>,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby') return fail('invalid_action')
  state.debateConfig = sanitizeDebateConfig(
    state.debateConfig,
    patch,
    state.contentPack,
  )
  return OK
}

export function addRoomCustomPrompt(
  state: GameRoomState,
  actor: RoomActor,
  statement: string,
  stanceA: string,
  stanceB: string,
  hintsA?: string[],
  hintsB?: string[],
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby') return fail('invalid_action')
  return addCustomDebatePrompt(
    state.debateConfig,
    statement,
    stanceA,
    stanceB,
    state.locale,
    hintsA,
    hintsB,
  )
}

export function loadRoomCustomDebateCollection(
  state: GameRoomState,
  actor: RoomActor,
  title: string,
  prompts: readonly CustomDebatePromptInput[],
  customOnly: boolean,
  officialPack?: { id: string; slug: string },
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby') return fail('invalid_action')
  return loadCustomDebateCollection(
    state.debateConfig,
    title,
    prompts,
    customOnly,
    state.locale,
    officialPack,
  )
}

/** Loads a collection next to the ones already in the room. */
export function putRoomCustomDebateCollection(
  state: GameRoomState,
  actor: RoomActor,
  collection: { id: string; title: string },
  prompts: readonly CustomDebatePromptInput[],
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby') return fail('invalid_action')
  return putCustomDebateCollection(
    state.debateConfig,
    collection,
    prompts,
    state.locale,
  )
}

/** Unloads one collection, or every own prompt when no id is given. */
export function clearRoomCustomDebateCollection(
  state: GameRoomState,
  actor: RoomActor,
  collectionId?: string,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby') return fail('invalid_action')
  return collectionId === undefined
    ? clearCustomDebateCollection(state.debateConfig)
    : dropCustomDebateCollection(state.debateConfig, collectionId)
}

export function removeRoomCustomPrompt(
  state: GameRoomState,
  actor: RoomActor,
  promptId: string,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby') return fail('invalid_action')
  return removeCustomDebatePrompt(state.debateConfig, promptId)
}

export function updateQuizConfig(
  state: GameRoomState,
  actor: RoomActor,
  patch: Partial<QuizConfig>,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby') return fail('invalid_action')
  state.quizConfig = sanitizeQuizConfig(
    state.quizConfig,
    patch,
    state.contentPack,
  )
  return OK
}

export function addRoomCustomQuizQuestion(
  state: GameRoomState,
  actor: RoomActor,
  input: CustomQuizQuestionInput,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby') return fail('invalid_action')
  return addCustomQuizQuestion(state.quizConfig, input)
}

export function loadRoomCustomQuizCollection(
  state: GameRoomState,
  actor: RoomActor,
  title: string,
  questions: readonly CustomQuizQuestionInput[],
  customOnly: boolean,
  officialPack?: { id: string; slug: string },
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby') return fail('invalid_action')
  return loadCustomQuizCollection(
    state.quizConfig,
    title,
    questions,
    customOnly,
    state.locale,
    officialPack,
  )
}

/** Loads a collection next to the ones already in the room. */
export function putRoomCustomQuizCollection(
  state: GameRoomState,
  actor: RoomActor,
  collection: { id: string; title: string },
  questions: readonly CustomQuizQuestionInput[],
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby') return fail('invalid_action')
  return putCustomQuizCollection(
    state.quizConfig,
    collection,
    questions,
    state.locale,
  )
}

/** Unloads one collection, or every own question when no id is given. */
export function clearRoomCustomQuizCollection(
  state: GameRoomState,
  actor: RoomActor,
  collectionId?: string,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby') return fail('invalid_action')
  return collectionId === undefined
    ? clearCustomQuizCollection(state.quizConfig)
    : dropCustomQuizCollection(state.quizConfig, collectionId)
}

export function removeRoomCustomQuizQuestion(
  state: GameRoomState,
  actor: RoomActor,
  questionId: string,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby') return fail('invalid_action')
  return removeCustomQuizQuestion(state.quizConfig, questionId)
}

export interface LiveRoomPackExtra {
  quiz?: {
    questions: QuizQuestion[]
    topicNames: Record<string, string>
  }
  debate?: DebatePoolEntry[]
}

export function startRoomGame(
  state: GameRoomState,
  actor: RoomActor,
  onlineIds: ReadonlySet<string>,
  rng: () => number = Math.random,
  now: number = Date.now(),
  liveExtra?: LiveRoomPackExtra,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase !== 'lobby' && state.phase !== 'scoreboard') {
    return fail('invalid_action')
  }
  state.scoreboardOpen = false
  if (state.gameId === 'debate') {
    return startDebateSession(state, onlineIds, rng, liveExtra?.debate)
  }
  if (state.gameId === 'quiz') {
    return startQuizSession(state, onlineIds, now, rng, liveExtra?.quiz)
  }
  return fail('invalid_action')
}

export function handleDebateAction(
  state: GameRoomState,
  actor: RoomActor,
  action: DebateAction,
  onlineIds: ReadonlySet<string>,
  now: number,
  rng: () => number = Math.random,
): RoomOutcome {
  const outcome = applyDebateAction(state, actor, action, onlineIds, now, rng)
  if (
    outcome.ok &&
    (action.kind === 'next_step' ||
      action.kind === 'start_round' ||
      action.kind === 'skip_prompt' ||
      action.kind === 'continue_match' ||
      action.kind === 'finish_game')
  ) {
    state.scoreboardOpen = false
  }
  return outcome
}

export function handleQuizAction(
  state: GameRoomState,
  actor: RoomActor,
  action: QuizAction,
  onlineIds: ReadonlySet<string>,
  now: number,
  rng: () => number = Math.random,
): RoomOutcome {
  const outcome = applyQuizAction(state, actor, action, onlineIds, now, rng)
  if (
    outcome.ok &&
    (action.kind === 'next_question' ||
      action.kind === 'start_answering' ||
      action.kind === 'skip_question' ||
      action.kind === 'continue_quiz' ||
      action.kind === 'finish_game')
  ) {
    state.scoreboardOpen = false
  }
  return outcome
}

export function tickRoomTimer(
  state: GameRoomState,
  onlineIds: ReadonlySet<string>,
  now: number,
  rng: () => number = Math.random,
): { changed: boolean; nextAlarmAt: number | null } {
  if (state.gameId === 'debate') {
    return tickDebateTimer(state, onlineIds, now, rng)
  }
  if (state.gameId === 'quiz') {
    return tickQuizTimer(state, onlineIds, now, rng)
  }
  return { changed: false, nextAlarmAt: null }
}

/** Call whenever a phone connects or drops, in any phase. */
export function handleRoomPresenceChange(
  state: GameRoomState,
  onlineIds: ReadonlySet<string>,
  now: number,
): { changed: boolean; nextAlarmAt: number | null } {
  const noted = noteWhoIsAway(state.players, onlineIds, now)
  const roundChanged =
    state.gameId === 'quiz' && onQuizPresenceChange(state, onlineIds, now)
  return {
    changed: noted || roundChanged,
    nextAlarmAt: activeRoomAlarmAt(state, now),
  }
}

export function activeRoomAlarmAt(
  state: GameRoomState,
  now: number = Date.now(),
): number | null {
  if (state.gameId === 'quiz') return nextQuizAlarmAt(state, now)
  return state.debate?.match?.phaseEndsAt ?? null
}

export function playAgainRoom(
  state: GameRoomState,
  actor: RoomActor,
): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  if (state.phase === 'ended') return fail('ended')
  state.phase = 'lobby'
  state.scoreboardOpen = false
  state.debate = null
  state.quiz = null
  state.notice = null
  return { ok: true, nextAlarmAt: null }
}

export function endRoom(state: GameRoomState, actor: RoomActor): RoomOutcome {
  if (!isHostLike(state, actor)) return fail('not_allowed')
  state.phase = 'ended'
  state.scoreboardOpen = false
  state.debate = null
  state.quiz = null
  return { ok: true, nextAlarmAt: null }
}

/**
 * Strips quiz answers & non-host prompts from PublicRoomState configs. Screens get
 * loaded collections as titles and counts only, never their questions.
 */
function redactQuizConfigForClient(
  config: QuizConfig,
  isLobbyHost: boolean,
): QuizConfig {
  if (config.customQuestions.length === 0) return config
  return {
    ...config,
    customQuestions: config.customQuestions
      .filter((q) => q.collectionId === undefined)
      .map((q) => ({
        id: q.id,
        kind: q.kind,
        prompt: isLobbyHost ? q.prompt : '',
        hint: '',
      })),
  }
}

function redactDebateConfigForClient(
  config: DebateConfig,
  isLobbyHost: boolean,
): DebateConfig {
  if (config.customPrompts.length === 0) return config
  return {
    ...config,
    customPrompts: config.customPrompts
      .filter((d) => d.collectionId === undefined)
      .map((d) => ({
        id: d.id,
        statement: isLobbyHost ? d.statement : '',
        stanceA: '',
        stanceB: '',
      })),
  }
}

/** Tailors room state to a specific recipient (null for TV, guestId for phone). */
export function toRecipientState(
  state: GameRoomState,
  presence: RoomPresence,
  recipientGuestId: string | null,
  now: number = Date.now(),
): PublicRoomState {
  const isLobbyHost =
    state.phase === 'lobby' &&
    recipientGuestId !== null &&
    isHost(state, recipientGuestId)
  const players: PublicPlayer[] = state.players.map((p) => ({
    id: p.id,
    name: p.name,
    isHost: p.isHost,
    online: presence.online.has(p.id),
    points: p.points,
    matchesWon: p.matchesWon,
    roundsWon: p.roundsWon,
    guessesCorrect: p.guessesCorrect,
    flavorId: p.flavorId,
    teamId: p.teamId,
    lastPersonaId: p.lastPersonaId ?? null,
  }))
  return {
    code: state.code,
    gameId: state.gameId,
    theme: isPartyThemeId(state.theme) ? state.theme : DEFAULT_PARTY_THEME,
    locale: isGamesLocale(state.locale) ? state.locale : DEFAULT_GAMES_LOCALE,
    contentPack: isGamesLocale(state.contentPack)
      ? state.contentPack
      : DEFAULT_GAMES_LOCALE,
    phase: state.phase,
    scoreboardOpen: state.scoreboardOpen === true,
    tvOnline: presence.tvOnline,
    tvReady: presence.tvReady,
    players,
    debateConfig: redactDebateConfigForClient(state.debateConfig, isLobbyHost),
    debate:
      state.gameId === 'debate'
        ? toPublicDebateView(state, recipientGuestId, presence.online, now)
        : null,
    quizConfig: redactQuizConfigForClient(state.quizConfig, isLobbyHost),
    quiz:
      state.gameId === 'quiz'
        ? toPublicQuizView(state, recipientGuestId, presence.online, now)
        : null,
    notice: state.notice,
    seenBySource: isLobbyHost ? seenBySource(state) : null,
  }
}
