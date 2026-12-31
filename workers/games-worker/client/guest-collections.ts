// ============================================================
// Host's saved collections — account or this phone, ready to load into a room
// ============================================================
//
// Used only when GAMES_DEV_FEATURES === '1'; the server refuses the messages otherwise.

import type { CustomDebatePrompt } from '../games/debate/types'
import type { CustomQuizQuestion } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { GamesClientMessage } from '../src/protocol'
import type { AccountIdentity, PartyCollection } from './collections-store'
import { fetchAccountIdentity, listPartyCollections } from './collections-store'
import { readGamesRuntime } from './games-runtime'

let account: AccountIdentity = { signedIn: false, name: null, token: '' }
let collections: PartyCollection[] | null = null
let isLoading = false
let onUpdate: () => void = () => undefined

export function setCollectionsUpdateHandler(fn: () => void): void {
  onUpdate = fn
}

/** The host's collections for one game, or null while they load for the first time. */
export function hostCollectionsFor(
  gameId: PlayableGameId,
): PartyCollection[] | null {
  return collections === null
    ? null
    : collections.filter((c) => c.gameId === gameId)
}

/** True when signing in could bring more collections. */
export function canSignInForCollections(): boolean {
  return readGamesRuntime().api !== '' && !account.signedIn
}

export function refreshHostCollections(force = false): void {
  if (!readGamesRuntime().devFeatures || isLoading) return
  if (collections !== null && !force) return
  isLoading = true
  void fetchAccountIdentity()
    .then((identity) => {
      account = identity
      return listPartyCollections(identity)
    })
    .then((result) => {
      collections = result.collections
    })
    .catch(() => {
      collections = collections ?? []
    })
    .then(() => {
      isLoading = false
      onUpdate()
    })
}

/** The message that puts a collection into the room, next to what is there. */
export function loadCollectionMessage(
  collection: PartyCollection,
): GamesClientMessage {
  const { id: collectionId, title } = collection
  if (collection.gameId === 'debate') {
    const prompts = (collection.items as CustomDebatePrompt[]).map((p) => ({
      statement: p.statement,
      stanceA: p.stanceA,
      stanceB: p.stanceB,
      ...(p.hintsA && p.hintsA.length > 0 ? { hintsA: [...p.hintsA] } : {}),
      ...(p.hintsB && p.hintsB.length > 0 ? { hintsB: [...p.hintsB] } : {}),
    }))
    return { t: 'loadCustomDebateCollection', collectionId, title, prompts }
  }
  const questions = (collection.items as CustomQuizQuestion[]).map((q) => ({
    kind: q.kind,
    prompt: q.prompt,
    ...(q.options !== undefined ? { options: [...q.options] } : {}),
    ...(q.correctIndex !== undefined ? { correctIndex: q.correctIndex } : {}),
    ...(q.answerText !== undefined ? { answerText: q.answerText } : {}),
    ...(q.answer !== undefined ? { answer: q.answer } : {}),
    ...(q.unit !== undefined ? { unit: q.unit } : {}),
    ...(q.min !== undefined ? { min: q.min } : {}),
    ...(q.max !== undefined ? { max: q.max } : {}),
    ...(q.hint !== undefined ? { hint: q.hint } : {}),
    ...(q.explanation !== undefined ? { explanation: q.explanation } : {}),
  }))
  return { t: 'loadCustomQuizCollection', collectionId, title, questions }
}
