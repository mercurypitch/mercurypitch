// ============================================================
// Bez Filtera (Debate) engine — pure state machine, pairing, scoring, redaction
// ============================================================
//
// Zero DOM or Durable Object dependencies so every rule, timer transition,
// points-out shop action, and secret-persona redaction invariant tests cleanly
// in Node Vitest.

import { MAX_PARTY_PACK_ITEMS, PARTY_PACK_TEXT_LIMITS, } from '../../../../src/lib/party-game-packs'
import type { GamesLocale } from '../../src/i18n'
import type { DebateAction, GamesErrorCode } from '../../src/protocol'
import { GAMES_LIMITS } from '../../src/protocol'
import { debateContentForPack } from './content-packs'
import { ALL_PERSONA_IDS } from './personas'
import type { CustomDebatePrompt, DebateConfig, DebateMatchState, DebatePersonaId, DebatePlayerState, DebatePrompt, DebateSessionState, DebateSide, DebateTwist, GuessSummary, PrivateDebaterView, PublicDebateView, RoundOutcome, } from './types'
import { DEBATE_SCORING, DEBATE_SHOP_COSTS, DEFAULT_DEBATE_CONFIG, } from './types'

export interface DebateRoomPlayer {
  id: string
  name: string
  isHost: boolean
  points: number
  matchesWon: number
  roundsWon: number
  guessesCorrect: number
  lastPersonaId?: DebatePersonaId | null
}

export interface DebateRoomHost {
  players: DebateRoomPlayer[]
  debateConfig: DebateConfig
  debate: DebateSessionState | null
  phase: 'lobby' | 'playing' | 'scoreboard' | 'ended'
  notice: { id: number; text: string } | null
  locale?: GamesLocale
  contentPack?: GamesLocale
}

export type DebateActor = { kind: 'tv' } | { kind: 'guest'; guestId: string }

export type DebateOutcome =
  | { ok: true; nextAlarmAt?: number | null }
  | { ok: false; error: GamesErrorCode }

const PREP_MS = 15_000
const TWIST_REVEAL_MS = 7_000
const VOTE_MS = 22_000
const GUESS_MS = 25_000

const OK: DebateOutcome = { ok: true }
const fail = (error: GamesErrorCode): DebateOutcome => ({ ok: false, error })

function isHostLike(room: DebateRoomHost, actor: DebateActor): boolean {
  if (actor.kind === 'tv') return true
  return room.players.some((p) => p.id === actor.guestId && p.isHost)
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)))
}

function pickRandom<T>(items: readonly T[], rng: () => number): T {
  const index = Math.floor(rng() * items.length)
  return items[Math.min(items.length - 1, Math.max(0, index))] as T
}

function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j] as T
    copy[j] = tmp as T
  }
  return copy
}

function setNotice(room: DebateRoomHost, text: string): void {
  room.notice = { id: (room.notice?.id ?? 0) + 1, text }
}

/** Validates and merges a host config patch. */
export function sanitizeDebateConfig(
  current: DebateConfig,
  patch: Partial<DebateConfig>,
  contentPack: GamesLocale = 'hr',
): DebateConfig {
  const validTopics = new Set(
    debateContentForPack(contentPack).topics.map((t) => t.id),
  )
  const speechSec =
    typeof patch.speechSec === 'number' && Number.isFinite(patch.speechSec)
      ? clamp(patch.speechSec, 20, 180)
      : current.speechSec
  const rebuttalSec =
    typeof patch.rebuttalSec === 'number' && Number.isFinite(patch.rebuttalSec)
      ? clamp(patch.rebuttalSec, 10, 90)
      : current.rebuttalSec
  const roundsPerMatch: 1 | 3 | 5 =
    patch.roundsPerMatch === 1 ||
    patch.roundsPerMatch === 3 ||
    patch.roundsPerMatch === 5
      ? patch.roundsPerMatch
      : current.roundsPerMatch
  const matchesCount =
    typeof patch.matchesCount === 'number' &&
    Number.isFinite(patch.matchesCount)
      ? clamp(patch.matchesCount, 1, 10)
      : current.matchesCount
  const personaMode =
    patch.personaMode === 'secret' ||
    patch.personaMode === 'audience' ||
    patch.personaMode === 'public'
      ? patch.personaMode
      : current.personaMode
  const rotationMode =
    patch.rotationMode === 'fresh' || patch.rotationMode === 'winner_stays'
      ? patch.rotationMode
      : current.rotationMode
  const twistRound =
    typeof patch.twistRound === 'boolean'
      ? patch.twistRound
      : current.twistRound
  const guessBonus =
    typeof patch.guessBonus === 'boolean'
      ? patch.guessBonus
      : current.guessBonus
  const selectedTopicIds = Array.isArray(patch.selectedTopicIds)
    ? [...new Set(patch.selectedTopicIds.filter((id) => validTopics.has(id)))]
    : current.selectedTopicIds
  const customOnly =
    typeof patch.customOnly === 'boolean'
      ? patch.customOnly
      : current.customOnly === true

  return {
    ...DEFAULT_DEBATE_CONFIG,
    ...current,
    speechSec,
    rebuttalSec,
    roundsPerMatch,
    matchesCount,
    personaMode,
    rotationMode,
    twistRound,
    guessBonus,
    selectedTopicIds,
    customOnly,
  }
}

export interface CustomDebatePromptInput {
  statement: string
  stanceA: string
  stanceB: string
  hintsA?: string[]
  hintsB?: string[]
}

function cleanCustomPrompt(
  input: CustomDebatePromptInput,
  index: number,
  locale: GamesLocale = 'hr',
): CustomDebatePrompt | null {
  const cleanStatement = input.statement
    .trim()
    .slice(0, GAMES_LIMITS.maxPromptLength)
  if (cleanStatement.length < 6) return null
  const cleanA =
    input.stanceA.trim().slice(0, GAMES_LIMITS.maxStanceLength) ||
    (locale === 'en' ? 'FOR' : 'ZA tvrdnju')
  const cleanB =
    input.stanceB.trim().slice(0, GAMES_LIMITS.maxStanceLength) ||
    (locale === 'en' ? 'AGAINST' : 'PROTIV tvrdnje')
  const cleanHints = (arr: string[] | undefined): string[] | undefined => {
    if (!Array.isArray(arr)) return undefined
    const cleaned = arr
      .map((s) =>
        typeof s === 'string'
          ? s.trim().slice(0, PARTY_PACK_TEXT_LIMITS.debateHint)
          : '',
      )
      .filter((s) => s !== '')
      .slice(0, 3)
    return cleaned.length > 0 ? cleaned : undefined
  }
  const hintsA = cleanHints(input.hintsA)
  const hintsB = cleanHints(input.hintsB)
  return {
    id: `custom-${Date.now()}-${index + 1}`,
    statement: cleanStatement,
    stanceA: cleanA,
    stanceB: cleanB,
    ...(hintsA ? { hintsA } : {}),
    ...(hintsB ? { hintsB } : {}),
  }
}

export function addCustomDebatePrompt(
  config: DebateConfig,
  statement: string,
  stanceA: string,
  stanceB: string,
  locale: GamesLocale = 'hr',
  hintsA?: string[],
  hintsB?: string[],
): DebateOutcome {
  if (config.customPrompts.length >= GAMES_LIMITS.maxCustomPrompts) {
    return fail('invalid_action')
  }
  const entry = cleanCustomPrompt(
    { statement, stanceA, stanceB, hintsA, hintsB },
    config.customPrompts.length,
    locale,
  )
  if (entry === null) return fail('bad_message')
  config.customPrompts = [...config.customPrompts, entry]
  return OK
}

export function loadCustomDebateCollection(
  config: DebateConfig,
  title: string,
  prompts: readonly CustomDebatePromptInput[],
  customOnly: boolean,
  locale: GamesLocale = 'hr',
  officialPack?: { id: string; slug: string },
): DebateOutcome {
  const cleanTitle = title.trim().slice(0, PARTY_PACK_TEXT_LIMITS.title)
  const cleaned: CustomDebatePrompt[] = []
  for (
    let i = 0;
    i < prompts.length && cleaned.length < MAX_PARTY_PACK_ITEMS;
    i += 1
  ) {
    const item = prompts[i]
    if (item === undefined) continue
    const entry = cleanCustomPrompt(item, cleaned.length, locale)
    if (entry !== null) cleaned.push(entry)
  }
  if (cleaned.length === 0) return fail('bad_message')
  config.customPrompts = cleaned
  config.customOnly = customOnly
  config.collectionTitle =
    cleanTitle || (locale === 'en' ? 'Custom collection' : 'Vlastita kolekcija')
  config.officialPackId = officialPack?.id
  config.officialPackSlug = officialPack?.slug
  return OK
}

export function clearCustomDebateCollection(
  config: DebateConfig,
): DebateOutcome {
  config.customPrompts = []
  config.customOnly = false
  config.collectionTitle = ''
  config.officialPackId = undefined
  config.officialPackSlug = undefined
  return OK
}

export function removeCustomDebatePrompt(
  config: DebateConfig,
  promptId: string,
): DebateOutcome {
  config.customPrompts = config.customPrompts.filter((p) => p.id !== promptId)
  if (config.customPrompts.length === 0) {
    config.customOnly = false
    config.collectionTitle = ''
    config.officialPackId = undefined
    config.officialPackSlug = undefined
  }
  return OK
}

function buildPromptPool(
  config: DebateConfig,
  contentPack: GamesLocale = 'hr',
  locale: GamesLocale = 'hr',
): {
  prompt: DebatePrompt
  topicName: string
}[] {
  const content = debateContentForPack(contentPack)
  const en = locale === 'en'
  const topicNames = new Map(content.topics.map((t) => [t.id, t.name]))
  const fallbackTopic = en ? 'Debate' : 'Debata'
  const customTopicName =
    config.collectionTitle && config.collectionTitle.trim() !== ''
      ? config.collectionTitle.trim()
      : en
        ? 'Custom prompt'
        : 'Vlastita tema'
  const defaultHintsA = en
    ? [
        'Attack the topic from your persona angle and commit all the way.',
        'Drop a totally made-up personal anecdote with a straight face.',
      ]
    : [
        'Napadni temu iz kuta svoje persone i pretjeraj do kraja.',
        'Ubaci osobnu "istinitu" anegdotu koja zvuči potpuno uvjerljivo.',
      ]
  const defaultHintsB = en
    ? [
        'Flip your opponent’s strongest point into a joke in your opening line.',
        'Ask the crowd one rhetorical question everyone has to nod along to.',
      ]
    : [
        'Okreni protivnikov najjači argument na sprdnju u prvoj rečenici.',
        'Pitaj publiku jedno retoričko pitanje na koje svi moraju kimnuti.',
      ]
  const custom = config.customPrompts.map((c) => ({
    prompt: {
      id: c.id,
      topicId: 'custom',
      statement: c.statement,
      stanceA: c.stanceA,
      stanceB: c.stanceB,
      hintsA: c.hintsA && c.hintsA.length > 0 ? c.hintsA : defaultHintsA,
      hintsB: c.hintsB && c.hintsB.length > 0 ? c.hintsB : defaultHintsB,
    },
    topicName: customTopicName,
  }))
  if (config.customOnly === true && custom.length > 0) return custom
  const selected = new Set(config.selectedTopicIds)
  const builtIn = content.prompts
    .filter((p) => selected.size === 0 || selected.has(p.topicId))
    .map((prompt) => ({
      prompt,
      topicName: topicNames.get(prompt.topicId) ?? fallbackTopic,
    }))
  const combined = [...custom, ...builtIn]
  if (combined.length > 0) return combined
  return content.prompts.map((prompt) => ({
    prompt,
    topicName: topicNames.get(prompt.topicId) ?? fallbackTopic,
  }))
}

const MAX_LIVE_DEBATE_SESSION_ITEMS = 120

function normStatementKey(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ')
}

function canUseLiveDebatePrompts(config: DebateConfig): boolean {
  return config.customOnly !== true && config.selectedTopicIds.length === 0
}

function mergeLiveDebatePool(
  basePool: { prompt: DebatePrompt; topicName: string }[],
  config: DebateConfig,
  livePrompts?: { prompt: DebatePrompt; topicName: string }[],
): { prompt: DebatePrompt; topicName: string }[] {
  if (
    !livePrompts ||
    livePrompts.length === 0 ||
    !canUseLiveDebatePrompts(config)
  ) {
    return basePool
  }
  const loadedTopicId = config.officialPackSlug
    ? `live:${config.officialPackSlug}`
    : ''
  const seenIds = new Set(basePool.map((e) => e.prompt.id))
  const seenStatements = new Set(
    basePool.map((e) => normStatementKey(e.prompt.statement)),
  )
  const extra = livePrompts.filter(
    (e) =>
      e.prompt.topicId !== loadedTopicId &&
      !seenIds.has(e.prompt.id) &&
      !seenStatements.has(normStatementKey(e.prompt.statement)),
  )
  return extra.length > 0 ? [...basePool, ...extra] : basePool
}

function drawPrompt(
  session: DebateSessionState,
  config: DebateConfig,
  preferTopicId: string | null,
  rng: () => number,
  contentPack: GamesLocale = 'hr',
  locale: GamesLocale = 'hr',
): { prompt: DebatePrompt; topicName: string } {
  const basePool = buildPromptPool(config, contentPack, locale)
  const pool = mergeLiveDebatePool(basePool, config, session.livePrompts)
  let unused = pool.filter(
    (entry) => !session.usedPromptIds.includes(entry.prompt.id),
  )
  if (unused.length === 0) {
    session.usedPromptIds = []
    unused = pool
  }
  if (preferTopicId !== null) {
    const sameTopic = unused.filter((e) => e.prompt.topicId === preferTopicId)
    if (sameTopic.length > 0) {
      const picked = pickRandom(sameTopic, rng)
      session.usedPromptIds.push(picked.prompt.id)
      return picked
    }
  }
  // Prefer host-authored custom prompts early so guests actually play them.
  const unusedCustom = unused.filter((e) => e.prompt.topicId === 'custom')
  const candidates = unusedCustom.length > 0 ? unusedCustom : unused
  const picked = pickRandom(candidates, rng)
  session.usedPromptIds.push(picked.prompt.id)
  return picked
}

function drawTwist(
  session: DebateSessionState,
  rng: () => number,
  contentPack: GamesLocale = 'hr',
): DebateTwist {
  const twists = debateContentForPack(contentPack).twists
  let unused = twists.filter((t) => !session.usedTwistIds.includes(t.id))
  if (unused.length === 0) {
    session.usedTwistIds = []
    unused = [...twists]
  }
  const picked = pickRandom(unused, rng)
  session.usedTwistIds.push(picked.id)
  return picked
}

function drawForcedWord(
  session: DebateSessionState,
  rng: () => number,
  contentPack: GamesLocale = 'hr',
): string {
  const words = debateContentForPack(contentPack).forcedWords
  let unusedIndices = words
    .map((_, i) => i)
    .filter((i) => !session.usedWordIndices.includes(i))
  if (unusedIndices.length === 0) {
    session.usedWordIndices = []
    unusedIndices = words.map((_, i) => i)
  }
  const index = pickRandom(unusedIndices, rng)
  session.usedWordIndices.push(index)
  return words[index] ?? (contentPack === 'en' ? 'flamingo' : 'burek')
}

function pickPair(
  players: readonly DebateRoomPlayer[],
  onlineIds: ReadonlySet<string>,
  session: DebateSessionState,
  rotationMode: DebateConfig['rotationMode'],
  rng: () => number,
): [string, string] | null {
  const onlinePlayers = players.filter((p) => onlineIds.has(p.id))
  const pool = onlinePlayers.length >= 2 ? onlinePlayers : players
  if (pool.length < 2) return null

  const byLeastPlayed = (
    list: readonly DebateRoomPlayer[],
  ): DebateRoomPlayer[] => {
    const jitter = new Map(list.map((p) => [p.id, rng()]))
    return [...list].sort(
      (a, b) =>
        (session.debatedCounts[a.id] ?? 0) -
          (session.debatedCounts[b.id] ?? 0) ||
        (jitter.get(a.id) ?? 0) - (jitter.get(b.id) ?? 0),
    )
  }

  if (rotationMode === 'winner_stays' && session.lastMatchWinnerId !== null) {
    const champ = pool.find((p) => p.id === session.lastMatchWinnerId)
    if (champ !== undefined) {
      const challengers = byLeastPlayed(pool.filter((p) => p.id !== champ.id))
      const challenger = challengers[0]
      if (challenger !== undefined) return [champ.id, challenger.id]
    }
  }

  const ordered = byLeastPlayed(pool)
  return [ordered[0]!.id, ordered[1]!.id]
}

function createDebaterState(
  guestId: string,
  personaId: DebatePersonaId,
  stance: string,
): DebatePlayerState {
  return {
    guestId,
    personaId,
    stance,
    swappedPersona: false,
    hintsUnlocked: 1,
    forcedWord: null,
    sentForcedWord: false,
  }
}

function createMatch(
  room: DebateRoomHost,
  onlineIds: ReadonlySet<string>,
  rng: () => number,
): DebateMatchState | null {
  const session = room.debate
  if (session === null) return null
  const pair = pickPair(
    room.players,
    onlineIds,
    session,
    room.debateConfig.rotationMode,
    rng,
  )
  if (pair === null) return null

  const [guestA, guestB] = pair
  session.debatedCounts[guestA] = (session.debatedCounts[guestA] ?? 0) + 1
  session.debatedCounts[guestB] = (session.debatedCounts[guestB] ?? 0) + 1

  const personas = shuffled(ALL_PERSONA_IDS, rng)
  const personaA = personas[0] ?? 'tajkun'
  const personaB = personas[1] ?? 'svorc'
  if (room.debateConfig.personaMode === 'public') {
    const pA = room.players.find((p) => p.id === guestA)
    const pB = room.players.find((p) => p.id === guestB)
    if (pA !== undefined) pA.lastPersonaId = personaA
    if (pB !== undefined) pB.lastPersonaId = personaB
  }
  const drawn = drawPrompt(
    session,
    room.debateConfig,
    null,
    rng,
    room.contentPack ?? 'hr',
    room.locale ?? 'hr',
  )

  return {
    matchNumber: session.matchesPlayed + 1,
    round: 1,
    totalRounds: room.debateConfig.roundsPerMatch,
    phase: 'match_intro',
    phaseEndsAt: null,
    topicId: drawn.prompt.topicId,
    topicName: drawn.topicName,
    promptId: drawn.prompt.id,
    statement: drawn.prompt.statement,
    hintsA: [...drawn.prompt.hintsA],
    hintsB: [...drawn.prompt.hintsB],
    sideA: createDebaterState(guestA, personaA, drawn.prompt.stanceA),
    sideB: createDebaterState(guestB, personaB, drawn.prompt.stanceB),
    leadSide: 'a',
    twist: null,
    votes: {},
    roundsWonA: 0,
    roundsWonB: 0,
    roundHistory: [],
    guessChoicesA: [],
    guessChoicesB: [],
    guesses: {},
    matchWinner: null,
    guessResults: [],
    stealthBonusA: false,
    stealthBonusB: false,
  }
}

/** Starts a fresh Bez Filtera session from the lobby. */
export function startDebateSession(
  room: DebateRoomHost,
  onlineIds: ReadonlySet<string>,
  rng: () => number = Math.random,
  livePrompts?: { prompt: DebatePrompt; topicName: string }[],
): DebateOutcome {
  if (room.players.length < 2) return fail('need_players')
  for (const player of room.players) {
    player.points = DEBATE_SCORING.starterPoints
    player.matchesWon = 0
    player.roundsWon = 0
    player.guessesCorrect = 0
    player.lastPersonaId = null
  }
  const useLive =
    livePrompts !== undefined &&
    livePrompts.length > 0 &&
    canUseLiveDebatePrompts(room.debateConfig)
  room.debate = {
    matchesPlayed: 0,
    usedPromptIds: [],
    usedTwistIds: [],
    usedWordIndices: [],
    debatedCounts: {},
    lastMatchWinnerId: null,
    ...(useLive
      ? { livePrompts: livePrompts.slice(0, MAX_LIVE_DEBATE_SESSION_ITEMS) }
      : {}),
    match: null,
  }
  const match = createMatch(room, onlineIds, rng)
  if (match === null) return fail('need_players')
  room.debate.match = match
  room.phase = 'playing'
  return { ok: true, nextAlarmAt: null }
}

function eligibleVoters(
  room: DebateRoomHost,
  match: DebateMatchState,
  onlineIds: ReadonlySet<string>,
): DebateRoomPlayer[] {
  const spectators = room.players.filter(
    (p) => p.id !== match.sideA.guestId && p.id !== match.sideB.guestId,
  )
  const onlineSpectators = spectators.filter((p) => onlineIds.has(p.id))
  return onlineSpectators.length > 0 ? onlineSpectators : spectators
}

function activeSpeakerSide(match: DebateMatchState): DebateSide | null {
  if (match.phase === 'arguing') return match.leadSide
  if (match.phase === 'rebuttal') return match.leadSide === 'a' ? 'b' : 'a'
  return null
}

function debaterSideOf(
  match: DebateMatchState,
  guestId: string,
): DebateSide | null {
  if (match.sideA.guestId === guestId) return 'a'
  if (match.sideB.guestId === guestId) return 'b'
  return null
}

function enterArguing(
  room: DebateRoomHost,
  match: DebateMatchState,
  now: number,
): DebateOutcome {
  match.phase = 'arguing'
  match.phaseEndsAt = now + room.debateConfig.speechSec * 1000
  return { ok: true, nextAlarmAt: match.phaseEndsAt }
}

function enterPrepOrTwist(
  room: DebateRoomHost,
  match: DebateMatchState,
  now: number,
  rng: () => number,
): DebateOutcome {
  const isFinalTwist =
    room.debateConfig.twistRound &&
    match.totalRounds >= 3 &&
    match.round === match.totalRounds &&
    match.twist === null
  if (isFinalTwist && room.debate !== null) {
    match.twist = drawTwist(room.debate, rng, room.contentPack ?? 'hr')
    match.phase = 'twist_reveal'
    match.phaseEndsAt = now + TWIST_REVEAL_MS
    return { ok: true, nextAlarmAt: match.phaseEndsAt }
  }
  match.phase = 'prep'
  match.phaseEndsAt = now + PREP_MS
  return { ok: true, nextAlarmAt: match.phaseEndsAt }
}

function finalizeRoundVote(
  room: DebateRoomHost,
  match: DebateMatchState,
  overrideWinner?: DebateSide | 'tie',
): DebateOutcome {
  let votesA = 0
  let votesB = 0
  for (const side of Object.values(match.votes)) {
    if (side === 'a') votesA += 1
    else if (side === 'b') votesB += 1
  }
  let winner: DebateSide | 'tie'
  if (overrideWinner !== undefined) {
    winner = overrideWinner
  } else if (votesA > votesB) {
    winner = 'a'
  } else if (votesB > votesA) {
    winner = 'b'
  } else {
    winner = 'tie'
  }

  const playerA = room.players.find((p) => p.id === match.sideA.guestId)
  const playerB = room.players.find((p) => p.id === match.sideB.guestId)
  if (winner === 'a') {
    match.roundsWonA += 1
    if (playerA !== undefined) {
      playerA.points += DEBATE_SCORING.roundWin
      playerA.roundsWon += 1
    }
  } else if (winner === 'b') {
    match.roundsWonB += 1
    if (playerB !== undefined) {
      playerB.points += DEBATE_SCORING.roundWin
      playerB.roundsWon += 1
    }
  } else {
    if (playerA !== undefined) playerA.points += DEBATE_SCORING.roundTie
    if (playerB !== undefined) playerB.points += DEBATE_SCORING.roundTie
  }

  const outcome: RoundOutcome = {
    round: match.round,
    prompt: match.statement,
    votesA,
    votesB,
    winner,
    hostDecided: overrideWinner !== undefined && votesA + votesB === 0,
  }
  match.roundHistory.push(outcome)
  match.phase = 'round_result'
  match.phaseEndsAt = null
  return { ok: true, nextAlarmAt: null }
}

function buildGuessChoices(
  realId: DebatePersonaId,
  otherId: DebatePersonaId,
  rng: () => number,
): DebatePersonaId[] {
  const decoys = shuffled(
    ALL_PERSONA_IDS.filter((id) => id !== realId && id !== otherId),
    rng,
  ).slice(0, 3)
  return shuffled([realId, ...decoys], rng)
}

function finalizeMatchResult(
  room: DebateRoomHost,
  match: DebateMatchState,
): DebateOutcome {
  const session = room.debate
  if (session === null) return fail('invalid_action')

  const matchWinner: DebateSide | 'tie' =
    match.roundsWonA > match.roundsWonB
      ? 'a'
      : match.roundsWonB > match.roundsWonA
        ? 'b'
        : 'tie'
  match.matchWinner = matchWinner

  const playerA = room.players.find((p) => p.id === match.sideA.guestId)
  const playerB = room.players.find((p) => p.id === match.sideB.guestId)
  if (playerA !== undefined) playerA.lastPersonaId = match.sideA.personaId
  if (playerB !== undefined) playerB.lastPersonaId = match.sideB.personaId
  if (matchWinner === 'a' && playerA !== undefined) {
    playerA.points += DEBATE_SCORING.matchWinBonus
    playerA.matchesWon += 1
    session.lastMatchWinnerId = playerA.id
  } else if (matchWinner === 'b' && playerB !== undefined) {
    playerB.points += DEBATE_SCORING.matchWinBonus
    playerB.matchesWon += 1
    session.lastMatchWinnerId = playerB.id
  } else {
    session.lastMatchWinnerId = null
  }

  // Score secret persona guesses if that phase ran.
  const guessResults: GuessSummary[] = []
  let guessedACorrect = 0
  let guessedBCorrect = 0
  let guessersCount = 0
  for (const [guestId, entry] of Object.entries(match.guesses)) {
    const okA = entry.a === match.sideA.personaId
    const okB = entry.b === match.sideB.personaId
    const correctCount = (okA ? 1 : 0) + (okB ? 1 : 0)
    if (entry.a !== undefined || entry.b !== undefined) guessersCount += 1
    if (okA) guessedACorrect += 1
    if (okB) guessedBCorrect += 1
    if (correctCount > 0) {
      const voter = room.players.find((p) => p.id === guestId)
      if (voter !== undefined) {
        voter.points += correctCount * DEBATE_SCORING.correctGuess
        voter.guessesCorrect += correctCount
      }
    }
    guessResults.push({
      guestId,
      guessedA: entry.a ?? null,
      guessedB: entry.b ?? null,
      correctCount,
    })
  }
  match.guessResults = guessResults

  // Stealth bonus ("Majstor maske"): in secret mode with voters, a debater
  // who won or tied the match while fewer than half guessed their persona gets +1.
  match.stealthBonusA =
    room.debateConfig.personaMode === 'secret' &&
    guessersCount > 0 &&
    (matchWinner === 'a' || matchWinner === 'tie') &&
    guessedACorrect * 2 < guessersCount
  match.stealthBonusB =
    room.debateConfig.personaMode === 'secret' &&
    guessersCount > 0 &&
    (matchWinner === 'b' || matchWinner === 'tie') &&
    guessedBCorrect * 2 < guessersCount
  if (match.stealthBonusA && playerA !== undefined) {
    playerA.points += DEBATE_SCORING.stealthMaskBonus
  }
  if (match.stealthBonusB && playerB !== undefined) {
    playerB.points += DEBATE_SCORING.stealthMaskBonus
  }

  session.matchesPlayed += 1
  match.phase = 'match_result'
  match.phaseEndsAt = null
  return { ok: true, nextAlarmAt: null }
}

function advanceAfterRoundResult(
  room: DebateRoomHost,
  match: DebateMatchState,
  onlineIds: ReadonlySet<string>,
  now: number,
  rng: () => number,
): DebateOutcome {
  const session = room.debate
  if (session === null) return fail('invalid_action')
  if (match.round < match.totalRounds) {
    match.round += 1
    // Alternate lead speaker; on final decider round, trailing side leads.
    if (
      match.round === match.totalRounds &&
      match.roundsWonA !== match.roundsWonB
    ) {
      match.leadSide = match.roundsWonA < match.roundsWonB ? 'a' : 'b'
    } else {
      match.leadSide = match.leadSide === 'a' ? 'b' : 'a'
    }
    const drawn = drawPrompt(
      session,
      room.debateConfig,
      match.topicId,
      rng,
      room.contentPack ?? 'hr',
      room.locale ?? 'hr',
    )
    match.topicId = drawn.prompt.topicId
    match.topicName = drawn.topicName
    match.promptId = drawn.prompt.id
    match.statement = drawn.prompt.statement
    match.hintsA = [...drawn.prompt.hintsA]
    match.hintsB = [...drawn.prompt.hintsB]
    match.sideA.stance = drawn.prompt.stanceA
    match.sideB.stance = drawn.prompt.stanceB
    match.sideA.hintsUnlocked = 1
    match.sideB.hintsUnlocked = 1
    match.sideA.forcedWord = null
    match.sideB.forcedWord = null
    match.sideA.sentForcedWord = false
    match.sideB.sentForcedWord = false
    match.votes = {}
    match.twist = null
    return enterPrepOrTwist(room, match, now, rng)
  }

  // Final round completed -> Secret persona guess phase if enabled & spectators exist.
  const voters = eligibleVoters(room, match, onlineIds)
  if (
    room.debateConfig.personaMode === 'secret' &&
    room.debateConfig.guessBonus &&
    voters.length > 0
  ) {
    match.guessChoicesA = buildGuessChoices(
      match.sideA.personaId,
      match.sideB.personaId,
      rng,
    )
    match.guessChoicesB = buildGuessChoices(
      match.sideB.personaId,
      match.sideA.personaId,
      rng,
    )
    match.guesses = {}
    match.phase = 'persona_guess'
    match.phaseEndsAt = now + GUESS_MS
    return { ok: true, nextAlarmAt: match.phaseEndsAt }
  }

  return finalizeMatchResult(room, match)
}

export function applyDebateAction(
  room: DebateRoomHost,
  actor: DebateActor,
  action: DebateAction,
  onlineIds: ReadonlySet<string>,
  now: number,
  rng: () => number = Math.random,
): DebateOutcome {
  const host = isHostLike(room, actor)
  if (action.kind === 'continue_match') {
    if (!host || room.phase !== 'scoreboard' || room.debate === null) {
      return fail('invalid_action')
    }
    const nextMatch = createMatch(room, onlineIds, rng)
    if (nextMatch === null) return fail('need_players')
    room.debateConfig.matchesCount = Math.max(
      room.debateConfig.matchesCount,
      room.debate.matchesPlayed + 1,
    )
    room.debate.match = nextMatch
    room.phase = 'playing'
    room.notice = null
    return { ok: true, nextAlarmAt: null }
  }
  if (
    room.phase !== 'playing' ||
    room.debate === null ||
    room.debate.match === null
  ) {
    return fail('invalid_action')
  }
  const match = room.debate.match

  switch (action.kind) {
    case 'start_round': {
      if (!host || match.phase !== 'match_intro') return fail('invalid_action')
      return enterPrepOrTwist(room, match, now, rng)
    }

    case 'skip_prep': {
      if (!host) return fail('not_allowed')
      if (match.phase === 'twist_reveal') {
        match.phase = 'prep'
        match.phaseEndsAt = now + PREP_MS
        return { ok: true, nextAlarmAt: match.phaseEndsAt }
      }
      if (match.phase === 'prep') {
        return enterArguing(room, match, now)
      }
      return fail('invalid_action')
    }

    case 'finish_turn': {
      const speakerSide = activeSpeakerSide(match)
      if (speakerSide === null) return fail('invalid_action')
      const speakerId =
        speakerSide === 'a' ? match.sideA.guestId : match.sideB.guestId
      const isSpeaker = actor.kind === 'guest' && actor.guestId === speakerId
      if (!host && !isSpeaker) return fail('not_allowed')
      if (match.phase === 'arguing') {
        match.phase = 'rebuttal'
        match.phaseEndsAt = now + room.debateConfig.rebuttalSec * 1000
        return { ok: true, nextAlarmAt: match.phaseEndsAt }
      }
      match.phase = 'voting'
      const voters = eligibleVoters(room, match, onlineIds)
      match.phaseEndsAt = voters.length > 0 ? now + VOTE_MS : null
      return { ok: true, nextAlarmAt: match.phaseEndsAt }
    }

    case 'buy_hint': {
      if (actor.kind !== 'guest') return fail('not_allowed')
      if (
        match.phase !== 'prep' &&
        match.phase !== 'twist_reveal' &&
        match.phase !== 'arguing' &&
        match.phase !== 'rebuttal'
      ) {
        return fail('invalid_action')
      }
      const side = debaterSideOf(match, actor.guestId)
      if (side === null) return fail('not_allowed')
      const debater = side === 'a' ? match.sideA : match.sideB
      const maxHints = side === 'a' ? match.hintsA.length : match.hintsB.length
      if (debater.hintsUnlocked >= maxHints) return fail('invalid_action')
      const player = room.players.find((p) => p.id === actor.guestId)
      if (player === undefined || player.points < DEBATE_SHOP_COSTS.extraHint) {
        return fail('insufficient_points')
      }
      player.points -= DEBATE_SHOP_COSTS.extraHint
      debater.hintsUnlocked += 1
      return OK
    }

    case 'force_word': {
      if (actor.kind !== 'guest') return fail('not_allowed')
      if (
        match.phase !== 'prep' &&
        match.phase !== 'twist_reveal' &&
        match.phase !== 'arguing'
      ) {
        return fail('invalid_action')
      }
      const side = debaterSideOf(match, actor.guestId)
      if (side === null) return fail('not_allowed')
      const self = side === 'a' ? match.sideA : match.sideB
      const opponent = side === 'a' ? match.sideB : match.sideA
      if (self.sentForcedWord || opponent.forcedWord !== null) {
        return fail('invalid_action')
      }
      const player = room.players.find((p) => p.id === actor.guestId)
      if (player === undefined || player.points < DEBATE_SHOP_COSTS.forceWord) {
        return fail('insufficient_points')
      }
      player.points -= DEBATE_SHOP_COSTS.forceWord
      self.sentForcedWord = true
      opponent.forcedWord = drawForcedWord(
        room.debate,
        rng,
        room.contentPack ?? 'hr',
      )
      const isEn = room.locale === 'en'
      const oppName =
        room.players.find((p) => p.id === opponent.guestId)?.name ??
        (isEn ? 'Opponent' : 'Protivnik')
      setNotice(
        room,
        isEn
          ? `${oppName} must work "${opponent.forcedWord}" into their speech`
          : `${oppName} mora ubaciti riječ "${opponent.forcedWord}" u govor`,
      )
      return OK
    }

    case 'swap_persona': {
      if (actor.kind !== 'guest') return fail('not_allowed')
      if (match.phase !== 'match_intro' && match.phase !== 'prep') {
        return fail('invalid_action')
      }
      const side = debaterSideOf(match, actor.guestId)
      if (side === null) return fail('not_allowed')
      const self = side === 'a' ? match.sideA : match.sideB
      const opponent = side === 'a' ? match.sideB : match.sideA
      if (self.swappedPersona) return fail('invalid_action')
      const player = room.players.find((p) => p.id === actor.guestId)
      if (
        player === undefined ||
        player.points < DEBATE_SHOP_COSTS.swapPersona
      ) {
        return fail('insufficient_points')
      }
      const candidates = ALL_PERSONA_IDS.filter(
        (id) => id !== self.personaId && id !== opponent.personaId,
      )
      if (candidates.length === 0) return fail('invalid_action')
      player.points -= DEBATE_SHOP_COSTS.swapPersona
      self.personaId = pickRandom(candidates, rng)
      self.swappedPersona = true
      if (room.debateConfig.personaMode === 'public') {
        player.lastPersonaId = self.personaId
      }
      return OK
    }

    case 'vote': {
      if (actor.kind !== 'guest' || match.phase !== 'voting') {
        return fail('invalid_action')
      }
      if (action.side !== 'a' && action.side !== 'b') return fail('bad_message')
      if (debaterSideOf(match, actor.guestId) !== null) {
        return fail('not_allowed')
      }
      match.votes[actor.guestId] = action.side
      const voters = eligibleVoters(room, match, onlineIds)
      if (
        voters.length > 0 &&
        voters.every((v) => match.votes[v.id] !== undefined)
      ) {
        return finalizeRoundVote(room, match)
      }
      return OK
    }

    case 'close_vote': {
      if (!host || match.phase !== 'voting') return fail('invalid_action')
      const override =
        action.overrideWinner === 'a' ||
        action.overrideWinner === 'b' ||
        action.overrideWinner === 'tie'
          ? action.overrideWinner
          : undefined
      return finalizeRoundVote(room, match, override)
    }

    case 'guess': {
      if (actor.kind !== 'guest' || match.phase !== 'persona_guess') {
        return fail('invalid_action')
      }
      if (debaterSideOf(match, actor.guestId) !== null) {
        return fail('not_allowed')
      }
      const prev = match.guesses[actor.guestId] ?? {}
      const next = { ...prev }
      if (
        action.guessA !== undefined &&
        match.guessChoicesA.includes(action.guessA)
      ) {
        next.a = action.guessA
      }
      if (
        action.guessB !== undefined &&
        match.guessChoicesB.includes(action.guessB)
      ) {
        next.b = action.guessB
      }
      match.guesses[actor.guestId] = next
      const voters = eligibleVoters(room, match, onlineIds)
      if (
        voters.length > 0 &&
        voters.every(
          (v) =>
            match.guesses[v.id]?.a !== undefined &&
            match.guesses[v.id]?.b !== undefined,
        )
      ) {
        return finalizeMatchResult(room, match)
      }
      return OK
    }

    case 'close_guess': {
      if (!host || match.phase !== 'persona_guess')
        return fail('invalid_action')
      return finalizeMatchResult(room, match)
    }

    case 'next_step': {
      if (!host) return fail('not_allowed')
      if (match.phase === 'round_result') {
        return advanceAfterRoundResult(room, match, onlineIds, now, rng)
      }
      if (match.phase === 'match_result') {
        if (room.debate.matchesPlayed >= room.debateConfig.matchesCount) {
          room.phase = 'scoreboard'
          return { ok: true, nextAlarmAt: null }
        }
        const nextMatch = createMatch(room, onlineIds, rng)
        if (nextMatch === null) {
          room.phase = 'scoreboard'
          return { ok: true, nextAlarmAt: null }
        }
        room.debate.match = nextMatch
        return { ok: true, nextAlarmAt: null }
      }
      return fail('invalid_action')
    }

    case 'finish_game': {
      if (!host) return fail('not_allowed')
      const pA = room.players.find((p) => p.id === match.sideA.guestId)
      const pB = room.players.find((p) => p.id === match.sideB.guestId)
      if (pA !== undefined) pA.lastPersonaId = match.sideA.personaId
      if (pB !== undefined) pB.lastPersonaId = match.sideB.personaId
      room.phase = 'scoreboard'
      return { ok: true, nextAlarmAt: null }
    }

    default:
      return fail('bad_message')
  }
}

/** Called when the Durable Object alarm fires on a phase countdown expiry. */
export function tickDebateTimer(
  room: DebateRoomHost,
  onlineIds: ReadonlySet<string>,
  now: number,
  _rng: () => number = Math.random,
): { changed: boolean; nextAlarmAt: number | null } {
  if (
    room.phase !== 'playing' ||
    room.debate?.match === null ||
    room.debate === null
  ) {
    return { changed: false, nextAlarmAt: null }
  }
  const match = room.debate.match
  if (match.phaseEndsAt === null) return { changed: false, nextAlarmAt: null }
  if (now < match.phaseEndsAt) {
    return { changed: false, nextAlarmAt: match.phaseEndsAt }
  }

  switch (match.phase) {
    case 'twist_reveal': {
      match.phase = 'prep'
      match.phaseEndsAt = now + PREP_MS
      return { changed: true, nextAlarmAt: match.phaseEndsAt }
    }
    case 'prep': {
      const outcome = enterArguing(room, match, now)
      return {
        changed: outcome.ok,
        nextAlarmAt: outcome.ok ? (outcome.nextAlarmAt ?? null) : null,
      }
    }
    case 'arguing': {
      match.phase = 'rebuttal'
      match.phaseEndsAt = now + room.debateConfig.rebuttalSec * 1000
      return { changed: true, nextAlarmAt: match.phaseEndsAt }
    }
    case 'rebuttal': {
      match.phase = 'voting'
      const voters = eligibleVoters(room, match, onlineIds)
      match.phaseEndsAt = voters.length > 0 ? now + VOTE_MS : null
      return { changed: true, nextAlarmAt: match.phaseEndsAt }
    }
    case 'voting': {
      finalizeRoundVote(room, match)
      return { changed: true, nextAlarmAt: null }
    }
    case 'persona_guess': {
      finalizeMatchResult(room, match)
      return { changed: true, nextAlarmAt: null }
    }
    default:
      return { changed: false, nextAlarmAt: null }
  }
}

/** Builds a recipient-tailored view that strictly hides secret personas from
 * everyone except the debater who owns that persona until match_result. */
export function toPublicDebateView(
  room: DebateRoomHost,
  recipientGuestId: string | null,
  onlineIds: ReadonlySet<string>,
): PublicDebateView | null {
  const session = room.debate
  if (session === null || session.match === null) return null
  const match = session.match
  const personasRevealed =
    room.debateConfig.personaMode === 'public' ||
    match.phase === 'match_result' ||
    room.phase === 'scoreboard'
  const isAudienceGuest =
    recipientGuestId !== null && debaterSideOf(match, recipientGuestId) === null
  const viewerSeesPersonas =
    personasRevealed ||
    (room.debateConfig.personaMode === 'audience' && isAudienceGuest)

  const voters = eligibleVoters(room, match, onlineIds)
  const voteEntries = Object.values(match.votes)
  const votesRevealed =
    match.phase === 'round_result' ||
    match.phase === 'persona_guess' ||
    match.phase === 'match_result'

  let myDebater: PrivateDebaterView | null = null
  if (recipientGuestId !== null) {
    const side = debaterSideOf(match, recipientGuestId)
    if (side !== null) {
      const self = side === 'a' ? match.sideA : match.sideB
      const opp = side === 'a' ? match.sideB : match.sideA
      const allHints = side === 'a' ? match.hintsA : match.hintsB
      const player = room.players.find((p) => p.id === recipientGuestId)
      const pts = player?.points ?? 0
      const inShopWindow =
        match.phase === 'prep' ||
        match.phase === 'twist_reveal' ||
        match.phase === 'arguing' ||
        match.phase === 'rebuttal'
      myDebater = {
        side,
        personaId: self.personaId,
        stance: self.stance,
        hints: allHints.slice(0, self.hintsUnlocked),
        totalHintsAvailable: allHints.length,
        canBuyHint:
          inShopWindow &&
          self.hintsUnlocked < allHints.length &&
          pts >= DEBATE_SHOP_COSTS.extraHint,
        canForceWord:
          (match.phase === 'prep' ||
            match.phase === 'twist_reveal' ||
            match.phase === 'arguing') &&
          !self.sentForcedWord &&
          opp.forcedWord === null &&
          pts >= DEBATE_SHOP_COSTS.forceWord,
        canSwapPersona:
          (match.phase === 'match_intro' || match.phase === 'prep') &&
          !self.swappedPersona &&
          pts >= DEBATE_SHOP_COSTS.swapPersona,
        forcedWord: self.forcedWord,
      }
    }
  }

  const guessCount = Object.values(match.guesses).filter(
    (g) => g.a !== undefined && g.b !== undefined,
  ).length

  return {
    matchNumber: match.matchNumber,
    totalMatches: room.debateConfig.matchesCount,
    round: match.round,
    totalRounds: match.totalRounds,
    phase: match.phase,
    phaseEndsAt: match.phaseEndsAt,
    personaMode: room.debateConfig.personaMode,
    personasRevealed,
    topicName: match.topicName,
    statement: match.statement,
    sideA: {
      guestId: match.sideA.guestId,
      stance: match.sideA.stance,
      personaId: viewerSeesPersonas ? match.sideA.personaId : null,
      forcedWord: match.sideA.forcedWord,
      roundsWon: match.roundsWonA,
    },
    sideB: {
      guestId: match.sideB.guestId,
      stance: match.sideB.stance,
      personaId: viewerSeesPersonas ? match.sideB.personaId : null,
      forcedWord: match.sideB.forcedWord,
      roundsWon: match.roundsWonB,
    },
    leadSide: match.leadSide,
    activeSpeakerSide: activeSpeakerSide(match),
    twist: match.twist,
    voteCount: voteEntries.length,
    eligibleVoterCount: voters.length,
    votesA: votesRevealed ? voteEntries.filter((v) => v === 'a').length : null,
    votesB: votesRevealed ? voteEntries.filter((v) => v === 'b').length : null,
    lastRoundOutcome: match.roundHistory[match.roundHistory.length - 1] ?? null,
    guessChoicesA: match.phase === 'persona_guess' ? match.guessChoicesA : [],
    guessChoicesB: match.phase === 'persona_guess' ? match.guessChoicesB : [],
    guessCount,
    matchWinner: match.matchWinner,
    guessResults: match.phase === 'match_result' ? match.guessResults : [],
    stealthBonusA: match.stealthBonusA,
    stealthBonusB: match.stealthBonusB,
    myVote:
      recipientGuestId !== null
        ? (match.votes[recipientGuestId] ?? null)
        : null,
    myGuessA:
      recipientGuestId !== null
        ? (match.guesses[recipientGuestId]?.a ?? null)
        : null,
    myGuessB:
      recipientGuestId !== null
        ? (match.guesses[recipientGuestId]?.b ?? null)
        : null,
    myDebater,
  }
}
