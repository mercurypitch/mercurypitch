// ── A song's stored preparation, as what a room sings ────────────────
// The lyrics and the pitch analysis of a song, however they were stored,
// into the lines and the notes a singer follows.
//
// Pure, with no database in reach: a separated session's rows go through
// here (jam-session-songs.ts), and so does the same data out of a portable
// song file on a phone that has no library (the karaoke party,
// workers/party-worker/stage/phone-songs.ts). Both must light the same words
// and draw the same line.

import type { LyricsData } from '@/db/services/lyrics-db-service'
import type { SessionPitchData } from '@/db/services/session-pitch-analysis-service'
import type { EditableNote } from '@/features/stem-mixer/pitch-edit-model'
import { applyEditLayer, emptyEditLayer, isEditLayerEmpty, } from '@/features/stem-mixer/pitch-edit-model'
import type { JamNotesSource } from '@/lib/jam/jam-song'
import { lrcTextToSongLines } from '@/lib/jam/jam-song-sources'
import type { JamSongNote, LyricsLineTiming } from '@/lib/jam/types'
import { withRowsWrittenOut } from '@/lib/lrc-saved-rows'
import type { LyricsVersionKind } from '@/lib/lyrics-versions'
import { sortVersions, VERSION_LABELS } from '@/lib/lyrics-versions'

/** One set of words a room could sing, out of a session's history. */
export interface JamLyricChoice {
  kind: LyricsVersionKind
  label: string
  lines: LyricsLineTiming[]
  /** The one the mixer last had selected. */
  active: boolean
}

/** A session's target line, and where it came from. */
export interface JamSongGuide {
  notes: JamSongNote[]
  /** Null when there is no line at all. */
  from: JamNotesSource | null
}

export const NO_GUIDE: JamSongGuide = { notes: [], from: null }

/**
 * Every set of words these lyrics hold, that a room could actually sing.
 *
 * A session accumulates versions -- the imported LRC, the one you fixed by
 * hand, an auto-sync pass -- and they are not equally good. LRCLib's line
 * timings are routinely a couple of seconds out, so the hand-corrected
 * version is usually the one worth singing to, and the room had no way to
 * ask for it: it took whatever `text` happened to hold.
 *
 * Versions with no usable timings are dropped rather than listed. Offering
 * a choice that turns the lyric column into a static wall is offering a
 * dead end.
 */
export function lyricChoicesOf(
  saved: Pick<LyricsData, 'text' | 'format' | 'versions' | 'activeVersionKind'>,
): JamLyricChoice[] {
  // A song nobody opened since has its word ends by the older rows.
  const lyrics = withRowsWrittenOut(saved)
  const choices: JamLyricChoice[] = []
  for (const v of sortVersions(lyrics.versions ?? [])) {
    // The version's own word ends first: a text saved inside the app
    // carries no tag, and the map beside it is where the marks live.
    const lines = lrcTextToSongLines(v.text, v.wordEndTimings)
    if (lines.length === 0) continue
    choices.push({
      kind: v.kind,
      label: VERSION_LABELS[v.kind],
      lines,
      active: lyrics.activeVersionKind === v.kind,
    })
  }
  if (choices.length > 0) return choices
  // No version history: an older session, or one whose lyrics were saved
  // before versions existed. The single stored text is still a choice.
  if (lyrics.format !== 'lrc') return []
  const lines = lrcTextToSongLines(lyrics.text)
  return lines.length === 0
    ? []
    : [
        {
          kind: 'imported',
          label: VERSION_LABELS.imported,
          lines,
          active: true,
        },
      ]
}

/**
 * The lines to open on. The active version wins over the first: a room
 * should start with the words last chosen in the mixer, not with whichever
 * import happened to be written last.
 */
export function openingLines(
  choices: readonly JamLyricChoice[],
): LyricsLineTiming[] {
  return (choices.find((c) => c.active) ?? choices[0])?.lines ?? []
}

/**
 * The vocal line as target notes, with their provenance.
 *
 * Prefers segmentedNotes with the stored edit layer applied -- the same
 * melody Karaoke Night draws. segmentedNotes is the edit mode's BASE, and
 * the layer is where every note the user moved, retuned or deleted by hand
 * lives; mergedNotes is the raw merge, which has none of that, and stays as
 * the fallback for a record from before edit mode existed.
 */
export function songGuideOf(
  data: Pick<SessionPitchData, 'segmentedNotes' | 'mergedNotes' | 'editLayer'>,
): JamSongGuide {
  const segmented = data.segmentedNotes ?? []
  if (segmented.length > 0) {
    // EditableNote's beat fields carry SECONDS here, exactly as the
    // mixer's own controller seeds them -- the edit layer was recorded
    // in the same units it is replayed in.
    const base: EditableNote[] = segmented.map((n, i) => ({
      id: `base-${i}`,
      startBeat: n.startSec,
      endBeat: n.endSec,
      midi: n.midi,
    }))
    const layer = data.editLayer ?? emptyEditLayer()
    const notes = applyEditLayer(base, layer).map((n) => ({
      midi: n.midi,
      startSec: n.startBeat,
      endSec: n.endBeat,
    }))
    if (notes.length === 0) return NO_GUIDE
    return { notes, from: isEditLayerEmpty(layer) ? 'saved' : 'edited' }
  }
  const merged = data.mergedNotes.map((n) => ({
    midi: n.midi,
    startSec: n.startSec,
    endSec: n.endSec,
  }))
  return merged.length === 0 ? NO_GUIDE : { notes: merged, from: 'raw' }
}
