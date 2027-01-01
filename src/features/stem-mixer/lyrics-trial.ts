// ============================================================
// Lyrics trial: other lyrics on the stage, and the way back
// ============================================================
//
// A singer whose song has the wrong words, or words that run beside the
// music, tries others while the song plays on. Until "Keep these" nothing is
// stored: what the song had is put back as it was by "Old lyrics", and a reload, the
// next song or a closed tab bring it back too, since the store never heard of
// the others.
//
// Kept, the lyrics before them stay on the record (`earlier`), whole, with
// their versions and repeats, so one tap brings them back. There is one such
// place. Lyrics that LRCLIB would not hand over again (typed, from a file, or
// worked on) are not pushed out of it by lyrics it would.
//
// Tests: lyrics-trial.test.ts.

import type { Accessor } from 'solid-js'
import { batch, createSignal } from 'solid-js'
import type { LyricsData } from '@/db/services/lyrics-db-service'
import { writeOutRows } from '@/lib/lrc-saved-rows'
import type { LyricsSearchMatch } from '@/lib/lrclib-record'
import { lyricsFromMatch } from '@/lib/lrclib-record'
import type { TriedLyrics } from '@/lib/lyrics-change'
import type { LyricsVersionKind } from '@/lib/lyrics-versions'

/** Whether lyrics would be lost for good: words that did not come from LRCLIB,
 *  or anything made on them but the app's own timing of their lines. */
export const isOneOfAKind = (lyrics: LyricsData): boolean =>
  lyrics.versions === undefined ||
  lyrics.versions.some((v) =>
    v.kind === 'imported' ? v.lrclibId === undefined : v.kind !== 'auto-time',
  ) ||
  (lyrics.blocks ?? []).length > 0

/** Versions that leave the words as they came. */
const SAME_WORDS: ReadonlySet<LyricsVersionKind> = new Set([
  'imported',
  'auto-time',
  'word-times',
])

const plain = (text: string): string => text.replace(/\r\n?/g, '\n').trim()

/**
 * The result whose lyrics the song has, by its id. Lyrics stored without
 * LRCLIB's number are known by their text, and by the file name between copies
 * of it. Lyrics the singer has changed are nobody's but theirs.
 */
export function matchInUse(
  song: LyricsData | null,
  matches: readonly LyricsSearchMatch[],
): number | null {
  if (song === null || matches.length === 0) return null
  const changed = song.versions?.some((v) => !SAME_WORDS.has(v.kind)) ?? false
  const found = changed
    ? undefined
    : song.versions?.find((v) => v.kind === 'imported')
  const numbered = matches.find((match) => match.id === found?.lrclibId)
  if (numbered !== undefined) return numbered.id
  const now = plain(found?.text ?? song.text)
  const same = matches.filter((match) => {
    const lyrics = lyricsFromMatch(match)
    if (lyrics === null) return false
    const text =
      lyrics.format === 'lrc' ? writeOutRows(lyrics.text) : lyrics.text
    return plain(text) === now
  })
  const named = same.find((match) =>
    song.filename.startsWith(`${match.artist} - ${match.title}.`),
  )
  return (named ?? same.at(0))?.id ?? null
}

/** A record without the lyrics before it: `earlier` is one deep. */
export function withoutEarlier(lyrics: LyricsData): LyricsData {
  const { earlier: _, ...own } = lyrics
  return own
}

/** What stays one tap away once `outgoing` has left the stage for good. */
export function earlierAfter(
  outgoing: LyricsData | null,
): LyricsData | undefined {
  if (outgoing === null || outgoing.text.trim() === '') return undefined
  const before = outgoing.earlier
  return before !== undefined && isOneOfAKind(before) && !isOneOfAKind(outgoing)
    ? before
    : withoutEarlier(outgoing)
}

export interface LyricsTrial {
  /** What is being tried, or null. */
  readonly tried: Accessor<TriedLyrics | null>
  /** Put other lyrics up with `put`, and hold every save until the end. */
  readonly start: (what: TriedLyrics, put: () => void) => void
  /** They are the song's now: true once they are stored. `tried` holds them
   *  until then, so nobody is told "kept" of lyrics a reload would lose. When
   *  the store refuses they are still only tried, and it answers false. */
  readonly keep: () => Promise<boolean>
  /** The ones before them, as they were. */
  readonly drop: () => void
  /** Store a record: now, or on "Keep these" while others are being tried. */
  readonly save: (record: LyricsData) => void
}

/** `Stage` is all that is on the stage of a song's lyrics, as one value. */
export function createLyricsTrial<Stage>(song: {
  read: () => Stage
  put: (stage: Stage) => void
  /** The stored record of what is on the stage. */
  record: () => LyricsData | null
  /** Take a changed record over, and answer once it is stored. Throws when it
   *  can't be. */
  store: (record: LyricsData) => Promise<void>
  write: (record: LyricsData) => void
}): LyricsTrial {
  const [tried, setTried] = createSignal<TriedLyrics | null>(null)
  let before: { stage: Stage; record: LyricsData | null } | null = null
  /** The stage that asks has gone while they were being stored. */
  let letGo = false

  const end = (): void => {
    if (before === null) {
      letGo = true
      return
    }
    const { stage } = before
    before = null
    batch(() => {
      song.put(stage)
      setTried(null)
    })
  }

  return {
    tried,
    start: (what, put) => {
      before ??= { stage: song.read(), record: song.record() }
      batch(() => {
        setTried(what)
        put()
      })
    },
    keep: async () => {
      const record = song.record()
      if (before === null || record === null) return false
      const outgoing = before
      before = null
      letGo = false
      try {
        await song.store({
          ...withoutEarlier(record),
          earlier: earlierAfter(outgoing.record),
        })
      } catch {
        before ??= outgoing
        if (letGo) end()
        return false
      }
      if (before === null) setTried(null)
      return true
    },
    drop: end,
    save: (record) => {
      if (before === null) song.write(record)
    },
  }
}
