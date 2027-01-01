// ============================================================
// Bez Filtera draw — the next pair, personas, prompt, twist and forced word
// ============================================================
//
// The room's history says what is still new, the balanced draw says which pack
// or topic has its turn. Once everything was seen, the oldest comes back first.

import { drawBalanced, pickRandom, recordDraw, shuffled, } from '../balanced-draw'
import { drawFresh, RECENT_PAIRS_LIMIT, remember, wordsMark, } from '../freshness'
import { debateContentForPack } from './content-packs'
import type { DebateRoomHost, DebateRoomPlayer } from './debate-core'
import { ALL_PERSONA_IDS } from './personas'
import type { DebatePoolEntry } from './prompt-pool'
import { buildPromptPool, hasPackPrompts, promptKey } from './prompt-pool'
import type { DebateMatchState, DebatePersonaId, DebateSessionState, DebateTwist, } from './types'

export interface PromptDraw extends DebatePoolEntry {
  /** True when everything in the selection was played and it starts over. */
  hasWrapped: boolean
}

/** Every prompt of the selection, with the official packs of this session. */
export function poolOf(
  room: DebateRoomHost,
  session: DebateSessionState,
): DebatePoolEntry[] {
  return buildPromptPool(
    room.debateConfig,
    room.contentPack,
    room.locale,
    session.livePrompts,
  )
}

/**
 * Draws a prompt; `skippedId` is the one the host just skipped. With only
 * built-in topics in play a match keeps one theme for all its rounds
 * (`matchTopicId`); once a pack or an own prompt is on, every round takes turns
 * between the sources.
 */
export function drawPrompt(
  room: DebateRoomHost,
  session: DebateSessionState,
  matchTopicId: string | null,
  rng: () => number,
  skippedId?: string,
): PromptDraw | null {
  const pool = poolOf(room, session)
  const seen = room.seenDebatePromptIds
  const latestId = seen[seen.length - 1]
  const latest = pool.find((e) => e.prompt.id === latestId)
  const recentTopicIds = latest === undefined ? [] : [latest.prompt.topicId]
  const theme = hasPackPrompts(pool) ? null : matchTopicId
  const draw = drawFresh(
    pool,
    (e) => e.prompt.id,
    { seen, played: session.usedPromptIds, pass: room.debatePass },
    (candidates, hasWrapped) => {
      if (hasWrapped) session.drawnByTopic = {}
      const sameTheme = candidates.filter((e) => e.prompt.topicId === theme)
      if (theme === null || sameTheme.length === 0) {
        return drawBalanced(
          candidates,
          (e) => e.prompt.topicId,
          session,
          rng,
          recentTopicIds,
        )
      }
      recordDraw(session, theme)
      return pickRandom(sameTheme, rng)
    },
    skippedId,
    (e) => wordsMark(promptKey(e)),
  )
  if (draw === null) return null
  room.debatePass = draw.pass
  return { ...draw.item, hasWrapped: draw.hasWrapped }
}

/** Puts a drawn prompt on the table; both debaters start with one free hint. */
export function showPrompt(match: DebateMatchState, drawn: PromptDraw): void {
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
}

export function drawTwist(
  room: DebateRoomHost,
  session: DebateSessionState,
  rng: () => number,
): DebateTwist | null {
  const draw = drawFresh(
    debateContentForPack(room.contentPack ?? 'hr').twists,
    (t) => t.id,
    { seen: room.seenDebateTwistIds, played: session.usedTwistIds },
    (candidates) => pickRandom(candidates, rng),
  )
  return draw?.item ?? null
}

export function drawForcedWord(
  room: DebateRoomHost,
  session: DebateSessionState,
  rng: () => number,
): string {
  const words = debateContentForPack(room.contentPack ?? 'hr').forcedWords
  const draw = drawFresh(
    words.map((_, i) => i),
    (i) => i,
    { seen: room.seenDebateWordIndices, played: session.usedWordIndices },
    (candidates) => pickRandom(candidates, rng),
  )
  const word = draw === null ? undefined : words[draw.item]
  return word ?? (room.contentPack === 'en' ? 'flamingo' : 'burek')
}

function pairKey(a: string, b: string): string {
  return [a, b].sort().join('|')
}

/**
 * Picks the next two debaters: whoever debated least in this game, then the
 * pair that met longest ago in this room, then at random.
 */
export function pickPair(
  room: DebateRoomHost,
  session: DebateSessionState,
  onlineIds: ReadonlySet<string>,
  rng: () => number,
): [string, string] | null {
  const onlinePlayers = room.players.filter((p) => onlineIds.has(p.id))
  const pool = onlinePlayers.length >= 2 ? onlinePlayers : room.players
  if (pool.length < 2) return null

  const champion =
    room.debateConfig.rotationMode === 'winner_stays'
      ? pool.find((p) => p.id === session.lastMatchWinnerId)
      : undefined
  const order = new Map(
    pool.filter((p) => p !== champion).map((p) => [p.id, rng()]),
  )
  const debated = (id: string): number => session.debatedCounts[id] ?? 0
  const inTurn = [...order.keys()].sort(
    (a, b) =>
      debated(a) - debated(b) || (order.get(a) ?? 0) - (order.get(b) ?? 0),
  )
  const pairs: [string, string][] =
    champion !== undefined
      ? inTurn.map((id) => [champion.id, id])
      : inTurn.flatMap((a, i) =>
          inTurn.slice(i + 1).map((b): [string, string] => [a, b]),
        )
  const played = ([a, b]: [string, string]): number => debated(a) + debated(b)
  const metAt = ([a, b]: [string, string]): number =>
    room.recentDebatePairKeys.indexOf(pairKey(a, b))
  const [pair] = pairs.sort(
    (x, y) => played(x) - played(y) || metAt(x) - metAt(y),
  )
  if (pair === undefined) return null
  remember(room.recentDebatePairKeys, pairKey(...pair), RECENT_PAIRS_LIMIT)
  return pair
}

/** The persona a player wore last, in this game or an earlier one. */
export function lastMaskOf(
  player: DebateRoomPlayer | undefined,
): DebatePersonaId | null {
  return player?.lastPersonaId ?? player?.previousPersonaId ?? null
}

/** Deals two different personas, neither one its player's previous one. */
export function dealPersonas(
  playerA: DebateRoomPlayer | undefined,
  playerB: DebateRoomPlayer | undefined,
  rng: () => number,
): [DebatePersonaId, DebatePersonaId] {
  const deck = shuffled(ALL_PERSONA_IDS, rng)
  const personaA = deck.find((id) => id !== lastMaskOf(playerA)) ?? 'tajkun'
  const personaB =
    deck.find((id) => id !== personaA && id !== lastMaskOf(playerB)) ?? 'svorc'
  return [personaA, personaB]
}
