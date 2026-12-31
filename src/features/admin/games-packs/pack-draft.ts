// ============================================================
// PackDraft pure helpers — conversion, blank drafts, and JSON file download
// ============================================================

import type { PartyGamePack, PartyPackGameId, PartyPackItem, PartyPackLocale, PartyPackStatus, PartyPackWriteInput, } from '@/lib/party-game-packs'
import { normalizePackSlug, PARTY_GAME_PACKS_SCHEMA_VERSION, } from '@/lib/party-game-packs'

export interface PackDraft {
  id: string | null
  gameId: PartyPackGameId
  locale: PartyPackLocale
  title: string
  slug: string
  slugManuallyEdited: boolean
  description: string
  schemaVersion: number
  status: PartyPackStatus
  revision: number
  items: PartyPackItem[]
}

export function packToDraft(pack: PartyGamePack): PackDraft {
  return {
    id: pack.id,
    gameId: pack.gameId,
    locale: pack.locale,
    title: pack.title,
    slug: pack.slug,
    slugManuallyEdited: true,
    description: pack.description,
    schemaVersion: pack.schemaVersion,
    status: pack.status,
    revision: pack.revision,
    items: pack.items.map((item) => ({ ...item })),
  }
}

export function blankDraft(gameId: PartyPackGameId): PackDraft {
  const title = gameId === 'quiz' ? 'New Quiz Pack' : 'New Debate Pack'
  return {
    id: null,
    gameId,
    locale: 'hr',
    title,
    slug: normalizePackSlug(title),
    slugManuallyEdited: false,
    description: '',
    schemaVersion: PARTY_GAME_PACKS_SCHEMA_VERSION,
    status: 'draft',
    revision: 0,
    items: [],
  }
}

export function draftToWriteInput(d: PackDraft): PartyPackWriteInput {
  return {
    slug: normalizePackSlug(d.slug, d.title),
    gameId: d.gameId,
    locale: d.locale,
    title: d.title.trim(),
    description: d.description.trim(),
    schemaVersion: d.schemaVersion,
    items: d.items,
    ...(d.revision > 0 ? { expectedRevision: d.revision } : {}),
  }
}

export function triggerJsonDownload(filename: string, jsonText: string): void {
  const blob = new Blob([jsonText], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
