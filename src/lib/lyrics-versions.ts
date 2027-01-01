// ============================================================
// Lyrics versions — keep the original / edited / auto-synced word mappings
// side by side so a singer can switch between and compare them
// ============================================================
//
// The lyrics record used to hold ONE active `text` + `wordTimings` slot
// (each operation — upload, edit, LRC-Gen, auto word-sync — overwrote it)
// plus a single hidden `originalText` backup with no UI. This models the
// mappings as named versions, one per KIND, so switching is possible.
// Lyrics are kilobytes of text, so all versions persist across reloads;
// a per-version delete frees one when another is clearly better.
//
// Tests: src/tests/lyrics-versions.test.ts

import type { WordSweepTimingsMap, WordTimingsMap } from '@/lib/word-timings'
import { parseLrcTimingMetadata } from './lrc-timing-metadata'

export type LyricsVersionKind =
  | 'imported'
  | 'auto-time'
  | 'word-times'
  | 'edited'
  | 'auto-sync'
  | 'lrc-gen'
  | 'whisper'

export interface LyricsVersion {
  /** One version per kind — re-running an operation updates its own version
   *  in place rather than spawning duplicates. The kind is also the id. */
  kind: LyricsVersionKind
  text: string
  wordTimings?: WordTimingsMap
  wordEndTimings?: WordTimingsMap
  wordSweepTimings?: WordSweepTimingsMap
  /** Epoch ms; stamped by the caller (kept out of this pure module). */
  createdAt: number
  /** LRCLIB's number of the record an 'imported' version came from. Without
   *  one it is a file, a paste, or a find from before the number was kept. */
  lrclibId?: number
}

export const VERSION_LABELS: Record<LyricsVersionKind, string> = {
  imported: 'Original',
  // Untimed lyrics, their lines timed against the song's notes
  // (lyrics-automap.ts).
  'auto-time': 'Auto-timed',
  // Each word timed on the separated voice, in the studio
  // (word-times-lyrics.ts).
  'word-times': 'Word times',
  edited: 'Edited',
  'auto-sync': 'Auto-sync',
  'lrc-gen': 'Mapped',
  whisper: 'From vocal',
}

/** Display order in the switcher (original first, then the derived ones). */
const KIND_ORDER: LyricsVersionKind[] = [
  'imported',
  'auto-time',
  'word-times',
  'edited',
  'auto-sync',
  'lrc-gen',
  'whisper',
]

export function sortVersions(versions: LyricsVersion[]): LyricsVersion[] {
  return [...versions].sort(
    (a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind),
  )
}

/** Add or replace the version of `next.kind`, returning a new sorted array. */
export function upsertVersion(
  versions: LyricsVersion[],
  next: LyricsVersion,
): LyricsVersion[] {
  const others = versions.filter((v) => v.kind !== next.kind)
  return sortVersions([...others, next])
}

export function removeVersion(
  versions: LyricsVersion[],
  kind: LyricsVersionKind,
): LyricsVersion[] {
  return versions.filter((v) => v.kind !== kind)
}

export function findVersion(
  versions: LyricsVersion[],
  kind: LyricsVersionKind | undefined,
): LyricsVersion | undefined {
  if (kind === undefined) return undefined
  return versions.find((v) => v.kind === kind)
}

/**
 * The active version after one is deleted: prefer the remaining version
 * nearest the front of the display order, or undefined when none remain.
 */
export function nextActiveAfterDelete(
  versions: LyricsVersion[],
  deleted: LyricsVersionKind,
): LyricsVersionKind | undefined {
  const remaining = sortVersions(removeVersion(versions, deleted))
  return remaining[0]?.kind
}

export interface LegacyLyricsShape {
  text?: string
  wordTimings?: WordTimingsMap
  originalText?: string
  versions?: LyricsVersion[]
  activeVersionKind?: LyricsVersionKind
}

export interface SynthesizedVersions {
  versions: LyricsVersion[]
  activeVersionKind: LyricsVersionKind | undefined
}

/**
 * Build the versions list for a lyrics record. New records already carry
 * `versions`; legacy records (just `text` + optional `originalText`) are
 * migrated once, without data loss:
 *   - the active mapping becomes an 'edited' version when it has word
 *     timings, else 'imported';
 *   - a distinct `originalText` becomes a separate 'imported' version so the
 *     pre-edit lyrics remain reachable;
 *   - word ends and sub-word splits are read out of the text's own
 *     `x-mp-timing` tag. An upload reads that tag on its way in, but a record
 *     that arrives as bare text never passes through an upload -- the demo
 *     songs are seeded straight into storage -- and without this the same
 *     file keeps its end marks through one door and loses them through the
 *     other.
 */
export function synthesizeVersions(
  data: LegacyLyricsShape,
  now: number,
): SynthesizedVersions {
  if (data.versions !== undefined && data.versions.length > 0) {
    const versions = sortVersions(data.versions)
    const active =
      findVersion(versions, data.activeVersionKind)?.kind ?? versions[0]?.kind
    return { versions, activeVersionKind: active }
  }

  const text = data.text ?? ''
  if (text === '') return { versions: [], activeVersionKind: undefined }

  const hasTimings =
    data.wordTimings !== undefined && Object.keys(data.wordTimings).length > 0
  const activeKind: LyricsVersionKind = hasTimings ? 'edited' : 'imported'
  const extension = parseLrcTimingMetadata(text)
  const wordEnds = extension?.wordEndTimings ?? {}
  const wordSweeps = extension?.wordSweepTimings ?? {}
  const versions: LyricsVersion[] = [
    {
      kind: activeKind,
      text,
      wordTimings: hasTimings ? data.wordTimings : undefined,
      wordEndTimings: Object.keys(wordEnds).length > 0 ? wordEnds : undefined,
      wordSweepTimings:
        Object.keys(wordSweeps).length > 0 ? wordSweeps : undefined,
      createdAt: now,
    },
  ]
  // A distinct pre-edit original is worth keeping as its own version — but
  // only when the active one isn't already the import.
  if (
    activeKind !== 'imported' &&
    data.originalText !== undefined &&
    data.originalText !== '' &&
    data.originalText !== text
  ) {
    versions.push({ kind: 'imported', text: data.originalText, createdAt: now })
  }
  return {
    versions: sortVersions(versions),
    activeVersionKind: activeKind,
  }
}
