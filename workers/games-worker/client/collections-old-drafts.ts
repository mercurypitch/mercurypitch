// ============================================================
// Old drafts — collections the page kept in one list before
// ============================================================
//
// Without an account, the page before this one wrote everything into one list in
// localStorage. What is in it moves into the vault of this device, once, and the
// same whichever tab does it.

import type { PlayableGameId } from '../games/registry'
import { isGamesLocale } from '../src/i18n'
import { newDoc, putEntry, setField } from './collections-doc'
import { itemToEntry } from './collections-entries'
import { OLD_DRAFTS } from './collections-shelf'
import { idFromText, isRecord } from './collections-values'
import type { Kept, Shelf, Vault } from './collections-vault'
import { newKept } from './collections-vault'

function readList(text: string): unknown[] {
  try {
    const raw = JSON.parse(text) as unknown
    return Array.isArray(raw) ? (raw as unknown[]) : []
  } catch {
    return []
  }
}

function readOldDraft(raw: unknown, page: string): Kept | null {
  if (!isRecord(raw) || typeof raw.id !== 'string') return null
  if (raw.gameId !== 'quiz' && raw.gameId !== 'debate') return null
  const gameId: PlayableGameId = raw.gameId
  let doc = newDoc(gameId, isGamesLocale(raw.locale) ? raw.locale : 'hr')
  for (const field of ['title', 'description'] as const) {
    const value = raw[field]
    if (typeof value === 'string') doc = setField(doc, page, field, value)
  }
  const items: unknown[] = Array.isArray(raw.items) ? raw.items : []
  items.forEach((item, at) => {
    const entry = itemToEntry(gameId, item, `${gameId}-${at + 1}`)
    if (entry !== null) doc = putEntry(doc, page, entry)
  })
  const written = Date.parse(String(raw.updatedAt))
  const touched = Number.isFinite(written) ? written : 0
  return newKept(idFromText(raw.id), doc, touched)
}

/** Brings the collections along that the page kept in one list before. */
export function takeOverOldDrafts(
  shelf: Shelf,
  device: Vault,
  page: string,
): void {
  const text = shelf.get(OLD_DRAFTS)
  if (text === null) return
  const old = readList(text)
    .map((draft) => readOldDraft(draft, page))
    .filter((draft): draft is Kept => draft !== null)
  for (const draft of old) device.put(draft)
  if (old.every((draft) => device.isSafe(draft.id))) shelf.remove(OLD_DRAFTS)
}
