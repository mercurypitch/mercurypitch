// ============================================================
// Pure Custom Collections codec — delegates to src/lib/party-game-packs.ts
// ============================================================

import { MAX_PARTY_COLLECTION_ITEMS, parsePartyPackImportJson, sanitizePartyPackItems, serializePartyPackExport, } from '../../../src/lib/party-game-packs'
import type { CustomDebatePrompt } from '../games/debate/types'
import type { CustomQuizQuestion } from '../games/quiz/types'
import type { PlayableGameId } from '../games/registry'
import type { GamesLocale } from './i18n'

export type CollectionItem = CustomQuizQuestion | CustomDebatePrompt

export interface PartyCollectionDraft {
  gameId: PlayableGameId
  title: string
  description: string
  locale: GamesLocale
  items: CollectionItem[]
}

export function sanitizeCollectionItems(
  gameId: PlayableGameId,
  rawItems: unknown,
): CollectionItem[] {
  return sanitizePartyPackItems(
    gameId,
    rawItems,
    MAX_PARTY_COLLECTION_ITEMS,
  ) as CollectionItem[]
}

export function serializeCollectionExport(col: PartyCollectionDraft): string {
  return serializePartyPackExport({
    gameId: col.gameId,
    title: col.title,
    description: col.description,
    locale: col.locale,
    items: sanitizePartyPackItems(
      col.gameId,
      col.items,
      MAX_PARTY_COLLECTION_ITEMS,
    ),
  })
}

export function parseCollectionImport(
  rawJson: string,
): { ok: true; draft: PartyCollectionDraft } | { ok: false; error: string } {
  const res = parsePartyPackImportJson(rawJson, MAX_PARTY_COLLECTION_ITEMS)
  if (!res.ok) return res
  return {
    ok: true,
    draft: {
      gameId: res.draft.gameId,
      title: res.draft.title,
      description: res.draft.description,
      locale: res.draft.locale,
      items: res.draft.items as CollectionItem[],
    },
  }
}
